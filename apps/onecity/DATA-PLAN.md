# Data Plan

## Context provenance
- `Build ONECITY as a separate mobile-first PWA-style APP (customer + provider flows, phone-first) with an admin console, one of three separate UniEraX products from the founder's blueprint (UniEraX_Three_Product_Master_Build_Blueprint.pdf, v1.0, 2 Dec 2026, 35 pages). P0/MVP scope only.` (verbatim build request; defines scope, form factor, and that only P0 is built)
- `Palette: teal #087F72 + mint #14B8A6, warm amber #F59E0B for limited highlights... minimum 44 px touch targets.` (verbatim build request; matches blueprint p.25 tokens: canvas #F4F8F6, card #FFFFFF, text #102E2A, border #DCE9E5, admin sidebar #102A2B / panel #153638, Plus Jakarta Sans, 16px card radius, 12px controls)
- `commission ledger records EXACTLY ONE entry set per completed booking (gross, platform fee, provider net — e.g. PKR 2,000 order at 10% = 200 fee, 1,800 net; rate snapshotted at confirmation; refunds create reversal entries, never rewrite history)` (verbatim build request; matches blueprint p.28 commission example)
- Blueprint pp.24–31 (read from `~/workspace/user/files/UniEraX_Three_Product_Master_Build_Blueprint.pdf` via pdftotext): state machine requested → assigned → accepted → quote_pending → quote_approved → in_progress → completed_pending → completed, plus cancelled/disputed; manual matching ranked by approved status, category, coverage, availability, workload; one current assignment per booking; address masked to non-assigned providers; verification documents private; payments P0 cash/manual or clearly labeled sandbox; acceptance checklist p.31.
- `Seed/demo data clearly labeled as demo` and `P1/P2 features ... are ROADMAP — mark them as such, do not build fake versions` (verbatim build request; drives the labeled demo seed and roadmap-only Delivery/Directory admin sections)

## Tested sources
No external runtime data sources. All operational data is created inside the artifact's own database by real user actions (bookings, assignments, quotes, ledger) plus one clearly labeled demo seed. The only network dependency is the Plus Jakarta Sans webfont named by the blueprint (fonts.googleapis.com / fonts.gstatic.com), loaded via CSS @import in theme.css.

### Blueprint PDF (source document, not a runtime source)
**Used by**: design tokens, state machine, acceptance checklist
**Test command**: `pdftotext ~/workspace/user/files/UniEraX_Three_Product_Master_Build_Blueprint.pdf /tmp/blueprint.txt` then read pp.24–31 sections
**Sample output**: state machine table, commission example (PKR 2,000 @ 10% → fee 200, net 1,800), API contract, DB model, acceptance checklist
**Processing**: requirements transcribed into schema tables and server-side transition guards; no blueprint content is rendered as live data.

## UI redesign (2 Dec 2026) — UniEraX signature LIGHT theme
- User request (verbatim scope): full premium UI/UX redesign, ONE theme across customer + provider + admin, no feature added or removed, flows unchanged. Correction confirmed same day: LIGHT theme, not dark — Arctic White #F4F7FA base, UniEraX signature Electric Cyan #00D9FF + Imperial Gold #D4AF37, darker cyan variants (#007EA6 / #0090B8) on light backgrounds for contrast, Obsidian Black #080A0F for text and premium dark accents. This supersedes the blueprint p.25 teal tokens recorded above for visual styling only; all behavior, state machine and data rules are unchanged.
- Applied via `theme.css` tokens (--bg #F4F7FA, --surface #FFFFFF, --surface-alt #EAF1F7, --text #0A0F16, --dim #5B6B7F, --border #DCE5EE, --accent #007EA6, --accent-bright #00D9FF, --gold #D4AF37) and shared component classes in `shared.tsx` (gradient cyan primary buttons, gradient gold confirm buttons, layered card shadows, gold DEMO badge, cyan-gold header strips, bottom-nav active indicators, staggered rise/fade entrance animations with `prefers-reduced-motion` respected). Admin console uses the same light tokens/components (white panels/sidebar, cyan gradient active nav and primary actions, gold P1/pending accents) — its former separate dark-teal palette is retired.
- No server actions, schema, or flows were changed by the redesign.

## Long-term data behavior
- **Refresh policy**: none — no external feeds; all state changes come from in-app actions. No cron schedule.
- **Growth**: bookings, events, ledger entries, reviews, tickets and in-app notifications accumulate per real use; demo seed runs once (guarded: only when the users table is empty) via the post-submit `seedDemo` action and is labeled DEMO everywhere it appears.
- **Ordering**: bookings newest first; booking events chronological (oldest first) as a timeline; ledger newest first with running totals computed server-side.
- **Time semantics**: scheduled date/time stored as the customer's chosen local wall-clock (Asia/Karachi context) and rendered as entered; event timestamps are creation instants rendered viewer-local. Assignment accept window is a real elapsed-minutes countdown from assignment time, configurable in admin Settings.

## Imagery
Imagery not needed: the blueprint defines a consumer operations app whose surfaces are catalog tiles, status timelines and ledgers; category/service identity is carried by Lucide icons and typography, not photography. No image slots, no generated or searched photos.

## Rejected approaches
- **Tried**: treating Delivery (parcels) and Directory (appointments) as buildable P0 screens.
  **Why rejected**: blueprint marks both P1; the brief requires roadmap labeling, not fake versions. They ship as clearly labeled ROADMAP panels in the admin console with no fake data or dead buttons.
- **Tried**: real auth accounts with passwords.
  **Why rejected**: this artifact has no credential store; instead an honest demo-workspace account picker (labeled demo accounts + real self-registration for customers and provider onboarding) with server-side role and ownership checks on every mutation, which is what the acceptance checklist actually tests.
