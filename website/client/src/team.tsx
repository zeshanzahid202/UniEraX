// The Team — a solar-system section. The founder is the sun at the centre
// (his real photo); team members orbit on gold rays, and divisions that
// have no member yet appear as open orbits — UniEraX is founder-led today,
// so no person is invented. Clicking any circle expands its full detail.
// Members are managed in the admin panel (Team tab) and read live from
// the database.

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { FOUNDER, UniEraXLogo, founderImg, useInView, type TeamMember } from "./shared";
import { Tilt } from "./tilt";

const SOLO_FOCUS_AREAS = [
  { area: "Business & ERP Software", detail: "Business OS — CRM, POS, accounting, inventory & approval workflows" },
  { area: "Creator & Media Tooling", detail: "Creator Engine — local-first clipping, graphics & campaign packaging" },
  { area: "Urban & Local Marketplaces", detail: "OneCity — multi-role service booking & settlement ledgers" },
  { area: "Safety Check-In Software", detail: "AURA SAFE — opt-in commute monitoring & incident logs" },
  { area: "Post-Quantum Security Research", detail: "Q-Safe — founder-led research aligned with public NIST guidance" },
  { area: "Client Engineering Services", detail: "Websites, React/Next.js apps, automation, ERP & technical SEO" },
];

const FOUNDER_FALLBACK: TeamMember = {
  id: 0,
  slug: "zeshan-zahid",
  name: FOUNDER.name,
  role: FOUNDER.role,
  division: "Solo Founder · Bahawalpur, Pakistan",
  bio: "Founder of UniEraX. Full-stack developer (React, Next.js, Node.js) with hands-on experience in SEO growth, AI automation, and business software including pharmacy ERP. UniEraX is a one-person operation today — Zeshan builds, tests, and ships everything directly.",
  is_founder: true,
  sort_order: 0,
  is_published: true,
};

const ORBIT_TOPICS = [
  "Business OS",
  "Creator",
  "OneCity",
  "AURA SAFE",
  "Q-Safe",
  "Services",
];

type Selection =
  | { kind: "member"; member: TeamMember }
  | { kind: "orbit"; division: string };

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function ringPositions(count: number, radiusPct: number, offsetDeg: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((offsetDeg + (360 / Math.max(count, 1)) * i) * Math.PI) / 180;
    return {
      x: 50 + radiusPct * Math.cos(angle),
      y: 50 + radiusPct * Math.sin(angle),
    };
  });
}

export function TeamSection({ showSunPhoto = true }: { showSunPhoto?: boolean }) {
  const { ref: orbitRef, inView: orbitInView } = useInView<HTMLDivElement>();
  const teamQuery = useQuery({
    queryKey: ["team"],
    queryFn: () => api.listTeam({}),
  });

  const members = useMemo(() => {
    const rows = teamQuery.data?.members ?? [];
    return rows.length > 0 ? rows : [FOUNDER_FALLBACK];
  }, [teamQuery.data]);

  const founder = members.find((m) => m.is_founder) ?? members[0] ?? FOUNDER_FALLBACK;
  const others = members.filter((m) => m.id !== founder.id);

  const openOrbits = useMemo(() => {
    const covered = new Set(others.map((m) => m.division));
    return ORBIT_TOPICS.filter((d) => !covered.has(d)).slice(0, 6);
  }, [others]);

  type Node = { sel: Selection; label: string };
  const nodes: Node[] = [
    ...others.map((m) => ({
      sel: { kind: "member", member: m } as Selection,
      label: m.name,
    })),
    ...openOrbits.map((d) => ({
      sel: { kind: "orbit", division: d } as Selection,
      label: d,
    })),
  ];

  const inner = nodes.slice(0, 4);
  const outer = nodes.slice(4, 10);
  const innerPos = ringPositions(inner.length, 30, -90);
  const outerPos = ringPositions(outer.length, 44, -54);
  const placed = [
    ...inner.map((n, i) => ({ ...n, pos: innerPos[i] ?? { x: 50, y: 20 } })),
    ...outer.map((n, i) => ({ ...n, pos: outerPos[i] ?? { x: 50, y: 6 } })),
  ];

  const [selection, setSelection] = useState<Selection>({
    kind: "member",
    member: founder,
  });

  const selectedMember =
    selection.kind === "member" ? selection.member : null;
  const isSelected = (sel: Selection) =>
    sel.kind === "member" && selection.kind === "member"
      ? selection.member.id === sel.member.id
      : sel.kind === "orbit" && selection.kind === "orbit"
        ? selection.division === sel.division
        : false;

  return (
    <section id="team" className="reveal-section mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
      <div className="max-w-2xl">
        <p className="u-kicker text-[#e5c453]">
          The Team
        </p>
        <h2 className="u-h2 mt-2 text-white">
          Built by one founder, honestly structured
        </h2>
        <p className="body-copy mt-3">
          UniEraX is a solo founder-led operation today: Zeshan Zahid handles strategy, engineering, design, and client delivery directly without inflated titles or placeholder profiles.
        </p>
      </div>

      <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
        {/* Solar stage (orbit animations pause when off-screen) */}
        <div
          ref={orbitRef}
          className={`relative mx-auto aspect-square w-full max-w-[560px] ${orbitInView ? "in-view" : ""}`}
        >
          {/* rays */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 h-full w-full"
            aria-hidden
          >
            {placed.map((n) => (
              <line
                key={n.label}
                x1="50"
                y1="50"
                x2={n.pos.x}
                y2={n.pos.y}
                stroke="rgba(255,195,0,0.35)"
                strokeWidth="0.35"
                strokeDasharray="1.6 1.2"
              />
            ))}
          </svg>
          {/* orbit rings (decorative, slowly turning) */}
          <div
            aria-hidden
            className="orbit-ring-spin absolute top-1/2 left-1/2 h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[rgba(255,195,0,0.28)]"
          />
          <div
            aria-hidden
            className="orbit-ring-spin-rev absolute top-1/2 left-1/2 h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(255,195,0,0.14)]"
          />

          {/* the sun — the founder */}
          <button
            type="button"
            onClick={() => setSelection({ kind: "member", member: founder })}
            aria-label={`View ${founder.name}, ${founder.role}`}
            aria-pressed={isSelected({ kind: "member", member: founder })}
            className="sun-core absolute top-1/2 left-1/2 z-10 flex aspect-square w-[27%] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border-4 border-[#d4af37] bg-[#0b0e14] transition hover:scale-[1.04]"
          >
            {showSunPhoto ? (
              <img
                src={founderImg}
                alt={`${FOUNDER.name} — founder of UniEraX`}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover"
              />
            ) : (
              <UniEraXLogo size={64} />
            )}
          </button>
          <p className="font-display pointer-events-none absolute top-[66%] left-1/2 z-10 -translate-x-1/2 text-center text-xs font-bold whitespace-nowrap text-[#ffc300]">
            {founder.name}
          </p>

          {/* orbiting nodes */}
          {placed.map((n) => {
            const active = isSelected(n.sel);
            const member = n.sel.kind === "member" ? n.sel.member : null;
            return (
              <button
                key={n.label}
                type="button"
                onClick={() => setSelection(n.sel)}
                aria-label={
                  member
                    ? `View ${member.name}, ${member.role}`
                    : `Focus track — ${n.label}`
                }
                aria-pressed={active}
                className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition hover:scale-110 ${
                  member
                    ? "font-display border-2 bg-[#171512] text-sm font-bold text-[#ffc300]"
                    : "border-2 border-dashed bg-[#131820] text-lg text-[#FFFFFF]"
                } ${active ? "scale-110 border-[#ffc300] shadow-[0_0_34px_rgba(255,195,0,0.45)]" : "border-[rgba(212,175,55,0.55)]"}`}
                style={{
                  left: `${n.pos.x}%`,
                  top: `${n.pos.y}%`,
                  width: "15%",
                  aspectRatio: "1",
                }}
              >
                {member ? (
                  initials(member.name)
                ) : (
                  <span aria-hidden className="font-mono text-xs font-bold text-[#e5c453]">
                    {n.label.replace("UniEraX ", "").slice(0, 3).toUpperCase()}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Detail panel (Warm off-white light panel for contrast) */}
        <Tilt max={4} className="rounded-[28px]">
          <div className="warm-panel pop-in rounded-[28px] p-6 sm:p-8" key={selectedMember ? selectedMember.id : selection.kind === "orbit" ? selection.division : "none"}>
            {selectedMember ? (
              <div>
                <div className="flex items-center gap-4">
                  {selectedMember.is_founder ? (
                    <img
                      src={founderImg}
                      alt={`${FOUNDER.name} — founder of UniEraX`}
                      width={200}
                      height={200}
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-16 shrink-0 rounded-full border-2 border-[#d4af37] object-cover shadow-[0_0_24px_rgba(212,175,55,0.22)]"
                    />
                  ) : (
                    <span className="font-display flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#d4af37] bg-[#0d121b] text-xl font-bold text-[#e5c453] shadow-[0_0_24px_rgba(212,175,55,0.22)]">
                      {initials(selectedMember.name)}
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#10151D]">
                      {selectedMember.name}
                    </h3>
                    <p className="mt-0.5 font-semibold text-[#8A6500]">
                      {selectedMember.role}
                    </p>
                  </div>
                </div>
                {selectedMember.division ? (
                  <span className="mt-4 inline-block rounded-full border border-[rgba(16,21,29,0.2)] bg-white px-3.5 py-1.5 text-xs font-bold text-[#10151D]">
                    {selectedMember.division}
                  </span>
                ) : null}
                {selectedMember.bio ? (
                  <p className="mt-4 text-base leading-[1.65] text-[#2A3340]">
                    {selectedMember.bio}
                  </p>
                ) : null}
                {selectedMember.is_founder ? (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={FOUNDER.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-gold rounded-xl px-5 py-2.5 text-sm inline-flex items-center"
                    >
                      LinkedIn
                    </a>
                    <a
                      href={FOUNDER.portfolio}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-bold inline-flex items-center"
                    >
                      Portfolio
                    </a>
                  </div>
                ) : null}
              </div>
            ) : selection.kind === "orbit" ? (
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-[#8A6500] uppercase">
                  Founder-Led Division
                </p>
                <h3 className="font-display mt-2 text-xl font-bold text-[#10151D]">
                  {selection.division}
                </h3>
                <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
                  {`Handled directly by ${FOUNDER.name} during current solo development — dedicated collaborators join only after real pilot validation.`}
                </p>
                <a href="/contact" className="btn-gold mt-5 inline-flex items-center rounded-xl px-5 py-2.5 text-sm">
                  Contact Founder
                </a>
              </div>
            ) : null}
          </div>
        </Tilt>
      </div>

      {showSunPhoto ? (
        <div className="arctic-panel mt-10 rounded-[28px] p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#334155] uppercase">
              Solo Operation · Focus Areas
            </p>
            <h3 className="font-display mt-1.5 text-xl font-bold text-[#10151D]">
              What the founder works on directly
            </h3>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SOLO_FOCUS_AREAS.map((item) => (
              <li
                key={item.area}
                data-card-surface="arctic"
                className="arctic-subcard glow-card rounded-2xl p-4"
              >
                <p className="font-display text-sm font-bold text-[#10151D]">{item.area}</p>
                <p className="mt-1 text-sm text-[#334155]">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
