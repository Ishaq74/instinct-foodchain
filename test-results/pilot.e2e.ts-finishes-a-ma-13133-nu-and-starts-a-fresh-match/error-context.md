# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pilot.e2e.ts >> finishes a match, returns to the menu, and starts a fresh match
- Location: tests\browser\pilot.e2e.ts:243:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false

Call Log:
- Test timeout of 30000ms exceeded
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic:
    - strong: Gazelle — proie
    - generic: Endurance
    - generic: Faim du prédateur (Lionne — prédateur)
    - generic: "84 s · refuge : 12 m"
  - button "Pause" [ref=e3] [cursor=pointer]
  - generic: Échappez au prédateur et rejoignez le refuge lumineux.
  - generic: ZQSD / flèches · Maj sprint · Espace esquive · E cri · F flair · V caméra · clic dans la scène puis souris pour regarder
```

# Test source

```ts
  164 |       isPrimary: true,
  165 |       clientX: centerX,
  166 |       clientY: centerY,
  167 |     });
  168 | 
  169 |     try {
  170 |       await page.evaluate(
  171 |         ({ pointerId: activePointerId, clientX, clientY }) => {
  172 |           window.dispatchEvent(new PointerEvent("pointermove", {
  173 |             bubbles: true,
  174 |             pointerId: activePointerId,
  175 |             pointerType: "touch",
  176 |             isPrimary: true,
  177 |             clientX,
  178 |             clientY,
  179 |           }));
  180 |         },
  181 |         { pointerId, clientX: centerX, clientY: centerY - 42 },
  182 |       );
  183 | 
  184 |       await expect.poll(
  185 |         async () => {
  186 |           const distance = readRefugeDistance(await status.innerText());
  187 |           return distance ?? initialDistance;
  188 |         },
  189 |         { timeout: 4_000 },
  190 |       ).toBeLessThan(initialDistance);
  191 |     } finally {
  192 |       await page.evaluate((activePointerId) => {
  193 |         window.dispatchEvent(new PointerEvent("pointerup", {
  194 |           bubbles: true,
  195 |           pointerId: activePointerId,
  196 |           pointerType: "touch",
  197 |           isPrimary: true,
  198 |         }));
  199 |       }, pointerId);
  200 |     }
  201 | 
  202 |     await page.getByTestId("touch-action").dispatchEvent("pointerdown", {
  203 |       pointerId: 72,
  204 |       pointerType: "touch",
  205 |       isPrimary: true,
  206 |     });
  207 |     await expect.poll(
  208 |       async () => page.getByTestId("stamina-meter").evaluate((element) =>
  209 |         Number.parseFloat((element as HTMLElement).style.width),
  210 |       ),
  211 |     ).toBeLessThan(90);
  212 |     const staminaAfterDodge = Number.parseFloat(
  213 |       await page.getByTestId("stamina-meter").evaluate((element) =>
  214 |         (element as HTMLElement).style.width,
  215 |       ),
  216 |     );
  217 |     expect(staminaAfterDodge).toBeGreaterThan(84);
  218 | 
  219 |     await page.getByTestId("touch-cry").dispatchEvent("pointerdown", {
  220 |       pointerId: 73,
  221 |       pointerType: "touch",
  222 |       isPrimary: true,
  223 |     });
  224 |     await expect(page.getByTestId("pilot-message")).toHaveText(
  225 |       "Votre cri révèle votre position au prédateur.",
  226 |     );
  227 | 
  228 |     await page.getByTestId("touch-flair").dispatchEvent("pointerdown", {
  229 |       pointerId: 74,
  230 |       pointerType: "touch",
  231 |       isPrimary: true,
  232 |     });
  233 |     await expect(page.getByTestId("pilot-message")).toHaveText(
  234 |       "Votre flair est activé.",
  235 |     );
  236 | 
  237 |     expect(browserErrors).toEqual([]);
  238 |   } finally {
  239 |     await context.close();
  240 |   }
  241 | });
  242 | 
  243 | test("finishes a match, returns to the menu, and starts a fresh match", async ({ page }) => {
  244 |   const browserErrors = collectBrowserErrors(page);
  245 | 
  246 |   await page.goto("/pilot.html");
  247 |   await page.getByTestId("start-button").click();
  248 | 
  249 |   // Keep the gazelle moving through the real fixed-step simulation.
  250 |   // Depending on the live predator AI, either side can reach its win condition.
  251 |   await page.keyboard.down("w");
  252 |   await page.keyboard.down("Shift");
  253 |   const resultPanel = page.getByTestId("result-panel");
  254 |   const status = page.getByTestId("pilot-status");
  255 |   try {
  256 |     // Wait for either a predator capture or the exact refuge victory condition.
  257 |     await expect.poll(
  258 |       async () => {
  259 |         if (await resultPanel.isVisible()) return true;
  260 |         const distance = await status.getAttribute("data-refuge-distance");
  261 |         return distance !== null && Number(distance) < 3;
  262 |       },
  263 |       { timeout: 30_000 },
> 264 |     ).toBe(true);
      |       ^ Error: expect(received).toBe(expected) // Object.is equality
  265 |     await expect(resultPanel).toBeVisible();
  266 |   } finally {
  267 |     await page.keyboard.up("Shift");
  268 |     await page.keyboard.up("w");
  269 |   }
  270 | 
  271 |   const resultTitle = await page.getByTestId("result-title").innerText();
  272 |   const resultDescription = await page.getByTestId("result-description").innerText();
  273 | 
  274 |   if (resultTitle === "Le prédateur a gagné") {
  275 |     expect(resultDescription).toBe("Lionne a capturé Gazelle.");
  276 |   } else {
  277 |     expect(resultTitle).toBe("La proie a gagné");
  278 |     expect([
  279 |       "Gazelle a rejoint le refuge.",
  280 |       "Gazelle a survécu jusqu'à la fin du temps.",
  281 |       "Lionne a abandonné, à bout de forces.",
  282 |     ]).toContain(resultDescription);
  283 |   }
  284 | 
  285 |   await page.getByTestId("menu-button").click();
  286 |   await expect(page.getByTestId("pilot-menu")).toBeVisible();
  287 |   await expect(page.getByTestId("pilot-hud")).toBeHidden();
  288 |   await expect(page.getByTestId("result-panel")).toBeHidden();
  289 | 
  290 |   await page.getByTestId("start-button").click();
  291 |   await expect(page.getByTestId("pilot-menu")).toBeHidden();
  292 |   await expect(page.getByTestId("pilot-hud")).toBeVisible();
  293 |   await expect(page.getByTestId("pause-button")).toBeVisible();
  294 | 
  295 |   expect(browserErrors).toEqual([]);
  296 | });
  297 | 
```