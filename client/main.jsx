import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  Recycle,
  Menu,
  LayoutDashboard,
  Truck,
  History,
  Wallet,
  Bell,
  UserRound,
  LifeBuoy,
  LogOut,
  Calculator as Calc,
  Tags,
  UsersRound,
  ChartColumn,
  PlusCircle,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { Context, api } from "./common";
import { Landing, Rates, Calculator, Account } from "./public";
import { Booking, Jobs } from "./jobs";
import {
  Dashboard,
  Users,
  Pricing,
  Reports,
  Support,
  Notices,
} from "./dashboard";
const routes = {
  dashboard: ["Dashboard", LayoutDashboard],
  sell: ["Sell scrap", PlusCircle, "Customer"],
  available: ["Available requests", Truck, "Collector"],
  users: ["Manage users", UsersRound, "Admin"],
  requests: ["All pickups", Truck, "Admin"],
  pricing: ["Manage rates", Tags, "Admin"],
  reports: ["Reports", ChartColumn, "Admin"],
  pickups: ["My pickups", Truck, "Customer Collector"],
  history: ["Pickup history", History, "Customer Collector"],
  earnings: ["Earnings", Wallet, "Customer"],
  rates: ["Scrap rates", Tags],
  calculator: ["Value calculator", Calc],
  notifications: ["Notifications", Bell],
  profile: ["Profile", UserRound],
  support: ["Help & support", LifeBuoy],
};
function App({ college }) {
  const [data, save] = useState(null),
    [message, set] = useState(""),
    [menu, toggle] = useState(false),
    [cart, update] = useState(() => JSON.parse(sessionStorage.cart || "[]")),
    timer = useRef(),
    busy = useRef(false);
  const navigate = useNavigate(),
    loc = useLocation(),
    path = loc.pathname.slice(1),
    user = data?.user;
  function toast(msg) {
    set(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => set(""), 4200);
  }
  async function refresh() {
    const u = await api("me").catch((e) => {
        if (e.status !== 401) throw e;
        return null;
      }),
      admin = u?.role === "Admin";
    const [rates, jobs, notes, tickets, stats, users, available] =
      await Promise.all([
        api(admin ? "categories" : "rates"),
        u ? api("pickups") : [],
        u ? api("notifications") : [],
        u ? api("tickets") : [],
        u ? api("analytics") : null,
        admin ? api("users") : [],
        u?.role === "Collector" ? api("available") : [],
      ]);
    save({ user: u, rates, jobs, notes, tickets, stats, users, available });
  }
  async function act(url, b, msg, target, method = "POST") {
    if (busy.current) return;
    busy.current = true;
    try {
      const result = await api(url, method, b);
      delete sessionStorage.nextPath;
      await refresh();
      toast(msg);
      if (target)
        navigate(
          target === "/sell" && result.role !== "Customer"
            ? "/dashboard"
            : target,
        );
      return result;
    } catch (e) {
      toast(e.message);
      if (e.status === 401 || e.status === 409) await refresh().catch(() => {});
    } finally {
      busy.current = false;
    }
  }
  const route = Object.hasOwn(routes, path) ? routes[path] : null,
    locked = route && !["rates", "calculator"].includes(path);
  useEffect(() => {
    refresh().catch((e) => set(e.message));
    const focus = () => refresh().catch((e) => toast(e.message));
    window.addEventListener("focus", focus);
    return () => window.removeEventListener("focus", focus);
  }, []);
  useEffect(() => {
    toggle(false);
    window.scrollTo(0, 0);
    if (data && user && !busy.current) refresh().catch((e) => toast(e.message));
    if (data && !user && locked) {
      sessionStorage.nextPath = "/" + path;
      navigate("/login", { replace: true });
    } else if (user && ["register", "login"].includes(path))
      navigate("/dashboard", { replace: true });
  }, [loc.pathname, !!data, user?._id]);
  if (!data)
    return (
      <div className="wrap py-12 animate-pulse">
        {message || "Loading ScrapGo…"}
        <div className="card h-40 mt-4" />
      </div>
    );
  const allowed = (r) => !r[2] || r[2].includes(user?.role),
    workspace = user && route;
  const pages = {
    dashboard: <Dashboard />,
    users: <Users />,
    pricing: <Pricing />,
    reports: <Reports />,
    support: <Support />,
    notifications: <Notices />,
    sell: <Booking />,
    profile: <Account mode="profile" />,
    calculator: <Calculator />,
    rates: <Rates />,
  };
  const nav = (
    <>
      <Link to="/rates">Scrap rates</Link>
      <Link to="/calculator">Calculator</Link>
      <a href="/#how">How it works</a>
      <Link to={college ? "/login" : "/register?collector"}>
        For collectors
      </Link>
      {user ? (
        <Link className="btn" to="/dashboard">
          Dashboard
        </Link>
      ) : (
        <>
          <Link to="/login">Sign in</Link>
          <Link className="btn" to={college ? "/login" : "/register"}>
            Get started
          </Link>
        </>
      )}
    </>
  );
  return (
    <Context.Provider
      value={{
        ...data,
        college,
        act,
        toast,
        cart,
        setCart: (v) => {
          sessionStorage.cart = JSON.stringify(v);
          update(v);
        },
      }}
    >
      {college && (
        <div className="bg-green-900 text-white text-sm text-center p-2">
          College demonstration · Use fictional details only. No real
          collections or payments.
        </div>
      )}
      <header>
        <div className="wrap row justify-between">
          <Link className="logo" to="/">
            <Recycle />
            Scrap<span>Go</span>
          </Link>
          <button
            aria-label="Menu"
            className="mobile light"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
          {!workspace ? (
            <nav className={menu ? "open" : ""}>{nav}</nav>
          ) : (
            <Link className="identity" to="/profile">
              {user.name} • {user.role}
            </Link>
          )}
        </div>
      </header>
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      {!path ? (
        <Landing />
      ) : (
        <div className={"wrap " + (workspace ? "workspace" : "")}>
          {workspace && (
            <aside className={menu ? "open" : ""}>
              {Object.entries(routes)
                .filter(([, r]) => allowed(r))
                .map(([k, [label, Icon]]) => (
                  <NavLink key={k} to={"/" + k} onClick={() => toggle(false)}>
                    <Icon />
                    {label}
                  </NavLink>
                ))}
              <button
                className="light"
                onClick={() => act("logout", {}, "Signed out", "/")}
              >
                <LogOut />
                Logout
              </button>
            </aside>
          )}
          <main key={path}>
            {["login", "register"].includes(path) ? (
              <Account mode={college ? "login" : path} />
            ) : !route ? (
              <>
                <h2>404 • Page not found</h2>
                <Link to="/">Back home</Link>
              </>
            ) : locked && !user ? null : !allowed(route) ? (
              <Link to="/dashboard">
                Access restricted. Return to dashboard
              </Link>
            ) : (
              <>
                {!["dashboard", "sell", "profile", "rates"].includes(path) && (
                  <h2>{route[0]}</h2>
                )}
                {pages[path] || <Jobs mode={path} />}
              </>
            )}
          </main>
        </div>
      )}
    </Context.Provider>
  );
}
api("mode")
  .then(({ college }) => {
    createRoot(document.getElementById("root")).render(
      <BrowserRouter>
        <App college={college} />
      </BrowserRouter>,
    );
  })
  .catch(() => {
    document.getElementById("root").textContent =
      "Service unavailable. Please refresh.";
  });
