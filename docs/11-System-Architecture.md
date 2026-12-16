# System Architecture

Express hosts the built React client and the API on the same origin. All database access stays on the server.
```mermaid
flowchart TD
 Browser[React browser] -->|JSON and cookie| API[Express]
 API --> Guard[Session and role checks]
 Guard --> Logic[Validation and business rules]
 Logic --> Models[Mongoose]
 Models --> DB[(MongoDB)]
 Logic --> PDF[PDFKit receipt]
 PDF --> Browser
```
