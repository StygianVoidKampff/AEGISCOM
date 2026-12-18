import { test, expect } from "@playwright/test";
import { enemyDisplay } from "../src/enemies";
import { story, special } from "../src/missions";

test("every campaign mission and Special Op has an enemy display", () => {
  const missions = [...story, ...special];
  expect(missions).toHaveLength(46);
  for (const title of missions)
    expect(enemyDisplay(title).length, title).toBeGreaterThan(0);
  expect(new Set(missions.flatMap(enemyDisplay)).size).toBe(17);
  expect(enemyDisplay(special[23])).toEqual(["Hunter Killer"]);
  expect(enemyDisplay(story[2])).toEqual([
    "Vormacht Grunts",
    "Vormacht Heavy",
    "Vormacht Fireteam",
    "Dominator",
  ]);
  expect(enemyDisplay("")).toEqual([]);
  expect(enemyDisplay("Special Op Whiteout")).toEqual([]);
});

test("War Room previews the display and switches the surface on selection", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Enhance!!");
  const surface = page.locator(".surface");
  const pixels = () =>
    surface.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await expect(surface).toBeVisible();
  const before = await pixels();
  await click("War Room");
  await page.getByText("Enemy Display", { exact: true }).click();
  await expect(
    page.locator("dialog details").filter({ hasText: "Enemy Display" }),
  ).toContainText("Spotter Drones");
  await page.locator("dialog select").selectOption(story[2]);
  await expect(
    page.getByText(enemyDisplay(story[2]).join(" / "), { exact: true }),
  ).toBeVisible();
  expect((await pixels()) === before).toBe(true);
  await click("Select mission");
  await expect.poll(async () => (await pixels()) !== before).toBe(true);
});
