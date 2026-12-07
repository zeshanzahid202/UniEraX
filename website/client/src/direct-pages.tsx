import { Suspense, lazy, type MouseEvent, type ReactNode } from "react";
import {
  Evidence,
  FOUNDER,
  PRODUCT_IMAGES,
  PRODUCT_VISUAL_LABELS,
  UniCard,
  UniEraXLogo,
  founderImg,
  useInView,
  type Product,
} from "./shared";
import { ConceptDiagram } from "./diagrams";
import { PAGE_TITLES, eagerLazy, type PageKey } from "./home-blocks";
import { QSafePublicLaunch, QSafePublicSections } from "./qsafe-public";
import { ContactForm } from "./contact";
import { TeamSection } from "./team";
import { SectionReference } from "./reference";
import { SIX_PRODUCTS_SPEC } from "./products-data";

const qsafeHubLazy = eagerLazy(async () => {
  const m = await import("../../../q-safe/QSafeLabsHub");
  return { default: m.QSafeLabsHub };
});
export const QSafeLabsHub = qsafeHubLazy.Component;
const ImageCredits = lazy(() => import("./image-credits"));
export const preloadQSafeLabsHub = qsafeHubLazy.preload;

function spaClick(e: MouseEvent<HTMLAnchorElement>, fn: () => void) {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    fn();
  }
}

export function PendingBadge({ label = "In Development · Pending" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#7ce9ff] uppercase">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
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
      <a
        href="/"
        onClick={(e) => spaClick(e, onHome)}
        className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← UniEraX home
      </a>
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
              {`One contact form for everything — a project, a service, a partnership or a question. It goes straight to founder ${FOUNDER.name}.`}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <a
              href="/contact"
              onClick={(e) => spaClick(e, () => onPage("contact"))}
              className="btn-gold inline-flex items-center rounded-xl px-5 py-3 text-sm"
            >
              Get Started
            </a>
            <a
              href="/#waitlist"
              onClick={(e) => spaClick(e, () => onSection("waitlist"))}
              className="btn-sig inline-flex items-center rounded-xl px-5 py-3 text-sm"
            >
              Join the Waitlist
            </a>
            <a
              href="/"
              onClick={(e) => spaClick(e, onHome)}
              className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold"
            >
              All Pages ↑
            </a>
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
          {` Explore our six pre-launch software platforms, founder-led Q-Safe research, active engineering services, or contact ${FOUNDER.name} directly.`}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="/" onClick={(e) => spaClick(e, onHome)} className="btn-gold inline-flex items-center rounded-xl px-6 py-3 text-sm">
            Back to UniEraX Home
          </a>
          <a href="/qsafe" onClick={(e) => spaClick(e, () => onPage("qsafe"))} className="btn-sig inline-flex items-center rounded-xl px-5 py-3 text-sm">
            Q-Safe Labs
          </a>
          <a href="/services" onClick={(e) => spaClick(e, () => onPage("services"))} className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold">
            20 Services
          </a>
          <a href="/contact" onClick={(e) => spaClick(e, () => onPage("contact"))} className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold">
            Contact Form
          </a>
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
          sub="One form site-wide for project work, software questions, or introductions. Your message goes directly to founder Zeshan Zahid at zeshanzahid202@gmail.com — nothing is shared or sold."
          audienceHint="Clients, partners, and early waitlist contacts reaching the founder directly."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.15fr]">
            <div className="space-y-6">
              <div className="warm-panel rounded-3xl p-6 sm:p-7">
                <p className="text-xs font-bold tracking-[0.18em] text-[#8A6500] uppercase">
                  Direct Founder Channels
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
              <div className="glass rounded-3xl p-6 sm:p-7">
                <p className="text-xs font-bold tracking-[0.18em] text-[#00d9ff] uppercase">
                  Privacy &amp; Response Commitment
                </p>
                <p className="body-copy mt-3">
                  UniEraX is run by one person. Messages sent here go straight to {FOUNDER.name}'s inbox with zero third-party data brokers or mailing lists.
                </p>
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
          title="Solo-Built Today — Future Hiring Direction"
          sub="UniEraX is currently built and run by one founder with zero open roles right now — no invented positions, no placeholder salaries."
          audienceHint="Engineers, designers, and researchers who want to introduce themselves ahead of future growth."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="space-y-10">
            <div className="arctic-panel rounded-3xl p-7 sm:p-10">
              <div className="max-w-3xl">
                <span className="inline-flex items-center rounded-full border border-[#009ec2] bg-[rgba(0,217,255,0.12)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#0c4a6e] uppercase">
                  Solo Founder Today · Zero Open Roles
                </span>
                <h2 className="font-display mt-4 text-2xl font-bold text-[#10151D] sm:text-3xl">
                  Honest status on growing the team
                </h2>
                <p className="mt-3 text-base leading-[1.7] text-[#2A3340]">
                  UniEraX is a one-person engineering and product effort in Bahawalpur, Pakistan. Formal roles will open only after Phase 1 platforms pass Gate F (real pilot customers and real revenue), never before.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="/contact"
                    onClick={(e) => spaClick(e, () => onPage("contact"))}
                    className="btn-gold inline-flex items-center rounded-xl px-6 py-3 text-sm"
                  >
                    Introduce Yourself via Contact Form →
                  </a>
                  <a
                    href="/#waitlist"
                    onClick={(e) => spaClick(e, () => onSection("waitlist"))}
                    className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold"
                  >
                    Join Hiring Update List
                  </a>
                </div>
              </div>
            </div>

            <section aria-label="Future hiring principles" className="warm-panel reveal-section rounded-[28px] p-7 sm:p-10">
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <p className="u-kicker text-[#8A6500]">Early Introductions</p>
                  <h2 className="u-h2 mt-2 text-[#10151D]">
                    What to share if you'd like to collaborate later
                  </h2>
                  <p className="body-copy mt-3 text-[#2A3340]">
                    {`While there are no active vacancies today, founder ${FOUNDER.name} reads genuine notes from builders who share real shipped work.`}
                  </p>
                </div>
                <div className="warm-subcard space-y-3 rounded-2xl p-6">
                  <h3 className="u-card-title text-[#10151D]">Include these details:</h3>
                  <ul className="space-y-2 text-[15px] leading-[1.6] text-[#2A3340]">
                    <li>◆ Links to real code (GitHub), designs, or deployed work you built</li>
                    <li>◆ Your primary discipline (Full-Stack, AI Systems, UI/UX, or Security)</li>
                    <li>◆ Your city / timezone (Bahawalpur or remote)</li>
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
          sub="Nothing is launched or on sale yet. All six software platforms are pre-launch — product pricing is announced only after customer pilots confirm scope."
          audienceHint="Prospective customers asking about future software licensing and active per-project engineering services."
          onHome={onHome}
          onPage={onPage}
          onSection={onSection}
        >
          <div className="space-y-12">
            <div className="glass-gold rounded-3xl p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2.5">
                <PendingBadge label="Pre-launch · No products on sale" />
                <Evidence kind="target" />
              </div>
              <h2 className="font-display mt-4 text-xl font-bold text-white sm:text-2xl">
                Quoted per project — no invented price tags
              </h2>
              <p className="body-copy mt-3 max-w-3xl">
                We do not publish speculative software prices before a platform finishes Gate F (commercial pilot validation with real users). No product collects pre-orders or deposits today.
              </p>
              <p className="body-copy mt-2.5 max-w-3xl">
                <strong className="text-[#e5c453]">Client Engineering Services (Available Today):</strong>{" "}
                Web apps, AI automation, custom ERP modules, UI/UX, and technical SEO are scoped and quoted individually per project after a short written brief.
              </p>
            </div>

            <section aria-label="Pre-launch software product pricing status" className="reveal-section">
              <h2 className="u-h2 text-white">
                Six software platforms — pre-launch status
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {flagships.map((p, idx) => {
                  const spec = SIX_PRODUCTS_SPEC[p.slug];
                  const isIdea = spec?.isPhase2Idea;
                  const shortName = p.name.replace("UniEraX ", "").replace(" by UniEraX", "");
                  return (
                    <UniCard
                      key={p.id}
                      surface="dark"
                      image={isIdea ? undefined : PRODUCT_IMAGES[p.slug] ?? PRODUCT_IMAGES[p.image_key]}
                      imageAlt={isIdea ? undefined : `${p.name} — real local build screenshot`}
                      visual={
                        p.slug === "trade-os" ? (
                          <ConceptDiagram kind="trade-os" compact />
                        ) : p.slug === "trust-shield" ? (
                          <ConceptDiagram kind="trust-shield" compact />
                        ) : undefined
                      }
                      visualContain={p.slug === "aura-safe"}
                      visualCaption={isIdea ? undefined : PRODUCT_VISUAL_LABELS[p.slug]}
                      eager={idx < 3}
                      revealDelay={(idx % 3) * 80}
                      badge={
                        <span className="rounded-full border border-[rgba(212,175,55,0.5)] bg-[rgba(14,19,27,0.92)] px-3 py-1 text-xs font-bold tracking-wide text-[#e5c453] uppercase">
                          {isIdea ? "Phase 2 Idea" : "Pre-Launch"}
                        </span>
                      }
                      eyebrow={isIdea ? "Development Pending" : "In Development"}
                      title={p.name}
                      tagline="Quoted per project after pilot validation — nothing on sale yet"
                      description={spec?.tagline ?? p.tagline}
                      pills={["No pre-orders or deposits", "Waitlist open"]}
                      actions={
                        <a
                          href={`/products/${p.slug}`}
                          onClick={(e) => spaClick(e, () => onOpenProduct(p))}
                          className={`${idx === 0 ? "btn-gold" : "btn-ghost"} inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-bold`}
                        >
                          {`View ${shortName} →`}
                        </a>
                      }
                    />
                  );
                })}
              </div>
            </section>

            <section aria-label="Services pricing" className="warm-panel reveal-section rounded-[28px] p-7 sm:p-10">
              <div className="max-w-3xl">
                <p className="u-kicker text-[#8A6500]">Available Today</p>
                <h2 className="u-h2 mt-2 text-[#10151D]">
                  Client engineering services — quoted per project
                </h2>
                <p className="body-copy mt-3 text-[#2A3340]">
                  Unlike our pre-launch platforms, custom web, AI, ERP, and SEO services are open today. Every engagement receives one written scope and fixed project quote rather than an arbitrary rate card.
                </p>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    step: "01",
                    title: "Send your brief",
                    body: "Use the Contact Form to describe your website, automation, ERP, or SEO scope.",
                  },
                  {
                    step: "02",
                    title: "Receive one fixed quote",
                    body: "Get a plain-English scope listing deliverables, timeline, and fixed project cost.",
                  },
                  {
                    step: "03",
                    title: "Verify working builds",
                    body: "Progress ships in clear stages so you test real software at every checkpoint.",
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
          sub="UniEraX is one founder's technology ecosystem: six software platforms and founder-led Q-Safe security research built cleanly with honest pre-launch status."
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
                All six software products are pre-launch (4 Phase 1 builds in active development, 2 Phase 2 selected ideas). Q-Safe is separate founder-led research targeting 2027 (date TBD). Client engineering services are open today per project.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 reveal-section">
              <div className="warm-panel rounded-3xl p-7 sm:p-8">
                <p className="u-kicker text-[#8A6500]">Direction</p>
                <h2 className="u-h2 mt-2 text-[#10151D]">Mission</h2>
                <p className="body-copy mt-2.5 text-[#2A3340]">
                  To solve practical business, creative, urban, and safety problems with software engineering and applied AI — built cleanly and shipped only after real validation.
                </p>
                <h2 className="u-h2 mt-6 text-[#10151D]">Vision</h2>
                <p className="body-copy mt-2.5 text-[#2A3340]">
                  A trusted technology company anchored in software products, client engineering systems, and defensive security research.
                </p>
              </div>
              <div className="glass rounded-3xl p-7 sm:p-8">
                <p className="u-kicker text-[#00d9ff]">Operating Standard</p>
                <h2 className="u-h2 mt-2 text-white">Philosophy</h2>
                <p className="body-copy mt-2.5">
                  Founder-led, clear scope, honest status — always. UniEraX shows what is actually built, labels unverified builds as local development, and marks future concepts clearly as ideas.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {["Clarity", "Security", "Privacy", "Quality", "Honesty", "Continuous Learning", "Long-term Value"].map((v) => (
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
                    A full-stack developer (React, Next.js, Node.js) with hands-on experience in SEO growth, AI automation, and business software, building UniEraX from Bahawalpur, Pakistan.
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-[rgba(19,24,32,0.12)] pt-5">
                <p>
                  <strong>Two separate identities, stated plainly:</strong>{" "}
                  {`UniEraX is ${FOUNDER.name}'s own venture, products, and research. Neffto IT Solutions is where he works as an employee. UniEraX is not a Neffto product, and Neffto work is not UniEraX work.`}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href="/team"
                    onClick={(e) => spaClick(e, () => onPage("team"))}
                    className="btn-ghost inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-bold"
                  >
                    Founder &amp; Focus Areas →
                  </a>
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

            <Suspense fallback={null}>
              <ImageCredits />
            </Suspense>
          </div>
        </PageShell>
      );

    case "qsafe":
      return (
        <PageShell
          kicker="Q-Safe · Founder-Led Research"
          title={PAGE_TITLES.qsafe}
          sub="Founder-led defensive post-quantum security research reviewed against public NIST guidance — targeting 2027 (date TBD). Public educational overview and 3 interactive browser labs are below; internal research notes remain behind the founder passcode."
          audienceHint="Teams, developers, and learners exploring NIST post-quantum encryption standards."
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
            <div className="glass overflow-hidden rounded-3xl">
              <ConceptDiagram
                kind="qsafe-vault"
                caption="Q-Safe defensive security perimeter schematic — founder-led research"
              />
            </div>
            <QSafePublicLaunch onContact={() => onPage("contact")} />
            <QSafePublicSections onContact={() => onPage("contact")} />
            <div id="qsafe-labs" className="scroll-mt-24 pt-4">
              <Suspense
                fallback={
                  <div className="vault-panel p-7 sm:p-11">
                    <span className="vault-chip">Q-Safe · Interactive Educational Wing · 2027 Target (Date TBD)</span>
                    <h2 className="u-h2 mt-4 text-white">Interactive Guided Laboratories</h2>
                    <p className="body-copy mt-3 max-w-2xl">
                      Quantum Computing Lab, NIST Post-Quantum Cryptography Lab, and Defensive AI Security Lab — running client-side in your browser.
                    </p>
                  </div>
                }
              >
                <QSafeLabsHub />
              </Suspense>
            </div>
          </div>
        </PageShell>
      );

    case "team":
      return (
        <PageShell
          kicker="Founder & Team"
          title="Built by Zeshan Zahid"
          sub="UniEraX is currently a solo founder operation in Bahawalpur, Pakistan — zero invented team members or placeholder job titles."
          audienceHint="Partners and visitors verifying founder ownership and current structure."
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
      sub="Internal Q-Safe research notes stay strictly behind the founder passcode."
      onHome={onHome}
      onPage={onPage}
      onSection={onSection}
    >
      <div className="vault-panel p-7 sm:p-10">
        <div className="flex flex-col items-start gap-7 sm:flex-row sm:items-center">
          <div ref={badgeRef} className={`orbit-badge ${badgeInView ? "in-view" : ""}`} aria-hidden="true">
            <span className="orbit-core">Q</span>
          </div>
          <div className="min-w-0">
            <p className="vault-chip">Founder Only · Passcode Protected</p>
            <h2 className="font-display mt-4 text-2xl font-bold text-white">
              Internal research notes are private
            </h2>
            <p className="body-copy mt-3 max-w-2xl">
              Q-Safe is UniEraX's founder-led defensive post-quantum security research targeting 2027 (date to be confirmed by founder). Internal study fields and private notes sit behind the founder passcode, while the three educational browser sandboxes remain open to everyone on the public Q-Safe page.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenResearcher}
                className="btn-sig rounded-xl px-6 py-3 text-sm"
              >
                Founder sign-in →
              </button>
              <a
                href="/qsafe"
                onClick={(e) => spaClick(e, () => onPage("qsafe"))}
                className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold"
              >
                Open Public Q-Safe Labs
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
