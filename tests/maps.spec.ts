import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { missionMap } from "../src/maps";
import { story, special } from "../src/missions";

test("all 46 maps decode offline and have sorted tile lists", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL("AEGISCOM.html").href);
  const pages = new Set<number>();
  for (const title of [...story, ...special]) {
    const map = missionMap(title)!;
    const ids = [...map.counts.keys()];
    expect(ids.length).toBeGreaterThan(0);
    expect(ids).toEqual(
      [...ids].sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
    );
    pages.add(map.page);
  }
  expect(pages.size).toBe(46);
  await page.evaluate(
    async (numbers) => {
      for (const number of numbers) {
        const image = new Image();
        image.src = document.getElementById(
          "page-" + number + ".webp",
        )!.textContent!;
        await image.decode();
        if (image.width < 600) throw Error("Invalid map on page " + number);
      }
    },
    [...pages],
  );
});

test("War Room previews, zooms and changes maps on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("War Room").locator(".peaceSign")).toBeVisible();
  await button("War Room").click();
  await page.getByText(/Mission map .*13 tiles/).click();
  const preview = button("Enlarge mission map");
  await expect(preview.locator("img")).toHaveAttribute(
    "src",
    "./maps/page-19.webp",
  );
  await page.locator("dialog select").selectOption(story[1]);
  await expect(page.getByLabel("Map tiles").locator("li").last()).toHaveText(
    "SP \u00d7 2",
  );
  await preview.click();
  const map = button("Zoom in");
  await map.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  await expect(map).toBeInViewport({ ratio: 0.99 });
  await map.click();
  await button("Fit map").click();
  await button("Close map").click();
  await page.locator("dialog select").selectOption("");
  await expect(preview).toHaveCount(0);
});

test("wide War Room places the open map beside the debrief", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  await page.getByRole("button", { name: "War Room" }).click();
  const dialog = page.getByRole("dialog", { name: "War Room" });
  const map = page.getByRole("button", { name: "Enlarge mission map" });
  const menu = dialog.locator("select");
  await expect(map).toBeVisible();
  await map.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  for (const width of [1440, 1024, 900]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = (await menu.boundingBox())!;
    expect((await map.boundingBox())!.x).toBeGreaterThan(
      bounds.x + bounds.width,
    );
    expect((await dialog.boundingBox())!.width).toBeGreaterThan(width * 0.9);
    expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 768, height: 1024 });
  expect((await map.boundingBox())!.y).toBeGreaterThan(
    (await menu.boundingBox())!.y,
  );
  await expect(
    page.getByRole("button", { name: "Record success" }),
  ).toBeVisible();
});
