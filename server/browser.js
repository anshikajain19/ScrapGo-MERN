import "dotenv/config";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
if (
  process.env.APP_ORIGIN !== "http://localhost:4000" ||
  process.env.NODE_ENV === "production"
)
  throw Error("Local demo only");
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args: process.env.CI ? ["--no-sandbox"] : [],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const goto = (p) => page.goto(process.env.APP_ORIGIN + p);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const fill = (name, value) =>
    page.locator('[name="' + name + '"]').fill(value);
  await goto("/");
  await page.locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "/tmp/home.png" });
  for (const width of [390, 768, 1366]) {
    await page.setViewportSize({ width, height: 850 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await goto("/calculator");
  await page.locator("input[type=number]").fill("3");
  await click("+ Add material");
  await page.getByText("Estimate ₹60").waitFor();
  await page.getByText("Schedule a pickup").click();
  await fill("email", "customer@scrapgo.test");
  await fill("password", process.env.DEMO_PASSWORD);
  await click("Sign in");
  await page.getByText("Estimate ₹60").waitFor();
  await click("Continue");
  await page.locator("select").selectOption("home");
  await fill("street", "Demo Street");
  await fill("locality", "Kolar");
  await click("Continue");
  await fill("date", "2099-01-01");
  await page.locator("select").selectOption("12:00");
  await click("Continue");
  await click("Confirm pickup");
  await page.getByText("Pickup confirmed").waitFor();
  await goto("/dashboard");
  await page.getByText("Hello, Demo").waitFor();
  await page.reload();
  await page.getByText("Hello, Demo").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Menu");
  await page.getByText("My pickups").click();
  await page.getByText("Demo Street", { exact: false }).first().waitFor();
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1300, height: 860 });
  async function login(role) {
    const p = await browser.newPage();
    p.setDefaultTimeout(6500);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.APP_ORIGIN + "/login");
    await p.locator("[name=email]").fill(role + "@scrapgo.test");
    await p.locator("[name=password]").fill(process.env.DEMO_PASSWORD);
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.getByText("Hello, Demo").waitFor();
    return p;
  }
  const admin = await login("admin");
  await admin.getByText("Manage users").first().click();
  admin.on("dialog", (d) => d.accept());
  await admin
    .locator("article")
    .filter({ hasText: "pending@scrapgo.test" })
    .getByRole("button", { name: "Approve", exact: true })
    .click();
  await admin.getByText("Account updated").waitFor();
  const collector = await login("pending");
  collector.on("dialog", (d) => d.accept());
  await collector.getByText("Available requests").first().click();
  await collector
    .locator("article")
    .filter({ hasText: "Kolar" })
    .getByRole("button", { name: "Accept" })
    .first()
    .click();
  await collector.getByText("Pickup updated").waitFor();
  await collector.getByText("My pickups").first().click();
  const job = collector
    .locator("article")
    .filter({ hasText: "Demo Street" })
    .first();
  for (const label of ["Scheduled", "On the Way", "Collected", "Completed"]) {
    const btn = job.getByRole("button", { name: "Mark " + label });
    await btn.waitFor();
    if (label === "Collected") await job.locator("input").first().fill("4");
    if (label === "Completed")
      await job.locator("input[type=checkbox]").check();
    await btn.click();
  }
  await collector
    .getByText("Nothing here yet.")
    .or(collector.getByText("No records here yet."))
    .first()
    .waitFor();
  await page.getByText("Pickup history").click();
  const history = page
    .locator("article")
    .filter({ hasText: "Demo Street" })
    .first();
  await history.getByText("PDF receipt").waitFor();
  await history.getByText("Submit review").click();
  await history.getByText(/Rating 5/).waitFor();
  await admin.getByText("All pickups").first().click();
  await admin
    .locator("article")
    .filter({ hasText: "Demo Street" })
    .first()
    .getByText(/Paid via Cash/)
    .waitFor();
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
