import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { api } from "./api.js";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
if (!process.env.APP_ORIGIN && process.env.RENDER_EXTERNAL_URL)
  process.env.APP_ORIGIN = new URL(process.env.RENDER_EXTERNAL_URL).origin;
export const app = express(),
  dev = process.argv.includes("--dev");
if (process.env.TRUST_PROXY_HOPS)
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
app.use(
  helmet({
    contentSecurityPolicy: dev
      ? false
      : { directives: { "upgrade-insecure-requests": null } },
    strictTransportSecurity: process.env.NODE_ENV === "production",
  }),
);
app.get("/health", async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({ ready: true });
  } catch {
    res.status(503).json({ ready: false });
  }
});
app.use("/api", express.json({ limit: "1mb" }), cookieParser(), api);
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status =
    err.code === 11000 || err.name === "VersionError"
      ? 409
      : err.status ||
        (["ValidationError", "CastError"].includes(err.name) ? 400 : 500);
  res.status(status).json({
    error:
      status === 409
        ? "Duplicate or changed record. Refresh and retry."
        : status >= 500
          ? "Service unavailable"
          : err.status && !err.type
            ? err.message
            : "Check your input",
  });
});
if (pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (
    !process.env.APP_ORIGIN ||
    process.env.JWT_SECRET?.length < 32 ||
    !process.env.JWT_SECRET
  )
    throw Error("Check .env");
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch {
    console.error("MongoDB unavailable. Check MONGODB_URI and network.");
    process.exit(1);
  }
  if (dev)
    app.use(
      (
        await (
          await import("vite")
        ).createServer({ root: "client", server: { middlewareMode: true } })
      ).middlewares,
    );
  else {
    app.use(express.static("client/dist"));
    app.get("/{*path}", (req, res) =>
      res.sendFile(resolve("client/dist/index.html")),
    );
  }
  app.listen(
    process.env.PORT || 4000,
    process.env.NODE_ENV === "production" ? "0.0.0.0" : "localhost",
    () => console.log(process.env.APP_ORIGIN),
  );
}
