# SQL data audit
PostgreSQL 16.11 on DB Fiddle returned six tables: engine metadata, four mandatory results and the audit. The fixed reference instant was 2026-03-01 00:00. Each A-code below selects one branch of the final query in sql/queries.sql. Exact row outputs and run metadata are in evidence/SQL-01/results.json. Possible causes are hypotheses.

The inventory query returned room IDs 2, 3, 4, 5 and 7 for both nights of March 12–14. Room 1 sold seven March nights across five distinct calendar nights. Room IDs 5 and 7 have zero confirmed bookings and zero booked value. Guest IDs 1, 2 and 6 each have two bookings. Occupancy uses room IDs because the fixture repeats a room number. An unavailable price needs resolution before sale, even when a room is physically free.

| Check | Returned IDs | Possible application cause | Preventive check or decision |
|---|---|---|---|
| A01 duplicate room number | Rooms 1,6 | Two inventory imports used different internal IDs | Unique property and room-number key |
| A02 null or zero rate | Rooms 5,7 | Catalogue accepted an incomplete or complimentary tariff | Require a populated rate and an explicit complimentary flag |
| A03 same normalized email and phone | Guests 1,4 | Case-sensitive guest matching | Confirm identity policy, then normalize email before deduplicating |
| A04 malformed email | Guest 5 | Import skipped address validation | Basic format check at input and persistence |
| A05 missing phone | Guest 3 | Optional field or incomplete record | Confirm whether phone is mandatory before imposing NOT NULL |
| A06 departure precedes or equals arrival | Bookings 3,4 | Dates validated independently | Required dates plus CHECK (checkout > checkin) |
| A07 dangling room ID | Booking 6 | Import referenced unavailable inventory | Foreign key to rooms with restricted deletion |
| A08 dangling guest ID | Booking 7 | Guest creation failed separately | Transactional create and foreign key to guests |
| A09 overlapping confirmed stays | Bookings 1,2 | Availability checked before a concurrent confirmation | Transactional PostgreSQL exclusion constraint on room ID and overlapping half-open confirmed ranges |
| A10 mixed status case | Booking 8 | Multiple writers used free text | Canonical enum or constrained lookup |
| A11 booking created after departure | Booking 5 | Backfill or unrestricted historical create | Require import provenance and validate timestamps for ordinary bookings |
| A12 total differs from current rate × nights | Booking 8 | Override, tax or later rate change | Store booked rate, adjustments and currency to audit the quote |
| A13 identical captured charges | Payments 2,3 | Retried payment callback | Unique provider transaction and idempotency key; matching values alone cannot establish duplicate settlement |
| A14 payment with missing booking | Payment 7 | Payment and reservation imported separately | Foreign key and validated staging import |
| A15 message with missing guest | Message 3 | Guest removed before message association was checked | Foreign key plus defined retention or anonymization policy |
| A16 captured amount exceeds booking total | Bookings 2,8 | Duplicate payment or missing adjustments | Reconcile net captures with quoted amount before settlement |
| A17 cancelled stay retains capture | Booking 9 | Refund pending or nonrefundable tariff | Store cancellation policy and track refund state |
| A18 paid flag lacks successful capture | Bookings 7,11 | Flag set before settlement or payment imported separately | Derive status from ledger or require a reconciled external payment |
| A19 payment timestamp precedes booking | Payment 9 | Clock skew or event reordering | Preserve source and ingestion times and validate out-of-order events |
| A20 booking precedes guest creation | Booking 9 | Historical import or reconstructed account | Validate creation chronology or record import provenance |
| A21 old unread message | Message 2 | Inbox backlog | Track inquiry age against an owner-approved SLA |

Rates, contact requirements, cancellation policies, clock ordering and inbox age need business confirmation. The SQL identifies the records to examine. It does not establish those policies or prove a real payment was taken.
