import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const url = process.argv[2] || "http://localhost:4173/Nephora/";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 940 },
  });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(url);
  mkdirSync("docs/screenshots", { recursive: true });
  async function shot(name) {
    await page.waitForTimeout(350);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    );
    await page.screenshot({ path: "docs/screenshots/" + name + ".png" });
  }
  await page.getByText("Explore Dashboard", { exact: false }).waitFor();
  await shot("Landing");
  await page.getByText("Explore Dashboard", { exact: false }).click();
  await page.locator("canvas").first().waitFor();
  assert(await page.locator("img").evaluate((i) => i.naturalWidth > 0));
  await shot("Overview");
  for (const name of "Resources Monitoring Costs Budget Forecast Security Recommendations Aurora Topology Terraform Alerts Incidents Reports Administration Audit Profile Architecture".split(
    " ",
  )) {
    await page.goto(url + "#/" + name);
    await page
      .locator("h1")
      .getByText(name)
      .or(page.locator("h1", { hasText: name }))
      .first()
      .waitFor();
    await shot(name);
    if (name === "Resources") {
      await page.getByPlaceholder("Search resources").fill("atlas-ec2-100");
      assert.equal(await page.locator(".line").count(), 1);
      await page.locator(".line button").click();
      await shot("Detail");
    }
    if (name === "Budget") {
      await page.getByLabel("Budget", { exact: true }).fill("12345");
      await page.getByText("Save", { exact: true }).click();
      await page.reload();
      await page.getByText("Budget \u00b7 12345").waitFor();
    }
    if (name === "Security") {
      await page.locator(".line button").first().click();
      await shot("Finding");
    }
    if (name === "Alerts") {
      await page.getByRole("button", { name: "Acknowledge" }).first().click();
      await page.getByText("Acknowledge saved").waitFor();
    }
    if (name === "Incidents") await page.getByText(/Acknowledge/).waitFor();
    if (name === "Reports") {
      const download = page.waitForEvent("download");
      await page.getByText("Export CSV").click();
      assert.equal((await download).suggestedFilename(), "inventory.csv");
    }
  }
  await page.goto(url + "#/Overview");
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await shot("Overview-" + width);
  }
  assert.deepEqual(errors, []);
  console.log("Browser workflows passed");
} finally {
  await browser.close();
}
