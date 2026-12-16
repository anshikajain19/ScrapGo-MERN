import "./setup.js";
import { config } from "dotenv";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { MongoMemoryServer } from "mongodb-memory-server";
config();
if (
  process.env.NODE_ENV === "production" ||
  process.env.APP_ORIGIN !== "http://localhost:4000"
)
  throw Error("Use a local demo .env");
const dbPath = resolve(".demo-data");
mkdirSync(dbPath, { recursive: true });
const db = await MongoMemoryServer.create({
  instance: {
    dbPath,
    storageEngine: "wiredTiger",
    args: [
      "--nounixsocket",
      "--setParameter",
      "diagnosticDataCollectionEnabled=false",
    ],
  },
});
process.env.MONGODB_URI = db.getUri("scrapgo");
const run = (file) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [file], { stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code, signal) =>
      code && !signal ? reject(Error(file + " failed")) : resolve(),
    );
  });
try {
  await run("server/seed.js");
  console.log("Local demo password:", process.env.DEMO_PASSWORD);
  await run("server/app.js");
} finally {
  await db.stop({ doCleanup: false });
}
