import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  Truck,
  Banknote,
  MapPin,
  Newspaper,
  Milk,
  Monitor,
  Cog,
  Recycle,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { useApp, money, stamp, Field, values } from "./common";
export function Landing() {
  const { college } = useApp();
  return (
    <>
      <div className="hero">
        <div className="wrap heroGrid">
          <div>
            <span className="badge">
              <MapPin size={16} /> Serving Bhopal, MP
            </span>
            <h1>
              Turn your scrap
              <br />
              into <em>cash.</em>
            </h1>
            <p>
              Sell paper, plastic, metal and electronics from home. Check rates
              upfront and schedule a doorstep pickup.
            </p>
            <div className="row">
              <Link className="btn" to="/sell">
                <CalendarDays />
                Schedule a pickup
              </Link>
              <Link className="btn light" to="/rates">
                Check scrap rates <ArrowUpRight />
              </Link>
            </div>
          </div>
          <img
            src="/collection.svg"
            alt="ScrapGo pickup truck carrying cardboard and plastic bottles"
          />
        </div>
      </div>
      <section id="how" className="wrap">
        <small>HOW IT WORKS</small>
        <h2>From your doorstep to recycling</h2>
        <div className="trio">
          {[
            [
              CalendarDays,
              "Book a pickup",
              "Choose materials and a convenient time.",
            ],
            [
              Truck,
              "Meet your collector",
              "An approved collector inspects and weighs your scrap.",
            ],
            [
              Banknote,
              "Get paid",
              "Confirm the amount, receive cash or UPI and download your receipt.",
            ],
          ].map(([Icon, title, text], k) => (
            <article className="card" key={title}>
              <div className="row justify-between">
                <i>
                  <Icon />
                </i>
                <strong className="number">0{k + 1}</strong>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap">
        <Rates compact />
      </section>
      <section className="wrap">
        <h2>What’s your scrap worth?</h2>
        <Calculator />
      </section>
      <section className="wrap">
        <div className="forest">
          <h2>Keep recyclables in circulation.</h2>
          <p>
            Separate dry materials at home. Track how many kilos and individual
            items you’ve handed over in your dashboard.
          </p>
          <h3>Collect scrap in Bhopal?</h3>
          <Link
            className="btn lime"
            to={college ? "/login" : "/register?collector"}
          >
            {college ? "Collector sign in" : "Join as a collector"}{" "}
            <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="wrap">
        <FAQ />
      </section>
      <footer>
        <div className="wrap row justify-between">
          <b>ScrapGo • Bhopal</b>
          <Link to="/support">Contact support</Link>
          <Link to="/rates">Demo pricing</Link>
        </div>
      </footer>
    </>
  );
}
export function FAQ() {
  return (
    <>
      <h2>Frequently asked questions</h2>
      {[
        [
          "How much will I earn?",
          "Your booking locks in the listed rates. Actual measured quantities determine the amount.",
        ],
        [
          "Can I change my time?",
          "Open My pickups before the collector sets out. Rescheduling returns your request to the available list.",
        ],
        [
          "How do I contact the team?",
          "Sign in and open Help & support to send a ticket. Include your pickup ID for disputes.",
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </>
  );
}
export function Rates({ compact = false }) {
  const { rates } = useApp(),
    [group, set] = useState("All");
  return (
    <>
      <div className="row justify-between">
        <h2>Scrap rates</h2>
        <Link to="/calculator">Open calculator →</Link>
      </div>
      <p>Illustrative demo rates • Indian rupees</p>
      <div className="row my-5">
        {["All", ...new Set(rates.map((c) => c.group))].map((g) => (
          <button
            className={group === g ? "" : "light"}
            key={g}
            onClick={() => set(g)}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="trio">
        {rates
          .filter((c) => group === "All" || c.group === group)
          .slice(0, compact ? 6 : undefined)
          .map((c) => {
            const Icon =
              {
                Paper: Newspaper,
                Plastic: Milk,
                Electronics: Monitor,
                Metal: Cog,
              }[c.group] || Recycle;
            return (
              <article className="card" key={c._id}>
                <div className="row">
                  <i>
                    <Icon />
                  </i>
                  <b>{c.name}</b>
                </div>
                <h3>
                  {c.enabled ? money(c.rate) + " / " + c.unit : "Unavailable"}
                </h3>
                <p>{c.description}</p>
                <small>Updated {stamp(c.updatedAt)}</small>
              </article>
            );
          })}
      </div>
      {compact && (
        <Link className="btn light mt-4" to="/rates">
          All rates →
        </Link>
      )}
    </>
  );
}
export function Calculator({ booking = false }) {
  const { rates, cart, setCart } = useApp(),
    list = rates.filter((c) => c.enabled);
  if (!list.length)
    return (
      <p>No rates available. Check your connection or seed the database.</p>
    );
  const rows = cart.length ? cart : [{ category: list[0]._id, qty: 1 }];
  const update = (k, change) =>
    setCart(rows.map((r, j) => (j === k ? { ...r, ...change } : r)));
  return (
    <div className="card">
      <p>
        Demo rates • Final payment depends on inspection and actual
        measurements.
      </p>
      {rows.map((r, k) => {
        const c = list.find((x) => x._id === r.category);
        return (
          <div key={k} className="line">
            <label>
              Material
              <select
                value={r.category}
                onChange={(e) =>
                  update(k, { category: e.target.value, qty: 1 })
                }
              >
                {!c && <option value={r.category}>Unavailable</option>}
                {list.map((x) => (
                  <option key={x._id} value={x._id}>
                    {x.name} · {money(x.rate)}/{x.unit}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label={"Quantity • " + (c?.unit || "")}
              type="number"
              min={c?.unit === "kg" ? 0.01 : 1}
              max="10000"
              step={c?.unit === "kg" ? 0.01 : 1}
              value={r.qty}
              onChange={(e) => update(k, { qty: e.target.value })}
            />
            <b>{money((c?.rate || 0) * r.qty)}</b>
            <button
              className="light"
              type="button"
              aria-label="Remove"
              onClick={() => setCart(rows.filter((_, j) => j !== k))}
            >
              <Trash2 />
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className="light"
        onClick={() => setCart([...rows, { category: list[0]._id, qty: 1 }])}
      >
        + Add material
      </button>
      <div className="row justify-between mt-6">
        <h3>
          Estimate{" "}
          {money(
            rows.reduce(
              (n, r) =>
                n +
                Math.round(
                  (list.find((c) => c._id === r.category)?.rate || 0) *
                    r.qty *
                    100,
                ) /
                  100,
              0,
            ),
          )}
        </h3>
        {!booking && (
          <Link className="btn" to="/sell">
            Schedule a pickup <ArrowRight />
          </Link>
        )}
      </div>
    </div>
  );
}
export function Contact({ u = {}, location = false }) {
  return (
    <>
      <Field label="Full name" name="name" defaultValue={u.name} />
      <Field
        label="Mobile"
        type="tel"
        pattern="[6-9][0-9]{9}"
        name="mobile"
        defaultValue={u.mobile}
      />
      {!location && (
        <Field
          label="Address (house and street)"
          name="address"
          defaultValue={u.address}
        />
      )}
      <Field label="City" name="city" readOnly value="Bhopal" />
      <Field
        label="PIN code"
        name="pin"
        pattern="[1-9][0-9]{5}"
        defaultValue={u.pin}
      />
    </>
  );
}
export function Account({ mode }) {
  const { college } = useApp();
  const { user, rates, act } = useApp(),
    edit = mode === "profile",
    login = mode === "login",
    u = edit ? user : {};
  const [role, set] = useState(
    u.role ||
      (window.location.search.includes("collector") ? "Collector" : "Customer"),
  );
  function submit(e) {
    e.preventDefault();
    const b = values(e);
    b.role = role;
    b.categories = new FormData(e.currentTarget).getAll("categories");
    act(
      edit ? "me" : "auth/" + mode,
      b,
      edit ? "Profile saved" : "Welcome",
      edit ? null : sessionStorage.nextPath || "/dashboard",
      edit ? "PATCH" : "POST",
    );
  }
  return (
    <div className="max-w-2xl mx-auto">
      <h2>
        {login ? "Welcome back" : edit ? "Your profile" : "Create an account"}
      </h2>
      <form className="card" onSubmit={submit}>
        {!edit && <Field type="email" name="email" label="Email" />}
        {!login && (
          <>
            {!edit && (
              <label>
                Account type
                <select value={role} onChange={(e) => set(e.target.value)}>
                  <option>Customer</option>
                  <option>Collector</option>
                </select>
              </label>
            )}
            <div className="duo">
              <Contact u={u} />
            </div>
            {role === "Collector" && (
              <>
                <p>Profile changes require admin approval.</p>
                {[
                  ["business", "Business name"],
                  ["areas", "Service localities (comma separated)"],
                  ["vehicle", "Vehicle type"],
                ].map(([key, label]) => (
                  <Field
                    key={key}
                    name={key}
                    label={label}
                    defaultValue={u[key]}
                  />
                ))}
                <h3>Accepted materials</h3>
                <div className="duo">
                  {rates.map((c) => (
                    <label key={c._id}>
                      <input
                        type="checkbox"
                        name="categories"
                        value={c._id}
                        defaultChecked={u.categories?.includes(c._id)}
                      />{" "}
                      {c.name}
                    </label>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {!edit && (
          <>
            <Field
              name="password"
              type="password"
              minLength={8}
              label="Password"
            />
            {!login && (
              <Field name="confirm" type="password" label="Confirm password" />
            )}
          </>
        )}
        <button>
          {login ? "Sign in" : edit ? "Save changes" : "Register"}
        </button>
      </form>
      {!edit ? (
        college ? (
          <p>Use the demo account and password supplied by the presenter.</p>
        ) : (
          <Link to={login ? "/register" : "/login"}>
            {login ? "New here? Register" : "Already registered? Sign in"}
          </Link>
        )
      ) : (
        ["password", ...(role === "Admin" ? [] : ["deactivate"])].map(
          (action) => (
            <form
              className="card mt-5"
              key={action}
              onSubmit={(e) => {
                e.preventDefault();
                if (confirm("Confirm " + action + " change?"))
                  act(
                    "me",
                    { ...values(e), action },
                    "Updated",
                    action === "password" ? "/dashboard" : "/",
                    "PATCH",
                  );
              }}
            >
              <Field label="Current password" type="password" name="current" />
              {action === "password" && (
                <>
                  <Field label="New password" type="password" name="password" />
                  <Field
                    label="Confirm password"
                    type="password"
                    name="confirm"
                  />
                </>
              )}
              <button>
                {action === "password"
                  ? "Change password"
                  : "Deactivate account"}
              </button>
            </form>
          ),
        )
      )}
    </div>
  );
}
