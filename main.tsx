import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Link, useLocation } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { create } from "zustand";
import { motion } from "motion/react";
import {
  Bell,
  ArrowUpRight,
  Cloud,
  ShieldCheck,
  Activity,
  Layers,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import * as ec from "echarts";
import data from "./api/data.json";
import {
  type Entry,
  type Row,
  sum,
  low,
  money,
  predict,
  template,
} from "./logic";
import "@fontsource/inter/400.css";
import "@fontsource/manrope/700.css";
import "./style.css";
const demo = import.meta.env.MODE === "demo",
  client = new QueryClient();
const store = create<{ token: string }>(() => ({
  token: sessionStorage.token || "",
}));
const pages = [
  "Overview",
  "Resources",
  "Monitoring",
  "Costs",
  "Security",
  "Recommendations",
  "Aurora",
  "Topology",
  "Terraform",
  "Alerts",
  "Incidents",
  "Reports",
  "Administration",
  "Audit",
  "Profile",
  "Budget",
  "Forecast",
  "Architecture",
];
type State = typeof data & {
  events: Entry[];
  users: Record<string, string>;
  name: string;
  role: string;
  model?: { mae: number; next30: number };
};
async function api(path: string, body?: unknown) {
  const r = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + store.getState().token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (r.status === 401) auth("");
  if (!r.ok)
    throw Error(
      (
        {
          401: "Sign in again",
          403: "Your role cannot perform this action",
          409: "Name taken",
          422: "Check input format",
          429: "Try again in one minute",
        } as Record<number, string>
      )[r.status] || "Request failed",
    );
  return r.json();
}
function auth(token: string) {
  sessionStorage.token = token;
  client.clear();
  store.setState({ token });
}
function Login() {
  const { register, handleSubmit } = useForm<{
    name: string;
    password: string;
  }>();
  const [msg, set] = useState(""),
    [newUser, toggle] = useState(false);
  return (
    <form
      onSubmit={handleSubmit(async (d) => {
        try {
          if (newUser) await api("register", d);
          auth(await api("login", d));
        } catch (e) {
          set(String(e));
        }
      })}
    >
      <h1>{newUser ? "Create account" : "Welcome back"}</h1>Username
      <input required pattern="[a-z0-9._@-]{3,80}" {...register("name")} />
      Password
      <input
        required
        minLength={12}
        type="password"
        {...register("password")}
      />
      <button className="primary">{newUser ? "Register" : "Sign in"}</button>
      <button type="button" onClick={() => toggle(!newUser)}>
        {newUser ? "Sign in" : "Register"}
      </button>
      <p>{msg}</p>
    </form>
  );
}
function Chart({ values, unit = "$" }: { values: number[]; unit?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = ec.init(ref.current!);
    chart.setOption({
      animation: false,
      grid: { left: 54, right: 24, top: 22, bottom: 34 },
      tooltip: { trigger: "axis" },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: values.map((_, i) => "Day " + (i + 1)),
        axisLabel: { color: "#a5c9c6" },
      },
      yAxis: {
        scale: true,
        axisLabel: {
          color: "#a5c9c6",
          formatter: unit === "%" ? "{value}%" : "${value}",
        },
        splitLine: { lineStyle: { color: "#ffffff15" } },
      },
      series: [
        {
          type: "line",
          smooth: 0.4,
          showSymbol: false,
          data: values,
          color: "#5ef2c2",
          lineStyle: { width: 3, shadowBlur: 12, shadowColor: "#34d399" },
          areaStyle: {
            color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "#16c784aa" },
              { offset: 1, color: "#16c78400" },
            ]),
          },
        },
      ],
    });
    const resize = () => chart.resize();
    window.addEventListener("resize", resize);
    return () => {
      chart.dispose();
      window.removeEventListener("resize", resize);
    };
  }, [values, unit]);
  return <div ref={ref} style={{ height: 260 }} aria-label="Daily trend" />;
}
function save(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function App() {
  const page = useLocation().pathname.slice(1),
    { token } = store();
  const query = useQuery<State>({
    queryKey: ["state", token],
    enabled: demo || !!token,
    retry: false,
    queryFn: async () =>
      demo
        ? {
            ...data,
            events: JSON.parse(localStorage.events || "[]"),
            name: "Visitor",
            role: "Administrator",
            users: {
              alex: "Viewer",
              ...JSON.parse(localStorage.roles || "{}"),
            },
          }
        : api("state"),
  });
  return (
    <>
      <header>
        <Link to="/" className="brand">
          <img width="38" src={new URL("./n.svg", import.meta.url).href} />
          NEPHORA
        </Link>
        <nav>
          {pages.slice(0, 5).map((p) => (
            <Link key={p} className={page === p ? "active" : ""} to={"/" + p}>
              {p}
            </Link>
          ))}
          <select
            aria-label="More"
            value=""
            onChange={(e) => (location.hash = "/" + e.target.value)}
          >
            <option value="" disabled>
              More
            </option>
            {pages.slice(5).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </nav>
        <small>{demo ? "Demo Mode · Synthetic" : "Local simulation"}</small>
        <Link aria-label="Alerts" to="/Alerts">
          <Bell size={19} />
        </Link>
      </header>
      <main>
        {!page ? (
          <>
            <section>
              <Cloud />
              <h1>
                Your cloud.
                <br />
                <em>In perfect clarity.</em>
              </h1>
              <p>
                Monitor infrastructure, understand cloud costs and uncover
                smarter ways to operate your AWS environment.
              </p>
              <Link className="primary" to="/Overview">
                Explore Dashboard ↗
              </Link>
              <Link className="btn" to="/Architecture">
                View Architecture
              </Link>
            </section>
            <article className="flex flex-wrap justify-around gap-5">
              {["Resources", "Costs", "Security", "Aurora"].map((p) => (
                <Link key={p} to={"/" + p}>
                  {p} ↗
                </Link>
              ))}
            </article>
          </>
        ) : page === "Architecture" ? (
          <article>
            <h1>Architecture</h1>
            <p>Browser → Nginx → FastAPI → MySQL</p>
            <p>Celery Beat → Redis → forecast worker</p>
            <p>Portfolio demo → synthetic JSON → browser storage</p>
            <Link to="/Overview">Explore Dashboard ↗</Link>
          </article>
        ) : !demo && !token ? (
          <Login />
        ) : query.data ? (
          <Workspace
            key={page}
            p={page}
            d={query.data}
            reload={query.refetch}
          />
        ) : (
          <button onClick={() => query.refetch()}>
            {query.isError ? "Unable to load · Retry" : "Loading…"}
          </button>
        )}
        <footer>
          NEPHORA　 /　 Harshini T S　 ·　 Synthetic AWS environment
        </footer>
      </main>
    </>
  );
}
function Workspace({
  p,
  d,
  reload,
}: {
  p: string;
  d: State;
  reload: () => unknown;
}) {
  const [q, search] = useState(""),
    [region, setRegion] = useState("All regions"),
    [service, setService] = useState("All services"),
    [limit, more] = useState(8),
    [days, range] = useState(30),
    [selected, select] = useState<Row>(),
    [input, edit] = useState(""),
    [msg, notice] = useState(""),
    [sort, order] = useState(false);
  const events = d.events,
    done = (kind: string, target: string) =>
      events.some((e) => e.kind === kind && e.target === target);
  async function act(kind: string, target = "global", value = "yes") {
    try {
      if (demo) {
        localStorage.events = JSON.stringify([
          { kind, target, value, actor: d.name, at: Date.now() },
          ...events,
        ]);
        if (kind === "Role")
          localStorage.roles = JSON.stringify({ ...d.users, [target]: value });
      } else await api("events", { kind, target, value });
      await reload();
      notice(kind + " saved");
      edit("");
    } catch (e) {
      notice(String(e));
    }
  }
  const budget = Number(
      events.find((e) => e.kind === "Budget")?.value || 16000,
    ),
    threshold = Number(events.find((e) => e.kind === "Threshold")?.value || 80);
  const rows = d.rows.filter(
    (r) =>
      (region === "All regions" || region === r.region) &&
      (service === "All services" || service === r.service) &&
      r.id.includes(q.toLowerCase()),
  );
  if (sort) rows.sort((a, b) => b.cost - a.cost);
  const cost = sum(d.daily.slice(-30)),
    risks = rows.filter((r) => r.risk && !done("Resolve", r.id)),
    idle = rows.filter((r) => low(r) && !done("Accept", r.id)),
    alerts = rows.filter(
      (r) => r.cpu !== null && r.cpu >= threshold && !done("Acknowledge", r.id),
    );
  const stats = [
    ["30-day spend", money(cost), Cloud],
    ["AWS resources", d.rows.length, Layers],
    ["Open findings", risks.length, ShieldCheck],
    ["CPU alerts", alerts.length, Activity],
  ] as const;
  const controls = (
    <div className="flex gap-2 flex-wrap">
      <input
        aria-label="Search"
        placeholder="Search resources"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      {(["region", "service"] as const).map((k) => (
        <select
          key={k}
          aria-label={k}
          onChange={(e) =>
            (k === "region" ? setRegion : setService)(e.target.value)
          }
        >
          {["All " + k + "s", ...new Set(d.rows.map((r) => r[k]))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      ))}
      <button onClick={() => order(!sort)}>Cost ↓</button>
    </div>
  );
  const list = (a: Row[], kind?: string) => (
    <>
      {a.slice(0, limit).map((r) => (
        <div className="line" key={r.id}>
          <button onClick={() => select(r)}>{r.id} ↗</button>
          <span>{r.region}</span>
          <span>{r.cpu === null ? "CPU —" : r.cpu + "% CPU"}</span>
          <span>{money(r.cost)}/mo</span>
          {kind === "Resolve"
            ? r.risk
            : kind === "Accept"
              ? "Review downsizing · up to " + money(r.cost * 0.3) + "/mo"
              : null}
          {kind && <button onClick={() => act(kind, r.id)}>{kind}</button>}
        </div>
      ))}
      {!a.length && <p>No matching resources</p>}
      {a.length > limit && (
        <button onClick={() => more(limit + 8)}>
          Show more ({a.length - limit})
        </button>
      )}
    </>
  );
  const config = (k: string, n: number, max: number) => (
    <>
      <h2>
        {k} · {n}
      </h2>
      <input
        aria-label={k}
        type="number"
        placeholder={"1 – " + max}
        value={input}
        onChange={(e) => edit(e.target.value)}
      />
      <button
        disabled={
          !z.coerce.number().int().positive().max(max).safeParse(input).success
        }
        onClick={() => act(k, "global", input)}
      >
        Save
      </button>
    </>
  );
  const r = selected || rows[0];
  return (
    <motion.div initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}>
      <h1>{p === "Overview" ? "Cloud overview" : p}</h1>
      {msg && <p role="status">{msg}</p>}
      {p === "Overview" && (
        <div className="stats">
          {stats.map(([label, value, Icon], i) => (
            <Link
              key={label}
              to={"/" + ["Costs", "Resources", "Security", "Alerts"][i]}
            >
              <Icon size={18} />
              {label}
              <strong>{value}</strong>
            </Link>
          ))}
        </div>
      )}
      {["Overview", "Costs", "Forecast"].includes(p) && (
        <article>
          <div className="flex flex-wrap justify-between">
            <h2>
              {p === "Forecast" ? "Projected daily spend" : "Daily cloud spend"}{" "}
              · USD
            </h2>
            {p !== "Forecast" && (
              <div>
                {[7, 30, 90].map((n) => (
                  <button
                    key={n}
                    className={days === n ? "active" : ""}
                    onClick={() => range(n)}
                  >
                    {n}D
                  </button>
                ))}
              </div>
            )}
          </div>
          <Chart
            values={p === "Forecast" ? predict(d.daily) : d.daily.slice(-days)}
          />
          <Link to="/Forecast">
            Next 30 days · {money(sum(predict(d.daily)))} ↗
          </Link>
          　<Link to="/Budget">Budget · {money(budget)} ↗</Link>
          {d.model && <p>7-day holdout MAE · USD {d.model.mae}</p>}
        </article>
      )}
      {[
        "Overview",
        "Resources",
        "Monitoring",
        "Security",
        "Recommendations",
        "Alerts",
        "Topology",
        "Terraform",
        "Reports",
      ].includes(p) && (
        <article>
          <h2>{p === "Overview" ? "Resource inventory" : "AWS inventory"}</h2>
          {controls}
          {p === "Monitoring" && r && (
            <>
              <h2>{r.id}</h2>
              {r.cpu === null ? (
                "No CPU data"
              ) : (
                <Chart
                  unit="%"
                  values={Array.from({ length: 24 }, (_, i) =>
                    Math.round(r.cpu! * (0.8 + 0.2 * Math.cos(i - 23))),
                  )}
                />
              )}
            </>
          )}
          {p === "Alerts" && config("Threshold", threshold, 100)}
          {p === "Reports" && (
            <>
              <button
                onClick={() =>
                  save(
                    "inventory.csv",
                    [
                      "id,service,region,cpu,cost,risk",
                      ...rows.map((r) => Object.values(r).join(",")),
                    ].join("\n"),
                  )
                }
              >
                Export CSV
              </button>
              <button
                onClick={() =>
                  save("inventory.json", JSON.stringify(rows, null, 2))
                }
              >
                JSON
              </button>
              <button onClick={() => window.print()}>Print / PDF</button>
            </>
          )}
          {p === "Terraform" && r && (
            <>
              <pre>{template(r)}</pre>
              <button onClick={() => save("main.tf", template(r))}>
                Download Terraform
              </button>
            </>
          )}
          {p === "Topology"
            ? Array.from(new Set(rows.map((r) => r.region))).map((s) => (
                <div key={s}>
                  <h2>☁ AWS → {s}</h2>
                  {rows
                    .filter((r) => r.region === s)
                    .map((r) => (
                      <button key={r.id} onClick={() => select(r)}>
                        ↳ {r.id}
                      </button>
                    ))}
                </div>
              ))
            : p === "Security"
              ? list(risks, "Resolve")
              : p === "Recommendations"
                ? list(idle, "Accept")
                : p === "Alerts"
                  ? list(alerts, "Acknowledge")
                  : list(rows)}
        </article>
      )}
      {p === "Budget" && (
        <article>
          {config("Budget", budget, 10000000)}
          <p>
            {money(cost)} spent · {Math.round((cost / budget) * 100)}% used
          </p>
          <progress max={budget} value={cost} />
        </article>
      )}
      {p === "Costs" && (
        <article>
          <h2>Monthly run rate by service</h2>
          {Array.from(new Set(rows.map((r) => r.service))).map((s) => (
            <div className="line" key={s}>
              {s}
              <strong>
                {money(
                  sum(rows.filter((r) => r.service === s).map((r) => r.cost)),
                )}
              </strong>
            </div>
          ))}
        </article>
      )}
      {p === "Aurora" && (
        <article>
          <h2>Aurora · Rules assistant</h2>
          <input
            placeholder="Ask about cost, security or savings"
            onChange={(e) => edit(e.target.value)}
          />
          <p>
            {/cost|spend/i.test(input)
              ? money(cost) + " spent over 30 days"
              : /security|risk/i.test(input)
                ? risks.length + " unresolved findings"
                : /sav|idle/i.test(input)
                  ? idle.length + " resources below 20% CPU"
                  : "Try “How can I save?”"}
          </p>
          <Link to="/Recommendations">Review recommendations ↗</Link>
        </article>
      )}
      {["Audit", "Incidents"].includes(p) && (
        <article>
          {!events.some(
            (e) => p === "Audit" || ["Resolve", "Acknowledge"].includes(e.kind),
          ) && "No activity yet"}
          {events
            .filter(
              (e) =>
                p === "Audit" || ["Resolve", "Acknowledge"].includes(e.kind),
            )
            .map((e, i) => (
              <div key={i} className="line">
                {new Date(e.at).toLocaleString()} · {e.actor} · {e.kind} ·{" "}
                {e.target} · {e.value}
              </div>
            ))}
        </article>
      )}
      {p === "Administration" && (
        <article>
          {d.role !== "Administrator"
            ? "Administrator access required"
            : Object.entries(d.users).map(([name, role]) => (
                <div className="line" key={name}>
                  {name}
                  <select
                    disabled={name === d.name}
                    value={role}
                    onChange={(e) => act("Role", name, e.target.value)}
                  >
                    {[
                      "Administrator",
                      "Cloud Engineer",
                      "Financial Analyst",
                      "Viewer",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))}
        </article>
      )}
      {p === "Profile" && (
        <article>
          {d.name} · {d.role}{" "}
          {!demo && (
            <button
              onClick={async () => {
                await api("logout", {});
                auth("");
              }}
            >
              Sign out
            </button>
          )}
        </article>
      )}
      {selected && (
        <dialog open>
          <button onClick={() => select(undefined)}>Close ×</button>
          <h2>{selected.id}</h2>
          <p>
            {selected.service} · {selected.region}
          </p>
          <p>
            {selected.risk || "No flagged configuration"} ·{" "}
            {money(selected.cost)}/mo
          </p>
          <Link to="/Security">
            Security <ArrowUpRight />
          </Link>
        </dialog>
      )}
    </motion.div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <HashRouter>
      <App />
    </HashRouter>
  </QueryClientProvider>,
);
