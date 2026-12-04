// Q-SAFE Research — the complete blueprint RENDERER. This module holds
// NO research data: every word it renders arrives as the `data` prop,
// fetched from the getQSafeBlueprint server action after the founder
// passcode has been verified server-side. The module itself is only
// ever loaded inside the founder-gated Researcher Panel (lazy chunk) —
// a signed-out visitor's browser receives neither this code's data
// (there is none) nor the blueprint. The public Q-Safe face lives in
// qsafe-public.tsx.

import { useState } from "react";
import type { QSafeBlueprintData } from "../../server/src/qsafe-blueprint";
import { Tilt } from "./tilt";
import { Evidence } from "./shared";
import type { PageKey } from "./pages";

type Row = { a: string; b: string; tag?: string };

function DocHeading({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-bold tracking-[0.22em] text-[#ffc300] uppercase">
        {kicker}
      </p>
      <h3 className="font-display text-3d mt-2 text-xl font-bold sm:text-2xl">{title}</h3>
      {sub ? (
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">{sub}</p>
      ) : null}
    </div>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <div className="glass mt-5 overflow-hidden rounded-2xl">
      {rows.map((r, i) => (
        <div
          key={r.a}
          className={`grid gap-1 px-4 py-3 sm:grid-cols-[220px_1fr] sm:gap-4 sm:px-5 ${
            i > 0 ? "border-t border-[rgba(255,255,255,0.06)]" : ""
          }`}
        >
          <p className="text-sm font-bold">
            {r.a}
            {r.tag ? (
              <span className="ml-2 rounded-full border border-[rgba(255,195,0,0.4)] px-2 py-0.5 align-middle text-[10px] font-bold tracking-wide text-[#ffc300] uppercase">
                {r.tag}
              </span>
            ) : null}
          </p>
          <p className="text-sm leading-relaxed text-[var(--dim)]">{r.b}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------------- interactive readiness concept ---------------- */

function ReadinessConcept({
  data,
}: {
  data: QSafeBlueprintData["assess"];
}) {
  const [values, setValues] = useState<number[]>(
    data.defaults.map((d) => d.value),
  );
  const average = Math.round(
    values.reduce((sum, v) => sum + v, 0) / Math.max(values.length, 1),
  );
  const band =
    average < 35 ? "Early readiness" : average < 65 ? "Developing" : "Advanced (illustrative)";

  return (
    <div className="glass mt-5 rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-sm font-bold">{data.toolTitle}</p>
          <p className="mt-1 max-w-lg text-xs leading-relaxed text-[var(--dim)]">
            {data.toolBody}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-bold text-[#ffc300]">{average}%</p>
          <p className="text-xs font-semibold text-[var(--dim)]">
            Illustrative preparedness · {band}
          </p>
        </div>
      </div>
      <div className="mt-5 space-y-4">
        {data.defaults.map((d, i) => (
          <div key={d.label}>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={`qs-ready-${i}`} className="text-sm font-semibold">
                {d.label}
              </label>
              <span className="text-sm font-bold text-[#ffc300]">
                {values[i] ?? d.value}%
              </span>
            </div>
            <input
              id={`qs-ready-${i}`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={values[i] ?? d.value}
              onChange={(e) => {
                const next = [...values];
                next[i] = Number(e.target.value);
                setValues(next);
              }}
              className="mt-1.5 w-full accent-[#ffc300]"
              aria-label={d.label}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn-ghost mt-5 rounded-xl px-4 py-2 text-sm font-semibold"
        onClick={() => setValues(data.defaults.map((d) => d.value))}
      >
        Reset example
      </button>
    </div>
  );
}

/* ---------------- fields explorer ---------------- */

function FieldsExplorer({ data }: { data: QSafeBlueprintData["fields"] }) {
  const [cat, setCat] = useState("All fields");
  const shown =
    cat === "All fields"
      ? data.items
      : data.items.filter((f) => f.cat === cat);
  return (
    <div>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter research fields">
        {data.cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={`rounded-full px-4 py-2 text-xs font-bold ${
              cat === c ? "btn-gold" : "btn-ghost text-[var(--dim)]"
            }`}
          >
            {c}
            {c === "All fields" ? ` · ${data.items.length}` : ""}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((f) => {
          const idx = data.items.indexOf(f);
          return (
            <Tilt key={f.a} max={8} className="pop-in h-full rounded-2xl">
              <article className="glass h-full rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-bold text-[#ffc300]">
                    FIELD {String(idx + 1).padStart(2, "0")}
                  </p>
                  <span className="rounded-full border border-[rgba(255,195,0,0.35)] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#ffc300] uppercase">
                    {f.cat}
                  </span>
                </div>
                <h4 className="font-display mt-2 text-sm leading-snug font-bold">{f.a}</h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--dim)]">{f.b}</p>
              </article>
            </Tilt>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-[var(--dim)]">
        Showing {shown.length} of {data.items.length} fields — {data.note}
      </p>
    </div>
  );
}

/* ---------------- main detail component ---------------- */

export function QSafeDetail({
  data,
  onPolicy,
}: {
  data: QSafeBlueprintData;
  onPolicy?: (p: PageKey) => void;
}) {
  return (
    <div className="qs-scope mt-12 space-y-14">
      {/* Q-SAFE sub-brand accent — Quantum Violet #7C3AED */}
      <div>
        <div
          aria-hidden
          className="h-[3px] w-full rounded-full"
          style={{
            background:
              "linear-gradient(90deg, #7c3aed, rgba(124,58,237,0.15) 70%, transparent)",
          }}
        />
        <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-[rgba(124,58,237,0.55)] bg-[rgba(124,58,237,0.1)] px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#b79af5] uppercase">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#7c3aed]" />
          UniEraX Q-SAFE · Quantum Violet
        </p>
      </div>

      {/* Status honesty banner */}
      <div className="glass-gold rounded-2xl p-5">
        <p className="font-display text-sm font-bold text-[#ffc300]">{data.bannerTitle}</p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{data.bannerBody}</p>
      </div>

      {/* Launch plan */}
      <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-[11px] font-bold tracking-[0.1em] text-[#7ce9ff] uppercase">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
          {data.launchBadge}
        </span>
        <p className="text-sm leading-relaxed text-[var(--dim)]">{data.launchBody}</p>
      </div>

      {/* Formal identity */}
      <section aria-label="Q-SAFE formal introduction">
        <DocHeading kicker={data.identity.kicker} title={data.identity.title} sub={data.identity.sub} />
        <Rows rows={data.identity.rows} />
      </section>

      {/* History */}
      <section aria-label="Q-SAFE history and background">
        <DocHeading kicker={data.history.kicker} title={data.history.title} sub={data.history.sub} />
        <div className="mt-6 space-y-3">
          {data.history.items.map((h, i) => (
            <div key={h.title} className="glass flex gap-4 rounded-2xl p-5">
              <p className="font-display shrink-0 text-sm font-bold text-[#ffc300]">
                {String(i + 1).padStart(2, "0")}
              </p>
              <div>
                <p className="text-xs font-bold tracking-[0.16em] text-[var(--dim)] uppercase">{h.when}</p>
                <h4 className="font-display mt-1 text-sm font-bold">{h.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{h.body}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">{data.history.note}</p>
      </section>

      {/* Problem + objectives */}
      <section aria-label="The problem and objectives">
        <DocHeading kicker={data.problem.kicker} title={data.problem.title} sub={data.problem.sub} />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {data.problem.objectives.map((o) => (
            <div key={o} className="glass flex items-start gap-2.5 rounded-xl px-4 py-3.5 text-sm font-medium">
              <span aria-hidden className="mt-0.5 text-[#ffc300]">◆</span>
              {o}
            </div>
          ))}
        </div>
      </section>

      {/* Tracks */}
      <section aria-label="Q-SAFE tracks">
        <DocHeading kicker={data.tracks.kicker} title={data.tracks.title} sub={data.tracks.sub} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.tracks.items.map((t, i) => (
            <Tilt key={t.title} max={8} className="h-full rounded-3xl">
              <article className={`h-full rounded-3xl p-6 ${i === 0 ? "glass-gold" : "glass"}`}>
                <p className="font-display text-sm font-bold text-[#ffc300]">TRACK 0{i + 1}</p>
                <h4 className="font-display mt-2 text-base font-bold">{t.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{t.body}</p>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Fields */}
      <section aria-label="Research fields">
        <DocHeading kicker={data.fields.kicker} title={data.fields.title} sub={data.fields.sub} />
        <FieldsExplorer data={data.fields} />
      </section>

      {/* Algorithms */}
      <section aria-label="Cryptographic algorithms">
        <DocHeading kicker={data.algorithms.kicker} title={data.algorithms.title} sub={data.algorithms.sub} />
        <Rows rows={data.algorithms.rows} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {data.algorithms.threats.map((t) => (
            <Tilt key={t.name} max={8} className="h-full rounded-2xl">
              <article className="glass h-full rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold">{t.name}</h4>
                <p className="mt-1 text-xs font-bold tracking-[0.14em] text-[#ffc300] uppercase">{t.level}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{t.body}</p>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section aria-label="Q-SAFE modules">
        <DocHeading kicker={data.modules.kicker} title={data.modules.title} sub={data.modules.sub} />
        <Rows rows={data.modules.rows} />
        <div className="mt-6 space-y-4">
          {data.modules.spotlights.map((s) => (
            <Tilt key={s.title} max={4} className="rounded-2xl">
              <article className="glass rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold">{s.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{s.body}</p>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Assess */}
      <section aria-label="Quantum readiness assessment concept">
        <DocHeading kicker={data.assess.kicker} title={data.assess.title} sub={data.assess.sub} />
        <ReadinessConcept data={data.assess} />
      </section>

      {/* Benchmarking */}
      <section aria-label="Benchmarking laboratory">
        <DocHeading kicker={data.bench.kicker} title={data.bench.title} sub={data.bench.sub} />
        <Rows rows={data.bench.rows} />
        <div className="glass mt-5 rounded-2xl p-5">
          <p className="font-display text-sm font-bold">{data.bench.chartTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{data.bench.chartBody}</p>
          <div className="mt-4 space-y-3">
            {data.bench.latency.map((l) => (
              <div key={l.label}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">{l.label}</span>
                  <span className="font-bold text-[#ffc300]">{l.value}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#ffb800,#ffc300)]"
                    style={{ width: `${(l.value / 200) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Migration */}
      <section aria-label="Migration framework">
        <DocHeading kicker={data.migration.kicker} title={data.migration.title} sub={data.migration.sub} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {data.migration.steps.map((m, i) => (
            <Tilt key={m.step} max={7} className="h-full rounded-2xl">
              <div className="glass flex h-full gap-3.5 rounded-2xl p-5">
                <p className="font-display shrink-0 text-base font-bold text-[#ffc300]">{i + 1}</p>
                <div>
                  <h4 className="font-display text-sm font-bold">{m.step}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{m.body}</p>
                </div>
              </div>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Stack + structure */}
      <section aria-label="Technology stack and project structure">
        <DocHeading kicker={data.stack.kicker} title={data.stack.title} />
        <Rows rows={data.stack.rows} />
        <div className="glass mt-5 overflow-hidden rounded-2xl">
          <p className="font-display border-b border-[rgba(255,255,255,0.06)] px-5 py-3.5 text-sm font-bold">
            {data.stack.folderTitle}
          </p>
          <pre className="overflow-x-auto px-5 py-4 font-mono text-xs leading-relaxed text-[var(--dim)]">
            {data.stack.folderTree}
          </pre>
        </div>
      </section>

      {/* Paper + questions */}
      <section aria-label="Research paper and questions">
        <DocHeading kicker={data.paper.kicker} title={data.paper.title} sub={data.paper.sub} />
        <div className="glass mt-5 rounded-2xl p-5">
          <ol className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {data.paper.chapters.map((p, i) => (
              <li key={p} className="flex gap-2.5 text-sm">
                <span className="font-display shrink-0 font-bold text-[#ffc300]">{i + 1}.</span>
                <span className="text-[var(--dim)]">{p}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {data.paper.questions.map((q) => (
            <div key={q.id} className="glass rounded-2xl p-5">
              <p className="font-display text-xs font-bold tracking-[0.16em] text-[#ffc300]">{q.id}</p>
              <p className="mt-1.5 text-sm leading-relaxed">{q.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section aria-label="Q-SAFE roadmap">
        <DocHeading kicker={data.roadmap.kicker} title={data.roadmap.title} sub={data.roadmap.sub} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.roadmap.items.map((r) => (
            <Tilt key={r.title} max={8} className="h-full rounded-2xl">
              <article className="glass h-full rounded-2xl p-5">
                <p className="text-xs font-bold tracking-[0.18em] text-[#ffc300] uppercase">{r.when}</p>
                <h4 className="font-display mt-2 text-sm font-bold">{r.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{r.body}</p>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Resources */}
      <section aria-label="Research resources">
        <DocHeading kicker={data.resources.kicker} title={data.resources.title} />
        <Rows rows={data.resources.rows} />
        <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">{data.resources.note}</p>
      </section>

      {/* Flagship programs */}
      <section aria-label="Flagship programs">
        <DocHeading kicker={data.programs.kicker} title={data.programs.title} sub={data.programs.sub} />
        <div className="mt-4">
          <Evidence kind="target" />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {data.programs.items.map((p) => (
            <Tilt key={p.name} max={6} className="h-full rounded-3xl">
              <article className="glass h-full rounded-3xl p-6">
                <p className="qs-label text-[11px] font-semibold text-[#ffc300] uppercase">{p.tag}</p>
                <h4 className="font-display mt-2 text-2xl">{p.name}</h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{p.body}</p>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Methodology */}
      <section aria-label="Methodology">
        <DocHeading kicker={data.methodology.kicker} title={data.methodology.title} sub={data.methodology.sub} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.methodology.steps.map((s, i) => (
            <article key={s.step} className="glass rounded-2xl p-5">
              <p className="qs-label text-[11px] font-semibold text-[#ffc300]">
                STEP {String(i + 1).padStart(2, "0")}
              </p>
              <h4 className="font-display mt-2 text-xl">{s.step}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Challenges + labs + publications */}
      <section aria-label="Challenges, labs and publications">
        <DocHeading kicker={data.challenges.kicker} title={data.challenges.title} sub={data.challenges.sub} />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {data.challenges.items.map((c) => (
            <article key={c.title} className="glass rounded-2xl p-5">
              <h4 className="font-display text-lg">{c.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{c.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <article className="glass rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-lg">{data.challenges.labsTitle}</h4>
              <Evidence kind="target" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{data.challenges.labsBody}</p>
          </article>
          <article className="glass rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-lg">{data.challenges.pubsTitle}</h4>
              <Evidence kind="target" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{data.challenges.pubsBody}</p>
          </article>
        </div>
      </section>

      {/* Month-by-month roadmap */}
      <section aria-label="Month by month roadmap">
        <DocHeading kicker={data.months.kicker} title={data.months.title} sub={data.months.sub} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.months.items.map((x) => (
            <article key={x.m} className="glass rounded-2xl p-5">
              <p className="qs-label text-[11px] font-semibold text-[#ffc300] uppercase">{x.m}</p>
              <h4 className="font-display mt-1.5 text-lg">{x.t}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{x.b}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <article className="glass rounded-2xl p-6">
            <p className="qs-label text-[11px] font-semibold text-[#ffc300] uppercase">{data.months.year2.kicker}</p>
            <h4 className="font-display mt-2 text-xl">{data.months.year2.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{data.months.year2.body}</p>
          </article>
          <article className="glass-gold rounded-2xl p-6">
            <p className="qs-label text-[11px] font-semibold text-[#ffc300] uppercase">{data.months.vision.kicker}</p>
            <h4 className="font-display mt-2 text-xl">{data.months.vision.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{data.months.vision.body}</p>
          </article>
        </div>
      </section>

      {/* Hiring — planned roles only */}
      <section aria-label="Hiring — planned roles">
        <DocHeading kicker={data.hiring.kicker} title={data.hiring.title} sub={data.hiring.sub} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Evidence kind="target" />
          <span className="inline-flex items-center rounded-full border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-[11px] font-bold tracking-[0.1em] text-[#7ce9ff] uppercase">
            {data.hiring.badge}
          </span>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.hiring.roles.map((x) => (
            <article key={x.r} className="glass rounded-2xl p-5">
              <h4 className="font-display text-lg leading-snug">{x.r}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{x.b}</p>
              <p className="qs-label mt-3 text-[10px] font-semibold tracking-[0.14em] text-[#7ce9ff] uppercase">
                Planned role · Not open
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Governance & policies */}
      <section aria-label="Governance and policies">
        <DocHeading kicker={data.governance.kicker} title={data.governance.title} sub={data.governance.sub} />
        <div className="mt-6 flex flex-wrap gap-2.5">
          {(
            [
              ["privacy", "Privacy Policy"],
              ["terms", "Terms of Use"],
              ["disclosure", "Responsible Disclosure"],
              ["accessibility", "Accessibility"],
              ["contribution", "Contribution Policy"],
            ] as Array<[PageKey, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onPolicy?.(key)}
              className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold text-[#ffc300]"
            >
              {label} →
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Evidence kind="reported" />
          <p className="text-sm text-[var(--dim)]">{data.governance.reportedNote}</p>
        </div>
      </section>
    </div>
  );
}
