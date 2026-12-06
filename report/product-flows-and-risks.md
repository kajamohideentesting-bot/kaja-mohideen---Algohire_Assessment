# Product brief
A small bed-and-breakfast sells a perishable resource: a room for a particular night. An incorrect confirmation can leave a guest stranded even if every page appeared to work. The assessment describes three distinct systems: the booking website and its own service, an independent practice API, and a supplied synthetic database. Their record identifiers have no common meaning.

## Users and intended flows
- A prospective guest compares rooms, accessibility information and prices, chooses arrival and departure dates, and checks which rooms suit the whole stay.
- A booking guest selects a room, reviews the dates and cost, enters contact details, submits once and needs a reliable confirmation. A guest with a question submits an enquiry and needs to know the owner received it.
- The owner signs into administration, maintains room details and prices, reviews bookings against the calendar, and reads incoming messages. A change to inventory or availability should reach the guest flow before the next reservation is accepted.

## Ranked business risks
| Rank | Failure | Why it matters |
|---|---|---|
| 1 | Two confirmed stays cover the same room-night | The owner can honour only one booking. The second guest may discover the problem at arrival. |
| 2 | Booking succeeds but the guest sees failure, or a confirmation appears before persistence | A retry can create another reservation. A false confirmation leaves the guest without accommodation. |
| 3 | Admin changes or private guest details reach the wrong audience | Incorrect access can affect multiple bookings or disclose contact information. |
| 4 | Displayed total disagrees with nights multiplied by the agreed nightly rate | The price dispute reaches payment, costing revenue and trust even if the room remains available. |
| 5 | A valid enquiry appears sent but never reaches the owner | Guests lose the only route to clarify accessibility or arrival arrangements before committing. |

## Assumptions and questions for the owner
1. I assume checkout frees a room that day, as specified for the SQL exercise. Does the website use the property’s timezone and the same rule for same-day turnover?
2. I assume confirmation requires a durable booking. What identifier should guests receive and how should a retry after an interrupted response behave?
3. I assume a quoted price applies to the selected stay. Are deposits, taxes, discounts and rate changes included in that quote?
4. I assume room edits should reach the public site promptly. Is there a permitted cache delay and what happens to existing confirmed stays after a room edit?
5. What enquiry acknowledgment and owner response time do guests expect? Who may see message contents and for how long?
