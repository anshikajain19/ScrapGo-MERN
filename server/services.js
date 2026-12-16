import { Category, Pickup } from "./models.js";
export function check(ok, message = "Invalid input", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export function str(value, max = 150, optional = false) {
  check(
    typeof value === "string" &&
      value.trim().length <= max &&
      (optional || value.trim()),
    "Check required fields and length",
  );
  return value.trim();
}
export function contact(b) {
  check(
    /^[6-9]\d{9}$/.test(str(b.mobile)) &&
      /^[1-9]\d{5}$/.test(str(b.pin)) &&
      b.city === "Bhopal",
    "Enter a Bhopal address, mobile and PIN",
  );
  return { name: str(b.name), mobile: b.mobile, pin: b.pin, city: "Bhopal" };
}
export async function profile(b, role) {
  const p = { ...contact(b), address: str(b.address, 300) };
  if (role === "Collector") {
    check(
      Array.isArray(b.categories) &&
        b.categories.length &&
        b.categories.every((x) => typeof x === "string") &&
        (await Category.countDocuments({ _id: { $in: b.categories } })) ===
          b.categories.length,
      "Choose valid materials",
    );
    Object.assign(p, {
      categories: b.categories,
      business: str(b.business),
      vehicle: str(b.vehicle),
      areas: str(b.areas, 500)
        .split(",")
        .map((x) => str(x).toLowerCase()),
    });
  }
  return p;
}
export function schedule(b) {
  const date = str(b.date),
    slot = str(b.slot),
    when = new Date(date + "T" + slot + ":00+05:30");
  check(
    /^\d{4}-\d\d-\d\d$/.test(date) &&
      ["09:00", "12:00", "15:00", "18:00"].includes(slot) &&
      when > Date.now() &&
      when.toISOString().startsWith(date),
    "Choose a future Bhopal slot",
  );
  return { date, slot };
}
export function quantity(q, unit) {
  check(
    Number.isFinite(q) &&
      q > 0 &&
      q <= 10000 &&
      (unit === "item" ? Number.isInteger(q) : +q.toFixed(2) === q),
    "Use positive quantities up to 10000, whole items or kg with two decimals",
  );
  return q;
}
export const amount = (items, key = "qty") =>
  items.reduce((n, i) => n + Math.round(i.rate * i[key] * 100), 0) / 100;
export function eligible(u, p) {
  return (
    u.active &&
    u.role === "Collector" &&
    u.available &&
    u.verification === "Approved" &&
    u.areas.includes(p.location.locality.toLowerCase()) &&
    p.items.every((i) => u.categories.includes(String(i.category)))
  );
}
export async function book(b, user) {
  const time = schedule(b),
    l = b.location || {},
    location = {
      ...contact(l),
      house: str(l.house),
      street: str(l.street),
      locality: str(l.locality),
      landmark: str(l.landmark || "", 150, true),
      instructions: str(l.instructions || "", 300, true),
    };
  check(
    Array.isArray(b.items) && b.items.length && b.items.length <= 50,
    "Select materials",
  );
  const items = await Promise.all(
    b.items.map(async (row) => {
      const c = await Category.findOne({
        _id: str(row.category),
        enabled: true,
      });
      check(
        c && c.rate === row.rate,
        "Rate changed or unavailable. Refresh rates.",
        409,
      );
      return {
        category: c.id,
        name: c.name,
        rate: c.rate,
        unit: c.unit,
        qty: quantity(row.qty, c.unit),
      };
    }),
  );
  const photo = str(b.photo || "", 700000, true);
  if (photo) {
    check(
      /^data:image\/(png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(photo),
      "Choose a small JPEG or PNG",
    );
    const bytes = Buffer.from(photo.split(",")[1], "base64");
    check(
      bytes.toString("hex", 0, photo.startsWith("data:image/png") ? 8 : 3) ===
        (photo.startsWith("data:image/png") ? "89504e470d0a1a0a" : "ffd8ff"),
      "Invalid image",
    );
  }
  return Pickup.create({
    ...time,
    items,
    location,
    photo,
    description: str(b.description || "", 500, true),
    estimate: amount(items),
    customer: user.id,
    status: "Pending",
    history: [{ status: "Pending", at: new Date() }],
  });
}
export function stats(rows) {
  const done = rows.filter((p) => p.status === "Completed"),
    months = {},
    materials = {};
  let kg = 0,
    count = 0,
    value = 0;
  for (const p of done) {
    value += p.total;
    const m = new Date(+p.paidAt + 19800000).toISOString().slice(0, 7);
    months[m] = (months[m] || 0) + 1;
    for (const i of p.items) {
      if (i.unit === "kg") kg += i.actual;
      else count += i.actual;
      const key = i.name + " (" + i.unit + ")";
      materials[key] = (materials[key] || 0) + i.actual;
    }
  }
  return {
    completed: done.length,
    kg: +kg.toFixed(2),
    count,
    value: +value.toFixed(2),
    months,
    materials,
  };
}
