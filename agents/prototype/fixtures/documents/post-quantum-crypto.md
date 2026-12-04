# Post-Quantum Cryptography — Approved Research Note

Source: NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA).
Status: approved fixture document for offline prototype testing only.

## Key facts

- ML-KEM (FIPS 203) is the NIST standard for key encapsulation. It replaces
  RSA and elliptic-curve key exchange in a post-quantum migration.
- ML-DSA (FIPS 204) is a lattice-based digital signature standard.
- SLH-DSA (FIPS 205) is a stateless hash-based signature standard. Its
  signatures are larger than ML-DSA signatures, and verification costs more
  for some parameter sets.
- Migration starts with a cryptographic inventory: list every TLS endpoint,
  service key, long-lived encrypted blob and signing key, then record the
  owner, primitive, version, data lifetime, migration dependency and rollback
  plan for each item.
- Hybrid cryptography (for example X25519 combined with ML-KEM-768) is the
  recommended transition approach while ecosystems migrate.

## Limitations

- This note is a short summary, not a standard. Implementation decisions
  must cite the FIPS documents themselves.
- Performance numbers are workload-dependent and are not stated here.
