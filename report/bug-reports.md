# Verified issues
The SQL findings below apply to the supplied synthetic fixture. API findings apply to the independent Restful-booker service. Environment metadata and actual responses are stored with each evidence file. Severity describes user impact; priority describes recommended fix order.

## BUG-01 · Two confirmed reservations occupy room 1 on the same nights
**Data integrity · High severity · P0.** A property cannot honour both reservations for the same physical room. Reproduce on DB Fiddle PostgreSQL 16.11 by loading sql/seed.sql, running sql/queries.sql and inspecting A09 and Q4. Booking 1 spans March 10–14; booking 2 spans March 12–15. Both are confirmed for room 1. The room has seven sold nights but five occupied nights in March. Expect disjoint confirmed intervals under the assessment’s checkout-exclusive availability rule. Evidence: evidence/SQL-01/results.json, tables 5–6. This is the highest-risk data finding.

## BUG-02 · A confirmed booking points to a nonexistent room
**Data integrity · High · P1.** Load the fixture and run A07. Booking 6 references room 9; only room IDs 1–7 exist. Expect every confirmed booking to resolve to inventory, as required to fulfil the stay and summarize its value by room. The owner cannot assign or reconcile this reservation. Evidence: evidence/SQL-01/results.json, A07.

## BUG-03 · A confirmed booking points to a nonexistent guest
**Data integrity · High · P1.** Run A08 against the same fixture. Booking 7 references guest 42 and the guest join returns no parent. Expect an existing guest on a confirmed reservation so the owner can identify and contact the guest. Evidence: evidence/SQL-01/results.json, A08.

## BUG-04 · Captured payment cannot be matched to a booking
**Financial data · High · P1.** Run A14. Payment 7 is marked captured for booking 15, which does not exist. Expect each captured booking payment to reconcile to a reservation; that relationship is the meaning of payments.booking_id. Settlement cannot be explained from these records. Evidence: evidence/SQL-01/results.json, A14.

## BUG-05 · Owner inbox message references a missing guest
**Data integrity · Medium · P2.** Run A15. Message 3, concerning a refund, references guest 99 with no matching guest record. Expect a stored guest reference to resolve so the owner can follow up. The malformed association obstructs follow-up even though the message itself exists. Evidence: evidence/SQL-01/results.json, A15.

## BUG-06 · Checkout filter returns the opposite membership for an owned booking
**API contract · Medium · P1.** Create the tagged booking from request 08 with checkout January 15, 2027. Read it back, then run both Checkout filter requests and look for its returned ID. The GetBookingIds parameter definition describes checkout as a lower bound including equality. January 14 should include this booking and January 16 should exclude it. The two observed membership results are reversed. This can hide eligible reservations from date-based reports. Evidence: evidence/API-01/run.json, requests 08–10 and both filter responses. Third-party IDs are omitted from the captured arrays.

## BUG-07 · DeleteBooking success table gives the wrong status
**API documentation · Low · P2.** Create an owned booking and run authenticated request 06. The DeleteBooking section labels success 200; the deployed endpoint returns 201 with body Created. Its response example also says 201. Deletion was confirmed by the following 404. Clients generated from the table can flag a successful deletion as failed. Evidence: evidence/API-01/documentation.json and evidence/API-01/run.json, requests 06–07.

## BUG-08 · HealthCheck success table gives the wrong status
**API documentation · Low · P2.** Call GET /ping with request 19. The HealthCheck success heading says 200 and the example says 201; the observed response was 201 Created. A monitor configured from the success heading could raise a false outage. Evidence: evidence/API-01/documentation.json and evidence/API-01/run.json, request 19.

## BUG-09 · Standalone API persists a stay ending before arrival
**API domain validation · Medium · P1.** Run requests 11 and 12 with a fresh token and tag. January 17 check-in and January 15 checkout are accepted and returned unchanged on GET. Expect positive duration for an overnight B&B stay, derived from the assessment’s room-night model. The standalone API documentation describes these as dates and supplies no explicit ordering rule; the expectation is a domain inference. Request 18 removes the owned booking. Evidence: evidence/API-01/run.json.

**Non-obvious cases.** BUG-01 requires comparing reservations and reconciling sold versus occupied room-nights. BUG-06 requires following one persisted record through two neighbouring filter boundaries. BUG-04 requires joining settlement and booking state.

## BUG-10 · Reversed guest dates display a negative reservation total
Website pricing · Medium severity · P1. In Edge on Windows, open /reservation/1?checkin=2027-01-17&checkout=2027-01-15. Inspect Price Summary and reload. Both reads showed minus two nights, a minus £200 room subtotal and a minus £160 total after £40 fees. Expect the positive-duration rule to reject the interval before quoting. The price is customer-visible. Booking acceptance at the negative price was not tested. Evidence: evidence/EDGE-GUEST/1796448251359/07-reversed.png and Guest-reverse-repeat in observations.jsonl.
## BUG-11 · Double and Suite room images announce the Single room
Website accessibility · Medium · P2. In Edge, open the guest inventory and inspect the accessible names of the images within the Double and Suite cards. Both return “Single Room”. Expect the alternative text to identify the corresponding room or be decorative if redundant. A screen-reader user gets conflicting information while comparing inventory. Reproduced in the earlier Edge card snapshot and the independent focused assertion. Related cases TC-04 and TC-33. Derive each alternative from the room record. Evidence: evidence/automation/edge-audit/results.json and evidence/EDGE-GUEST/1796448251359/observations.jsonl.

## BUG-12 · Three visible form labels have no associated control
Website accessibility · Medium · P1. In Edge, inspect the label.control property for Check In, Check Out and Message on the guest homepage. Reload and inspect again. All three are null. The date labels reference absent IDs and the Message label points to message while its textarea has ID description. Other contact labels resolved. Expect label activation and assistive technology to identify the intended input. Affects both booking and contact entry points. Related TC-04 and TC-33. Assign matching IDs and verify label activation. Evidence: evidence/exploratory/guest-inspection/1796449350519/observations.jsonl.

## BUG-13 · Invalid booking data produces an internal server error
Standalone booking API · Input validation · Medium · P1. In the negative probe submit the tagged booking first without checkout and separately with null totalprice. Each POST /booking returned 500 Internal Server Error. Both inputs violate the documented booking schema. Expect a client-validation response identifying the invalid field. Clients cannot distinguish a correctable request from an outage. Two independent invalid inputs reproduced the response class. Related API-03, missing checkout and null price. Validate the payload before persistence. Evidence: evidence/API-03/run.json.

## BUG-14 · A nonnumeric price produces a successful booking with a null price
Standalone booking API · Data validation · Medium · P1. Submit the otherwise valid two-night synthetic booking with totalprice set to the string test. The API returned 200, a numeric booking ID and totalprice null. Expect rejection of a nonnumeric price or a valid normalized number as promised by the response schema. Downstream price calculations cannot use the returned booking. Observed once, followed by successful owned cleanup; no independent persistence claim. Related API-03 string price. Validate type and finite numeric value before creation. Evidence: evidence/API-03/run.json.

## BUG-15 · Guest contact contains an email without an address separator
Synthetic PostgreSQL data · Medium · P2. Load seed.sql in DB Fiddle and run audit A04. Guest 5 has an email with no @. The real output selects ID 5 and the original fixture supplies the exact value. Expect an email usable for reservation communication. The contact channel cannot deliver to the stored string. Reproducible from the immutable fixture; exact syntax assumptions are in queries.sql. Related TC-26 by business rule, independent of the website. Validate basic address structure at ingestion. Evidence: evidence/SQL-01/results.json and sql/seed.sql.
