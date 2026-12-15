import { test, expect, type Page } from "@playwright/test";
import { fresh } from "../src/base";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function manage(page: Page) {
  await button(page, "Base core, HQ level I").click();
  await button(page, "Select campaign").click();
}

test("first launch points to inline setup and returning campaigns skip the tip", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const tip = button(page, "Configure your base");
  await tip.click();
  const core = page.getByRole("dialog", { name: "Base core" });
  await expect(core).toBeVisible();
  await expect(tip).toHaveCount(0);
  await expect(button(page, "Configure base")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(page.getByLabel("Campaign name")).toHaveCount(0);
  await expect(button(page, "Delete campaign")).toHaveCount(0);
  await page.getByLabel(/World Killer/).check();
  await button(page, "Save settings").click();
  await expect(core).toBeHidden();
  await page.reload();
  await manage(page);
  await expect(tip).toHaveCount(0);
  await expect(core).toBeVisible();
  await expect(button(page, "Campaign 01")).toBeVisible();
  await button(page, "Configure base").click();
  await expect(core).toBeVisible();
  await expect(button(page, "Select campaign")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.getByLabel(/World Killer/)).toBeChecked();
  await expect(button(page, "Level IV")).toBeVisible();
});

test("the setup tip can be dismissed without opening a dialog", async ({
  page,
}) => {
  await page.goto("./");
  await button(page, "Dismiss setup tip").click();
  await expect(page.locator("dialog")).toBeHidden();
  await expect(page.locator(".setupHint")).toHaveCount(0);
  await page.reload();
  await expect(button(page, "Base core, HQ level I")).toBeVisible();
  await expect(page.locator(".setupHint")).toHaveCount(0);
});

test("import preserves a free name and rename persists without replacing an existing campaign", async ({
  page,
}) => {
  await page.goto("./");
  const click = (name: string) => button(page, name).click();
  const file = {
    name: "divas.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fresh("Doomsday Divas"))),
  };
  const label = page.locator(".upper .plate").first();
  for (const name of [
    "Doomsday Divas",
    "Doomsday Divas (copy)",
    "Doomsday Divas (copy 2)",
  ]) {
    await manage(page);
    page.once("dialog", (d) => d.accept());
    await page.locator("#file").setInputFiles(file);
    await expect(label).toHaveText(name);
  }
  await manage(page);
  await click("Rename campaign");
  await page.getByLabel("Campaign name").fill("Divas Reunited");
  await click("Save name");
  await page.reload();
  await expect(label).toHaveText("Divas Reunited");
  await manage(page);
  await expect(button(page, "Doomsday Divas")).toBeVisible();
  await expect(button(page, "Doomsday Divas (copy)")).toBeVisible();
});

test("deletion requires both confirmations, respects cancellation and survives reload", async ({
  page,
}) => {
  const original = fresh("Doomsday Divas");
  await page.addInitScript((save) => {
    localStorage.setItem("aegiscom:campaign:" + save.id, JSON.stringify(save));
    localStorage.setItem("aegiscom:last", save.id);
  }, original);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const click = (name: string) => button(page, name).click();
  await click("Base core, HQ level I");
  await click("Select campaign");
  await click("Delete campaign");
  await expect(button(page, "Export backup")).toBeVisible();
  await click("Cancel");
  await expect(button(page, original.name)).toBeVisible();
  await click("Delete campaign");
  await click("Continue to confirmation");
  await page.getByLabel("Confirm campaign name").fill("Wrong");
  await expect(button(page, "Delete permanently")).toBeDisabled();
  await click("Cancel");
  await expect(button(page, original.name)).toBeVisible();
  await click("Delete campaign");
  await click("Continue to confirmation");
  await page.getByLabel("Confirm campaign name").fill(original.name);
  await click("Delete permanently");
  await expect(page.locator("dialog")).toBeHidden();
  await expect(page.locator(".upper .plate").first()).toHaveText("Campaign 01");
  await page.reload();
  await manage(page);
  await expect(button(page, original.name)).toHaveCount(0);
  await expect(button(page, "Campaign 01")).toBeVisible();
});

test("base identity is shared across campaigns and excluded from backups", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const click = (name: string) => button(page, name).click();
  const core = "Base core, HQ level I";
  const full = "Joint Xethan Elimination Command";
  await click("Configure your base");
  await page.getByLabel("Base name").fill(full);
  await page.getByLabel("Designation").fill("JXEC");
  await click("Save settings");
  await expect(page.locator(".designation")).toHaveText("JXEC");
  await manage(page);
  await click("New campaign");
  await page.getByLabel("Campaign name").fill("Vigil");
  await click("Create campaign");
  await expect(page.locator(".upper .plate").first()).toHaveText("Vigil");
  await page.reload();
  await expect(page.locator(".designation")).toHaveText("JXEC");
  await click(core);
  await expect(page.locator(".baseTitle")).toContainText(full);
  const download = page.waitForEvent("download");
  await click("Export save");
  const stream = await (await download).createReadStream();
  let json = "";
  for await (const chunk of stream) json += chunk;
  expect(JSON.parse(json).name).toBe("Vigil");
  expect(json).not.toContain("JXEC");
  expect(json).not.toContain(full);
  await click("Select campaign");
  await click("Campaign 01");
  await click(core);
  await click("Configure base");
  await expect(page.getByLabel("Base name")).toHaveValue(full);
  await page.getByLabel("Base name").clear();
  await page.getByLabel("Designation").clear();
  await click("Save settings");
  await expect(page.locator(".designation")).toHaveCount(0);
});
