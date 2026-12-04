# Q-SAFE — DEFENSIVE AI SECURITY LABORATORY GUIDE
## Research Guide for Adversarial Robustness, Certified Radii & Calibration

### 1. Scope & Ethical Boundaries

The Defensive AI Security Laboratory is exclusively focused on **protective, verification-first machine learning security**:
- Evaluates model degradation under adversarial $L_\infty$ bounded noise ($\epsilon \in [0, 0.12]$).
- Computes mathematical certificates of invariance (Neyman-Pearson certified radii).
- Analyzes prediction probability calibration (Expected Calibration Error).
- Strictly prohibits offensive exploitation, model extraction, and malware creation.

---

### 2. Adversarial Perturbation Sensitivity Modeling

Given an input feature vector $x \in \mathbb{R}^d$, an adversarial evasion vector $\delta$ satisfies:

$$\|\delta\|_\infty = \max_i |\delta_i| \le \epsilon$$

The workbench models three empirical response curves:
1. **Undefended Model:** Exhibits exponential decay under gradient-aligned perturbations:
   $$\text{Acc}_{\text{undefended}}(\epsilon) \approx 96.5\% \cdot e^{-22.0\epsilon}$$
2. **Adversarially Trained Model:** Maintained via multi-step PGD-20 training, buffering accuracy under moderate noise:
   $$\text{Acc}_{\text{adv}}(\epsilon) \approx 93.0\% \cdot e^{-6.5\epsilon}$$
3. **Certified Randomized Smoothing Defense:** Provides mathematically guaranteed lower bounds on classification stability:
   $$\text{Acc}_{\text{certified}}(\epsilon) \approx 91.5\% \cdot e^{-3.2\epsilon}$$

---

### 3. Certified Defense Radius via Randomized Smoothing

Following Cohen et al. (2019), for a classifier smoothed with isotropic Gaussian noise $\mathcal{N}(0, \sigma^2 I)$ where class $A$ has probability $p_A$ and runner-up class $B$ has probability $p_B$:

$$R = \frac{\sigma}{2} \left(\Phi^{-1}(p_A) - \Phi^{-1}(p_B)\right)$$

Within the Euclidean $\ell_2$-ball $B_2(x, R) = \{x' : \|x' - x\|_2 < R\}$, the smoothed classifier's output is provably invariant.

---

### 4. Zero-Trust Defensive Architecture

The 5-stage defensive inference pipeline demonstrated in the studio enforces:
1. **Input Sanitization:** Bounded clipping and randomized smoothing injection ($\sigma = 0.50$).
2. **Anomaly Scoring:** Mahalanobis latent distance outlier filtering.
3. **Confidential Enclave:** Hardware-isolated memory execution and zero-knowledge execution proofs.
4. **Majority Voting:** Monte Carlo smoothed prediction aggregation.
5. **Output Guardrails:** Post-hoc temperature calibration limiter preventing confidence miscalibration exploits.
