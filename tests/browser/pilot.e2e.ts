import { expect, test } from "@playwright/test";

test("loads the pilot menu and its WebGL canvas without page errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/pilot.html");

  await expect(page).toHaveTitle(/Instinct/);
  await expect(page.getByRole("heading", { name: "INSTINCT" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Lancer le pilote" })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("starts a match, pauses it without advancing time, and resumes", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/pilot.html");
  await page.getByRole("button", { name: "Lancer le pilote" }).click();

  // Pause immediately: an idle player can be caught by the AI while
  // Playwright performs its automatic visibility checks.
  await page.locator("#pause-button").click();

  await expect(page.locator("#menu")).toBeHidden();
  await expect(page.locator("#hud")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pause" })).toBeVisible();
  await expect(page.locator("#status")).toContainText("refuge");

  const pausedStatus = await page.locator("#status").textContent();
  await page.waitForTimeout(300);
  await expect(page.locator("#status")).toHaveText(pausedStatus ?? "");

  await page.getByRole("button", { name: "Reprendre" }).click();
  await expect(page.locator("#pause-panel")).toBeHidden();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("Escape pauses and resumes the active match", async ({ page }) => {
  await page.goto("/pilot.html");
  await page.getByRole("button", { name: "Lancer le pilote" }).click();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Pause" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.locator("#pause-panel")).toBeHidden();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});
