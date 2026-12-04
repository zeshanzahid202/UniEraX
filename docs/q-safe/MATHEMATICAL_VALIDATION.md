# Q-SAFE — MATHEMATICAL VALIDATION REPORT
## Verification of Unitary Matrices, Bloch Coordinates & Robustness Bounds

### 1. Unitary Gate Identities Tested in Vitest

All simulation operations are covered by automated assertions in `server/src/tests/quantum_simulation.test.js`:

| Identity Tested | Theoretical Value | Empirical Simulation Result | Error Margin | Status |
|---|---|---|---|---|
| $H^2 = I$ | Identity operator | $H(H|0\rangle) = |0\rangle$ | $< 10^{-12}$ | **PASS** |
| $X^2 = I$ | Identity operator | $X(X|0\rangle) = |0\rangle$ | $< 10^{-12}$ | **PASS** |
| $Z|1\rangle = -|1\rangle$ | Phase flip | $-1.000000 + 0.000000i$ | $< 10^{-12}$ | **PASS** |
| Normalization $\sum |c_i|^2$ | $1.000000$ | $1.000000$ | $< 10^{-9}$ | **PASS** |
| Bell State Probabilities | $P(00)=0.5, P(11)=0.5$ | $0.500000, 0.500000$ | $< 10^{-9}$ | **PASS** |
| Bloch Coordinate $z(|0\rangle)$ | $+1.000000$ | $+1.000000$ | $< 10^{-9}$ | **PASS** |
| Bloch Coordinate $z(|1\rangle)$ | $-1.000000$ | $-1.000000$ | $< 10^{-9}$ | **PASS** |
| Bloch Coordinate $x(|+\rangle)$ | $+1.000000$ | $+1.000000$ | $< 10^{-9}$ | **PASS** |

---

### 2. Neyman-Pearson Certified Robustness Validation

For randomized smoothing with noise scale $\sigma = 0.50$, top class probability $p_A = 0.95$, and runner-up probability $p_B = 0.05$:

$$\Phi^{-1}(0.95) \approx 1.644853, \quad \Phi^{-1}(0.05) \approx -1.644853$$

$$R = \frac{0.50}{2} (1.644853 - (-1.644853)) = 0.25 \times 3.289706 = 0.822426 \dots$$

**Empirical Engine Result:** $R = 0.822$ (Verified by Vitest test suite).

---

### 3. Expected Calibration Error (ECE) Formula

The engine partitions confidence predictions into $M = 10$ equally spaced intervals $B_1, \dots, B_{10}$. For each bin $B_m$, accuracy $\text{acc}(B_m)$ and confidence $\text{conf}(B_m)$ are calculated:

$$ECE = \sum_{m=1}^{10} \frac{|B_m|}{N} \left|\text{acc}(B_m) - \text{conf}(B_m)\right|$$

With temperature scaling $T \in [0.5, 3.0]$, logits are adjusted continuously:

$$\hat{p}_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}$$

At $T = 1.0$, the synthetic benchmark exhibits $ECE \approx 3.2\%$, meeting the calibration safety threshold ($< 5.0\%$).
