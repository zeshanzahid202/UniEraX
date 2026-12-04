/**
 * Q-SAFE Quantum Circuit Simulator Engine
 * High-precision simulation of multi-qubit quantum circuits, step-by-step state tracking,
 * and built-in certified scientific templates.
 */

import { Complex } from './complex';
import { QuantumMath } from './quantumMath';

export const QuantumSimulator = {
  /**
   * Supported elementary quantum gates
   */
  GATES: ['H', 'X', 'Y', 'Z', 'S', 'T', 'Rx', 'Ry', 'Rz', 'CNOT', 'M'],

  /**
   * Pre-built educational and research templates (Phase 05 Section 14)
   */
  TEMPLATES: [
    {
      id: 'template-01-qubit-init',
      name: 'Single Qubit Initialization',
      qubitCount: 1,
      description: 'Prepares the quantum register in the canonical zero ground state |0⟩ with 100% computational basis probability.',
      steps: [],
      explanation: 'Ground state preparation is the prerequisite for all quantum algorithms. In Dirac notation: |ψ⟩ = 1.00|0⟩ + 0.00|1⟩.',
    },
    {
      id: 'template-02-hadamard-superposition',
      name: 'Hadamard Superposition',
      qubitCount: 1,
      description: 'Applies a Hadamard gate H to |0⟩, creating an equal-weight coherent superposition state |+⟩ = (|0⟩ + |1⟩)/√2.',
      steps: [
        [{ gate: 'H', target: 0 }],
      ],
      explanation: 'The Hadamard gate maps the Z-basis computational state |0⟩ to the X-basis eigenvector |+⟩. Both |0⟩ and |1⟩ have exactly 50% probability upon measurement.',
    },
    {
      id: 'template-03-pauli-transformations',
      name: 'Pauli Gate Transformations',
      qubitCount: 1,
      description: 'Successive application of Pauli-X (quantum NOT) followed by Pauli-Z (phase flip) demonstrating non-trivial basis shifts.',
      steps: [
        [{ gate: 'X', target: 0 }],
        [{ gate: 'Z', target: 0 }],
      ],
      explanation: 'Pauli-X flips |0⟩ to |1⟩. Pauli-Z then adds a π phase shift, producing -|1⟩. Note that global phases do not alter measurement probabilities (| -1 |² = 1).',
    },
    {
      id: 'template-04-bloch-rotations',
      name: 'Bloch Sphere Rotations',
      qubitCount: 1,
      description: 'Continuous unitary rotations Rx(π/2) and Ry(π/4) traversing equatorial latitude trajectories on the Bloch sphere.',
      steps: [
        [{ gate: 'Rx', target: 0, theta: Math.PI / 2 }],
        [{ gate: 'Ry', target: 0, theta: Math.PI / 4 }],
      ],
      explanation: 'Arbitrary single-qubit unitaries can be decomposed into Euler rotations U = Rz(α)Ry(β)Rz(γ). Here we observe smooth vector migration along orthogonal rotation axes.',
    },
    {
      id: 'template-05-quantum-measurement',
      name: 'Quantum Measurement',
      qubitCount: 1,
      description: 'Preparation of superposition followed by irreversible projective von Neumann measurement in the computational Z basis.',
      steps: [
        [{ gate: 'H', target: 0 }],
        [{ gate: 'M', target: 0 }],
      ],
      explanation: 'According to the Born rule, projective measurement collapses the coherent statevector into either |0⟩ or |1⟩ with probability |α|² or |β|².',
    },
    {
      id: 'template-06-bell-state-preparation',
      name: 'Bell State Preparation (|Φ⁺⟩)',
      qubitCount: 2,
      description: 'Creation of maximally entangled two-qubit Einstein-Podolsky-Rosen (EPR) pair (|00⟩ + |11⟩)/√2 via H and CNOT gates.',
      steps: [
        [{ gate: 'H', target: 0 }],
        [{ gate: 'CNOT', control: 0, target: 1 }],
      ],
      explanation: 'The Hadamard on q0 creates (|0⟩ + |1⟩) ⊗ |0⟩ = (|00⟩ + |10⟩)/√2. The subsequent CNOT conditionally flips q1 when q0=1, producing (|00⟩ + |11⟩)/√2. Measuring either qubit instantly determines the other.',
    },
    {
      id: 'template-07-two-qubit-entanglement',
      name: 'Entanglement & Phase Flip (|Φ⁻⟩)',
      qubitCount: 2,
      description: 'Generates the anti-phase Bell state (|00⟩ - |11⟩)/√2 by applying Pauli-Z to the entangled pair.',
      steps: [
        [{ gate: 'H', target: 0 }],
        [{ gate: 'CNOT', control: 0, target: 1 }],
        [{ gate: 'Z', target: 0 }],
      ],
      explanation: 'Applying Z to qubit 0 transforms (|00⟩ + |11⟩)/√2 into (|00⟩ - |11⟩)/√2. The correlation remains 100% deterministic, but with relative phase π.',
    },
    {
      id: 'template-08-circuit-execution',
      name: 'Quantum Full Adder Half-Cycle',
      qubitCount: 3,
      description: '3-qubit reversible logic demonstration combining superpositions, CNOT parity checks, and phase rotations.',
      steps: [
        [{ gate: 'H', target: 0 }, { gate: 'H', target: 1 }],
        [{ gate: 'CNOT', control: 0, target: 2 }],
        [{ gate: 'CNOT', control: 1, target: 2 }],
      ],
      explanation: 'Computes modulo-2 parity addition across qubits 0 and 1 onto ancilla qubit 2, forming the quantum foundation of Shor and Grover arithmetic circuits.',
    },
  ],

  /**
   * Simulates a full quantum circuit from initial state |0...0>
   * @param {number} qubitCount (1 to 3)
   * @param {Array<Array<Object>>} steps - Sequential list of steps containing gate operations
   */
  runCircuit: (qubitCount = 1, steps = []) => {
    let currentState = QuantumMath.createZeroState(qubitCount);
    const stepStates = [currentState];
    const log = [];

    log.push({
      step: 0,
      description: `Initialized |${'0'.repeat(qubitCount)}⟩ ground state`,
      state: currentState,
    });

    for (let s = 0; s < steps.length; s++) {
      const stepGates = steps[s] || [];
      if (stepGates.length === 0) continue;

      for (let g = 0; g < stepGates.length; g++) {
        const op = stepGates[g];
        if (!op) continue;

        let operatorMatrix;

        if (op.gate === 'CNOT') {
          const control = op.control !== undefined ? op.control : 0;
          const target = op.target !== undefined ? op.target : 1;
          operatorMatrix = QuantumMath.createCnotOperator(control, target, qubitCount);
        } else if (op.gate === 'M') {
          // Measurement marker in circuit (does not alter unitary evolution until readout)
          continue;
        } else {
          // 1-qubit gate
          let baseMatrix;
          switch (op.gate) {
            case 'H':
              baseMatrix = QuantumMath.Hadamard();
              break;
            case 'X':
              baseMatrix = QuantumMath.PauliX();
              break;
            case 'Y':
              baseMatrix = QuantumMath.PauliY();
              break;
            case 'Z':
              baseMatrix = QuantumMath.PauliZ();
              break;
            case 'S':
              baseMatrix = QuantumMath.PhaseS();
              break;
            case 'T':
              baseMatrix = QuantumMath.PhaseT();
              break;
            case 'Rx':
              baseMatrix = QuantumMath.RotationX(op.theta || Math.PI / 2);
              break;
            case 'Ry':
              baseMatrix = QuantumMath.RotationY(op.theta || Math.PI / 2);
              break;
            case 'Rz':
              baseMatrix = QuantumMath.RotationZ(op.theta || Math.PI / 2);
              break;
            default:
              baseMatrix = QuantumMath.Identity();
          }

          const targetQubit = op.target !== undefined ? op.target : 0;
          operatorMatrix = QuantumMath.createSingleQubitOperator(baseMatrix, targetQubit, qubitCount);
        }

        currentState = QuantumMath.matrixVectorMul(operatorMatrix, currentState);
      }

      stepStates.push(currentState);
      log.push({
        step: s + 1,
        description: `Executed step ${s + 1}`,
        state: currentState,
      });
    }

    const probabilities = QuantumMath.getProbabilities(currentState);
    const normalized = QuantumMath.isNormalized(currentState);
    const blochCoords = qubitCount === 1 ? QuantumMath.getBlochCoordinates(currentState) : null;

    return {
      qubitCount,
      finalState: currentState,
      probabilities,
      isNormalized: normalized,
      blochCoordinates: blochCoords,
      stepStates,
      log,
    };
  },
};
