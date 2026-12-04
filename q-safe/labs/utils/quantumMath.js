/**
 * Q-SAFE Quantum Mathematics & Matrix Mechanics
 * Rigorous complex matrix operations, tensor products, and unitary gate generators.
 */

import { Complex } from './complex';

const INV_SQRT2 = 1 / Math.SQRT2;

export const QuantumMath = {
  // --- 1-Qubit Elementary Unitary Gates ---

  Identity: () => [
    [Complex.one(), Complex.zero()],
    [Complex.zero(), Complex.one()],
  ],

  PauliX: () => [
    [Complex.zero(), Complex.one()],
    [Complex.one(), Complex.zero()],
  ],

  PauliY: () => [
    [Complex.zero(), Complex.create(0, -1)],
    [Complex.create(0, 1), Complex.zero()],
  ],

  PauliZ: () => [
    [Complex.one(), Complex.zero()],
    [Complex.zero(), Complex.create(-1, 0)],
  ],

  Hadamard: () => [
    [Complex.create(INV_SQRT2, 0), Complex.create(INV_SQRT2, 0)],
    [Complex.create(INV_SQRT2, 0), Complex.create(-INV_SQRT2, 0)],
  ],

  PhaseS: () => [
    [Complex.one(), Complex.zero()],
    [Complex.zero(), Complex.i()],
  ],

  PhaseT: () => [
    [Complex.one(), Complex.zero()],
    [Complex.zero(), Complex.fromPolar(1, Math.PI / 4)],
  ],

  RotationX: (theta) => {
    const half = theta / 2;
    return [
      [Complex.create(Math.cos(half), 0), Complex.create(0, -Math.sin(half))],
      [Complex.create(0, -Math.sin(half)), Complex.create(Math.cos(half), 0)],
    ];
  },

  RotationY: (theta) => {
    const half = theta / 2;
    return [
      [Complex.create(Math.cos(half), 0), Complex.create(-Math.sin(half), 0)],
      [Complex.create(Math.sin(half), 0), Complex.create(Math.cos(half), 0)],
    ];
  },

  RotationZ: (theta) => {
    const half = theta / 2;
    return [
      [Complex.fromPolar(1, -half), Complex.zero()],
      [Complex.zero(), Complex.fromPolar(1, half)],
    ];
  },

  // --- Matrix & Tensor Utilities ---

  matrixMul: (A, B) => {
    const rowsA = A.length;
    const colsA = A[0].length;
    const colsB = B[0].length;
    const result = Array.from({ length: rowsA }, () =>
      Array.from({ length: colsB }, () => Complex.zero())
    );

    for (let i = 0; i < rowsA; i++) {
      for (let j = 0; j < colsB; j++) {
        let sum = Complex.zero();
        for (let k = 0; k < colsA; k++) {
          sum = Complex.add(sum, Complex.mul(A[i][k], B[k][j]));
        }
        result[i][j] = sum;
      }
    }
    return result;
  },

  matrixVectorMul: (M, v) => {
    const rows = M.length;
    const cols = M[0].length;
    const result = new Array(rows);

    for (let i = 0; i < rows; i++) {
      let sum = Complex.zero();
      for (let j = 0; j < cols; j++) {
        sum = Complex.add(sum, Complex.mul(M[i][j], v[j]));
      }
      result[i] = sum;
    }
    return result;
  },

  /**
   * Kronecker / Tensor Product of two matrices A ⊗ B
   */
  tensorProduct: (A, B) => {
    const rA = A.length;
    const cA = A[0].length;
    const rB = B.length;
    const cB = B[0].length;

    const result = Array.from({ length: rA * rB }, () =>
      Array.from({ length: cA * cB }, () => Complex.zero())
    );

    for (let i = 0; i < rA; i++) {
      for (let j = 0; j < cA; j++) {
        for (let k = 0; k < rB; k++) {
          for (let l = 0; l < cB; l++) {
            result[i * rB + k][j * cB + l] = Complex.mul(A[i][j], B[k][l]);
          }
        }
      }
    }
    return result;
  },

  /**
   * Multi-qubit tensor product of a list of matrices [M1, M2, ...]
   */
  tensorProductList: (matrices) => {
    if (matrices.length === 0) return [[]];
    return matrices.reduce((acc, m) => QuantumMath.tensorProduct(acc, m));
  },

  // --- Multi-Qubit Circuit Operators ---

  /**
   * Embeds a 1-qubit gate into an n-qubit Hilbert space operator.
   * Target qubit index is 0-indexed (0 = MSB, or standard left-to-right indexing).
   */
  createSingleQubitOperator: (gateMatrix, targetQubit, totalQubits) => {
    const matrices = [];
    const I = QuantumMath.Identity();

    for (let q = 0; q < totalQubits; q++) {
      if (q === targetQubit) {
        matrices.push(gateMatrix);
      } else {
        matrices.push(I);
      }
    }

    return QuantumMath.tensorProductList(matrices);
  },

  /**
   * Constructs an n-qubit CNOT operator with control and target qubits.
   * CNOT = |0><0|_c ⊗ I_rest + |1><1|_c ⊗ X_target
   */
  createCnotOperator: (controlQubit, targetQubit, totalQubits) => {
    const dim = 1 << totalQubits;
    const result = Array.from({ length: dim }, () =>
      Array.from({ length: dim }, () => Complex.zero())
    );

    for (let state = 0; state < dim; state++) {
      const isControlSet = (state >> (totalQubits - 1 - controlQubit)) & 1;
      let targetState = state;

      if (isControlSet) {
        // Flip target bit
        targetState = state ^ (1 << (totalQubits - 1 - targetQubit));
      }

      result[targetState][state] = Complex.one();
    }

    return result;
  },

  // --- State Vector and Measurement Calculations ---

  /**
   * Creates ground state |0...0> of length 2^n
   */
  createZeroState: (qubitCount) => {
    const dim = 1 << qubitCount;
    const state = new Array(dim);
    state[0] = Complex.one();
    for (let i = 1; i < dim; i++) {
      state[i] = Complex.zero();
    }
    return state;
  },

  /**
   * Computes the probability distribution P(i) = |amplitude_i|^2
   */
  getProbabilities: (stateVector) => {
    return stateVector.map((amp) => Complex.absSq(amp));
  },

  /**
   * Validates state normalization: sum |amp_i|^2 ≈ 1
   */
  isNormalized: (stateVector, epsilon = 1e-6) => {
    const sum = stateVector.reduce((acc, amp) => acc + Complex.absSq(amp), 0);
    return Math.abs(sum - 1) < epsilon;
  },

  /**
   * Extracts exact Bloch sphere parameters (theta, phi, x, y, z) from a 1-qubit statevector.
   * |ψ> = α|0> + β|1>
   */
  getBlochCoordinates: (stateVector) => {
    if (stateVector.length < 2) {
      return { theta: 0, phi: 0, x: 0, y: 0, z: 1 };
    }

    const alpha = stateVector[0];
    const beta = stateVector[1];

    // Compute expectation values: <ψ|X|ψ>, <ψ|Y|ψ>, <ψ|Z|ψ>
    // α*β = (a - ib)(c + id) = (ac + bd) + i(ad - bc)
    const conjAlpha = Complex.conj(alpha);
    const alphaStarBeta = Complex.mul(conjAlpha, beta);

    const x = 2 * alphaStarBeta.re;
    const y = 2 * alphaStarBeta.im;
    const z = Complex.absSq(alpha) - Complex.absSq(beta);

    // Continuous spherical coordinates
    // Clamp z between -1 and 1 to prevent NaN from precision drift
    const clampedZ = Math.max(-1, Math.min(1, z));
    const theta = Math.acos(clampedZ);
    let phi = Math.atan2(y, x);
    if (phi < 0) phi += 2 * Math.PI;

    return { theta, phi, x, y, z };
  },

  /**
   * Simulates N measurement shots using Monte Carlo sampling.
   */
  sampleMeasurements: (probabilities, shotCount = 1024) => {
    const counts = {};
    const numStates = probabilities.length;
    const bitWidth = Math.log2(numStates);

    for (let i = 0; i < numStates; i++) {
      const bitStr = i.toString(2).padStart(bitWidth, '0');
      counts[bitStr] = 0;
    }

    // Cumulative distribution function
    const cdf = new Array(numStates);
    let cumulative = 0;
    for (let i = 0; i < numStates; i++) {
      cumulative += probabilities[i];
      cdf[i] = cumulative;
    }
    // Guarantee last is 1.0
    cdf[numStates - 1] = 1.0;

    for (let s = 0; s < shotCount; s++) {
      const r = Math.random();
      let chosenIdx = 0;
      for (let i = 0; i < numStates; i++) {
        if (r <= cdf[i]) {
          chosenIdx = i;
          break;
        }
      }
      const bitStr = chosenIdx.toString(2).padStart(bitWidth, '0');
      counts[bitStr] = (counts[bitStr] || 0) + 1;
    }

    return counts;
  },
};
