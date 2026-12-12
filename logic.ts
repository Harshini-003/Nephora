export type Row = (typeof import("./api/data.json").rows)[number];
export type Entry = {
  kind: string;
  target: string;
  value: string;
  actor: string;
  at: number;
};
export const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);
export const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
export const low = (r: Row) => r.cpu !== null && r.cpu < 20;
export function predict(y: number[]) {
  const n = y.length,
    m = (n - 1) / 2,
    b = sum(y) / n,
    k =
      sum(y.map((v, i) => (v - b) * (i - m))) /
      sum(y.map((_, i) => (i - m) ** 2));
  return Array.from({ length: 30 }, (_, i) => Math.max(0, b + k * (n + i - m)));
}
export function template(r: Row) {
  return `# Inventory reference for review
terraform {
  required_version = ">= 1.5"
}
locals {
  resource_name = "${r.id}"
  region = "${r.region}"
}
output "inventory" {
  value = local.resource_name
}
`;
}
