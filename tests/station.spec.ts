import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";

test("pixel station shares room controls and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const toggle = page.getByRole("button", { name: "Pixel station" });
  await toggle.click();
  const canvas = page.locator(".station canvas");
  await expect(canvas).toBeVisible();
  const pixels = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const before = await pixels();
  const armory = page.getByRole("button", { name: /Armory/ });
  await armory.click();
  await page.getByRole("button", { name: "Build room" }).click();
  await expect(armory).toHaveAttribute("data-level", "1");
  const built = await pixels();
  expect(built !== before).toBe(true);
  await page.getByRole("button", { name: "Enter fullscreen" }).click();
  await page.getByRole("button", { name: "Hide room labels" }).click();
  expect((await pixels()) === built).toBe(true);
  await toggle.click();
  await expect(canvas).toHaveCount(0);
  await expect(armory).toHaveAttribute("data-level", "1");
  await toggle.click();
  await armory.click();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(armory).toHaveAttribute("data-level", "0");
  expect((await pixels()) === before).toBe(true);
});

test("standalone station runs offline with animated crew", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL("AEGISCOM.html").href + "?view=station");
  const canvas = page.locator(".station canvas");
  const sample = () =>
    canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const first = await sample();
  await expect.poll(async () => (await sample()) !== first).toBe(true);
  await page.getByRole("button", { name: "Pixel station" }).click();
  await expect(canvas).toHaveCount(0);
});
