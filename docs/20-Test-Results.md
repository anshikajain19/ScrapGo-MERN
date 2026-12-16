# Test Results

Local Linux verification with Node 24, MongoDB 7.0.24 and headless Chromium. The browser and test MongoDB binaries were supplied locally. The first-run download on macOS was not exercised.

|Case|Expected and observed result|
|---|---|
|Install, ESLint, Vite|Dependencies installed, lint clean and production build succeeded|
|Node test suite|Five tests including the parent lifecycle passed, zero failures|
|Registration and login|Customer created and signed in. Duplicate, invalid password, missing input and public Admin rejected|
|Access|No cookie, unauthorized user list, missing origin and another collector’s receipt blocked|
|Booking|Past slot, negative weight and price tampering rejected. Reschedule and cancellation accepted|
|Concurrency|Two approved collectors attempted one job. One 200 and one 409|
|Pricing|5 kg at ₹10 estimated ₹50. Changed database rate to ₹99. Actual 6 kg settled at ₹60|
|Settlement|Skipped transitions rejected. UPI record persisted, PDF signature verified, rating and analytics checked|
|Account and support|Admin price history, support reply, mark read, password change and deactivation passed|
|Database offline|Server exited with a clear error|
|Seed|Repeated on same development database without duplicate-key failure|
|Browser|Calculated two rows, signed in, booked, refreshed session, used mobile menu, approved collector, accepted, weighed, confirmed cash, reviewed and inspected admin record|
|Viewport|No horizontal overflow on home at 390, 768 and 1366 pixels or customer pickups at 390 pixels|

No TypeScript compilation applies. Atlas, Render, Safari, macOS installation, PDF visual layout, photo validation edge cases, CSV content, every admin action and every screen width were not exhaustively tested.
