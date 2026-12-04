# Q-SAFE — QUANTUM SIMULATION ENGINE SPECIFICATION
## Phase 05: Mathematical Foundations of the Linear Algebra Simulator

### 1. Hilbert Space Representation

The Q-SAFE quantum simulation engine represents an $n$-qubit register as a statevector in a $2^n$-dimensional complex Hilbert space $\mathcal{H}_{2^n}$:

$$|\psi\rangle = \sum_{j=0}^{2^n - 1} c_j |j\rangle, \quad c_j = a_j + i b_j \in \mathbb{C}$$

Normalization is strictly enforced after every unitary transformation:

$$\sum_{j=0}^{2^n - 1} |c_j|^2 = \sum_{j=0}^{2^n - 1} (a_j^2 + b_j^2) = 1.0 \pm 10^{-6}$$

---

### 2. Unitary Elementary Gates

All single-qubit transformations are represented by $2 \times 2$ complex unitary matrices:

- **Hadamard ($H$):**
  $$H = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$$
- **Pauli-X:**
  $$X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$$
- **Pauli-Y:**
  $$Y = \begin{pmatrix} 0 & -i \\ i & 0 \end{pmatrix}$$
- **Pauli-Z:**
  $$Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$$
- **Phase $S$ and $T$:**
  $$S = \begin{pmatrix} 1 & 0 \\ 0 & i \end{pmatrix}, \quad T = \begin{pmatrix} 1 & 0 \\ 0 & e^{i\pi/4} \end{pmatrix}$$
- **Arbitrary Continuous Rotations:**
  $$R_x(\theta) = \begin{pmatrix} \cos(\theta/2) & -i\sin(\theta/2) \\ -i\sin(\theta/2) & \cos(\theta/2) \end{pmatrix}$$
  $$R_y(\theta) = \begin{pmatrix} \cos(\theta/2) & -\sin(\theta/2) \\ \sin(\theta/2) & \cos(\theta/2) \end{pmatrix}$$
  $$R_z(\theta) = \begin{pmatrix} e^{-i\theta/2} & 0 \\ 0 & e^{i\theta/2} \end{pmatrix}$$

---

### 3. Multi-Qubit Kronecker Expansion & CNOT Gate

For an $n$-qubit circuit, a single-qubit gate $U$ acting on target qubit $t$ is embedded via tensor products:

$$U_{\text{full}} = I^{\otimes t} \otimes U \otimes I^{\otimes (n - t - 1)}$$

The 2-qubit Controlled-NOT ($CNOT$) gate acting on control $c$ and target $t$ conditionally flips bit $t$:

$$CNOT = |0\rangle\langle 0|_c \otimes I_t + |1\rangle\langle 1|_c \otimes X_t$$

In the computational basis $\{|00\rangle, |01\rangle, |10\rangle, |11\rangle\}$, $CNOT$ maps:
- $|00\rangle \to |00\rangle$
- $|01\rangle \to |01\rangle$
- $|10\rangle \to |11\rangle$
- $|11\rangle \to |10\rangle$

---

### 4. Monte Carlo Measurement Sampling

Given the final probability vector $P(j) = |c_j|^2$, the engine constructs a cumulative distribution function (CDF):

$$F(k) = \sum_{j=0}^k P(j), \quad F(2^n - 1) = 1.0$$

For each measurement shot $s \in \{1, \dots, N\}$, a uniform random float $r \sim \mathcal{U}[0, 1)$ is sampled and mapped to the unique basis state index $k$ satisfying:

$$F(k-1) < r \le F(k)$$

The observed histogram converges to $N \cdot P(j)$ according to the Central Limit Theorem.
