// The complete UniEraX strategy & engineering blueprint — from the
// founder's own document "UniEraX Complete Ecosystem Strategy & Roadmap"
// (Roman Urdu edition, 1 December 2026), rendered in professional English.
//
// Honesty rule carried from the document itself: this is a planning
// blueprint — recommendations and proposed architecture, NOT
// implementation evidence. The 150 agents, the 38 own APIs and every
// proposed capability are planning scope until each item is implemented
// and verified. Statuses everywhere follow the document's own scale:
// planned / prototype / tested / production.

import { useState } from "react";
import { Evidence } from "./shared";
import type { PageKey } from "./home-blocks";

/* ---------------- shared bits ---------------- */

function Head({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <p className="u-kicker text-[#e5c453]">{kicker}</p>
      <h2 className="u-h2 mt-2 text-white">{title}</h2>
      {children ? (
        <div className="mt-3 body-copy">{children}</div>
      ) : null}
    </div>
  );
}

function PlannedNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass-gold flex flex-wrap items-center gap-2 rounded-2xl p-5">
      <Evidence kind="target" />
      <p className="min-w-0 flex-1 body-copy">{children}</p>
    </div>
  );
}

const chip =
  "rounded-full border border-[rgba(255,195,0,0.3)] bg-[rgba(255,195,0,0.06)] px-3.5 py-1.5 text-xs font-bold";

/* ---------------- 1. positioning ---------------- */

const PILLARS = [
  {
    name: "Affordable Intelligence",
    meaning: "Useful AI capability with compute and API cost under control.",
    proof: "Per-task cost tracking, local inference options, model routing.",
  },
  {
    name: "Local-first AI",
    meaning: "Private data and inference stay local or self-hosted wherever feasible.",
    proof: "Local model execution, offline-friendly workflows, clear sync controls.",
  },
  {
    name: "Connected Ecosystem",
    meaning: "Products share identity, permissions and selected services.",
    proof: "Single sign-on, shared billing/licensing, documented internal APIs.",
  },
  {
    name: "Specialized Agents",
    meaning: "Role-based agents with defined tools and permissions.",
    proof: "Task logs, evaluations, approvals, bounded tool access.",
  },
  {
    name: "Research-driven Innovation",
    meaning: "Scientific research and engineering supported through Q-Safe.",
    proof: "Reproducible experiments, references, benchmark methodology.",
  },
];

const NON_GOALS = [
  "Training our own foundation model from scratch",
  "Running all 150 agents simultaneously",
  "Separate infrastructure for every product",
  "Forcing every feature into a 3D interface",
];

/* ---------------- 2. Intelligence Core ---------------- */

const CORE_MODULES = [
  { name: "Model Router", job: "Selects the local or approved hosted model that fits each task.", controls: "Allowed model list · fallback · cost limits" },
  { name: "Agent Orchestrator", job: "Routes tasks into agents and workflows.", controls: "Timeouts · retries · maximum steps" },
  { name: "Knowledge Engine", job: "Retrieves approved documents and product knowledge.", controls: "Source tracking · tenant isolation" },
  { name: "Memory Engine", job: "Maintains user and project context in a controlled way.", controls: "Consent · retention · edit/delete policy" },
  { name: "Tool Registry", job: "Defines the tools and schemas available to agents.", controls: "Allowlist · scoped permissions" },
  { name: "Workflow Engine", job: "Runs event-based and scheduled workflows.", controls: "Idempotency · pause/resume · audit" },
  { name: "Permission Engine", job: "Enforces access boundaries for agents and users.", controls: "Least privilege · role checks" },
  { name: "Evaluation Engine", job: "Measures outputs and task success.", controls: "Test datasets · scoring · human review" },
  { name: "Audit Engine", job: "Records actions, approvals and errors.", controls: "Tamper-aware logs · retention rules" },
  { name: "Cost Intelligence", job: "Tracks inference, storage and task costs.", controls: "Budget caps · alerts · usage reports" },
];

const LIFECYCLE = [
  "Request",
  "Policy check",
  "Task creation",
  "Agent selection",
  "Tool permission check",
  "Execution",
  "Evaluation",
  "Approval (if needed)",
  "Result",
  "Audit log",
];

const LOCAL_FIRST = [
  "Local inference is the default option whenever model quality and hardware allow.",
  "Use a smaller model when it delivers acceptable quality — never send every request to the largest model.",
  "Sensitive data goes to an external provider only after data policy and user consent are applied.",
  "A fallback provider is used only inside the configured policy and budget.",
  "Model output is never treated as trusted code or verified fact — validation and evaluation are mandatory.",
];

/* ---------------- 3. shared platform services ---------------- */

const SHARED_SERVICES = [
  { name: "UniEraX Identity", gives: "Accounts, login, MFA, roles, sessions and single sign-on." },
  { name: "Developer Hub", gives: "API documentation, SDKs, API keys and integration guides." },
  { name: "Cloud / Local Sync", gives: "Approved data sync between local and hosted environments." },
  { name: "Design System", gives: "Shared components, typography, colours, accessibility and interaction patterns." },
  { name: "Observability", gives: "Logs, traces, metrics, error reports and service health." },
  { name: "Security Centre", gives: "Access review, secrets, audit records and security status." },
  { name: "Research Hub", gives: "Papers, datasets, experiments, citations and collaboration." },
  { name: "Update Centre", gives: "Release notes, versions, update checks and rollback guidance." },
  { name: "Licensing & Entitlements", gives: "Plans, feature access, seat limits and licence validation." },
  { name: "Notification Service", gives: "Email and in-app alerts, user preferences and delivery status." },
];

/* ---------------- 4. the 150-agent architecture ---------------- */

const DEPARTMENTS = [
  { name: "Leadership & Orchestration", range: "1–10", count: 10 },
  { name: "Research & Intelligence", range: "11–25", count: 15 },
  { name: "Lead Generation & Sales", range: "26–45", count: 20 },
  { name: "Marketing & Content", range: "46–65", count: 20 },
  { name: "Web & Product Development", range: "66–90", count: 25 },
  { name: "AI Automation & Engineering", range: "91–105", count: 15 },
  { name: "SEO & Growth", range: "106–117", count: 12 },
  { name: "Design & Media", range: "118–130", count: 13 },
  { name: "Operations, Support & QA", range: "131–142", count: 12 },
  { name: "Finance, Legal & Security", range: "143–150", count: 8 },
];

const AGENT_METADATA = [
  "Unique ID, name, department and a clear objective",
  "Input/output schema and supported task types",
  "Allowed tools, data scopes and permission list",
  "Model preference, token/time limits and retry policy",
  "Approval requirement and prohibited actions",
  "Evaluation criteria, test cases and version",
  "Owner, and status: planned / prototype / tested / production",
];

const FIRST_TEN = [
  { name: "Main Orchestrator", job: "Classifies each task and routes it to an approved agent." },
  { name: "Research Agent", job: "Collects sources and builds an evidence-based research brief." },
  { name: "Knowledge Organiser", job: "Tags and indexes approved documents." },
  { name: "Lead Finder", job: "Organizes public business information in a policy-compliant way." },
  { name: "Website Auditor", job: "Produces a website issues and improvement report." },
  { name: "Content Strategist", job: "Drafts content ideas and calendars." },
  { name: "Coding Assistant", job: "Scoped code suggestions and implementation support." },
  { name: "Code Reviewer", job: "Diff review, bugs and maintainability findings." },
  { name: "QA Tester", job: "Test plans and test execution summaries." },
  { name: "Chief of Staff", job: "Summarizes project status, decisions and pending approvals." },
];

const AGENT_SCHEMA_CODE = `const agent = {
  id: "seo-auditor",
  name: "Technical SEO Auditor",
  department: "SEO & Growth",
  skills: ["technical-seo", "site-analysis", "report-writing"],
  tools: ["website-crawler", "seo-analyzer"],
  permissions: ["read-website", "create-report"],
  requiresApproval: true,
  status: "planned" // planned / prototype / tested / production
};`;

/* ---------------- 5. product feature recommendations ---------------- */

const BOS_FEATURES = [
  { name: "Business Digital Twin", does: "A visual model of branches, inventory and operations — 2D dashboard first, 3D later.", priority: "Later" },
  { name: "Predictive Business Intelligence", does: "Demand and trend forecasts from historical sales and stock data.", priority: "Later" },
  { name: "Voice Business Manager", does: "Voice reports and read-only queries; sensitive actions need confirmation.", priority: "Later" },
  { name: "Workflow Automation", does: "Low-stock alerts, invoice reminders, approvals and scheduled reports.", priority: "High" },
  { name: "Multi-Branch Intelligence", does: "Revenue, inventory and operations compared across branches.", priority: "Medium" },
  { name: "Industry Editions", does: "Retail, distribution, agency, education or service-business workflows on one common core.", priority: "High" },
];

const CREATOR_FEATURES = [
  { name: "AI Content Repurposing", value: "Short clips, captions and platform-specific drafts from one source video." },
  { name: "Smart Storyboard", value: "A structured overview of the video's scenes and key moments." },
  { name: "Subtitle Intelligence", value: "Transcription, timing, speaker labels and multilingual subtitle editing." },
  { name: "Brand Memory", value: "Approved fonts, colours, tone and reusable brand guidelines." },
  { name: "Podcast Intelligence", value: "Speaker segmentation and topic-based chapter suggestions." },
  { name: "Content Calendar", value: "Content ideas, status, deadlines and the publishing plan." },
  { name: "Thumbnail Studio", value: "Thumbnail concepts, text layout and export workflow." },
  { name: "Local Rendering", value: "Supported operations processed on the local machine." },
];

/* ---------------- 6. open-source stack ---------------- */

const STACK = [
  { layer: "Frontend", tech: "JavaScript · React · Vite", why: "Existing skill alignment and modular product UIs." },
  { layer: "3D / visualization", tech: "Three.js · React Three Fiber", why: "Selective product visualization; a performance budget is required." },
  { layer: "Core backend", tech: "Node.js · Express", why: "Product APIs, identity integration, marketplace and business logic." },
  { layer: "AI / research services", tech: "Python · FastAPI", why: "Model integration, data processing, research utilities." },
  { layer: "Database", tech: "PostgreSQL", why: "The main relational data store." },
  { layer: "Vector search", tech: "pgvector (initially)", why: "Avoids premature extra infrastructure." },
  { layer: "ORM", tech: "Prisma (Node services)", why: "Schema management and typed database access." },
  { layer: "AI runtime", tech: "Ollama / llama.cpp", why: "Local inference experiments and deployment options." },
  { layer: "Agent orchestration", tech: "LangGraph", why: "Stateful workflows and checkpoints." },
  { layer: "Media processing", tech: "FFmpeg · OpenCV", why: "The Creator Engine processing pipeline." },
  { layer: "Authentication", tech: "Keycloak (or a carefully designed auth service)", why: "Centralized identity; operational complexity is evaluated first." },
  { layer: "Testing", tech: "Vitest · Playwright · Pytest", why: "Unit, integration and end-to-end coverage." },
  { layer: "Deployment", tech: "Docker · GitHub Actions", why: "Repeatable builds and CI/CD." },
  { layer: "Monitoring", tech: "OpenTelemetry · Prometheus · Grafana", why: "Logs, traces and metrics." },
];

type ToolLink = { name: string; use: string; url?: string };
const TOOL_GROUPS: Array<{ title: string; tools: ToolLink[] }> = [
  {
    title: "AI & LLM infrastructure",
    tools: [
      { name: "Ollama", use: "Local model runtime — the easy entry point for local experimentation and developer setup.", url: "https://ollama.com/" },
      { name: "llama.cpp", use: "Quantized model inference — low-resource hardware and direct inference control.", url: "https://github.com/ggml-org/llama.cpp" },
      { name: "LangGraph", use: "Stateful agent workflows — orchestration, checkpoints and human-approval patterns.", url: "https://www.langchain.com/langgraph" },
      { name: "CrewAI", use: "Role-based agent teams for prototypes; avoid duplicate orchestration alongside LangGraph.", url: "https://www.crewai.com/" },
      { name: "LiteLLM", use: "Unified model gateway — normalizes multiple providers and usage controls.", url: "https://github.com/BerriAI/litellm" },
    ],
  },
  {
    title: "Database, search & storage",
    tools: [
      { name: "PostgreSQL", use: "Relational database — the primary system of record.", url: "https://www.postgresql.org/" },
      { name: "pgvector", use: "Vector similarity search — initial RAG/vector search can live inside PostgreSQL.", url: "https://github.com/pgvector/pgvector" },
      { name: "Redis", use: "Cache and ephemeral state — not a substitute for a durable queue.", url: "https://redis.io/" },
      { name: "Qdrant", use: "Vector database — evaluate at scale or for specialized vector use cases.", url: "https://qdrant.tech/" },
      { name: "Meilisearch", use: "Search — evaluate for marketplace and docs search.", url: "https://www.meilisearch.com/" },
      { name: "S3-compatible object storage", use: "Media and file storage — verify the maintained implementation and its licence in production." },
    ],
  },
  {
    title: "Workflow & automation",
    tools: [
      { name: "Temporal", use: "Durable long-running workflows, retries, recovery — a strong candidate for complex business workflows.", url: "https://temporal.io/" },
      { name: "Activepieces", use: "Integration automation for prototypes; licence and hosting terms reviewed first.", url: "https://www.activepieces.com/" },
      { name: "Apache Kafka", use: "Event streaming — not needed yet; adopt only when throughput and event scale justify it.", url: "https://kafka.apache.org/" },
      { name: "Custom task queue", use: "The UniEraX-specific job lifecycle — a database-backed queue is a valid MVP start." },
    ],
  },
  {
    title: "Creator Engine media tools",
    tools: [
      { name: "FFmpeg", use: "Transcoding, clipping, filters, audio/video pipeline — the core media building block.", url: "https://ffmpeg.org/" },
      { name: "whisper.cpp", use: "Local speech recognition — benchmark quality before relying on it.", url: "https://github.com/ggml-org/whisper.cpp" },
      { name: "faster-whisper", use: "Python transcription runtime — test performance and model compatibility.", url: "https://github.com/SYSTRAN/faster-whisper" },
      { name: "OpenCV", use: "Image/video computer vision — scene analysis and frame processing.", url: "https://opencv.org/" },
      { name: "Audacity", use: "Audio editing and analysis — manual audio workflow and quality checks.", url: "https://www.audacityteam.org/" },
    ],
  },
  {
    title: "Security, identity & monitoring",
    tools: [
      { name: "Keycloak", use: "Identity and access management — central login, roles and SSO.", url: "https://www.keycloak.org/" },
      { name: "OpenBao", use: "Secrets management — API keys and service secrets.", url: "https://openbao.org/" },
      { name: "OpenTelemetry", use: "Traces, metrics and logs instrumentation — cross-service observability.", url: "https://opentelemetry.io/" },
      { name: "Prometheus", use: "Metrics collection — service health and performance.", url: "https://prometheus.io/" },
      { name: "Grafana", use: "Dashboards and alerting — operational visibility.", url: "https://grafana.com/" },
      { name: "Trivy", use: "Container and dependency scanning — CI security checks.", url: "https://trivy.dev/" },
      { name: "OWASP ZAP", use: "Authorized web application testing — development and staging security testing.", url: "https://www.zaproxy.org/" },
    ],
  },
  {
    title: "Platform & delivery",
    tools: [
      { name: "Three.js", use: "3D rendering for selective product visualization.", url: "https://threejs.org/" },
      { name: "React Three Fiber", use: "React bindings for Three.js scenes.", url: "https://r3f.docs.pmnd.rs/" },
      { name: "FastAPI", use: "Python AI, research and media services.", url: "https://fastapi.tiangolo.com/" },
      { name: "Prisma", use: "Typed schema management for Node services.", url: "https://www.prisma.io/" },
      { name: "Vitest", use: "Unit and integration tests for the JS/TS codebase.", url: "https://vitest.dev/" },
      { name: "Playwright", use: "End-to-end browser testing.", url: "https://playwright.dev/" },
      { name: "Pytest", use: "Testing for Python services.", url: "https://pytest.org/" },
      { name: "Docker", use: "Repeatable builds and deployment packaging.", url: "https://www.docker.com/" },
      { name: "GitHub Actions", use: "CI/CD pipelines.", url: "https://github.com/features/actions" },
    ],
  },
];

const LICENCE_CHECKLIST = [
  "Record the exact version and licence of every dependency.",
  "Never treat AGPL, SSPL, source-available or custom licences as equal to permissive open-source licences.",
  "Check commercial distribution, SaaS use, modification and redistribution conditions separately.",
  "Generate an SBOM and track dependency updates.",
  "Verify the licences of third-party assets, fonts, icons, models and datasets too.",
];

/* ---------------- 7. skills & learning roadmap ---------------- */

const SKILL_LEVELS = [
  { level: "Level 1 · Core Engineering", skills: "Advanced JavaScript, React, Node/Express, Python, SQL, PostgreSQL, REST, auth, Git.", output: "A secure full-stack CRUD app with tests and deployment." },
  { level: "Level 2 · AI Engineering", skills: "LLM fundamentals, prompting, embeddings, RAG, vector search, quantization, routing, evaluation.", output: "Document Q&A with citations and measurable evaluation." },
  { level: "Level 3 · Agent Engineering", skills: "Tool calling, stateful workflows, task queues, memory, permissions, human-in-the-loop, MCP basics.", output: "One agent that executes a bounded task and records audit events." },
  { level: "Level 4 · Infrastructure", skills: "Linux, Docker, networking, CI/CD, backups, monitoring, database optimization, security basics.", output: "Repeatable deployment with logs, backups and health checks." },
  { level: "Level 5 · Specialization", skills: "ML, CV, NLP, audio, cryptography, PQC, quantum computing, research methods.", output: "A reproducible specialized prototype or research report." },
];

const SKILL_ORDER = [
  "Take JavaScript, React, Node and PostgreSQL to production quality first.",
  "Learn to build an AI service with Python and FastAPI.",
  "Build a practical prototype on RAG, embeddings and evaluation.",
  "Then implement tool calling, permissions and agent workflows.",
  "Add Docker, CI/CD, logs, backups and monitoring to every project.",
  "Keep cryptography and research methodology as a focused study track for Q-Safe.",
];

/* ---------------- 8. architecture & data boundaries ---------------- */

const ARCH_LAYERS = [
  { layer: "Public web & product UIs", resp: "Website, customer dashboards, admin interfaces.", rule: "The browser receives only the data it requires." },
  { layer: "Identity & access", resp: "Login, roles, sessions, SSO, tenant context.", rule: "Server-side authorization on every request." },
  { layer: "Core product APIs", resp: "Business OS, Creator and Marketplace domain logic.", rule: "Product and tenant boundaries enforced." },
  { layer: "AI services", resp: "Model routing, RAG, agent workflows.", rule: "Explicit data scope; prompt-injection controls." },
  { layer: "Storage", resp: "Relational data, media, documents, backups.", rule: "Encryption, retention and access policy." },
  { layer: "Observability", resp: "Logs, metrics, traces and audit.", rule: "No secrets or unnecessary personal data in logs." },
];

const MONOREPO = `unierax/
  apps/
    website/  admin/  business-os/  creator-engine/
    marketplace/  desktop-hub/
  services/
    core-api/  ai-gateway/  agent-orchestrator/
    research-api/  media-worker/
  packages/
    ui/  auth-client/  api-client/  shared-config/
  infrastructure/
    docker/  monitoring/  deployment/
  docs/
    architecture/  api/  security/  decisions/
  tests/
    integration/  e2e/`;

/* ---------------- 9. security, privacy & licensing ---------------- */

const RISKS = [
  { risk: "Agent over-permission", impact: "An agent could reach unauthorized data or actions.", mitigation: "Least privilege, tool allowlists, scoped tokens, approval gates." },
  { risk: "Prompt injection", impact: "Untrusted document or web content could mislead an agent.", mitigation: "Treat retrieved content as data; isolate instructions; validate tool calls." },
  { risk: "Cross-tenant leakage", impact: "One customer's data exposed to another.", mitigation: "Tenant-aware queries, authorization tests, storage isolation." },
  { risk: "Secret exposure", impact: "API keys or credentials could leak.", mitigation: "Secrets manager, rotation, redaction, no secrets in source control." },
  { risk: "Model hallucination", impact: "Incorrect reports or decisions.", mitigation: "Citations, confidence handling, evaluations, human review." },
  { risk: "Unbounded compute cost", impact: "Local/server resources overloaded, or bills grow.", mitigation: "Quotas, concurrency limits, timeouts, budget alerts." },
  { risk: "Dependency licence conflict", impact: "Commercial distribution restrictions.", mitigation: "Licence inventory and legal review before release." },
  { risk: "Weak backups", impact: "Data loss after a failure.", mitigation: "Automated backups and restore drills." },
  { risk: "Premature microservices", impact: "Operations and debugging complexity.", mitigation: "Modular monolith first; split only when justified." },
  { risk: "Overbuilt 3D UI", impact: "Slow pages and poor usability.", mitigation: "Performance budget, reduced-motion support, progressive enhancement." },
];

const SECURITY_BASELINE = [
  "MFA for privileged accounts; secure password and session handling.",
  "Role-based and tenant-aware server authorization.",
  "Input validation, rate limiting, and CSRF/CORS policy as appropriate.",
  "Encryption in transit; secure backup and secret handling.",
  "Dependency scanning, code review and security testing.",
  "Audit logs for privileged actions and approvals.",
  "Data retention, export and deletion policy.",
  "Incident response and recovery documentation.",
];

/* ---------------- 10. development roadmap ---------------- */

const PHASES = [
  { phase: "Phase 1 · Ecosystem Foundation", scope: "Website, identity, admin, PostgreSQL, design system, product navigation, audit basics.", exit: "Login and roles tested; core app deployed; backups and CI checks in place." },
  { phase: "Phase 2 · Intelligence Core MVP", scope: "Local model connection, model router, task records, first agent, tool registry, approvals.", exit: "One bounded task runs end-to-end, with logs, limits and approval evidence." },
  { phase: "Phase 3 · Marketplace MVP", scope: "One product listing, preview, customer account, secure download, licence and updates.", exit: "The customer lifecycle is tested from discovery to update." },
  { phase: "Phase 4 · Business OS MVP", scope: "One industry edition, core records, inventory/sales/reporting, permissions.", exit: "A realistic test workflow, data validation and user acceptance." },
  { phase: "Phase 5 · Creator Engine MVP", scope: "Import, transcription, clip selection, captions, export and project save.", exit: "A reliable media pipeline with test fixtures and performance data." },
  { phase: "Phase 6 · Q-Safe Research MVP", scope: "The Q-Safe research programme — its scope is founder-private and kept in the gated Research Panel.", exit: "A cited report, a reproducible experiment and peer review." },
  { phase: "Phase 7 · Ecosystem Expansion", scope: "More agents, developer hub, desktop hub, integrations and analytics.", exit: "Measured demand, a support process and stable operations." },
];

/* ---------------- 11. KPIs, testing & release criteria ---------------- */

const KPIS = [
  { area: "Business OS", metrics: "Task completion time, active businesses, inventory accuracy, report usage, support tickets." },
  { area: "Creator Engine", metrics: "Processing success rate, time per video minute, transcription quality, export success." },
  { area: "Q-Safe", metrics: "Reproducible experiments, reviewed reports, citation completeness, benchmark repeatability." },
  { area: "Marketplace", metrics: "Product page conversion, successful downloads, licence validation, update success." },
  { area: "Intelligence Core", metrics: "Task success rate, tool error rate, approval rate, latency, cost per completed task." },
];

const RELEASE_CHECKLIST = [
  "Requirements and acceptance criteria documented.",
  "Unit, integration and end-to-end tests pass.",
  "Authorization and tenant-isolation tests pass.",
  "Error handling, retries, timeouts and rate limits implemented.",
  "Logs, metrics and alerts available.",
  "Backup and restore process verified.",
  "Dependency licences and security scan reviewed.",
  "User documentation, changelog and rollback plan ready.",
];

const AI_EVAL_CHECKLIST = [
  "A representative test set and expected outputs defined.",
  "Source and citation checks for grounded answers.",
  "Tool use and permission boundary tests.",
  "Prompt injection and untrusted-input tests.",
  "Latency, token/compute usage and failure rate tracked.",
  "A human review path and escalation defined.",
];

/* ---------------- 12. backlog & founder decisions ---------------- */

const BACKLOG: Array<{ title: string; items: string[] }> = [
  {
    title: "Priority A — Foundation",
    items: [
      "Audit the existing codebase and current architecture.",
      "Create architecture decision records (ADRs).",
      "Shared authentication, role model and tenant boundaries.",
      "PostgreSQL schema and migration strategy.",
      "CI pipeline, tests, backups and audit logs.",
      "Product navigation and the shared design system.",
    ],
  },
  {
    title: "Priority B — Intelligence Core MVP",
    items: [
      "Model runtime adapter (local first).",
      "Task lifecycle and task queue.",
      "One orchestrator and the first three agents.",
      "Tool registry with explicit schemas.",
      "Approval UI and audit history.",
      "Evaluation dataset and cost/latency reporting.",
    ],
  },
  {
    title: "Priority C — Product validation",
    items: [
      "Marketplace: one digital product and the complete customer flow.",
      "Business OS: one industry edition and real user feedback.",
      "Creator Engine: one end-to-end media workflow.",
      "Q-Safe: one reproducible research project with citations.",
    ],
  },
];

const DECISIONS = [
  { decision: "Brand identity", def: "Preserve the existing UniEraX brand tokens.", decide: "Final logo, typography, colour and accessibility." },
  { decision: "First engineering milestone", def: "The Intelligence Core MVP.", decide: "The exact first task and its success metric." },
  { decision: "First agent rollout", def: "A 3-agent prototype, then a 10-agent pilot.", decide: "Agent owners, scopes and tools." },
  { decision: "First commercial validation", def: "Marketplace MVP with one product.", decide: "Product, pricing, licence and support policy." },
  { decision: "Business OS market", def: "One narrow industry edition.", decide: "Target customer and required workflows." },
  { decision: "Q-Safe priority", def: "PQC, inventory and migration planning.", decide: "Research question, methodology and reviewers." },
  { decision: "AI deployment", def: "Local-first with a controlled fallback.", decide: "Supported hardware and acceptable model quality." },
  { decision: "Data policy", def: "Product/tenant separation by default.", decide: "Retention, export, deletion and consent rules." },
];

/* ---------------- page ---------------- */

const TOC = [
  { id: "bp-positioning", label: "Positioning" },
  { id: "bp-core", label: "Intelligence Core" },
  { id: "bp-services", label: "Shared Services" },
  { id: "bp-agents", label: "150 Agents" },
  { id: "bp-products", label: "Product Features" },
  { id: "bp-stack", label: "Open-Source Stack" },
  { id: "bp-skills", label: "Skills Roadmap" },
  { id: "bp-architecture", label: "Architecture" },
  { id: "bp-security", label: "Security Baseline" },
  { id: "bp-roadmap", label: "7-Phase Roadmap" },
  { id: "bp-kpis", label: "KPIs & Release" },
  { id: "bp-backlog", label: "Backlog & Decisions" },
];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function StrategyPage({ onPage }: { onPage?: (p: PageKey) => void }) {
  const [showFullSpec, setShowFullSpec] = useState(false);

  return (
    <div className="space-y-14">
      {/* Source + honesty banner */}
      <div>
        <PlannedNote>
          <span>
            <strong className="text-[var(--text)]">Source:</strong> the founder&apos;s own
            document, <em>UniEraX — Complete Ecosystem Strategy &amp; Roadmap</em>{" "}
            (1 December 2026). It is a{" "}
            <strong className="text-[var(--text)]">strategic planning blueprint</strong> —
            recommendations and proposed architecture, not a substitute for
            implementation evidence. All proposed capabilities, APIs, and
            six-product integrations remain{" "}
            <strong className="text-[var(--text)]">planning scope</strong> until each item is built and verified.
          </span>
        </PlannedNote>
      </div>

      {/* 1 · Positioning (Warm off-white LIGHT panel #1) */}
      <section id="bp-positioning" className="warm-panel scroll-mt-28 rounded-[28px] p-7 sm:p-10" aria-label="Strategic positioning">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#8A6500] uppercase">01 · Executive summary</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
            One Intelligence Core. Six commercial products.
          </h2>
          <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
            Instead of isolated one-off tools, UniEraX builds a shared engineering
            foundation supporting six commercial software platforms (Business OS,
            Creator Engine, OneCity, AURA SAFE, Trade OS, and Trust Shield), while
            keeping Q-Safe Research separate as an independent non-commercial
            research initiative.
          </p>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <article key={p.name} className="warm-subcard rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-[#8A6500]">{p.name}</h3>
              <p className="mt-1.5 text-base leading-[1.6] text-[#2A3340]">{p.meaning}</p>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#334155]">
                <strong className="text-[#10151D]">Practical proof: </strong>
                {p.proof}
              </p>
            </article>
          ))}
          <article className="warm-subcard rounded-2xl border border-red-900/20 bg-white p-5">
            <h3 className="font-display text-base font-bold text-[#991b1b]">Explicit non-goals</h3>
            <ul className="mt-2 space-y-1.5 text-[15px] text-[#2A3340]">
              {NON_GOALS.map((g) => (
                <li key={g}>✕ {g}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* 10 · 7-phase roadmap (Unified with UniCard / glass editorial card system) */}
      <section id="bp-roadmap" className="scroll-mt-28 rounded-[28px] border border-[rgba(212,175,55,0.28)] bg-[#0E131B] p-7 sm:p-10" aria-label="Development roadmap">
        <Head kicker="02 · Delivery sequence" title="The 7-phase development roadmap">
          <p>
            This roadmap is a dependency-based sequence, not a calendar
            estimate. A phase completes only when its exit criteria are met,
            prioritizing reliable MVP execution across core platforms before
            widening scope.
          </p>
        </Head>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PHASES.map((p, idx) => {
            const dotColor = idx < 4 ? "#00D9FF" : "#D4AF37";
            const parts = p.phase.split(" · ");
            const phaseLabel = parts[0] ?? `Phase ${idx + 1}`;
            const phaseTitle = parts.slice(1).join(" · ") || p.phase;
            return (
              <article
                key={p.phase}
                data-card-surface="dark"
                className={`glass glow-card card-lift group flex flex-col overflow-hidden rounded-[24px] ${
                  idx === PHASES.length - 1 ? "md:col-span-2" : ""
                }`}
              >
                <div
                  aria-hidden
                  className="h-[3px] w-full shrink-0"
                  style={{
                    background: `linear-gradient(90deg, ${dotColor}, transparent 78%)`,
                  }}
                />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="u-kicker flex items-center gap-2 text-[#a6b4c6]">
                      <span
                        aria-hidden
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      {phaseLabel}
                    </span>
                    <Evidence kind="target" />
                  </div>
                  <h3 className="u-card-title card-title-hover mt-3 text-white">
                    {p.phase}
                    <span className="sr-only"> ({phaseTitle})</span>
                  </h3>
                  <div className="mt-4 grid flex-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#0b0f16]/85 p-3.5">
                      <p className="font-mono text-[11px] font-bold tracking-wider text-[#e5c453] uppercase">
                        Scope
                      </p>
                      <p className="mt-1.5 text-[15px] leading-[1.6] text-[#C9D2DD]">{p.scope}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#0b0f16]/85 p-3.5">
                      <p className="font-mono text-[11px] font-bold tracking-wider text-[#00D9FF] uppercase">
                        Exit criteria
                      </p>
                      <p className="mt-1.5 text-[15px] leading-[1.6] text-[#C9D2DD]">{p.exit}</p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Progressive disclosure CTA bar (Arctic White LIGHT panel #2) */}
      <div className="arctic-panel flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="font-display text-lg font-bold text-[#10151D]">
            Full Architecture &amp; Technical Specification
          </p>
          <p className="mt-1 text-base text-[#2A3340]">
            Expand the complete 12-part engineering specification below or open Downloads for full offline documentation.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setShowFullSpec((v) => !v)}
            className="btn-gold rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            {showFullSpec ? "Hide full specification ↑" : "Read the full blueprint →"}
          </button>
          {onPage ? (
            <a
              href="/downloads"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onPage("downloads");
                }
              }}
              className="btn-ghost inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              Open Downloads
            </a>
          ) : null}
        </div>
      </div>

      {showFullSpec ? (
        <div className="space-y-16">
          <nav aria-label="Blueprint contents" className="flex flex-wrap gap-2">
            {TOC.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(t.id);
                }}
                className="btn-ghost inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold"
              >
                {t.label}
              </a>
            ))}
          </nav>

          {/* 2 · Intelligence Core */}
          <section id="bp-core" className="scroll-mt-28" aria-label="UniEraX Intelligence Core">
            <Head kicker="02 · The shared brain" title="The UniEraX Intelligence Core">
              <p>
                The single most important shared-platform recommendation: instead
                of a separate AI assistant and duplicated agent logic inside every
                product, build one shared intelligence layer that all six commercial
                products use.
              </p>
            </Head>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CORE_MODULES.map((m, i) => (
                <article key={m.name} className="glass h-full rounded-2xl p-5">
                  <p className="mono-label text-xs font-bold text-[#e5c453]">
                    CORE {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="font-display mt-1.5 text-sm font-bold">{m.name}</h3>
                  <p className="mt-1.5 body-copy">{m.job}</p>
                  <p className="mt-2.5 border-t border-[rgba(255,255,255,0.07)] pt-2.5 text-[12px] leading-relaxed text-[var(--dim)]">
                    <span className="font-bold text-[var(--text)]">Required controls: </span>
                    {m.controls}
                  </p>
                </article>
              ))}
            </div>

        <h3 className="font-display mt-10 text-lg font-bold">The task lifecycle</h3>
        <p className="mt-2 max-w-3xl body-copy">
          Every task the Core touches moves through the same ten steps — no
          shortcuts, and high-impact actions (payments, publishing, customer
          data export, account changes, production deployment) never execute
          without explicit human approval.
        </p>
        <ol className="mt-5 flex flex-wrap items-center gap-2">
          {LIFECYCLE.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className="glass rounded-xl px-3.5 py-2 text-[13px] font-bold whitespace-nowrap">
                <span className="mono-label mr-1.5 text-xs text-[#e5c453]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s}
              </span>
              {i < LIFECYCLE.length - 1 ? (
                <span aria-hidden className="text-[#e5c453]">→</span>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="glass mt-8 rounded-3xl p-6">
          <h3 className="font-display text-base font-bold">Local-first model strategy</h3>
          <ul className="mt-3 space-y-2 body-copy">
            {LOCAL_FIRST.map((r) => (
              <li key={r} className="flex gap-2.5">
                <span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 · Shared platform services */}
      <section id="bp-services" className="scroll-mt-28" aria-label="Shared platform services">
        <Head kicker="03 · Shared platform" title="Ten services every product shares">
          <p>
            Each product keeps its own UI and business logic, but these
            services are built once and reused — that is what makes four
            products one ecosystem instead of four separate startups.
          </p>
        </Head>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SHARED_SERVICES.map((s) => (
            <article key={s.name} className="glass rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold">{s.name}</h3>
              <p className="mt-1.5 body-copy">{s.gives}</p>
            </article>
          ))}
        </div>
        <p className="mt-5 max-w-3xl body-copy">
          A shared service does <strong className="text-[var(--text)]">not</strong> mean
          every product's data is automatically visible to all products.
          Access follows the product, the tenant, user consent and explicit
          permission.
        </p>
      </section>

      {/* 4 · 150-agent architecture */}
      <section id="bp-agents" className="scroll-mt-28" aria-label="150-agent architecture">
        <Head kicker="04 · Agent architecture" title="150 agents, ten departments — planned, not promised">
          <p>
            150 agents does not mean 150 separate foundation models. An agent
            is a role and configuration that shares one model runtime, tools,
            prompts, permissions and evaluation. This is the blueprint's
            planned department allocation — the working roster the founder
            commands today lives in the admin panel, and expansion follows
            the rollout rule below.
          </p>
        </Head>
        <p className="mt-5 max-w-3xl rounded-2xl border border-[rgba(0,217,255,0.4)] bg-[rgba(0,217,255,0.06)] p-4 text-sm leading-relaxed">
          <strong className="sig-text">Update — 2 Dec 2026:</strong> the
          roster of record has since been set by the founder's own registry
          file: the <strong>UniEraX AIX-650</strong> — 650 draft bots in 26
          departments × 4 teams under a Master Orchestrator — which
          supersedes both this blueprint allocation and the earlier
          150-agent working roster (and the AIX-500 registry before it).
          The AIX-650 registry (v0.2.0-draft) is a proposed configuration
          registry: its bots are not deployed and not enabled, and it is
          managed in the founder's dedicated Bots Workspace. This section
          stays as the strategy document recorded it.
        </p>
        <div className="mt-7 overflow-x-auto rounded-2xl border border-[rgba(255,255,255,0.09)]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[rgba(255,195,0,0.07)] text-[var(--text)]">
                <th scope="col" className="px-4 py-3 font-bold">Department</th>
                <th scope="col" className="px-4 py-3 font-bold">Agent numbers</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">Count</th>
              </tr>
            </thead>
            <tbody>
              {DEPARTMENTS.map((d) => (
                <tr key={d.name} className="border-t border-[rgba(255,255,255,0.06)]">
                  <td className="px-4 py-2.5 font-semibold">{d.name}</td>
                  <td className="mono-label px-4 py-2.5 text-[var(--dim)]">{d.range}</td>
                  <td className="px-4 py-2.5 text-right font-bold text-[#e5c453]">{d.count}</td>
                </tr>
              ))}
              <tr className="border-t border-[rgba(255,195,0,0.3)] bg-[rgba(255,195,0,0.05)]">
                <td className="px-4 py-2.5 font-bold">Total</td>
                <td className="mono-label px-4 py-2.5 text-[var(--dim)]">1–150</td>
                <td className="px-4 py-2.5 text-right font-bold text-[#e5c453]">150</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-base font-bold">Hierarchy &amp; the agent definition</h3>
            <ul className="mt-3 space-y-2 body-copy">
              <li><strong className="text-[var(--text)]">Main Orchestrator</strong> — classifies and routes incoming tasks.</li>
              <li><strong className="text-[var(--text)]">Department Leaders</strong> — task breakdown, delegation and quality checks.</li>
              <li><strong className="text-[var(--text)]">Specialized agents</strong> — limited scope, specific tools.</li>
              <li><strong className="text-[var(--text)]">Human owner</strong> — controls sensitive actions, policy exceptions and release approvals.</li>
            </ul>
            <pre className="mono-label mt-4 overflow-x-auto rounded-xl bg-[rgba(0,0,0,0.45)] p-4 text-xs leading-relaxed text-[#e8e2d2]">
              {AGENT_SCHEMA_CODE}
            </pre>
          </div>
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-base font-bold">Required metadata for every agent</h3>
            <ul className="mt-3 space-y-2 body-copy">
              {AGENT_METADATA.map((m) => (
                <li key={m} className="flex gap-2.5">
                  <span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
            <div className="glass-gold mt-5 rounded-2xl p-4">
              <p className="text-sm leading-relaxed">
                <strong>Rollout rule:</strong>{" "}
                <span className="text-[var(--dim)]">
                  first a controlled prototype of 3 agents, then a 10-agent
                  pilot, then measured expansion. Task success, reliability
                  and safe execution matter more than agent count.
                </span>
              </p>
            </div>
          </div>
        </div>

        <h3 className="font-display mt-10 text-lg font-bold">First 10 agents — the starting set</h3>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FIRST_TEN.map((a, i) => (
            <article key={a.name} className="glass rounded-2xl p-5">
              <p className="mono-label text-xs font-bold text-[#e5c453]">
                AGENT {String(i + 1).padStart(2, "0")}
              </p>
              <h4 className="font-display mt-1.5 text-sm font-bold">{a.name}</h4>
              <p className="mt-1.5 body-copy">{a.job}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5 · Product feature recommendations */}
      <section id="bp-products" className="scroll-mt-28" aria-label="Product feature recommendations">
        <Head kicker="05 · Product blueprints" title="Recommended features, product by product">
          <p>
            These are the blueprint's recommendations on top of each product's
            existing scope — proposed capabilities, labelled with their MVP
            priority where the blueprint sets one. None of them is presented
            as built.
          </p>
        </Head>

        <h3 className="font-display mt-8 text-lg font-bold">Business OS — recommended additions</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BOS_FEATURES.map((f) => (
            <article key={f.name} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display text-sm font-bold">{f.name}</h4>
                <span className={chip}>{f.priority} priority</span>
              </div>
              <p className="mt-1.5 body-copy">{f.does}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-3xl body-copy">
          Industry editions share one common core platform; each edition
          configures industry-specific workflows, terminology, permissions,
          reports and integrations — which keeps duplicate code and
          maintenance burden down. The initial strategy stays firm: choose
          one focused industry edition first; never launch all industries at
          once.
        </p>

        <h3 className="font-display mt-10 text-lg font-bold">Creator Engine — recommended additions</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CREATOR_FEATURES.map((f) => (
            <article key={f.name} className="glass rounded-2xl p-5">
              <h4 className="font-display text-sm font-bold">{f.name}</h4>
              <p className="mt-1.5 body-copy">{f.value}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-3xl body-copy">
          The local-first advantage: FFmpeg and local speech models keep
          processing cost and media privacy under the creator's control. The
          initial strategy: complete one reliable video-to-clips workflow
          end-to-end before widening.
        </p>

        <h3 className="font-display mt-10 text-lg font-bold">Q-Safe Research — private by design</h3>
        <div className="vault-panel mt-4 p-5 sm:p-6">
          <p className="vault-chip">Founder Only · Research Is Private</p>
          <p className="mt-3 max-w-3xl body-copy">
            The strategy document's Q-Safe section — its proposed modules,
            quality controls and research priorities — is no longer shown
            on the public website. Q-Safe's research is the founder's
            private work and lives only in the passcode-gated Research
            Panel. Publicly, Q-Safe is stated at launch level only:
            UniEraX's founder-led quantum-safe security initiative targeting
            2027 (date to be confirmed by founder). Security products must
            always be labelled separately from research prototypes.
          </p>
        </div>

        <h3 className="font-display mt-10 text-lg font-bold">Expanded Commercial Lineup</h3>
        <div className="glass-gold mt-5 rounded-2xl p-5">
          <p className="body-copy">
            <strong className="text-[var(--text)]">Catalog update:</strong>{" "}
            The legacy marketplace catalog has been archived, and the active
            commercial lineup focuses on six direct platforms: Business OS,
            Creator Engine, OneCity, AURA SAFE, Trade OS, and Trust Shield.
          </p>
        </div>
      </section>

      {/* 6 · Open-source stack */}
      <section id="bp-stack" className="scroll-mt-28" aria-label="Open-source stack">
        <Head kicker="06 · Technology" title="The recommended open-source stack">
          <p>
            Every tool's final selection happens only after its current
            licence, maintenance, security advisories, hardware needs and
            commercial-use terms are verified — before installation, not
            after. Links below are the projects' official sites from the
            blueprint's reference list.
          </p>
        </Head>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {STACK.map((s) => (
            <article key={s.layer} className="glass rounded-2xl p-5">
              <p className="mono-label text-xs font-bold tracking-[0.14em] text-[var(--dim)] uppercase">
                {s.layer}
              </p>
              <h3 className="font-display mt-1 text-sm font-bold text-[#e5c453]">{s.tech}</h3>
              <p className="mt-1.5 body-copy">{s.why}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-3xl body-copy">
          <strong className="text-[var(--text)]">Architecture rule:</strong> use both
          Node.js and Python, but never build a duplicate service in both
          languages for the same business function. Node.js owns the core
          product APIs; Python provides focused AI, research and media
          services.
        </p>

        {TOOL_GROUPS.map((g) => (
          <div key={g.title} className="mt-9">
            <h3 className="font-display text-lg font-bold">{g.title}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.tools.map((t) => (
                <article key={t.name} className="glass rounded-2xl p-5">
                  <h4 className="font-display text-sm font-bold">{t.name}</h4>
                  <p className="mt-1.5 body-copy">{t.use}</p>
                  {t.url ? (
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-block text-[13px] font-bold text-[#e5c453]"
                    >
                      Official site →
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        ))}

        <div className="glass mt-9 rounded-3xl p-6">
          <h3 className="font-display text-base font-bold">Licensing &amp; supply-chain checklist</h3>
          <ul className="mt-3 space-y-2 body-copy">
            {LICENCE_CHECKLIST.map((c) => (
              <li key={c} className="flex gap-2.5">
                <span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7 · Skills roadmap */}
      <section id="bp-skills" className="scroll-mt-28" aria-label="Skills and learning roadmap">
        <Head kicker="07 · The founder's craft" title="Skills &amp; learning roadmap — five levels">
          <p>
            Skills are learned alongside project milestones. Completing a
            list of tools is not proof of engineering capability — every
            level ends in a practical output.
          </p>
        </Head>
        <div className="mt-7 space-y-3">
          {SKILL_LEVELS.map((l) => (
            <article key={l.level} className="glass flex flex-col gap-2 rounded-2xl p-5 md:flex-row md:items-start md:gap-6">
              <h3 className="font-display w-full shrink-0 text-sm font-bold text-[#e5c453] md:w-56">
                {l.level}
              </h3>
              <div className="min-w-0">
                <p className="body-copy">{l.skills}</p>
                <p className="mt-1.5 text-sm leading-relaxed">
                  <span className="font-bold">Practical output: </span>
                  <span className="text-[var(--dim)]">{l.output}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-base font-bold">Suggested order</h3>
            <ol className="mt-3 space-y-2 body-copy">
              {SKILL_ORDER.map((s, i) => (
                <li key={s} className="flex gap-2.5">
                  <span className="mono-label shrink-0 text-xs font-bold text-[#e5c453]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="glass-gold flex items-center rounded-3xl p-6">
            <p className="text-[15px] leading-relaxed">
              <strong>Learning rule:</strong>{" "}
              <span className="text-[var(--dim)]">
                one primary skill and one practical deliverable at a time. A
                new framework is added only when the current architecture
                shows a real limitation.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 8 · Architecture */}
      <section id="bp-architecture" className="scroll-mt-28" aria-label="Architecture and data boundaries">
        <Head kicker="08 · Architecture" title="Layers, data boundaries &amp; the monorepo">
          <p>
            A modular monolith first, split only when justified — with hard
            data rules at every layer.
          </p>
        </Head>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ARCH_LAYERS.map((l) => (
            <article key={l.layer} className="glass rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold">{l.layer}</h3>
              <p className="mt-1.5 body-copy">{l.resp}</p>
              <p className="mt-2 text-[13px] leading-relaxed">
                <span className="font-bold text-[var(--text)]">Data rule: </span>
                <span className="text-[var(--dim)]">{l.rule}</span>
              </p>
            </article>
          ))}
        </div>
        <h3 className="font-display mt-9 text-lg font-bold">Suggested repository structure</h3>
        <pre className="mono-label mt-4 overflow-x-auto rounded-2xl bg-[rgba(0,0,0,0.45)] p-5 text-[12px] leading-relaxed text-[#e8e2d2]">
          {MONOREPO}
        </pre>
        <p className="mt-4 max-w-3xl body-copy">
          This monorepo structure is illustrative. Before migrating any
          existing workspace, preserve the current repository, branches,
          ports, environment files and passing tests — and never run a large
          restructure without a version-control checkpoint.
        </p>
      </section>

      {/* 9 · Security baseline */}
      <section id="bp-security" className="scroll-mt-28" aria-label="Security, privacy and licensing baseline">
        <Head kicker="09 · Risk &amp; safety" title="Security, privacy &amp; licensing baseline">
          <p>
            The risks the blueprint names, the mitigation for each, and the
            minimum security baseline every UniEraX release must meet.
          </p>
        </Head>
        <div className="mt-7 grid gap-3 md:grid-cols-2">
          {RISKS.map((r) => (
            <article key={r.risk} className="glass rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold">{r.risk}</h3>
              <p className="mt-1.5 body-copy">
                <span className="font-bold text-[var(--text)]">Impact: </span>
                {r.impact}
              </p>
              <p className="mt-1.5 body-copy">
                <span className="font-bold text-[var(--text)]">Mitigation: </span>
                {r.mitigation}
              </p>
            </article>
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-base font-bold">Minimum security baseline</h3>
            <ul className="mt-3 space-y-2 body-copy">
              {SECURITY_BASELINE.map((b) => (
                <li key={b} className="flex gap-2.5">
                  <span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="glass-gold rounded-3xl p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Evidence kind="blocked" />
              <h3 className="font-display text-base font-bold">Q-Safe scientific integrity</h3>
            </div>
            <p className="mt-3 body-copy">
              Before any cryptographic code or benchmark may be called
              production-secure, it needs independent review, standards
              conformance, test vectors, reproducibility and appropriate
              expert validation.{" "}
              <strong className="text-[var(--text)]">
                A research prototype is never marketed as a security
                certification or an audited implementation.
              </strong>{" "}
              Every research claim is sourced; every commercial dependency's
              licence is verified.
            </p>
          </div>
        </div>
      </section>

      {/* 11 · KPIs & release criteria */}
      <section id="bp-kpis" className="scroll-mt-28" aria-label="KPIs, testing and release criteria">
        <Head kicker="11 · Proof standards" title="KPIs, testing &amp; release criteria" />
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KPIS.map((k) => (
            <article key={k.area} className="glass rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-[#e5c453]">{k.area}</h3>
              <p className="mt-1.5 body-copy">{k.metrics}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-base font-bold">Release checklist</h3>
            <ul className="mt-3 space-y-2 body-copy">
              {RELEASE_CHECKLIST.map((c) => (
                <li key={c} className="flex gap-2.5">
                  <span aria-hidden className="mt-0.5 text-[#e5c453]">✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-base font-bold">AI evaluation checklist</h3>
            <ul className="mt-3 space-y-2 body-copy">
              {AI_EVAL_CHECKLIST.map((c) => (
                <li key={c} className="flex gap-2.5">
                  <span aria-hidden className="mt-0.5 text-[#e5c453]">✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 12 · Backlog & founder decisions */}
      <section id="bp-backlog" className="scroll-mt-28" aria-label="Prioritised backlog and founder decisions">
        <Head kicker="12 · What happens next" title="Prioritised backlog &amp; founder decisions" />
        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          {BACKLOG.map((b) => (
            <article key={b.title} className="glass rounded-3xl p-6">
              <h3 className="font-display text-sm font-bold text-[#e5c453]">{b.title}</h3>
              <ul className="mt-3 space-y-2 body-copy">
                {b.items.map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <h3 className="font-display mt-10 text-lg font-bold">Decisions for the founder to finalise</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {DECISIONS.map((d) => (
            <article key={d.decision} className="glass rounded-2xl p-5">
              <h4 className="font-display text-sm font-bold">{d.decision}</h4>
              <p className="mt-1.5 body-copy">
                <span className="font-bold text-[var(--text)]">Recommended default: </span>
                {d.def}
              </p>
              <p className="mt-1.5 body-copy">
                <span className="font-bold text-[var(--text)]">Must be decided: </span>
                {d.decide}
              </p>
            </article>
          ))}
        </div>
        <div className="glass-gold mt-8 rounded-3xl p-6 sm:p-8">
          <p className="font-display text-base font-bold sm:text-lg">
            "Grow UniEraX on the quality of working systems, not on feature
            count."
          </p>
          <p className="mt-3 max-w-3xl body-copy">
            The blueprint's final recommendation: shared foundation first,
            then a controlled Intelligence Core, then one measurable MVP per
            product. Every AI agent stays permission-bounded, every research
            claim stays sourced, every commercial dependency's licence stays
            verified, and every release ships with test evidence. New
            features enter this roadmap only when an existing milestone's
            acceptance criteria are met — or user research clearly justifies
            a priority change.
          </p>
          <p className="mono-label mt-5 text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
            One Founder · One Intelligence Core · Six Commercial Products · Separate Q-Safe Research
          </p>
        </div>
      </section>
      </div>
      ) : null}

      {/* Brain Blueprint teaser (Warm off-white LIGHT panel #3) */}
      <section aria-label="Brain Blueprint">
        <div className="warm-panel rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-[#009ec2] bg-[rgba(0,217,255,0.12)] px-3 py-1 text-xs font-bold tracking-wider text-[#0c4a6e] uppercase">
              New · Research
            </span>
            <Evidence kind="target" />
          </div>
          <h2 className="font-display mt-3 text-2xl font-bold text-[#10151D]">
            The Brain Blueprint — the AIX-650&apos;s own local brain
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-[1.65] text-[#2A3340]">
            From the parallel research received 1 December 2026: how the
            agents&apos; brain gets built by UniEraX itself — one local model, its
            own orchestration, memory and permission code, zero external or
            paid LLM APIs. The locked decisions, bounded local execution
            constraints, the three-agent pilot, the 15-repository study list,
            the registry audit&apos;s 20 fixes and the 15 acceptance criteria —
            all research and proposed; nothing is built, installed or tested
            yet.
          </p>
          {onPage ? (
            <a
              href="/brain"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onPage("brain");
                }
              }}
              className="btn-sig mt-5 inline-flex items-center rounded-xl px-6 py-3 text-sm"
            >
              Read the Brain Blueprint →
            </a>
          ) : null}
        </div>
      </section>
    </div>
  );
}
