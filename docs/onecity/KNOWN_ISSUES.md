# OneCity — Known Issues & Operational Notes

1. **Authentication Model (P0 Scope):** Uses an account picker / self-registration flow (`userId` stored in `localStorage`) with server-side role and ownership validation (`actorId`), rather than password/OTP authentication.
2. **Payment Gateway:** P0 supports `cash` and `sandbox` payment recording only (`DATA-PLAN.md`). No live Stripe/JazzCash/Easypaisa gateway is integrated.
3. **P1 Roadmap Features:** Parcel Delivery and Business Directory/Appointments are intentionally marked as `ROADMAP` in the Admin Console.
4. **SDK Replacement:** Proprietary `@hatch/space-sdk` (Bun runtime) was replaced with a local Node.js v24 `node:sqlite` + `drizzle-orm/sqlite-proxy` + Express adapter in `sdk/` so the app installs, typechecks, builds, and runs cleanly under standard Node.js & npm.
5. **Webfont Network Dependency:** `client/src/theme.css` imports `Plus Jakarta Sans` from Google Fonts; offline environments safely fall back to system sans-serif fonts.
