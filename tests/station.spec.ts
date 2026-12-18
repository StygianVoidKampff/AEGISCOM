import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { fresh, operativePack, operatives } from "../src/base";
import { patrol, stationCrew } from "../src/starnet/patrol";

test("each enabled Operative has one continuous route and rides the lift", () => {
  const campaign = fresh();
  expect(stationCrew(campaign)).toHaveLength(6);
  campaign.packs.push("Operative Pack");
  campaign.team = [operatives[0], { ...operativePack[4], squad: true }];
  const crew = stationCrew(campaign);
  expect(crew).toHaveLength(12);
  expect(
    crew.filter((person) => person.selected).map((person) => person.name),
  ).toEqual(["Kyle Moss", "Victoria"]);
  expect(
    crew.filter((person) => person.squad).map((person) => person.name),
  ).toEqual(["Victoria"]);
  const route = patrol(crew, [1, 1, 1, 0, 0, 0, 0, 2]);
  const riders = new Set<string>();
  const names = crew.map((p) => p.name).sort();
  for (let stop = 0; stop < crew.length * 2; stop++) {
    const { walkers } = route.at(stop * 9 + 8);
    expect(walkers.map((p) => p.member.name).sort()).toEqual(names);
    riders.add(walkers.find((p) => !p.walking)!.member.name);
    const t = (stop + 1) * 9;
    const before = route.at(t - 0.001).walkers;
    for (const pose of route.at(t).walkers) {
      const prior = before.find((p) => p.member.name === pose.member.name)!;
      expect(Math.hypot(prior.x - pose.x, prior.y - pose.y)).toBeLessThan(1);
    }
  }
  expect([...riders].sort()).toEqual(names);
  campaign.packs = [];
  campaign.team.push({ name: "Echo", art: "", role: "Other" });
  expect(stationCrew(campaign)).toHaveLength(8);
});

test("Enhance!! reflects roster changes and credits StarNet in both layouts", async ({
  page,
}) => {
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const credit = page.getByRole("link", { name: "Powered by StarNet" });
  await expect(credit).toHaveCount(0);
  await button("Enhance!!").click();
  await expect(credit).toHaveAttribute(
    "href",
    "https://github.com/androoAGI/starnet",
  );
  const canvas = page.locator(".station canvas");
  await expect(canvas).toHaveAccessibleName(/Kyle Moss/);
  await expect(canvas).not.toHaveAccessibleName(/Victoria/);
  await button("Base core, HQ level I").click();
  await button("Configure base").click();
  await page.getByLabel(/Operative Pack/).check();
  await button("Save settings").click();
  await expect(canvas).toHaveAccessibleName(/Victoria/);
  await button("Campaign room").click();
  await page.locator(".person .portrait").first().click();
  await button("Save team").click();
  await expect(canvas).toHaveAccessibleName(/Kyle Moss \(Player Character\)/);
  await page.locator(".lineup .portrait").first().dblclick();
  await expect(canvas).toHaveAccessibleName(/Kyle Moss \(Squad Member\)/);
  await button("Enter fullscreen").click();
  await expect(credit).toBeInViewport();
  await button("Enhance!!").click();
  await expect(credit).toHaveCount(0);
});

test("pixel station shares room controls and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const toggle = page.getByRole("button", { name: "Enhance!!" });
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
  await page.getByRole("button", { name: "Enhance!!" }).click();
  await expect(canvas).toHaveCount(0);
});
