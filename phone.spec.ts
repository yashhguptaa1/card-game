import { test, expect } from "@playwright/test";
test("phone match and restart", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".card").first();
  await expect(card).toBeEnabled();
  await expect(page.locator(".lane")).toHaveCount(6);
  await card.tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".card")).toHaveCount(10);
  await page.getByRole("button", { name: "Close" }).tap();
  await expect(page.locator(".aurora .tile")).toHaveCount(0);
  await card.tap();
  await page.getByRole("button", { name: /Play to/ }).tap();
  await expect(page.locator(".aurora .tile")).toHaveCount(1);
  for (let i = 0; i < 3; i++) {
    await page.locator("aside button:enabled,h2").first().waitFor();
    if (await page.locator("h2").count()) break;
    await page.getByText("Pass", { exact: true }).first().tap();
  }
  await expect(page.locator("h2")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByText("Restart").tap();
  await expect(page.locator(".card")).toHaveCount(10);
  await expect(page.locator("h2")).toHaveCount(0);
});
test("timeout", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await expect(page.locator(".card").first()).toBeEnabled();
  await expect(page.getByText("Your turn", { exact: true })).toBeVisible();
  await page.clock.fastForward(61000);
  await expect(page.locator(".aurora .player")).toContainText("Passed");
});

test("countdown stays outside turn announcements", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.locator("[aria-live] time")).toHaveCount(0);
});
