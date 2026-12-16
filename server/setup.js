import fs from "node:fs";
import { randomBytes } from "node:crypto";
if (!fs.existsSync(".env"))
  fs.writeFileSync(
    ".env",
    fs
      .readFileSync(".env.example", "utf8")
      .replace("JWT_SECRET=", "JWT_SECRET=" + randomBytes(48).toString("hex"))
      .replace(
        "DEMO_PASSWORD=",
        "DEMO_PASSWORD=" + randomBytes(12).toString("hex"),
      ),
    { flag: "wx", mode: 0o600 },
  );
