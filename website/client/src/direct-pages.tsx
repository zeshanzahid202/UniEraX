import { Suspense, type ReactNode } from "react";
import {
  Evidence,
  FOUNDER,
  PRODUCT_IMAGES,
  ResponsiveImg,
  SECTION_IMAGES,
  UniCard,
  UniEraXLogo,
  founderImg,
  useInView,
  type Product,
} from "./shared";
import { PAGE_TITLES, PageSkeleton, eagerLazy, type PageKey } from "./home-blocks";
import { QSafePublicLaunch, QSafePublicSections } from "./qsafe-public";
import { ContactForm } from "./contact";
import { TeamSection } from "./team";
import { SectionReference } from "./reference";

const qsafeHubLazy = eagerLazy(async () => {
  const m = await import("../../../q-safe/QSafeLabsHub");
  return { default: m.QSafeLabsHub };
});
export const QSafeLabsHub = qsafeHubLazy.Component;
export const preloadQSafeLabsHub = qsafeHubLazy.preload;

export function PendingBadge({ label = "In Development · Pending" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#7ce9ff] uppercase">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
      {label}
    </span>
  );
}

export function PageShell({
  kicker,
  title,
  sub,
  audienceHint,
  guide,
  onHome,
  onPage,
  onSection,
  children,
}: {
  kicker: string;
  title: string;
  sub?: string;
  audienceHint?: string;
  guide?: ReactNode;
  onHome: () => void;
  onPage?: (p: PageKey) => void;
  onSection?: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <button
        type="button"
        onClick={onHome}
        className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← UniEraX home
      </button>
      <div className="mt-6 max-w-3xl">
        <p className="mono-label text-xs font-bold text-[#e5c453] uppercase">{kicker}</p>
        <h1 className="t-page-title mt-2 text-white">{title}</h1>
        {sub ? <p className="body-copy mt-3">{sub}</p> : null}
        {audienceHint ? (
          <p className="mt-2.5 text-[15px] font-medium text-[#a6b4c6]">
            <strong className="text-[#00d9ff]">Who this is for:</strong> {audienceHint}
          </p>
        ) : null}
      </div>

      {guide ? <div className="mt-4">{guide}</div> : null}

      <div className="mt-9">{children}</div>

      {onPage && onSection ? (
        <div className="glass-gold mt-14 flex flex-col gap-4 rounded-3xl p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-lg font-bold text-white sm:text-xl">
              Ready when you are
            </p>
            <p className="body-copy mt-1">
              One contact form for everything — a project, a service, a
              partnership or a question. It reaches founder {FOUNDER.name} directly.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onPage("contact")}
              className="btn-gold rounded-xl px-5 py-3 text-sm"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => onSection("waitlist")}
              className="btn-sig rounded-xl px-5 py-3 text-sm"
            >
              Join the Waitlist
            </button>
            <button
              type="button"
              onClick={onHome}
              className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold"
            >
              All Pages ↑
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export function NotFoundPage({
  pathname,
  onHome,
  onPage,
}: {
  pathname: string;
  onHome: () => void;
  onPage: (p: PageKey) => void;
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:py-24">
      <div className="glass-gold rounded-[28px] p-8 text-center sm:p-12">
        <div className="flex justify-center">
          <UniEraXLogo size={54} />
        </div>
        <p className="font-mono mt-5 text-xs font-bold tracking-[0.24em] text-[#00d9ff] uppercase">
          404 · Page Not Found
        </p>
        <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
          That route does not exist on UniEraX
        </h1>
        <p className="body-copy mx-auto mt-4 max-w-xl">
          No page matched <code className="font-mono text-sm text-[#e5c453]">{pathname}</code>.
          Explore our six software platforms, independent Q-Safe research, active engineering services, or contact founder {FOUNDER.name} directly.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onHome} className="btn-gold rounded-xl px-6 py-3 text-sm">
            Back to UniEraX Home
          </button>
          <button type="button" onClick={() => onPage("qsafe")} className="btn-sig rounded-xl px-5 py-3 text-sm">
            Q-Safe Labs
          </button>
          <button type="button" onClick={() => onPage("services")} className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold">
            20 Services
          </button>
          <button type="button" onClick={() => onPage("contact")} className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold">
            Contact Form
          </button>
        </div>
      </div>
    </main>
  );
}

export const DIRECT_PAGE_KEYS = new Set<PageKey>([
  "contact",
  "careers",
  "pricing",
  "about",
  "qsafe",
  "team",
  "research",
]);

export function DirectPageView({
  page,
  products,
  onHome,
  onPage,
  onSection,
  onOpenProduct,
  onOpenResearcher,
}: {
  page: PageKey;
  products: Product[];
  onHome: () => void;
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onOpenProduct: (p: Product) => void;
  onOpenResearcher: () => void;
}) {
  switch (page) {
    case "contact":
      return (
        <PageShell
          kicker="Contact"
          title={PAGE_TITLES.contact}
          sub="One form for everything — a project, a service, a partnership, a research question or a hiring inquiry. This is the only contact form on the UniEraX website; every message is emailed directly to founder Zeshan Zahid at zeshanzahid202@gmail.com and saved in his admin panel."
          audienceHint="Clients, partners, contributors, and candidates with real questions."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.15fr]">
            <div className="space-y-6">
              <div className="warm-panel rounded-3xl p-6 sm:p-7">
                <p className="text-xs font-bold tracking-[0.18em] text-[#8A6500] uppercase">
                  Verified Founder Channels
                </p>
                <div className="mt-4 space-y-3.5 text-base leading-[1.65] text-[#2A3340]">
                  <p>
                    Email:{" "}
                    <a
                      href={`mailto:${FOUNDER.email}`}
                      className="font-bold text-[#0e7490] underline underline-offset-4"
                    >
                      {FOUNDER.email}
                    </a>
                  </p>
                  <p>
                    LinkedIn:{" "}
                    <a
                      href={FOUNDER.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#0e7490] underline underline-offset-4"
                    >
                      {FOUNDER.name} on LinkedIn
                    </a>
                  </p>
                  <p>
                    Portfolio:{" "}
                    <a
                      href={FOUNDER.portfolio}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#0e7490] underline underline-offset-4"
                    >
                      Zeshan's portfolio
                    </a>
                  </p>
                  <p className="text-[15px] text-[#334155]">{FOUNDER.location}</p>
                </div>
              </div>
              <div className="overflow-hidden rounded-3xl border border-[rgba(212,175,55,0.28)] bg-[#0b0f16]">
                <ResponsiveImg
                  src={SECTION_IMAGES.contactDesk}
                  alt="UniEraX direct founder communication desk — message sent straight to inbox"
                  className="product-visual-img h-48 w-full object-cover"
                />
              </div>
            </div>
            <ContactForm />
          </div>
        </PageShell>
      );

    case "careers":
      return (
        <PageShell
          kicker="Careers · UniEraX"
          title={PAGE_TITLES.careers}
          sub="Hiring at UniEraX is opening soon — honest status only, with zero invented roles or fake listings."
          audienceHint="Full-stack developers, AI builders, product designers and security researchers."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="space-y-10">
            {/* Visual split banner (Arctic Light panel #1) */}
            <div className="arctic-panel overflow-hidden rounded-3xl lg:grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-7 sm:p-10">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#009ec2] bg-[rgba(0,217,255,0.12)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#0c4a6e] uppercase">
                    Hiring Opening Soon · Pre-Launch
                  </span>
                </div>
                <h2 className="font-display mt-4 text-2xl font-bold text-[#10151D] sm:text-3xl">
                  Honest hiring — built around real milestones
                </h2>
                <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
                  Hiring at UniEraX is opening soon once our Phase 1 commercial pilots clear Gate F (commercial pilot validation with real customers). We never post fake openings or invented salaries — real roles publish here only when budgeted and approved.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => onPage("contact")} className="btn-gold rounded-xl px-6 py-3 text-sm">
                    Introduce Yourself (Contact Form) →
                  </button>
                  <button type="button" onClick={() => onSection("waitlist")} className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold">
                    Join Hiring Update List
                  </button>
                </div>
              </div>
              <div className="relative min-h-[220px] bg-[#0b0f16]">
                <ResponsiveImg
                  src={SECTION_IMAGES.careersWorkspace}
                  alt="Quiet UniEraX engineering workstation ready for future team members"
                  eager
                  className="product-visual-img h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Hiring process steps (no invented roles) */}
            <section aria-label="How UniEraX hiring will work" className="reveal-section">
              <h2 className="u-h2 text-white">
                How our hiring process will work
              </h2>
              <div className="mt-5 grid gap-4 md:grid-cols-4">
                {[
                  {
                    step: "01",
                    title: "Gate F Clearance",
                    body: "Roles open only once a flagship product passes commercial pilot validation and real budget exists.",
                  },
                  {
                    step: "02",
                    title: "Transparent Brief",
                    body: "Published openings state exact scope, expected deliverables, and real confirmed compensation.",
                  },
                  {
                    step: "03",
                    title: "Work Review",
                    body: "We review real GitHub repositories, live shipped projects, or research notes — not keyword resumes.",
                  },
                  {
                    step: "04",
                    title: "Scoped Trial",
                    body: "Shortlists start with a paid, clearly scoped trial task before any long-term commitment.",
                  },
                ].map((item, idx) => (
                  <article
                    key={item.step}
                    style={{ ["--reveal-delay" as string]: `${idx * 70}ms` }}
                    className="glass reveal-item card-lift rounded-2xl p-5"
                  >
                    <p className="u-kicker text-[#00d9ff]">STEP {item.step}</p>
                    <h3 className="u-card-title mt-2 text-white">{item.title}</h3>
                    <p className="body-copy mt-2 text-[#c9d2dd]">{item.body}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Warm off-white contrast panel: What to send & culture */}
            <section aria-label="How to introduce yourself early" className="warm-panel reveal-section rounded-[28px] p-7 sm:p-10">
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <p className="u-kicker text-[#8A6500]">
                    Early Introductions
                  </p>
                  <h2 className="u-h2 mt-2 text-[#10151D]">
                    What to send if you want to collaborate
                  </h2>
                  <p className="body-copy mt-3 text-[#2A3340]">
                    While formal positions wait on Gate F, founder {FOUNDER.name} reads every genuine introduction sent through the single Contact Form or Careers waitlist.
                  </p>
                </div>
                <div className="warm-subcard space-y-3 rounded-2xl p-6">
                  <h3 className="u-card-title text-[#10151D]">Include these four details:</h3>
                  <ul className="space-y-2 text-[15px] leading-[1.6] text-[#2A3340]">
                    <li>◆ Links to real code (GitHub), designs, or published articles you built</li>
                    <li>◆ Your primary discipline (Full-Stack, AI Systems, UI/UX, or Security)</li>
                    <li>◆ Your city / timezone (Bahawalpur on-site or remote availability)</li>
                    <li>◆ Which UniEraX platform or Q-Safe track interests you most</li>
                  </ul>
                </div>
              </div>
            </section>
          </div>
        </PageShell>
      );

    case "pricing": {
      const flagships = products.filter((p) => p.slug !== "digital-marketplace");
      return (
        <PageShell
          kicker="Pricing"
          title={PAGE_TITLES.pricing}
          sub="Every UniEraX software product is pre-launch. Final commercial pricing is set only after Gate F (commercial pilot validation with real customers) — never guessed."
          audienceHint="Buyers comparing future software licensing targets alongside active per-project engineering services."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="space-y-12">
            {/* Visual + plain-English Gate F explainer (DARK intro band) */}
            <div className="glass-gold overflow-hidden rounded-3xl lg:grid lg:grid-cols-[1.2fr_0.8fr]">
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <PendingBadge label="Pre-launch · Targets only" />
                  <Evidence kind="target" />
                </div>
                <h2 className="font-display mt-4 text-xl font-bold text-white sm:text-2xl">
                  What "Illustrative Target" and "Gate F" mean
                </h2>
                <p className="body-copy mt-3">
                  The dollar ranges below are <strong className="text-white">illustrative planning targets</strong>, not live prices or binding quotes. No product is on sale today, and we take zero pre-orders or deposits.
                </p>
                <p className="body-copy mt-2.5">
                  <strong className="text-[#e5c453]">What is Gate F?</strong> In our 7-gate launch ladder (A–G), Gate F is our <strong className="text-white">Commercial Pilot</strong> gate — where a finished platform runs with real authorized pilot customers and verified pricing before public release.
                </p>
              </div>
              <div className="relative min-h-[200px] bg-[#0b0f16]">
                <ResponsiveImg
                  src={SECTION_IMAGES.pricingPlan}
                  alt="UniEraX transparent plan tiers and Gate F milestone scale visual"
                  eager
                  className="product-visual-img h-full w-full object-cover"
                />
              </div>
            </div>

            {/* 6 Product Illustrative Targets — Unified Card System with unique product visuals */}
            <section aria-label="Illustrative product license targets" className="reveal-section">
              <h2 className="u-h2 text-white">
                Six software platforms — illustrative targets (not live prices)
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {flagships.map((p, idx) => (
                  <UniCard
                    key={p.id}
                    surface="dark"
                    image={PRODUCT_IMAGES[p.image_key]}
                    imageAlt={`${p.name} — platform license target visual`}
                    eager={idx < 3}
                    revealDelay={(idx % 3) * 80}
                    badge={
                      <span className="rounded-full border border-[rgba(212,175,55,0.5)] bg-[rgba(14,19,27,0.92)] px-3 py-1 text-xs font-bold tracking-wide text-[#e5c453] uppercase">
                        Gate F Target
                      </span>
                    }
                    eyebrow="Illustrative Target"
                    title={p.name}
                    tagline={p.price_label || "Announced after Gate F pilot"}
                    description={p.tagline}
                    pills={["Pre-launch — zero sales or deposits", "Pricing publishes after Gate F pilot"]}
                    actions={
                      <button
                        type="button"
                        onClick={() => onOpenProduct(p)}
                        className={`${idx === 0 ? "btn-gold" : "btn-ghost"} rounded-xl px-4 py-2.5 text-sm font-bold`}
                      >
                        View {p.name.replace("UniEraX ", "").replace(" by UniEraX", "")} →
                      </button>
                    }
                  />
                ))}
              </div>
            </section>

            {/* Warm Off-White contrast panel: Active Services Pricing */}
            <section aria-label="Services pricing" className="warm-panel reveal-section rounded-[28px] p-7 sm:p-10">
              <div className="max-w-3xl">
                <p className="u-kicker text-[#8A6500]">
                  Available Today
                </p>
                <h2 className="u-h2 mt-2 text-[#10151D]">
                  Client engineering services — quoted per project
                </h2>
                <p className="body-copy mt-3 text-[#2A3340]">
                  Unlike our pre-launch software platforms, custom web, AI, ERP and SEO engineering services are open today. Every engagement receives a single written scope and fixed project quote rather than an invented rate card.
                </p>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    step: "01",
                    title: "Tell us the work",
                    body: "Use the Contact Form to describe your website, automation, ERP or SEO brief.",
                  },
                  {
                    step: "02",
                    title: "Get one honest quote",
                    body: "Receive one fixed scoped quote covering deliverables, timeline and milestones.",
                  },
                  {
                    step: "03",
                    title: "Pay for verified delivery",
                    body: "Progress ships in visible stages so you verify real software at every milestone.",
                  },
                ].map((s) => (
                  <article key={s.step} className="warm-subcard rounded-2xl p-5">
                    <p className="u-kicker text-[#8A6500]">STEP {s.step}</p>
                    <h3 className="u-card-title mt-2 text-[#10151D]">{s.title}</h3>
                    <p className="body-copy mt-2 text-[#2A3340]">{s.body}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </PageShell>
      );
    }

    case "about":
      return (
        <PageShell
          kicker="About"
          title={PAGE_TITLES.about}
          sub="UniEraX is one founder's technology ecosystem: six software platforms and independent Q-Safe research built cleanly with honest pre-launch reporting."
          audienceHint="Clients, partners, and candidates verifying UniEraX's leadership and principles."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="space-y-10">
            <div
              role="note"
              aria-label="Honest development status"
              className="rounded-2xl border border-[rgba(212,175,55,0.3)] bg-[#141A22] px-5 py-4"
            >
              <p className="text-base leading-relaxed text-[#e2e8f0]">
                All six software products are pre-launch (4 Phase 1 builds in active development, 2 Phase 2 selected ideas). Q-Safe is separate defensive research targeting January 2027. Client engineering services are open today per project.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 reveal-section">
              <div className="warm-panel rounded-3xl p-7 sm:p-8">
                <p className="u-kicker text-[#8A6500]">
                  Direction
                </p>
                <h2 className="u-h2 mt-2 text-[#10151D]">Mission</h2>
                <p className="body-copy mt-2.5 text-[#2A3340]">
                  To solve real-world problems with artificial intelligence,
                  software engineering, automation and emerging technologies — and
                  to make intelligent digital systems accessible to the people
                  actually building things.
                </p>
                <h2 className="u-h2 mt-6 text-[#10151D]">Vision</h2>
                <p className="body-copy mt-2.5 text-[#2A3340]">
                  An internationally recognized technology ecosystem working across
                  software products, enterprise systems, AI technologies and
                  independent scientific research.
                </p>
              </div>
              <div className="glass rounded-3xl p-7 sm:p-8">
                <p className="u-kicker text-[#00d9ff]">
                  Operating Standard
                </p>
                <h2 className="u-h2 mt-2 text-white">Philosophy</h2>
                <p className="body-copy mt-2.5">
                  Premium, but affordable. Founder-led, heavily automated, honest
                  in status — always. UniEraX would rather show a labelled proposal
                  than a decorated claim: what exists is labelled implemented, what
                  is reported is labelled reported, and what is planned is labelled
                  a target.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {["Innovation", "Security", "Privacy", "Quality", "Independence", "Continuous Learning", "Long-term Value"].map((v) => (
                    <span key={v} className="rounded-full border border-[rgba(212,175,55,0.3)] bg-[#0b0f16] px-3.5 py-1.5 text-xs font-bold text-[#e2e8f0]">
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="arctic-panel reveal-section rounded-3xl p-7 sm:p-9">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <img
                  src={founderImg}
                  alt={`${FOUNDER.name} — founder of UniEraX`}
                  width={200}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  className="h-24 w-24 shrink-0 rounded-full border-2 border-[#d4af37] object-cover shadow-[0_10px_28px_rgba(8,10,15,0.16)]"
                />
                <div>
                  <p className="mono-label text-xs font-bold text-[#334155] uppercase">The Founder</p>
                  <h2 className="font-display mt-1 text-xl font-bold">{FOUNDER.name}</h2>
                  <p className="font-semibold text-[#9a7208]">{FOUNDER.role}</p>
                  <p className="mt-2 max-w-2xl">
                    A full-stack developer (React, Next.js, Node.js) with hands-on
                    experience in SEO growth, AI automation and business software,
                    building UniEraX from Bahawalpur, Pakistan — one honest gate at
                    a time.
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-[rgba(19,24,32,0.12)] pt-5">
                <p>
                  <strong>Two separate identities, stated plainly:</strong>{" "}
                  UniEraX is {FOUNDER.name}'s own future company — his venture, his
                  products, his research. Neffto IT Solutions is the company where
                  he works as an employee. UniEraX is not a Neffto product, and
                  Neffto work is not UniEraX work.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onPage("team")}
                    className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-bold"
                  >
                    View Team &amp; Divisions →
                  </button>
                  <a
                    href={FOUNDER.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </div>
        </PageShell>
      );

    case "qsafe":
      return (
        <PageShell
          kicker="Q-Safe · In Development"
          title={PAGE_TITLES.qsafe}
          sub="UniEraX's independent defensive quantum-safe security initiative — targeting January 2027. Public educational overview and 3 interactive browser labs are below; private research fields, collaborators, and blueprints remain behind the founder passcode."
          audienceHint="Teams, developers, and learners preparing for NIST post-quantum encryption standards."
          guide={
            <SectionReference
              label="Q-Safe Lab Orientation"
              what="3 client-side educational sandboxes (Quantum Bloch sphere, NIST ML-KEM, Defensive AI)."
              who="Students, engineers, and security teams learning post-quantum migration hands-on."
              example="Open the Post-Quantum Lab below and toggle 'Simulate Bit Flip' to inspect ML-KEM implicit rejection."
              nextLabel="Jump to Interactive Labs ↓"
              href="#qsafe-labs"
              accentColor="#00d9ff"
            />
          }
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="space-y-10">
            {PRODUCT_IMAGES["q-safe"] ? (
              <div className="glass overflow-hidden rounded-3xl">
                <ResponsiveImg
                  src={PRODUCT_IMAGES["q-safe"]}
                  alt="Q-Safe — quantum shield visual: a glass shield of lattice light over a dark core"
                  eager
                  className="product-visual-img h-56 w-full object-cover sm:h-72"
                />
              </div>
            ) : null}
            <QSafePublicLaunch onContact={() => onPage("contact")} />
            <QSafePublicSections onContact={() => onPage("contact")} />
            <div id="qsafe-labs" className="scroll-mt-24 pt-4">
              <Suspense fallback={<PageSkeleton label="Q-Safe Guided Laboratories" />}>
                <QSafeLabsHub />
              </Suspense>
            </div>
          </div>
        </PageShell>
      );

    case "team":
      return (
        <PageShell
          kicker="Team Panel"
          title={PAGE_TITLES.team}
          sub="UniEraX is founder-led today: Zeshan Zahid anchors every division, and real team members appear as they join — never invented placeholders."
          audienceHint="Partners and candidates inspecting real leadership and division ownership."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <TeamSection showSunPhoto />
        </PageShell>
      );

    case "research":
      return <PrivateResearchView onHome={onHome} onPage={onPage} onSection={onSection} onOpenResearcher={onOpenResearcher} />;

    default:
      return null;
  }
}

function PrivateResearchView({
  onHome,
  onPage,
  onSection,
  onOpenResearcher,
}: {
  onHome: () => void;
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onOpenResearcher: () => void;
}) {
  const { ref: badgeRef, inView: badgeInView } = useInView<HTMLDivElement>();
  return (
    <PageShell
      kicker="Research — Private"
      title={PAGE_TITLES.research}
      sub="UniEraX internal research is the founder's private work. Nothing from internal study fields, collaborator rosters, or planning records is published publicly."
      onHome={onHome}
      onPage={onPage}
      onSection={onSection}
    >
      <div className="space-y-10">
        <div className="vault-panel p-7 sm:p-10">
          <div className="flex flex-col items-start gap-7 sm:flex-row sm:items-center">
            <div ref={badgeRef} className={`orbit-badge ${badgeInView ? "in-view" : ""}`} aria-hidden>
              <span className="orbit-core">Q</span>
            </div>
            <div className="min-w-0">
              <p className="vault-chip">Founder Only · Private Research</p>
              <h2 className="font-display mt-4 text-2xl font-bold text-white">
                This research is not public
              </h2>
              <p className="body-copy mt-3 max-w-2xl">
                Q-Safe's private research — its internal fields, studies,
                collaborators, submissions and findings — stays locked behind
                the founder passcode. Public visitors can explore our{" "}
                <button
                  type="button"
                  onClick={() => onPage("qsafe")}
                  className="font-bold text-[#00d9ff] underline underline-offset-4"
                >
                  open Q-Safe educational portal &amp; 3 guided labs
                </button>
                .
              </p>
              <p className="body-copy mt-3 max-w-2xl">
                Q-Safe is UniEraX's independent defensive security research
                initiative targeting <strong className="text-white">January 2027</strong>.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenResearcher}
                  className="btn-sig rounded-xl px-6 py-3 text-sm"
                >
                  Founder sign-in →
                </button>
                <button
                  type="button"
                  onClick={() => onPage("qsafe")}
                  className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold"
                >
                  Open Public Q-Safe Labs
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="warm-panel rounded-[24px] p-7">
            <p className="text-xs font-bold tracking-wider text-[#8A6500] uppercase">
              Publicly Available Today
            </p>
            <h3 className="font-display mt-2 text-lg font-bold text-[#10151D]">
              Educational Q-Safe Labs &amp; Contribution Rules
            </h3>
            <p className="mt-2 text-base text-[#2A3340]">
              Try the 3 client-side laboratories (Quantum Bloch Sphere, NIST PQC, Defensive AI) or read our defensive contribution guidelines.
            </p>
          </div>
          <div className="arctic-panel rounded-[24px] p-7">
            <p className="text-xs font-bold tracking-wider text-[#0e7490] uppercase">
              Strictly Passcode-Gated
            </p>
            <h3 className="font-display mt-2 text-lg font-bold text-[#10151D]">
              Internal Studies, Collaborators &amp; Drafts
            </h3>
            <p className="mt-2 text-base text-[#2A3340]">
              Wrong or missing passcodes return locked empty payloads — internal research notes never render on public pages.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
