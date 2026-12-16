import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "./app.js";
import { Pickup, User, Category } from "./models.js";
test("Isolated MongoDB lifecycle", async (t) => {
  process.env.APP_ORIGIN = "http://localhost:4000";
  process.env.JWT_SECRET = randomBytes(36).toString("hex");
  const db = await MongoMemoryServer.create({
    instance: {
      args: [
        "--nounixsocket",
        "--setParameter",
        "diagnosticDataCollectionEnabled=false",
      ],
    },
  });
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await mongoose.connect(db.getUri());
  const customer = request.agent(app),
    one = request.agent(app),
    two = request.agent(app),
    admin = request.agent(app);
  const send = (a, url, b, status = 200, method = "post") =>
    a[method]("/api/" + url)
      .set("Origin", process.env.APP_ORIGIN)
      .send(b)
      .expect(status);
  const patch = (a, path, b, status) => send(a, path, b, status, "patch");
  const rate = await Category.create({
    name: "Paper",
    group: "Paper",
    description: "Dry",
    unit: "kg",
    rate: 10,
  });
  const password = "testonly123",
    base = {
      name: "Test",
      email: "test@example.org",
      password,
      confirm: password,
      role: "Customer",
      mobile: "9876543210",
      address: "Test street",
      pin: "462016",
      city: "Bhopal",
    };
  await send(customer, "auth/register", base, 201);
  await send(customer, "logout", {});
  await send(customer, "auth/login", base);
  const user = (await customer.get("/api/me").expect(200)).body;
  assert(!user.hash);
  await customer.get("/api/rates").expect(200);
  await t.test("Permissions, CSRF, duplicates and invalid inputs", async () => {
    await send(customer, "auth/register", base, 409);
    await send(customer, "auth/login", { ...base, password: "wrong" }, 401);
    await send(customer, "auth/register", { ...base, role: "Admin" }, 400);
    await send(customer, "auth/register", {}, 400);
    await customer.get("/api/users").expect(403);
    await request(app).get("/api/pickups").expect(401);
    await customer.post("/api/logout").send({}).expect(403);
  });
  const location = { ...base, house: "3", street: "Test", locality: "Kolar" };
  const body = {
    location,
    date: "2099-01-01",
    slot: "12:00",
    items: [{ category: rate.id, qty: 5, rate: 10 }],
  };
  await send(customer, "pickups", { ...body, date: "2000-01-01" }, 400);
  await send(
    customer,
    "pickups",
    { ...body, items: [{ ...body.items[0], qty: -1 }] },
    400,
  );
  await send(
    customer,
    "pickups",
    { ...body, items: [{ ...body.items[0], rate: 1 }] },
    409,
  );
  const create = async () =>
    (await send(customer, "pickups", body, 201)).body._id;
  const path = "pickups/" + (await create());
  assert.equal((await Pickup.findOne()).estimate, 50);
  const cancel = "pickups/" + (await create());
  await patch(customer, cancel, {
    action: "Reschedule",
    date: "2099-02-02",
    slot: "15:00",
  });
  await patch(customer, cancel, { action: "Cancel", reason: "Away" });
  const stored = await User.findById(user._id).select("+hash");
  await User.create({
    ...base,
    email: "admin@example.org",
    role: "Admin",
    hash: stored.hash,
  });
  await send(admin, "auth/login", { ...base, email: "admin@example.org" });
  for (const [i, a] of [one, two].entries()) {
    await send(
      a,
      "auth/register",
      {
        ...base,
        email: i + "@example.org",
        role: "Collector",
        areas: "Kolar",
        categories: [rate.id],
        business: "Test",
        vehicle: "Van",
      },
      201,
    );
    await patch(a, path, { action: "Accept" }, 409);
    const c = (await a.get("/api/me")).body;
    await patch(admin, "users/" + c._id, { verification: "Approved" });
    const list = (await a.get("/api/available").expect(200)).body;
    assert.equal(list.length, 1);
    assert.deepEqual(list[0].location, { locality: "Kolar" });
  }
  await t.test("Atomic acceptance and privacy", async () => {
    const result = await Promise.all(
      [one, two].map((a) =>
        a
          .patch("/api/" + path)
          .set("Origin", process.env.APP_ORIGIN)
          .send({ action: "Accept" }),
      ),
    );
    assert.deepEqual(result.map((r) => r.status).sort(), [200, 409]);
  });
  const winner = (await one.get("/api/pickups")).body.length ? one : two;
  assert.equal(
    (await customer.get("/api/pickups")).body.find((p) => path.endsWith(p._id))
      .status,
    "Accepted",
  );
  await patch(winner, path, { action: "Completed" }, 409);
  await Category.updateOne({ _id: rate.id }, { rate: 99 });
  for (const action of ["Scheduled", "On the Way", "Collected", "Completed"])
    await patch(winner, path, {
      action,
      actual: [6],
      method: "UPI",
      paid: true,
    });
  const pdf = await customer.get("/api/" + path + "/receipt").expect(200);
  assert.equal(pdf.body.toString("ascii", 0, 4), "%PDF");
  await patch(customer, path, { action: "Review", rating: 5 });
  assert.equal((await admin.get("/api/analytics")).body.value, 60);
  assert.equal(
    (await admin.get("/api/pickups")).body.find((p) => path.endsWith(p._id))
      .rating,
    5,
  );
  await t.test(
    "Rate editing, restricted receipts, support and credentials",
    async () => {
      const loser = winner === one ? two : one;
      await loser.get("/api/" + path + "/receipt").expect(404);
      await patch(customer, path, { action: "Review", rating: 3 }, 400);
      const changed = await send(admin, "categories", {
        id: rate.id,
        name: "Paper",
        description: "Dry",
        rate: 20,
        unit: "kg",
        group: "Paper",
        enabled: true,
      });
      assert.equal(changed.body.history.at(-1).rate, 20);
      const ticket = await send(
        customer,
        "tickets",
        { message: "Help with pickup" },
        201,
      );
      await patch(admin, "tickets/" + ticket.body._id, {
        response: "Resolved by support",
        status: "Resolved",
      });
      assert.equal(
        (await customer.get("/api/tickets")).body[0].status,
        "Resolved",
      );
      await patch(customer, "notifications", {});
      assert(
        (await customer.get("/api/notifications")).body.every((n) => n.read),
      );
      await patch(customer, "me", {
        action: "password",
        current: password,
        password: "different123",
        confirm: "different123",
      });
      await send(customer, "auth/login", base, 401);
      await patch(customer, "me", {
        action: "deactivate",
        current: "different123",
      });
      await customer.get("/api/me").expect(401);
    },
  );
  await t.test("Unreachable database fails startup", () => {
    const r = spawnSync(process.execPath, ["server/app.js"], {
      env: { ...process.env, MONGODB_URI: "mongodb://127.0.0.1:1/test" },
      encoding: "utf8",
    });
    assert.match(r.stderr, /MongoDB unavailable/);
    assert.equal(r.status, 1);
  });
});
