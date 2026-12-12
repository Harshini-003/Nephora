import { useEffect, useRef, useState } from "react";
import * as ec from "echarts";
import { type Row, type Entry, template, low, sum } from "./logic";
type Props = { rows: Row[]; save: (name: string, text: string) => void };
export function MapView({
  rows,
  pick,
}: {
  rows: Row[];
  pick: (r: Row) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [reset, set] = useState(0);
  useEffect(() => {
    const chart = ec.init(ref.current!);
    const regions = Array.from(new Set(rows.map((r) => r.region)));
    chart.setOption({
      tooltip: {},
      series: [
        {
          type: "graph",
          layout: "circular",
          roam: true,
          emphasis: { focus: "adjacency" },
          data: [
            ...regions.map((name) => ({
              name,
              symbolSize: 28,
              itemStyle: { color: "#22d3ee" },
              label: { show: true, color: "white", position: "inside" },
            })),
            ...rows.map((r) => ({
              name: r.id,
              symbolSize: 13,
              itemStyle: { color: r.risk ? "#fb7185" : "#34d399" },
            })),
          ],
          links: rows.map((r) => ({ source: r.region, target: r.id })),
          lineStyle: { color: "#5ef2c2", opacity: 0.4 },
        },
      ],
    });
    chart.on("click", (e) => {
      const r = rows.find((r) => r.id === e.name);
      if (r) pick(r);
    });
    const resize = () => chart.resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      chart.dispose();
    };
  }, [rows, reset, pick]);
  return (
    <>
      <p>
        Region membership · Pink indicates a configuration finding. Drag to pan,
        scroll to zoom and select a resource for details.
      </p>
      <button onClick={() => set(reset + 1)}>Fit to screen</button>
      <div ref={ref} style={{ height: 460 }} />
    </>
  );
}
export function Reports({
  rows,
  events,
  daily,
  save,
}: Props & { events: Entry[]; daily: number[] }) {
  const [name, set] = useState("inventory");
  const groups = {
    inventory: rows,
    security: rows.filter((r) => r.risk),
    utilization: rows.filter((r) => r.cpu !== null),
    optimization: rows
      .filter(low)
      .map((r) => ({
        id: r.id,
        review: "Downsize",
        scenarioUSD: (r.cost * 0.3).toFixed(2),
      })),
    incidents: events.filter((e) =>
      ["Resolve", "Acknowledge"].includes(e.kind),
    ),
    spend: daily.slice(-30).map((usd, i) => ({ day: i + 1, usd })),
    summary: [
      {
        resources: rows.length,
        monthlyUSD: sum(rows.map((r) => r.cost)),
        flagged: rows.filter((r) => r.risk).length,
      },
    ],
  };
  const records = groups[name as keyof typeof groups];
  const csv = (v: unknown) =>
    '"' +
    String(v ?? "")
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    <>
      <h2>NEPHORA · {name}</h2>
      <p>
        Synthetic · {new Date().toLocaleDateString()} · {records.length} records
        ·{" "}
        {["spend", "incidents"].includes(name)
          ? "All regions"
          : "Filtered inventory"}
      </p>
      <select
        aria-label="Report type"
        value={name}
        onChange={(e) => set(e.target.value)}
      >
        {Object.keys(groups).map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <button
        disabled={!records.length}
        onClick={() =>
          save(
            name + ".csv",
            [
              Object.keys(records[0]).join(","),
              ...records.map((r) => Object.values(r).map(csv).join(",")),
            ].join("\n"),
          )
        }
      >
        Export CSV
      </button>
      <button
        onClick={() => save(name + ".json", JSON.stringify(records, null, 2))}
      >
        JSON
      </button>
      <button onClick={() => window.print()}>Print / PDF</button>
      <div style={{ overflow: "auto" }}>
        <table>
          <thead>
            <tr>
              {Object.keys(records[0] || {}).map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((r, i) => (
              <tr key={i}>
                {Object.values(r).map((v, j) => (
                  <td key={j}>{String(v ?? "—")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function Terraform({ rows, save }: Props) {
  const [id, set] = useState(""),
    [kind, choose] = useState("Reference"),
    [cidr, edit] = useState("10.0.0.0/16");
  const [past, history] = useState<string[]>(
    JSON.parse(localStorage.templates || "[]"),
  );
  const r = rows.find((v) => v.id === id) || rows[0];
  if (!r) return <p>No matching resources</p>;
  const valid =
    kind === "Reference" ||
    /^10\.([1-9]?\d|1\d\d|2[0-4]\d|25[0-5])\.0\.0\/16$/.test(cidr);
  const code =
    template(r) +
    (kind === "VPC"
      ? `
# Review only. AWS resources may incur charges.
provider "aws" {
  region = local.region
}
resource "aws_vpc" "network" {
  cidr_block = "${cidr}"
  enable_dns_hostnames = true
  tags = { Name = local.resource_name }
}
`
      : "");
  return (
    <>
      <h2>Template preview</h2>
      <select aria-label="Template" onChange={(e) => choose(e.target.value)}>
        <option>Reference</option>
        <option>VPC</option>
      </select>
      <select
        aria-label="Resource"
        value={r.id}
        onChange={(e) => set(e.target.value)}
      >
        {rows.map((v) => (
          <option key={v.id}>{v.id}</option>
        ))}
      </select>
      {kind === "VPC" && (
        <input
          aria-label="Private CIDR"
          value={cidr}
          onChange={(e) => edit(e.target.value)}
        />
      )}
      <p>
        {valid
          ? "Input valid · Simulated plan · " +
            (kind === "VPC" ? 1 : 0) +
            " to add, 0 to change, 0 to destroy"
          : "Use a private 10.x.0.0/16 block"}
      </p>
      <pre>{code}</pre>
      <button
        disabled={!valid}
        onClick={() => {
          const a = [code, ...past].slice(0, 5);
          localStorage.templates = JSON.stringify(a);
          history(a);
          save("main.tf", code);
        }}
      >
        Download Terraform
      </button>
      <details>
        <summary>Browser history ({past.length})</summary>
        {past.map((s, i) => (
          <pre key={i}>{s}</pre>
        ))}
      </details>
    </>
  );
}
