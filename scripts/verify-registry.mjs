/* Run with PLAYWRIGHT_MODULE pointing to an installed Playwright package.
   Uses only the explicitly configured development account; all test mutations are DEMO records. */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const loadPackage = createRequire(import.meta.url);
const { chromium } = loadPackage(process.env.PLAYWRIGHT_MODULE || "playwright");
const account = JSON.parse(
  fs.readFileSync(
    process.env.REGISTRY_DEMO_ACCOUNT_FILE ||
      "../exajun-api/.tmp/local-account.json",
    "utf8",
  ),
);
const base = process.env.REGISTRY_WEB_URL || "http://localhost:3000";
const output = ".tmp/registry-proof";
fs.mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1024 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(base + "/robots");
    await page.getByLabel("Email address", { exact: true }).waitFor();
    await page.screenshot({
      path: path.join(output, "login-desktop.png"),
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: path.join(output, "login-mobile.png"),
      fullPage: true,
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Login fits mobile width",
    );
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.getByLabel("Email address", { exact: true }).fill(account.email);
    await page.getByLabel("Password", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("alert").waitFor();
    await page.getByLabel("Password", { exact: true }).fill(account.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/robots");
    const sessionCookie = (await context.cookies()).find(
      (cookie) => cookie.name === "exajun_session",
    );
    assert(sessionCookie?.httpOnly);
    assert.equal(sessionCookie.sameSite, "Lax");
    assert(
      !(await page.evaluate(() => document.cookie)).includes("exajun_session"),
    );
    const csrf = await context.request.post(base + "/api/auth/logout", {
      headers: { Origin: "https://untrusted.example" },
    });
    assert.equal(csrf.status(), 403);
    await page.goto(base + "/robots");
    await page.getByRole("heading", { name: /Robot Inventory/ }).waitFor();
    await page.getByRole("heading", { name: /Robot Identity/ }).waitFor();
    await page
      .getByRole("button", { name: "Edit Identity", exact: true })
      .waitFor();
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: path.join(output, "desktop.png"),
      fullPage: true,
    });
    console.log(
      "PASS database password login, HttpOnly cookie, CSRF protection and Registry loaded",
    );
    if (process.env.REGISTRY_STATES_ONLY === "true") {
      await verifyStates(page);
      assert.deepEqual(errors, []);
      return;
    }
    // Verify URL persistence and keyboard dismissal before mutating a DEMO record.
    const search = page.getByRole("textbox", {
      name: "Search inventory",
      exact: true,
    });
    await search.fill("EX-ARM-001");
    await page.waitForURL((url) => url.searchParams.get("q") === "EX-ARM-001");
    await page.reload();
    await search.waitFor();
    assert.equal(await search.inputValue(), "EX-ARM-001");
    await page.getByRole("button", { name: /Clear filters/ }).click();
    await page.waitForURL((url) => !url.searchParams.has("q"));
    const trigger = page.getByRole("button", {
      name: "Register Robot",
      exact: true,
    });
    await trigger.click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    assert(
      await trigger.evaluate((el) => el === document.activeElement),
      "Dialog restores focus",
    );
    console.log("PASS URL reload, search, modal keyboard and focus");
    const suffix = Date.now();
    const serial = `UI-DEMO-${suffix}`;
    await trigger.click();
    let dialog = page.getByRole("dialog");
    await dialog.getByLabel("Name", { exact: true }).fill(`UI DEMO ${suffix}`);
    await dialog.getByLabel("Serial", { exact: true }).fill(serial);
    const [modelId] = await dialog
      .getByLabel("Model", { exact: true })
      .selectOption({ index: 1 });
    const [ownerId] = await dialog
      .getByLabel("Owner", { exact: true })
      .selectOption({ index: 1 });
    await dialog.getByRole("button", { name: "Save", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await page.waitForURL((url) => !!url.searchParams.get("robotId"));
    const robotId = new URL(page.url()).searchParams.get("robotId");
    const identity = page.getByRole("region", { name: /— Robot Identity/ });
    await identity.getByText(serial, { exact: true }).waitFor();
    await identity.getByRole("button", { name: "Reject", exact: true }).click();
    await dialog
      .getByLabel("Rejection reason")
      .fill("DEMO review requires resubmission");
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity
      .getByRole("button", { name: "Resubmit registration", exact: true })
      .click();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity
      .getByRole("button", { name: "Approve", exact: true })
      .click();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await page
      .getByRole("button", { name: "Verify Identity", exact: true })
      .click();
    await dialog
      .getByLabel("Evidence reference")
      .fill("DEMO browser verification");
    await dialog.getByRole("button", { name: "Save", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity
      .getByRole("button", { name: "Issue Certificate", exact: true })
      .click();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity.getByText(/^Valid$/i).waitFor({ timeout: 30000 });
    await identity
      .getByRole("button", { name: "Edit Identity", exact: true })
      .click();
    await dialog.getByLabel("Site (optional)").selectOption({ index: 1 });
    await dialog.getByRole("button", { name: "Save", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity.getByText(/^Active$/i).waitFor();
    await identity
      .getByRole("button", { name: "Assign Group", exact: true })
      .click();
    await dialog.locator("input[type=checkbox]").first().check();
    await dialog.getByRole("button", { name: "Save", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity
      .getByRole("button", { name: "Rotate Certificate", exact: true })
      .click();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity
      .getByRole("status")
      .filter({ hasText: /rotate.*succeeded/i })
      .waitFor({ timeout: 30000 });
    await identity
      .getByRole("button", { name: "Archive Robot", exact: true })
      .click();
    await dialog
      .getByLabel("Reason", { exact: true })
      .fill("Completed DEMO browser verification");
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity.getByText(/^Retired$/i).waitFor();
    await identity.getByText(/^Revoked$/i).waitFor();
    console.log(
      "PASS registration, rejection, resubmission, approval, verification, issuance, site activation, groups, rotation, archive",
      robotId,
    );
    // Filtered export includes the selected record and excludes unrelated seed rows.
    await search.fill(serial);
    await page.waitForURL((url) => url.searchParams.get("q") === serial);
    await page
      .getByRole("heading", { name: "Robot Inventory (1 of 1)", exact: true })
      .waitFor();
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export", exact: true }).click();
    const download = await downloading;
    const csv = fs.readFileSync(await download.path(), "utf8");
    assert(csv.includes(serial));
    assert(!csv.includes("EX-ARM-001"));
    await page.getByRole("button", { name: "Import CSV", exact: true }).click();
    await dialog.getByLabel("CSV file").setInputFiles({
      name: "invalid.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(
        "name,serial,modelId,ownerId,siteId,tags\nInvalid,BAD,invalid,invalid,,\n",
      ),
    });
    await dialog
      .getByRole("button", { name: "Preview CSV", exact: true })
      .click();
    await dialog.getByText(/Row 2/).first().waitFor();
    assert(
      await dialog
        .getByRole("button", { name: "Confirm import", exact: true })
        .isDisabled(),
    );
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    console.log("PASS filtered CSV export and invalid preview prevents commit");
    // An API outage must retain an explicitly stale snapshot, never turn it into empty inventory.
    await page.route("**/api/registry/robots?*", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ message: "Verification API outage" }),
      }),
    );
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await page.getByText(/Stale snapshot/).waitFor();
    await page.unroute("**/api/registry/robots?*");
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await page.getByText(/Stale snapshot/).waitFor({ state: "hidden" });
    console.log("PASS stale data and reconnection");
    await page.getByRole("button", { name: "Import CSV", exact: true }).click();
    const importedSerial = `CSV-DEMO-${suffix}`;
    await dialog.getByLabel("CSV file").setInputFiles({
      name: "valid.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(
        `name,serial,modelId,ownerId,siteId,tags\n"Robot thử, Việt",${importedSerial},${modelId},${ownerId},,DEMO\n`,
      ),
    });
    await dialog
      .getByRole("button", { name: "Preview CSV", exact: true })
      .click();
    await dialog
      .getByRole("heading", { name: "1 rows · 0 errors", exact: true })
      .waitFor();
    await dialog
      .getByRole("button", { name: "Confirm import", exact: true })
      .click();
    await dialog.waitFor({ state: "hidden" });
    await search.fill(importedSerial);
    await page.waitForURL(
      (url) => url.searchParams.get("q") === importedSerial,
    );
    await identity.getByText(importedSerial, { exact: true }).waitFor();
    await identity
      .getByRole("button", { name: "Archive Robot", exact: true })
      .click();
    await dialog
      .getByLabel("Reason", { exact: true })
      .fill("Completed DEMO CSV verification");
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await identity.getByText(/^Retired$/i).waitFor();
    console.log("PASS valid Unicode and quoted comma CSV preview/commit");
    await page.getByRole("button", { name: /^Groups \(/ }).click();
    await page
      .getByRole("button", { name: "Create Group", exact: true })
      .click();
    const groupName = `UI group ${suffix}`;
    await dialog.getByLabel("Group name").fill(groupName);
    await dialog
      .getByLabel("Description")
      .fill("Temporary browser verification group");
    await dialog.getByRole("button", { name: "Save", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await page
      .getByRole("textbox", { name: "Search groups", exact: true })
      .fill(groupName);
    const group = page.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: groupName, exact: true }),
    });
    await group
      .getByRole("button", { name: "Edit group", exact: true })
      .click();
    await dialog
      .getByLabel("Description")
      .fill("Updated browser verification group");
    await dialog.getByRole("button", { name: "Save", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await group
      .getByText("Updated browser verification group", { exact: true })
      .waitFor();
    await group
      .getByRole("button", { name: "Delete group", exact: true })
      .click();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    await group.waitFor({ state: "hidden" });
    console.log("PASS group create, edit, delete");

    await page.goto(base + "/robots");
    await page.getByRole("heading", { name: /Robot Inventory/ }).waitFor();
    await page
      .getByRole("region", { name: "Recent Audit Events", exact: true })
      .getByRole("list")
      .waitFor();
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: path.join(output, "desktop.png"),
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: path.join(output, "mobile.png"),
      fullPage: true,
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile page must not overflow",
    );
    console.log("PASS mobile width");

    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.getByLabel(/^Notifications/).click();
    const notifications = page.locator("details").filter({
      has: page.getByRole("heading", { name: "Notifications", exact: true }),
    });
    await notifications.locator("div > button").first().click();
    await page.getByLabel(/^Notifications/).click();
    await page
      .locator("summary")
      .filter({ hasText: /administrator/i })
      .click();
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await page.waitForURL((url) => url.pathname.startsWith("/sign-in"));
    assert.equal(
      (await context.request.get(base + "/api/registry/me")).status(),
      401,
    );
    console.log(
      "PASS notifications, sign out and protected access after logout",
    );
    assert.deepEqual(errors, [], "No browser errors");
  } catch (error) {
    await page.screenshot({
      path: path.join(output, "failure.png"),
      fullPage: true,
    });
    console.error((await page.locator("body").innerText()).slice(0, 1500));
    throw error;
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

async function verifyStates(page) {
  const identity = page.getByRole("region", { name: /— Robot Identity/ });
  await identity
    .getByRole("button", { name: "Edit Identity", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Name", { exact: true })
    .fill("Unsaved conflict draft");
  await page.route("**/api/registry/robots/*", (route) =>
    route.request().method() === "PATCH"
      ? route.fulfill({
          status: 409,
          contentType: "application/json",
          body: JSON.stringify({ message: "Verification version conflict" }),
        })
      : route.continue(),
  );
  await dialog.getByRole("button", { name: "Save", exact: true }).click();
  await dialog.getByRole("alert").waitFor();
  assert.equal(
    await dialog.getByLabel("Name", { exact: true }).inputValue(),
    "Unsaved conflict draft",
  );
  await dialog
    .getByRole("button", { name: "Reload latest version", exact: true })
    .click();
  await dialog.getByRole("status").waitFor();
  assert.equal(
    await dialog.getByLabel("Name", { exact: true }).inputValue(),
    "Unsaved conflict draft",
  );
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.unroute("**/api/registry/robots/*");
  console.log("PASS 409 preserves draft through explicit version reload");
  const search = page.getByRole("textbox", {
    name: "Search inventory",
    exact: true,
  });
  await search.fill("NO-SUCH-ROBOT-VERIFICATION");
  await page.getByText(/No robots match these filters/).waitFor();
  await page.getByRole("button", { name: /Clear filters/ }).click();
  await page.getByRole("button", { name: "Next page", exact: true }).click();
  await page.waitForURL((url) => url.searchParams.get("page") === "2");
  await page
    .getByRole("button", { name: "Previous page", exact: true })
    .click();
  await page.waitForURL((url) => url.searchParams.get("page") === "1");
  await page.getByRole("button", { name: "Robot ID", exact: false }).click();
  await page.waitForURL(
    (url) => url.searchParams.get("sort") === "displayId:desc",
  );
  await page
    .getByRole("checkbox", {
      name: "Select all robots on this page",
      exact: true,
    })
    .check();
  await page.getByText(/^6 selected/).waitFor();
  await page
    .getByRole("button", { name: "Clear selection", exact: true })
    .click();
  console.log("PASS empty state, pagination, sort, selection");
  await page.route("**/api/registry/me", async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    await route.fulfill({
      response,
      json: { ...data, role: "viewer", permissions: ["read", "export"] },
    });
  });
  await page.goto(base + "/robots");
  await page.getByRole("heading", { name: /Robot Inventory/ }).waitFor();
  await identity.getByRole("heading", { name: /Robot Identity/ }).waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: "Register Robot", exact: true })
      .count(),
    0,
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Edit Identity", exact: true })
      .count(),
    0,
  );
  await page.unroute("**/api/registry/me");
  await page.route("**/api/registry/robots/*", (route) =>
    route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify({ message: "Verification permission denied" }),
    }),
  );
  await page.goto(base + "/robots");
  await page
    .getByText("Verification permission denied", { exact: true })
    .waitFor();
  assert.equal(
    await page.getByText("EX-ARM-001", { exact: true }).count(),
    1,
    "Denied detail must clear private snapshot; inventory retains its authorized row",
  );
  await page.unroute("**/api/registry/robots/*");
  console.log(
    "PASS viewer action gating and denied detail clears snapshot (test-only response stubs; backend authorization separately tested)",
  );
  await page.goto(base + "/robots");
  await page
    .getByRole("region", { name: "Recent Audit Events", exact: true })
    .getByRole("list")
    .waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({
    path: path.join(output, "mobile.png"),
    fullPage: true,
    animations: "disabled",
  });
  assert.equal(
    await page
      .getByRole("heading", { name: "Robot Registry", exact: true })
      .count(),
    1,
  );
}
