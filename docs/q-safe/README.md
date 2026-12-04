# Q-SAFE — Quantum-Safe AI Cybersecurity Research

> **Securing Intelligence Beyond the Quantum Era.**

An open, international research platform and engineering initiative focused on post-quantum cryptographic agility, fault-tolerant quantum threat modeling, and certified defensive artificial intelligence boundaries.

---

## 🔬 Core Mission & Principles

As quantum computing approaches fault-tolerant thresholds, classical public-key cryptography (RSA, ECC, Diffie-Hellman) faces algorithmic obsolescence under Shor's algorithm. Concurrently, mission-critical artificial intelligence models are increasingly vulnerable to adversarial model evasion, quantum-accelerated inversion, and data poisoning.

**Q-SAFE establishes verifiable cryptographic agility and provably robust defensive boundaries before quantum supremacy undermines global digital privacy.**

### Strict Scientific Demarcation
In accordance with academic research integrity standards, Q-SAFE strictly delineates:
1. **Tier 01: Proposed Frameworks** — Theoretical architectures, mathematical specs, and provable bounds under peer evaluation.
2. **Tier 02: Educational Simulations** — Air-gapped interactive sandboxes (such as the Bloch Sphere and NISQ noise models) designed for pedagogical exploration.
3. **Tier 03: Verified Benchmarks** — Formally verified cryptographic implementations with reproducible cycle-count telemetry and open datasets.

---

## 🛠️ Technology Architecture

### Frontend (Client)
- **Framework:** React 18 with Vite
- **Language:** JavaScript & JSX
- **Styling:** Tailwind CSS with custom scientific tokens (Dark/Light mode support)
- **Routing:** React Router v6 (18 complete views, zero placeholders)
- **State & Query Layer:** TanStack Query (`@tanstack/react-query`) with automatic cache management
- **3D & Visualization:** Three.js, React Three Fiber, Drei, custom SVG Bloch sphere and network topology graphics
- **Motion & Interactions:** Framer Motion and GSAP
- **Icons:** Lucide React

### Backend (Server)
- **Runtime & Gateway:** Node.js (ES6+ Modules) & Express.js
- **Database & Auth:** Supabase PostgreSQL 15+ & Supabase Auth (with zero-lockout in-memory repository fallback)
- **Validation:** Zod mathematical and schema validation
- **Defensive Security:** Helmet HTTP headers, CORS origin protection, Express Rate Limiting
- **Testing:** Vitest v5.1.1 & Supertest (18 automated assertions, 100% pass rate)

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js `v18.0.0` or higher
- npm `v9.0.0` or higher

### Installation
```bash
# Clone the repository
git clone https://github.com/q-safe-research/q-safe.git
cd "q safe"

# Install client dependencies
npm --prefix client install

# Install server dependencies
npm --prefix server install
```

### Running Locally
You can run client and server independently:

```bash
# Terminal 1: Backend API Server (http://localhost:5000)
npm --prefix server run dev

# Terminal 2: Frontend Client (http://localhost:5173)
npm --prefix client run dev
```

### Running Automated Backend Tests
```bash
npm --prefix server test
```

### Building for Production
```bash
npm --prefix client run build
```

---

## 📚 Technical Documentation Directory

| Document | Description |
| :--- | :--- |
| [PHASE_03_COMPLETION.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/PHASE_03_COMPLETION.md) | Phase 03 Executive Summary and completion report |
| [BACKEND_ARCHITECTURE.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/BACKEND_ARCHITECTURE.md) | Multi-tier backend architecture, services, repositories |
| [DATABASE_SCHEMA.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/DATABASE_SCHEMA.md) | 18 PostgreSQL tables, column types, constraints |
| [DATABASE_ERD.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/DATABASE_ERD.md) | Relational entity-relationship diagrams (Mermaid) |
| [API_DOCUMENTATION.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/API_DOCUMENTATION.md) | Complete RESTful specification for `/api/v1/*` |
| [SUPABASE_SETUP.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/SUPABASE_SETUP.md) | Supabase project configuration, SQL migration guide |
| [AUTHENTICATION_GUIDE.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/AUTHENTICATION_GUIDE.md) | Supabase Auth, JWT Bearer tokens, RBAC roles |
| [RLS_POLICIES.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/RLS_POLICIES.md) | Row Level Security policies across public and admin tiers |
| [STORAGE_GUIDE.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/STORAGE_GUIDE.md) | Buckets for whitepapers, datasets, and media assets |
| [BACKEND_TEST_REPORT.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/BACKEND_TEST_REPORT.md) | Vitest test suite execution logs and assertions |
| [SECURITY_REPORT.md](file:///c:/Users/muhmmad%20zeshan%20zahid/OneDrive/Desktop/q%20safe/SECURITY_REPORT.md) | Defensive application security audit & OWASP mitigations |

---

## 🗺️ Complete Route Directory

| Route Path | View / Module | Classification |
| :--- | :--- | :--- |
| `/` | **Homepage** (12-Section Cinematic Architecture) | Public |
| `/about` | **Institutional Mission & Principles** | Public |
| `/research` | **Research Matrix & Focus Tracks** | Public |
| `/research/:id` | **Research Track Dossier & Formulations** | Public Detail |
| `/publications` | **Publications & Preprints Catalog** | Public |
| `/publications/:id` | **Publication Reader, DOI & BibTeX Citation** | Public Detail |
| `/quantum-lab` | **Quantum Cryptanalysis & Bloch Sphere Lab** | Interactive Lab |
| `/ai-security-lab` | **AI Security & Adversarial Perturbation Lab** | Interactive Lab |
| `/projects` | **Open-Source Prototypes & Toolchains** | Public |
| `/projects/:id` | **Prototype Specifications & System Invariants** | Public Detail |
| `/roadmap` | **Phase 01–04 Strategic Milestones** | Public |
| `/insights` | **Scientific Commentary & Editorial Analysis** | Public |
| `/insights/:id` | **In-Depth Technical Teardown Reader** | Public Detail |
| `/researchers` | **Working Groups & Academic Governance** | Public |
| `/collaborate` | **Call for Scientific Proposals & Submissions** | Public Form |
| `/contact` | **Encrypted Advisory Channel & PGP Keyring** | Public Form |
| `/search` | **Cross-Matrix Keyword Query Engine** | Public Search |
| `/admin` | **Administration Console (15 Sub-Modules)** | Internal Demo / Admin |
| `*` | **State Collapsed 404 Node** | Fallback |

---

## 🛡️ License & Ethics Notice

All cryptographic research and cybersecurity demonstrations hosted on Q-SAFE are exclusively defensive, educational, and unclassified. Released under the Apache 2.0 / MIT Open Research License.
