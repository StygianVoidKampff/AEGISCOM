import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});
test("base, damage, undo and expansion changes", async ({ page }) => {
  const click = (name: RegExp) =>
    page.getByRole("button", { name }).first().click();
  await click(/Armory/);
  await click(/Build room/);
  await click(/Base core/);
  await click(/^Level II$/);
  await click(/Armory/);
  await click(/Upgrade/);
  await click(/Armory/);
  await click(/Damage/);
  const armory = page.locator("button.room").filter({ hasText: "Armory" });
  await page.getByRole("button", { name: "Hide room labels" }).click();
  await expect(page.locator(".conduit")).toHaveCount(6);
  await expect(armory.locator(".tube")).toHaveCount(3);
  await expect(armory.locator(".powered")).toHaveCount(2);
  await expect(armory.locator(".destroyed")).toHaveCount(1);
  await expect(armory.locator(".wreckage")).toHaveCSS("opacity", "0");
  await expect(armory).toHaveAttribute("data-level", "2");
  await expect(armory.getByText(/8 gear retained/)).toBeVisible();
  await click(/Armory/);
  await click(/Damage/);
  await expect(armory.locator(".powered")).toHaveCount(1);
  await expect(armory.locator(".destroyed")).toHaveCount(2);
  await expect(armory.getByText(/4 gear retained/)).toBeVisible();
  await page.reload();
  await expect(armory.locator(".wreckage")).toHaveCSS("opacity", "1");
  await expect(armory).toHaveAttribute("data-level", "1");
  await click(/Armory/);
  await page.locator(".path summary").click();
  await click(/^Repair II$/);
  await page.getByRole("button", { name: "Hide room labels" }).click();
  await expect(armory.locator(".powered")).toHaveCount(2);
  await expect(armory.locator(".destroyed")).toHaveCount(1);
  await expect(armory.locator(".wreckage")).toHaveCSS("opacity", "0");
  await expect(armory).toHaveAttribute("data-level", "2");
  await expect(armory.getByText(/8 gear retained/)).toBeVisible();
  await click(/Base log/);
  await click(/Undo/);
  await click(/^Close$/);
  await expect(armory.getByText(/4 gear retained/)).toBeVisible();
  await click(/Psi-Lab/);
  await click(/Unlock/);
  await click(/Base core/);
  await click(/Configure base/);
  await page.getByLabel(/World Killer/).check();
  await page.getByLabel(/Other expansion/).fill("Custom");
  await click(/Save settings/);
  await expect(armory.locator(".tube")).toHaveCount(4);
  await click(/Psi-Lab/);
  await expect(page.getByRole("button", { name: "Damage" })).toHaveAttribute(
    "title",
    "Damage level IV",
  );
  await page.keyboard.press("Escape");
  await click(/Base core/);
  await click(/Configure base/);
  await page.getByLabel(/World Killer/).uncheck();
  page.once("dialog", (d) => d.accept());
  await click(/Save settings/);
  await expect(page.locator("footer")).not.toContainText("Core game");
  await click(/Base core/);
  await expect(page.locator("dialog")).toContainText("Core game + Custom");
  await page.keyboard.press("Escape");
  await expect(armory.locator(".tube")).toHaveCount(3);
  await page.getByRole("button", { name: "Show room labels" }).click();
  await expect(page.locator(".conduit")).toHaveCount(0);
});
test("campaigns, notes and backups", async ({ page }) => {
  const click = (name: RegExp) =>
    page.getByRole("button", { name }).first().click();
  await click(/Base core/);
  await click(/Select campaign/);
  await click(/New campaign/);
  await page.getByLabel("Campaign name").fill("Bravo");
  await click(/Create campaign/);
  await click(/Base core/);
  await click(/Campaign notes/);
  await page
    .getByRole("textbox", { name: "Campaign notes" })
    .fill("Check the deck");
  await click(/Save changes/);
  await page.reload();
  await click(/Base core/);
  await click(/Campaign notes/);
  await expect(page.locator("textarea")).toHaveValue("Check the deck");
  await click(/^Close$/);
  await expect(page.locator("footer")).not.toContainText("Export save");
  await click(/Base core/);
  const dl = page.waitForEvent("download");
  await click(/Export save/);
  const path = await (await dl).path();
  await click(/Select campaign/);

  await click(/Campaign 01/);
  await click(/Base core/);
  await click(/Campaign notes/);
  await expect(page.locator("textarea")).toHaveValue("");
  await click(/^Close$/);
  await click(/Base core/);
  await click(/Select campaign/);
  await page.locator("#file").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByRole("alert")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.locator("#file").setInputFiles(path);
  await expect(page.locator(".upper .plate").first()).toContainText(
    "Bravo (copy)",
  );
  await click(/Base core/);
  await click(/Campaign notes/);
  await expect(page.locator("textarea")).toHaveValue("Check the deck");
});
test("screen sizes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("header button")).toHaveCount(3);
  await expect(page.locator("footer")).not.toContainText("Campaign notes");
  for (const width of [1366, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".room")).toHaveCount(6);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({ path: ".check/" + width + ".png", fullPage: true });
  }
});

test("fullscreen fills the viewport through phone and tablet rotation", async ({
  page,
}) => {
  // Exercise the in-tab fallback on devices without native fullscreen.
  await page.evaluate(() => {
    Object.defineProperty(document.documentElement, "requestFullscreen", {
      value: undefined,
    });
  });
  await page.getByRole("button", { name: "Enter fullscreen" }).click();
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [568, 320],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".station")).toBeVisible();
    expect(await page.locator(".station").boundingBox()).toEqual({
      x: 0,
      y: 0,
      width,
      height,
    });
    const rooms = await page.locator(".rooms").boundingBox();
    expect(rooms!.y + rooms!.height).toBeCloseTo(height, 0);
    expect(rooms!.width).toBe(width);
    await expect(page.locator(".core")).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator(".caption").last()).toBeInViewport({
      ratio: 0.99,
    });
    for (const selector of [
      ".cabinet",
      ".core",
      ".upper",
      ".room",
      ".visibility",
      ".screenControls button:last-child",
    ]) {
      await page.locator(selector).first().click({ trial: true });
    }
  }
  await page.getByRole("button", { name: "Exit fullscreen" }).click();
  await expect(page.locator("header")).toBeVisible();
});
test("portable file works offline with embedded room artwork", async ({
  page,
  context,
}) => {
  const { pathToFileURL } = await import("node:url");
  await context.setOffline(true);
  await page.goto(pathToFileURL("AEGISCOM.html").href);
  for (const layer of [".rooms", ".equipment", ".wreckage"]) {
    const loaded = await page
      .locator(layer)
      .first()
      .evaluate(async (element) => {
        const img = new Image();
        img.src = getComputedStyle(element).backgroundImage.slice(5, -2);
        await img.decode();
        return img.naturalWidth;
      });
    expect(loaded).toBeGreaterThan(1000);
  }
  await page.getByRole("button", { name: /Armory/ }).click();
  await page.getByRole("button", { name: "Build room", exact: true }).click();
  await page.reload();
  await expect(
    page.locator(".room").filter({ hasText: "Armory" }),
  ).toContainText("4 gear retained");
});

test("one cutaway keeps every room selectable on mobile with labels off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const map = page.locator(".rooms");
  const bounds = await map.boundingBox();
  expect(bounds).toBeTruthy();
  await page.getByRole("button", { name: "Hide room labels" }).click();
  await expect(map.locator(".caption").first()).toHaveCSS("opacity", "0");
  const names = [
    "Tactical Command",
    "Med-Bay",
    "Armory",
    "Training Room",
    "Psi-Lab",
    "Weapons Lab",
  ];
  for (const [i, name] of names.entries()) {
    await map.click({
      position: {
        x: bounds!.width * (i % 2 ? 0.78 : 0.22),
        y: bounds!.height * [0.22, 0.5, 0.78][Math.floor(i / 2)],
      },
    });
    await expect(page.getByRole("group", { name })).toBeVisible();
    await expect(page.locator("dialog")).toBeHidden();
    await page.keyboard.press("Escape");
  }
  await page.getByRole("button", { name: "Show room labels" }).click();
  await expect(map.locator(".caption").last()).toHaveCSS("opacity", "1");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /Base core/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Campaign room" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Mission history" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("group", { name: "Tactical Command" }),
  ).toBeVisible();
});

test("Med-Bay and Armory benefits stay fixed when the team changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const rooms = page.locator(".room");
  const med = rooms.nth(1),
    armory = rooms.nth(2);
  await click("Campaign room");
  await page.locator(".person").first().click();
  await page.locator(".person").nth(1).dblclick();
  await click("Save team");
  for (const room of [med, armory]) {
    await room.click();
    await expect(page.locator(".choices")).toHaveText("");
    await click("Build room");
  }
  const checkBenefits = async () => {
    await expect(med.locator(".benefit")).toHaveText("5+ · 1 wound or 1 Armor");
    await expect(armory.locator(".benefit")).toHaveText(
      "4 gear retained · 1 per member",
    );
  };
  await checkBenefits();
  await armory.click();
  const path = page.locator(".path summary");
  await path.click();
  await expect(page.locator(".stage")).toHaveCount(3);
  await expect(page.locator(".stage").last()).toContainText(
    "12 gear retained · 3 per member",
  );
  await path.click();
  await expect(page.locator(".stages")).toBeHidden();
  await click("Close room controls");
  await click("Campaign room");
  await page.locator(".person").first().click();
  await click("Save team");
  await expect(page.locator(".lineup .portrait")).toHaveCount(1);
  await checkBenefits();
  await med.click();
  await path.click();
  await expect(page.locator(".stage").first()).toContainText(
    "5+ · 1 wound or 1 Armor",
  );
  await expect(page.locator(".stage").last()).toContainText(
    "3+ · 1 wound or 1 Armor",
  );
});
test("room undo follows each lab's unlock, build and damage across reloads", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const lab = page.locator(".room").nth(4);
  const other = page.locator(".room").nth(1);
  await lab.click();
  await expect(
    page.getByRole("button", { name: "Undo", exact: true }),
  ).toBeDisabled();
  await click("Unlock");
  await lab.click();
  await click("Build room");
  await lab.click();
  await expect(page.getByRole("button", { name: "Upgrade" })).toBeDisabled();
  await click("Damage");
  await other.click();
  await click("Build room");
  await page.reload();
  await expect(lab).toHaveAccessibleName(/Destroyed tiers III/);
  await lab.click();
  await click("Undo");
  await expect(lab).not.toHaveAccessibleName(/Destroyed/);
  await expect(lab).toHaveAttribute("data-level", "1");
  await lab.click();
  await click("Undo");
  await expect(lab).toHaveAttribute("data-level", "0");
  await lab.click();
  await click("Undo");
  await expect(lab).toHaveAccessibleName(/Locked/);
  await expect(other).toHaveAttribute("data-level", "1");
});
test("activity follows active levels through damage, repair and reduced motion", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const rooms = page.locator(".room");
  await expect(page.locator(".activity")).toHaveCount(1);
  await click("Base core, HQ level I");
  await click("Level III");
  await click("Enter fullscreen");
  await expect(page.locator(".fullscreen")).toBeVisible();
  await click("Hide room labels");
  const med = rooms.nth(1);
  const scanners = med.locator(".scanner");
  for (let n = 1; n <= 3; n++) {
    await med.click();
    await click(n === 1 ? "Build room" : "Upgrade");
    await expect(scanners).toHaveCount(n);
  }
  await expect
    .poll(() => scanners.first().evaluate((el) => el.getAnimations().length))
    .toBeGreaterThan(0);
  await med.click();
  await click("Damage");
  await expect(scanners).toHaveCount(2);
  await med.click();
  await page.locator(".path summary").click();
  await click("Repair III");
  await expect(scanners).toHaveCount(3);
  await click("Show room labels");
  await expect(scanners).toHaveCount(3);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(med.locator(".activity")).toBeHidden();
  await expect(med.locator(".equipment")).toBeVisible();
});

test("tiers add equipment to the selected room and leave adjacent rooms intact", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const rooms = page.locator(".rooms .room");
  // Keep Chromium's compositing stable for byte-for-byte image comparisons.
  await page.addStyleTag({
    content: ".rooms, .room { transform: translateZ(0) }",
  });
  await page.setViewportSize({ width: 1440, height: 1040 });
  const med = rooms.nth(1);
  const armory = rooms.nth(2);
  await page.getByRole("button", { name: /Base core/ }).click();
  await page.getByRole("button", { name: "Configure base" }).click();
  await page.getByLabel(/World Killer/).check();
  await page.getByRole("button", { name: "Save settings" }).click();
  await page
    .getByRole("button", { name: "Base core, HQ level I", exact: true })
    .click();
  await page.getByRole("button", { name: "Level IV", exact: true }).click();
  await page.getByRole("button", { name: "Hide room labels" }).click();
  await page.mouse.move(0, 0);
  const before = await med.screenshot();
  let previous = await armory.screenshot();
  for (const tier of ["I", "II", "III", "IV"]) {
    await armory.click();
    await page
      .getByRole("button", {
        name: tier === "I" ? "Build room" : "Upgrade",
        exact: true,
      })
      .click();
    await page.mouse.move(0, 0);
    const current = await armory.screenshot();
    expect(current.equals(previous)).toBe(false);
    previous = current;
    expect((await med.screenshot()).equals(before)).toBe(true);
  }
  await armory.click();
  await page.getByRole("button", { name: "Damage" }).click();
  await page.mouse.move(0, 0);
  expect((await armory.screenshot()).equals(previous)).toBe(false);
  await armory.click();
  await page.locator(".path summary").click();
  await page.getByRole("button", { name: "Repair IV" }).click();
  await page.mouse.move(0, 0);
  expect((await armory.screenshot()).equals(previous)).toBe(true);
});
