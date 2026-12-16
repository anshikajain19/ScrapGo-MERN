# API Reference

All paths start with /api. Use the session cookie for private requests. Writes need Content-Type application/json and Origin equal to APP_ORIGIN. The Postman collection includes request bodies. Responses are JSON objects or arrays except for the receipt. Errors use an error string.

|Method and path|Access and behavior|
|---|---|
|GET /rates|Public categories without rate history|
|POST /auth/register|Customer or Collector, contact, email, password and confirm. Collectors also send business, vehicle, comma-separated areas and category IDs|
|POST /auth/login|Email and password. Sets a seven-day cookie|
|POST /logout|Invalidate sessions using the account version|
|GET or PATCH /me|Read or update profile. Actions password and deactivate require current password in current|
|PATCH /availability|Collector toggles availability|
|GET /users, PATCH /users/:id|Admin lists users or changes active or verification|
|GET or POST /categories|Admin lists or saves name, group, description, unit, rate, enabled and optional id|
|GET /available|Eligible collector queue|
|GET /pickups|Scoped jobs including embedded transactions and reviews|
|POST /pickups|Customer submits items, location, date, slot, optional description and photo|
|PATCH /pickups/:id|Role-checked action as listed below|
|GET /pickups/:id/receipt|Completed job PDF for customer, assigned collector or admin|
|GET /analytics|Scoped totals, months and materials|
|GET or PATCH /notifications|List or mark all read|
|GET or POST /tickets|List accessible tickets or create with message|
|PATCH /tickets/:id|Admin sends response and status|

Pickup action values are case sensitive. Accept and Decline apply to the collector queue. Assign uses collector ID. Reschedule takes date and slot. Cancel, Reject and Resolve take reason. The collector sends Scheduled, On the Way, Collected with actual quantities in item order, then Completed with method and paid set to true. Review requires rating 1–5 and optional review.

Success uses 200 or 201. Invalid fields return 400, missing credentials 401, forbidden operations 403, unavailable records 404, conflicting updates 409 and excessive authentication requests 429. Photos use a JPEG or PNG data URL under 700,000 characters. The browser limits files to 500 KB.

Import ScrapGo.postman_collection.json into Postman. Set the local collection password variable to the printed demo password. Enable cookies and run requests in order on an unmodified private demo. This creates a fictional completed pickup and a support ticket. The first rates request saves the Newspaper ID and price. The booking request saves the pickup ID. Changing login replaces the current cookie. The collection itself has not been executed in Postman.
