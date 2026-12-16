import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Category, User, Pickup, Notice, flow } from "./models.js";
if (
  (process.env.NODE_ENV === "production" &&
    (process.env.COLLEGE_DEMO !== "true" ||
      new URL(process.env.MONGODB_URI).pathname !== "/scrapgo_college")) ||
  !(process.env.DEMO_PASSWORD?.length >= 12) ||
  Buffer.byteLength(process.env.DEMO_PASSWORD) > 72 ||
  process.env.DEMO_PASSWORD.trim() !== process.env.DEMO_PASSWORD
)
  throw Error("Check demo settings, database name and password length.");
await mongoose.connect(process.env.MONGODB_URI);
// The welcome notice is the final successful write in the demo setup.
try {
  if (!(await Notice.exists({ demo: "welcome" }))) await seedDemo();
} finally {
  await mongoose.disconnect();
}

async function seedDemo() {
  async function once(Model, key, data) {
    return Model.findOne(key).then(
      (existing) => existing || Model.create({ ...key, ...data }),
    );
  }
  const rates = [];
  for (const [group, entries] of Object.entries({
    Paper: { Newspaper: 15, Books: 12, Cardboard: 10, "Office paper": 14 },
    Plastic: { "Plastic bottles": 18, "Hard plastic": 20, "Mixed plastic": 8 },
    Metal: { Iron: 28, Aluminium: 110, Copper: 550, Brass: 320, Steel: 35 },
    Electronics: {
      "Old mobile phones": 150,
      Laptops: 800,
      "Computer accessories": 60,
      "Electronic appliances": 300,
    },
    Other: { Glass: 3, "Other recyclables": 5 },
  })) {
    for (const [name, rate] of Object.entries(entries))
      rates.push(
        await once(
          Category,
          { name },
          {
            group,
            description: "Separate " + name.toLowerCase() + " for inspection",
            unit: group === "Electronics" ? "item" : "kg",
            rate,
            history: [{ rate, at: new Date() }],
          },
        ),
      );
  }
  const hash = await bcrypt.hash(process.env.DEMO_PASSWORD, 12);
  const base = {
    mobile: "9000000000",
    address: "12 Demo Lane",
    pin: "462016",
    city: "Bhopal",
  };
  for (const id of ["admin", "collector", "pending", "customer", "seller"]) {
    const role =
      id === "admin"
        ? "Admin"
        : ["collector", "pending"].includes(id)
          ? "Collector"
          : "Customer";
    await once(
      User,
      { email: id + "@scrapgo.test" },
      {
        ...base,
        role,
        name: "Demo " + id,
        hash,
        verification: id === "pending" ? "Pending" : "Approved",
        areas: ["arera colony", "mp nagar", "kolar"],
        business: "Demo Recycling",
        vehicle: "Mini truck",
        categories: rates.map((c) => c.id),
      },
    );
  }
  const [u, c] = await Promise.all(
    ["customer", "collector"].map((email) =>
      User.findOne({ email: email + "@scrapgo.test" }).select("+hash"),
    ),
  );
  if (
    (await bcrypt.compare(process.env.DEMO_PASSWORD, u.hash)) &&
    (await bcrypt.compare(process.env.DEMO_PASSWORD, c.hash))
  ) {
    for (const k of [0, 2, 5, 6]) {
      const r = rates[k],
        paid = k >= 5,
        at = new Date(Date.now() + (paid ? -(k - 5) * 32 : 2) * 86400000);
      await once(
        Pickup,
        { demo: "sample" + k },
        {
          customer: u.id,
          collector: k ? c.id : undefined,
          collectorName: k ? c.name : undefined,
          status: flow[Math.min(k, 5)],
          items: [
            {
              category: r.id,
              name: r.name,
              rate: r.rate,
              unit: r.unit,
              qty: 4,
              actual: paid ? 5 : undefined,
            },
          ],
          estimate: r.rate * 4,
          total: paid ? r.rate * 5 : undefined,
          method: paid ? "Cash" : undefined,
          paidAt: paid ? at : undefined,
          date: at.toISOString().slice(0, 10),
          slot: "12:00",
          location: {
            ...base,
            name: u.name,
            house: "12",
            street: "Demo Lane",
            locality: "Arera Colony",
          },
          history: flow.slice(0, k + 1).map((status) => ({ status, at })),
        },
      );
    }
    await once(
      Notice,
      { demo: "welcome" },
      { user: u.id, message: "Welcome to the ScrapGo demonstration." },
    );
  }
}
