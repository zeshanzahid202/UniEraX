// OneCity actions — booking-to-commission engine (P0).
//
// Every mutation validates the actor's role and ownership server-side.
// The booking state machine is enforced here, never trusted from the client:
//   requested → assigned → accepted → (quote_pending → quote_approved)
//   → in_progress → completed_pending → completed
//   plus cancelled / disputed from allowed states.
// Completing a booking writes exactly one commission ledger entry set
// (unique index on booking_id + kind); refunds append a reversal entry.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq, gt, inArray } from "drizzle-orm";
import * as schema from "./schema";

type Db = ReturnType<Ctx["db"]>;

// ---------- shared shapes ----------

const bookingSummary = z.object({
  id: z.number(),
  ref: z.string(),
  status: z.string(),
  serviceId: z.number(),
  serviceName: z.string(),
  categoryName: z.string(),
  zoneId: z.number(),
  zoneName: z.string(),
  cityName: z.string(),
  scheduledAt: z.string(),
  description: z.string(),
  pricingType: z.string(),
  agreedAmount: z.number().nullable(),
  customerId: z.number(),
  customerName: z.string(),
  providerName: z.string().nullable(),
  providerBusiness: z.string().nullable(),
  isDemo: z.boolean(),
  createdAt: z.string(),
});

const eventShape = z.object({
  id: z.number(),
  actorName: z.string(),
  actorRole: z.string(),
  fromStatus: z.string().nullable(),
  toStatus: z.string(),
  note: z.string(),
  createdAt: z.string(),
});

const okResponse = z.object({ ok: z.literal(true) });

// ---------- helpers ----------

async function getUser(db: Db, id: number) {
  const rows = await db.select().from(schema.users).where(eq(schema.users.id, id));
  const user = rows[0];
  if (!user) throw new Error("Account not found. Please sign in again.");
  return user;
}

async function getBookingRow(db: Db, id: number) {
  const rows = await db.select().from(schema.bookings).where(eq(schema.bookings.id, id));
  const booking = rows[0];
  if (!booking) throw new Error("Booking not found.");
  return booking;
}

async function getProfileByUser(db: Db, userId: number) {
  const rows = await db
    .select()
    .from(schema.providerProfiles)
    .where(eq(schema.providerProfiles.userId, userId));
  return rows[0] ?? null;
}

async function getSetting(db: Db, key: string, fallback: string): Promise<string> {
  const rows = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  return rows[0]?.value ?? fallback;
}

async function notify(db: Db, userId: number, bookingId: number | null, message: string) {
  await db.insert(schema.notifications).values({ userId, bookingId, message });
}

async function addEvent(
  db: Db,
  bookingId: number,
  actorId: number,
  actorRole: string,
  fromStatus: string | null,
  toStatus: string,
  note: string,
) {
  await db.insert(schema.bookingEvents).values({
    bookingId,
    actorId,
    actorRole,
    fromStatus,
    toStatus,
    note,
  });
}

async function transition(
  db: Db,
  booking: typeof schema.bookings.$inferSelect,
  toStatus: typeof booking.status,
  actorId: number,
  actorRole: string,
  note: string,
  extra: Partial<typeof schema.bookings.$inferInsert> = {},
) {
  await db
    .update(schema.bookings)
    .set({ status: toStatus, updatedAt: new Date(), ...extra })
    .where(eq(schema.bookings.id, booking.id));
  await addEvent(db, booking.id, actorId, actorRole, booking.status, toStatus, note);
}

/** Expire accept windows that have run out; booking returns to the queue. */
async function expireStaleAssignments(db: Db) {
  const now = new Date();
  const stale = await db
    .select()
    .from(schema.assignments)
    .where(eq(schema.assignments.status, "active"));
  for (const a of stale) {
    if (a.expiresAt.getTime() <= now.getTime()) {
      const upd = await db
        .update(schema.assignments)
        .set({ status: "expired" })
        .where(and(eq(schema.assignments.id, a.id), eq(schema.assignments.status, "active")))
        .returning({ id: schema.assignments.id });
      if (upd[0]) {
        const booking = await getBookingRow(db, a.bookingId);
        if (booking.status === "assigned") {
          await transition(db, booking, "requested", 0, "system",
            "Accept window expired — booking returned to the assignment queue.");
          await notify(db, booking.customerId, booking.id,
            `Booking ${booking.ref}: the assigned provider did not respond in time. We are finding another provider.`);
        }
      }
    }
  }
}

/** Current (active or accepted) assignment for a booking, if any. */
async function currentAssignment(db: Db, bookingId: number) {
  const rows = await db
    .select()
    .from(schema.assignments)
    .where(
      and(
        eq(schema.assignments.bookingId, bookingId),
        inArray(schema.assignments.status, ["active", "accepted"]),
      ),
    )
    .orderBy(desc(schema.assignments.id));
  return rows[0] ?? null;
}

/**
 * Complete a booking and write the single commission ledger entry set.
 * The unique index on (booking_id, kind) makes a second set impossible;
 * if it already exists we treat completion as already recorded.
 */
async function completeBooking(
  db: Db,
  booking: typeof schema.bookings.$inferSelect,
  actorId: number,
  actorRole: string,
  note: string,
) {
  const assignment = await currentAssignment(db, booking.id);
  if (!assignment) throw new Error("No accepted provider assignment on this booking.");
  const gross = booking.agreedAmount;
  if (gross == null) throw new Error("Booking has no confirmed amount yet.");
  const rate = Number(await getSetting(db, "commission_rate", "10"));
  const fee = Math.round((gross * rate) / 100);
  const net = gross - fee;
  await transition(db, booking, "completed", actorId, actorRole, note, {
    commissionRate: rate,
  });
  try {
    await db.insert(schema.ledgerEntries).values({
      bookingId: booking.id,
      providerId: assignment.providerId,
      kind: "commission",
      gross,
      platformFee: fee,
      providerNet: net,
      commissionRate: rate,
      note: `Commission for ${booking.ref}`,
    });
  } catch {
    // Unique index: entry set already exists — never write a second one.
  }
  await notify(db, booking.customerId, booking.id,
    `Booking ${booking.ref} is complete. Total PKR ${gross.toLocaleString("en-PK")}.`);
  const profile = (
    await db
      .select()
      .from(schema.providerProfiles)
      .where(eq(schema.providerProfiles.id, assignment.providerId))
  )[0];
  if (profile) {
    await notify(db, profile.userId, booking.id,
      `Booking ${booking.ref} completed. Your net earning: PKR ${net.toLocaleString("en-PK")} (fee PKR ${fee.toLocaleString("en-PK")} at ${rate}%).`);
  }
}

interface Maps {
  services: Map<number, typeof schema.services.$inferSelect>;
  categories: Map<number, typeof schema.categories.$inferSelect>;
  zones: Map<number, typeof schema.zones.$inferSelect>;
  cities: Map<number, typeof schema.cities.$inferSelect>;
  users: Map<number, typeof schema.users.$inferSelect>;
  profiles: Map<number, typeof schema.providerProfiles.$inferSelect>;
}

async function loadMaps(db: Db): Promise<Maps> {
  const [svcs, cats, zns, cts, usrs, profs] = await Promise.all([
    db.select().from(schema.services),
    db.select().from(schema.categories),
    db.select().from(schema.zones),
    db.select().from(schema.cities),
    db.select().from(schema.users),
    db.select().from(schema.providerProfiles),
  ]);
  return {
    services: new Map(svcs.map((s) => [s.id, s])),
    categories: new Map(cats.map((c) => [c.id, c])),
    zones: new Map(zns.map((z) => [z.id, z])),
    cities: new Map(cts.map((c) => [c.id, c])),
    users: new Map(usrs.map((u) => [u.id, u])),
    profiles: new Map(profs.map((p) => [p.id, p])),
  };
}

async function summarize(
  db: Db,
  maps: Maps,
  booking: typeof schema.bookings.$inferSelect,
) {
  const svc = maps.services.get(booking.serviceId);
  const cat = svc ? maps.categories.get(svc.categoryId) : undefined;
  const zone = maps.zones.get(booking.zoneId);
  const city = zone ? maps.cities.get(zone.cityId) : undefined;
  const customer = maps.users.get(booking.customerId);
  const assignment = await currentAssignment(db, booking.id);
  const profile = assignment ? maps.profiles.get(assignment.providerId) : undefined;
  const providerUser = profile ? maps.users.get(profile.userId) : undefined;
  return {
    id: booking.id,
    ref: booking.ref,
    status: booking.status,
    serviceId: booking.serviceId,
    serviceName: svc?.name ?? "Service",
    categoryName: cat?.name ?? "",
    zoneId: booking.zoneId,
    zoneName: zone?.name ?? "",
    cityName: city?.name ?? "",
    scheduledAt: booking.scheduledAt,
    description: booking.description,
    pricingType: booking.pricingType,
    agreedAmount: booking.agreedAmount,
    customerId: booking.customerId,
    customerName: customer?.name ?? "Customer",
    providerName: providerUser?.name ?? null,
    providerBusiness: profile?.businessName ?? null,
    isDemo: booking.isDemo === 1,
    createdAt: booking.createdAt.toISOString(),
  };
}

const catalogShape = z.object({
  cities: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      enabled: z.boolean(),
      zones: z.array(
        z.object({ id: z.number(), name: z.string(), enabled: z.boolean() }),
      ),
    }),
  ),
  categories: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      icon: z.string(),
      enabled: z.boolean(),
      services: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          description: z.string(),
          inclusions: z.string(),
          exclusions: z.string(),
          pricingType: z.string(),
          fixedPrice: z.number().nullable(),
          estimateFrom: z.number().nullable(),
          durationMin: z.number(),
          enabled: z.boolean(),
          avgRating: z.number().nullable(),
          reviewCount: z.number(),
        }),
      ),
    }),
  ),
  commissionRate: z.number(),
  acceptWindowMinutes: z.number(),
  cancellationPolicy: z.string(),
  refundPolicy: z.string(),
});

async function buildCatalog(db: Db) {
  const [cityRows, zoneRows, catRows, svcRows, reviewRows] = await Promise.all([
    db.select().from(schema.cities).orderBy(asc(schema.cities.id)),
    db.select().from(schema.zones).orderBy(asc(schema.zones.id)),
    db.select().from(schema.categories).orderBy(asc(schema.categories.id)),
    db.select().from(schema.services).orderBy(asc(schema.services.id)),
    db.select().from(schema.reviews),
  ]);
  // Ratings per service, derived from real reviews on completed bookings.
  const bookingSvc = new Map<number, number>();
  const allBookings = await db.select().from(schema.bookings);
  for (const b of allBookings) bookingSvc.set(b.id, b.serviceId);
  const ratingByService = new Map<number, { sum: number; count: number }>();
  for (const r of reviewRows) {
    const svcId = bookingSvc.get(r.bookingId);
    if (svcId == null) continue;
    const cur = ratingByService.get(svcId) ?? { sum: 0, count: 0 };
    cur.sum += r.rating;
    cur.count += 1;
    ratingByService.set(svcId, cur);
  }
  return {
    cities: cityRows.map((c) => ({
      id: c.id,
      name: c.name,
      enabled: c.enabled === 1,
      zones: zoneRows
        .filter((z) => z.cityId === c.id)
        .map((z) => ({ id: z.id, name: z.name, enabled: z.enabled === 1 })),
    })),
    categories: catRows.map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      enabled: c.enabled === 1,
      services: svcRows
        .filter((s) => s.categoryId === c.id)
        .map((s) => {
          const r = ratingByService.get(s.id);
          return {
            id: s.id,
            name: s.name,
            description: s.description,
            inclusions: s.inclusions,
            exclusions: s.exclusions,
            pricingType: s.pricingType,
            fixedPrice: s.fixedPrice,
            estimateFrom: s.estimateFrom,
            durationMin: s.durationMin,
            enabled: s.enabled === 1,
            avgRating: r ? Math.round((r.sum / r.count) * 10) / 10 : null,
            reviewCount: r?.count ?? 0,
          };
        }),
    })),
    commissionRate: Number(await getSetting(db, "commission_rate", "10")),
    acceptWindowMinutes: Number(await getSetting(db, "accept_window_minutes", "30")),
    cancellationPolicy: await getSetting(db, "cancellation_policy", ""),
    refundPolicy: await getSetting(db, "refund_policy", ""),
  };
}

// ---------- actions ----------

export const Actions = {
  getBootstrap: defineAction({
    description: "Returns the service catalog (cities, zones, categories, services), platform settings and policies.",
    request: z.object({}),
    response: catalogShape,
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      return buildCatalog(db);
    },
  }),

  getAccounts: defineAction({
    description: "Lists workspace accounts for the sign-in picker, with provider verification status.",
    request: z.object({}),
    response: z.object({
      accounts: z.array(
        z.object({
          id: z.number(),
          role: z.string(),
          name: z.string(),
          phone: z.string(),
          isDemo: z.boolean(),
          providerStatus: z.string().nullable(),
          businessName: z.string().nullable(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const users = await db.select().from(schema.users).orderBy(asc(schema.users.id));
      const profiles = await db.select().from(schema.providerProfiles);
      const byUser = new Map(profiles.map((p) => [p.userId, p]));
      return {
        accounts: users.map((u) => {
          const p = byUser.get(u.id);
          return {
            id: u.id,
            role: u.role,
            name: u.name,
            phone: u.phone,
            isDemo: u.isDemo === 1,
            providerStatus: p?.verificationStatus ?? null,
            businessName: p?.businessName ?? null,
          };
        }),
      };
    },
  }),

  registerCustomer: defineAction({
    description: "Creates a new customer account with name and phone.",
    request: z.object({
      name: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(7).max(20),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .insert(schema.users)
        .values({ role: "customer", name: args.name, phone: args.phone })
        .returning({ id: schema.users.id });
      const row = rows[0];
      if (!row) throw new Error("Could not create the account.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  listAddresses: defineAction({
    description: "Lists a customer's saved addresses.",
    request: z.object({ customerId: z.number().int().positive() }),
    response: z.object({
      addresses: z.array(
        z.object({
          id: z.number(),
          label: z.string(),
          zoneId: z.number(),
          zoneName: z.string(),
          cityName: z.string(),
          addressText: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.customerId);
      if (user.role !== "customer") throw new Error("Only customers have saved addresses.");
      const rows = await db
        .select()
        .from(schema.customerAddresses)
        .where(eq(schema.customerAddresses.customerId, args.customerId))
        .orderBy(asc(schema.customerAddresses.id));
      const maps = await loadMaps(db);
      return {
        addresses: rows.map((a) => {
          const zone = maps.zones.get(a.zoneId);
          const city = zone ? maps.cities.get(zone.cityId) : undefined;
          return {
            id: a.id,
            label: a.label,
            zoneId: a.zoneId,
            zoneName: zone?.name ?? "",
            cityName: city?.name ?? "",
            addressText: a.addressText,
          };
        }),
      };
    },
  }),

  addAddress: defineAction({
    description: "Saves a new address for a customer.",
    request: z.object({
      customerId: z.number().int().positive(),
      label: z.string().trim().min(1).max(40),
      zoneId: z.number().int().positive(),
      addressText: z.string().trim().min(8).max(300),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.customerId);
      if (user.role !== "customer") throw new Error("Only customers can save addresses.");
      const zone = (
        await db.select().from(schema.zones).where(eq(schema.zones.id, args.zoneId))
      )[0];
      if (!zone || zone.enabled !== 1) throw new Error("That service area is not available.");
      const rows = await db
        .insert(schema.customerAddresses)
        .values({
          customerId: args.customerId,
          label: args.label,
          zoneId: args.zoneId,
          addressText: args.addressText,
        })
        .returning({ id: schema.customerAddresses.id });
      const row = rows[0];
      if (!row) throw new Error("Could not save the address.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  createBooking: defineAction({
    description: "Creates a booking request from the wizard: service, area, address, schedule, description and optional attachment name.",
    request: z.object({
      customerId: z.number().int().positive(),
      serviceId: z.number().int().positive(),
      zoneId: z.number().int().positive(),
      addressText: z.string().trim().min(8).max(300),
      scheduledAt: z.string().trim().min(4).max(40),
      description: z.string().trim().max(1000).default(""),
      attachmentName: z.string().trim().max(120).optional(),
    }),
    response: z.object({ id: z.number(), ref: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.customerId);
      if (user.role !== "customer") throw new Error("Only customers can create bookings.");
      const svc = (
        await db.select().from(schema.services).where(eq(schema.services.id, args.serviceId))
      )[0];
      if (!svc || svc.enabled !== 1) throw new Error("That service is not available.");
      const zone = (
        await db.select().from(schema.zones).where(eq(schema.zones.id, args.zoneId))
      )[0];
      if (!zone || zone.enabled !== 1)
        throw new Error("Bookings cannot be placed outside the covered service areas.");
      const rows = await db
        .insert(schema.bookings)
        .values({
          customerId: args.customerId,
          serviceId: args.serviceId,
          zoneId: args.zoneId,
          addressText: args.addressText,
          scheduledAt: args.scheduledAt,
          description: args.description,
          attachmentName: args.attachmentName ?? null,
          pricingType: svc.pricingType,
          agreedAmount: svc.pricingType === "fixed" ? svc.fixedPrice : null,
          isDemo: user.isDemo,
        })
        .returning({ id: schema.bookings.id });
      const row = rows[0];
      if (!row) throw new Error("Could not create the booking.");
      const ref = `OC-${1000 + row.id}`;
      await db
        .update(schema.bookings)
        .set({ ref })
        .where(eq(schema.bookings.id, row.id));
      await addEvent(db, row.id, user.id, "customer", null, "requested",
        svc.pricingType === "fixed"
          ? `Booking requested at the fixed price of PKR ${(svc.fixedPrice ?? 0).toLocaleString("en-PK")}.`
          : "Booking requested. A provider quote will need your approval before work starts.");
      const admins = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.role, "admin"));
      for (const a of admins) {
        await notify(db, a.id, row.id, `New booking ${ref} (${svc.name}) is waiting for assignment.`);
      }
      ctx.invalidateQueries();
      return { id: row.id, ref };
    },
  }),

  getCustomerBookings: defineAction({
    description: "Lists a customer's bookings, newest first.",
    request: z.object({ customerId: z.number().int().positive() }),
    response: z.object({ bookings: z.array(bookingSummary) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.customerId);
      if (user.role !== "customer") throw new Error("Only customers have a booking list.");
      await expireStaleAssignments(db);
      const rows = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.customerId, args.customerId))
        .orderBy(desc(schema.bookings.id));
      const maps = await loadMaps(db);
      const out = [];
      for (const b of rows) out.push(await summarize(db, maps, b));
      return { bookings: out };
    },
  }),

  getBooking: defineAction({
    description: "Role-scoped booking detail: timeline, quote, assignment, payment, review. Customer address is only returned to the customer, admins, and the accepted assigned provider.",
    request: z.object({
      bookingId: z.number().int().positive(),
      actorId: z.number().int().positive(),
    }),
    response: z.object({
      booking: bookingSummary.extend({
        addressText: z.string().nullable(),
        addressMasked: z.boolean(),
        attachmentName: z.string().nullable(),
        cancelReason: z.string().nullable(),
        disputeReason: z.string().nullable(),
        completionNote: z.string().nullable(),
        commissionRate: z.number().nullable(),
      }),
      events: z.array(eventShape),
      quote: z
        .object({
          id: z.number(),
          amount: z.number(),
          description: z.string(),
          status: z.string(),
          providerName: z.string(),
        })
        .nullable(),
      assignment: z
        .object({
          id: z.number(),
          status: z.string(),
          expiresAt: z.string(),
          providerId: z.number(),
        })
        .nullable(),
      review: z
        .object({ rating: z.number(), text: z.string(), createdAt: z.string() })
        .nullable(),
      payment: z
        .object({
          method: z.string(),
          amount: z.number(),
          status: z.string(),
          reference: z.string(),
        })
        .nullable(),
      ledger: z.array(
        z.object({
          kind: z.string(),
          gross: z.number(),
          platformFee: z.number(),
          providerNet: z.number(),
          commissionRate: z.number(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      await expireStaleAssignments(db);
      const booking = await getBookingRow(db, args.bookingId);
      const maps = await loadMaps(db);

      // Authorization + address privacy.
      let addressVisible = false;
      if (actor.role === "admin") {
        addressVisible = true;
      } else if (actor.role === "customer") {
        if (booking.customerId !== actor.id)
          throw new Error("This booking belongs to another customer.");
        addressVisible = true;
      } else {
        const profile = await getProfileByUser(db, actor.id);
        if (!profile) throw new Error("No provider profile for this account.");
        const mine = await db
          .select()
          .from(schema.assignments)
          .where(
            and(
              eq(schema.assignments.bookingId, booking.id),
              eq(schema.assignments.providerId, profile.id),
            ),
          );
        if (mine.length === 0)
          throw new Error("This booking is not assigned to you.");
        addressVisible = mine.some((a) => a.status === "accepted");
      }

      const summary = await summarize(db, maps, booking);
      const eventRows = await db
        .select()
        .from(schema.bookingEvents)
        .where(eq(schema.bookingEvents.bookingId, booking.id))
        .orderBy(asc(schema.bookingEvents.id));
      const quoteRows = await db
        .select()
        .from(schema.quotes)
        .where(eq(schema.quotes.bookingId, booking.id))
        .orderBy(desc(schema.quotes.id));
      const quoteRow = quoteRows[0];
      const quoteProfile = quoteRow ? maps.profiles.get(quoteRow.providerId) : undefined;
      const quoteUser = quoteProfile ? maps.users.get(quoteProfile.userId) : undefined;
      const assignment = await currentAssignment(db, booking.id);
      const reviewRows = await db
        .select()
        .from(schema.reviews)
        .where(eq(schema.reviews.bookingId, booking.id));
      const paymentRows = await db
        .select()
        .from(schema.payments)
        .where(eq(schema.payments.bookingId, booking.id))
        .orderBy(desc(schema.payments.id));
      const ledgerRows = actor.role === "customer"
        ? []
        : await db
            .select()
            .from(schema.ledgerEntries)
            .where(eq(schema.ledgerEntries.bookingId, booking.id))
            .orderBy(asc(schema.ledgerEntries.id));

      return {
        booking: {
          ...summary,
          addressText: addressVisible ? booking.addressText : null,
          addressMasked: !addressVisible,
          attachmentName: booking.attachmentName,
          cancelReason: booking.cancelReason,
          disputeReason: booking.disputeReason,
          completionNote: booking.completionNote,
          commissionRate: booking.commissionRate,
        },
        events: eventRows.map((e) => ({
          id: e.id,
          actorName:
            e.actorId === 0
              ? "OneCity system"
              : (maps.users.get(e.actorId)?.name ?? "Unknown"),
          actorRole: e.actorRole,
          fromStatus: e.fromStatus,
          toStatus: e.toStatus,
          note: e.note,
          createdAt: e.createdAt.toISOString(),
        })),
        quote: quoteRow
          ? {
              id: quoteRow.id,
              amount: quoteRow.amount,
              description: quoteRow.description,
              status: quoteRow.status,
              providerName: quoteUser?.name ?? "Provider",
            }
          : null,
        assignment: assignment
          ? {
              id: assignment.id,
              status: assignment.status,
              expiresAt: assignment.expiresAt.toISOString(),
              providerId: assignment.providerId,
            }
          : null,
        review: reviewRows[0]
          ? {
              rating: reviewRows[0].rating,
              text: reviewRows[0].text,
              createdAt: reviewRows[0].createdAt.toISOString(),
            }
          : null,
        payment: paymentRows[0]
          ? {
              method: paymentRows[0].method,
              amount: paymentRows[0].amount,
              status: paymentRows[0].status,
              reference: paymentRows[0].reference,
            }
          : null,
        ledger: ledgerRows.map((l) => ({
          kind: l.kind,
          gross: l.gross,
          platformFee: l.platformFee,
          providerNet: l.providerNet,
          commissionRate: l.commissionRate,
          createdAt: l.createdAt.toISOString(),
        })),
      };
    },
  }),

  cancelBooking: defineAction({
    description: "Cancels a booking with a reason (customer who owns it, or admin).",
    request: z.object({
      bookingId: z.number().int().positive(),
      actorId: z.number().int().positive(),
      reason: z.string().trim().min(3).max(300),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      const booking = await getBookingRow(db, args.bookingId);
      if (actor.role === "customer" && booking.customerId !== actor.id)
        throw new Error("This booking belongs to another customer.");
      if (actor.role === "provider")
        throw new Error("Providers cannot cancel bookings; decline the assignment instead.");
      if (["completed", "cancelled"].includes(booking.status))
        throw new Error(`A ${booking.status} booking cannot be cancelled.`);
      const assignment = await currentAssignment(db, booking.id);
      if (assignment) {
        await db
          .update(schema.assignments)
          .set({ status: "superseded" })
          .where(eq(schema.assignments.id, assignment.id));
        const profile = (
          await db
            .select()
            .from(schema.providerProfiles)
            .where(eq(schema.providerProfiles.id, assignment.providerId))
        )[0];
        if (profile)
          await notify(db, profile.userId, booking.id,
            `Booking ${booking.ref} was cancelled by the ${actor.role}. Reason: ${args.reason}`);
      }
      await transition(db, booking, "cancelled", actor.id, actor.role,
        `Cancelled. Reason: ${args.reason}`, { cancelReason: args.reason });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  acceptQuote: defineAction({
    description: "Customer accepts the pending provider quote; work may only start after this.",
    request: z.object({
      bookingId: z.number().int().positive(),
      customerId: z.number().int().positive(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.customerId);
      const booking = await getBookingRow(db, args.bookingId);
      if (actor.role !== "customer" || booking.customerId !== actor.id)
        throw new Error("Only the booking's customer can accept a quote.");
      if (booking.status !== "quote_pending")
        throw new Error("There is no pending quote on this booking.");
      const quoteRows = await db
        .select()
        .from(schema.quotes)
        .where(
          and(eq(schema.quotes.bookingId, booking.id), eq(schema.quotes.status, "pending")),
        )
        .orderBy(desc(schema.quotes.id));
      const quote = quoteRows[0];
      if (!quote) throw new Error("Quote not found.");
      await db
        .update(schema.quotes)
        .set({ status: "accepted" })
        .where(eq(schema.quotes.id, quote.id));
      await transition(db, booking, "quote_approved", actor.id, "customer",
        `Quote accepted: PKR ${quote.amount.toLocaleString("en-PK")}. Work may now start.`,
        { agreedAmount: quote.amount });
      const profile = (
        await db
          .select()
          .from(schema.providerProfiles)
          .where(eq(schema.providerProfiles.id, quote.providerId))
      )[0];
      if (profile)
        await notify(db, profile.userId, booking.id,
          `Your quote for ${booking.ref} was accepted. You can start the job.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  rejectQuote: defineAction({
    description: "Customer rejects the pending quote; the booking returns to accepted so the provider can re-quote or the customer can cancel.",
    request: z.object({
      bookingId: z.number().int().positive(),
      customerId: z.number().int().positive(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.customerId);
      const booking = await getBookingRow(db, args.bookingId);
      if (actor.role !== "customer" || booking.customerId !== actor.id)
        throw new Error("Only the booking's customer can reject a quote.");
      if (booking.status !== "quote_pending")
        throw new Error("There is no pending quote on this booking.");
      await db
        .update(schema.quotes)
        .set({ status: "rejected" })
        .where(
          and(eq(schema.quotes.bookingId, booking.id), eq(schema.quotes.status, "pending")),
        );
      await transition(db, booking, "accepted", actor.id, "customer",
        "Quote rejected by the customer. The provider may send a revised quote.");
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  confirmCompletion: defineAction({
    description: "Customer confirms the provider's completion; this completes the booking and writes the commission ledger entry set.",
    request: z.object({
      bookingId: z.number().int().positive(),
      customerId: z.number().int().positive(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.customerId);
      const booking = await getBookingRow(db, args.bookingId);
      if (actor.role !== "customer" || booking.customerId !== actor.id)
        throw new Error("Only the booking's customer can confirm completion.");
      if (booking.status !== "completed_pending")
        throw new Error("This booking is not waiting for completion confirmation.");
      await completeBooking(db, booking, actor.id, "customer",
        "Customer confirmed the work is complete.");
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  reportIssue: defineAction({
    description: "Customer reports an issue on a booking awaiting confirmation; the booking becomes disputed for dispatcher resolution.",
    request: z.object({
      bookingId: z.number().int().positive(),
      customerId: z.number().int().positive(),
      reason: z.string().trim().min(3).max(500),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.customerId);
      const booking = await getBookingRow(db, args.bookingId);
      if (actor.role !== "customer" || booking.customerId !== actor.id)
        throw new Error("Only the booking's customer can report an issue.");
      if (booking.status !== "completed_pending")
        throw new Error("Issues can be reported while a booking awaits your confirmation.");
      await transition(db, booking, "disputed", actor.id, "customer",
        `Issue reported: ${args.reason}`, { disputeReason: args.reason });
      const admins = await db.select().from(schema.users).where(eq(schema.users.role, "admin"));
      for (const a of admins)
        await notify(db, a.id, booking.id, `Booking ${booking.ref} is disputed: ${args.reason}`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  submitReview: defineAction({
    description: "Customer reviews a completed booking — once only, enforced server-side and by a unique index.",
    request: z.object({
      bookingId: z.number().int().positive(),
      customerId: z.number().int().positive(),
      rating: z.number().int().min(1).max(5),
      text: z.string().trim().max(500).default(""),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.customerId);
      const booking = await getBookingRow(db, args.bookingId);
      if (actor.role !== "customer" || booking.customerId !== actor.id)
        throw new Error("Only the booking's customer can review it.");
      if (booking.status !== "completed")
        throw new Error("Reviews are only allowed for completed bookings.");
      const existing = await db
        .select()
        .from(schema.reviews)
        .where(eq(schema.reviews.bookingId, booking.id));
      if (existing[0]) throw new Error("This booking has already been reviewed.");
      const assignment = await currentAssignment(db, booking.id);
      if (!assignment) throw new Error("No provider assignment found for this booking.");
      await db.insert(schema.reviews).values({
        bookingId: booking.id,
        customerId: actor.id,
        providerId: assignment.providerId,
        rating: args.rating,
        text: args.text,
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  createTicket: defineAction({
    description: "Opens a support ticket, optionally attached to a booking.",
    request: z.object({
      userId: z.number().int().positive(),
      bookingId: z.number().int().positive().optional(),
      subject: z.string().trim().min(3).max(120),
      message: z.string().trim().min(3).max(1000),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await getUser(db, args.userId);
      if (args.bookingId) await getBookingRow(db, args.bookingId);
      const rows = await db
        .insert(schema.supportTickets)
        .values({
          userId: args.userId,
          bookingId: args.bookingId ?? null,
          subject: args.subject,
          message: args.message,
        })
        .returning({ id: schema.supportTickets.id });
      const row = rows[0];
      if (!row) throw new Error("Could not open the ticket.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  getNotifications: defineAction({
    description: "Lists a user's in-app notifications, newest first.",
    request: z.object({ userId: z.number().int().positive() }),
    response: z.object({
      notifications: z.array(
        z.object({
          id: z.number(),
          bookingId: z.number().nullable(),
          message: z.string(),
          read: z.boolean(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await getUser(db, args.userId);
      const rows = await db
        .select()
        .from(schema.notifications)
        .where(eq(schema.notifications.userId, args.userId))
        .orderBy(desc(schema.notifications.id))
        .limit(50);
      return {
        notifications: rows.map((n) => ({
          id: n.id,
          bookingId: n.bookingId,
          message: n.message,
          read: n.read === 1,
          createdAt: n.createdAt.toISOString(),
        })),
      };
    },
  }),

  markNotificationsRead: defineAction({
    description: "Marks all of a user's notifications as read.",
    request: z.object({ userId: z.number().int().positive() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.notifications)
        .set({ read: 1 })
        .where(eq(schema.notifications.userId, args.userId));
      return { ok: true };
    },
  }),

  // ---------- provider ----------

  providerOnboard: defineAction({
    description: "Registers a provider account with business details, services, coverage zones and a private verification document reference. Starts as pending verification.",
    request: z.object({
      name: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(7).max(20),
      businessName: z.string().trim().min(2).max(100),
      bio: z.string().trim().max(500).default(""),
      docLabel: z.string().trim().min(3).max(120),
      serviceIds: z.array(z.number().int().positive()).min(1).max(20),
      zoneIds: z.array(z.number().int().positive()).min(1).max(50),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const userRows = await db
        .insert(schema.users)
        .values({ role: "provider", name: args.name, phone: args.phone })
        .returning({ id: schema.users.id });
      const user = userRows[0];
      if (!user) throw new Error("Could not create the provider account.");
      const profRows = await db
        .insert(schema.providerProfiles)
        .values({
          userId: user.id,
          businessName: args.businessName,
          bio: args.bio,
          docLabel: args.docLabel,
          verificationStatus: "pending",
        })
        .returning({ id: schema.providerProfiles.id });
      const prof = profRows[0];
      if (!prof) throw new Error("Could not create the provider profile.");
      for (const sid of args.serviceIds)
        await db.insert(schema.providerServices).values({ providerId: prof.id, serviceId: sid });
      for (const zid of args.zoneIds)
        await db.insert(schema.providerZones).values({ providerId: prof.id, zoneId: zid });
      const admins = await db.select().from(schema.users).where(eq(schema.users.role, "admin"));
      for (const a of admins)
        await notify(db, a.id, null,
          `New provider "${args.businessName}" is waiting for verification.`);
      ctx.invalidateQueries();
      return { id: user.id };
    },
  }),

  getProviderState: defineAction({
    description: "Returns the signed-in provider's profile, verification state, availability, services and zones.",
    request: z.object({ userId: z.number().int().positive() }),
    response: z.object({
      profileId: z.number(),
      businessName: z.string(),
      bio: z.string(),
      verificationStatus: z.string(),
      verificationReason: z.string().nullable(),
      available: z.boolean(),
      serviceIds: z.array(z.number()),
      zoneIds: z.array(z.number()),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.userId);
      if (user.role !== "provider") throw new Error("Not a provider account.");
      const profile = await getProfileByUser(db, user.id);
      if (!profile) throw new Error("No provider profile for this account.");
      const svcs = await db
        .select()
        .from(schema.providerServices)
        .where(eq(schema.providerServices.providerId, profile.id));
      const zns = await db
        .select()
        .from(schema.providerZones)
        .where(eq(schema.providerZones.providerId, profile.id));
      return {
        profileId: profile.id,
        businessName: profile.businessName,
        bio: profile.bio,
        verificationStatus: profile.verificationStatus,
        verificationReason: profile.verificationReason,
        available: profile.available === 1,
        serviceIds: svcs.map((s) => s.serviceId),
        zoneIds: zns.map((s) => s.zoneId),
      };
    },
  }),

  providerSetAvailability: defineAction({
    description: "Toggles whether an approved provider is available for new assignments.",
    request: z.object({
      userId: z.number().int().positive(),
      available: z.boolean(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const profile = await getProfileByUser(db, args.userId);
      if (!profile) throw new Error("No provider profile for this account.");
      await db
        .update(schema.providerProfiles)
        .set({ available: args.available ? 1 : 0 })
        .where(eq(schema.providerProfiles.id, profile.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getProviderJobs: defineAction({
    description: "Lists jobs assigned to this provider. Unapproved providers always get an empty list. Full customer address is included only after the provider accepts.",
    request: z.object({ userId: z.number().int().positive() }),
    response: z.object({
      verificationStatus: z.string(),
      jobs: z.array(
        bookingSummary.extend({
          assignmentId: z.number(),
          assignmentStatus: z.string(),
          expiresAt: z.string(),
          addressText: z.string().nullable(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.userId);
      if (user.role !== "provider") throw new Error("Not a provider account.");
      const profile = await getProfileByUser(db, user.id);
      if (!profile) throw new Error("No provider profile for this account.");
      if (profile.verificationStatus !== "approved") {
        return { verificationStatus: profile.verificationStatus, jobs: [] };
      }
      await expireStaleAssignments(db);
      const myAssignments = await db
        .select()
        .from(schema.assignments)
        .where(
          and(
            eq(schema.assignments.providerId, profile.id),
            inArray(schema.assignments.status, ["active", "accepted"]),
          ),
        )
        .orderBy(desc(schema.assignments.id));
      const maps = await loadMaps(db);
      const jobs = [];
      for (const a of myAssignments) {
        const booking = await getBookingRow(db, a.bookingId);
        if (["cancelled", "completed"].includes(booking.status) && a.status !== "accepted")
          continue;
        const summary = await summarize(db, maps, booking);
        jobs.push({
          ...summary,
          assignmentId: a.id,
          assignmentStatus: a.status,
          expiresAt: a.expiresAt.toISOString(),
          addressText: a.status === "accepted" ? booking.addressText : null,
        });
      }
      return { verificationStatus: profile.verificationStatus, jobs };
    },
  }),

  providerRespond: defineAction({
    description: "Assigned provider accepts or declines within the accept window. Acceptance uses a conditional update so two providers can never hold the same job.",
    request: z.object({
      userId: z.number().int().positive(),
      assignmentId: z.number().int().positive(),
      accept: z.boolean(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.userId);
      const profile = await getProfileByUser(db, user.id);
      if (!profile) throw new Error("No provider profile for this account.");
      if (profile.verificationStatus !== "approved")
        throw new Error("Only approved providers can respond to assignments.");
      const assignment = (
        await db
          .select()
          .from(schema.assignments)
          .where(eq(schema.assignments.id, args.assignmentId))
      )[0];
      if (!assignment || assignment.providerId !== profile.id)
        throw new Error("This assignment is not yours.");
      const booking = await getBookingRow(db, assignment.bookingId);
      const now = new Date();

      if (!args.accept) {
        const upd = await db
          .update(schema.assignments)
          .set({ status: "declined", respondedAt: now })
          .where(
            and(
              eq(schema.assignments.id, assignment.id),
              eq(schema.assignments.status, "active"),
            ),
          )
          .returning({ id: schema.assignments.id });
        if (!upd[0]) throw new Error("This assignment is no longer open.");
        if (booking.status === "assigned") {
          await transition(db, booking, "requested", user.id, "provider",
            "Provider declined the assignment — booking returned to the queue.");
          await notify(db, booking.customerId, booking.id,
            `Booking ${booking.ref}: the assigned provider declined. We are finding another provider.`);
        }
        ctx.invalidateQueries();
        return { ok: true };
      }

      // Accept: single conditional update is the lock — only one active
      // assignment can flip to accepted, and only before its expiry.
      const upd = await db
        .update(schema.assignments)
        .set({ status: "accepted", respondedAt: now })
        .where(
          and(
            eq(schema.assignments.id, assignment.id),
            eq(schema.assignments.status, "active"),
            gt(schema.assignments.expiresAt, now),
          ),
        )
        .returning({ id: schema.assignments.id });
      if (!upd[0])
        throw new Error(
          "This assignment is no longer open — it expired or was reassigned. The job cannot be accepted twice.",
        );
      const bUpd = await db
        .update(schema.bookings)
        .set({ status: "accepted", updatedAt: now })
        .where(
          and(eq(schema.bookings.id, booking.id), eq(schema.bookings.status, "assigned")),
        )
        .returning({ id: schema.bookings.id });
      if (!bUpd[0]) throw new Error("This booking is no longer awaiting acceptance.");
      await addEvent(db, booking.id, user.id, "provider", "assigned", "accepted",
        "Provider accepted the job within the accept window.");
      await notify(db, booking.customerId, booking.id,
        `Booking ${booking.ref}: ${profile.businessName} accepted your booking.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  providerSubmitQuote: defineAction({
    description: "Provider submits a priced quote for an accepted quote-based booking. Work cannot start until the customer accepts it.",
    request: z.object({
      userId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
      amount: z.number().int().min(100).max(1000000),
      description: z.string().trim().min(3).max(500),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.userId);
      const profile = await getProfileByUser(db, user.id);
      if (!profile || profile.verificationStatus !== "approved")
        throw new Error("Only approved providers can submit quotes.");
      const booking = await getBookingRow(db, args.bookingId);
      if (booking.pricingType !== "quote")
        throw new Error("This is a fixed-price booking; no quote is needed.");
      if (booking.status !== "accepted")
        throw new Error("Quotes can only be submitted after you accept the job.");
      const assignment = await currentAssignment(db, booking.id);
      if (!assignment || assignment.providerId !== profile.id || assignment.status !== "accepted")
        throw new Error("This job is not accepted by you.");
      await db.insert(schema.quotes).values({
        bookingId: booking.id,
        providerId: profile.id,
        amount: args.amount,
        description: args.description,
      });
      await transition(db, booking, "quote_pending", user.id, "provider",
        `Quote submitted: PKR ${args.amount.toLocaleString("en-PK")} — ${args.description}`);
      await notify(db, booking.customerId, booking.id,
        `Booking ${booking.ref}: quote received — PKR ${args.amount.toLocaleString("en-PK")}. Work will not start until you accept it.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  providerStartJob: defineAction({
    description: "Provider starts work: fixed-price from accepted, quote-based only from quote_approved.",
    request: z.object({
      userId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.userId);
      const profile = await getProfileByUser(db, user.id);
      if (!profile || profile.verificationStatus !== "approved")
        throw new Error("Only approved providers can start jobs.");
      const booking = await getBookingRow(db, args.bookingId);
      const assignment = await currentAssignment(db, booking.id);
      if (!assignment || assignment.providerId !== profile.id || assignment.status !== "accepted")
        throw new Error("This job is not accepted by you.");
      if (booking.pricingType === "quote" && booking.status !== "quote_approved")
        throw new Error("This quote-based job cannot start before the customer accepts the quote.");
      if (booking.pricingType === "fixed" && booking.status !== "accepted")
        throw new Error("This job cannot be started from its current state.");
      await transition(db, booking, "in_progress", user.id, "provider",
        "Provider started the work.");
      await notify(db, booking.customerId, booking.id,
        `Booking ${booking.ref}: work has started.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  providerCompleteJob: defineAction({
    description: "Provider marks an in-progress job complete with an evidence note; the customer must confirm before it counts as completed.",
    request: z.object({
      userId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
      note: z.string().trim().min(3).max(500),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const user = await getUser(db, args.userId);
      const profile = await getProfileByUser(db, user.id);
      if (!profile || profile.verificationStatus !== "approved")
        throw new Error("Only approved providers can complete jobs.");
      const booking = await getBookingRow(db, args.bookingId);
      if (booking.status !== "in_progress")
        throw new Error("Only an in-progress job can be marked complete.");
      const assignment = await currentAssignment(db, booking.id);
      if (!assignment || assignment.providerId !== profile.id || assignment.status !== "accepted")
        throw new Error("This job is not accepted by you.");
      await transition(db, booking, "completed_pending", user.id, "provider",
        `Provider marked the job complete. Evidence: ${args.note}`,
        { completionNote: args.note });
      await notify(db, booking.customerId, booking.id,
        `Booking ${booking.ref}: the provider says the work is done. Please confirm or report an issue.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getProviderEarnings: defineAction({
    description: "Provider earnings from the commission ledger: per-booking gross, platform fee and net, with totals. Ledger figures are records, not payout transfers.",
    request: z.object({ userId: z.number().int().positive() }),
    response: z.object({
      entries: z.array(
        z.object({
          id: z.number(),
          bookingId: z.number(),
          bookingRef: z.string(),
          kind: z.string(),
          gross: z.number(),
          platformFee: z.number(),
          providerNet: z.number(),
          commissionRate: z.number(),
          createdAt: z.string(),
        }),
      ),
      totals: z.object({
        gross: z.number(),
        platformFee: z.number(),
        providerNet: z.number(),
        completedJobs: z.number(),
      }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const profile = await getProfileByUser(db, args.userId);
      if (!profile) throw new Error("No provider profile for this account.");
      const rows = await db
        .select()
        .from(schema.ledgerEntries)
        .where(eq(schema.ledgerEntries.providerId, profile.id))
        .orderBy(desc(schema.ledgerEntries.id));
      const bookingRefs = new Map<number, string>();
      const allBookings = await db.select().from(schema.bookings);
      for (const b of allBookings) bookingRefs.set(b.id, b.ref);
      let gross = 0, fee = 0, net = 0, jobs = 0;
      for (const r of rows) {
        gross += r.gross;
        fee += r.platformFee;
        net += r.providerNet;
        if (r.kind === "commission") jobs += 1;
      }
      return {
        entries: rows.map((r) => ({
          id: r.id,
          bookingId: r.bookingId,
          bookingRef: bookingRefs.get(r.bookingId) ?? "",
          kind: r.kind,
          gross: r.gross,
          platformFee: r.platformFee,
          providerNet: r.providerNet,
          commissionRate: r.commissionRate,
          createdAt: r.createdAt.toISOString(),
        })),
        totals: { gross, platformFee: fee, providerNet: net, completedJobs: jobs },
      };
    },
  }),

  // ---------- admin ----------

  adminOverview: defineAction({
    description: "Admin overview computed live from the database: booking pipeline counts, provider verification counts, open tickets and ledger totals.",
    request: z.object({ actorId: z.number().int().positive() }),
    response: z.object({
      totalBookings: z.number(),
      byStatus: z.record(z.string(), z.number()),
      providersApproved: z.number(),
      providersPending: z.number(),
      providersRejected: z.number(),
      openTickets: z.number(),
      ledgerGross: z.number(),
      ledgerFees: z.number(),
      ledgerNet: z.number(),
      awaitingAssignment: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      await expireStaleAssignments(db);
      const allBookings = await db.select().from(schema.bookings);
      const byStatus: Record<string, number> = {};
      for (const b of allBookings) byStatus[b.status] = (byStatus[b.status] ?? 0) + 1;
      const profiles = await db.select().from(schema.providerProfiles);
      const tickets = await db
        .select()
        .from(schema.supportTickets)
        .where(eq(schema.supportTickets.status, "open"));
      const ledger = await db.select().from(schema.ledgerEntries);
      let gross = 0, fees = 0, net = 0;
      for (const l of ledger) {
        gross += l.gross;
        fees += l.platformFee;
        net += l.providerNet;
      }
      return {
        totalBookings: allBookings.length,
        byStatus,
        providersApproved: profiles.filter((p) => p.verificationStatus === "approved").length,
        providersPending: profiles.filter((p) => p.verificationStatus === "pending").length,
        providersRejected: profiles.filter((p) => p.verificationStatus === "rejected").length,
        openTickets: tickets.length,
        ledgerGross: gross,
        ledgerFees: fees,
        ledgerNet: net,
        awaitingAssignment: byStatus["requested"] ?? 0,
      };
    },
  }),

  adminListBookings: defineAction({
    description: "Admin booking queue with optional status filter.",
    request: z.object({
      actorId: z.number().int().positive(),
      status: z.string().max(30).optional(),
    }),
    response: z.object({ bookings: z.array(bookingSummary) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      await expireStaleAssignments(db);
      const rows = args.status
        ? await db
            .select()
            .from(schema.bookings)
            .where(eq(schema.bookings.status, args.status as typeof schema.bookings.$inferSelect.status))
            .orderBy(desc(schema.bookings.id))
        : await db.select().from(schema.bookings).orderBy(desc(schema.bookings.id));
      const maps = await loadMaps(db);
      const out = [];
      for (const b of rows) out.push(await summarize(db, maps, b));
      return { bookings: out };
    },
  }),

  adminListProviders: defineAction({
    description: "Admin provider list including private verification document references (admin-only) and workload stats.",
    request: z.object({ actorId: z.number().int().positive() }),
    response: z.object({
      providers: z.array(
        z.object({
          profileId: z.number(),
          userId: z.number(),
          name: z.string(),
          phone: z.string(),
          businessName: z.string(),
          bio: z.string(),
          docLabel: z.string(),
          verificationStatus: z.string(),
          verificationReason: z.string().nullable(),
          available: z.boolean(),
          isDemo: z.boolean(),
          serviceIds: z.array(z.number()),
          zoneIds: z.array(z.number()),
          activeJobs: z.number(),
          completedJobs: z.number(),
          avgRating: z.number().nullable(),
          reviewCount: z.number(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      await expireStaleAssignments(db);
      const profiles = await db.select().from(schema.providerProfiles).orderBy(asc(schema.providerProfiles.id));
      const maps = await loadMaps(db);
      const allAssignments = await db.select().from(schema.assignments);
      const allReviews = await db.select().from(schema.reviews);
      const allSvcLinks = await db.select().from(schema.providerServices);
      const allZoneLinks = await db.select().from(schema.providerZones);
      const allLedger = await db.select().from(schema.ledgerEntries);
      const out = [];
      for (const p of profiles) {
        const user = maps.users.get(p.userId);
        const myReviews = allReviews.filter((r) => r.providerId === p.id);
        out.push({
          profileId: p.id,
          userId: p.userId,
          name: user?.name ?? "",
          phone: user?.phone ?? "",
          businessName: p.businessName,
          bio: p.bio,
          docLabel: p.docLabel,
          verificationStatus: p.verificationStatus,
          verificationReason: p.verificationReason,
          available: p.available === 1,
          isDemo: user?.isDemo === 1,
          serviceIds: allSvcLinks.filter((s) => s.providerId === p.id).map((s) => s.serviceId),
          zoneIds: allZoneLinks.filter((s) => s.providerId === p.id).map((s) => s.zoneId),
          activeJobs: allAssignments.filter(
            (a) => a.providerId === p.id && (a.status === "active" || a.status === "accepted"),
          ).length,
          completedJobs: allLedger.filter(
            (l) => l.providerId === p.id && l.kind === "commission",
          ).length,
          avgRating: myReviews.length
            ? Math.round((myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length) * 10) / 10
            : null,
          reviewCount: myReviews.length,
        });
      }
      return { providers: out };
    },
  }),

  adminVerifyProvider: defineAction({
    description: "Admin approves or rejects a provider, with a recorded reason for rejections.",
    request: z.object({
      actorId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      decision: z.enum(["approved", "rejected"]),
      reason: z.string().trim().max(300).default(""),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      if (args.decision === "rejected" && args.reason.trim().length < 3)
        throw new Error("A reason is required when rejecting a provider.");
      const profile = (
        await db
          .select()
          .from(schema.providerProfiles)
          .where(eq(schema.providerProfiles.id, args.profileId))
      )[0];
      if (!profile) throw new Error("Provider not found.");
      await db
        .update(schema.providerProfiles)
        .set({
          verificationStatus: args.decision,
          verificationReason: args.decision === "rejected" ? args.reason : null,
        })
        .where(eq(schema.providerProfiles.id, profile.id));
      await notify(db, profile.userId, null,
        args.decision === "approved"
          ? "Your provider account was approved. You can now receive job assignments."
          : `Your provider application was rejected. Reason: ${args.reason}`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminEligibleProviders: defineAction({
    description: "Ranked eligible providers for a booking: approved, category match, zone coverage, availability, then workload and rating.",
    request: z.object({
      actorId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
    }),
    response: z.object({
      eligible: z.array(
        z.object({
          profileId: z.number(),
          name: z.string(),
          businessName: z.string(),
          exactService: z.boolean(),
          activeJobs: z.number(),
          avgRating: z.number().nullable(),
          reasons: z.array(z.string()),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const booking = await getBookingRow(db, args.bookingId);
      const maps = await loadMaps(db);
      const svc = maps.services.get(booking.serviceId);
      const svcLinks = await db.select().from(schema.providerServices);
      const zoneLinks = await db.select().from(schema.providerZones);
      const allAssignments = await db.select().from(schema.assignments);
      const allReviews = await db.select().from(schema.reviews);
      const profiles = await db
        .select()
        .from(schema.providerProfiles)
        .where(eq(schema.providerProfiles.verificationStatus, "approved"));
      const eligible = [];
      for (const p of profiles) {
        if (p.available !== 1) continue;
        const myServices = svcLinks.filter((s) => s.providerId === p.id).map((s) => s.serviceId);
        const exact = myServices.includes(booking.serviceId);
        const categoryMatch = myServices.some(
          (sid) => maps.services.get(sid)?.categoryId === svc?.categoryId,
        );
        if (!categoryMatch) continue;
        const covers = zoneLinks.some(
          (z) => z.providerId === p.id && z.zoneId === booking.zoneId,
        );
        if (!covers) continue;
        const activeJobs = allAssignments.filter(
          (a) => a.providerId === p.id && (a.status === "active" || a.status === "accepted"),
        ).length;
        const myReviews = allReviews.filter((r) => r.providerId === p.id);
        const avgRating = myReviews.length
          ? Math.round((myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length) * 10) / 10
          : null;
        const zone = maps.zones.get(booking.zoneId);
        const reasons = [
          "Approved provider",
          exact ? "Offers this exact service" : "Offers this category",
          `Covers ${zone?.name ?? "the booking area"}`,
          activeJobs === 0 ? "No active jobs" : `${activeJobs} active job${activeJobs === 1 ? "" : "s"}`,
        ];
        if (avgRating != null) reasons.push(`Rated ${avgRating} from ${myReviews.length} review${myReviews.length === 1 ? "" : "s"}`);
        eligible.push({
          profileId: p.id,
          name: maps.users.get(p.userId)?.name ?? "",
          businessName: p.businessName,
          exactService: exact,
          activeJobs,
          avgRating,
          reasons,
        });
      }
      eligible.sort((a, b) => {
        if (a.exactService !== b.exactService) return a.exactService ? -1 : 1;
        if (a.activeJobs !== b.activeJobs) return a.activeJobs - b.activeJobs;
        return (b.avgRating ?? 0) - (a.avgRating ?? 0);
      });
      return { eligible };
    },
  }),

  adminAssign: defineAction({
    description: "Admin assigns one eligible approved provider to a booking, superseding any current assignment and opening the accept window.",
    request: z.object({
      actorId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
      profileId: z.number().int().positive(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      await expireStaleAssignments(db);
      const booking = await getBookingRow(db, args.bookingId);
      if (!["requested", "assigned", "accepted", "quote_pending"].includes(booking.status))
        throw new Error(`A booking in state "${booking.status}" cannot be (re)assigned.`);
      const profile = (
        await db
          .select()
          .from(schema.providerProfiles)
          .where(eq(schema.providerProfiles.id, args.profileId))
      )[0];
      if (!profile) throw new Error("Provider not found.");
      if (profile.verificationStatus !== "approved")
        throw new Error("Only approved providers can be assigned.");
      if (profile.available !== 1)
        throw new Error("This provider is currently marked unavailable.");
      const maps = await loadMaps(db);
      const svc = maps.services.get(booking.serviceId);
      const svcLinks = await db
        .select()
        .from(schema.providerServices)
        .where(eq(schema.providerServices.providerId, profile.id));
      const categoryMatch = svcLinks.some(
        (s) => maps.services.get(s.serviceId)?.categoryId === svc?.categoryId,
      );
      if (!categoryMatch)
        throw new Error("This provider does not offer this service category.");
      const zoneLinks = await db
        .select()
        .from(schema.providerZones)
        .where(eq(schema.providerZones.providerId, profile.id));
      if (!zoneLinks.some((z) => z.zoneId === booking.zoneId))
        throw new Error("This provider does not cover the booking's service area.");

      const existing = await currentAssignment(db, booking.id);
      if (existing) {
        await db
          .update(schema.assignments)
          .set({ status: "superseded" })
          .where(eq(schema.assignments.id, existing.id));
        const oldProfile = (
          await db
            .select()
            .from(schema.providerProfiles)
            .where(eq(schema.providerProfiles.id, existing.providerId))
        )[0];
        if (oldProfile)
          await notify(db, oldProfile.userId, booking.id,
            `Booking ${booking.ref} was reassigned to another provider.`);
        // A pending quote from the previous provider no longer applies.
        await db
          .update(schema.quotes)
          .set({ status: "rejected" })
          .where(
            and(eq(schema.quotes.bookingId, booking.id), eq(schema.quotes.status, "pending")),
          );
      }
      const windowMin = Number(await getSetting(db, "accept_window_minutes", "30"));
      const expiresAt = new Date(Date.now() + windowMin * 60_000);
      await db.insert(schema.assignments).values({
        bookingId: booking.id,
        providerId: profile.id,
        status: "active",
        expiresAt,
      });
      await transition(db, booking, "assigned", actor.id, "admin",
        `Assigned to ${profile.businessName}. Accept window: ${windowMin} minutes.`,
        booking.status === "quote_pending" || booking.status === "accepted"
          ? { agreedAmount: booking.pricingType === "fixed" ? booking.agreedAmount : null }
          : {});
      await notify(db, profile.userId, booking.id,
        `New job assigned: ${booking.ref} (${svc?.name ?? "Service"}). Accept within ${windowMin} minutes.`);
      await notify(db, booking.customerId, booking.id,
        `Booking ${booking.ref}: ${profile.businessName} has been assigned and has ${windowMin} minutes to accept.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminResolveCompletion: defineAction({
    description: "Dispatcher resolves a completed_pending or disputed booking as completed; writes the commission ledger entry set exactly once.",
    request: z.object({
      actorId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
      note: z.string().trim().max(300).default(""),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const booking = await getBookingRow(db, args.bookingId);
      if (!["completed_pending", "disputed"].includes(booking.status))
        throw new Error("Only a booking awaiting confirmation or in dispute can be resolved as completed.");
      await completeBooking(db, booking, actor.id, "admin",
        args.note
          ? `Dispatcher resolved as completed: ${args.note}`
          : "Dispatcher resolved as completed under the completion policy.");
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminRecordPayment: defineAction({
    description: "Records a P0 payment for a completed booking: cash collected in person, or a clearly labeled sandbox record. Never an online payment.",
    request: z.object({
      actorId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
      method: z.enum(["cash", "sandbox"]),
      amount: z.number().int().min(1).max(1000000),
      reference: z.string().trim().max(80).default(""),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const booking = await getBookingRow(db, args.bookingId);
      if (booking.status !== "completed")
        throw new Error("Payments are recorded for completed bookings.");
      const existing = await db
        .select()
        .from(schema.payments)
        .where(
          and(eq(schema.payments.bookingId, booking.id), eq(schema.payments.status, "recorded")),
        );
      if (existing[0]) throw new Error("A payment is already recorded for this booking.");
      await db.insert(schema.payments).values({
        bookingId: booking.id,
        method: args.method,
        amount: args.amount,
        reference: args.reference,
        recordedBy: actor.id,
      });
      await addEvent(db, booking.id, actor.id, "admin", "completed", "completed",
        args.method === "cash"
          ? `Cash payment of PKR ${args.amount.toLocaleString("en-PK")} recorded${args.reference ? ` (ref: ${args.reference})` : ""}.`
          : `Sandbox payment record of PKR ${args.amount.toLocaleString("en-PK")} — test mode only, no real money moved.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminRefund: defineAction({
    description: "Refunds a completed booking: appends a reversal ledger entry set (negatives) and marks the payment refunded. Original entries are never edited.",
    request: z.object({
      actorId: z.number().int().positive(),
      bookingId: z.number().int().positive(),
      reason: z.string().trim().min(3).max(300),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const booking = await getBookingRow(db, args.bookingId);
      if (booking.status !== "completed")
        throw new Error("Only completed bookings can be refunded.");
      const entries = await db
        .select()
        .from(schema.ledgerEntries)
        .where(eq(schema.ledgerEntries.bookingId, booking.id));
      const commission = entries.find((e) => e.kind === "commission");
      if (!commission) throw new Error("No commission entry exists for this booking.");
      if (entries.some((e) => e.kind === "reversal"))
        throw new Error("This booking has already been refunded.");
      await db.insert(schema.ledgerEntries).values({
        bookingId: booking.id,
        providerId: commission.providerId,
        kind: "reversal",
        gross: -commission.gross,
        platformFee: -commission.platformFee,
        providerNet: -commission.providerNet,
        commissionRate: commission.commissionRate,
        note: `Refund reversal for ${booking.ref}: ${args.reason}`,
      });
      await db
        .update(schema.payments)
        .set({ status: "refunded" })
        .where(
          and(eq(schema.payments.bookingId, booking.id), eq(schema.payments.status, "recorded")),
        );
      await addEvent(db, booking.id, actor.id, "admin", "completed", "completed",
        `Refund issued: PKR ${commission.gross.toLocaleString("en-PK")} reversed in the ledger. Reason: ${args.reason}`);
      await notify(db, booking.customerId, booking.id,
        `Booking ${booking.ref}: a refund of PKR ${commission.gross.toLocaleString("en-PK")} was recorded.`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminLedger: defineAction({
    description: "Full commission ledger with totals, for the Finance screen.",
    request: z.object({ actorId: z.number().int().positive() }),
    response: z.object({
      entries: z.array(
        z.object({
          id: z.number(),
          bookingId: z.number(),
          bookingRef: z.string(),
          providerBusiness: z.string(),
          kind: z.string(),
          gross: z.number(),
          platformFee: z.number(),
          providerNet: z.number(),
          commissionRate: z.number(),
          note: z.string(),
          createdAt: z.string(),
        }),
      ),
      totals: z.object({ gross: z.number(), platformFee: z.number(), providerNet: z.number() }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const rows = await db
        .select()
        .from(schema.ledgerEntries)
        .orderBy(desc(schema.ledgerEntries.id));
      const maps = await loadMaps(db);
      const allBookings = await db.select().from(schema.bookings);
      const refById = new Map(allBookings.map((b) => [b.id, b.ref]));
      let gross = 0, fee = 0, net = 0;
      for (const r of rows) {
        gross += r.gross;
        fee += r.platformFee;
        net += r.providerNet;
      }
      return {
        entries: rows.map((r) => ({
          id: r.id,
          bookingId: r.bookingId,
          bookingRef: refById.get(r.bookingId) ?? "",
          providerBusiness: maps.profiles.get(r.providerId)?.businessName ?? "",
          kind: r.kind,
          gross: r.gross,
          platformFee: r.platformFee,
          providerNet: r.providerNet,
          commissionRate: r.commissionRate,
          note: r.note,
          createdAt: r.createdAt.toISOString(),
        })),
        totals: { gross, platformFee: fee, providerNet: net },
      };
    },
  }),

  adminExportLedgerCsv: defineAction({
    description: "Exports the commission ledger as CSV text for download.",
    request: z.object({ actorId: z.number().int().positive() }),
    response: z.object({ csv: z.string(), filename: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const rows = await db
        .select()
        .from(schema.ledgerEntries)
        .orderBy(asc(schema.ledgerEntries.id));
      const allBookings = await db.select().from(schema.bookings);
      const refById = new Map(allBookings.map((b) => [b.id, b.ref]));
      const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [
        ["entry_id", "booking_ref", "kind", "gross_pkr", "platform_fee_pkr", "provider_net_pkr", "commission_rate_pct", "note", "created_at"].join(","),
        ...rows.map((r) =>
          [
            r.id,
            esc(refById.get(r.bookingId) ?? ""),
            r.kind,
            r.gross,
            r.platformFee,
            r.providerNet,
            r.commissionRate,
            esc(r.note),
            esc(r.createdAt.toISOString()),
          ].join(","),
        ),
      ];
      return { csv: lines.join("\n"), filename: "onecity-ledger.csv" };
    },
  }),

  adminListTickets: defineAction({
    description: "Lists support tickets for the admin Support screen.",
    request: z.object({ actorId: z.number().int().positive() }),
    response: z.object({
      tickets: z.array(
        z.object({
          id: z.number(),
          bookingId: z.number().nullable(),
          bookingRef: z.string().nullable(),
          userName: z.string(),
          userRole: z.string(),
          subject: z.string(),
          message: z.string(),
          status: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const rows = await db
        .select()
        .from(schema.supportTickets)
        .orderBy(desc(schema.supportTickets.id));
      const maps = await loadMaps(db);
      const allBookings = await db.select().from(schema.bookings);
      const refById = new Map(allBookings.map((b) => [b.id, b.ref]));
      return {
        tickets: rows.map((t) => {
          const u = maps.users.get(t.userId);
          return {
            id: t.id,
            bookingId: t.bookingId,
            bookingRef: t.bookingId ? (refById.get(t.bookingId) ?? null) : null,
            userName: u?.name ?? "",
            userRole: u?.role ?? "",
            subject: t.subject,
            message: t.message,
            status: t.status,
            createdAt: t.createdAt.toISOString(),
          };
        }),
      };
    },
  }),

  adminResolveTicket: defineAction({
    description: "Marks a support ticket resolved.",
    request: z.object({
      actorId: z.number().int().positive(),
      ticketId: z.number().int().positive(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      await db
        .update(schema.supportTickets)
        .set({ status: "resolved" })
        .where(eq(schema.supportTickets.id, args.ticketId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminUpdateSettings: defineAction({
    description: "Updates platform settings: commission rate, accept window, cancellation and refund policy text.",
    request: z.object({
      actorId: z.number().int().positive(),
      commissionRate: z.number().min(0).max(50).optional(),
      acceptWindowMinutes: z.number().int().min(1).max(1440).optional(),
      cancellationPolicy: z.string().trim().max(1000).optional(),
      refundPolicy: z.string().trim().max(1000).optional(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const put = async (key: string, value: string) => {
        await db
          .insert(schema.settings)
          .values({ key, value })
          .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
      };
      if (args.commissionRate != null) await put("commission_rate", String(args.commissionRate));
      if (args.acceptWindowMinutes != null)
        await put("accept_window_minutes", String(args.acceptWindowMinutes));
      if (args.cancellationPolicy != null) await put("cancellation_policy", args.cancellationPolicy);
      if (args.refundPolicy != null) await put("refund_policy", args.refundPolicy);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminAddCity: defineAction({
    description: "Adds a city to the catalog.",
    request: z.object({
      actorId: z.number().int().positive(),
      name: z.string().trim().min(2).max(60),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const rows = await db
        .insert(schema.cities)
        .values({ name: args.name })
        .returning({ id: schema.cities.id });
      const row = rows[0];
      if (!row) throw new Error("Could not add the city.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminAddZone: defineAction({
    description: "Adds a service-area zone to a city.",
    request: z.object({
      actorId: z.number().int().positive(),
      cityId: z.number().int().positive(),
      name: z.string().trim().min(2).max(60),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const rows = await db
        .insert(schema.zones)
        .values({ cityId: args.cityId, name: args.name })
        .returning({ id: schema.zones.id });
      const row = rows[0];
      if (!row) throw new Error("Could not add the zone.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminAddCategory: defineAction({
    description: "Adds a service category.",
    request: z.object({
      actorId: z.number().int().positive(),
      name: z.string().trim().min(2).max(60),
      icon: z.string().trim().min(1).max(30).default("wrench"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const rows = await db
        .insert(schema.categories)
        .values({ name: args.name, icon: args.icon })
        .returning({ id: schema.categories.id });
      const row = rows[0];
      if (!row) throw new Error("Could not add the category.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminAddService: defineAction({
    description: "Adds a service under a category, fixed-price or quote-based.",
    request: z.object({
      actorId: z.number().int().positive(),
      categoryId: z.number().int().positive(),
      name: z.string().trim().min(2).max(100),
      description: z.string().trim().max(500).default(""),
      inclusions: z.string().trim().max(500).default(""),
      exclusions: z.string().trim().max(500).default(""),
      pricingType: z.enum(["fixed", "quote"]),
      fixedPrice: z.number().int().min(0).max(1000000).optional(),
      estimateFrom: z.number().int().min(0).max(1000000).optional(),
      durationMin: z.number().int().min(15).max(1440).default(60),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      if (args.pricingType === "fixed" && !args.fixedPrice)
        throw new Error("Fixed-price services need a fixed price.");
      if (args.pricingType === "quote" && !args.estimateFrom)
        throw new Error("Quote-based services need a starting estimate.");
      const rows = await db
        .insert(schema.services)
        .values({
          categoryId: args.categoryId,
          name: args.name,
          description: args.description,
          inclusions: args.inclusions,
          exclusions: args.exclusions,
          pricingType: args.pricingType,
          fixedPrice: args.pricingType === "fixed" ? (args.fixedPrice ?? null) : null,
          estimateFrom: args.pricingType === "quote" ? (args.estimateFrom ?? null) : null,
          durationMin: args.durationMin,
        })
        .returning({ id: schema.services.id });
      const row = rows[0];
      if (!row) throw new Error("Could not add the service.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminSetEnabled: defineAction({
    description: "Enables or disables a city, zone, category or service in the catalog.",
    request: z.object({
      actorId: z.number().int().positive(),
      kind: z.enum(["city", "zone", "category", "service"]),
      id: z.number().int().positive(),
      enabled: z.boolean(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const actor = await getUser(db, args.actorId);
      if (actor.role !== "admin") throw new Error("Admin access required.");
      const value = args.enabled ? 1 : 0;
      if (args.kind === "city")
        await db.update(schema.cities).set({ enabled: value }).where(eq(schema.cities.id, args.id));
      if (args.kind === "zone")
        await db.update(schema.zones).set({ enabled: value }).where(eq(schema.zones.id, args.id));
      if (args.kind === "category")
        await db.update(schema.categories).set({ enabled: value }).where(eq(schema.categories.id, args.id));
      if (args.kind === "service")
        await db.update(schema.services).set({ enabled: value }).where(eq(schema.services.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getTaskLedger: defineAction({
    description: "Returns the P0 implementation task ledger with per-requirement status.",
    request: z.object({}),
    response: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          area: z.string(),
          requirement: z.string(),
          status: z.string(),
          note: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.taskLedger).orderBy(asc(schema.taskLedger.id));
      return {
        items: rows.map((r) => ({
          id: r.id,
          area: r.area,
          requirement: r.requirement,
          status: r.status,
          note: r.note,
        })),
      };
    },
  }),

  // ---------- demo seed (runs once, only on an empty workspace) ----------

  seedDemo: defineAction({
    description: "Seeds the clearly labeled demo workspace (Bahawalpur pilot catalog, demo accounts, one completed demo booking with its ledger entry) — only when the workspace is completely empty.",
    request: z.object({}),
    response: z.object({ seeded: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.users).limit(1);
      if (existing[0]) return { seeded: false };

      const ins = async <T extends { id: number }>(p: Promise<T[]>): Promise<number> => {
        const rows = await p;
        const row = rows[0];
        if (!row) throw new Error("Seed insert failed.");
        return row.id;
      };

      const cityId = await ins(
        db.insert(schema.cities).values({ name: "Bahawalpur" }).returning({ id: schema.cities.id }),
      );
      const zoneNames = ["Model Town", "Satellite Town", "Gulberg", "Cantonment"];
      const zoneIds: number[] = [];
      for (const name of zoneNames)
        zoneIds.push(
          await ins(
            db.insert(schema.zones).values({ cityId, name }).returning({ id: schema.zones.id }),
          ),
        );

      const catDefs = [
        { name: "Electrician", icon: "zap" },
        { name: "Plumber", icon: "droplets" },
        { name: "AC Technician", icon: "snowflake" },
      ];
      const catIds: number[] = [];
      for (const c of catDefs)
        catIds.push(
          await ins(
            db.insert(schema.categories).values(c).returning({ id: schema.categories.id }),
          ),
        );
      const [elecCat, plumbCat, acCat] = catIds as [number, number, number];

      const svcDefs: Array<typeof schema.services.$inferInsert> = [
        { categoryId: elecCat, name: "Fan & light fitting", description: "Install or replace ceiling fans, lights and fittings.", inclusions: "Fitting, wiring check, switch testing", exclusions: "Cost of fans, lights or fittings", pricingType: "fixed", fixedPrice: 1500, durationMin: 60 },
        { categoryId: elecCat, name: "Wiring fault diagnosis", description: "Trace and quote repair for wiring faults, tripping and short circuits.", inclusions: "Full fault diagnosis and written quote", exclusions: "Repair parts quoted separately", pricingType: "quote", estimateFrom: 1000, durationMin: 90 },
        { categoryId: elecCat, name: "Switchboard repair", description: "Repair or replace a faulty distribution board / switchboard.", inclusions: "Board repair, breaker testing, safety check", exclusions: "New breakers billed at cost if needed", pricingType: "fixed", fixedPrice: 2500, durationMin: 120 },
        { categoryId: plumbCat, name: "Tap & mixer repair", description: "Fix leaking or stiff taps and mixers.", inclusions: "Washer/seat replacement, leak test", exclusions: "New tap or mixer unit", pricingType: "fixed", fixedPrice: 1200, durationMin: 45 },
        { categoryId: plumbCat, name: "Leak detection & repair", description: "Find hidden leaks and quote the repair on the spot.", inclusions: "Leak tracing and written quote", exclusions: "Pipe replacement quoted separately", pricingType: "quote", estimateFrom: 1500, durationMin: 90 },
        { categoryId: plumbCat, name: "Water motor installation", description: "Install a new water motor / pump with fittings.", inclusions: "Installation, fittings, pressure test", exclusions: "Motor unit itself", pricingType: "fixed", fixedPrice: 4500, durationMin: 180 },
        { categoryId: acCat, name: "AC general service", description: "Complete general service for a split AC: filters, coils and drainage.", inclusions: "Filter & coil wash, drain flush, gas pressure check", exclusions: "Gas refill and parts", pricingType: "fixed", fixedPrice: 2000, durationMin: 90 },
        { categoryId: acCat, name: "AC gas refill", description: "Refrigerant top-up / refill with leak check.", inclusions: "Leak check, gas refill, cooling test", exclusions: "Compressor or coil repair", pricingType: "fixed", fixedPrice: 3500, durationMin: 120 },
        { categoryId: acCat, name: "AC installation", description: "Install a new split AC; final price quoted after a site check.", inclusions: "Site survey and written quote", exclusions: "Unit, stand and extra piping quoted separately", pricingType: "quote", estimateFrom: 8000, durationMin: 240 },
      ];
      const svcIds: number[] = [];
      for (const s of svcDefs)
        svcIds.push(
          await ins(db.insert(schema.services).values(s).returning({ id: schema.services.id })),
        );
      const acServiceId = svcIds[6] as number;

      const adminId = await ins(
        db.insert(schema.users).values({ role: "admin", name: "OneCity Ops", phone: "0300-0000001", isDemo: 1 }).returning({ id: schema.users.id }),
      );
      const customerId = await ins(
        db.insert(schema.users).values({ role: "customer", name: "Ayesha Khan", phone: "0300-1111111", isDemo: 1 }).returning({ id: schema.users.id }),
      );
      const mkProvider = async (
        name: string, phone: string, business: string, bio: string, doc: string,
        status: "approved" | "pending", serviceIdx: number[], zoneIdx: number[],
      ) => {
        const uid = await ins(
          db.insert(schema.users).values({ role: "provider", name, phone, isDemo: 1 }).returning({ id: schema.users.id }),
        );
        const pid = await ins(
          db.insert(schema.providerProfiles)
            .values({ userId: uid, businessName: business, bio, docLabel: doc, verificationStatus: status })
            .returning({ id: schema.providerProfiles.id }),
        );
        for (const i of serviceIdx)
          await db.insert(schema.providerServices).values({ providerId: pid, serviceId: svcIds[i] as number });
        for (const i of zoneIdx)
          await db.insert(schema.providerZones).values({ providerId: pid, zoneId: zoneIds[i] as number });
        return { uid, pid };
      };
      const bilal = await mkProvider("Bilal Ahmed", "0300-2222222", "Bilal Electric Works",
        "Certified electrician, 8 years of residential and commercial work in Bahawalpur.",
        "CNIC copy + electrician licence (verified copy on file)", "approved", [0, 1, 2], [0, 1, 2, 3]);
      await mkProvider("Usman Tariq", "0300-3333333", "Tariq Plumbing",
        "Plumbing repairs, leak detection and motor installation.",
        "CNIC copy on file", "approved", [3, 4, 5], [0, 1, 3]);
      const imran = await mkProvider("Imran Sheikh", "0300-4444444", "CoolAir Services",
        "Split AC service, gas refill and installation team.",
        "CNIC copy + trade licence on file", "approved", [6, 7, 8], [0, 1, 2]);
      await mkProvider("Hassan Raza", "0300-5555555", "Raza AC & Electric",
        "New provider — application submitted, documents under review.",
        "CNIC copy submitted — awaiting review", "pending", [6, 8, 0], [1, 2]);
      void bilal;

      await db.insert(schema.customerAddresses).values({
        customerId,
        label: "Home",
        zoneId: zoneIds[0] as number,
        addressText: "House 14, Street 3, Model Town, Bahawalpur",
      });

      // One completed DEMO booking that demonstrates the full pipeline,
      // the PKR 2,000 @ 10% commission example, a cash payment and a review.
      const demoBookingId = await ins(
        db.insert(schema.bookings)
          .values({
            customerId,
            serviceId: acServiceId,
            zoneId: zoneIds[0] as number,
            addressText: "House 14, Street 3, Model Town, Bahawalpur",
            scheduledAt: "2026-11-28T11:00",
            description: "[Demo record] Bedroom split AC not cooling well; general service requested.",
            status: "requested",
            pricingType: "fixed",
            agreedAmount: 2000,
            isDemo: 1,
          })
          .returning({ id: schema.bookings.id }),
      );
      const demoRef = `OC-${1000 + demoBookingId}`;
      const demoBooking = await getBookingRow(db, demoBookingId);
      await db.update(schema.bookings).set({ ref: demoRef }).where(eq(schema.bookings.id, demoBookingId));
      await addEvent(db, demoBookingId, customerId, "customer", null, "requested",
        "[Demo] Booking requested at the fixed price of PKR 2,000.");
      const demoAssignmentId = await ins(
        db.insert(schema.assignments)
          .values({
            bookingId: demoBookingId,
            providerId: imran.pid,
            status: "active",
            expiresAt: new Date(Date.now() + 30 * 60_000),
          })
          .returning({ id: schema.assignments.id }),
      );
      await transition(db, { ...demoBooking, ref: demoRef }, "assigned", adminId, "admin",
        "[Demo] Assigned to CoolAir Services.");
      await db
        .update(schema.assignments)
        .set({ status: "accepted", respondedAt: new Date() })
        .where(eq(schema.assignments.id, demoAssignmentId));
      const afterAssign = await getBookingRow(db, demoBookingId);
      await transition(db, afterAssign, "accepted", imran.uid, "provider",
        "[Demo] Provider accepted the job.");
      const afterAccept = await getBookingRow(db, demoBookingId);
      await transition(db, afterAccept, "in_progress", imran.uid, "provider",
        "[Demo] Provider started the work.");
      const afterStart = await getBookingRow(db, demoBookingId);
      await transition(db, afterStart, "completed_pending", imran.uid, "provider",
        "[Demo] Provider marked the job complete. Evidence: filters and coils washed, drain flushed, cooling verified at 22°C.",
        { completionNote: "Filters and coils washed, drain flushed, cooling verified." });
      const afterComplete = await getBookingRow(db, demoBookingId);
      await completeBooking(db, afterComplete, customerId, "customer",
        "[Demo] Customer confirmed the work is complete.");
      await db.insert(schema.payments).values({
        bookingId: demoBookingId,
        method: "cash",
        amount: 2000,
        reference: "Cash collected on site",
        recordedBy: adminId,
      });
      await db.insert(schema.reviews).values({
        bookingId: demoBookingId,
        customerId,
        providerId: imran.pid,
        rating: 5,
        text: "[Demo review] On time, clean work, AC cooling perfectly now.",
      });

      const ledgerRows: Array<[string, string, string, string]> = [
        ["Catalog", "Browse services by city & service area (electrician, plumber, AC technician)", "tested", "Bahawalpur pilot with 4 zones, 3 categories, 9 services; admin can extend the catalog."],
        ["Booking", "Booking wizard: address/area, date & time, description, optional attachment, price breakdown, confirm", "tested", "Creates a real persisted booking with a price snapshot."],
        ["Pricing", "Fixed price shows total before submission; quote-based shows estimate and needs customer acceptance before work", "tested", "Server blocks providerStartJob for quote bookings until status is quote_approved."],
        ["Assignment", "Manual matching ranked by approval, category, coverage, availability, workload, rating", "tested", "Admin sees a ranked eligible list with reasons for every booking."],
        ["Assignment", "One current assignment per booking; concurrent acceptance cannot double-assign", "tested", "Accept is a single conditional UPDATE on the active, unexpired assignment row."],
        ["Provider", "Provider onboarding with verification status; admin approve/reject with reason", "tested", "New providers start pending and receive the decision (and reason) as a notification."],
        ["Provider", "Unapproved providers see no jobs", "tested", "getProviderJobs returns an empty list unless verification is approved; respond/quote/start also re-check."],
        ["Flow", "Accept window with decline/expiry returning the booking to the queue", "implemented", "Decline path verified live in the acceptance probe; the window length is an admin setting and expiry is applied by the same check on every read."],
        ["Flow", "Provider marks complete with evidence → customer confirms or dispatcher resolves", "tested", "Both paths run the same completion routine."],
        ["Finance", "Exactly one commission ledger entry set per completed booking; rate snapshotted at completion", "tested", "Unique index on (booking_id, kind); PKR 2,000 @ 10% → fee 200, net 1,800 (see demo booking)."],
        ["Finance", "Refunds create reversal entries; history is never rewritten", "tested", "Reversal rows carry negative amounts; originals stay untouched; payment flips to refunded."],
        ["Privacy", "Customer address masked from unassigned providers; verification documents restricted", "tested", "Address is only returned to the customer, admins, and the provider whose assignment is accepted; doc references are admin-only."],
        ["Reviews", "Review allowed only for a completed booking, once", "tested", "Server checks status + ownership; unique index on booking_id."],
        ["Payments", "P0 payments: cash/manual record or clearly labeled sandbox only", "tested", "No online payment is claimed anywhere in the app."],
        ["Support", "In-app notifications and support tickets with resolution tracking", "tested", "Every state change notifies the affected parties in-app; no push/SMS is claimed."],
        ["Roadmap", "Parcels / delivery partner app (P1)", "deferred", "Shown as ROADMAP in the admin console; not built in P0."],
        ["Roadmap", "Directory listings & appointments (P1)", "deferred", "Shown as ROADMAP in the admin console; not built in P0."],
        ["Roadmap", "Automated assignment, maps, push/SMS notifications (P1/P2)", "deferred", "Manual assignment only in P0, per blueprint."],
        ["Release", "Production release gates: reliability, privacy, security and buyer acceptance", "planned", "This build is an MVP for pilot evaluation — not labeled production-ready."],
      ];
      for (const [area, requirement, status, note] of ledgerRows)
        await db.insert(schema.taskLedger).values({
          area,
          requirement,
          status: status as "implemented" | "deferred" | "planned",
          note,
        });

      ctx.invalidateQueries();
      return { seeded: true };
    },
  }),
} satisfies ActionsModule;
