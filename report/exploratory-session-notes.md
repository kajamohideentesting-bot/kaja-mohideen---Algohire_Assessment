# Exploratory session record
## SESSION-01 · Guest booking · In progress
Participant identified Microsoft Edge on a Windows desktop and the guest booking objective on 5 December 2026. Start time, viewport, selected room, actual dates, result and screenshot are awaiting the candidate's account. Duration has not been established.
Charter: follow a guest from finding a room through a quote, guest-field validation and confirmation. Use boundary and state-based thinking around arrival, departure and retries. Scenario 1 asks for a single availability search, exact displayed outcome and an image showing dates and results. The suggested January dates are test data options. Actual observations, surprises, questions, issues, coverage and omissions are pending.
## SESSION-02 · Owner administration · Pending
Charter: follow an owned room or synthetic enquiry from creation through a saved change and reload. Use a state-transition tour. Record genuine start/end, browser, device, ownership, what persisted, surprises, defects, omissions and evidence. Avoid altering another tester's records.
## SESSION-03 · Website and its own service · Pending
Charter: follow one guest action in Edge DevTools Network, compare the rendered acknowledgement with the browser response, then replay one safe variation in Postman. Use a consistency tour. Record selected request, sanitized payload, response, timestamps, UI state, coverage and unresolved questions.
Automated browser observations have separate evidence IDs. No candidate session has yet met the 45–60 minute evidence and timing criteria.

## Session 1 field notes
Candidate observation 1 (Edge, Windows desktop): three room cards displayed Single £100, Double £150 and Suite £225 per night. Each showed an image, amenities, description, price and active Book now button. No empty state or visible error. Candidate reports Latin placeholder descriptions on all three cards; UX candidate pending screenshot verification. No reservation initiated. Start time and search dates remain unknown. Candidate referenced image(2).webp.

## AI-operated Edge exploration
Headed Microsoft Edge 158.0.4370.45 on Windows 10.0.26300, 5 December 2026. AI operated the browser from 10:54:12 to 11:01:13 IST. This seven-minute cross-charter run provides technical observations only. Zero of the three required 45–60-minute sessions are verified. Candidate observation 1 remains separately attributed.
Guest flow: January 15–17 Single quote £200 plus £25 cleaning and £15 service. Empty submission displayed validation errors. Valid synthetic booking returned 201 and confirmed the selected dates. Same-day deep link quoted £40; reversed dates quoted minus £160 twice. Availability search returned Single, Double and Suite. The AI independently observed placeholder descriptions. The candidate screenshot and timing remain outstanding.
Owner flow: signed in, rejected an empty room form, created a tagged Twin priced £137, located the guest reservation, opened the tagged enquiry and verified its body. Owner booking row showed 200; whether this field excludes fees is a product question. The fresh public page showed only the three original room types while the new room existed. Cache or listing policy needs investigation. Owned booking, room and enquiry were removed; revisiting admin after logout required login.
Integration: captured the synthetic enquiry POST and compared the 200 response with the guest acknowledgement and owner inbox. With a malformed address, Edge displayed native validation and the service returned HTTP 400. No checkout payment, concurrent reservation or extended retention period was tested. Trace covers guest actions before owner authentication. See evidence/EDGE-GUEST/1796448251359/observations.jsonl.

## Follow-up guest inspection, AI-operated
Two short headed Edge inspections exercised field associations, footer navigation and local interruption. The malformed Message label was confirmed after reload. A simulated network interruption retained the enquiry draft and displayed retry feedback. Both footer links had an empty fragment. The immediate scroll capture is inconclusive because scrolling may animate. Evidence: evidence/exploratory/guest-inspection/. Neither run qualifies for the 45-minute minimum.

## Owner state transition follow-up, AI-operated
From 15:48:55 to 15:51:14 IST, authenticated room editing was investigated in Edge. The first edit returned 500. Its tag was subsequently absent, making the cause inconclusive in a resetting environment. With a new owned tag, the next edit returned 200. A fresh guest detail page showed the new description and £171 × 2 nights, plus £40 in fees. The owner list also showed £171. Deleting that tagged room returned HTTP 200. This validates the detail page; the timing guarantee for the general public listing remains an owner question. See evidence/exploratory/admin-edit/1796465931055/.

### P2 / TC-19 / TC-23 ? AI booking-boundary check

From 2026-12-05T16:08:00.426+05:30 to 2026-12-05T16:09:26.110+05:30, headed Edge tested checkout-exclusive occupancy on an owned room. A March 12?14 booking returned 201, a March 13?15 overlap returned 409, and a March 14?15 adjacent booking returned 201. Owner inspection found exactly the original and adjacent stays. Both bookings and the room were removed with HTTP 200. The generic conflict message did not explain the overlap. No additional defect was counted. This short run adds no qualifying session time. Evidence: evidence/exploratory/stay-boundaries/1796467076887/observations.jsonl.
