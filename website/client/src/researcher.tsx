// Researcher Panel — the founder-only panel for Q-SAFE research.
// PRIVACY (founder's decision, 2 Dec 2026): this panel is FULLY PRIVATE.
// It renders only when the founder admin session is unlocked (the same
// sessionStorage unlock as the Admin Panel and the Bots Workspace); a
// signed-out visitor gets a locked vault screen and NO research query
// runs. Even after the session unlock, NO research data is fetched
// until the founder passcode verifies SERVER-side: the field list
// (listResearchFields) and the researcher roster (listCollaborators)
// check the passcode against the stored hash on the server — exactly
// like the blueprint (getQSafeBlueprint) — and return nothing at all on
// a failed check. There is no public research listing anywhere on the
// site. Fields come live from the database (managed in Admin →
// Research); modules, questions, the readiness concept and the full
// blueprint come from the founder's master blueprint and stay labelled
// proposed/illustrative, exactly as the blueprint states. Joining the
// research list uses the real waitlist.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, fileToBase64, type ApiResponse } from "./api";
import { FOUNDER, type Product } from "./shared";
import { WaitlistForm } from "./site";
import { QSafeDetail } from "./qsafe";
import { Tilt } from "./tilt";
import qSafeImg from "./assets/q-safe.webp";

const FIELDS = actionFields<typeof Actions>();

const ACCEPTED_FILES = ".pdf,.txt,.md,.csv,.json,.docx";
const MAX_FILE_BYTES = 1_500_000;

/* Some systems report no MIME type for .md/.txt files — fall back to the
   extension so a valid attachment is never refused for a blank type. */
function fileMime(file: File): string {
  if (file.type && file.type !== "application/octet-stream") return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const byExt: Record<string, string> = {
    pdf: "application/pdf",
    txt: "text/plain",
    md: "text/markdown",
    csv: "text/csv",
    json: "application/json",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };
  return byExt[ext] ?? file.type;
}

function SubmissionForm({ fieldNames }: { fieldNames: string[] }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [fieldName, setFieldName] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = useMutation({
    mutationFn: async () => {
      const encoded = file ? await fileToBase64(file) : null;
      return await api.submitResearchSubmission({
        name: name.trim(),
        email: email.trim(),
        field_name: fieldName,
        title: title.trim(),
        summary: summary.trim(),
        ...(file && encoded
          ? {
              file: {
                file_name: file.name,
                mime_type: encoded.mimeType || fileMime(file),
                data_base64: encoded.dataBase64,
              },
            }
          : {}),
      });
    },
    onSuccess: () => {
      setDone(true);
      setError("");
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "The submission couldn't be sent. Try again."),
  });

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Your name is required.");
    if (!email.trim()) return setError("Your email is required.");
    if (!title.trim()) return setError("Give the submission a title.");
    if (file && file.size > MAX_FILE_BYTES)
      return setError("The attachment is over ~1.5 MB — please attach a smaller file.");
    setError("");
    submit.mutate();
  }

  if (done) {
    return (
      <div className="glass rounded-3xl p-7">
        <p className="font-display text-base font-bold text-[#00d9ff]">Submission received</p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          Your research data is with the founder now — it appears in the
          admin Research Panel for review, with your name, field and file
          attached. Nothing is published from a submission without review.
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setTitle("");
            setSummary("");
            setFile(null);
          }}
          className="btn-ghost mt-4 rounded-xl px-4 py-2 text-sm font-bold"
        >
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="glass rounded-3xl p-6 sm:p-7" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="sub-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Your name</label>
          <input id="sub-name" className="field" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.submitResearchSubmission.name} />
        </div>
        <div>
          <label htmlFor="sub-email" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Your email</label>
          <input id="sub-email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} {...FIELDS.submitResearchSubmission.email} />
        </div>
        <div>
          <label htmlFor="sub-field" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Research field</label>
          <select id="sub-field" className="field" value={fieldName} onChange={(e) => setFieldName(e.target.value)} aria-label="Research field">
            <option value="">General / not field-specific</option>
            {fieldNames.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sub-title" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Submission title</label>
          <input id="sub-title" className="field" placeholder="e.g. Benchmark timings measured on a low-power device" value={title} onChange={(e) => setTitle(e.target.value)} {...FIELDS.submitResearchSubmission.title} />
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="sub-summary" className="mb-1 block text-xs font-semibold text-[var(--dim)]">What is it? (method, data, limits)</label>
        <textarea id="sub-summary" className="field" rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} {...FIELDS.submitResearchSubmission.summary} />
      </div>
      <div className="mt-3">
        <label htmlFor="sub-file" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
          Attach the data file (optional — PDF, text, markdown, CSV, JSON or Word, up to ~1.5 MB)
        </label>
        <input
          id="sub-file"
          type="file"
          accept={ACCEPTED_FILES}
          className="field"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          aria-label="Attach a research data file"
        />
        {file ? (
          <p className="mt-1.5 text-xs font-semibold text-[#7ce9ff]">
            {file.name} · {(file.size / 1024).toFixed(0)} KB ready to upload
          </p>
        ) : null}
      </div>
      {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
      <button type="submit" disabled={submit.isPending} className="btn-gold mt-4 rounded-xl px-6 py-3 text-sm">
        {submit.isPending ? "Uploading…" : "Submit research data"}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
        Submissions go only to the founder's admin Research Panel. Defensive
        research only — no offensive tooling, no third-party private data.
      </p>
    </form>
  );
}

/* PRIVACY: this panel holds NO hardcoded research content. The module
   names, research questions, readiness defaults and the complete
   blueprint are fetched from the server (getQSafeBlueprint) only after
   the founder passcode is verified server-side — see PrivateResearch
   below. Nothing research-related ships in this module's code. */

const FIELD_STATUS: Record<string, { label: string; classes: string }> = {
  proposed: {
    label: "Proposed",
    classes: "border-[rgba(255,255,255,0.3)] text-[#f5f0e6] bg-[rgba(255,255,255,0.06)]",
  },
  planned: {
    label: "Planned",
    classes: "border-[rgba(255,195,0,0.45)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  active: {
    label: "Active research",
    classes: "border-[rgba(16,185,129,0.5)] text-[#34d399] bg-[rgba(16,185,129,0.08)]",
  },
};

function ReadinessTool({
  defaults,
}: {
  defaults: Array<{ label: string; value: number }>;
}) {
  const [values, setValues] = useState<number[]>(defaults.map((r) => r.value));
  const avg = Math.round(values.reduce((s, v) => s + v, 0) / Math.max(values.length, 1));
  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold">Quantum-readiness concept</h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--dim)]">
            The blueprint's example assessment model — illustrative, not a
            validated rating. Drag the sliders to explore it.
          </p>
        </div>
        <p className="font-display text-3xl font-bold text-[#ffc300]">{avg}%</p>
      </div>
      <div className="mt-5 space-y-4">
        {defaults.map((r, i) => (
          <div key={r.label}>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={`rp-ready-${i}`} className="text-sm font-semibold">
                {r.label}
              </label>
              <span className="text-sm font-bold text-[#ffc300]">{values[i] ?? r.value}%</span>
            </div>
            <input
              id={`rp-ready-${i}`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={values[i] ?? r.value}
              onChange={(e) => {
                const next = [...values];
                next[i] = Number(e.target.value);
                setValues(next);
              }}
              className="mt-1.5 w-full accent-[#ffc300]"
              aria-label={r.label}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* The private research content — modules, research questions, the
   readiness concept and the complete blueprint. All of it is fetched
   from the server with the founder passcode, which the SERVER verifies
   against its stored hash: this component starts with nothing but a
   passcode field, and the content exists in the browser only after the
   server hands it over. */
type BlueprintData = NonNullable<
  ApiResponse<typeof api, "getQSafeBlueprint">["blueprint"]
>;

function PrivateResearch({ knownPasscode = "" }: { knownPasscode?: string }) {
  const [passcode, setPasscode] = useState(knownPasscode);
  const [data, setData] = useState<BlueprintData | null>(null);
  const [error, setError] = useState("");
  const [showBlueprint, setShowBlueprint] = useState(false);

  const unlock = useMutation({
    mutationFn: async (pc: string) =>
      await api.getQSafeBlueprint({ passcode: pc }),
    onSuccess: (res) => {
      if (res.ok && res.blueprint) {
        setData(res.blueprint);
        setError("");
        setPasscode("");
      } else {
        setError(res.message || "That passcode doesn't match — the research stays locked.");
      }
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "The blueprint couldn't be unlocked. Try again."),
  });

  /* When the panel's own server-verified passcode is already known
     (the founder unlocked the field list + roster above with it), the
     blueprint unlocks with the same passcode — one entry for the whole
     panel. The server still verifies it again for this fetch. */
  const autoTried = useRef(false);
  useEffect(() => {
    if (knownPasscode && !autoTried.current) {
      autoTried.current = true;
      unlock.mutate(knownPasscode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knownPasscode]);

  function onUnlock(ev: FormEvent) {
    ev.preventDefault();
    if (!passcode.trim()) return setError("Enter the founder passcode to load the private research content.");
    setError("");
    unlock.mutate(passcode.trim());
  }

  if (!data) {
    return (
      <section aria-label="Private research content" className="mt-12">
        <div className="vault-panel p-6 sm:p-7">
          <p className="vault-chip">Server-Locked · Founder Passcode</p>
          <h2 className="font-display mt-3 text-xl font-bold">
            Modules, questions &amp; the complete blueprint
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
            This content is not stored in the website's code at all — it
            lives on the server and is released only when your founder
            passcode verifies there. It unlocks with the same passcode
            you verified above; if it has not loaded yet, enter the
            passcode here to load the thirteen proposed modules, the
            research questions, the readiness concept and the full
            blueprint into this panel.
          </p>
          <form onSubmit={onUnlock} className="mt-5 flex max-w-md flex-wrap gap-2.5" noValidate>
            <div className="min-w-52 flex-1">
              <label htmlFor="bp-passcode" className="sr-only">Founder passcode</label>
              <input
                id="bp-passcode"
                type="password"
                autoComplete="current-password"
                className="field w-full"
                placeholder="Founder passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                {...FIELDS.getQSafeBlueprint.passcode}
              />
            </div>
            <button
              type="submit"
              disabled={unlock.isPending}
              className="btn-gold rounded-xl px-5 py-2.5 text-sm"
            >
              {unlock.isPending ? "Verifying…" : "Unlock research content"}
            </button>
          </form>
          {error ? (
            <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p>
          ) : null}
        </div>
      </section>
    );
  }

  const moduleNames = data.modules.rows.map((r) => r.a.replace(/^Q-SAFE\s+/, ""));

  return (
    <>
      <section aria-label="Modules and research questions" className="mt-12 grid items-start gap-6 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="font-display text-base font-bold">{data.modules.title}</h2>
          <p className="mt-1.5 text-sm text-[var(--dim)]">{data.modules.sub}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {moduleNames.map((m) => (
              <span
                key={m}
                className="rounded-full border border-[rgba(255,195,0,0.3)] bg-[rgba(255,195,0,0.06)] px-3.5 py-1.5 text-xs font-bold"
              >
                Q-SAFE {m}
              </span>
            ))}
          </div>
          <h3 className="font-display mt-6 text-sm font-bold">Research questions</h3>
          <ul className="mt-3 space-y-2.5">
            {data.paper.questions.map((q) => (
              <li key={q.id} className="flex gap-2.5 text-sm">
                <span className="font-display shrink-0 font-bold text-[#ffc300]">{q.id}</span>
                <span className="text-[var(--dim)]">{q.body}</span>
              </li>
            ))}
          </ul>
        </div>
        <ReadinessTool defaults={data.assess.defaults} />
      </section>

      <section aria-label="The complete Q-Safe blueprint" className="mt-12">
        <div className="vault-panel p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="vault-chip">Founder Only · Full Blueprint</p>
              <h2 className="font-display mt-3 text-xl font-bold">
                The complete Q-Safe research blueprint
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
                Loaded from the server after passcode verification — every
                field, module, research question and the roadmap, visible
                only inside this panel.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBlueprint((v) => !v)}
              aria-expanded={showBlueprint}
              className="btn-gold rounded-xl px-5 py-2.5 text-sm"
            >
              {showBlueprint ? "Hide the blueprint" : "Open the blueprint"}
            </button>
          </div>
        </div>
        {showBlueprint ? <QSafeDetail data={data} /> : null}
      </section>
    </>
  );
}

export function ResearcherPanel({
  products,
  onExit,
  onAdmin,
}: {
  products: Product[];
  onExit: () => void;
  onAdmin: () => void;
}) {
  /* Founder gate — the same session unlock as the Admin Panel and the
     Bots Workspace. While locked, no research query runs at all. */
  const [unlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("unierax-admin-unlocked") === "1";
    } catch {
      return false;
    }
  });
  /* Server-verified passcode for the research DATA itself: the field
     list and the roster are released by the server only when this
     passcode matches the stored founder hash (listResearchFields /
     listCollaborators check it server-side, like getQSafeBlueprint).
     Until it verifies, both queries stay disabled — nothing is even
     fetched. The verified passcode is also handed to PrivateResearch
     so the blueprint unlocks with the same single entry. */
  const queryClient = useQueryClient();
  const [panelPasscode, setPanelPasscode] = useState("");
  const [pcInput, setPcInput] = useState("");
  const [pcError, setPcError] = useState("");
  const verify = useMutation({
    mutationFn: async (pc: string) =>
      await api.listResearchFields({ passcode: pc }),
    onSuccess: (res, pc) => {
      if (res.ok) {
        queryClient.setQueryData(["research-fields", pc], res);
        setPanelPasscode(pc);
        setPcInput("");
        setPcError("");
      } else {
        setPcError(res.message || "That passcode doesn't match — the research stays locked.");
      }
    },
    onError: (e) =>
      setPcError(e instanceof Error ? e.message : "Verification failed. Try again."),
  });

  function onVerify(ev: FormEvent) {
    ev.preventDefault();
    if (!pcInput.trim())
      return setPcError("Enter the founder passcode to load the research data.");
    setPcError("");
    verify.mutate(pcInput.trim());
  }

  const fieldsQuery = useQuery({
    queryKey: ["research-fields", panelPasscode],
    queryFn: () => api.listResearchFields({ passcode: panelPasscode }),
    enabled: unlocked && panelPasscode !== "",
  });
  const collabQuery = useQuery({
    queryKey: ["research-collaborators", panelPasscode],
    queryFn: () => api.listCollaborators({ passcode: panelPasscode }),
    enabled: unlocked && panelPasscode !== "",
  });
  const collaborators = collabQuery.data?.collaborators ?? [];
  const [family, setFamily] = useState("All");
  const fields = fieldsQuery.data?.fields ?? [];
  const families = ["All", ...Array.from(new Set(fields.map((f) => f.family).filter(Boolean)))];
  const shown = family === "All" ? fields : fields.filter((f) => f.family === family);
  const activeCount = fields.filter((f) => f.status === "active").length;

  if (!unlocked) {
    return (
      <main className="mx-auto max-w-3xl px-4 pt-14 pb-16">
        <div className="vault-panel p-7 text-center sm:p-10">
          <div className="flex justify-center">
            <div className="orbit-badge" aria-hidden>
              <span className="orbit-core">Q</span>
            </div>
          </div>
          <p className="vault-chip mt-6">Founder Only · Private</p>
          <h1 className="font-display text-3d mt-4 text-2xl font-bold sm:text-3xl">
            The Research Panel is private
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
            Q-Safe's research — its fields, researchers, submissions and
            blueprint — is {FOUNDER.name}'s private work. It lives behind
            the founder passcode and is never shown on the public website.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onAdmin}
              className="btn-sig rounded-xl px-6 py-3 text-sm"
            >
              Founder sign-in — Admin Panel
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-ghost rounded-xl px-6 py-3 text-sm font-bold"
            >
              ← UniEraX website
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div>
      {/* Panel header */}
      <header className="sticky top-0 z-40 border-b border-[rgba(255,195,0,0.14)] bg-[rgba(10,10,10,0.85)] pt-safe backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <span className="glass-gold font-display flex h-9 w-9 items-center justify-center rounded-xl text-base font-bold text-[#ffc300]">
            Q
          </span>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold">
              Q-SAFE <span className="text-[#ffc300]">Researcher Panel</span>
            </p>
            <p className="text-[11px] font-semibold text-[var(--dim)]">
              A UniEraX Research initiative · Concept &amp; research planning
            </p>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="btn-ghost ml-auto rounded-xl px-4 py-2 text-sm font-bold"
          >
            ← UniEraX website
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
        <Tilt max={3} scale={1.004} className="rounded-[28px]">
          <div className="glass-gold relative overflow-hidden rounded-[28px]">
            <img
              src={qSafeImg}
              alt="Abstract quantum shield visual for Q-SAFE Research"
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,10,10,0.94)] via-[rgba(10,10,10,0.55)] to-[rgba(10,10,10,0.2)]" />
            <div className="hero-3d-stage relative px-5 py-12 sm:px-10">
              <p className="text-xs font-bold tracking-[0.26em] text-[#ffc300] uppercase">
                For Researchers
              </p>
              <h1 className="t-page-title hero-3d-text text-3d mt-3 max-w-2xl">
                Securing the <span className="text-3d-gold">post-quantum</span> future
              </h1>
              <p className="hero-3d-sub mt-4 max-w-xl text-[15px] leading-relaxed text-[#e8e2d2]">
                Your working view of Q-SAFE: every research field, every
                proposed module, the research questions and the readiness
                model — plus the door in. Status stays honest: proposed means
                proposed.
              </p>
            </div>
          </div>
        </Tilt>

        {panelPasscode === "" ? (
          /* Server-locked: until the founder passcode verifies on the
             server, the panel shows NO research data — no field names,
             no roster, no counts. This form is the only way in, and the
             server itself decides (listResearchFields checks the stored
             hash; a wrong passcode returns an empty list). */
          <section aria-label="Unlock the research data" className="mt-12">
            <div className="vault-panel p-6 sm:p-7">
              <p className="vault-chip">Server-Locked · Founder Passcode</p>
              <h2 className="font-display mt-3 text-xl font-bold">
                Research fields, roster &amp; submissions
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
                Q-Safe's research data lives on the server and is released
                only when your founder passcode verifies there — the same
                check as the blueprint. Enter it once to load the twenty
                fields, the researcher roster and the submission form
                into this panel. Nothing is fetched before that, and
                nothing research-related ever appears on the public
                website.
              </p>
              <form onSubmit={onVerify} className="mt-5 flex max-w-md flex-wrap gap-2.5" noValidate>
                <div className="min-w-52 flex-1">
                  <label htmlFor="rp-passcode" className="sr-only">Founder passcode</label>
                  <input
                    id="rp-passcode"
                    type="password"
                    autoComplete="current-password"
                    className="field w-full"
                    placeholder="Founder passcode"
                    value={pcInput}
                    onChange={(e) => setPcInput(e.target.value)}
                    {...FIELDS.listResearchFields.passcode}
                  />
                </div>
                <button
                  type="submit"
                  disabled={verify.isPending}
                  className="btn-gold rounded-xl px-5 py-2.5 text-sm"
                >
                  {verify.isPending ? "Verifying…" : "Unlock research data"}
                </button>
              </form>
              {pcError ? (
                <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{pcError}</p>
              ) : null}
            </div>
          </section>
        ) : (
        <>
        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { big: `${fields.length || 20}`, small: "Research fields" },
            { big: "13", small: "Proposed modules" },
            { big: "3", small: "NIST PQC standards (FIPS 203–205)" },
            { big: `${activeCount}`, small: "Fields in active research" },
          ].map((s) => (
            <Tilt key={s.small} max={9} className="h-full rounded-2xl">
              <div className="glass h-full rounded-2xl px-4 py-4">
                <p className="font-display text-xl font-bold text-[#ffc300]">{s.big}</p>
                <p className="mt-1 text-xs font-medium text-[var(--dim)]">{s.small}</p>
              </div>
            </Tilt>
          ))}
        </div>

        {/* Fields */}
        <section aria-label="Research fields" className="mt-12">
          <h2 className="t-section text-3d">Research fields</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Twenty fields, managed from the admin panel and shown here live.
            Every field starts as Proposed until real research begins in it.
          </p>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter fields by family">
            {families.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFamily(f)}
                aria-pressed={family === f}
                className={`rounded-full px-4 py-2 text-xs font-bold ${family === f ? "btn-gold" : "btn-ghost text-[var(--dim)]"}`}
              >
                {f}
              </button>
            ))}
          </div>
          {fieldsQuery.isPending ? (
            <p className="mt-5 text-sm text-[var(--dim)]">Loading research fields…</p>
          ) : shown.length === 0 ? (
            <div className="glass mt-5 rounded-3xl p-8 text-center">
              <p className="font-display text-sm font-bold">Fields are being prepared</p>
              <p className="mt-2 text-sm text-[var(--dim)]">
                The twenty Q-SAFE fields will appear here as soon as they are published.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((f, i) => {
                const meta = FIELD_STATUS[f.status] ?? FIELD_STATUS.proposed;
                return (
                  <Tilt key={f.id} max={8} className="h-full rounded-2xl">
                    <article className="glass h-full rounded-2xl p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-xs font-bold text-[#ffc300]">
                          FIELD {String(i + 1).padStart(2, "0")}
                        </p>
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${meta?.classes ?? ""}`}>
                          {meta?.label ?? f.status}
                        </span>
                      </div>
                      <h3 className="font-display mt-2 text-sm font-bold">{f.name}</h3>
                      <p className="mt-1 text-xs font-bold tracking-wide text-[var(--dim)] uppercase">
                        {f.family}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--dim)]">
                        {f.description}
                      </p>
                    </article>
                  </Tilt>
                );
              })}
            </div>
          )}
        </section>

        {/* Modules, questions, readiness + the complete blueprint —
            all server-locked behind the founder passcode (PrivateResearch
            fetches them from getQSafeBlueprint; nothing is bundled). The
            panel's verified passcode is passed in, so the one entry
            above unlocks this too — the server verifies it again. */}
        <PrivateResearch knownPasscode={panelPasscode} />
        </>
        )}

        {/* Researcher workspace — honest empty states until real studies exist */}
        <section aria-label="Your researcher workspace" className="mt-12">
          <h2 className="t-section text-3d">Your workspace</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            When Q-SAFE studies begin, this is where a researcher's own work
            will live. Today there are no researcher accounts and no studies
            — so instead of invented rows, here is exactly what will appear,
            and when.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "My studies",
                body: "Studies you are assigned to or have proposed, with their protocol versions and current methodology step. Empty today: no study has been opened yet — every field above is still Proposed.",
              },
              {
                title: "My tasks",
                body: "Experiment runs, review duties and documentation tasks from the study workflow. Empty today: tasks are created by a study, and no study exists yet.",
              },
              {
                title: "My submissions",
                body: "Evidence packages, datasets and paper drafts you have submitted for review, with their review state. Empty today: nothing has been submitted, and nothing will be listed that was not.",
              },
            ].map((w) => (
              <article key={w.title} className="glass rounded-3xl p-6">
                <h3 className="font-display text-base font-bold">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{w.body}</p>
                <p className="mt-4 inline-flex rounded-full border border-[rgba(168,159,141,0.55)] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-[#c9c0ab] uppercase">
                  Empty — honestly
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Roster + submission form render ONLY after the server has
            verified the founder passcode above: the roster is research
            data (researcher names), and the submission form's field
            list comes from the gated field fetch. */}
        {panelPasscode !== "" ? (
        <>
        {/* Researchers & applicants — the panel is ready to hold them:
            the roster is live from the founder's Research Panel records,
            and applying runs through the research waitlist below. */}
        <section aria-label="Researchers and applicants" className="mt-12">
          <h2 className="t-section text-3d">Researchers &amp; applicants</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            This panel is where Q-SAFE's people will live: every researcher
            and applicant the founder confirms appears on this roster with
            their role, research focus and status — invited, active or
            alumni. Nobody is listed who has not genuinely joined.
          </p>
          {collabQuery.isPending ? (
            <p className="mt-5 text-sm text-[var(--dim)]">Loading the roster…</p>
          ) : collaborators.length === 0 ? (
            <div className="lit-panel mt-5 rounded-3xl p-7">
              <p className="font-display text-sm font-bold">The roster opens with the first confirmed researcher</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
                No researcher or applicant has been confirmed yet, so the
                roster is honestly empty — the founder reviews applications
                from the research waitlist and adds real people from
                Admin → Research Panel as they join.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { step: "01", title: "Apply below", body: "Join the research waitlist and name the field you want to work in — that note is your application." },
                  { step: "02", title: "Founder review", body: "Applications are reviewed in the admin Research Panel, where each person's role, focus and record are kept." },
                  { step: "03", title: "On the roster", body: "Confirmed researchers appear here as Invited, then Active when their first study begins." },
                ].map((s) => (
                  <div key={s.step} className="rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[rgba(8,10,15,0.5)] p-4">
                    <p className="font-display text-xs font-bold text-[#00d9ff]">{s.step}</p>
                    <h3 className="font-display mt-1.5 text-sm font-bold">{s.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--dim)]">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {collaborators.map((c) => (
                <article key={c.id} className="glass rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(124,58,237,0.55)] bg-[rgba(124,58,237,0.12)] text-sm font-bold text-[#c4b0f5]">
                      {c.name.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        c.status === "active"
                          ? "border-[rgba(16,185,129,0.5)] bg-[rgba(16,185,129,0.08)] text-[#34d399]"
                          : c.status === "invited"
                            ? "border-[rgba(255,195,0,0.45)] bg-[rgba(255,195,0,0.08)] text-[#ffc300]"
                            : "border-[rgba(255,255,255,0.3)] bg-[rgba(255,255,255,0.06)] text-[#f5f0e6]"
                      }`}
                    >
                      {c.status === "active" ? "Active researcher" : c.status === "invited" ? "Invited" : "Alumni"}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-sm font-bold">{c.name}</h3>
                  {c.role ? <p className="mt-0.5 text-[13px] font-semibold text-[#ffc300]">{c.role}</p> : null}
                  {c.focus ? <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--dim)]">{c.focus}</p> : null}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Research data upload — real submissions to the founder's panel */}
        <section aria-label="Submit research data" className="mt-12">
          <h2 className="t-section text-3d">Submit research data</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Already working on something that belongs in one of the twenty
            fields — benchmark timings, a crypto inventory, a migration
            case study, a dataset? Send it here. Your submission, with its
            file, lands directly in the founder's Research Panel, where it
            is reviewed before anything is used or published.
          </p>
          <div className="mt-5 max-w-3xl">
            <SubmissionForm fieldNames={fields.map((f) => f.name)} />
          </div>
        </section>
        </>
        ) : null}

        {/* Join */}
        <section aria-label="Join the research" className="mt-12 grid items-start gap-6 lg:grid-cols-2">
          <div>
            <h2 className="t-section text-3d">Join the research</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--dim)]">
              Researchers, reviewers and the quantum-curious: join the Q-SAFE
              waitlist and you will hear when the laboratory, the first
              experiments and the open-source prototype go live. Defensive
              research only — published openly, limits included.
            </p>
            <p className="mt-4 text-sm text-[var(--dim)]">
              Led by {FOUNDER.name} · {FOUNDER.location}
            </p>
          </div>
          <WaitlistForm
            products={products}
            defaultInterest="q-safe-research"
            heading="Research waitlist — Q-Safe Research"
          />
        </section>
      </main>

      {/* No footer of its own: App renders the one shared site footer
          below every view, this panel included. Q-SAFE is a proposed
          initiative — concept & research planning, not affiliated with
          the Open Quantum Safe project. */}
    </div>
  );
}
