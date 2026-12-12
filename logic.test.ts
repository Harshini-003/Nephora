import { test, expect } from "vitest";
import { predict, low, sum } from "./logic";
import data from "./api/data.json";
test("missing CPU is unknown", () => expect(low(data.rows[1])).toBe(false));
test("idle compute", () => expect(low(data.rows[0])).toBe(true));
test("linear projection", () => expect(predict([1, 2, 3])[29]).toBe(33));
test("no negative costs", () => expect(sum(predict([3, 2, 1]))).toBe(0));
test("unique inventory", () =>
  expect(new Set(data.rows.map((r) => r.id)).size).toBe(72));
