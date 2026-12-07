import React, { Suspense, lazy, useRef, useState } from "react";
import { QuantumMath } from "../utils/quantumMath";
import { QuantumSimulator } from "../utils/quantumSimulator";
import { SvgBlochSphereFallback } from "../visualizations/SvgBlochSphereFallback";

const ThreeBlochSphere = lazy(async () => {
  const m = await import("../visualizations/ThreeBlochSphere");
  return { default: m.ThreeBlochSphere };
});
import { CircuitGrid } from "../circuits/CircuitGrid";
import { GatePalette } from "../circuits/GatePalette";
import { CircuitControls } from "../circuits/CircuitControls";
import { ProbabilityHistogram } from "../visualizations/ProbabilityHistogram";
import { QuantumDocModal } from "../documentation/QuantumDocModal";
import { GuidedStepChrome, GuidedStepFooter } from "./GuidedStepChrome";
import { BookOpen, Download, Eye } from "../icons";

const QUANTUM_STEPS = [
  {
    num: 1,
    short: "Bloch Sphere",
    title: "Step 1: Watch How One Qubit Moves",
    plainSummary:
      "A qubit sits on the surface of a 3D sphere rather than switching only between 0 and 1. Tap H, X, Y, Z, or S below to rotate the state pointer and see |0⟩ mix with |1⟩.",
    mathNote:
      "|ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)·sin(θ/2)|1⟩ · Bloch vector: x = sin(θ)cos(φ), y = sin(θ)sin(φ), z = cos(θ).",
  },
  {
    num: 2,
    short: "Circuit Studio",
    title: "Step 2: Build Your Own Circuit",
    plainSummary:
      "Combine up to 3 qubits and stack gates along circuit wires. Pick a preset experiment template or select a gate and click dashed slots to edit the sequence.",
    mathNote:
      "Unitary evolution updates the 2^n statevector via matrix-vector multiplication while preserving Σ|c|² = 1.",
  },
  {
    num: 3,
    short: "Probabilities",
    title: "Step 3: Read the Measurement Odds",
    plainSummary:
      "When a quantum circuit is measured, amplitudes collapse into concrete 0/1 outcomes. Compare exact theoretical percentages against simulated Monte Carlo shots below.",
    mathNote:
      "Probability P(s) = |c_s|² for each computational basis state |s⟩; shot histogram samples N shots from P(s).",
  },
];

function formatPiRadians(rad) {
  const eps = 1e-4;
  if (Math.abs(rad) < eps) return "0";
  if (Math.abs(rad - Math.PI / 2) < eps) return "π/2";
  if (Math.abs(rad - Math.PI) < eps) return "π";
  if (Math.abs(rad - (3 * Math.PI) / 2) < eps) return "3π/2";
  if (Math.abs(rad - Math.PI / 4) < eps) return "π/4";
  if (Math.abs(rad - (3 * Math.PI) / 4) < eps) return "3π/4";
  if (Math.abs(rad - (5 * Math.PI) / 4) < eps) return "5π/4";
  if (Math.abs(rad - (7 * Math.PI) / 4) < eps) return "7π/4";
  return `${rad.toFixed(2)} rad`;
}

export function QuantumLabWorkspace({ onNextLab }) {
  const [step, setStep] = useState(1);
  const [fullMode, setFullMode] = useState(false);

  const [qubitCount, setQubitCount] = useState(1);
  const [circuitSteps, setCircuitSteps] = useState([]);
  const [selectedGate, setSelectedGate] = useState("H");
  const [selectedTemplate, setSelectedTemplate] = useState("template-01-qubit-init");
  const [shots, setShots] = useState(1024);
  const [isSimulating, setIsSimulating] = useState(false);
  const [use3D, setUse3D] = useState(true);
  const [isDocOpen, setIsDocOpen] = useState(false);

  // Authoritative 1-qubit complex state vector [α, β] for unitary gate composition.
  const [blochState, setBlochState] = useState(() => QuantumMath.createZeroState(1));
  const blochRef = useRef(blochState);
  const stepsRef = useRef(circuitSteps);
  const [simResults, setSimResults] = useState(() => QuantumSimulator.runCircuit(1, []));
  const [shotCounts, setShotCounts] = useState(() =>
    QuantumMath.sampleMeasurements(simResults.probabilities, 1024)
  );

  const syncSingleQubitFromVector = (nextVector, nextSteps, shotNum = shots) => {
    const probabilities = QuantumMath.getProbabilities(nextVector);
    const blochCoordinates = QuantumMath.getBlochCoordinates(nextVector);
    const nextResults = {
      qubitCount: 1,
      finalState: nextVector,
      probabilities,
      isNormalized: QuantumMath.isNormalized(nextVector),
      blochCoordinates,
      stepStates: [nextVector],
      log: [
        {
          step: nextSteps.length,
          description: "Composed unitary gate on current qubit state",
          state: nextVector,
        },
      ],
    };
    setSimResults(nextResults);
    setShotCounts(QuantumMath.sampleMeasurements(probabilities, shotNum));
  };

  const executeSimulation = (count = qubitCount, steps = circuitSteps, shotNum = shots) => {
    setIsSimulating(true);
    setTimeout(() => {
      const results = QuantumSimulator.runCircuit(count, steps);
      const measured = QuantumMath.sampleMeasurements(results.probabilities, shotNum);
      setSimResults(results);
      setShotCounts(measured);
      if (count === 1 && Array.isArray(results.finalState) && results.finalState.length === 2) {
        blochRef.current = results.finalState;
        stepsRef.current = steps;
        setBlochState(results.finalState);
      }
      setIsSimulating(false);
    }, 150);
  };

  const handleSelectTemplate = (templateId) => {
    setSelectedTemplate(templateId);
    const tmpl = QuantumSimulator.TEMPLATES.find((t) => t.id === templateId);
    if (tmpl) {
      setQubitCount(tmpl.qubitCount);
      setCircuitSteps(tmpl.steps);
      executeSimulation(tmpl.qubitCount, tmpl.steps, shots);
    }
  };

  const handleAddGate = (stepIdx, qubitIdx, gate) => {
    const newSteps = [...circuitSteps];
    while (newSteps.length <= stepIdx) {
      newSteps.push([]);
    }
    const currentStep = [...newSteps[stepIdx]];
    const existingIdx = currentStep.findIndex((g) => g.target === qubitIdx || g.control === qubitIdx);

    const newGateOp =
      gate === "CNOT"
        ? { gate: "CNOT", control: qubitIdx, target: (qubitIdx + 1) % qubitCount }
        : { gate, target: qubitIdx, theta: Math.PI / 2 };

    if (existingIdx >= 0) {
      currentStep[existingIdx] = newGateOp;
    } else {
      currentStep.push(newGateOp);
    }

    newSteps[stepIdx] = currentStep;
    setCircuitSteps(newSteps);
    executeSimulation(qubitCount, newSteps, shots);
  };

  const handleRemoveGate = (stepIdx, qubitIdx) => {
    const newSteps = [...circuitSteps];
    if (!newSteps[stepIdx]) return;
    newSteps[stepIdx] = newSteps[stepIdx].filter(
      (g) => g.target !== qubitIdx && g.control !== qubitIdx
    );
    setCircuitSteps(newSteps);
    executeSimulation(qubitCount, newSteps, shots);
  };

  const handleAddStep = () => {
    setCircuitSteps([...circuitSteps, []]);
  };

  const handleResetCircuit = () => {
    const zeroState = QuantumMath.createZeroState(1);
    blochRef.current = zeroState;
    stepsRef.current = [];
    setBlochState(zeroState);
    setCircuitSteps([]);
    setSelectedTemplate("template-01-qubit-init");
    executeSimulation(qubitCount, [], shots);
  };

  const handleResetBloch = () => {
    const zeroState = QuantumMath.createZeroState(1);
    blochRef.current = zeroState;
    stepsRef.current = [];
    setQubitCount(1);
    setCircuitSteps([]);
    setSelectedTemplate("template-01-qubit-init");
    setBlochState(zeroState);
    syncSingleQubitFromVector(zeroState, [], shots);
  };

  const handleApplyBlochGate = (gate) => {
    const isSingle = qubitCount === 1;
    const baseVector = isSingle ? blochRef.current : QuantumMath.createZeroState(1);
    const baseSteps = isSingle ? stepsRef.current : [];
    const nextVector = QuantumMath.applySingleQubitGate(baseVector, gate);
    const nextSteps = [...baseSteps, [{ gate, target: 0 }]];
    blochRef.current = nextVector;
    stepsRef.current = nextSteps;
    if (!isSingle) setQubitCount(1);
    setSelectedTemplate("");
    setCircuitSteps(nextSteps);
    setBlochState(nextVector);
    syncSingleQubitFromVector(nextVector, nextSteps, shots);
  };

  const handleExportJson = () => {
    const payload = {
      experiment: "Q-SAFE Quantum Simulation Run",
      timestamp: new Date().toISOString(),
      qubitCount,
      circuitSteps,
      probabilities: simResults.probabilities,
      shotCounts,
      isNormalized: simResults.isNormalized,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qsafe-quantum-experiment-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentBloch =
    qubitCount === 1
      ? QuantumMath.getBlochCoordinates(blochState)
      : simResults.blochCoordinates || QuantumMath.getBlochCoordinates(blochState);
  const currentStateLabel = QuantumMath.getBlochStateLabel(currentBloch);

  const activeMeta = QUANTUM_STEPS[step - 1] ?? QUANTUM_STEPS[0];

  const utilityActions = (
    <>
      <button
        type="button"
        onClick={() => setUse3D(!use3D)}
        className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0d121b] px-3 py-2 text-xs font-bold text-[#cbd5e1] transition hover:border-white/25 hover:text-white"
      >
        <Eye className="h-3.5 w-3.5" />
        {use3D ? "2D Bloch View" : "3D Bloch Sphere"}
      </button>

      <button
        type="button"
        onClick={() => setIsDocOpen(true)}
        className="flex items-center gap-1.5 rounded-xl border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-3 py-2 text-xs font-bold text-[#8eeeff] transition hover:bg-[#00D9FF]/20"
      >
        <BookOpen className="h-3.5 w-3.5" />
        Reference Guide
      </button>

      <button
        type="button"
        onClick={handleExportJson}
        className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0d121b] px-3 py-2 text-xs font-bold text-white transition hover:border-white/25 hover:bg-white/10"
      >
        <Download className="h-3.5 w-3.5" />
        Export Run
      </button>
    </>
  );

  return (
    <div className="space-y-7 min-w-0 max-w-full overflow-x-hidden">
      {/* Step Indicator + Utility Actions */}
      <GuidedStepChrome
        step={step}
        totalSteps={3}
        stepTitle={activeMeta.title}
        plainSummary={activeMeta.plainSummary}
        mathNote={activeMeta.mathNote}
        stepsMeta={QUANTUM_STEPS}
        onSelectStep={(n) => {
          setFullMode(false);
          setStep(n);
        }}
        fullMode={fullMode}
        onToggleFullMode={() => setFullMode((m) => !m)}
        actions={utilityActions}
      />

      {/* Step 1: Bloch Sphere Visual + Step 3 Histogram */}
      {(fullMode || step === 1 || step === 3) && (
        <div
          className={`grid gap-6 items-start min-w-0 ${
            fullMode ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1"
          }`}
        >
          {(fullMode || step === 1) && (
            <div className={`${fullMode ? "lg:col-span-5" : ""} space-y-5 min-w-0`}>
              <div className="rounded-2xl bg-[#131820] border border-[#00D9FF]/30 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h4 className="font-display font-semibold text-sm text-white">
                      Interactive Bloch Sphere (Qubit 0)
                    </h4>
                    <p className="text-xs font-mono text-[#00D9FF] mt-0.5">
                      θ = {((currentBloch.theta * 180) / Math.PI).toFixed(1)}° ({formatPiRadians(currentBloch.theta)}), φ ={" "}
                      {((currentBloch.phi * 180) / Math.PI).toFixed(1)}° ({formatPiRadians(currentBloch.phi)})
                    </p>
                  </div>
                  <span
                    data-testid="bloch-state-label"
                    className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#00D9FF]/10 text-[#7ce9ff] border border-[#00D9FF]/25"
                  >
                    {currentStateLabel}
                  </span>
                </div>

                {use3D ? (
                  <Suspense fallback={<SvgBlochSphereFallback x={currentBloch.x} y={currentBloch.y} z={currentBloch.z} />}>
                    <ThreeBlochSphere x={currentBloch.x} y={currentBloch.y} z={currentBloch.z} />
                  </Suspense>
                ) : (
                  <SvgBlochSphereFallback x={currentBloch.x} y={currentBloch.y} z={currentBloch.z} />
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#cbd5e1] block">
                      Quick Single-Qubit Gates (tap to compose on current state):
                    </span>
                    <button
                      type="button"
                      onClick={handleResetBloch}
                      className="shrink-0 rounded-lg border border-white/15 bg-[#0b0f16] px-2.5 py-1 font-mono text-xs font-bold text-[#e2e8f0] hover:border-[#D4AF37]/60 hover:text-[#f5d77a] transition-colors"
                    >
                      Reset |0⟩
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-2 font-mono text-xs">
                    {["H", "X", "Y", "Z", "S"].map((gate) => (
                      <button
                        key={gate}
                        type="button"
                        onClick={() => handleApplyBlochGate(gate)}
                        className="p-2 rounded-xl bg-[#0b0f16] hover:bg-[#00D9FF]/20 text-[#00D9FF] border border-white/12 hover:border-[#00D9FF]/45 text-center font-bold transition-colors"
                      >
                        {gate}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#0b0f16] font-mono text-xs text-center border border-white/10">
                  <div>
                    <span className="text-xs text-[#94A3B8] block">X Axis</span>
                    <span className="text-[#00D9FF] font-bold">{currentBloch.x.toFixed(3)}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#94A3B8] block">Y Axis</span>
                    <span className="text-[#00D9FF] font-bold">{currentBloch.y.toFixed(3)}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#94A3B8] block">Z Axis</span>
                    <span className="text-[#00D9FF] font-bold">{currentBloch.z.toFixed(3)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {(fullMode || step === 3) && (
            <div className={`${fullMode ? "lg:col-span-7" : ""} space-y-5 min-w-0`}>
              <div className="rounded-2xl bg-[#131820] border border-white/12 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <h4 className="font-display font-semibold text-sm text-white">
                    Measurement Distribution &amp; State Amplitudes
                  </h4>
                  <span className="text-xs font-mono text-[#00D9FF]">
                    {simResults.isNormalized ? "NORMALIZED (Σ|c|² = 1.0)" : "UNNORMALIZED"}
                  </span>
                </div>

                <ProbabilityHistogram
                  probabilities={simResults.probabilities}
                  statevector={simResults.finalState}
                  shotCounts={shotCounts}
                  totalShots={shots}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Circuit Studio */}
      {(fullMode || step === 2) && (
        <div className="space-y-5 min-w-0 max-w-full">
          <CircuitControls
            qubitCount={qubitCount}
            onChangeQubits={(num) => {
              setQubitCount(num);
              executeSimulation(num, circuitSteps, shots);
            }}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={handleSelectTemplate}
            shots={shots}
            onChangeShots={(s) => {
              setShots(s);
              executeSimulation(qubitCount, circuitSteps, s);
            }}
            onRunSimulation={() => executeSimulation(qubitCount, circuitSteps, shots)}
            onResetCircuit={handleResetCircuit}
            isSimulating={isSimulating}
          />

          <GatePalette selectedGate={selectedGate} onSelectGate={setSelectedGate} />

          <CircuitGrid
            qubitCount={qubitCount}
            steps={circuitSteps}
            selectedGate={selectedGate}
            onAddGate={handleAddGate}
            onRemoveGate={handleRemoveGate}
            onAddStep={handleAddStep}
          />
        </div>
      )}

      {/* Guided Step Next/Prev Footer */}
      {!fullMode && (
        <GuidedStepFooter
          step={step}
          totalSteps={3}
          nextLabel={step === 1 ? "Step 2 — Circuit Studio" : "Step 3 — Measurement Probabilities"}
          nextLabLabel="Post-Quantum Cryptography Lab"
          onPrev={() => setStep((s) => Math.max(1, s - 1))}
          onNext={() => setStep((s) => Math.min(3, s + 1))}
          onNextLab={onNextLab}
        />
      )}

      <QuantumDocModal isOpen={isDocOpen} onClose={() => setIsDocOpen(false)} />
    </div>
  );
}
