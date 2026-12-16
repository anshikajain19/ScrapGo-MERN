import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  day,
  format,
  useApp,
  Field,
  values,
  money,
  stamp,
  Pages,
} from "./common";
import { Calculator, Contact } from "./public";
const flow = [
  "Pending",
  "Accepted",
  "Scheduled",
  "On the Way",
  "Collected",
  "Completed",
];
export const closed = (p) =>
  ["Cancelled", "Completed", "Rejected"].includes(p.status);
function Schedule({ data = {} }) {
  const [date, set] = useState(data.date || day());
  return (
    <div className="duo">
      <Field
        name="date"
        label="Date"
        type="date"
        min={day()}
        value={date}
        onChange={(e) => set(e.target.value)}
      />
      <label>
        Time • IST
        <select key={date} name="slot" required defaultValue={data.slot || ""}>
          <option value="">Select a time</option>
          {["09:00", "12:00", "15:00", "18:00"].map((s) => (
            <option
              disabled={new Date(date + "T" + s + ":00+05:30") <= Date.now()}
              key={s}
            >
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
export function Booking() {
  const { user, rates, cart, setCart, act, toast, jobs } = useApp();
  const [step, set] = useState(0),
    [data, save] = useState({}),
    [photo, image] = useState(""),
    [saved, address] = useState({}),
    [reading, wait] = useState(false);
  const titles = ["Materials", "Location", "Schedule", "Review"];
  async function next(e) {
    e.preventDefault();
    const b = values(e);
    if (!step) {
      const list = rates.filter((c) => c.enabled);
      const items = (
        cart.length ? cart : [{ category: list[0]?._id, qty: 1 }]
      ).map((r) => ({
        ...r,
        qty: +r.qty,
        rate: list.find((c) => c._id === r.category)?.rate,
      }));
      if (items.some((i) => !i.rate)) return toast("Check available materials");
      save({ items, description: b.description });
    }
    if (step === 1) save({ ...data, location: b });
    if (step === 2) save({ ...data, ...b });
    if (step === 3) {
      const p = await act("pickups", { ...data, photo }, "Pickup booked");
      if (p) {
        setCart([]);
        save(p);
        set(4);
      }
      return;
    }
    set(step + 1);
  }
  if (step === 4)
    return (
      <div className="card">
        <h2>Pickup confirmed</h2>
        <p>Pickup ID {data._id}</p>
        <Details p={data} />
        <Link className="btn" to="/pickups">
          Track pickup
        </Link>
      </div>
    );
  return (
    <>
      <h2>Schedule a pickup</h2>
      <div className="row mb-6">
        {titles.map((t, k) => (
          <span className={step === k ? "badge" : "muted"} key={t}>
            {k + 1}. {t}
          </span>
        ))}
      </div>
      <form key={step} onSubmit={next}>
        {step === 0 && (
          <>
            <Calculator booking />
            <Field
              name="description"
              label="Material notes (optional)"
              defaultValue={data.description}
              required={false}
            />
            <Field
              label="Photo (optional) • JPG or PNG up to 500 KB"
              type="file"
              accept="image/png,image/jpeg"
              required={false}
              onChange={(e) => {
                const f = e.target.files[0];
                image("");
                if (!f) return;
                if (f.size > 500000) {
                  e.target.value = "";
                  return toast("Choose a smaller file");
                }
                wait(true);
                const reader = new FileReader();
                reader.onload = () => image(reader.result);
                reader.onloadend = () => wait(false);
                reader.readAsDataURL(f);
              }}
            />
            {photo && <img width="120" src={photo} alt="Selected scrap" />}
          </>
        )}
        {step === 1 && (
          <>
            <label>
              Use saved address
              <select
                onChange={(e) => {
                  const v = e.target.value;
                  address(
                    v === "home"
                      ? { ...user, house: user.address }
                      : jobs[v]?.location || {},
                  );
                  save({ ...data, location: null });
                }}
              >
                <option value="">New address</option>
                <option value="home">Profile • {user.address}</option>
                {jobs.map((j, k) => (
                  <option value={k} key={j._id}>
                    {j.location.house}, {j.location.locality}
                  </option>
                ))}
              </select>
            </label>
            <div className="duo" key={JSON.stringify(saved)}>
              <Contact location u={data.location || saved} />
              {["house", "street", "locality", "landmark", "instructions"].map(
                (key, i) => (
                  <Field
                    key={key}
                    label={
                      [
                        "House number",
                        "Street",
                        "Locality",
                        "Landmark (optional)",
                        "Instructions (optional)",
                      ][i]
                    }
                    required={i < 3}
                    name={key}
                    defaultValue={(data.location || saved)[key]}
                  />
                ),
              )}
            </div>
          </>
        )}
        {step === 2 && <Schedule data={data} />}
        {step === 3 && (
          <div className="card">
            <Details
              p={{
                ...data,
                photo,
                items: data.items.map((i) => ({
                  ...rates.find((c) => c._id === i.category),
                  ...i,
                })),
                estimate: data.items.reduce(
                  (n, i) => n + Math.round(i.qty * i.rate * 100) / 100,
                  0,
                ),
              }}
            />
          </div>
        )}
        <div className="row mt-6">
          {step > 0 && (
            <button
              type="button"
              className="light"
              onClick={() => set(step - 1)}
            >
              Back
            </button>
          )}
          <button disabled={reading}>
            {step === 3 ? "Confirm pickup" : "Continue"}
          </button>
        </div>
      </form>
    </>
  );
}
function Details({ p }) {
  const l = p.location;
  return (
    <>
      <h3>
        {l.locality} · {format(p.date)} at {p.slot} IST
      </h3>
      {l.mobile && (
        <p>
          {l.name} • {l.mobile}
          <br />
          {[l.house, l.street, l.landmark, l.city, l.pin, l.instructions]
            .filter(Boolean)
            .join(", ")}
        </p>
      )}
      {p.items.map((i, k) => (
        <div key={k}>
          {i.name} • {i.qty} {i.unit} × {money(i.rate)}{" "}
          {i.actual != null && (
            <b>
              {" "}
              / Actual {i.actual} {i.unit}
            </b>
          )}
        </div>
      ))}
      <p>{p.description}</p>
      {p.photo && <img width="160" src={p.photo} alt="Scrap" />}
      <div className="row my-3">
        <b>Estimate {money(p.estimate)}</b>
        {p.total != null && (
          <b>
            Final {money(p.total)} •{" "}
            {p.paidAt ? "Paid via " + p.method : "Awaiting payment"}
          </b>
        )}
      </div>
      {p.collectorName && <p>Collector • {p.collectorName}</p>}
      {p.rating && (
        <p>
          Rating {p.rating}/5 • {p.review}
        </p>
      )}
      {p.resolution && <p>Resolution • {p.resolution}</p>}
    </>
  );
}
function Job({ p, available }) {
  const { act, user, users } = useApp(),
    [actual, set] = useState(p.items.map((i) => i.qty));
  const send = (action, b = {}) =>
    act("pickups/" + p._id, { action, ...b }, "Pickup updated", null, "PATCH");
  const early = flow.slice(0, 3).includes(p.status),
    customer = user.role === "Customer",
    admin = user.role === "Admin",
    next = flow[flow.indexOf(p.status) + 1];
  return (
    <article className="card mb-4">
      <div className="row justify-between">
        <small>
          #{p._id} {p.demo && " • SAMPLE"}
        </small>
        <span className="badge">{p.status}</span>
      </div>
      <Details p={p} />
      {p.history && (
        <ol className="timeline">
          {p.history.map((h, k) => (
            <li key={k}>
              <b>{h.status}</b> {h.reason}
              <br />
              {stamp(h.at)}
            </li>
          ))}
        </ol>
      )}
      <div className="row">
        {available &&
          ["Accept", "Decline"].map((a) => (
            <button key={a} onClick={() => confirm(a + " request?") && send(a)}>
              {a}
            </button>
          ))}
        {(customer || admin) && early && (
          <button
            className="light"
            onClick={() => {
              const reason = prompt("Reason for cancellation");
              if (reason) send("Cancel", { reason });
            }}
          >
            Cancel
          </button>
        )}
        {admin && early && (
          <>
            <button
              onClick={() => {
                const reason = prompt("Rejection reason");
                if (reason) send("Reject", { reason });
              }}
            >
              Reject
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send("Assign", values(e));
              }}
            >
              <select required name="collector" aria-label="Collector">
                <option value="">Choose collector</option>
                {users
                  .filter(
                    (u) =>
                      u.role === "Collector" &&
                      u.verification === "Approved" &&
                      u.active &&
                      u.available &&
                      u.areas.includes(p.location.locality.toLowerCase()) &&
                      p.items.every((i) => u.categories.includes(i.category)),
                  )
                  .map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
              </select>
              <button>Assign / reassign</button>
            </form>
          </>
        )}
        {admin && (
          <button
            className="light"
            onClick={() => {
              const reason = prompt("Record resolution");
              if (reason) send("Resolve", { reason });
            }}
          >
            Resolve issue
          </button>
        )}
        {p.paidAt && (
          <a className="btn" href={"/api/pickups/" + p._id + "/receipt"}>
            PDF receipt
          </a>
        )}
      </div>
      {customer && early && (
        <details>
          <summary>Reschedule</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (confirm("Return pickup to the open list?"))
                send("Reschedule", values(e));
            }}
          >
            <Schedule />
            <button>Confirm new slot</button>
          </form>
        </details>
      )}
      {customer && p.paidAt && !p.rating && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const b = values(e);
            send("Review", { ...b, rating: +b.rating });
          }}
        >
          <label>
            Rate your collector
            <select name="rating">
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <Field label="Feedback (optional)" name="review" required={false} />
          <button>Submit review</button>
        </form>
      )}
      {!available && !closed(p) && user.role === "Collector" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const b = values(e);
            send(next, {
              actual: actual.map(Number),
              method: b.method,
              paid: !!b.paid,
            });
          }}
        >
          {next === "Collected" && (
            <>
              {p.items.map((i, k) => (
                <Field
                  key={k}
                  type="number"
                  label={"Actual " + i.name + " (" + i.unit + ")"}
                  step={i.unit === "kg" ? 0.01 : 1}
                  min="0.01"
                  value={actual[k]}
                  onChange={(e) =>
                    set(actual.map((v, j) => (j === k ? e.target.value : v)))
                  }
                />
              ))}
              <h3>
                Payable{" "}
                {money(
                  p.items.reduce(
                    (n, i, k) => n + Math.round(actual[k] * i.rate * 100) / 100,
                    0,
                  ),
                )}
              </h3>
            </>
          )}
          {next === "Completed" && (
            <>
              <label>
                External payment
                <select name="method">
                  <option>Cash</option>
                  <option>UPI</option>
                </select>
              </label>
              <label>
                <input type="checkbox" required name="paid" /> I confirm the
                seller has been paid
              </label>
            </>
          )}
          <button>Mark {next}</button>
        </form>
      )}
    </article>
  );
}
export function Jobs({ mode }) {
  const { jobs, available } = useApp(),
    [q, search] = useState(""),
    [date, set] = useState(""),
    [status, filter] = useState("");
  const open = mode === "available";
  const rows = (open ? available : jobs).filter(
    (p) =>
      (mode !== "history" || closed(p)) &&
      (mode !== "earnings" || p.paidAt) &&
      (mode !== "pickups" || !closed(p)) &&
      (!date || date === p.date) &&
      (!status || status === p.status) &&
      [p._id, p.location.locality, ...p.items.map((i) => i.name)]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="trio">
        <Field
          label="Locality, ID or material"
          required={false}
          onChange={(e) => search(e.target.value)}
        />
        <Field
          label="Pickup date"
          type="date"
          required={false}
          onChange={(e) => set(e.target.value)}
        />
        <label>
          Status
          <select onChange={(e) => filter(e.target.value)}>
            <option value="">All</option>
            {[...flow, "Cancelled", "Rejected"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      {mode === "earnings" && (
        <h3>Received {money(rows.reduce((n, p) => n + p.total, 0))}</h3>
      )}
      <Pages
        rows={rows}
        render={(p) => <Job key={p._id} p={p} available={open} />}
      />
    </>
  );
}
