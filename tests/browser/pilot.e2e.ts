import { expect, test, type Page } from "@playwright/test";

function collectBrowserErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  return errors;
}

async function freezeSimulationClock(page: Page): Promise<void> {
  await page.clock.install();
  await page.clock.pauseAt(new Date("2026-01-01T12:00:00.000Z"));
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
  await freezeSimulationClock(page);

  await page.goto("/pilot.html");
  await page.getByTestId("start-button").click();

  await expect(page.getByTestId("pilot-menu")).toBeHidden();
  await expect(page.getByTestId("pilot-hud")).toBeVisible();
  await expect(page.getByTestId("pause-button")).toBeVisible();
  await expect(page.getByTestId("pilot-status")).toContainText("refuge");

  await page.getByTestId("pause-button").click();
  await expect(page.getByTestId("pause-panel")).toBeVisible();

  await page.getByTestId("resume-button").click();
  await expect(page.getByTestId("pause-panel")).toBeHidden();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("Escape pauses and resumes the active pilot", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);
  await freezeSimulationClock(page);

  await page.goto("/pilot.html");
  await page.getByTestId("start-button").click();

  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-panel")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-panel")).toBeHidden();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});
