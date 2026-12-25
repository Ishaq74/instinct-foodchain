import { expect, test, type Page } from "@playwright/test";

function collectBrowserErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      errors.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });

  return errors;
}

test("loads the pilot menu and its WebGL canvas without browser errors", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await page.goto("/pilot.html");

  await expect(page).toHaveTitle(/Instinct/);
  await expect(page.getByTestId("pilot-menu")).toBeVisible();
  await expect(page.getByTestId("pilot-title")).toHaveText("INSTINCT");
  await expect(page.getByTestId("start-button")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("the pause button suspends the pilot UI and resume restores it", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await page.goto("/pilot.html");
  await page.getByTestId("start-button").click();

  // Do not insert intermediate waits here: the live AI can end an idle match.
  await page.getByTestId("pause-button").click({ timeout: 2_000 });
  await expect(page.getByTestId("pause-panel")).toBeVisible();

  await page.getByTestId("resume-button").click();
  await expect(page.getByTestId("pause-panel")).toBeHidden();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("Escape pauses and resumes the active pilot", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await page.goto("/pilot.html");
  await page.getByTestId("start-button").click();

  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-panel")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-panel")).toBeHidden();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});
