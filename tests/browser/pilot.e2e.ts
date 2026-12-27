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

function readRefugeDistance(statusText: string): number | null {
  const match = statusText.match(/refuge\s*:\s*(\d+)\s*m/i);
  return match === null ? null : Number(match[1]);
}

async function openMenuOptions(page: Page): Promise<void> {
  const panel = page.getByTestId("menu-options-panel");
  if (await panel.isHidden()) {
    await page.getByTestId("menu-options-button").click();
  }
  await expect(panel).toBeVisible();
}

async function closeMenuOptions(page: Page): Promise<void> {
  const panel = page.getByTestId("menu-options-panel");
  if (await panel.isVisible()) {
    await page.getByTestId("menu-options-done").click();
  }
  await expect(panel).toBeHidden();
}

async function openPilot(page: Page): Promise<void> {
  // Module scripts are ready at DOMContentLoaded; later assertions wait for
  // the specific UI or WebGL state they need instead of blocking on "load".
  await page.goto("/pilot.html", { waitUntil: "domcontentloaded" });
}

async function centerPilotSpawnRandomness(page: Page): Promise<void> {
  await page.evaluate(() => {
    const cryptoObject = window.crypto as unknown as {
      getRandomValues: (array: Uint32Array) => Uint32Array;
    };
    let randomCallCount = 0;
    Object.defineProperty(cryptoObject, "getRandomValues", {
      configurable: true,
      value: (array: Uint32Array) => {
        const callIndex = randomCallCount++;
        let value = 0.5;
        if (callIndex === 3) {
          const biome = (document.getElementById("biome") as HTMLSelectElement).value;
          value = (biome === "prairie" ? Math.PI / 3 : Math.PI / 2) / 7;
        } else if (callIndex >= 4) {
          const zoneIndex = Math.floor((callIndex - 4) / 3);
          const coordinateIndex = (callIndex - 4) % 3;
          if (coordinateIndex === 0) value = (zoneIndex + 0.5) / 30;
          if (coordinateIndex === 1) value = ((zoneIndex * 11 + 3) % 30 + 0.5) / 30;
        }
        array[0] = Math.floor(value * 0x1_0000_0000);
        return array;
      },
    });
  });
}

async function startPilotMatch(page: Page): Promise<void> {
  await centerPilotSpawnRandomness(page);
  await page.getByTestId("start-button").click();
  await expect(page.getByTestId("pilot-menu")).toBeHidden();
  // The intro is deliberately transient; under slow WebGL rendering it can
  // finish between Playwright assertions. Assert the stable playing state.
  await expect(page.getByTestId("clash-intro")).toBeHidden({ timeout: 10_000 });
  await expect(page.getByTestId("pilot-hud")).toBeVisible();
  const biome = await page.getByTestId("biome").inputValue();
  const expectedZones = biome === "savanna" || biome === "prairie" ? "30" : "4";
  await expect(page.locator("canvas")).toHaveAttribute("data-concealment-zones", expectedZones);
  await expect(page.locator("canvas")).toHaveAttribute("data-refuge-x", "0");
}

test("clash intro presents both selected animals with the prototype visual treatment and a centred VS", async ({ page }) => {
  await openPilot(page);
  await centerPilotSpawnRandomness(page);
  await page.getByTestId("start-button").click();

  const intro = page.getByTestId("clash-intro");
  await expect(intro).toBeVisible();
  await expect(page.locator("#clash-player-name")).toHaveText("Gazelle");
  await expect(page.locator("#clash-ai-name")).toHaveText("Lionne");
  await expect(page.locator("#clash-player-role")).toHaveText("PROIE");
  await expect(page.locator("#clash-ai-role")).toHaveText("PRÉDATEUR");

  const presentation = await intro.evaluate((element) => {
    const style = getComputedStyle(element);
    const versus = element.querySelector("b")!;
    const versusBounds = versus.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    return {
      display: style.display,
      gridTemplateColumns: style.gridTemplateColumns,
      fontStyle: getComputedStyle(element.querySelector("#clash-player-name")!).fontStyle,
      fontFamily: getComputedStyle(element.querySelector("#clash-player-name")!).fontFamily,
      textShadow: style.textShadow,
      backgroundImage: style.backgroundImage,
      playerAnimation: getComputedStyle(element.querySelector("#clash-player-name")!).animationName,
      aiAnimation: getComputedStyle(element.querySelector("#clash-ai-name")!).animationName,
      versusAnimation: getComputedStyle(versus).animationName,
      centerOffset: Math.abs(versusBounds.left + versusBounds.width / 2 - (bounds.left + bounds.width / 2)),
    };
  });

  expect(presentation.display).toBe("grid");
  expect(presentation.gridTemplateColumns.split(" ").length).toBeGreaterThan(2);
  expect(presentation.centerOffset).toBeLessThan(2);
  expect(presentation.fontStyle).toBe("italic");
  expect(presentation.fontFamily).toContain("Impact");
  expect(presentation.textShadow).not.toBe("none");
  expect(presentation.backgroundImage).toContain("linear-gradient");
  expect(presentation.playerAnimation).toBe("clash-in-left");
  expect(presentation.aiAnimation).toBe("clash-in-right");
  expect(presentation.versusAnimation).toBe("clash-boom");

  await expect(intro).toBeHidden({ timeout: 10_000 });
  await expect(page.getByTestId("pilot-hud")).toBeVisible();
});

test("menu stacks cleanly on a narrow viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPilot(page);

  const layout = await page.getByTestId("pilot-menu").evaluate((element) => {
    const player = element.querySelector(".player-panel")!.getBoundingClientRect();
    const ai = element.querySelector(".ai-panel")!.getBoundingClientRect();
    const title = element.querySelector(".menu-brand h1")!.getBoundingClientRect();
    const options = element.querySelector("#menu-options-button")!.getBoundingClientRect();
    return {
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      playerTop: player.top,
      aiTop: ai.top,
      headerOverlap: title.right > options.left,
    };
  });

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.aiTop).toBeGreaterThan(layout.playerTop);
  expect(layout.headerOverlap).toBe(false);
  await page.getByTestId("start-button").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("start-button")).toBeInViewport();
});

test("clash intro keeps the VS centred with long species names on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPilot(page);
  await page.getByTestId("biome-choice-desert").click();
  await page.getByTestId("role-choice-predator").click();
  await page.getByTestId("player-animal-choice-golden-eagle").click();
  await page.getByTestId("ai-animal-choice-jerboa").click();
  await page.getByTestId("start-button").click();

  const intro = page.getByTestId("clash-intro");
  await expect(intro).toBeVisible();
  await expect(page.locator("#clash-player-name")).toHaveText("Aigle royal");
  await expect(page.locator("#clash-ai-name")).toHaveText("Gerboise");
  const offset = await intro.evaluate((element) => {
    const versus = element.querySelector("b")!.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    return Math.abs(versus.left + versus.width / 2 - (bounds.left + bounds.width / 2));
  });
  expect(offset).toBeLessThan(2);
  await expect(intro).toBeHidden({ timeout: 10_000 });
});

test("messages expire after three seconds of active play and remain visible while paused", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("player-species").selectOption("zebra");
  await startPilotMatch(page);

  const message = page.getByTestId("pilot-message");
  await page.keyboard.down("ArrowUp");
  await page.keyboard.down("ShiftLeft");
  try {
    await page.keyboard.press("e");
    await expect(message).toHaveText("Votre cri révèle votre position à votre adversaire.");
    await page.getByTestId("pause-button").click({ timeout: 5_000 });
  } finally {
    await page.keyboard.up("ShiftLeft");
    await page.keyboard.up("ArrowUp");
  }

  await page.waitForTimeout(3_200);
  await expect(message).toHaveText("Votre cri révèle votre position à votre adversaire.");

  await page.getByTestId("resume-button").click();
  await expect(message).toHaveText("", { timeout: 4_000 });
});

test("loads the pilot menu and its WebGL canvas without browser errors", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);

  await expect(page).toHaveTitle(/Instinct/);
  await expect(page.getByTestId("pilot-menu")).toBeVisible();
  await expect(page.getByTestId("pilot-title")).toHaveText("INSTINCT");
  await expect(page.getByTestId("start-button")).toBeVisible();
  await page.getByTestId("start-button").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("start-button")).toBeInViewport();
  await expect(page.getByTestId("audio-volume")).toHaveValue("100");
  await expect(page.getByTestId("camera-sensitivity")).toHaveValue("1");
  await expect(page.getByTestId("difficulty")).toHaveValue("normal");
  await expect(page.getByTestId("ambience")).toHaveValue("day");
  await expect(page.getByTestId("exposure")).toHaveValue("1.15");
  await expect(page.getByTestId("shadows")).toHaveValue("on");
  await expect(page.getByTestId("render-quality")).toHaveText("Échelle de rendu : 100 %");
  await expect(page.getByTestId("render-quality")).toHaveAttribute("data-render-scale", "1");
  await expect(page.getByTestId("biome")).toHaveValue("savanna");
  await expect(page.getByTestId("player-species")).toHaveValue("gazelle");
  await expect(page.getByTestId("ai-species")).toHaveValue("lioness");
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "savanna");
  await expect(page.locator("canvas")).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("menu compares both animals and lets the player switch sides", async ({ page }) => {
  await openPilot(page);
  await expect(page.locator("canvas")).toHaveAttribute("data-preview-active", "true");

  const menuComposition = await page.getByTestId("pilot-menu").evaluate((element) => {
    const style = getComputedStyle(element);
    const shell = element.querySelector(".menu-shell")!.getBoundingClientRect();
    const player = element.querySelector(".player-panel")!.getBoundingClientRect();
    const ai = element.querySelector(".ai-panel")!.getBoundingClientRect();
    return {
      backgroundImage: style.backgroundImage,
      shellWidth: shell.width,
      viewportWidth: window.innerWidth,
      playerTop: player.top,
      aiTop: ai.top,
      playerBorderRadius: getComputedStyle(element.querySelector(".player-panel")!).borderRadius,
      playerShadow: getComputedStyle(element.querySelector(".player-panel")!).boxShadow,
    };
  });
  expect(menuComposition.backgroundImage).toContain("linear-gradient");
  expect(menuComposition.shellWidth).toBeGreaterThan(menuComposition.viewportWidth * 0.9);
  expect(menuComposition.aiTop).toBeLessThan(menuComposition.playerTop + 40);
  expect(menuComposition.playerBorderRadius).toBe("0px");
  expect(menuComposition.playerShadow).toBe("none");

  await expect(page.getByTestId("role-choice-prey")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#player-side-title")).toHaveText("PROIES");
  await expect(page.locator("#ai-side-title")).toHaveText("PRÉDATEURS");
  await expect(page.getByTestId("selected-animal-card")).toHaveAttribute("data-species", "gazelle");
  await expect(page.getByTestId("ai-animal-card")).toHaveAttribute("data-species", "lioness");
  await expect(page.getByTestId("ai-animal-stat-speed")).toHaveAttribute("data-rating", /^[1-5]$/);
  await expect(page.getByTestId("ai-animal-stat-stamina")).toHaveAttribute("data-rating", /^[1-5]$/);
  await expect(page.getByTestId("ai-animal-stat-perception")).toHaveAttribute("data-rating", /^[1-5]$/);
  await expect(page.getByTestId("ai-animal-stat-stealth")).toHaveAttribute("data-rating", /^[1-5]$/);

  await page.getByTestId("switch-camp-button").click();
  await expect(page.getByTestId("role-choice-predator")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#player-side-title")).toHaveText("PRÉDATEURS");
  await expect(page.locator("#ai-side-title")).toHaveText("PROIES");
  await expect(page.getByTestId("selected-animal-card")).toHaveAttribute("data-species", "lioness");
  await expect(page.getByTestId("ai-animal-card")).toHaveAttribute("data-species", "gazelle");

  await page.getByTestId("player-animal-choice-cheetah").click();
  await expect(page.getByTestId("selected-animal-card")).toHaveAttribute("data-species", "cheetah");
  await expect(page.getByTestId("player-animal-choice-cheetah")).toHaveAttribute("aria-pressed", "true");

  await page.getByTestId("ai-animal-choice-zebra").click();
  await expect(page.getByTestId("ai-animal-card")).toHaveAttribute("data-species", "zebra");
  await expect(page.getByTestId("ai-animal-stat-perception")).toHaveAttribute("data-rating", "3");

  await page.getByTestId("role-choice-prey").click();
  await expect(page.getByTestId("selected-animal-card")).toHaveAttribute("data-species", "zebra");
  await expect(page.getByTestId("ai-animal-card")).toHaveAttribute("data-species", "cheetah");

  await page.getByTestId("biome-choice-forest").click();
  await expect(page.getByTestId("biome")).toHaveValue("forest");
  await expect(page.getByTestId("selected-animal-card")).toHaveAttribute("data-species", "deer");
  await expect(page.getByTestId("ai-animal-card")).toHaveAttribute("data-species", "wolf");

  for (const biome of ["desert", "prairie", "savanna"]) {
    await page.getByTestId(`biome-choice-${biome}`).click();
    await expect(page.getByTestId("biome")).toHaveValue(biome);
    await expect(page.getByTestId(`biome-choice-${biome}`)).toHaveAttribute("aria-pressed", "true");
  }

  await page.getByTestId("menu-options-button").click();
  await expect(page.getByTestId("menu-options-panel")).toBeVisible();
  await expect(page.getByTestId("settings-controls")).toBeVisible();
  await page.getByTestId("language").selectOption("en");
  await expect(page.getByTestId("role-choice-prey")).toHaveText("🐾 Prey");
  await expect(page.getByTestId("switch-camp-button")).toHaveText("⇄ Switch sides");
  await page.getByTestId("menu-options-done").click();
  await expect(page.getByTestId("menu-options-panel")).toBeHidden();
});

test("menu previews the selected animals and refreshes them with biome and role changes", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);
  await openPilot(page);

  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-preview-active", "true");
  await expect(canvas).toHaveAttribute("data-preview-player", "gazelle");
  await expect(canvas).toHaveAttribute("data-preview-ai", "lioness");
  await expect(canvas).toHaveAttribute("data-preview-player-position", "0.00,0.00,0.00");
  await expect(canvas).toHaveAttribute("data-preview-ai-position", "2.60,0.00,-2.50");
  await expect(canvas).toHaveAttribute("data-preview-camera-fov", "50.00");
  await expect(canvas).toHaveAttribute("data-preview-camera-angle", /^-?\d+\.\d{4}$/);
  const initialPreviewAngle = await canvas.getAttribute("data-preview-camera-angle");
  await expect.poll(
    async () => canvas.getAttribute("data-preview-camera-angle"),
    { timeout: 2_000 },
  ).not.toBe(initialPreviewAngle);

  await page.getByTestId("player-role").selectOption("predator");
  await expect(canvas).toHaveAttribute("data-preview-player", "lioness");
  await expect(canvas).toHaveAttribute("data-preview-ai", "gazelle");

  await page.getByTestId("player-species").selectOption("cheetah");
  await expect(canvas).toHaveAttribute("data-preview-player", "cheetah");

  await page.getByTestId("biome").selectOption("prairie");
  await expect(canvas).toHaveAttribute("data-biome", "prairie");
  await expect(canvas).toHaveAttribute("data-preview-player", "falcon");
  await expect(canvas).toHaveAttribute("data-preview-ai", "rabbit");
  await expect(canvas).toHaveAttribute("data-preview-player-position", "0.00,1.80,0.00");
  await expect(canvas).toHaveAttribute("data-preview-ai-position", "2.60,0.00,-2.50");

  await centerPilotSpawnRandomness(page);
  await page.getByTestId("start-button").click();
  await expect(page.getByTestId("pilot-menu")).toBeHidden();
  // Preview mode ends as soon as the match transition begins; waiting for the
  // full 3.8-second intro would not add coverage to this menu-preview test.
  await expect(page.getByTestId("clash-intro")).toBeVisible();
  await expect(canvas).toHaveAttribute("data-preview-active", "false");
  expect(browserErrors).toEqual([]);
});

test("prairie restores the fox for both roles and uses its historical eye height", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("biome").selectOption("prairie");

  await page.getByTestId("player-role").selectOption("prey");
  await expect(page.getByTestId("player-species")).toHaveValue("rabbit");
  await page.getByTestId("ai-species").selectOption("fox");
  await expect(page.getByTestId("ai-species")).toHaveValue("fox");

  await page.getByTestId("player-role").selectOption("predator");
  // Role switching carries the previously selected AI species into the player
  // slot when that species is valid for the new role; fox is now a prairie predator.
  await expect(page.getByTestId("player-species")).toHaveValue("fox");
  await expect(page.getByTestId("ai-species")).toHaveValue("rabbit");

  await expect(page.getByTestId("selected-animal-card")).toHaveAttribute("data-species", "fox");
  await expect(page.getByTestId("animal-stat-stealth")).toHaveAttribute("data-rating", "3");

  await startPilotMatch(page);
  await page.keyboard.press("v");
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-view", "first-person");
  await expect(canvas).toHaveAttribute("data-camera-eye-height", "0.8");
});

test("selected role and species persist across reloads and biome changes", async ({ page }) => {
  await openPilot(page);

  await page.getByTestId("player-role").selectOption("predator");
  await page.getByTestId("player-species").selectOption("cheetah");
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem("instinct.client.selection"),
  )).toBe(JSON.stringify({
    playerRole: "predator",
    playerSpecies: "cheetah",
    aiSpecies: "gazelle",
  }));

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("player-role")).toHaveValue("predator");
  await expect(page.getByTestId("player-species")).toHaveValue("cheetah");
  await expect(page.getByTestId("ai-species")).toHaveValue("gazelle");

  await page.getByTestId("biome").selectOption("prairie");
  await expect(page.getByTestId("player-species")).toHaveValue("falcon");
  await expect(page.getByTestId("ai-species")).toHaveValue("rabbit");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("biome")).toHaveValue("prairie");
  await expect(page.getByTestId("player-role")).toHaveValue("predator");
  await expect(page.getByTestId("player-species")).toHaveValue("falcon");
  await expect(page.getByTestId("ai-species")).toHaveValue("rabbit");
});

test("invalid saved species fall back to valid choices for the restored role and biome", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("instinct.client.selection", JSON.stringify({
      playerRole: "predator",
      playerSpecies: "rabbit",
      aiSpecies: "not-an-animal",
    }));
  });

  await openPilot(page);
  await expect(page.getByTestId("player-role")).toHaveValue("predator");
  await expect(page.getByTestId("player-species")).toHaveValue("lioness");
  await expect(page.getByTestId("ai-species")).toHaveValue("gazelle");
});

test("the selected animal card follows species, biome, role and language changes", async ({ page }) => {
  await openPilot(page);

  const card = page.getByTestId("selected-animal-card");
  await expect(card).toHaveAttribute("data-species", "gazelle");
  await expect(page.getByTestId("selected-animal-name")).toHaveText("Gazelle");
  await expect(page.getByTestId("selected-animal-description")).toHaveText("Endurante, esquive en zigzag");
  await expect(page.getByTestId("animal-stat-speed")).toHaveAttribute("data-rating", "4");
  await expect(page.getByTestId("animal-stat-stamina")).toHaveAttribute("data-rating", "5");
  await expect(page.getByTestId("animal-stat-perception")).toHaveAttribute("data-rating", "2");

  await page.getByTestId("player-species").selectOption("zebra");
  await expect(card).toHaveAttribute("data-species", "zebra");
  await expect(page.getByTestId("animal-stat-stamina")).toHaveAttribute("data-rating", "5");
  await expect(page.getByTestId("animal-stat-perception")).toHaveAttribute("data-rating", "3");

  await page.getByTestId("player-role").selectOption("predator");
  await expect(card).toHaveAttribute("data-species", "lioness");
  await expect(page.getByTestId("animal-stat-speed")).toHaveAttribute("data-rating", "4");
  await expect(page.getByTestId("animal-stat-stamina")).toHaveAttribute("data-rating", "2");

  await page.getByTestId("player-species").selectOption("cheetah");
  await expect(card).toHaveAttribute("data-species", "cheetah");
  await expect(page.getByTestId("animal-stat-speed")).toHaveAttribute("data-rating", "5");
  await expect(page.getByTestId("animal-stat-stamina")).toHaveAttribute("data-rating", "1");

  await page.getByTestId("biome").selectOption("prairie");
  await expect(card).toHaveAttribute("data-species", "falcon");
  await expect(page.getByTestId("selected-animal-description")).toHaveText("Vol, vue perçante, piqué");
  await expect(page.getByTestId("animal-stat-perception")).toHaveAttribute("data-rating", "5");

  await openMenuOptions(page);
  await page.getByTestId("language").selectOption("en");
  await expect(page.getByTestId("selected-animal-description")).toHaveText("Flight, sharp sight, dive");
  await expect(page.locator("#selected-animal-card .animal-stat-row")).toContainText(["Speed", "Stamina", "Senses"]);
});

test("pause options reuse live settings, keep the match paused and return safely", async ({ page }) => {
  await openPilot(page);
  await startPilotMatch(page);
  await page.keyboard.press("Escape");
  const pausePanel = page.getByTestId("pause-panel");
  const settings = page.getByTestId("settings-controls");
  const status = page.getByTestId("pilot-status");
  await expect(pausePanel).toBeVisible();
  await expect(page.getByTestId("pause-menu-view")).toBeVisible();
  await page.getByTestId("pause-options-button").click();
  await expect(page.getByTestId("pause-options-view")).toBeVisible();
  await expect(settings).toBeVisible();
  await expect(page.getByTestId("pilot-menu")).toBeHidden();
  await page.getByTestId("language").selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByTestId("pause-options-back-button")).toHaveText("Back to pause");
  const pausedStatus = await status.textContent();
  await page.getByTestId("audio-volume").evaluate((el: HTMLInputElement) => { el.value = "42"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.getByTestId("exposure").evaluate((el: HTMLInputElement) => { el.value = "1.4"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.getByTestId("key-binding-forward").click();
  await page.keyboard.press("i");
  expect(await status.textContent()).toBe(pausedStatus);
  await expect.poll(() => page.evaluate(() => ({
    volume: localStorage.getItem("instinct.client.audio.volume"),
    exposure: localStorage.getItem("instinct.client.graphics.exposure"),
    binding: JSON.parse(localStorage.getItem("instinct.client.input.bindings") ?? "{}").forward?.code,
  }))).toEqual({ volume: "0.42", exposure: "1.4", binding: "KeyI" });
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-menu-view")).toBeVisible();
  await expect(page.getByTestId("pause-options-view")).toBeHidden();
  await page.getByTestId("resume-button").click();
  await expect(pausePanel).toBeHidden();
  await expect(page.getByTestId("pilot-hud")).toBeVisible();
});

test("developer diagnostics toggle with F2 and F3 and keep the last nine journal entries", async ({ page }) => {
  await openPilot(page);
  await startPilotMatch(page);

  const overlay = page.getByTestId("developer-overlay");
  const metrics = page.getByTestId("developer-metrics");
  const journal = page.getByTestId("developer-journal");
  await expect(overlay).toBeHidden();
  await page.keyboard.press("F2");
  await expect(overlay).toBeVisible();
  await expect.poll(() => metrics.textContent()).toContain("FPS");
  await expect(journal).toContainText("Combat");

  await page.evaluate(() => {
    window.dispatchEvent(new ErrorEvent("error", { message: "diagnostic sentinel", lineno: 321 }));
  });
  await expect(journal).toContainText("diagnostic sentinel");
  await page.evaluate(() => {
    for (let index = 0; index < 12; index += 1) {
      window.dispatchEvent(new ErrorEvent("error", { message: `overflow-${index}` }));
    }
  });
  await expect(journal).toContainText("overflow-11");
  await expect(journal).not.toContainText("overflow-0");
  await expect(journal).toHaveAttribute("data-entry-count", "9");
  await page.keyboard.press("F3");
  await expect(overlay).toBeHidden();
  await expect(page.locator("canvas")).toHaveAttribute("data-developer-mode", "false");
});

test("developer mode can also be enabled from the shared settings and persists", async ({ page }) => {
  await openPilot(page);
  await openMenuOptions(page);
  await page.getByTestId("developer-mode").selectOption("on");
  await expect(page.getByTestId("developer-overlay")).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("instinct.client.developer-mode"))).toBe("true");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("developer-overlay")).toBeVisible();
  await openMenuOptions(page);
  await page.getByTestId("developer-mode").selectOption("off");
  await expect(page.getByTestId("developer-overlay")).toBeHidden();
});

test("developer diagnostics report the live animal mesh and vertex budget", async ({ page }) => {
  await openPilot(page);
  await openMenuOptions(page);
  await page.getByTestId("developer-mode").selectOption("on");

  const metrics = page.getByTestId("developer-metrics");
  await expect(metrics).toContainText(/rendus [0-9]+ · triangles [0-9]+/, { timeout: 5_000 });
  await expect(metrics).toContainText(/maillages 12 · sommets [1-9][0-9]*/, { timeout: 5_000 });
  await expect(metrics).toContainText(/géométries [0-9]+ · textures [0-9]+ · shaders [0-9]+/);
});

test("the danger vignette alerts prey when a predator is within 30 metres", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("biome").selectOption("forest");
  await page.getByTestId("player-role").selectOption("prey");
  await startPilotMatch(page);

  const vignette = page.getByTestId("danger-vignette");
  await expect(vignette).toHaveAttribute("data-vignette-alert", "true");
  await expect(vignette).toHaveAttribute("data-vignette-color", "#a00");
  await expect(vignette).toHaveAttribute("data-vignette-distance", /[0-9]/);
  await expect.poll(async () => Number(await vignette.getAttribute("data-vignette-distance"))).toBeLessThan(30);
});

test("the danger vignette stays neutral when the player is the predator", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("biome").selectOption("forest");
  await page.getByTestId("player-role").selectOption("predator");
  await startPilotMatch(page);

  const vignette = page.getByTestId("danger-vignette");
  await expect(vignette).toHaveAttribute("data-vignette-alert", "false");
  await expect(vignette).toHaveAttribute("data-vignette-color", "#000");
});

test("the danger vignette stays neutral for prey when the predator is beyond 30 metres", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("biome").selectOption("savanna");
  await page.getByTestId("player-role").selectOption("prey");
  await startPilotMatch(page);

  const vignette = page.getByTestId("danger-vignette");
  await expect(vignette).toHaveAttribute("data-vignette-alert", "false");
  await expect(vignette).toHaveAttribute("data-vignette-color", "#000");
  await expect(vignette).toHaveAttribute("data-vignette-distance", /[0-9]/);
  await expect.poll(async () => Number(await vignette.getAttribute("data-vignette-distance"))).toBeGreaterThan(30);
  await expect(vignette).toHaveAttribute("data-vignette-blur", "60");
});

test("pilot language switches between French, English, Spanish and Arabic", async ({ page }) => {
  await openPilot(page);
  await openMenuOptions(page);

  await page.getByTestId("language").selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator('label[for="player-species"]')).toHaveText("Your prey");
  await expect(page.getByTestId("start-button")).toHaveText("FIGHT");

  await page.getByTestId("biome").selectOption("prairie");
  await expect(page.getByTestId("player-species").locator("option")).toHaveText(["Rabbit"]);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveText(["Falcon", "Fox"]);

  // One reload verifies both persisted preferences. Biome persistence is also
  // covered independently by each biome's browser test.
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("language")).toHaveValue("en");
  await expect(page.getByTestId("start-button")).toHaveText("FIGHT");
  await expect(page.getByTestId("biome")).toHaveValue("prairie");
  await expect(page.getByTestId("player-species").locator("option")).toHaveText(["Rabbit"]);
  await openMenuOptions(page);

  await page.getByTestId("biome").selectOption("forest");
  await expect(page.getByTestId("player-species").locator("option")).toHaveText(["Deer", "Hare"]);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveText(["Wolf", "Lynx"]);
  await page.getByTestId("biome").selectOption("prairie");

  await page.getByTestId("language").selectOption("es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByTestId("start-button")).toHaveText("LUCHAR");
  await expect(page.getByTestId("player-species").locator("option")).toHaveText(["Conejo"]);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveText(["Halcón", "Zorro"]);

  await page.getByTestId("language").selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByTestId("start-button")).toHaveText("قاتِل");
  await expect(page.getByTestId("player-species").locator("option")).toHaveText(["أرنب"]);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveText(["صقر", "الثعلب"]);
});

test("the HUD reports when the AI detects the player", async ({ page }) => {
  await openPilot(page);
  await startPilotMatch(page);

  const status = page.getByTestId("pilot-status");
  await expect(status).toHaveAttribute("data-detected", "true");
  await expect(status).toContainText("vous êtes repéré");
});

test("the HUD points toward a nearby predator and reports immediate danger", async ({ page }) => {
  await openPilot(page);

  // The forest scenario starts the predator 25 m from the prey, inside the
  // HUD's danger radius. The savanna's 45 m spawn is intentionally outside it.
  await page.getByTestId("biome").selectOption("forest");
  await page.getByTestId("player-role").selectOption("prey");
  await startPilotMatch(page);

  const indicator = page.getByTestId("instinct-indicator");
  const arrow = page.getByTestId("instinct-arrow");
  await expect(indicator).toHaveAttribute("data-active", "true");
  await expect(indicator).toHaveAttribute("data-alert", "true");
  await expect(indicator).toContainText("Instinct : danger");
  await expect(indicator).toContainText(", proche");
  await expect(arrow).toBeVisible();
  await expect(arrow).toHaveAttribute("data-confidence", "clear");
});

test("the HUD shows a directional scent cue after the player uses flair", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("player-role").selectOption("predator");
  await startPilotMatch(page);
  await page.keyboard.press("f");

  const indicator = page.getByTestId("instinct-indicator");
  await expect(indicator).toHaveAttribute("data-active", "true");
  await expect(indicator).toHaveAttribute("data-alert", "false");
  await expect(indicator).toContainText("Flair : odeur");
  await expect(page.getByTestId("instinct-arrow")).toBeVisible();
});

test("keyboard bindings can be changed, persisted and used in a match", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await openMenuOptions(page);
  await page.getByTestId("key-binding-forward").click();
  await page.keyboard.press("i");
  await expect(page.getByTestId("key-binding-forward")).toHaveText("I");
  await expect.poll(() => page.evaluate(() => {
    const stored = localStorage.getItem("instinct.client.input.bindings");
    return stored === null ? null : JSON.parse(stored).forward;
  })).toEqual({ code: "KeyI", label: "I" });

  await page.reload({ waitUntil: "domcontentloaded" });
  await openMenuOptions(page);
  await expect(page.getByTestId("key-binding-forward")).toHaveText("I");
  await closeMenuOptions(page);
  await startPilotMatch(page);

  const status = page.getByTestId("pilot-status");
  await expect.poll(
    async () => readRefugeDistance(await status.innerText()),
    { timeout: 3_000 },
  ).not.toBeNull();
  const initialDistance = readRefugeDistance(await status.innerText());
  if (initialDistance === null) throw new Error("The HUD did not display the refuge distance.");

  await page.keyboard.down("i");
  try {
    await expect.poll(
      async () => readRefugeDistance(await status.innerText()) ?? initialDistance,
      { timeout: 4_000 },
    ).toBeLessThan(initialDistance);
  } finally {
    await page.keyboard.up("i");
  }

  expect(browserErrors).toEqual([]);
});

test("preference reset restores the prototype defaults without changing unrelated options", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await openMenuOptions(page);
  await page.getByTestId("language").selectOption("es");
  await page.getByTestId("ambience").selectOption("night");
  await page.getByTestId("shadows").selectOption("off");
  await page.getByTestId("audio-volume").evaluate((element: HTMLInputElement) => {
    element.value = "42";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByTestId("camera-sensitivity").evaluate((element: HTMLInputElement) => {
    element.value = "1.5";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByTestId("difficulty").selectOption("hard");
  await page.getByTestId("exposure").evaluate((element: HTMLInputElement) => {
    element.value = "1.4";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByTestId("key-binding-forward").click();
  await page.keyboard.press("i");
  await expect(page.getByTestId("key-binding-forward")).toHaveText("I");

  await page.getByTestId("reset-preferences").click();

  await expect(page.getByTestId("audio-volume")).toHaveValue("100");
  await expect(page.getByTestId("camera-sensitivity")).toHaveValue("1");
  await expect(page.getByTestId("difficulty")).toHaveValue("normal");
  await expect(page.getByTestId("exposure")).toHaveValue("1.15");
  await expect(page.getByTestId("key-binding-forward")).toHaveText("Z");
  await expect(page.getByTestId("ambience")).toHaveValue("night");
  await expect(page.getByTestId("shadows")).toHaveValue("off");
  await expect(page.getByTestId("language")).toHaveValue("es");
  await expect(page.getByTestId("reset-preferences")).toHaveText("Restablecer preferencias");

  await expect.poll(() => page.evaluate(() => ({
    volume: localStorage.getItem("instinct.client.audio.volume"),
    sensitivity: localStorage.getItem("instinct.client.camera.sensitivity"),
    difficulty: localStorage.getItem("instinct.client.ai.difficulty"),
    exposure: localStorage.getItem("instinct.client.graphics.exposure"),
    binding: JSON.parse(localStorage.getItem("instinct.client.input.bindings") ?? "{}").forward,
    ambience: localStorage.getItem("instinct.client.graphics.ambience"),
    shadows: localStorage.getItem("instinct.client.graphics.shadows"),
    language: localStorage.getItem("instinct.client.language"),
  }))).toEqual({
    volume: "1",
    sensitivity: "1",
    difficulty: "normal",
    exposure: "1.15",
    binding: { code: "KeyW", label: "Z" },
    ambience: "night",
    shadows: "off",
    language: "es",
  });

  expect(browserErrors).toEqual([]);
});

test("render quality imports the prototype's saved quality mode", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("instinct", JSON.stringify({ q: "high" }));
  });
  await openPilot(page);

  await expect(page.getByTestId("render-quality-mode")).toHaveValue("high");
  await expect(page.getByTestId("render-quality")).toHaveAttribute("data-render-mode", "high");
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem("instinct.client.graphics.quality"),
  )).toBe("high");
});

test("render quality can be set manually and persists after reload", async ({ page }) => {
  await openPilot(page);
  await openMenuOptions(page);

  const quality = page.getByTestId("render-quality-mode");
  await quality.selectOption("low");
  await expect(quality).toHaveValue("low");
  await expect(page.getByTestId("render-quality")).toHaveAttribute("data-render-mode", "low");
  await expect(page.getByTestId("render-quality")).toHaveAttribute(
    "data-render-scale",
    await page.evaluate(() => String(0.75 / Math.min(window.devicePixelRatio || 1, 1.5))),
  );
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem("instinct.client.graphics.quality"),
  )).toBe("low");

  await page.reload({ waitUntil: "domcontentloaded" });
  await openMenuOptions(page);
  await expect(quality).toHaveValue("low");
  await expect(page.getByTestId("render-quality")).toHaveAttribute("data-render-mode", "low");

  await quality.selectOption("high");
  await expect(quality).toHaveValue("high");
  await expect(page.getByTestId("render-quality")).toHaveAttribute("data-render-mode", "high");
});

test("audio volume changes immediately and persists after reload", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  const volume = page.getByTestId("audio-volume");
  await volume.evaluate((element: HTMLInputElement) => {
    element.value = "42";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#audio-volume-value")).toHaveText("42 %");
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem("instinct.client.audio.volume"),
  )).toBe("0.42");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("audio-volume")).toHaveValue("42");
  await expect(page.locator("#audio-volume-value")).toHaveText("42 %");
  expect(browserErrors).toEqual([]);
});

test("audio volume retains the prototype's 150 percent upper range", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("audio-volume").evaluate((element: HTMLInputElement) => {
    element.value = "150";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#audio-volume-value")).toHaveText("150 %");
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem("instinct.client.audio.volume"),
  )).toBe("1.5");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("audio-volume")).toHaveValue("150");
  await expect(page.locator("#audio-volume-value")).toHaveText("150 %");
});

test("camera sensitivity and AI difficulty persist after reload", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await openMenuOptions(page);
  await page.getByTestId("camera-sensitivity").evaluate((element: HTMLInputElement) => {
    element.value = "1.5";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByTestId("difficulty").selectOption("hard");
  await expect(page.locator("#camera-sensitivity-value")).toHaveText("150 %");
  await expect.poll(() => page.evaluate(() => ({
    sensitivity: localStorage.getItem("instinct.client.camera.sensitivity"),
    difficulty: localStorage.getItem("instinct.client.ai.difficulty"),
  }))).toEqual({ sensitivity: "1.5", difficulty: "hard" });

  await page.reload({ waitUntil: "domcontentloaded" });
  await openMenuOptions(page);
  await expect(page.getByTestId("camera-sensitivity")).toHaveValue("1.5");
  await expect(page.getByTestId("difficulty")).toHaveValue("hard");
  await expect(page.locator("#camera-sensitivity-value")).toHaveText("150 %");
  expect(browserErrors).toEqual([]);
});

test("graphics settings persist and restore after reload", async ({ page }) => {
  await openPilot(page);
  await openMenuOptions(page);
  await page.getByTestId("ambience").selectOption("night");
  await page.getByTestId("exposure").evaluate((element: HTMLInputElement) => {
    element.value = "1.5";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByTestId("shadows").selectOption("off");
  await expect.poll(() => page.evaluate(() => ({
    ambience: localStorage.getItem("instinct.client.graphics.ambience"),
    exposure: localStorage.getItem("instinct.client.graphics.exposure"),
    shadows: localStorage.getItem("instinct.client.graphics.shadows"),
  }))).toEqual({ ambience: "night", exposure: "1.5", shadows: "off" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await openMenuOptions(page);
  await expect(page.getByTestId("ambience")).toHaveValue("night");
  await expect(page.getByTestId("exposure")).toHaveValue("1.5");
  await expect(page.locator("#exposure-value")).toHaveText("150 %");
  await expect(page.getByTestId("shadows")).toHaveValue("off");
});
test("legacy prototype preferences are imported into the pilot settings", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("instinct", JSON.stringify({
      vol: 0.6, sens: 1.75, diff: 1.12, amb: "dusk", expo: 1.4, shadow: 0,
      lang: "es", bind: { KeyW: "KeyI" }, lab: { KeyW: "I" },
    }));
  });

  await openPilot(page);
  await expect(page.getByTestId("audio-volume")).toHaveValue("60");
  await expect(page.getByTestId("camera-sensitivity")).toHaveValue("1.75");
  await expect(page.getByTestId("difficulty")).toHaveValue("hard");
  await expect(page.getByTestId("ambience")).toHaveValue("dusk");
  await expect(page.getByTestId("exposure")).toHaveValue("1.4");
  await expect(page.getByTestId("shadows")).toHaveValue("off");
  await expect(page.getByTestId("language")).toHaveValue("es");
  await expect(page.getByTestId("key-binding-forward")).toHaveText("I");
  await expect.poll(() => page.evaluate(() => ({
    ambience: localStorage.getItem("instinct.client.graphics.ambience"),
    exposure: localStorage.getItem("instinct.client.graphics.exposure"),
    shadows: localStorage.getItem("instinct.client.graphics.shadows"),
    volume: localStorage.getItem("instinct.client.audio.volume"),
    sensitivity: localStorage.getItem("instinct.client.camera.sensitivity"),
    difficulty: localStorage.getItem("instinct.client.ai.difficulty"),
  }))).toEqual({ ambience: "dusk", exposure: "1.4", shadows: "off", volume: "0.6", sensitivity: "1.75", difficulty: "hard" });
});

test("the prairie biome selects its species, builds its scene and persists", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await page.getByTestId("biome").selectOption("prairie");
  await expect(page.getByTestId("player-species")).toHaveValue("rabbit");
  await expect(page.getByTestId("ai-species")).toHaveValue("falcon");
  await expect(page.getByTestId("player-species").locator("option")).toHaveCount(1);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveCount(2);
  await expect(page.getByTestId("ambience")).toBeDisabled();
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "prairie");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("biome")).toHaveValue("prairie");
  await expect(page.getByTestId("player-species")).toHaveValue("rabbit");
  await expect(page.getByTestId("ai-species")).toHaveValue("falcon");

  await page.getByTestId("biome").selectOption("savanna");
  await expect(page.getByTestId("player-species").locator("option")).toHaveCount(2);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveCount(2);
  await expect(page.getByTestId("ambience")).toBeEnabled();

  await page.getByTestId("biome").selectOption("prairie");
  await startPilotMatch(page);
  await expect(page.getByTestId("player-species-label")).toHaveText("Lapin — proie");
  await expect(page.getByTestId("ai-species-label")).toHaveText("Faucon — prédateur");
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "prairie");

  expect(browserErrors).toEqual([]);
});

test("the forest biome selects valid species, builds its scene and persists", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await page.getByTestId("biome").selectOption("forest");
  await expect(page.getByTestId("player-species")).toHaveValue("deer");
  await expect(page.getByTestId("ai-species")).toHaveValue("wolf");
  await expect(page.getByTestId("player-species").locator("option")).toHaveCount(2);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveCount(2);
  await expect(page.getByTestId("ambience")).toBeDisabled();
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "forest");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("biome")).toHaveValue("forest");
  await expect(page.getByTestId("player-species")).toHaveValue("deer");
  await expect(page.getByTestId("ai-species")).toHaveValue("wolf");

  await page.getByTestId("player-species").selectOption("hare");
  await page.getByTestId("ai-species").selectOption("lynx");
  await startPilotMatch(page);
  await expect(page.getByTestId("player-species-label")).toHaveText("Lièvre — proie");
  await expect(page.getByTestId("ai-species-label")).toHaveText("Lynx — prédateur");
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "forest");

  expect(browserErrors).toEqual([]);
});

test("the desert biome selects valid species, builds its scene and persists", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await page.getByTestId("biome").selectOption("desert");
  await expect(page.getByTestId("player-species")).toHaveValue("jerboa");
  await expect(page.getByTestId("ai-species")).toHaveValue("fennec");
  await expect(page.getByTestId("player-species").locator("option")).toHaveCount(1);
  await expect(page.getByTestId("ai-species").locator("option")).toHaveCount(2);
  await expect(page.getByTestId("ambience")).toBeDisabled();
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "desert");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("biome")).toHaveValue("desert");
  await expect(page.getByTestId("player-species")).toHaveValue("jerboa");
  await expect(page.getByTestId("ai-species")).toHaveValue("fennec");

  await page.getByTestId("ai-species").selectOption("golden-eagle");
  await startPilotMatch(page);
  await expect(page.getByTestId("player-species-label")).toHaveText("Gerboise — proie");
  await expect(page.getByTestId("ai-species-label")).toHaveText("Aigle royal — prédateur");
  await expect(page.locator("canvas")).toHaveAttribute("data-biome", "desert");

  expect(browserErrors).toEqual([]);
});

test("all four biomes render their own ambient atmosphere and vegetation shaders", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);
  await openPilot(page);
  const canvas = page.locator("canvas");

  await expect(canvas).toHaveAttribute("data-biome", "savanna");
  await expect(canvas).toHaveAttribute("data-atmosphere-particles", "300");

  for (const [biome, count] of [
    ["prairie", "220"],
    ["forest", "140"],
    ["desert", "180"],
  ] as const) {
    await page.getByTestId("biome").selectOption(biome);
    await expect(canvas).toHaveAttribute("data-biome", biome);
    await expect(canvas).toHaveAttribute("data-atmosphere-particles", count);
  }

  expect(browserErrors).toEqual([]);
});

test("the player can choose the predator role and control the selected predator", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("player-role").selectOption("predator");
  await expect(page.getByTestId("player-species")).toHaveValue("lioness");
  await expect(page.getByTestId("ai-species")).toHaveValue("gazelle");

  await startPilotMatch(page);
  await expect(page.getByTestId("player-species-label")).toHaveText("Lionne — prédateur");
  await expect(page.getByTestId("ai-species-label")).toHaveText("Gazelle — proie");
});

test("the selected savanna species are used by the active match", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await page.getByTestId("player-species").selectOption("zebra");
  await page.getByTestId("ai-species").selectOption("cheetah");
  await startPilotMatch(page);

  await expect(page.getByTestId("player-species-label")).toHaveText("Zèbre — proie");
  await expect(page.getByTestId("ai-species-label")).toContainText("Guépard");
  expect(browserErrors).toEqual([]);
});

test("the pause button suspends the pilot UI and resume restores it", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  // Zebra's higher endurance gives this UI-focused test a wider pause window.
  await page.getByTestId("player-species").selectOption("zebra");
  await startPilotMatch(page);

  // Keep moving away from the predator while Playwright performs the real
  // button click; an idle prey can be captured before the click is actionable.
  await page.keyboard.down("ArrowUp");
  await page.keyboard.down("ShiftLeft");
  try {
    await page.getByTestId("pause-button").click({ timeout: 5_000 });
  } finally {
    await page.keyboard.up("ShiftLeft");
    await page.keyboard.up("ArrowUp");
  }
  await expect(page.getByTestId("pause-panel")).toBeVisible();

  await page.getByTestId("resume-button").click();
  await expect(page.getByTestId("pause-panel")).toBeHidden();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("Escape pauses and resumes the active pilot", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await startPilotMatch(page);

  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-panel")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByTestId("pause-panel")).toBeHidden();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("keyboard movement brings the gazelle closer to the refuge", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  await startPilotMatch(page);

  const status = page.getByTestId("pilot-status");
  await expect.poll(
    async () => readRefugeDistance(await status.innerText()),
    { timeout: 3_000 },
  ).not.toBeNull();

  const initialDistance = readRefugeDistance(await status.innerText());
  if (initialDistance === null) {
    throw new Error("The HUD did not display the refuge distance.");
  }

  await page.keyboard.down("w");
  await page.keyboard.down("Shift");
  try {
    await expect.poll(
      async () => {
        const distance = readRefugeDistance(await status.innerText());
        return distance ?? initialDistance;
      },
      { timeout: 4_000 },
    ).toBeLessThan(initialDistance);
  } finally {
    await page.keyboard.up("Shift");
    await page.keyboard.up("w");
  }

  expect(browserErrors).toEqual([]);
});

test("touch joystick moves the gazelle on a coarse-pointer device", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const browserErrors = collectBrowserErrors(page);

  try {
    await openPilot(page);
    await openMenuOptions(page);
    await page.getByTestId("difficulty").selectOption("easy");
    await closeMenuOptions(page);
    await startPilotMatch(page);
    await expect(page.getByTestId("touch-controls")).toBeVisible();
    await expect(page.getByTestId("touch-run")).toBeVisible();
    await expect(page.getByTestId("touch-action")).toBeVisible();
    await expect(page.getByTestId("touch-cry")).toBeVisible();
    await expect(page.getByTestId("touch-flair")).toBeVisible();
    await expect(page.getByTestId("touch-view")).toBeVisible();

    const joystick = page.getByTestId("touch-joystick");
    const bounds = await joystick.boundingBox();
    expect(bounds).not.toBeNull();
    if (bounds === null) throw new Error("Touch joystick has no layout bounds.");

    const status = page.getByTestId("pilot-status");
    await expect.poll(
      async () => readRefugeDistance(await status.innerText()),
      { timeout: 3_000 },
    ).not.toBeNull();

    const initialDistance = readRefugeDistance(await status.innerText());
    if (initialDistance === null) {
      throw new Error("The HUD did not display the refuge distance.");
    }

    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;
    await page.mouse.move(centerX, centerY);
    await page.mouse.down();
    try {
      await page.mouse.move(centerX, centerY - 42, { steps: 6 });

      await expect.poll(
        async () => {
          const distance = readRefugeDistance(await status.innerText());
          return distance ?? initialDistance;
        },
        { timeout: 4_000 },
      ).toBeLessThan(initialDistance);
    } finally {
      await page.mouse.up();
    }

    expect(browserErrors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("camera widens, bobs and shakes while sprinting, then settles when slowing down", async ({ page }) => {
  await openPilot(page);

  // Keep the AI from ending the test by selecting a player-controlled predator.
  // The prey AI cannot capture the player, so this test isolates camera behavior.
  await page.getByTestId("player-role").selectOption("predator");
  await page.getByTestId("player-species").selectOption("cheetah");
  await startPilotMatch(page);

  const canvas = page.locator("canvas");

  // The camera eases from its menu FOV to the normal gameplay FOV. Do not
  // require that transition to finish before beginning the sprint assertion:
  // WebGL frame pacing can vary substantially on slower CI/browser machines.
  // ArrowUp and ShiftLeft are physical codes handled by the input adapter.
  await page.keyboard.down("ArrowUp");
  await page.keyboard.down("ShiftLeft");
  try {
    await expect.poll(
      async () => Number(await canvas.getAttribute("data-camera-fov")),
      { timeout: 5_000 },
    ).toBeGreaterThan(75);
    await expect.poll(
      async () => Math.abs(Number(await canvas.getAttribute("data-camera-bob"))),
      { timeout: 5_000 },
    ).toBeGreaterThan(0.001);
    await expect.poll(
      async () => Math.abs(Number(await canvas.getAttribute("data-camera-shake"))),
      { timeout: 5_000 },
    ).toBeGreaterThan(0.005);
  } finally {
    await page.keyboard.up("ShiftLeft");
    await page.keyboard.up("ArrowUp");
  }

  // A zero bob sample can occur at a sine-wave crossing while the player is
  // still moving. Wait for the simulation's actual stopped state instead.
  await expect.poll(
    async () => Number(await canvas.getAttribute("data-player-speed")),
    { timeout: 5_000 },
  ).toBe(0);
  await expect.poll(
    async () => Number(await canvas.getAttribute("data-camera-fov")),
    { timeout: 5_000 },
  ).toBeLessThan(80);
  await expect.poll(
    async () => Number(await canvas.getAttribute("data-camera-bob")),
    { timeout: 5_000 },
  ).toBe(0);
  await expect.poll(
    async () => Number(await canvas.getAttribute("data-camera-shake-intensity")),
    { timeout: 5_000 },
  ).toBeLessThan(0.005);
});

test("camera starts at the historical pitch for ground and flying animals", async ({ page }) => {
  await openPilot(page);
  await page.getByTestId("biome").selectOption("prairie");
  await page.getByTestId("player-role").selectOption("prey");
  await page.getByTestId("player-species").selectOption("rabbit");
  await page.getByTestId("ai-species").selectOption("falcon");
  await startPilotMatch(page);

  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-pitch", "0.0000");
  await expect(canvas).toHaveAttribute("data-player-altitude", "0.00");
  await expect(canvas).toHaveAttribute("data-ai-altitude", "14.00");
  await expect(canvas).toHaveAttribute("data-player-angle", "0.0000");
  await expect(canvas).toHaveAttribute("data-ai-angle", "0.0000");

  // Switching sides carries the flying falcon into the player slot and the
  // ground rabbit into the AI slot, so both altitude assignments are covered
  // with one additional match rather than starting a third match.
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByTestId("player-role").selectOption("predator");
  await expect(page.getByTestId("player-species")).toHaveValue("falcon");
  await expect(page.getByTestId("ai-species")).toHaveValue("rabbit");
  await startPilotMatch(page);
  await expect(canvas).toHaveAttribute("data-camera-pitch", "-0.4500");
  await expect(canvas).toHaveAttribute("data-player-altitude", "14.00");
  await expect(canvas).toHaveAttribute("data-ai-altitude", "0.00");
  await expect(canvas).toHaveAttribute("data-player-angle", "0.0000");
  await expect(canvas).toHaveAttribute("data-ai-angle", "0.0000");
});

test("V toggles first-person and third-person camera views", async ({ page }) => {
  await openPilot(page);
  await startPilotMatch(page);

  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-view", "third-person");
  await expect(canvas).toHaveAttribute("data-player-model-visible", "true");

  await page.keyboard.press("v");
  await expect(canvas).toHaveAttribute("data-camera-view", "first-person");
  await expect(canvas).toHaveAttribute("data-player-model-visible", "false");

  await page.keyboard.press("v");
  await expect(canvas).toHaveAttribute("data-camera-view", "third-person");
  await expect(canvas).toHaveAttribute("data-player-model-visible", "true");
});

test("finishes a match, returns to the menu, and starts a fresh match", async ({ page }) => {
  test.setTimeout(45_000);
  const browserErrors = collectBrowserErrors(page);

  await openPilot(page);
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-preview-player-model-id", /.+/);
  await expect(canvas).toHaveAttribute("data-preview-ai-model-id", /.+/);
  const previewPlayerModelId = await canvas.getAttribute("data-preview-player-model-id");
  const previewAiModelId = await canvas.getAttribute("data-preview-ai-model-id");
  if (previewPlayerModelId === null || previewAiModelId === null) {
    throw new Error("The menu preview did not expose its animal model identities.");
  }

  await startPilotMatch(page);
  await expect(canvas).toHaveAttribute("data-match-player-model-id", previewPlayerModelId);
  await expect(canvas).toHaveAttribute("data-match-ai-model-id", previewAiModelId);

  const resultPanel = page.getByTestId("result-panel");
  const menu = page.getByTestId("pilot-menu");
  const status = page.getByTestId("pilot-status");

  // The HUD receives its first distance value on the first rendered frame.
  // Wait for that observable state instead of racing the initial render.
  await expect.poll(
    () => status.getAttribute("data-refuge-distance"),
    { timeout: 5_000 },
  ).not.toBeNull();
  const initialDistanceValue = await status.getAttribute("data-refuge-distance");
  const initialDistance = Number(initialDistanceValue);
  expect(Number.isFinite(initialDistance)).toBe(true);

  // Use the physical arrow key and explicit left Shift code so the test does
  // not depend on the host keyboard layout.
  await page.keyboard.down("ArrowUp");
  await page.keyboard.down("ShiftLeft");
  try {
    // Verify that the input actually moves the gazelle before waiting for a
    // victory. This makes input regressions fail close to their cause.
    await expect.poll(
      async () => Number(await status.getAttribute("data-refuge-distance")),
      { timeout: 5_000 },
    ).toBeLessThan(initialDistance);

    // Either the predator captures the gazelle or it reaches the refuge.
    await expect(menu).toBeVisible({ timeout: 25_000 });
  } finally {
    await page.keyboard.up("ShiftLeft");
    await page.keyboard.up("ArrowUp");
  }

  const resultTitle = await page.getByTestId("result-title").innerText();
  const resultDescription = await page.getByTestId("result-description").innerText();
  const resultStats = await page.getByTestId("result-stats").innerText();
  expect(resultStats).toMatch(/Durée : \d+ s/);
  expect(resultStats).toMatch(/Faim du prédateur : \d+ %/);
  expect(resultStats).toMatch(/Distance minimale : \d+\.\d m/);

  if (resultTitle === "Le prédateur a gagné") {
    expect(resultDescription).toBe("Lionne a capturé Gazelle.");
  } else {
    expect(resultTitle).toBe("La proie a gagné");
    expect([
      "Gazelle a rejoint le refuge.",
      "Gazelle a survécu jusqu'à la fin du temps.",
      "Lionne a abandonné, à bout de forces.",
    ]).toContain(resultDescription);
  }

  await expect(menu).toBeVisible();
  await expect(page.getByTestId("pilot-hud")).toBeHidden();
  await expect(resultPanel).toBeHidden();
  const lastResult = page.getByTestId("last-result");
  await expect(lastResult).toContainText(resultTitle);
  await expect(lastResult).toContainText(resultDescription);
  await expect(lastResult).toContainText(resultStats);
  await expect(canvas).toHaveAttribute("data-preview-player-model-id", previewPlayerModelId);
  await expect(canvas).toHaveAttribute("data-preview-ai-model-id", previewAiModelId);

  await startPilotMatch(page);
  await expect(canvas).toHaveAttribute("data-match-player-model-id", previewPlayerModelId);
  await expect(canvas).toHaveAttribute("data-match-ai-model-id", previewAiModelId);
  await expect(page.getByTestId("pilot-menu")).toBeHidden();
  await expect(page.getByTestId("pilot-hud")).toBeVisible();
  await expect(page.getByTestId("pause-button")).toBeVisible();

  expect(browserErrors).toEqual([]);
});
