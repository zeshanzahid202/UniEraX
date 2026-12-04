# Q-SAFE — COMPLETE RESEARCH MASTER DOCUMENT

> **Tagline:** Securing Intelligence Beyond the Quantum Era  
> **Classification:** Open, Defensive, Unclassified Research Initiative  
> **Primary Local Source:** `q safe/` (Recovered into `05-QSAFE-Research/`, Phase 06 verified baseline; historical phase snapshots archived in `07-Recovery-Archive/qsafe-phase-backups/`)  
> **Integrity Standard:** All findings below distinguish strictly between **Tier 01 (Proposed Frameworks)**, **Tier 02 (Educational Simulations)**, **Tier 03 / Verified Code & Test Benchmarks**, and **Planned Future Roadmap**. No synthetic or unverified research claims have been added.

---

## 1. Initiative Identity & Core Mandate

Q-SAFE (Quantum-Safe AI Cybersecurity Research) is an independent open research initiative and laboratory platform dedicated to post-quantum cryptographic agility, fault-tolerant quantum threat modeling, and provably robust defensive artificial intelligence.

- **Institutional Charter (`05-QSAFE-Research/client/src/pages/About.jsx`, `README.md`):**
  1. **Radical Transparency:** Research benchmarks, cryptographic proofs, and simulation toolchains are designed for open, peer-reviewable inspection (Apache 2.0 / MIT Open Research License notice in `README.md`).
  2. **Defensive Exclusivity:** Exclusively focused on protective security hardening, resilience validation, and cryptographic preservation; explicitly prohibits offensive exploitation, model extraction, or malware creation (`AI_SECURITY_LAB_GUIDE.md`).
  3. **Crypto-Agility First:** Modular architecture enabling dynamic hot-swapping of cryptographic primitives as standards evolve (`About.jsx`).
  4. **Strict Scientific Demarcation (`README.md`):**
     - **Tier 01 — Proposed Frameworks:** Theoretical architectures, mathematical specifications, and provable bounds under peer evaluation.
     - **Tier 02 — Educational Simulations:** Air-gapped interactive sandboxes (Bloch Sphere, circuit simulator, NISQ noise models, adversarial perturbation bounds) for pedagogical exploration.
     - **Tier 03 — Verified Benchmarks & Code:** Implemented algorithms and automated unit/API assertions verified via Vitest (`server/src/tests/`).

---

## 2. Research Domains & Scientific Tracks

Source: `05-QSAFE-Research/client/src/data/researchData.js`

| Code | Domain Title | Category | Status Tier | Mathematical Core |
|---|---|---|---|---|
| `QS-PQC-01` | **Post-Quantum Cryptography** | Foundational Theory | Tier 01: Proposed Framework (`Proposed & Benchmarking`) | $A \cdot s + e \equiv t \pmod q$ with Gaussian/centered binomial error $\chi$ |
| `QS-NISQ-02` | **Quantum Computing & NISQ Simulation** | Computational Modeling | Tier 02: Educational Simulation (`Simulation Phase`) | $\rho \to (1 - p)\rho + \frac{p}{3}(X\rho X + Y\rho Y + Z\rho Z)$ |
| `QS-AIS-03` | **Artificial Intelligence Security** | Defensive Security | Tier 02: Educational Simulation (`Educational Sandbox`) | $g(x) = \arg\max_c \mathbb{P}_{\epsilon \sim \mathcal{N}(0,\sigma^2 I)}(f(x+\epsilon)=c)$ |
| `QS-ZTA-04` | **Defensive Cybersecurity & Crypto-Agility** | Systems Security | Tier 01: Proposed Framework (`Architecture Inception`) | Dual Cert Chain: $\text{Sig}_{\text{hybrid}} = \text{Sig}_{\text{classical}}(M) \parallel \text{Sig}_{\text{pqc}}(M)$ |

### 2.1 Post-Quantum Cryptography (`QS-PQC-01`)
- **Focus:** Module Learning With Errors (M-LWE) and Module Short Integer Solution (M-SIS) underlying NIST FIPS 203 (ML-KEM) and NIST FIPS 204 (ML-DSA), plus stateless hash-based signatures (FIPS 205, SLH-DSA).
- **Focal Areas:** ML-KEM-1024 optimization, ML-DSA digital signatures, side-channel power leakage resistance, hybrid KEM protocol bridges.
- **Target Specification Metrics (from `researchData.js` / `projectsData.js`, Tier 01 architectural targets):**
  - ML-KEM-1024 public key / ciphertext: 1,568 bytes; NIST Level 5 (AES-256 equivalent).
  - Target Cortex-M4 reference metrics cited in dossier: 14,200 encapsulation cycles / 16,800 decapsulation cycles.

### 2.2 Quantum Computing & NISQ Simulation (`QS-NISQ-02`)
- **Focus:** Modeling Noisy Intermediate-Scale Quantum (NISQ) hardware limitations—depolarizing noise channels, amplitude damping, $T_1$/$T_2$ decoherence, and surface code thresholds—to bound realistic timelines for Shor's algorithm against 2048-bit RSA.
- **Simulation Parameters in Dossier:** 64 simulated logical qubits (domain spec), 99.92% noise fidelity bound, surface code distance $d=7$, estimated decoherence $120\,\mu\text{s}$ (note: interactive browser simulator in `quantumSimulator.js` supports 1–3 qubits in client circuit composer and 1–8 qubits in `NISQ-Noise-Studio` specification).

### 2.3 Artificial Intelligence Security (`QS-AIS-03`)
- **Focus:** Certified adversarial robustness via randomized smoothing, zero-knowledge neural execution proofs (zkML), quantum-accelerated inversion resistance, and federated differential privacy.
- **Reference Benchmark Figures in Dossier:** Certified accuracy 84.6% at radius $R = 0.5$ ($\sigma = 0.50$), empirical AutoAttack robustness 91.2%, zkProof generation 420 ms, verification cost 18,500 gas (`researchData.js`). *(Note: these are reported benchmark figures in the research dossier; no PyTorch/zk-SNARK training code is present in the local repository—the implemented code in this repo is the mathematical boundary & calibration engine in `aiDefenseMath.js`.)*

### 2.4 Defensive Cybersecurity & Crypto-Agility (`QS-ZTA-04`)
- **Focus:** Enterprise migration frameworks for Harvest-Now-Decrypt-Later (HNDL) mitigation: dual-signature X.509 certificate chains, hybrid TLS 1.3 handshakes (X25519 + ML-KEM), eBPF post-quantum gateways, ephemeral 10-minute key rotation, and backward-compatible fallback mode.

---

## 3. Mathematical Formulations & Verified Equations

Sources: `QUANTUM_SIMULATION_ENGINE.md`, `MATHEMATICAL_VALIDATION.md`, `SCIENTIFIC_VALIDATION_REPORT.md`, `CRYPTOGRAPHY_LAB_GUIDE.md`, `AI_SECURITY_LAB_GUIDE.md`, and executable implementations in `client/src/features/labs/utils/{complex.js,quantumMath.js,quantumSimulator.js,pqcAlgorithms.js,aiDefenseMath.js}` + `server/src/tests/quantum_simulation.test.js`.

### 3.1 Quantum Statevector & Unitary Gate Mechanics (Implemented & Tested)

An $n$-qubit register is represented as a normalized statevector in $\mathcal{H}_{2^n}$:
$$|\psi\rangle = \sum_{j=0}^{2^n - 1} c_j |j\rangle, \quad c_j = a_j + i b_j \in \mathbb{C}, \quad \sum_{j=0}^{2^n - 1} |c_j|^2 = 1.0 \pm 10^{-6}$$

Single-qubit state parameterization and Bloch sphere mapping onto $S^2$:
$$|\psi\rangle = \cos\left(\frac{\theta}{2}\right)|0\rangle + e^{i\phi}\sin\left(\frac{\theta}{2}\right)|1\rangle$$
$$x = \sin\theta \cos\phi, \quad y = \sin\theta \sin\phi, \quad z = \cos\theta$$

Implemented $2 \times 2$ unitary gates (`quantumMath.js`, `QUANTUM_SIMULATION_ENGINE.md`):
- **Hadamard:** $H = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$
- **Pauli Gates:** $X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \quad Y = \begin{pmatrix} 0 & -i \\ i & 0 \end{pmatrix}, \quad Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$
- **Phase Gates:** $S = \begin{pmatrix} 1 & 0 \\ 0 & i \end{pmatrix}, \quad T = \begin{pmatrix} 1 & 0 \\ 0 & e^{i\pi/4} \end{pmatrix}$
- **Continuous Rotations:**
  $$R_x(\theta) = \begin{pmatrix} \cos(\theta/2) & -i\sin(\theta/2) \\ -i\sin(\theta/2) & \cos(\theta/2) \end{pmatrix}, \quad R_y(\theta) = \begin{pmatrix} \cos(\theta/2) & -\sin(\theta/2) \\ \sin(\theta/2) & \cos(\theta/2) \end{pmatrix}, \quad R_z(\theta) = \begin{pmatrix} e^{-i\theta/2} & 0 \\ 0 & e^{i\theta/2} \end{pmatrix}$$
- **Multi-Qubit Kronecker Expansion & CNOT:**
  $$U_{\text{full}} = I^{\otimes t} \otimes U \otimes I^{\otimes (n - t - 1)}, \qquad \text{CNOT} = |0\rangle\langle 0|_c \otimes I_t + |1\rangle\langle 1|_c \otimes X_t$$
- **Lindblad $T_1 / T_2$ Decoherence Model:**
  $$P_{|1\rangle}(t) = P_{|1\rangle}(0) \cdot e^{-t / T_1}, \qquad \text{Fidelity}(t) = \operatorname{Tr}(\rho_{\text{ideal}} \cdot \rho(t)) \approx \frac{1 + e^{-t / T_2}}{2}$$
- **Monte Carlo Measurement Sampling:** Cumulative distribution $F(k) = \sum_{j=0}^k |c_j|^2$ sampled via $r \sim \mathcal{U}[0,1)$ to map to basis state $k$ satisfying $F(k-1) < r \le F(k)$.

### 3.2 Post-Quantum Cryptography Specifications (NIST FIPS 203 / 204 / 205)

Source: `pqcAlgorithms.js`, `SCIENTIFIC_VALIDATION_REPORT.md`, `CRYPTOGRAPHY_LAB_GUIDE.md`

| Standard | Algorithm | Hardness | NIST Level | Public Key | Secret Key | Ciphertext / Sig |
|---|---|---|---|---|---|---|
| **FIPS 203** | `ML-KEM-512` | M-LWE | Level 1 (AES-128) | 800 B | 1,632 B | 768 B (ct), 32 B (ss) |
| **FIPS 203** | `ML-KEM-768` | M-LWE | Level 3 (AES-192) | 1,184 B | 2,400 B | 1,088 B (ct), 32 B (ss) |
| **FIPS 203** | `ML-KEM-1024` | M-LWE | Level 5 (AES-256) | 1,568 B | 3,168 B | 1,568 B (ct), 32 B (ss) |
| **FIPS 204** | `ML-DSA-44` | M-SIS | Level 2 | 1,312 B | 2,560 B | 2,420 B (sig) |
| **FIPS 204** | `ML-DSA-65` | M-SIS | Level 3 | 1,952 B | 4,032 B | 3,309 B (sig) |
| **FIPS 204** | `ML-DSA-87` | M-SIS | Level 5 | 2,592 B | 4,896 B | 4,627 B (sig) |
| **FIPS 205** | `SLH-DSA-128s` | SHA-2 / SHAKE | Level 1 | 32 B | 64 B | 7,856 B (sig) |
| **FIPS 205** | `SLH-DSA-256s` | SHA-2 / SHAKE | Level 5 | 64 B | 128 B | 29,792 B (sig) |

- **Hybrid Handshake Secret Derivation:**
  $$SS_{\text{hybrid}} = \text{HKDF-Extract-Expand}(SS_{\text{classical}} \parallel SS_{\text{post-quantum}}, \text{salt}, \text{info})$$
- **Fujisaki-Okamoto Implicit Rejection:** On tampered ciphertext $ct' \ne ct$, decapsulation outputs $ss' = \text{PRF}(z, ct')$ instead of a decryption failure oracle.
- **ML-KEM Ring Parameters (`INSIGHTS_DATA`):** Polynomial ring $R_q = \mathbb{Z}_q[X]/(X^n + 1)$ with $n = 256$ and $q = 3329$.

### 3.3 Defensive AI Security & Certified Robustness (`aiDefenseMath.js`, `MATHEMATICAL_VALIDATION.md`)

- **FGSM Adversarial Perturbation ($\ell_\infty$ bounded by $\epsilon$):**
  $$x_{\text{adv}} = x + \epsilon \cdot \operatorname{sign}(\nabla_x \mathcal{L}(\theta, x, y)), \quad \|\delta\|_\infty \le \epsilon$$
- **Empirical Perturbation Sensitivity Curves (`aiDefenseMath.js` for $\epsilon \in [0, 0.12]$):**
  - Undefended: $\text{Acc}_{\text{undefended}}(\epsilon) = \max(8.0,\; 96.5 \cdot e^{-22.0\epsilon})$
  - Adversarially Trained (PGD-20 model): $\text{Acc}_{\text{adv}}(\epsilon) = \max(48.0,\; 93.0 \cdot e^{-6.5\epsilon})$
  - Certified Smoothing Defense: $\text{Acc}_{\text{certified}}(\epsilon) = \max(68.0,\; 91.5 \cdot e^{-3.2\epsilon})$
- **Neyman-Pearson Certified Defense Radius (Cohen et al., 2019):**
  $$R = \frac{\sigma}{2}\left(\Phi^{-1}(p_A) - \Phi^{-1}(p_B)\right)$$
  Implemented using Sergei Winitzki's analytic approximation for $\operatorname{erfinv}(x)$ ($a = 0.147$, precision $< 10^{-4}$):
  $$\operatorname{erfinv}(x) = \operatorname{sign}(x)\sqrt{\sqrt{\left(\frac{2}{\pi a} + \frac{\ln(1 - x^2)}{2}\right)^2 - \frac{\ln(1 - x^2)}{a}} - \left(\frac{2}{\pi a} + \frac{\ln(1 - x^2)}{2}\right)}$$
  $$\Phi^{-1}(p) = \sqrt{2}\,\operatorname{erfinv}(2p - 1)$$
- **Expected Calibration Error (ECE) & Temperature Scaling ($M=10$ bins, $T \in [0.5, 3.0]$):**
  $$\text{ECE} = \sum_{m=1}^{10} \frac{|B_m|}{N}\left|\operatorname{acc}(B_m) - \operatorname{conf}(B_m)\right|, \qquad \hat{p}_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}$$

---

## 4. Publications, Technical Reports & Prototypes Catalog

### 4.1 Publications (`client/src/data/publicationsData.js`)
1. **`pub-01` — Architectural Framework for Crypto-Agile Zero Trust Networks in Post-Quantum Scenarios** (Feb 2026, Proposed Specification, DOI `10.5281/zenodo.qsafe.2026.01`): Hybrid ECDH (X25519) + ML-KEM-1024 key encapsulation (`K = KDF(K_classical || K_pqc || TranscriptHash)`), +4.2 ms TLS 1.3 round-trip emulation benchmark.
2. **`pub-02` — Adversarial Robustness Boundaries of Deep Neural Networks Under Quantum State Perturbations** (Jan 2026, Theoretical Preprint / In Peer Review, DOI `10.5281/zenodo.qsafe.2026.02`): Grover-accelerated evasion search analysis & randomized smoothing invariance proof.
3. **`pub-03` — Simulating Shor Algorithm Complexity Scaling on Microarchitectural Side Channels** (Jan 2026, Educational Technical Report, DOI `10.5281/zenodo.qsafe.2026.03`): Timing/power leakage in hybrid classical-quantum transition phases and constant-time NTT vs naive implementations.

### 4.2 Prototypes & Toolchains Catalog (`client/src/data/projectsData.js`)
*(Note: These 4 entries are catalog specifications within the Q-SAFE research portal; their standalone external GitHub repositories (`github.com/q-safe-research/*`) are not included in this local workspace, while the interactive JavaScript/WebGL implementations of Bloch Sphere, Quantum Simulator, PQC Lab, and AI Defense Math reside directly in `05-QSAFE-Research/client/src/features/labs/`.)*
1. **KyberShield-RS** (Rust / WebAssembly, Apache 2.0 / MIT) — Constant-time NTT ML-KEM-1024 spec.
2. **QuantumEvasion-Bench** (Python / PyTorch, MIT) — Adversarial ML benchmarking harness spec.
3. **ZTA-Agility-Mesh** (Go / eBPF, Open Research) — Crypto-agile TLS 1.3 service mesh spec.
4. **NISQ-Noise-Studio** (JavaScript / WebGL / Three.js, MIT) — Interactive 3D Bloch sphere & circuit simulator (implemented in-repo).

### 4.3 Insights Articles (`client/src/data/insightsData.js`)
1. *Dissecting NIST FIPS 203: Practical Implementation Bottlenecks in ML-KEM* (Feb 18, 2026)
2. *Why Classical Zero-Trust Architecture Fails in Harvest-Now-Decrypt-Later Scenarios* (Jan 28, 2026)
3. *Certified Defense: Evaluating Randomized Smoothing Against Quantum-Accelerated Inversion* (Jan 14, 2026)

---

## 5. Implemented Experimental Software & Verification Results

### 5.1 Interactive Laboratories (`05-QSAFE-Research/client/src/features/labs/`)
- **Quantum Cryptanalysis & Bloch Sphere Lab (`/quantum-lab`):** Supports gates `H`, `X`, `Y`, `Z`, `S`, `T`, `Rx`, `Ry`, `Rz`, `CNOT`, `M`; 8 built-in templates (Single Qubit Init, Hadamard Superposition, Pauli Transformations, Bloch Rotations, Measurement, Bell State $|\Phi^+\rangle$, Anti-phase Bell $|\Phi^-\rangle$, 3-Qubit Quantum Full Adder Half-Cycle); Three.js 3D Bloch Sphere (`ThreeBlochSphere.jsx`) with 2D SVG fallback (`SvgBlochSphereFallback.jsx`) and probability histogram (`ProbabilityHistogram.jsx`).
- **Post-Quantum Cryptography Lab (`/pqc-lab`):** Interactive NIST FIPS 203/204/205 workflow diagram, key/signature/MTU comparison table, Fujisaki-Okamoto tamper simulation.
- **AI Security & Adversarial Lab (`/ai-security-lab`):** Perturbation sensitivity curve chart, Neyman-Pearson certified radius calculator, ECE reliability calibration curve, 5-stage zero-trust defensive architecture diagram.

### 5.2 Backend API & Database (`05-QSAFE-Research/server/`)
- **Express REST API (`/api/v1/*`):** Health, Research, Publications, Articles, Projects, Labs Experiments, Search, Communication/Contact, Auth/RBAC, Admin CMS, Media, Notifications, Roadmap, Researchers.
- **Supabase PostgreSQL Migrations (`server/supabase/migrations/`):**
  - `00001_initial_schema.sql`
  - `00002_seed_data.sql`
  - `00003_phase04_cms_schema.sql`
  - `00004_phase05_labs_schema.sql`
- **Resilient In-Memory Seed Store (`server/src/repositories/seedStore.js`):** Runs offline without requiring remote Supabase credentials.

### 5.3 Verified Automated Test Results (Executed After Recovery)
Executed in `05-QSAFE-Research/server` via `npm test` (`vitest run`):
- **9 test files passed (9/9), 49 tests passed (49/49)**:
  - `quantum_simulation.test.js` (11 tests): $H^2=I$, $X^2=I$, $Z|1\rangle=-|1\rangle$, normalization $\sum |c_i|^2 = 1.0$, Bell state $P(00)=0.5, P(11)=0.5$, Bloch coordinates, Neyman-Pearson radius $R = 0.822$ at $\sigma=0.50, p_A=0.95, p_B=0.05$, ECE $< 5\%$.
  - `health.test.js` (2 tests)
  - `auth_rbac.test.js` (4 tests)
  - `research.test.js` (6 tests)
  - `labs_api.test.js` (5 tests)
  - `security_hardening.test.js` (5 tests)
  - `validation.test.js` (4 tests)
  - `cms_workflows.test.js` (10 tests)
  - `search.test.js` (2 tests)
- **Client Production Build:** `vite build` in `05-QSAFE-Research/client` succeeded in 26.41s.

---

## 6. Scientific References (`SCIENTIFIC_REFERENCES.md`)
1. NIST FIPS 203 (2024) — *Module-Lattice-Based Key-Encapsulation Mechanism Standard* (`10.6028/NIST.FIPS.203`)
2. NIST FIPS 204 (2024) — *Module-Lattice-Based Digital Signature Standard* (`10.6028/NIST.FIPS.204`)
3. NIST FIPS 205 (2024) — *Stateless Hash-Based Digital Signature Standard* (`10.6028/NIST.FIPS.205`)
4. NSA (2022) — *Commercial National Security Algorithm Suite 2.0 (CNSA 2.0)*
5. Nielsen & Chuang (2010) — *Quantum Computation and Quantum Information* (10th Anniv. Ed.)
6. Bloch, F. (1946) — *Nuclear Induction*, Physical Review 70(7-8), 460–474
7. Shor, P. W. (1994) — *Algorithms for quantum computation: discrete logarithms and factoring*, IEEE FOCS
8. Cohen, Rosenfeld & Kolter (2019) — *Certified Adversarial Robustness via Randomized Smoothing*, ICML
9. Guo et al. (2017) — *On Calibration of Modern Neural Networks*, ICML
10. Madry et al. (2018) — *Towards Deep Learning Models Resistant to Adversarial Attacks*, ICLR
11. Dwork, C. (2006) — *Differential Privacy*, ICALP

---

## 7. Planned Roadmap vs Missing / Unimplemented Scope

- **Completed in Code (Phase 01 & Phase 03–06):** React 18 + Three.js frontend (18+ routes), Express + Zod + Helmet + Rate-Limiter + Vitest backend (49 tests passing), Interactive Quantum/PQC/AI Labs, Admin CMS, SQL migrations.
- **Planned Roadmap (`DEVELOPMENT_ROADMAP.md` Phases 02–04 — Not Yet Implemented):**
  - Volumetric WebGPU/GLSL quantum wave propagation shaders
  - Enterprise TLS handshake crypto-agility migration calculator
  - Interactive lattice reduction visualizer
  - Client-side WebAssembly `ML-KEM-1024` / `ML-DSA` live key generation (currently educational specification & workflow visualization, not live liboqs/Rust WASM execution)
  - Client-side ONNX adversarial image perturbation playground
  - Multi-qubit NISQ surface code lattice surgery simulator
  - Live Supabase PostgreSQL connection (currently runs on `seedStore.js` fallback without `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`)
  - Encrypted preprint submission & decentralized DOI minting pipeline
- **Missing / External:** External GitHub repositories referenced in `projectsData.js` (`kybershield-rs`, `quantumevasion-bench`, `zta-agility-mesh`, `nisq-noise-studio`) are not present in this local workspace.
