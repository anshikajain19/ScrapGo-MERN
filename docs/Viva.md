# 40 viva questions and answers

1. **What problem does ScrapGo address?** It coordinates doorstep scrap sales with a recorded quote and pickup history.
2. **Who uses it?** Customers, collectors and administrators.
3. **What is MERN?** MongoDB, Express, React and Node.js.
4. **What does React do?** It renders the screens and updates them when state changes.
5. **What is a component?** A reusable interface function such as Calculator.
6. **What is state?** Data that can change while a screen is open, such as the current booking step.
7. **Why use Context?** It shares the signed-in user, rates and actions across screens.
8. **What is React Router?** It connects URLs to client views.
9. **Why Vite?** It serves the development interface and builds production assets.
10. **What does Node do?** It runs JavaScript on the server.
11. **Why Express?** It matches HTTP requests to handlers and runs middleware.
12. **What is middleware?** Code that processes a request before its final handler.
13. **What is REST?** An approach that represents resources with URLs and uses HTTP operations.
14. **Where is GET used?** GET /api/rates reads the category list.
15. **Where is POST used?** POST /api/pickups creates a booking.
16. **Why PATCH?** It updates part of a record, such as its status.
17. **What is MongoDB?** A database that stores structured documents in collections.
18. **Why Mongoose?** It defines document shapes, validates fields and provides queries.
19. **What is an ObjectId?** A MongoDB identifier used for pickups and references.
20. **What is an index?** A structure for finding matching documents efficiently.
21. **How are duplicate emails prevented?** Emails are normalized and have a unique database index.
22. **What is authentication?** Checking the identity of the person signing in.
23. **What is authorization?** Deciding whether that identity may perform the requested action.
24. **How are passwords stored?** bcryptjs produces a salted hash for comparison.
25. **What is JWT?** A signed token containing the account ID, session version and expiry.
26. **Why HTTP-only cookies?** Browser scripts cannot directly read those cookies.
27. **How does logout work?** The server increments the session version and clears the cookie, signing out other sessions too.
28. **What limits cross-site writes?** An exact origin check, JSON requirement and SameSite cookie.
29. **How is a collector approved?** An administrator reviews the registration and changes verification to Approved.
30. **How is privacy maintained?** The available queue only returns locality, slot, ID, materials, status and estimate.
31. **How is the estimate calculated?** Multiply each quantity by its stored rate, round to paise and sum.
32. **Why preserve the rate?** A later price edit should not change an accepted quote.
33. **Can two collectors accept one job?** A version-checked save allows one winner and rejects conflicting edits.
34. **What is HTTP 409?** A conflict with existing data or a concurrent change.
35. **What changes after rescheduling?** The job returns to Pending and the prior assignment is cleared.
36. **How is final payment calculated?** Actual quantities replace estimates in the same rate calculation.
37. **Does the app transfer money?** No. It records a confirmed external Cash or UPI payment.
38. **How is a receipt made?** The server checks access and completion before PDFKit streams a PDF.
39. **How was it tested?** Supertest exercised Express with MongoDB and Playwright exercised Chromium.
40. **What would you improve first?** Add slot capacity and stronger identity verification before a real pilot.
