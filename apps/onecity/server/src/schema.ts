// OneCity schema — booking-to-commission marketplace (P0).
// All money is integer PKR (whole rupees). Booking status is a text enum
// enforced by the server-side state machine in actions.ts.

import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role", { enum: ["customer", "provider", "admin"] }).notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  isDemo: integer("is_demo").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const cities = sqliteTable("cities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  enabled: integer("enabled").notNull().default(1),
});

export const zones = sqliteTable("zones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cityId: integer("city_id").notNull(),
  name: text("name").notNull(),
  enabled: integer("enabled").notNull().default(1),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("wrench"),
  enabled: integer("enabled").notNull().default(1),
});

export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  categoryId: integer("category_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  inclusions: text("inclusions").notNull().default(""),
  exclusions: text("exclusions").notNull().default(""),
  pricingType: text("pricing_type", { enum: ["fixed", "quote"] }).notNull(),
  fixedPrice: integer("fixed_price"),
  estimateFrom: integer("estimate_from"),
  durationMin: integer("duration_min").notNull().default(60),
  enabled: integer("enabled").notNull().default(1),
});

export const providerProfiles = sqliteTable("provider_profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  businessName: text("business_name").notNull(),
  bio: text("bio").notNull().default(""),
  // Private verification document reference (e.g. CNIC / trade licence label).
  // Never returned to customers or other providers.
  docLabel: text("doc_label").notNull().default(""),
  verificationStatus: text("verification_status", {
    enum: ["pending", "approved", "rejected"],
  })
    .notNull()
    .default("pending"),
  verificationReason: text("verification_reason"),
  available: integer("available").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const providerServices = sqliteTable("provider_services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  providerId: integer("provider_id").notNull(), // provider_profiles.id
  serviceId: integer("service_id").notNull(),
});

export const providerZones = sqliteTable("provider_zones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  providerId: integer("provider_id").notNull(), // provider_profiles.id
  zoneId: integer("zone_id").notNull(),
});

export const customerAddresses = sqliteTable("customer_addresses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerId: integer("customer_id").notNull(),
  label: text("label").notNull(),
  zoneId: integer("zone_id").notNull(),
  addressText: text("address_text").notNull(),
});

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ref: text("ref").notNull().default(""),
  customerId: integer("customer_id").notNull(),
  serviceId: integer("service_id").notNull(),
  zoneId: integer("zone_id").notNull(),
  // Snapshot of the customer's address at booking time (restricted reads).
  addressText: text("address_text").notNull(),
  scheduledAt: text("scheduled_at").notNull(), // local wall-clock as entered
  description: text("description").notNull().default(""),
  attachmentName: text("attachment_name"),
  status: text("status", {
    enum: [
      "requested",
      "assigned",
      "accepted",
      "quote_pending",
      "quote_approved",
      "in_progress",
      "completed_pending",
      "completed",
      "cancelled",
      "disputed",
    ],
  })
    .notNull()
    .default("requested"),
  pricingType: text("pricing_type", { enum: ["fixed", "quote"] }).notNull(),
  // Fixed price at booking, or the accepted quote amount once approved.
  agreedAmount: integer("agreed_amount"),
  // Commission % snapshotted when the booking completes.
  commissionRate: real("commission_rate"),
  cancelReason: text("cancel_reason"),
  disputeReason: text("dispute_reason"),
  completionNote: text("completion_note"),
  isDemo: integer("is_demo").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const assignments = sqliteTable("assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingId: integer("booking_id").notNull(),
  providerId: integer("provider_id").notNull(), // provider_profiles.id
  status: text("status", {
    enum: ["active", "accepted", "declined", "expired", "superseded"],
  })
    .notNull()
    .default("active"),
  assignedAt: integer("assigned_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  respondedAt: integer("responded_at", { mode: "timestamp_ms" }),
});

export const quotes = sqliteTable("quotes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingId: integer("booking_id").notNull(),
  providerId: integer("provider_id").notNull(),
  amount: integer("amount").notNull(),
  description: text("description").notNull().default(""),
  status: text("status", { enum: ["pending", "accepted", "rejected"] })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const bookingEvents = sqliteTable("booking_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingId: integer("booking_id").notNull(),
  actorId: integer("actor_id").notNull(),
  actorRole: text("actor_role").notNull(),
  fromStatus: text("from_status"),
  toStatus: text("to_status").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const payments = sqliteTable("payments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingId: integer("booking_id").notNull(),
  // P0 only: cash collected in person, or a clearly labeled sandbox record.
  method: text("method", { enum: ["cash", "sandbox"] }).notNull(),
  amount: integer("amount").notNull(),
  status: text("status", { enum: ["recorded", "refunded"] })
    .notNull()
    .default("recorded"),
  reference: text("reference").notNull().default(""),
  recordedBy: integer("recorded_by").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const ledgerEntries = sqliteTable(
  "ledger_entries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull(),
    providerId: integer("provider_id").notNull(),
    kind: text("kind", { enum: ["commission", "reversal"] }).notNull(),
    gross: integer("gross").notNull(),
    platformFee: integer("platform_fee").notNull(),
    providerNet: integer("provider_net").notNull(),
    commissionRate: real("commission_rate").notNull(),
    note: text("note").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    // Exactly one commission entry set — and at most one reversal — per booking.
    uniqueIndex("ledger_booking_kind_unique").on(t.bookingId, t.kind),
  ],
);

export const reviews = sqliteTable(
  "reviews",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull(),
    customerId: integer("customer_id").notNull(),
    providerId: integer("provider_id").notNull(),
    rating: integer("rating").notNull(),
    text: text("text").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("reviews_booking_unique").on(t.bookingId)],
);

export const supportTickets = sqliteTable("support_tickets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingId: integer("booking_id"),
  userId: integer("user_id").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status", { enum: ["open", "resolved"] })
    .notNull()
    .default("open"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const notifications = sqliteTable("notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  bookingId: integer("booking_id"),
  message: text("message").notNull(),
  read: integer("read").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const taskLedger = sqliteTable("task_ledger", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  area: text("area").notNull(),
  requirement: text("requirement").notNull(),
  status: text("status", {
    enum: ["planned", "implemented", "tested", "blocked", "deferred"],
  })
    .notNull()
    .default("planned"),
  note: text("note").notNull().default(""),
});
