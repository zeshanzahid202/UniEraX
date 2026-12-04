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
}) {
  return (
    <div className="glass rounded-2xl p-5 sm:p-7 space-y-5 min-w-0">
      {/* Top progress strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.1)] px-3 py-1 font-mono text-xs font-bold text-[#7ce9ff]">
            Step {step} of {totalSteps}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {stepsMeta.map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => onSelectStep(s.num)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                  !fullMode && s.num === step
                    ? "bg-[#00d9ff] font-bold text-[#03151b]"
                    : "border border-white/12 bg-[#10151e] text-[#cbd5e1] hover:border-[rgba(0,217,255,0.4)] hover:text-white"
                }`}
              >
                {s.num}. {s.short}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleFullMode}
          className="rounded-lg border border-white/15 bg-[#10151e] px-3 py-1.5 font-mono text-xs text-[#e5c453] transition hover:border-[#e5c453]/50"
        >
          {fullMode ? "Switch to Guided Steps" : "Full Workbench View"}
        </button>
      </div>

      {/* Plain-language guidance first */}
      {!fullMode ? (
        <div className="space-y-3 border-t border-white/10 pt-4">
          <h4 className="font-display text-lg font-bold text-white sm:text-xl">
            {stepTitle}
          </h4>
          <p className="body-copy max-w-3xl leading-[1.75]">{plainSummary}</p>
          {mathNote ? (
            <details className="rounded-xl border border-white/10 bg-[#0d121a] px-4 py-3 text-sm text-[#cbd5e1]">
              <summary className="cursor-pointer font-mono text-xs font-bold text-[#00d9ff] select-none">
                Show mathematical details (optional)
              </summary>
              <p className="mt-2 font-mono text-xs leading-relaxed text-[#e2e8f0]">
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
    <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
      <button
        type="button"
        disabled={step <= 1}
        onClick={onPrev}
        className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
      >
        ← Previous Step
      </button>

      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-xs text-[#94a3b8]">
          Step {step} of {totalSteps}
        </span>
        {step < totalSteps ? (
          <button
            type="button"
            onClick={onNext}
            className="btn-gold rounded-xl px-5 py-2.5 text-sm"
          >
            Next: {nextLabel ?? `Step ${step + 1}`} →
          </button>
        ) : onNextLab ? (
          <button
            type="button"
            onClick={onNextLab}
            className="btn-gold rounded-xl px-5 py-2.5 text-sm"
          >
            Next: {nextLabLabel ?? "Continue to Next Lab"} →
          </button>
        ) : null}
      </div>
    </div>
  );
}
