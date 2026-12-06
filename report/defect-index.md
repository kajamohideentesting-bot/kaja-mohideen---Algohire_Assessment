# Defect triage and reproduction index

Use the detailed reproduction in [bug-reports.md](bug-reports.md) together with the run or SQL rows below. The SQL environment is DB Fiddle PostgreSQL 16.11 with the unmodified seed and reference time 2026-03-01 00:00. The API environment is the standalone Restful-booker service with synthetic data and Newman on Windows. The website findings concern the deployed public guest site in headed Edge 158 on Windows. A case association identifies the nearest business rule; only the execution sheet establishes whether that case ran.

| ID | Case or audit | Reproduction evidence | Severity / priority rationale | Suggested correction |
|---|---|---|---|---|
| BUG-01 | TC-23, A09 | Bookings 1 and 2; Q4 independently reconciles seven sold versus five occupied nights | High/P0: both guests cannot occupy the same physical room | Enforce disjoint confirmed ranges transactionally |
| BUG-02 | A07 | Booking 6 references missing room 9 | High/P1: owner cannot fulfil the confirmed stay | Validate imports and add room foreign key |
| BUG-03 | A08 | Booking 7 references missing guest 42 | High/P1: reservation has no reachable guest | Create guest and reservation atomically |
| BUG-04 | A14 | Captured payment 7 references missing booking 15 | High/P1: settlement cannot be reconciled | Validate booking reference at payment ingestion |
| BUG-05 | A15 | Message 3 references missing guest 99 | Medium/P2: follow-up on refund enquiry is obstructed | Enforce a retention-aware guest reference |
| BUG-06 | API checkout filters | Same owned ID absent Jan 14, present Jan 16 despite Jan 15 checkout | Medium/P1: a documented search can omit eligible reservations | Align direction and boundary with published semantics |
| BUG-07 | API 06–07 | Authenticated DELETE returned 201 and subsequent GET 404 in both full runs | Low/P2: status-table consumers can flag a successful deletion | Correct endpoint success table |
| BUG-08 | API 19 | HealthCheck returned 201 in both full runs | Low/P2: status-only health monitor could raise a false outage | Align documented and observed health status |
| BUG-09 | API 11–12, A06 | POST and independent GET returned reversed dates | Medium/P1: impossible stay survives persistence | Validate positive duration centrally |
| BUG-10 | TC-25 deep-link variant | Reversed-date URL and independent reload quoted minus £160 | Medium/P1: misleading customer-visible price, settlement untested | Reject invalid intervals before quote calculation |
| BUG-11 | TC-33 related | Guest card snapshot and additional Edge assertions both report Single Room for Double and Suite images | Medium/P2: conflicting auditory cues undermine room comparison | Use room-specific accessible names or decorative imagery |
| BUG-12 | TC-04 related | Edge label lookup failed; explicit DOM inspection repeated after reload | Medium/P1: missing date and enquiry label associations span two primary forms | Connect visible labels to actual input IDs |
| BUG-13 | API-03, missing checkout and null price | Two schema-invalid inputs returned 500 | Medium/P1: client mistakes look like a server outage | Report field-level client validation errors |
| BUG-14 | API-03, string price | One tagged create returned an ID and null price for a nonnumeric string; owned ID removed | Medium/P1: creation returns an unusable price | Reject nonnumeric prices before creation |
| BUG-15 | A04; TC-26 related | Fixed fixture guest 5 matched malformed-email audit | Medium/P2: operational contact address cannot receive email | Validate imported address structure |

Six findings concern synthetic data, six concern the standalone API including documentation, and three concern the website. Severity totals are four high, nine medium and two low. Priority totals are one P0, nine P1 and five P2. Counts reflect reported issues, not inferred implementation root causes.
