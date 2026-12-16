# ScrapGo
**A Digital Platform for Scrap Collection and Waste Management**  
B.Tech CSE minor project · Bhopal, Madhya Pradesh

A household estimates a mixed load, books a doorstep collection and tracks the assigned collector. The collector measures each material and records an external payment. The seller gets a PDF receipt. An administrator approves collectors and maintains prices.

## Start a private Mac demo
Use Node.js 24 with npm. Unzip the archive, then open Terminal in the ScrapGo directory.

```sh
npm ci
npm run demo
```

The first run needs internet for packages and a MongoDB binary. Allow the build to finish. Open http://localhost:4000 and use the local password printed in Terminal. Keep the terminal running. Stop with Control-C. Use the same folder for subsequent sessions. No Atlas account is needed. This mode starts a real local MongoDB process using .demo-data and overrides MONGODB_URI only for its child processes. Keep .env and .demo-data private. Avoid running two copies.

|Email|Access|
|---|---|
|customer@scrapgo.test|Customer with examples|
|seller@scrapgo.test|Second customer|
|collector@scrapgo.test|Approved collector|
|pending@scrapgo.test|Collector awaiting approval initially|
|admin@scrapgo.test|Administrator|

Rates, demo identities, pickup examples and example payments are illustrative. Use fictional details. No money moves through ScrapGo.

## Developer commands
See [Setup](docs/Setup.md) for external MongoDB, deployment and tests. See [Demonstration](docs/Demo.md) before the evaluation. Study [Code walkthrough](docs/Walkthrough.md) and [Viva](docs/Viva.md). The numbered report files cover the proposal, system diagrams, API, testing and scope.

## Source map
- .env.example
- .gitignore
- README.md
- TASKS.md
- client/common.jsx
- client/dashboard.jsx
- client/index.html
- client/jobs.jsx
- client/main.jsx
- client/postcss.config.js
- client/public.jsx
- client/public/collection.svg
- client/style.css
- client/vite.config.js
- docs/01-Abstract.md
- docs/02-Introduction.md
- docs/03-Problem-Statement.md
- docs/04-Project-Objectives.md
- docs/05-Existing-System.md
- docs/06-Proposed-System.md
- docs/07-Functional-Requirements.md
- docs/08-Non-Functional-Requirements.md
- docs/09-Hardware-and-Software-Requirements.md
- docs/10-Technology-Stack.md
- docs/11-System-Architecture.md
- docs/12-Database-Design.md
- docs/13-ER-Diagram.md
- docs/14-Data-Flow-Diagrams.md
- docs/15-Use-Case-Diagram.md
- docs/16-Activity-Diagram.md
- docs/17-Sequence-Diagram.md
- docs/18-Module-Descriptions.md
- docs/19-API-Reference.md
- docs/20-Test-Results.md
- docs/21-Limitations.md
- docs/22-Future-Scope.md
- docs/23-Conclusion.md
- docs/Demo.md
- docs/ScrapGo.postman_collection.json
- docs/Setup.md
- docs/Viva.md
- docs/Walkthrough.md
- eslint.config.js
- package-lock.json
- package.json
- render.yaml
- server/api.js
- server/app.js
- server/browser.js
- server/demo.js
- server/models.js
- server/promote.js
- server/seed.js
- server/services.js
- server/setup.js
- server/test.js
- docs/Hosting.md
