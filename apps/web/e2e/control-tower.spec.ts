import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("English control tower loads and filters shipments", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { name: "Control tower" })).toBeVisible();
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
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("Arabic control tower has no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/ar");
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("Dark theme has no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});
