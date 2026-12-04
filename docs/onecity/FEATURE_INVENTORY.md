# OneCity — Feature Inventory

## Implemented P0 Features

1. **Account & Onboarding (`client/src/App.tsx`, `server/src/actions.ts`):**
   - Customer self-registration (`registerCustomer`)
   - Service Provider onboarding with business bio and private verification document label (`providerOnboard`)
   - Demo workspace account switcher clearly labeled `DEMO` (`seedDemo` guarded once when `users` is empty)
2. **Customer App (`client/src/customer.tsx`):**
   - Service catalog grouped by category (`fixed` and `quote` pricing modes)
   - Saved addresses management (`addAddress`)
   - Multi-step booking creation (`createBooking`) with date/time, description, and zone
   - Quote review and approval/rejection (`customerDecideQuote`)
   - Booking timeline, cancellation (`cancelBooking`), issue dispute reporting (`reportIssue`), and star reviews (`submitReview`)
   - Customer support tickets (`createTicket`) and notifications (`markNotificationRead`)
3. **Service Provider App (`client/src/provider.tsx`):**
   - Availability toggle (`providerSetAvailability`)
   - Assignment accept/decline countdown (`providerRespondAssignment`) with server-side expiry check (`expireStaleAssignments`)
   - Quote submission for quote-based jobs (`providerSubmitQuote`)
   - Job execution lifecycle (`providerStartJob`, `providerCompleteJob`)
   - Provider net earnings ledger summary
4. **Admin Console (`client/src/admin.tsx`):**
   - Provider verification approve/reject (`adminVerifyProvider`)
   - Manual provider matching ranked by approved status, service, zone, availability, and workload (`adminAssignProvider`)
   - Server-enforced booking state machine (`requested -> assigned -> accepted -> quote_pending -> quote_approved -> in_progress -> completed_pending -> completed`, plus `cancelled` / `disputed`)
   - Payment recording (`cash` / `sandbox`) and refund reversal ledger entries (`adminRecordPayment`, `adminRefund`) — unique index prevents duplicate commission sets
   - Cities, Zones, Categories, Services, and Settings (commission rate, accept window, policies) management
   - Labeled P1 Roadmap panels for **Parcel Delivery** and **Business Directory / Appointments** (no fake screens or simulated transactions)
