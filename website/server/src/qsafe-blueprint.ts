// Q-SAFE research blueprint — SERVER-ONLY data (privacy redesign,
// 2 Dec 2026). The founder ordered Q-Safe's research fully private:
// this content is NEVER bundled into the client. It is returned only by
// the getQSafeBlueprint action after the founder passcode has been
// verified server-side against its stored SHA-256 hash. The client
// holds only the TypeScript type (erased at compile time).
//
// Content: the founder-supplied master blueprint (2026-11-30). Per that
// document, Q-SAFE's original research document was not recovered, so
// everything here is a PROPOSED blueprint — concept & research
// planning — not finalized decisions, validated results, or a launched
// product. Illustrative figures are labelled as such in the copy.

import { z } from "./sdk-shim";

const rowSchema = z.object({
  a: z.string(),
  b: z.string(),
  tag: z.string().optional(),
});
const headingSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  sub: z.string().optional(),
});

export const qsafeBlueprintSchema = z.object({
  bannerTitle: z.string(),
  bannerBody: z.string(),
  launchBadge: z.string(),
  launchBody: z.string(),
  identity: headingSchema.extend({ rows: z.array(rowSchema) }),
  history: headingSchema.extend({
    items: z.array(
      z.object({ when: z.string(), title: z.string(), body: z.string() }),
    ),
    note: z.string(),
  }),
  problem: headingSchema.extend({ objectives: z.array(z.string()) }),
  tracks: headingSchema.extend({
    items: z.array(z.object({ title: z.string(), body: z.string() })),
  }),
  fields: headingSchema.extend({
    cats: z.array(z.string()),
    items: z.array(
      z.object({ a: z.string(), b: z.string(), cat: z.string() }),
    ),
    note: z.string(),
  }),
  algorithms: headingSchema.extend({
    rows: z.array(rowSchema),
    threats: z.array(
      z.object({ name: z.string(), level: z.string(), body: z.string() }),
    ),
  }),
  modules: headingSchema.extend({
    rows: z.array(rowSchema),
    spotlights: z.array(z.object({ title: z.string(), body: z.string() })),
  }),
  assess: headingSchema.extend({
    toolTitle: z.string(),
    toolBody: z.string(),
    defaults: z.array(z.object({ label: z.string(), value: z.number() })),
  }),
  bench: headingSchema.extend({
    rows: z.array(rowSchema),
    chartTitle: z.string(),
    chartBody: z.string(),
    latency: z.array(z.object({ label: z.string(), value: z.number() })),
  }),
  migration: headingSchema.extend({
    steps: z.array(z.object({ step: z.string(), body: z.string() })),
  }),
  stack: headingSchema.extend({
    rows: z.array(rowSchema),
    folderTitle: z.string(),
    folderTree: z.string(),
  }),
  paper: headingSchema.extend({
    chapters: z.array(z.string()),
    questions: z.array(z.object({ id: z.string(), body: z.string() })),
  }),
  roadmap: headingSchema.extend({
    items: z.array(
      z.object({ when: z.string(), title: z.string(), body: z.string() }),
    ),
  }),
  resources: headingSchema.extend({
    rows: z.array(rowSchema),
    note: z.string(),
  }),
  programs: headingSchema.extend({
    items: z.array(
      z.object({ name: z.string(), body: z.string(), tag: z.string() }),
    ),
  }),
  methodology: headingSchema.extend({
    steps: z.array(z.object({ step: z.string(), body: z.string() })),
  }),
  challenges: headingSchema.extend({
    items: z.array(z.object({ title: z.string(), body: z.string() })),
    labsTitle: z.string(),
    labsBody: z.string(),
    pubsTitle: z.string(),
    pubsBody: z.string(),
  }),
  months: headingSchema.extend({
    items: z.array(
      z.object({ m: z.string(), t: z.string(), b: z.string() }),
    ),
    year2: z.object({
      kicker: z.string(),
      title: z.string(),
      body: z.string(),
    }),
    vision: z.object({
      kicker: z.string(),
      title: z.string(),
      body: z.string(),
    }),
  }),
  hiring: headingSchema.extend({
    badge: z.string(),
    roles: z.array(z.object({ r: z.string(), b: z.string() })),
  }),
  governance: headingSchema.extend({ reportedNote: z.string() }),
});

export type QSafeBlueprintData = z.infer<typeof qsafeBlueprintSchema>;

export const QSAFE_BLUEPRINT: QSafeBlueprintData = {
  bannerTitle: "Read this first — what Q-SAFE is, honestly",
  bannerBody:
    "Q-SAFE is a proposed UniEraX research initiative in concept & research-planning stage. UniEraX's established vision is documented, but Q-SAFE's original research document was not recovered — so this blueprint records the complete proposed plan, and proposed details are not final decisions. Module names are proposed and their implementation is not yet verified; example scores and charts are illustrative, not experimental results. Q-SAFE is a UniEraX initiative — it is not an official product of, or affiliated with, the Open Quantum Safe project, whose liboqs library it plans to use as a research dependency. It is also a separate project from AURA SAFE, the women security app.",
  launchBadge: "Launching January 2027 · In Development",
  launchBody:
    "The founder's plan is to launch Q-Safe Research in January 2027. Until that day its honest status is In Development — a proposed research initiative being built by its founder, not a launched or validated product.",
  identity: {
    kicker: "Research Initiative",
    title:
      "Q-SAFE: A Crypto-Agile Post-Quantum Security Framework for Next-Generation Digital Infrastructure",
    sub: "Securing the post-quantum future — a proposed UniEraX Research initiative to understand future quantum threats, study the limits of existing cryptography, and research, test and practically demonstrate quantum-resistant security.",
    rows: [
      { a: "Research domain", b: "Quantum Cybersecurity" },
      { a: "Project category", b: "Research + Software" },
      { a: "Proposed status", b: "Concept & Research Planning" },
      { a: "Parent ecosystem", b: "UniEraX Research — the flagship research initiative" },
    ],
  },
  history: {
    kicker: "History & Background",
    title: "How Q-SAFE got here",
    sub: "The story behind the research: the cryptography the world runs on, the standards that changed the field, and where this initiative stands today.",
    items: [
      {
        when: "The foundation",
        title: "Classical cryptography runs the internet",
        body: "Banking, government systems, cloud services and everyday communication rely on public-key cryptography — RSA, ECC, ECDSA and Diffie-Hellman. Q-SAFE starts from studying exactly where that cryptography lives and what it protects.",
      },
      {
        when: "13 August 2024",
        title: "NIST finalizes the first post-quantum standards",
        body: "NIST publishes the first three finalized post-quantum cryptography standards — ML-KEM (FIPS 203), ML-DSA (FIPS 204) and SLH-DSA (FIPS 205). These become the foundation for Q-SAFE's initial research experiments.",
      },
      {
        when: "The threat model",
        title: "Harvest Now, Decrypt Later",
        body: "Encrypted information captured today could become readable in the future if its protection turns vulnerable. Migration does not need to wait for fully mature quantum computers — long-lived confidential data can be prepared for protection starting now.",
      },
      {
        when: "October 2026",
        title: "NIST IR 8547 transition guidance",
        body: "NIST's final transition report, NIST IR 8547, is the relevant migration reference for the Q-SAFE Migrate module — the roadmap from classical cryptography toward post-quantum algorithms.",
      },
      {
        when: "Today",
        title: "Concept & research planning",
        body: "Q-SAFE exists as a proposed UniEraX research initiative: the full blueprint — problem, objectives, modules, methodology and roadmap — is recorded here, in the founder's private panel. No experiments have been run yet and no results are claimed.",
      },
    ],
    note: "One important distinction: post-quantum cryptography runs on ordinary computers. The initial phases of this research do not require buying an actual quantum computer.",
  },
  problem: {
    kicker: "The Problem",
    title: "Why today's encryption has an expiry date",
    sub: "Sufficiently powerful, fault-tolerant quantum computers would let Shor's algorithm solve the mathematical problems underneath RSA, ECC, ECDSA and Diffie-Hellman. That is why digital infrastructure must migrate to post-quantum cryptography — and why the final objective of Q-SAFE is a reproducible research paper and a working software prototype.",
    objectives: [
      "Evaluate quantum computing threats to today's cryptography",
      "Compare classical and post-quantum algorithms side by side",
      "Identify quantum-vulnerable cryptographic assets",
      "Study secure post-quantum key establishment",
      "Benchmark algorithm performance honestly and reproducibly",
      "Develop a crypto-agile architecture — algorithms that can be swapped as standards evolve",
      "Simplify PQC migration for existing applications",
    ],
  },
  tracks: {
    kicker: "Not Research Alone",
    title: "Six tracks — research is only one of them",
    sub: "Q-SAFE is a research + software initiative. The science matters, but so do the platform, the laboratory, the SDK and the publications that carry the science into the real world.",
    items: [
      { title: "Research", body: "Literature review, hypotheses, experiments and a 20-chapter research paper — the science track, evidence first." },
      { title: "Software Platform", body: "Thirteen proposed modules — Discover, Bench, Vault, Sign, Connect, Migrate and more — Q-SAFE is a platform, not only a paper." },
      { title: "Benchmarking Laboratory", body: "Reproducible measurements across hardware: latency, sizes, memory, CPU, bandwidth, reliability." },
      { title: "Developer SDK", body: "A developer integration interface so other systems can adopt post-quantum security through Q-SAFE." },
      { title: "Education & Simulation", body: "Q-SAFE Sim — educational quantum simulation that makes the threat and the defense understandable." },
      { title: "Open Publication", body: "Papers, datasets and an open-source prototype — results published openly, including the limits." },
    ],
  },
  fields: {
    kicker: "Research Fields",
    title: "Twenty fields, one framework",
    sub: "Post-quantum security is not a single topic. Q-SAFE's research spans twenty fields — from lattice mathematics to migration engineering. Filter them by family:",
    cats: ["All fields", "Foundations", "Cryptography", "Engineering", "Quantum Systems", "Systems"],
    items: [
      { a: "Classical Cryptography", b: "RSA, ECC, AES, SHA — the baselines everything is compared against", cat: "Foundations" },
      { a: "Quantum Computing", b: "Qubits, gates, superposition, circuits", cat: "Foundations" },
      { a: "Quantum Algorithms", b: "Shor's and Grover's algorithms — the threat and the yardstick", cat: "Foundations" },
      { a: "Lattice Cryptography", b: "Learning With Errors, module lattices — the math under ML-KEM & ML-DSA", cat: "Cryptography" },
      { a: "Hash-Based Cryptography", b: "Digital signature constructions — the math under SLH-DSA", cat: "Cryptography" },
      { a: "Post-Quantum Cryptography", b: "KEMs, signatures, key management — the core of Q-SAFE", cat: "Cryptography" },
      { a: "Hybrid Cryptography", b: "Classical + PQC integration for safe, gradual transitions", cat: "Cryptography" },
      { a: "Crypto-Agility", b: "The flexibility to change algorithms as standards evolve", cat: "Engineering" },
      { a: "Quantum Key Distribution", b: "Separate quantum communication research track", cat: "Quantum Systems" },
      { a: "Security Engineering", b: "Threat modeling and verification", cat: "Engineering" },
      { a: "Network Security", b: "TLS and secure communications, post-quantum handshakes", cat: "Systems" },
      { a: "Performance Research", b: "CPU, memory, latency, bandwidth — the benchmarking science", cat: "Engineering" },
      { a: "Key Management", b: "Secure randomness, key storage, rotation and versioning", cat: "Engineering" },
      { a: "Digital Signatures", b: "ML-DSA & SLH-DSA vs classical signatures — signing and verification", cat: "Cryptography" },
      { a: "Migration Engineering", b: "Discovery, inventory (CBOM) and transition planning per NIST IR 8547", cat: "Systems" },
      { a: "Side-Channel & Implementation Security", b: "Timing, leakage and implementation errors — 'quantum-resistant' is never 'unbreakable'", cat: "Engineering" },
      { a: "Formal Verification", b: "Provable security, correctness testing and reproducible validation", cat: "Foundations" },
      { a: "Quantum Networking", b: "Quantum communication networks beyond point-to-point QKD", cat: "Quantum Systems" },
      { a: "AI-Assisted Security", b: "AI & cybersecurity simulations — asset discovery and assessment support", cat: "Systems" },
      { a: "Standards & Compliance", b: "NIST FIPS 203/204/205, transition guidance and audit readiness", cat: "Systems" },
    ],
    note: "post-quantum security is a whole field of fields, and Q-SAFE researches across all of them.",
  },
  algorithms: {
    kicker: "Algorithms",
    title: "The standards Q-SAFE is built on",
    sub: "NIST published the first three finalized post-quantum standards on 13 August 2024. ML-KEM is not used to encrypt large files directly — the shared secret it establishes feeds a key-derivation mechanism and authenticated symmetric encryption. And 'quantum-resistant' never means guaranteed unbreakable: implementation errors, side-channel attacks and future cryptanalysis remain real risks.",
    rows: [
      { a: "ML-KEM", b: "FIPS 203 — shared secret key establishment", tag: "PQC standard" },
      { a: "ML-DSA", b: "FIPS 204 — digital signatures", tag: "PQC standard" },
      { a: "SLH-DSA", b: "FIPS 205 — hash-based digital signatures", tag: "PQC standard" },
      { a: "AES-256", b: "FIPS 197 — symmetric data encryption", tag: "Symmetric" },
      { a: "SHA-384 / 512", b: "FIPS 180-4 — cryptographic hashing", tag: "Symmetric" },
      { a: "RSA", b: "Comparative research baseline", tag: "Classical" },
      { a: "ECDH", b: "Key establishment comparison baseline", tag: "Classical" },
      { a: "ECDSA", b: "Signature comparison baseline", tag: "Classical" },
    ],
    threats: [
      { name: "RSA / ECC", level: "Quantum-vulnerable", body: "Serious future risk from large-scale quantum computers running Shor's algorithm against the underlying mathematics." },
      { name: "AES-256", level: "Symmetric security", body: "A strong symmetric key size that holds up when quantum search threats (Grover's algorithm) are taken into account." },
      { name: "ML-KEM", level: "Post-quantum standard", body: "Designed for quantum-resistant key establishment — the replacement path for vulnerable key exchange." },
      { name: "ML-DSA / SLH-DSA", level: "Post-quantum standards", body: "Designed for quantum-resistant digital signatures, in lattice-based and hash-based constructions." },
    ],
  },
  modules: {
    kicker: "The Platform",
    title: "Thirteen proposed modules",
    sub: "Q-SAFE is designed as more than a paper — a modular research platform. These names and modules are proposed; their implementation is not yet verified.",
    rows: [
      { a: "Q-SAFE Discover", b: "Cryptographic asset inventory" },
      { a: "Q-SAFE Assess", b: "Quantum-readiness assessment" },
      { a: "Q-SAFE Crypto", b: "Experimental cryptography engine" },
      { a: "Q-SAFE Bench", b: "Algorithm benchmarking" },
      { a: "Q-SAFE Vault", b: "Experimental encrypted file protection" },
      { a: "Q-SAFE Sign", b: "Digital signatures and verification" },
      { a: "Q-SAFE Connect", b: "Secure communication experiments" },
      { a: "Q-SAFE Migrate", b: "PQC migration planning" },
      { a: "Q-SAFE Sim", b: "Educational quantum simulation" },
      { a: "Q-SAFE Monitor", b: "Security events and audit logs" },
      { a: "Q-SAFE SDK", b: "Developer integration interface" },
      { a: "Q-SAFE Lab", b: "Research experiment management" },
      { a: "Q-SAFE Dashboard", b: "Central management interface" },
    ],
    spotlights: [
      { title: "Discover — know what you run", body: "Identifies cryptographic dependencies inside authorized applications, repositories and infrastructure configurations. Output: detected algorithms, key sizes, certificates, dependencies, affected systems, migration priorities and a cryptographic bill of materials (CBOM)." },
      { title: "Crypto Engine — the experimental core", body: "Applications and the SDK call one cryptographic API with policy validation and algorithm selection across three lanes — Classical baselines, PQC (ML-KEM / ML-DSA) and Hybrid (classical + PQC) — over key management with secure randomness, storage, rotation and versioning, protecting data with authenticated encryption, signatures and integrity. The goal is not to invent a new algorithm: it is to integrate, compare and evaluate established implementations safely." },
      { title: "Vault — encrypted file protection, experimentally", body: "An experimental secure file storage system: encrypt and decrypt files, verify integrity, manage access permissions, test key rotation and inspect cryptographic metadata. Encrypted document sharing, secure backups and enterprise key management are future directions — and no real confidential customer data goes near it before an independent security review." },
      { title: "Sign — signatures under the microscope", body: "Digital signature research for software package signing, document authenticity, research paper integrity, digital certificates and secure audit records — comparing classical signatures directly against ML-DSA and SLH-DSA." },
      { title: "Connect — post-quantum communication", body: "Secure communication research: client–server key establishment, experimental post-quantum TLS integration, hybrid key establishment and encrypted communication — measuring handshake performance and network bandwidth overhead." },
    ],
  },
  assess: {
    kicker: "Q-SAFE Assess",
    title: "Quantum readiness, as a concept",
    sub: "Assess will help an organization determine how prepared it is for quantum migration. The model below is the blueprint's own worked example.",
    toolTitle: "Q-SAFE Quantum Readiness — interactive concept",
    toolBody:
      "An example assessment model from the blueprint — not a validated security rating. Move the sliders to explore how the model behaves; in real research, the scoring weights must be justified through evidence, expert review and validation.",
    defaults: [
      { label: "Quantum-vulnerable cryptography", value: 70 },
      { label: "Cryptographic inventory coverage", value: 50 },
      { label: "Crypto-agility capability", value: 30 },
      { label: "PQC migration progress", value: 20 },
    ],
  },
  bench: {
    kicker: "Q-SAFE Bench",
    title: "The benchmarking laboratory",
    sub: "Benchmarking is the most important scientific component. Experiments repeat across multiple hardware configurations, documenting median and p95 latency, variability, software versions, hardware details and raw datasets — and KEMs are compared within KEM use cases, signature schemes within signature use cases.",
    rows: [
      { a: "Key generation", b: "Execution time" },
      { a: "Encapsulation", b: "Latency" },
      { a: "Decapsulation", b: "Latency and correctness" },
      { a: "Signature generation", b: "Execution time" },
      { a: "Signature verification", b: "Verification time" },
      { a: "Public / private keys", b: "Size in bytes" },
      { a: "Ciphertext / signatures", b: "Size in bytes" },
      { a: "Memory usage", b: "RAM consumption" },
      { a: "Processor usage", b: "CPU utilization" },
      { a: "Network", b: "Handshake and bandwidth overhead" },
      { a: "Scalability", b: "Concurrent operation performance" },
      { a: "Reliability", b: "Failure rates and correctness" },
    ],
    chartTitle: "Example benchmark visualization",
    chartBody:
      "Illustrative latency index — these are not actual experimental results. A lower index means faster execution in this hypothetical example; real measurements will replace it once experiments run.",
    latency: [
      { label: "Classical baseline", value: 100 },
      { label: "PQC configuration A", value: 125 },
      { label: "PQC configuration B", value: 160 },
      { label: "Hybrid configuration", value: 190 },
    ],
  },
  migration: {
    kicker: "Q-SAFE Migrate",
    title: "The eight-step migration system",
    sub: "The proposed framework for preparing existing systems for future cryptography, aligned with NIST IR 8547 transition guidance.",
    steps: [
      { step: "Discovery", body: "Identify existing cryptographic assets." },
      { step: "Inventory", body: "Document algorithms, certificates and dependencies." },
      { step: "Risk Assessment", body: "Prioritize sensitive data and vulnerable systems." },
      { step: "Migration Planning", body: "Identify compatible replacements and dependencies." },
      { step: "Experimental Integration", body: "Integrate PQC in an isolated test environment." },
      { step: "Validation", body: "Test security, correctness and interoperability." },
      { step: "Controlled Deployment", body: "Deploy approved configurations gradually." },
      { step: "Continuous Monitoring", body: "Monitor standards and dependencies." },
    ],
  },
  stack: {
    kicker: "Research Stack",
    title: "Tools of the laboratory",
    rows: [
      { a: "Python", b: "Research, automation, experiments" },
      { a: "C / C++", b: "Cryptographic library integration" },
      { a: "Rust", b: "Future secure systems development" },
      { a: "FastAPI", b: "Research platform APIs" },
      { a: "React + TypeScript", b: "Dashboard" },
      { a: "PostgreSQL", b: "Research metadata" },
      { a: "NumPy", b: "Numerical computation" },
      { a: "Pandas", b: "Experimental data analysis" },
      { a: "Matplotlib", b: "Research graphs" },
      { a: "Jupyter Notebook", b: "Reproducible experiments" },
      { a: "Qiskit", b: "Quantum circuit simulation" },
      { a: "PennyLane", b: "Quantum computing experiments" },
      { a: "liboqs", b: "PQC experimentation (Open Quantum Safe)" },
      { a: "OpenSSL", b: "Cryptographic integration" },
      { a: "Docker", b: "Reproducible research environments" },
      { a: "GitHub", b: "Source control and open research" },
      { a: "LaTeX", b: "Research paper writing" },
    ],
    folderTitle: "Proposed project structure",
    folderTree: `Q-SAFE/
├── README.md · LICENSE · SECURITY.md
├── RESEARCH_PROPOSAL.md · ROADMAP.md
├── research/
│   ├── literature-review/ · references/ · methodology/
│   ├── hypotheses/ · notebooks/ · research-paper/
├── crypto-engine/
│   ├── classical/ · post-quantum/ · hybrid/
│   ├── providers/ · key-management/
├── modules/
│   ├── crypto-discovery/ · risk-assessment/ · benchmarking/
│   ├── secure-vault/ · digital-signatures/ · secure-connect/
│   ├── quantum-simulation/ · migration/
├── experiments/
│   ├── configurations/ · datasets/ · raw-results/
│   ├── processed-results/ · visualizations/
├── backend/  (api/ · services/ · models/ · security/)
├── frontend/ (components/ · pages/ · dashboards/ · services/)
├── sdk/      (python/ · documentation/)
├── tests/    (correctness/ · integration/ · performance/ · security/)
├── docs/     (architecture/ · api-reference/ · threat-model/ · user-guides/)
└── deployment/ (docker/ · ci-cd/)`,
  },
  paper: {
    kicker: "The Research Paper",
    title: "Twenty chapters, evidence first",
    sub: "Implementing NIST algorithms alone is not an original scientific contribution — existing libraries and migration projects already do that. Q-SAFE's potential originality lies in integrating automated cryptographic discovery, explainable migration scoring, reproducible benchmarking and crypto-agile architecture into one experimentally validated framework. Actual novelty will be established after the literature review.",
    chapters: [
      "Abstract — research summary",
      "Introduction — the quantum cybersecurity problem",
      "Background — classical and quantum cryptography",
      "Problem Statement — existing migration challenges",
      "Literature Review — existing studies and solutions",
      "Research Gap — an unresolved, evidence-supported problem",
      "Research Questions — what is being investigated",
      "Proposed Framework — the Q-SAFE architecture",
      "Methodology — experimental research design",
      "Implementation — the software prototype",
      "Experimental Setup — hardware, libraries and datasets",
      "Results — actual measurements",
      "Comparative Analysis — baseline vs proposed approach",
      "Security Analysis — threat model and limitations",
      "Discussion — interpretation of findings",
      "Limitations — research boundaries",
      "Future Work — further research opportunities",
      "Conclusion — evidence-supported conclusions",
      "References — verified scientific citations",
      "Appendices — code, configurations and datasets",
    ],
    questions: [
      { id: "RQ1", body: "What are the performance trade-offs between classical and post-quantum algorithms?" },
      { id: "RQ2", body: "What impact do hybrid cryptographic configurations have on latency and bandwidth?" },
      { id: "RQ3", body: "How much does a crypto-agile architecture reduce the engineering effort of algorithm migration?" },
      { id: "RQ4", body: "How accurately can automated cryptographic inventory tools identify vulnerable dependencies?" },
      { id: "RQ5", body: "What are the practical challenges of PQC integration in resource-constrained systems?" },
      { id: "RQ6", body: "Can a reproducible, risk-based framework improve migration priorities?" },
    ],
  },
  roadmap: {
    kicker: "Research Roadmap",
    title: "Twelve months to a paper, then beyond",
    sub: "An estimated part-time roadmap — not a guaranteed completion schedule.",
    items: [
      { when: "Months 1–2", title: "Foundation & Literature Review", body: "Python, cryptography, mathematics, quantum fundamentals, existing research." },
      { when: "Month 3", title: "Research Environment", body: "Repositories, isolated laboratory, libraries, test vectors and baseline experiments." },
      { when: "Month 4", title: "PQC Benchmarking", body: "ML-KEM, ML-DSA, SLH-DSA and classical comparisons." },
      { when: "Months 5–6", title: "Q-SAFE Core", body: "Crypto-agile abstraction, key management experiments and asset discovery." },
      { when: "Months 7–8", title: "Research Dashboard", body: "APIs, dashboard, benchmark visualization and migration assessment." },
      { when: "Months 9–10", title: "Security & Validation", body: "Correctness, interoperability, repeatability and independent review." },
      { when: "Months 11–12", title: "Research Publication", body: "Paper submission, reproducible datasets, technical documentation and open-source prototype." },
      { when: "Year 2+", title: "Advanced R&D", body: "Enterprise pilots, broader protocol integrations and further scientific research." },
    ],
  },
  resources: {
    kicker: "Research Resources",
    title: "Where the research reads",
    rows: [
      { a: "NIST PQC Project", b: "Official standards and research" },
      { a: "NIST IR 8547", b: "Transition guidance" },
      { a: "Open Quantum Safe", b: "Research libraries (liboqs)" },
      { a: "Qiskit", b: "Quantum programming" },
      { a: "PennyLane", b: "Quantum computing research" },
      { a: "arXiv", b: "Scientific preprints" },
      { a: "IACR ePrint", b: "Cryptography research" },
      { a: "Google Scholar", b: "Literature review" },
      { a: "IEEE Xplore", b: "Engineering research" },
      { a: "Zenodo", b: "Research artifacts and datasets" },
    ],
    note: "Q-SAFE also has a proposed dashboard concept — a desktop research interface for assets, readiness, benchmarks and migration status. Its demonstration data would be fictional, so this panel shows the real blueprint instead of a mock dashboard.",
  },
  programs: {
    kicker: "Flagship Programs",
    title: "Four programs carry the initiative",
    sub: "From the A–Z Master Blueprint V3: the program portfolio Q-SAFE is organized around. All four are targets today — structured, scoped, and waiting on the research roadmap above.",
    items: [
      { name: "QuantumShield", body: "An educational migration-readiness framework and prototype: inventory your cryptography, understand your exposure, plan the move to post-quantum standards. It teaches and guides — it is NOT a certified scanner, and it issues no security certification of any kind.", tag: "Flagship · Educational framework" },
      { name: "AI Defense Lab", body: "Defensive AI evaluations and controlled educational experiments — trustworthy monitoring, explainability and honest evaluation of AI-assisted security tools.", tag: "Flagship · Defensive AI" },
      { name: "Trusted Systems Initiative", body: "Secure application design and engineering prototypes: access control, privacy, resilient architecture and secure software design, studied in the open.", tag: "Flagship · Secure systems" },
      { name: "Research Methods Program", body: "Study protocols, evidence records, review workflow and publication preparation — the cross-cutting discipline that keeps every other program honest.", tag: "Flagship · Methods & evidence" },
    ],
  },
  methodology: {
    kicker: "Methodology",
    title: "Question → protocol → experiment → evidence → review → publication",
    sub: "Every Q-SAFE study, in every program, walks the same six steps. It is the Research Methods Program applied to everything — and it is why a Q-SAFE claim can be checked.",
    steps: [
      { step: "Question", body: "A scoped, falsifiable research question" },
      { step: "Protocol", body: "A versioned protocol, written before the experiment" },
      { step: "Experiment", body: "Controlled runs in a reproducible environment" },
      { step: "Evidence", body: "Raw data and provenance recorded, never replaced" },
      { step: "Review", body: "Internal review against the protocol, limits stated" },
      { step: "Publication", body: "Attributed public output — negative results included" },
    ],
  },
  challenges: {
    kicker: "The Honest Edges",
    title: "Challenges, labs & publications",
    sub: "The parts of a research initiative that are easiest to decorate — kept plain here instead.",
    items: [
      { title: "Proposals ≠ executed studies", body: "Most of Q-SAFE today is proposal. The discipline of this initiative is keeping the two in separate, clearly labelled records — a proposal is never written up as a result." },
      { title: "No fabricated results", body: "There are no benchmark numbers, readiness scores or security claims here that came from real experiments — the worked examples in this blueprint are labelled illustrative, every time." },
      { title: "Resource-constrained reality", body: "Q-SAFE is founder-led and part-time. Its twelve-month roadmap is an estimate, and its scope is deliberately defensive: migration, benchmarking, education." },
    ],
    labsTitle: "Labs",
    labsBody:
      "The interactive pieces in this blueprint — the readiness concept and the example latency chart — are educational simulations. They demonstrate how Q-SAFE will think, not what it has measured. A simulation is never a certified result, and no lab here issues any security certification.",
    pubsTitle: "Publications",
    pubsBody:
      "None yet — and this panel will not invent any. The first publication appears here only when a real study has walked all six methodology steps, with its authors, date and limitations attached.",
  },
  months: {
    kicker: "The Year, Month by Month",
    title: "Month 1 to Month 12 — exactly what happens when",
    sub: "The grouped roadmap above, unfolded. Each month has one job; the paper comes last because the evidence must exist first.",
    items: [
      { m: "Month 1", t: "Foundations I", b: "Python for research, cryptography mathematics, and how classical systems (RSA, ECC, AES) actually work." },
      { m: "Month 2", t: "Foundations II", b: "Quantum fundamentals and the literature review — what the field has already proven, and where the gaps are." },
      { m: "Month 3", t: "Research Environment", b: "Repositories, an isolated laboratory, libraries (liboqs), test vectors and the first baseline experiments." },
      { m: "Month 4", t: "PQC Benchmarking", b: "ML-KEM, ML-DSA and SLH-DSA measured against classical baselines — latency, sizes, memory, honestly recorded." },
      { m: "Month 5", t: "Q-SAFE Core I", b: "The crypto-agile abstraction: one API, three lanes (classical, PQC, hybrid), policy validation." },
      { m: "Month 6", t: "Q-SAFE Core II", b: "Key management experiments and automated cryptographic discovery (the CBOM inventory)." },
      { m: "Month 7", t: "Research Dashboard I", b: "APIs and the dashboard shell: assets, readiness and benchmark results in one research interface." },
      { m: "Month 8", t: "Research Dashboard II", b: "Benchmark visualization and the migration assessment flow, end to end on real experiment data." },
      { m: "Month 9", t: "Security & Validation I", b: "Correctness and interoperability testing; every claim re-checked against its protocol." },
      { m: "Month 10", t: "Security & Validation II", b: "Repeatability runs and independent review — results that cannot be repeated do not ship." },
      { m: "Month 11", t: "Research Publication I", b: "The paper: twenty chapters written from the evidence, datasets prepared for open release." },
      { m: "Month 12", t: "Research Publication II", b: "Paper submission, reproducible datasets published, technical documentation and the open-source prototype." },
    ],
    year2: {
      kicker: "Year 2 and beyond",
      title: "Advanced R&D",
      body: "Enterprise pilots with real organizations, broader protocol integrations (post-quantum TLS in production-like settings), the SDK in other teams' hands, and the second generation of studies — each one still walking question → protocol → experiment → evidence → review → publication.",
    },
    vision: {
      kicker: "The Five-Year Vision",
      title: "A name researchers trust",
      body: "Within five years, Q-SAFE aims to be a recognized open research initiative in post-quantum security: published papers with reproducible data, a migration framework real teams use, an SDK developers build on, and a community of researchers and collaborators around it — grown from one founder's desk in Bahawalpur, without ever decorating a result it did not earn. This is a vision, labelled as one.",
    },
  },
  hiring: {
    kicker: "Hiring · Planned",
    title: "Who Q-SAFE will hire — when hiring opens",
    sub: "Q-SAFE is founder-led today and hiring has NOT opened: no position below is filled, no person is named, and no offer exists. These are the planned roles the initiative will grow into, in the order the roadmap needs them. When a role genuinely opens, it will be announced here and applications will come through the one UniEraX contact form.",
    badge: "All roles · Planned — not open yet",
    roles: [
      { r: "Post-Quantum Cryptography Researcher", b: "Leads the PQC studies: ML-KEM / ML-DSA / SLH-DSA experiments, protocols and the research paper." },
      { r: "Cryptography Engineer", b: "Builds the crypto-agile engine and key management — classical, PQC and hybrid lanes, safely integrated." },
      { r: "Benchmarking & Performance Engineer", b: "Owns the Bench laboratory: reproducible measurements, datasets and visualizations." },
      { r: "Security Researcher (Implementation)", b: "Side-channel and implementation security: timing, leakage and the errors that make 'quantum-resistant' fail in practice." },
      { r: "Migration Engineer", b: "Builds Discover and Migrate: cryptographic inventory (CBOM), readiness assessment and transition planning." },
      { r: "Quantum Simulation Developer", b: "Builds Q-SAFE Sim — the educational simulations that make the threat and the defense understandable." },
      { r: "SDK & Platform Developer", b: "Turns the research platform into a developer SDK other systems can adopt." },
      { r: "Research Writer & Documentation Lead", b: "Papers, documentation and open publication — every claim sourced, every limit stated." },
      { r: "Research Intern / Collaborator", b: "Scoped studies under a senior protocol: literature, experiments and lab notes — the community's front door." },
    ],
  },
  governance: {
    kicker: "Governance",
    title: "The rules Q-SAFE works under",
    sub: "Five short policies govern this initiative and this website. They are written for this site specifically — read the one you need.",
    reportedNote:
      "One real number, labelled as what it is: 49/49 Q-Safe backend Vitest checks were reported passed in the founder's local reports (9 test files — simulation, CMS, validation, RBAC). Reported, not independently verified.",
  },
};
