import React from "react";

export function GuidedStepChrome({
  step,
  totalSteps,
  stepTitle,
  plainSummary,
  mathNote,
  stepsMeta,
  onSelectStep,
  fullMode,
  onToggleFullMode,
  actions,
}) {
  return (
    <div className="glass rounded-[28px] p-6 sm:p-9 space-y-6 min-w-0">
      {/* Top step navigation + utility controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.12)] px-3.5 py-1.5 font-mono text-xs font-bold tracking-wide text-[#8eeeff]">
            Step {step} of {totalSteps}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {stepsMeta.map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => onSelectStep(s.num)}
                className={`rounded-xl px-4 py-2 text-xs font-bold tracking-wide transition ${
                  !fullMode && s.num === step
                    ? "bg-[#00d9ff] text-[#03151b] shadow-[0_0_20px_rgba(0,217,255,0.28)]"
                    : "border border-white/12 bg-[#0d121b] text-[#cbd5e1] hover:border-[rgba(0,217,255,0.45)] hover:text-white"
                }`}
              >
                {s.num}. {s.short}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={onToggleFullMode}
            className="rounded-xl border border-[rgba(212,175,55,0.35)] bg-[rgba(212,175,55,0.08)] px-3.5 py-2 text-xs font-bold text-[#f5d77a] transition hover:border-[#e5c453] hover:bg-[rgba(212,175,55,0.16)]"
          >
            {fullMode ? "Guided Steps" : "Full Workbench"}
          </button>
        </div>
      </div>

      {/* Plain-language guidance with generous vertical breathing room */}
      {!fullMode ? (
        <div className="space-y-4 border-t border-white/10 pt-6">
          <h4 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {stepTitle}
          </h4>
          <p className="max-w-3xl text-[16px] leading-[1.85] tracking-[0.005em] text-[#dce5f2]">
            {plainSummary}
          </p>
          {mathNote ? (
            <details className="rounded-2xl border border-white/12 bg-[#0c1119] px-5 py-4 text-sm text-[#cbd5e1]">
              <summary className="cursor-pointer font-mono text-xs font-bold tracking-wide text-[#00d9ff] select-none">
                Show mathematical details (optional)
              </summary>
              <p className="mt-3 font-mono text-[13px] leading-[1.85] text-[#e2e8f0]">
                {mathNote}
              </p>
            </details>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function GuidedStepFooter({
  step,
  totalSteps,
  nextLabel,
  nextLabLabel,
  onPrev,
  onNext,
  onNextLab,
}) {
  return (
    <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-5">
      <button
        type="button"
        disabled={step <= 1}
        onClick={onPrev}
        className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-40"
      >
        ← Previous Step
      </button>

      <div className="flex flex-wrap items-center gap-3.5">
        <span className="font-mono text-xs text-[#94a3b8]">
          Step {step} of {totalSteps}
        </span>
        {step < totalSteps ? (
          <button
            type="button"
            onClick={onNext}
            className="btn-gold rounded-xl px-6 py-2.5 text-sm"
          >
            Next: {nextLabel ?? `Step ${step + 1}`} →
          </button>
        ) : onNextLab ? (
          <button
            type="button"
            onClick={onNextLab}
            className="btn-gold rounded-xl px-6 py-2.5 text-sm"
          >
            Next: {nextLabLabel ?? "Continue to Next Lab"} →
          </button>
        ) : null}
      </div>
    </div>
  );
}
