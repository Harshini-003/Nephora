import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
const password = readFileSync(".env", "utf8").match(/^ADMIN=(\w+)/m)[1];
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  mkdirSync("docs/screenshots", { recursive: true });
  const shot = (name) =>
    page.screenshot({ path: "docs/screenshots/" + name + ".png" });
  await page.goto("http://127.0.0.1:3090/#/Overview");
  await page.getByText("Welcome back").waitFor();
  await shot("Login");
  await page.getByText("Register", { exact: true }).click();
  await shot("Registration");
  await page.getByText("Sign in", { exact: true }).click();
  await page.locator("[name=name]").fill("admin");
  await page.locator("[name=password]").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.locator("canvas").first().waitFor();
  await page.goto("http://127.0.0.1:3090/#/Profile");
  await page.getByText(/admin .* Administrator/).waitFor();
  await page.getByText("Sign out").click();
  await page.getByText("Welcome back").waitFor();
  assert.equal(
    (await page.request.get("http://127.0.0.1:8090/docs")).status(),
    200,
  );
  console.log("Local login, protected dashboard, logout and Swagger passed");
} finally {
  await browser.close();
}
