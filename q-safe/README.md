# Q-Safe Public Educational Wing (`q-safe/`)

Merged from `05-QSAFE-Research/` into the UniEraX v24 theme (`Obsidian Black #080A0F`, `Carbon Black #131820`, `Electric Cyan #00D9FF`, `Imperial Gold #D4AF37`).

## Scope & Privacy Split

- **Public Educational Content (`q-safe/`):**
  - `QSafeLabsHub.tsx`: Public header `"Launching January 2027 · In Development"`, proposed educational framework overview cards (explicitly labelled `"Proposed · In Development"`), and the three client-side interactive sandboxes:
    - **Quantum Computing Lab** (`QuantumLabWorkspace.jsx`, pure Three.js `ThreeBlochSphere.tsx`, `CircuitGrid.jsx`, `quantumSimulator.js`)
    - **Post-Quantum Cryptography Lab** (`PqcLabWorkspace.jsx`, `PqcWorkflowDiagram.jsx`, `PqcComparisonTable.jsx`, `pqcAlgorithms.js`)
    - **Defensive AI Security Lab** (`AiSecurityLabWorkspace.jsx`, `PerturbationCurveChart.jsx`, `CalibrationCurveChart.jsx`, `aiDefenseMath.js`)
- **Private Research Data (stays server-side behind founder passcode in `website/server/src/actions.ts`):**
  - `listResearchFields`, `listCollaborators`, `getQSafeBlueprint`, and `submitResearchSubmission` / `adminListResearchSubmissions` remain strictly passcode-gated. Signed-out visitors see zero private research fields, names, or counts.
