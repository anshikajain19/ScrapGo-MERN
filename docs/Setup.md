# Installation, database and deployment
## macOS
Run node -v and npm -v. If Node is missing and Homebrew is installed, run brew install node@24 and add its bin directory to PATH with the command below. Otherwise install Node 24 directly. Use the README for the simplest demo.

```sh
export PATH="$(brew --prefix node@24)/bin:$PATH"
cd ~/Downloads/ScrapGo
npm ci
npm run setup
```

Setup creates .env only when missing. APP_ORIGIN must exactly match the browser including scheme and port, without a trailing slash. PORT defaults to 4000. JWT_SECRET is generated locally and must remain private and at least 32 characters. DEMO_PASSWORD is random and used only for sample users. To retrieve it locally run grep '^DEMO_PASSWORD=' .env. Reseeding preserves account passwords. Keep the original .env. Set MONGOMS_SYSTEM_BINARY to the absolute mongod path if the binary download is blocked and you have a local installation.

## Existing local database or Atlas
Use a separate development database. Start the local MongoDB daemon for mongodb://127.0.0.1:27017/scrapgo or use an Atlas cluster. For Atlas, create a database user with readWrite on scrapgo, allow your current IP, copy the driver connection string, insert the URL-encoded credentials and specify /scrapgo before the query string. Set MONGODB_URI in .env. Never include the URI in frontend code. Check DNS, IP access and credentials if startup exits.

```sh
npm run seed
npm run dev
```

Use this pair instead of demo for an external development database. The development server uses Vite middleware. The seed looks up sample users by email, categories by name and sample jobs and notices by stable keys. It never clears data. Rerunning after renaming a seeded category can recreate the original name. Only seed a private demonstration database. If port 4000 is busy stop the previous app or adjust PORT and APP_ORIGIN together in external mode.

## Checks
Run npm run lint, npm test and npm run build. Tests launch an isolated MongoDB process. JavaScript has no separate TypeScript check. For browser checks start a freshly seeded, disposable local demo with npm run demo and run node server/browser.js from another terminal. Chrome is expected in Applications, or set CHROME_PATH. This script creates a booking, approves the pending demo account, completes the pickup and leaves a review. Use a new demo directory for each run.


## Hosted college demonstration
See [Hosting](Hosting.md) for the free demo configuration.
