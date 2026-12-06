# API and website results
The standalone Postman run used Newman, one iteration and the public practice host. Requests 01–07 obtained a runtime token, created an owned synthetic booking, read it back, replaced the price, changed additional needs, deleted it and verified absence. Actual codes in order were 200, 200, 200, 200, 200, 201 and 404. The complete comparison included the created guest tag, persisted payload, numeric price, patch retention, JSON media type and a diagnostic 10-second time limit. See evidence/API-01/run.json.

## Authentication
An issued token in a Cookie authorized PUT, PATCH and DELETE. Requests 13 and 14 returned 403 with missing and incorrect write credentials. Request 15 returned HTTP 200 with a reason field and no token for a wrong login. Request 16 successfully patched the owned booking with HTTP Basic. Request 17 supplied a token to a public GET and received 200; the same resource had been readable without a token. Credentials and token values are excluded from the capture.

The initial run contained a Basic-auth configuration error. I replaced its failing pre-request script with Postman's native Basic auth and reran with new owned records. The corrected run executed 21 standalone requests with 76 of 78 assertions passing. Both failures are the documented checkout-filter discrepancy. The initial and corrected results are retained separately. All three owned bookings from each run received successful cleanup responses.

## Three differences from the documentation
- GetBookingIds describes checkout as a lower bound. A tagged January 15 checkout was absent for January 14 and present for January 16. Both filters returned HTTP 200. The paired assertions failed on ID membership, not transport.
- DeleteBooking's success table says 200. Its own example and the observed response use 201. The subsequent GET returned 404.
- HealthCheck's success table says 200. Its example and the deployed GET /ping returned 201 Created.

Compare evidence/API-01/documentation.json with the named requests in evidence/API-01/run.json. The two status findings affect independent endpoints and share a documentation pattern.

## Website and its own API
In Chromium DevTools Protocol, a guest enquiry produced POST /ui-api/message. The browser displayed the tagged sender's acknowledgement after HTTP 200 and a success boolean. Replaying the same fields in Newman with only the email changed to qa.example.invalid produced HTTP 400 and a well-formed-email validation message. TC-26 separately verified user-visible malformed-email feedback. The tested variation showed agreement. Evidence: evidence/WEB-02/comparison.json and confirmation.png.

## From data to API
SQL A06 identified both zero-duration and reversed stays. Standalone requests 08–09 demonstrated that a zero-night stay could be created and read back. Requests 11–12 did the same for a checkout before check-in. These are distinct boundary inputs with a common missing duration rule. Neither exercise links the supplied SQL fixture to the live service.

The second, independent comparison concerns monetary values. SQL A02 returned room 7 with a zero nightly rate. The standalone API exposes totalprice for the stay. On a positive-length stay, submitting totalprice 0 returned HTTP 200 and an owned booking ID. A separate GET returned the same tag and zero total. Cleanup returned 201 and the final GET returned 404. This demonstrates that a zero price can persist at both layers. Complimentary stays may be intentional, so this observation adds no defect to the count. See evidence/API-02/run.json for the request, response and read-back.

## Focused negative validation
Five new invalid-input probes returned two 500s and three 200s. Negative price returned -8, nonnumeric price returned null and a whitespace family name returned an empty string. Each of the three owned IDs received a successful delete response. See evidence/API-03/run.json. BUG-13 and BUG-14 are counted separately for server error handling and successful creation of an invalid price.
