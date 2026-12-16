import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  useApp,
  day,
  money,
  format,
  stamp,
  Field,
  values,
  Pages,
} from "./common";
import { closed } from "./jobs";
import { FAQ } from "./public";
function Chart({ title, data }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {Object.keys(data).length ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={Object.keys(data)
              .sort()
              .map((name) => ({ name, value: data[name] }))}
          >
            <XAxis dataKey="name" fontSize={11} />
            <YAxis width={32} />
            <Tooltip />
            <Bar dataKey="value" fill="#198249" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p>Complete a collection to see progress.</p>
      )}
    </div>
  );
}
export function Dashboard() {
  const {
    user: u,
    jobs,
    users,
    stats: s,
    rates,
    available,
    act,
    notes,
  } = useApp();
  const admin = u.role === "Admin",
    collector = u.role === "Collector",
    active = jobs.filter((p) => !closed(p)),
    ratings = jobs.filter((p) => p.rating);
  const metrics = {
    Completed: s.completed,
    "Collected (kg)": s.kg,
    "Individual items": s.count,
    [admin || collector ? "Recorded payments" : "Earnings"]: money(s.value),
    ...(admin
      ? {
          Customers: users.filter((x) => x.role === "Customer").length,
          Collectors: users.filter((x) => x.role === "Collector").length,
          "Awaiting approval": users.filter(
            (x) => x.role === "Collector" && x.verification === "Pending",
          ).length,
          Requests: jobs.length,
          Cancelled: jobs.filter((x) => x.status === "Cancelled").length,
        }
      : collector
        ? {
            Available: available.length,
            Today: active.filter((p) => p.date === day()).length,
            Accepted: active.filter((p) => p.status === "Accepted").length,
            Rating: ratings.length
              ? (
                  ratings.reduce((n, p) => n + p.rating, 0) / ratings.length
                ).toFixed(1) + "/5"
              : "—",
          }
        : { Upcoming: active.length }),
  };
  return (
    <>
      <small>{u.role.toUpperCase()} DASHBOARD</small>
      <h2>Hello, {u.name.split(" ")[0]}</h2>
      <div className="row mb-5">
        {collector && (
          <>
            <span className="badge">{u.verification}</span>
            <button
              onClick={() =>
                act("availability", {}, "Availability changed", null, "PATCH")
              }
            >
              {u.available ? "Go offline" : "Go online"}
            </button>
          </>
        )}
        <Link
          className="btn"
          to={admin ? "/users" : collector ? "/available" : "/sell"}
        >
          {admin
            ? "Manage users"
            : collector
              ? "Available requests"
              : "Sell scrap"}
        </Link>
        <Link className="btn light" to="/notifications">
          {notes.filter((n) => !n.read).length} unread notices
        </Link>
      </div>
      <div className="trio">
        {Object.entries(metrics).map(([k, v]) => (
          <div className="card" key={k}>
            <small>{k}</small>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <div className="duo my-5">
        <Chart title="Monthly collections" data={s.months} />
        <Chart title="Recycled materials" data={s.materials} />
      </div>
      {[
        active
          .slice()
          .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot)),
        jobs,
      ].map((rows, k) => (
        <div className="card mb-4" key={k}>
          <h3>{k ? "Recent activity" : "Upcoming pickups"}</h3>
          {!rows.length && <p>Nothing here yet.</p>}
          {rows.slice(0, 5).map((p) => (
            <Link
              className="row justify-between py-2"
              key={p._id}
              to={admin ? "/requests" : closed(p) ? "/history" : "/pickups"}
            >
              {p.location.locality} • {format(p.date)} {p.slot}
              <span>{p.status}</span>
            </Link>
          ))}
        </div>
      ))}
      <Link to="/rates">Demo rates →</Link>
      <p>
        {rates
          .filter((r) => r.enabled)
          .slice(0, 4)
          .map((r) => r.name + " " + money(r.rate) + "/" + r.unit)
          .join(" · ")}
      </p>
    </>
  );
}
export function Users() {
  const { users, jobs, act } = useApp(),
    [q, set] = useState(""),
    [role, filter] = useState("");
  return (
    <>
      <div className="duo">
        <Field
          label="Name or email"
          required={false}
          onChange={(e) => set(e.target.value.toLowerCase())}
        />
        <label>
          Role
          <select onChange={(e) => filter(e.target.value)}>
            <option value="">All</option>
            <option>Customer</option>
            <option>Collector</option>
          </select>
        </label>
      </div>
      <Pages
        rows={users.filter(
          (u) =>
            u.role !== "Admin" &&
            (!role || u.role === role) &&
            (u.name + u.email).toLowerCase().includes(q),
        )}
        render={(u) => {
          const send = (b) =>
            confirm("Update account?") &&
            act("users/" + u._id, b, "Account updated", null, "PATCH");
          const done = jobs.filter((p) => p.collector === u._id && p.paidAt);
          return (
            <article className="card mb-3" key={u._id}>
              <b>
                {u.name} • {u.role}
              </b>
              <p>
                {u.email} • {u.mobile} • {u.address} {u.pin}
              </p>
              {u.role === "Collector" && (
                <>
                  <p>
                    {u.business} • {u.vehicle} • {u.areas.join(", ")} •{" "}
                    {u.verification}
                  </p>
                  <p>
                    {done.length} completed • Ratings{" "}
                    {done
                      .map((p) => p.rating)
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                  <div className="row mb-2">
                    {["Approved", "Rejected"].map((v) => (
                      <button
                        disabled={v === u.verification}
                        key={v}
                        onClick={() => send({ verification: v })}
                      >
                        {v === "Approved" ? "Approve" : "Reject"}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                className="light"
                onClick={() => send({ active: !u.active })}
              >
                {u.active ? "Suspend" : "Activate"}
              </button>
            </article>
          );
        }}
      />
    </>
  );
}
export function Pricing() {
  const { rates, act } = useApp();
  return (
    <>
      {[{}, ...rates].map((c) => (
        <details key={c._id || "new"}>
          <summary>
            {c.name
              ? c.name +
                " • " +
                money(c.rate) +
                " / " +
                c.unit +
                (c.enabled ? "" : " (disabled)")
              : "+ New category"}
          </summary>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget,
                b = values(e);
              if (
                (await act(
                  "categories",
                  { ...b, id: c._id, enabled: !!b.enabled, rate: +b.rate },
                  "Saved",
                )) &&
                !c._id
              )
                f.reset();
            }}
          >
            {["name", "group", "description", "rate"].map((k) => (
              <Field
                key={k}
                name={k}
                label={k}
                defaultValue={c[k]}
                type={k === "rate" ? "number" : "text"}
                step="0.01"
              />
            ))}
            <label>
              Unit
              <select name="unit" defaultValue={c.unit}>
                <option>kg</option>
                <option>item</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={c.enabled ?? true}
              />{" "}
              Available
            </label>
            <button>Save category</button>
          </form>
          {c.history?.map((h) => (
            <p key={h._id}>
              {stamp(h.at)} • {money(h.rate)}
            </p>
          ))}
        </details>
      ))}
    </>
  );
}
export function Reports() {
  const { jobs } = useApp(),
    [from, start] = useState(""),
    [to, end] = useState("");
  const rows = jobs.filter(
    (p) => (!from || p.date >= from) && (!to || p.date <= to),
  );
  const csv = [
    [
      "ID",
      "Date",
      "Status",
      "Estimate INR",
      "Final INR",
      "Payment",
      "Paid at",
      "Collector ID",
    ],
    ...rows.map((p) => [
      p._id,
      p.date,
      p.status,
      p.estimate,
      p.total,
      p.method,
      p.paidAt,
      p.collector,
    ]),
  ]
    .map((r) => r.join(","))
    .join("\r\n");
  return (
    <>
      <div className="duo">
        <Field
          type="date"
          label="Pickup date from"
          onChange={(e) => start(e.target.value)}
        />
        <Field
          type="date"
          label="Through"
          onChange={(e) => end(e.target.value)}
        />
      </div>
      <a
        className="btn"
        download="collections.csv"
        href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
      >
        Download {rows.length} records • CSV
      </a>
    </>
  );
}
export function Support() {
  const { tickets, user, act, users } = useApp();
  return (
    <>
      {user.role !== "Admin" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            if (await act("tickets", values(e), "Ticket opened")) f.reset();
          }}
        >
          <Field label="How can we help?" name="message" />
          <button>Submit ticket</button>
        </form>
      )}
      <Pages
        rows={tickets}
        render={(t) => (
          <article className="card my-4" key={t._id}>
            <small>
              {users.find((u) => u._id === t.user)?.email} • {t.status}
            </small>
            <h3>{t.message}</h3>
            <p>{t.response}</p>
            {user.role === "Admin" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  act(
                    "tickets/" + t._id,
                    values(e),
                    "Reply saved",
                    null,
                    "PATCH",
                  );
                }}
              >
                <Field name="response" label="Reply" />
                <select
                  name="status"
                  aria-label="Ticket status"
                  defaultValue={t.status}
                >
                  <option>Open</option>
                  <option>In progress</option>
                  <option>Resolved</option>
                </select>
                <button>Update ticket</button>
              </form>
            )}
          </article>
        )}
      />
      <FAQ />
    </>
  );
}
export function Notices() {
  const { notes, act } = useApp();
  return (
    <>
      <button
        onClick={() =>
          act("notifications", {}, "Marked as read", null, "PATCH")
        }
      >
        Mark all read
      </button>
      <Pages
        rows={notes}
        render={(n) => (
          <article key={n._id} className="card my-3">
            <small>{stamp(n.createdAt)}</small>
            <p>
              {!n.read && "● "}
              {n.message}
            </p>
          </article>
        )}
      />
    </>
  );
}
