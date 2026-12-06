# Release strategy
Use unit tests for the many combinations of checkout-exclusive date arithmetic, month clipping, price rounding, field normalization and message validation. Put the next largest suite at the service and PostgreSQL layers: confirm the reservation transaction, reject overlapping ranges, enforce references and reconcile payments using deterministic fixtures. Keep a small UI suite around what the guest sees and what the owner can act on. Exploratory sessions complement each layer when wording, recovery, usability or a state transition lacks a clear automated oracle.

**Smoke before release.** Load the guest page, find one known free room, submit a valid owned stay, independently read it back, and verify the room disappears for those nights. Check owner sign-in, enquiry delivery and sign-out. Run this against isolated release data. The standalone practice API exercises API testing skills; its health does not certify website availability.

**Regression.** Exercise adjacent stays, zero and reversed ranges, overlap, month-end clipping, duplicate submission, stale state after a room edit, payment retries, keyboard navigation and mobile layout. Run the three browser checks on Chromium and repeat critical guest flows on Firefox. Compare the website's own response with the rendered outcome.

**Release checklist.** Record build, browser and environment. Load an isolated fixture, run unit/service suites, validate schema changes against representative anomalous rows, then execute smoke. Triage every failure and reproduce critical user impact. Require a named owner and rollback plan for accepted risk. Verify cleanup, evidence redaction and post-release booking monitoring.

**Data and flakiness.** Give each run a unique synthetic tag, retain returned IDs and verify ownership before cleanup. Reset an isolated fixture between runs. On a shared deployment, record resets and stop manipulating a record if ownership becomes uncertain. Use accessible locators and assertions on visible state. Capture the first failure, classify environment versus product failure, then rerun only after a specific diagnosis.

| First three measures | Calculation and decision |
|---|---|
| Reservation integrity | Confirmed room-nights with overlapping bookings / confirmed room-nights. Investigate every overlap. |
| Confirmation reliability | Guest success confirmations with matching persisted reservation / observed confirmations. Reconcile missing records before release. |
| Automation instability | Tests changing outcome on the same build and data / repeated tests. Track by case and fix the highest recurring cause. |

| Rank | Problem and proposed change | Effort | Value |
|---|---|---|---|
| 1 | Confirmed overlaps can strand guests. Enforce nonoverlap in the same transaction that confirms the stay. | Medium | Protects scarce inventory even under concurrent writes |
| 2 | Invalid intervals reach storage. Share the date rule across UI and service and enforce it at the database. | Small | Removes zero and negative night stays across entry points |
| 3 | Payment and booking state can diverge. Add a provider idempotency key and net-settlement reconciliation. | Medium | Reduces duplicated charges and misleading deposit status |
| 4 | Orphan rows break owner investigation. Validate imports and add foreign keys with explicit deletion rules. | Medium | Preserves traceability for support and finance |
| 5 | Contract examples drift from handlers. Verify examples and response schemas in release CI. | Small | Gives integrators dependable status and payload expectations |
