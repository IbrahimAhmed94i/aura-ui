import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("English control tower loads and filters shipments", async ({ page }) => {
  let failedReads = 2;
  await page.route("**/api/shipments", async (route) => {
    if (route.request().method() === "GET" && failedReads > 0) {
      failedReads -= 1;
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "simulated_service_unavailable" }),
      });
      return;
    }
    await route.continue();
  });
  await page.goto("/en");
  await expect(page.getByRole("heading", { name: "Control tower" })).toBeVisible();
  await expect(page.getByRole("alert").first()).toContainText("Shipment data could not be loaded.");
  await page.getByRole("button", { name: "Retry", exact: true }).first().click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByText("10,000 results")).toBeVisible();
  expect(await page.locator("tbody tr").count()).toBeLessThan(40);

  const search = page.getByRole("searchbox", { name: "Search shipments", exact: true });
  await search.scrollIntoViewIfNeeded();
  await expect(search).toBeVisible();
  await search.fill("AUR-24891");
  await expect(page.getByText("1 results")).toBeVisible();
  await expect(page.getByText("AUR-24891").first()).toBeVisible();
});

test("Status filter updates the shipment rows and live result count", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Delayed", exact: true }).click();
  await expect(page.getByRole("button", { name: "Delayed", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("tbody tr").first()).toContainText("Delayed");
  await expect(page.getByText("10,000 results")).toHaveCount(0);
});

test("Virtualized shipment rows can be selected with the keyboard", async ({ page }) => {
  await page.goto("/en");
  const firstRow = page.locator("tbody tr").first();
  await firstRow.focus();
  await page.keyboard.press("Enter");
  await expect(firstRow).toHaveAttribute("aria-selected", "true");
});

test("Accessible route list selection synchronizes with the shipment grid", async ({ page }) => {
  await page.goto("/en");
  await page.getByText("Browse routes as a list").click();
  const firstRoute = page.locator("details button[aria-pressed]").first();
  await firstRoute.click();
  await expect(firstRoute).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("tbody tr[aria-selected='true']")).toBeVisible();
});

test("Interactive Leaflet map loads on demand", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Load interactive logistics map" }).click();
  await expect(page.getByRole("region", { name: "Global logistics map" })).toBeVisible();
});

test("Arabic control tower mirrors document direction", async ({ page }) => {
  await page.goto("/ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.getByRole("heading", { name: "مركز التحكم" })).toBeVisible();
});

test("Language switcher changes locale", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(page).toHaveURL(/\/ar$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("Exception dialog opens and closes", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "View exception queue" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "View exception queue" })).toBeFocused();
});

test("English control tower has no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/en");
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("Arabic control tower has no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/ar");
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("Dark theme has no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByText("Active shipments", { exact: true }))
    .toHaveCSS("color", "rgb(154, 168, 191)");
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("Viewer role can inspect but cannot edit a shipment", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("Acting as").selectOption("viewer");
  await page.getByRole("searchbox", { name: "Search shipments", exact: true }).fill("AUR-24891");
  await page.locator("tbody tr").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Viewer role is read-only.")).toBeVisible();
  await expect(page.getByLabel("Assignee")).toBeDisabled();
});

test("Shipment updates persist and are visible in the detail history", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("searchbox", { name: "Search shipments", exact: true }).fill("AUR-24892");
  await page.locator("tbody tr").first().click();
  await page.getByLabel("Assignee").fill("A. Operator");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator("main p.sr-only[aria-live='polite']"))
    .toContainText("Shipment changes saved successfully.");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.locator("tbody tr").first().click();
  await expect(page.getByLabel("Assignee")).toHaveValue("A. Operator");
  await expect(page.getByText("Shipment reassigned.")).toBeVisible();
});

test("Failed shipment updates show an error and restore the previous server value", async ({ page }) => {
  await page.route("**/api/shipments", async (route) => {
    if (route.request().method() === "PATCH") {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "simulated_service_unavailable" }),
      });
      return;
    }
    await route.continue();
  });
  await page.goto("/en");
  await page.getByRole("searchbox", { name: "Search shipments", exact: true }).fill("AUR-24893");
  await page.locator("tbody tr").first().click();
  await page.getByLabel("Assignee").fill("Unsaved operator");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("alert")).toContainText("Your changes were rolled back.");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close shipment details" }).click();
  await page.locator("tbody tr").first().click();
  await expect(page.getByLabel("Assignee")).toHaveValue("");
});

test("Server-sent shipment changes are announced to assistive technology", async ({ page }) => {
  await page.route("**/api/shipments/events", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: [
        "event: connected",
        'data: {"connected":true}',
        "",
        "event: shipment",
        `data: ${JSON.stringify({
          shipmentId: "AUR-24891",
          status: "on_track",
          progress: 82,
          updatedAt: new Date().toISOString(),
          eventId: "LIVE-E2E",
        })}`,
        "",
        "",
      ].join("\n"),
    });
  });
  await page.goto("/en");
  await expect(page.locator('p[aria-live="polite"][aria-atomic="true"]'))
    .toContainText("Live update: shipment AUR-24891");
});

test("Hub filters and keyboard-accessible map controls work together", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("Filter by hub").selectOption("Dubai");
  await page.getByRole("button", { name: "Load interactive logistics map" }).click();
  await expect(page.getByRole("region", { name: "Global logistics map" })).toBeVisible();
  const mapControls = page.getByRole("group", { name: "Map controls" });
  await expect(mapControls).toBeVisible();
  await expect(mapControls.getByRole("button", { name: "Zoom in" })).toBeVisible();
  await expect(mapControls.getByRole("button", { name: "Reset map" })).toBeVisible();
  await page.getByText("Browse routes as a list").click();
  const routeButtons = page.locator("details button[aria-pressed]");
  await expect(routeButtons.first()).toContainText("Dubai");
});

test("Mobile navigation opens as a focus-managed drawer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Operations" }).getByRole("link", { name: "Shipments" }))
    .toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("Security metadata, sitemap, and robots endpoints are configured", async ({ page, request }) => {
  const response = await page.goto("/en");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(response?.headers()["strict-transport-security"]).toContain("max-age=63072000");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Logistics Control Tower | Aura Ops",
  );
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
  expect((await request.get("/robots.txt")).status()).toBe(200);
});
