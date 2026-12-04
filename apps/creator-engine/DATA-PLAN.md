# Data Plan

## Context provenance
- `Build CREATOR ENGINE as a separate web STUDIO APP, one of three separate UniEraX products from the founder's blueprint (UniEraX_Three_Product_Master_Build_Blueprint.pdf, v1.0, 2 Dec 2026, 35 pages). P0/MVP scope only.` (verbatim build request; defines scope boundary — P0 only, P1/P2 as labeled roadmap)
- `Palette: violet #7545C5 + lilac #A78BFA, with #00D2FF used sparingly for AI actions.` (verbatim build request; matches blueprint p.17 token table, verified in the PDF)
- `If no AI model is configured, offer clearly labeled rule-based templates and manual authoring — never misrepresent fallback as generative AI.` (verbatim build request + blueprint p.20 AI contract; plan generation and text rewrite are therefore rule-based and labeled as such in the UI)
- `Do NOT label anything production-ready before reliability, privacy, security and buyer gates pass.` (verbatim build request; UI carries an honest MVP/pilot status label, never 'production-ready')
- Blueprint pp.16–23 (read from `~/workspace/user/files/UniEraX_Three_Product_Master_Build_Blueprint.pdf` via pdftotext): P0 workflow brand kit → brief → structured plan → produce → edit → review (approval binds exact version hash) → render real files → ZIP with captions.csv, calendar.csv, manifest.json; scene JSON contract example (1080×1080, layers with x/y/width/height/text/fontFamily/fontSize/fill/rotation/zIndex); output presets 1080×1080, 1080×1350, 1080×1920, 1920×1080; data model entities (workspaces, memberships, brands/brand_versions, campaigns/briefs, deliverables/revisions, assets, templates, reviews/comments, render_jobs/artifacts); acceptance checklist pp.22–23.

## Tested sources
### Founder blueprint PDF (local file)
**Used by**: all actions (schema, workflow, validation rules, presets)
**Test command**: `pdftotext -layout ~/workspace/user/files/UniEraX_Three_Product_Master_Build_Blueprint.pdf /tmp/blueprint.txt` then read lines 760–1180 (Creator Engine section, pp.15–23)
**Sample output**: P0 workflow, role table (owner / creative director / designer-editor / copywriter / reviewer), token table (#7545C5, #A78BFA, #00D2FF, dark studio #101018/#1C1C29), feature inventory, scene contract, API contract, acceptance checklist — all present and legible.
**Processing**: spec transcribed into DB schema + action contracts; no content copied verbatim into UI except requirement names in the task ledger.

### Browser Canvas renderer (platform capability, blueprint p.19 engineering decision)
**Used by**: Design Studio preview, `startRender`/`completeRender` flow, asset thumbnails, ZIP export assembly
**Test command**: blueprint p.19 mandates `Use browser canvas with a structured scene JSON for P0 graphics` — client renders scene JSON to an offscreen canvas at the exact preset pixel size, `canvas.toBlob('image/png')` produces real PNG bytes.
**Sample output**: n/a (client platform API); verified in the audit by downloading a rendered PNG and checking its IHDR dimensions.
**Processing**: PNG bytes are sent to `completeRender`, which verifies the PNG signature and parses the IHDR width/height server-side, computes a SHA-256 checksum, and stores the bytes via `ctx.blobs` — a render whose bytes do not match the claimed dimensions is rejected, so the render record cannot be faked from the client.

## Web-search sources
None. No web content is used; plan generation is a local rule-based generator over the user's own brief + brand kit (blueprint AI contract), and no `ctx.tool.web_search` calls are planned.

## Agent-task sources
None. No background research is needed; the blueprint is the complete spec.

## Imagery
Imagery not needed from external sources: all artwork in this studio app is user-created — canvas scenes rendered live from scene JSON, template previews drawn from the same scene renderer, and user-uploaded assets stored as private blobs. No stock photos, no generated images, no remote image URLs. The only external host is Google Fonts (Plus Jakarta Sans, the blueprint's named typeface) via CSS @import.

## Long-term data behavior
- **Refresh policy**: No scheduled refresh; all data is user-entered at runtime and read live from the DB on every open. No external feeds.
- **Growth**: User-created rows only — brand kits + immutable brand versions, campaigns, deliverables, text/design revisions (append-only version rows), assets (blob-backed, 5 MB per-file cap enforced server-side), review records/comments, render jobs, export records. A starter template catalog (6 rule-based scene templates across the 4 presets) is seeded once as reference data, labeled 'Starter template' in the UI; no demo brands, campaigns, KPIs, or user records are seeded — the workspace starts empty with guided empty states.
- **Ordering**: Lists newest-first; revisions ascending version number within a deliverable; review comments chronological.
- **Time semantics**: `created_at`/`expires_at` stored as epoch-ms instants, rendered viewer-local. Suggested dates in plans are plain calendar dates (YYYY-MM-DD) derived from the brief start date, no timezone conversion. Review-link expiry is an instant compared server-side at access time.
- **Integrity rules enforced server-side**: every mutation checks workspace membership + role permission (owner/director/designer/copywriter/reviewer matrix from blueprint p.16); a submitted or approved revision rejects edits (immutability); approval stores the revision content hash and any new revision requires a new review; review tokens are random, expiring, and resolve to exactly one revision in one workspace; oversized (>5 MB) or wrong-MIME uploads are rejected with a visible error.

## Rejected approaches
- **Tried**: Server-side PNG rendering (headless canvas in the Bun action runtime)
  **Why rejected**: No native canvas in the action runtime; the blueprint itself specifies browser canvas + structured scene JSON for P0. Client rendering plus server-side PNG signature/IHDR/checksum verification gives real files with a server-checked record.
- **Tried**: Using `ctx.inference` for plan generation and rewrites
  **Why rejected**: Model availability is not guaranteed in this runtime, and the brief explicitly requires that when no AI model is configured the fallback be clearly labeled rule-based templates — shipping the honest rule-based generator as the primary path satisfies the contract without misrepresentation.
- **Tried**: Seeding a demo brand/campaign so the first screen looks full
  **Why rejected**: Brief requires demo data to be clearly labeled and forbids invented records; an empty workspace with a guided first-run flow plus a labeled starter-template catalog is the honest equivalent.

## Redesign — UniEraX signature LIGHT theme (2 Dec 2026)
- User direction (voice call, 2 Dec 2026 ~14:29 PKT, recorded in MEMORY.md): all three apps use a LIGHT theme — Arctic White #F4F7FA base, UniEraX signature Electric Cyan #00D9FF + Imperial Gold #D4AF37 accents, darker cyan variant (#007EA6) on light backgrounds for contrast; premium effects/transitions/animations; Creator Engine is desktop software (desktop-first layout). This supersedes the blueprint violet palette (#7545C5/#A78BFA) noted above for UI chrome.
- Scope of the redesign: theme.css tokens, shared components (ui.tsx), header/nav, and hardcoded color fallbacks in App/DesignStudio/WritingStudio/Panels/scene.ts only. No feature, flow, action, or schema changed. Brand-kit default palette for NEW kits now starts with the signature colors (#00D9FF, #D4AF37, #080A0F, #FFFFFF); existing user kits are untouched.
