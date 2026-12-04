# Q-SAFE — POST-QUANTUM CRYPTOGRAPHY LABORATORY GUIDE
## Educational Specifications for NIST FIPS 203, 204, and 205 Standards

### 1. Algorithm Standards Overview

The Post-Quantum Cryptography Laboratory provides interactive execution cycles grounded in official National Institute of Standards and Technology specifications released in August 2024:

- **NIST FIPS 203:** Module-Lattice-based Key-Encapsulation Mechanism (**ML-KEM**), derived from CRYSTALS-Kyber.
- **NIST FIPS 204:** Module-Lattice-based Digital Signature Algorithm (**ML-DSA**), derived from CRYSTALS-Dilithium.
- **NIST FIPS 205:** Stateless Hash-Based Digital Signature Algorithm (**SLH-DSA**), derived from SPHINCS+.

---

### 2. Key Encapsulation (ML-KEM) Workflow

```
[Alice]                                                  [Bob]
1. KeyGen()
   -> pk (1184 B) ------------------------------------->
   -> sk (2400 B) [Secure Storage]
                                                         2. Encaps(pk)
                                                            -> ct (1088 B)
                                                            -> ss (32 B) [Session Key]
   <---------------------------------------------------- 3. Sends ct
4. Decaps(ct, sk)
   -> ss' (32 B)
5. Verify ss' == ss
```

#### Implicit Rejection Mechanism (Fujisaki-Okamoto Transform)
If an adversary intercepts and tampers with ciphertext $ct \to ct'$, Alice's decapsulation does not return an error code (which would create a side-channel oracle). Instead, it outputs an independent pseudo-random secret:

$$ss' = \text{PRF}(z, ct')$$

Because $ss' \ne ss$, subsequent symmetric communication fails safely without leaking decapsulation failure indicators.

---

### 3. Digital Signatures (ML-DSA & SLH-DSA)

1. **Key Generation:** Generates public verification key $pk$ and private signing key $sk$.
2. **Signature Generation:** Hashes message $M$ and computes high-dimensional lattice vector short solution $\sigma$.
3. **Verification:** Validates that $\|\sigma\|_\infty \le \beta$ and $A\sigma - c \cdot pk \equiv w_1 \pmod q$.
4. **Tamper Detection:** Altering even a single ASCII character in the message breaks the linear congruence, causing immediate signature rejection.

---

### 4. Classical vs PQC Migration Metrics

| Algorithm | Public Key Size | Ciphertext / Signature | Wire Total | Standard MTU (1500 B) |
|---|---|---|---|---|
| **Classical RSA-2048** | 256 Bytes | 256 Bytes | 512 Bytes | 1 Packet (No fragmentation) |
| **Classical ECC-P256** | 64 Bytes | 64 Bytes | 128 Bytes | 1 Packet (No fragmentation) |
| **NIST ML-KEM-768** | 1,184 Bytes | 1,088 Bytes | 2,272 Bytes | **2 Packets (Fragmentation required)** |
| **NIST ML-DSA-65** | 1,952 Bytes | 3,309 Bytes | 5,261 Bytes | **4 Packets (Fragmentation required)** |
| **NIST SLH-DSA-128s** | 32 Bytes | 7,856 Bytes | 7,888 Bytes | **6 Packets (High fragmentation)** |
