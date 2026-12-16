import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import PDF from "pdfkit";
import { User, Pickup, Category, Ticket, Notice, flow } from "./models.js";
import {
  check,
  str,
  profile,
  schedule,
  quantity,
  amount,
  eligible,
  book,
  stats,
} from "./services.js";
export const api = express.Router();
const admin = (req, res, next) => {
  check(req.user.role === "Admin", "Admin access required", 403);
  next();
};
const emailOf = (b) => {
  const email = str(b.email).toLowerCase();
  check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), "Invalid email");
  return email;
};
async function hash(b) {
  check(
    typeof b.password === "string" &&
      b.password === b.password.trim() &&
      b.password.length >= 8 &&
      Buffer.byteLength(b.password) <= 72 &&
      b.password === b.confirm,
    "Use matching passwords of 8–72 bytes without surrounding spaces",
  );
  return bcrypt.hash(b.password, 12);
}
const cookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
function session(res, u) {
  res.cookie(
    "session",
    jwt.sign({ id: u.id, v: u.version }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    }),
    { ...cookie, maxAge: 604800000 },
  );
  res.json({ role: u.role });
}
api.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method !== "GET")
    check(
      req.is("application/json") &&
        req.get("origin") === process.env.APP_ORIGIN,
      "Invalid origin or content type",
      403,
    );
  next();
});
api.get("/mode", (req, res) =>
  res.json({ college: process.env.COLLEGE_DEMO === "true" }),
);
api.get("/rates", async (req, res) =>
  res.json(await Category.find().select("-history").sort({ createdAt: 1 })),
);
api.use(
  "/auth",
  rateLimit({
    windowMs: 900000,
    limit: 40,
    message: { error: "Try again later" },
  }),
);
api.post("/auth/register", async ({ body: b }, res) => {
  check(
    process.env.COLLEGE_DEMO !== "true",
    "Registration is closed for this college demo",
    403,
  );
  check(["Customer", "Collector"].includes(b.role), "Invalid role");
  const u = await User.create({
    ...(await profile(b, b.role)),
    email: emailOf(b),
    hash: await hash(b),
    role: b.role,
  });
  session(res.status(201), u);
});
api.post("/auth/login", async ({ body: b }, res) => {
  if (process.env.COLLEGE_DEMO === "true")
    check(
      /^(admin|collector|customer|seller|pending)@scrapgo\.test$/.test(
        emailOf(b),
      ),
      "Demo accounts only",
      403,
    );
  const u = await User.findOne({ email: emailOf(b) }).select("+hash");
  check(
    u?.active && (await bcrypt.compare(str(b.password), u.hash)),
    "Invalid credentials or inactive account",
    401,
  );
  session(res, u);
});
api.use(async (req, res, next) => {
  let payload;
  try {
    payload = jwt.verify(req.cookies.session, process.env.JWT_SECRET);
  } catch {
    check(false, "Sign in to continue", 401);
  }
  const u = await User.findById(payload.id);
  check(u?.active && u.version === payload.v, "Session expired", 401);
  req.user = u;
  next();
});
api.get("/me", ({ user }, res) => res.json(user));
api.post("/logout", async ({ user }, res) => {
  await User.updateOne({ _id: user.id }, { $inc: { version: 1 } });
  res.clearCookie("session", cookie).json({ ok: true });
});
api.patch("/me", async ({ user: u, body: b }, res) => {
  if (b.action === "password" || b.action === "deactivate") {
    const current = await User.findById(u.id).select("+hash");
    check(
      await bcrypt.compare(str(b.current), current.hash),
      "Incorrect password",
    );
    if (b.action === "password") u.hash = await hash(b);
    else {
      check(u.role !== "Admin", "Admin cannot deactivate");
      u.active = false;
    }
    u.version++;
  } else {
    Object.assign(u, await profile(b, u.role));
    if (u.role === "Collector") u.verification = "Pending";
  }
  await u.save();
  if (!u.active) return res.clearCookie("session", cookie).json({ ok: true });
  session(res, u);
});
api.patch("/availability", async ({ user }, res) => {
  check(user.role === "Collector", "Collector required", 403);
  user.available = !user.available;
  await user.save();
  res.json(user);
});
api.get("/users", admin, async (req, res) => res.json(await User.find()));
api.patch("/users/:id", admin, async ({ params, body: b }, res) => {
  const u = await User.findById(params.id);
  check(u && u.role !== "Admin");
  if (typeof b.active === "boolean") {
    u.active = b.active;
    u.version++;
  } else {
    check(
      u.role === "Collector" &&
        ["Approved", "Rejected"].includes(b.verification),
    );
    u.verification = b.verification;
  }
  await u.save();
  await Notice.create({
    user: u.id,
    message: "Account update • " + (u.active ? u.verification : "Inactive"),
  });
  res.json(u);
});
api.get("/categories", admin, async (req, res) =>
  res.json(await Category.find()),
);
api.post("/categories", admin, async ({ body: b }, res) => {
  check(
    Number.isFinite(b.rate) &&
      b.rate > 0 &&
      b.rate <= 1000000 &&
      +b.rate.toFixed(2) === b.rate &&
      typeof b.enabled === "boolean",
  );
  const c = b.id ? await Category.findById(str(b.id)) : new Category();
  check(c);
  if (c.rate !== b.rate) c.history.push({ rate: b.rate, at: new Date() });
  Object.assign(c, {
    name: str(b.name, 60),
    group: str(b.group, 40),
    description: str(b.description),
    unit: b.unit,
    rate: b.rate,
    enabled: b.enabled,
  });
  res.json(await c.save());
});
api.get("/tickets", async ({ user }, res) =>
  res.json(
    await Ticket.find(user.role === "Admin" ? {} : { user: user.id }).sort(
      "-createdAt",
    ),
  ),
);
api.post("/tickets", async ({ user, body }, res) =>
  res
    .status(201)
    .json(
      await Ticket.create({ user: user.id, message: str(body.message, 1000) }),
    ),
);
api.patch("/tickets/:id", admin, async ({ params, body: b }, res) => {
  const t = await Ticket.findById(params.id);
  check(t && ["Open", "In progress", "Resolved"].includes(b.status));
  t.response = str(b.response, 1000);
  t.status = b.status;
  await t.save();
  await Notice.create({
    user: t.user,
    message: "Support • " + t.status + " • " + t.response,
  });
  res.json(t);
});
api.get("/notifications", async ({ user }, res) =>
  res.json(await Notice.find({ user: user.id }).sort("-createdAt")),
);
api.patch("/notifications", async ({ user }, res) =>
  res.json(await Notice.updateMany({ user: user.id }, { read: true })),
);
function scope(u) {
  return u.role === "Admin"
    ? {}
    : u.role === "Customer"
      ? { customer: u.id }
      : { collector: u.id };
}
api.get("/analytics", async ({ user }, res) =>
  res.json(stats(await Pickup.find(scope(user)).select("-photo"))),
);
api.get("/pickups", async ({ user }, res) =>
  res.json(
    await Pickup.find(scope(user)).select("-declined").sort("-updatedAt"),
  ),
);
api.get("/available", async ({ user: u }, res) => {
  check(u.role === "Collector", "Collector required", 403);
  const rows = await Pickup.find({
    status: "Pending",
    declined: { $ne: u._id },
  }).select("location.locality items date slot estimate status");
  res.json(rows.filter((p) => eligible(u, p)));
});
async function notify(p) {
  await Notice.insertMany(
    [p.customer, p.collector].filter(Boolean).map((user) => ({
      user,
      message: "Pickup " + p.id.slice(-8) + " • " + p.history.at(-1).status,
    })),
  );
}
api.post("/pickups", async ({ user, body }, res) => {
  check(user.role === "Customer", "Customer required", 403);
  const p = await book(body, user);
  await notify(p);
  res.status(201).json(p);
});
api.patch("/pickups/:id", async ({ user: u, body: b, params }, res) => {
  const p = await Pickup.findById(params.id);
  check(p, "Pickup missing", 404);
  const a = b.action,
    isAdmin = u.role === "Admin",
    owner = p.customer.equals(u._id),
    early = flow.slice(0, 3).includes(p.status);
  let reason = "",
    event = a;
  if (["Accept", "Decline", "Assign"].includes(a)) {
    const c =
      a === "Assign" && isAdmin ? await User.findById(str(b.collector)) : u;
    check(
      c &&
        eligible(c, p) &&
        (a === "Assign"
          ? isAdmin && early
          : p.status === "Pending" && !p.declined.includes(u._id)),
      "Request unavailable",
      409,
    );
    if (a === "Decline") {
      p.declined.push(u._id);
      await p.save();
      return res.json({ ok: true });
    }
    p.collector = c._id;
    p.collectorName = c.name;
    p.status = "Accepted";
    event = a === "Assign" ? "Assigned" : "Accepted";
  } else if (a === "Cancel" || a === "Reject") {
    check(
      early && (isAdmin || (owner && a === "Cancel")),
      "Cannot cancel",
      403,
    );
    reason = str(b.reason);
    event = p.status = a === "Cancel" ? "Cancelled" : "Rejected";
  } else if (a === "Reschedule") {
    check(owner && early, "Cannot reschedule", 403);
    Object.assign(p, schedule(b));
    p.status = "Pending";
    p.collector = undefined;
    p.collectorName = undefined;
    p.declined = [];
  } else if (a === "Review") {
    check(
      owner &&
        p.status === "Completed" &&
        !p.rating &&
        Number.isInteger(b.rating) &&
        b.rating >= 1 &&
        b.rating <= 5,
    );
    p.rating = b.rating;
    p.review = str(b.review || "", 300, true);
  } else if (a === "Resolve") {
    check(isAdmin, "Admin required", 403);
    p.resolution = str(b.reason);
    reason = p.resolution;
  } else {
    check(
      u.role === "Collector" &&
        u.verification === "Approved" &&
        p.collector?.equals(u._id),
      "Assignment required",
      403,
    );
    check(
      ["Scheduled", "On the Way", "Collected", "Completed"].includes(a) &&
        flow[flow.indexOf(p.status) + 1] === a,
      "Invalid transition",
      409,
    );
    if (a === "Collected") {
      check(Array.isArray(b.actual) && b.actual.length === p.items.length);
      p.items.forEach((i, k) => (i.actual = quantity(b.actual[k], i.unit)));
      p.total = amount(p.items, "actual");
    }
    if (a === "Completed") {
      check(
        ["Cash", "UPI"].includes(b.method) && b.paid === true,
        "Confirm external payment",
      );
      p.method = b.method;
      p.paidAt = new Date();
    }
    p.status = a;
  }
  p.history.push({ status: event, at: new Date(), reason });
  // Optimistic concurrency includes __v in the atomic update predicate.
  await p.save();
  await notify(p);
  res.json(p);
});
api.get("/pickups/:id/receipt", async ({ params, user }, res) => {
  const p = await Pickup.findOne({
    _id: params.id,
    ...scope(user),
    status: "Completed",
  });
  check(p, "Receipt unavailable", 404);
  const pdf = new PDF();
  res.attachment("ScrapGo-" + p.id + ".pdf");
  pdf.pipe(res);
  pdf
    .fillColor("#166534")
    .fontSize(24)
    .text("ScrapGo / Collection receipt")
    .moveDown()
    .fontSize(12)
    .fillColor("#17211B")
    .text("Booking " + p.id)
    .text(p.location.name + "  /  " + p.collectorName)
    .text(
      p.paidAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST",
    )
    .moveDown();
  for (const i of p.items)
    pdf.text(
      i.name +
        "   " +
        i.actual +
        " " +
        i.unit +
        " x INR " +
        i.rate +
        " = INR " +
        amount([i], "actual").toFixed(2),
    );
  pdf
    .moveDown()
    .text("Estimate INR " + p.estimate)
    .fontSize(16)
    .text("Paid externally by " + p.method + "   INR " + p.total.toFixed(2))
    .end();
});
api.use((req, res) => res.status(404).json({ error: "Unknown endpoint" }));
