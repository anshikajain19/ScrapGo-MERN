import React, { useState, createContext, useContext } from "react";
import { Eye, EyeOff } from "lucide-react";
export const Context = createContext(null),
  useApp = () => useContext(Context);
export const money = (n) =>
  Number(n).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
export const day = (d = Date.now()) =>
  new Date(+new Date(d) + 19800000).toISOString().slice(0, 10);
export const stamp = (d) =>
  new Date(d).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
export const format = (d) => d.split("-").reverse().join("/");
export const values = (e) => Object.fromEntries(new FormData(e.currentTarget));
export async function api(path, method = "GET", body) {
  const res = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await res.json();
  if (!res.ok) throw Object.assign(Error(result.error), { status: res.status });
  return result;
}
export function Field({ label, type = "text", ...props }) {
  const [show, set] = useState(false);
  return (
    <label>
      {label}
      <span className="relative block">
        <input required type={show ? "text" : type} {...props} />
        {type === "password" && (
          <button
            type="button"
            className="eye"
            aria-label="Toggle password"
            onClick={() => set(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </span>
    </label>
  );
}
export function Pages({ rows, render }) {
  const [page, set] = useState(0),
    i = Math.min(page, Math.max(0, Math.ceil(rows.length / 6) - 1));
  return (
    <>
      {!rows.length && <p className="card">No records here yet.</p>}
      {rows.slice(i * 6, i * 6 + 6).map(render)}
      {rows.length > 6 && (
        <div className="row">
          <button disabled={!i} onClick={() => set(i - 1)}>
            Previous
          </button>
          {i + 1} / {Math.ceil(rows.length / 6)}
          <button
            disabled={(i + 1) * 6 >= rows.length}
            onClick={() => set(i + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
