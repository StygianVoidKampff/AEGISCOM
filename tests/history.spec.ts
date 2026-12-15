import { test, expect, type Page } from "@playwright/test";
import { fresh } from "../src/base";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

for (const layout of ["id", "compound"]) {
  test(
    "portable file upgrades v1 " +
      layout +
      " saves ahead of older localStorage copies",
    async ({ page }) => {
      const { pathToFileURL } = await import("node:url");
      await page.addInitScript(
        ({ layout, save }) => {
          if (localStorage.getItem("seeded")) return;
          localStorage.setItem("seeded", "yes");
          localStorage.setItem(
            "aegiscom:campaign:" + save.id,
            JSON.stringify({ ...save, name: "Stale copy" }),
          );
          const open = indexedDB.open("aegiscom", 1);
          open.onupgradeneeded = () => {
            const store = open.result.createObjectStore("campaigns", {
              keyPath: layout === "id" ? "id" : ["id", "revision"],
            });
            if (layout === "compound")
              store.createIndex("byId", "id", { unique: true });
            store.add(save);
            open.result.createObjectStore("settings").put(save.id, "last");
          };
          open.onsuccess = () => open.result.close();
        },
        { layout, save: fresh("Current campaign") },
      );
      await page.goto(pathToFileURL("AEGISCOM.html").href);
      await expect(page.locator(".upper .plate").first()).toContainText(
        "Current campaign",
      );
      await page.locator(".room").nth(2).click();
      await button(page, "Build room").click();
      await expect(page.locator(".saved")).toContainText("Saved locally");
      await page.reload();
      await expect(page.locator(".room").nth(2)).toHaveAttribute(
        "data-level",
        "1",
      );
      await expect(page.getByRole("alert")).toHaveCount(0);
    },
  );
}

test("a stale tab cannot overwrite a newer campaign revision", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await expect(page.locator(".saved")).toContainText("Saved locally");
  const other = await context.newPage();
  await other.addInitScript(() =>
    Object.defineProperty(window, "BroadcastChannel", { value: undefined }),
  );
  await other.goto("./");
  await expect(other.locator(".saved")).toContainText("Saved locally");
  await page.locator(".room").nth(2).click();
  await button(page, "Build room").click();
  await expect(page.locator(".saved")).toContainText("Saved locally");
  await other.locator(".room").nth(1).click();
  await button(other, "Build room").click();
  await expect(other.getByRole("alert")).toContainText(
    "Save changed elsewhere",
  );
  await other.reload();
  await expect(other.locator(".room").nth(2)).toHaveAttribute(
    "data-level",
    "1",
  );
  await expect(other.locator(".room").nth(1)).toHaveAttribute(
    "data-level",
    "0",
  );
});

test("Base Log keeps more than 20 changes through migration, reload and campaign switching", async ({
  page,
}) => {
  const old = fresh("Legacy");
  old.log.unshift({ text: "Old entry", at: Date.now() });
  old.team.push({ name: "Kyle Moss", art: "kyle", role: "Assassin" });
  await page.addInitScript((save) => {
    localStorage.setItem("aegiscom:last", save.id);
    localStorage.setItem("aegiscom:campaign:" + save.id, JSON.stringify(save));
  }, old);
  await page.goto("./");
  const click = (name: string) => button(page, name).click();
  const portrait = page.locator(".lineup .portrait");
  for (let n = 0; n < 23; n++) await portrait.dblclick();
  await page.reload();
  await expect(portrait).toHaveClass(/squad/);
  await click("Base core, HQ level I");
  await click("Select campaign");
  await click("New campaign");
  await page.getByLabel("Campaign name").fill("Other");
  await click("Create campaign");
  await click("Base log");
  await expect(button(page, "Undo last change")).toBeDisabled();
  await click("Close");
  await click("Base core, HQ level I");
  await click("Select campaign");
  await click("Legacy");
  await click("Base log");
  await expect(page.getByText(/23 changes available/)).toBeVisible();
  for (let n = 0; n < 23; n++) await click("Undo last change");
  await expect(button(page, "Undo last change")).toBeDisabled();
  await expect(page.getByText(/Older entries are view-only/)).toBeVisible();
  await expect(page.locator(".entry").first()).toContainText("Old entry");
  await page.reload();
  await expect(portrait).not.toHaveClass(/squad/);
  await click("Base log");
  await expect(button(page, "Undo last change")).toBeDisabled();
});

test("a backdated debrief and its discoveries undo together in a backup copy", async ({
  page,
}) => {
  await page.goto("./");
  const click = (name: string) => button(page, name).click();
  await click("War Room");
  await page.getByLabel("Mission date").fill("2024-02-29");
  await page.locator(".draws summary").click();
  await page.getByLabel(/Armed Escort/).check();
  await click("Record success");
  await page.reload();
  await click("Mission history");
  const time = page.locator("dialog time");
  await expect(time).toHaveAttribute("datetime", "2024-02-29");
  await expect(time).not.toContainText(":");
  await click("Close");
  await click("Enter fullscreen");
  await click("Base core, HQ level I");
  const download = page.waitForEvent("download");
  await click("Export save");
  const path = await (await download).path();
  await expect(page.locator(".tracker")).toHaveClass(/fullscreen/);
  await click("Close");
  await click("Exit fullscreen");
  await click("Base core, HQ level I");
  await click("Select campaign");
  page.once("dialog", (d) => d.accept());
  await page.locator("#file").setInputFiles(path);
  await expect(page.locator(".upper .plate").first()).toContainText("(copy)");
  await click("Base log");
  await click("Undo last change");
  await click("Close");
  await click("War Room");
  await expect(page.locator("dialog select")).toHaveValue(/Counter-Strike/);
  await expect(
    page.locator("dialog option").filter({ hasText: "Armed Escort" }),
  ).toHaveCount(0);
  await click("Close");
  await click("Mission history");
  await expect(page.locator(".entry")).toHaveCount(0);
});
