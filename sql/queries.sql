-- Load seed.sql in DB Fiddle's Schema SQL pane. Run this file in Query SQL.
-- The fixture's clock is 2026-03-01 00:00. Dates are local calendar dates.
-- Environment: capture engine version and reference instant alongside the output.
SELECT version() AS engine, timestamp '2026-03-01 00:00' AS reference_now;

-- Q1: Count confirmed ledger entries and booked value per room, retaining rooms with zero matches.
-- Treat status case-insensitively; malformed stays still belong to the financial ledger.
SELECT r.id, r.room_number, count(b.id) AS confirmed_count, coalesce(sum(b.totalprice),0) AS booked_value
FROM rooms r LEFT JOIN bookings b ON b.room_id=r.id AND lower(b.status)='confirmed'
GROUP BY r.id,r.room_number ORDER BY r.id;

-- Q2: Count all booking attempts per guest identity, including cancellations; do not merge suspected duplicates.
SELECT g.id, g.firstname, g.lastname, count(*) AS booking_count
FROM guests g JOIN bookings b ON b.guest_id=g.id
GROUP BY g.id,g.firstname,g.lastname HAVING count(*)>1 ORDER BY g.id;

-- Q3: Find room IDs free on both nights in [March 12, March 14); invalid stays consume no inventory.
SELECT r.id,r.room_number FROM rooms r WHERE NOT EXISTS (
 SELECT 1 FROM bookings b WHERE b.room_id=r.id AND lower(b.status)='confirmed'
 AND b.checkout>b.checkin AND b.checkin<date '2026-03-14' AND b.checkout>date '2026-03-12'
) ORDER BY r.id;

-- Q4: Clip valid confirmed stays to March; count sold nights and unique occupied nights separately.
SELECT r.id,r.room_number,count(n.night) AS sold_nights,count(DISTINCT n.night) AS occupied_nights
FROM rooms r LEFT JOIN bookings b ON r.id=b.room_id AND lower(b.status)='confirmed'
LEFT JOIN LATERAL generate_series(greatest(b.checkin,date '2026-03-01')::timestamp,
 (least(b.checkout,date '2026-04-01')-1)::timestamp,interval '1 day') n(night) ON b.id IS NOT NULL
GROUP BY r.id,r.room_number ORDER BY r.id;

-- AUDIT: Each row identifies the affected source IDs. Policy-dependent checks require owner confirmation.
SELECT * FROM (
 SELECT 'A01 room number collision' AS check_name, string_agg(id::text,',' ORDER BY id) AS ids FROM rooms GROUP BY room_number HAVING count(*)>1
 UNION ALL SELECT 'A02 missing or zero rate',id::text FROM rooms WHERE price_per_night IS NULL OR price_per_night<=0
 UNION ALL SELECT 'A03 duplicate guest contact',string_agg(id::text,',' ORDER BY id) FROM guests GROUP BY lower(email),phone HAVING count(*)>1
 UNION ALL SELECT 'A04 email format',id::text FROM guests WHERE email !~ '^[^ @]+@[^ @]+[.][^ @]+$'
 UNION ALL SELECT 'A05 missing phone (policy)',id::text FROM guests WHERE phone IS NULL
 UNION ALL SELECT 'A06 invalid stay length',id::text FROM bookings WHERE checkout<=checkin
 UNION ALL SELECT 'A07 booking missing room',b.id::text FROM bookings b LEFT JOIN rooms r ON r.id=b.room_id WHERE r.id IS NULL
 UNION ALL SELECT 'A08 booking missing guest',b.id::text FROM bookings b LEFT JOIN guests g ON g.id=b.guest_id WHERE g.id IS NULL
 UNION ALL SELECT 'A09 confirmed room overlap',a.id||','||b.id FROM bookings a JOIN bookings b ON a.id<b.id AND a.room_id=b.room_id
 WHERE lower(a.status)='confirmed' AND lower(b.status)='confirmed' AND a.checkout>a.checkin AND b.checkout>b.checkin AND a.checkin<b.checkout AND b.checkin<a.checkout
 UNION ALL SELECT 'A10 noncanonical status',id::text FROM bookings WHERE status<>lower(trim(status))
 UNION ALL SELECT 'A11 booked after departure',id::text FROM bookings WHERE created_at::date>checkout
 UNION ALL SELECT 'A12 price mismatch (rate policy)',b.id::text FROM bookings b JOIN rooms r ON r.id=b.room_id WHERE b.checkout>b.checkin AND b.totalprice<>(b.checkout-b.checkin)*r.price_per_night
 UNION ALL SELECT 'A13 duplicate captured payment',string_agg(id::text,',' ORDER BY id) FROM payments WHERE status='captured' GROUP BY booking_id,amount,kind,paid_at HAVING count(*)>1
 UNION ALL SELECT 'A14 orphan payment',p.id::text FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id WHERE b.id IS NULL
 UNION ALL SELECT 'A15 orphan message',m.id::text FROM messages m LEFT JOIN guests g ON g.id=m.guest_id WHERE g.id IS NULL
 UNION ALL SELECT 'A16 capture exceeds booked price',b.id::text FROM bookings b JOIN payments p ON p.booking_id=b.id WHERE p.status='captured' GROUP BY b.id,b.totalprice HAVING sum(CASE WHEN p.kind='refund' THEN -p.amount ELSE p.amount END)>b.totalprice
 UNION ALL SELECT 'A17 cancelled with retained charge (refund policy)',b.id::text FROM bookings b JOIN payments p ON p.booking_id=b.id WHERE lower(b.status)='cancelled' AND p.status='captured' GROUP BY b.id HAVING sum(CASE WHEN p.kind='refund' THEN -p.amount ELSE p.amount END)>0
 UNION ALL SELECT 'A18 paid deposit without captured charge',b.id::text FROM bookings b WHERE b.depositpaid AND NOT EXISTS(SELECT 1 FROM payments p WHERE p.booking_id=b.id AND p.kind='charge' AND p.status='captured')
 UNION ALL SELECT 'A19 payment predates booking',p.id::text FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.paid_at<b.created_at
 UNION ALL SELECT 'A20 booking created before guest',b.id::text FROM bookings b JOIN guests g ON g.id=b.guest_id WHERE b.created_at::date<g.created_at
 UNION ALL SELECT 'A21 unread at reference instant (service policy)',id::text FROM messages WHERE NOT is_read AND created_at<timestamp '2026-03-01 00:00'-interval '7 days'
) findings ORDER BY check_name,ids;
