# Data Plan

## Context provenance
- `Palette: royal blue #1C3FAA + cyan #00D2FF` (verbatim build request; drives theme.css tokens)
- `Redesign (2 Dec 2026): UniEraX signature theme, LIGHT — Arctic White #F4F7FA base, Electric Cyan #00D9FF signature (darker cyan #0090B8 variant on light surfaces for contrast, full #00D9FF only on the Obsidian Black #080A0F sidebar), Imperial Gold #D4AF37 premium accent (darker gold #8A6D1F as text)` (verbatim edit request + correction; supersedes the royal-blue palette above; design-only change — no feature added or removed, desktop-first layout kept)
- `the full lead-to-cash flow must genuinely work end to end with real persistent data` (verbatim build request; all core rows are user-created via actions, never seeded as the user's records)
- `Do NOT label anything production-ready before reliability, privacy, security and buyer gates pass` (verbatim build request; UI carries an honest MVP/P0 badge and test-mode labels)
- `Seed/demo data clearly labeled as demo` (verbatim build request; an explicit 'Load demo workspace' button creates a separate demo organization whose name and banner are labeled DEMO; the default workspace starts empty)
- `P1/P2 features ... are ROADMAP — mark them as such, do not build fake versions` (verbatim build request; Roadmap view lists ERP/HR/inventory/BI as roadmap only, no fake screens)

## Tested sources
No external data sources. All content is user-entered business data persisted in the artifact's own database via server actions. No web search, no third-party APIs, no payment provider, no AI provider — Autopilot is a deterministic rules engine over real records and is labeled as such in the UI ('Rules-based detection — no external AI'). Payments are recorded manually and labeled 'Manual / test-mode recording — no payment gateway connected'.

## Long-term data behavior
- **Refresh policy**: None — data changes only through user actions in the app. No scheduled refresh.
- **Growth**: Append-only audit log and payment records; leads/deals/projects/invoices grow by user creation. Lists paginate by limit parameters.
- **Ordering**: Newest first for activity/audit; pipeline ordered by stage then updated date; invoices by due date.
- **Time semantics**: Due dates stored as ISO date strings entered by the user; overdue/stale detection compares against the server's current date at action time. Timestamps are creation instants rendered viewer-local.

## Imagery
Imagery not needed: this is a desktop-first enterprise software app (CRM/pipeline/projects/invoicing); its surfaces are tables, kanban boards, forms and dashboards. No photographic subjects exist in the brief, and stock photos would be decoration that misrepresents a working tool.

## Rejected approaches
- **Tried**: External auth / real payment gateway / LLM-powered Autopilot
  **Why rejected**: No providers are connected or handed over in the brief; faking them would violate the request's own rules. Replaced with in-app workspace login (organization + member + role, server-side checks on every mutation), manual/test-mode payment recording, and a deterministic rules-based Autopilot — all labeled honestly in the UI.
- **Tried**: Seeding plausible demo companies/leads as default data
  **Why rejected**: Brief forbids presenting invented rows as the user's records. Default workspace starts empty with real empty states; demo data exists only behind an explicit button inside a clearly labeled DEMO organization.
