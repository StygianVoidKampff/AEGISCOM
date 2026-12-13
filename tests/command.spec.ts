import { test, expect } from "@playwright/test";
test("fullscreen team, Ops history, replay and credits", async ({ page }) => {
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Enter fullscreen");
  await expect(page.locator(".tracker")).toHaveClass(/fullscreen/);
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
  await expect(page.locator("aside")).toHaveCount(0);
  await click("Campaign room");
  await page.locator(".person").first().click();
  await click("Save team");
  await expect(page.locator(".lineup .portrait")).toHaveCount(1);
  await click("Ops room");
  const missions = page.locator("dialog select");
  await expect(missions).toHaveValue("Mission 1 · Counter-Strike");
  await expect(missions.locator("option")).toHaveCount(47);
  await missions.selectOption({ label: "Special Op 1 · Armed Escort" });
  await click("Select mission");
  await expect(page.locator(".projection")).toContainText("Armed Escort");
  await click("Ops room");
  await page.getByLabel("Debrief notes").fill("Retry this Op");
  await click("Record failure");
  await click("Ops room");
  await expect(missions).toHaveValue("Special Op 1 · Armed Escort");
  await click("Record success");
  await click("Campaign room");
  await page.locator(".person").first().click();
  await click("Save team");
  await click("Mission history");
  await expect(page.locator("dialog .entry")).toHaveCount(2);
  await click("Close");
  await click("Exit fullscreen");
  await page.getByRole("link", { name: "Credits" }).click();
  await expect(
    page.getByText("*All images are the property of Dark Horizon Games."),
  ).toBeVisible();
  await click("Close");
  await page.reload();
  await click("Ops room");
  await expect(missions).toHaveValue("Mission 1 · Counter-Strike");
  await click("Close");
  await click("Mission history");
  await expect(page.locator("dialog .entry")).toHaveCount(2);
  await expect(page.locator("dialog .entry").last()).toContainText("Kyle Moss");
  await expect(page.locator("dialog .entry").last()).toContainText(
    "Retry this Op",
  );
});
test("Operative Pack supplies six portraits, respects classes and persists", async ({
  page,
}) => {
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Base core, HQ level I");
  await click("Configure base");
  await page.getByLabel(/Operative Pack/).check();
  await click("Save settings");
  await click("Campaign room");
  await expect(page.locator(".person")).toHaveCount(12);
  const portraits = await page
    .locator(".person .portrait")
    .evaluateAll(async (nodes) =>
      Promise.all(
        nodes.map(async (el) => {
          const img = new Image();
          img.src = getComputedStyle(el, ":before").backgroundImage.slice(
            5,
            -2,
          );
          await img.decode();
          return img.naturalWidth;
        }),
      ),
    );
  expect(portraits.every((w) => w > 0)).toBe(true);
  await page.getByRole("button", { name: /Luna/ }).click();
  await expect(page.getByRole("button", { name: /Kyle Moss/ })).toBeDisabled();
  await click("Save team");
  await page.reload();
  await expect(page.locator(".lineup [data-art=luna]")).toHaveCount(1);
});
test("the core controls campaigns, expansions and HQ inside fullscreen", async ({
  page,
}) => {
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Enter fullscreen");
  const ring = page.locator(".core .level-ring");
  await expect(ring).toHaveAttribute("transform", "rotate(-90)");
  await expect(ring.locator(".segment")).toHaveCount(3);
  await expect(ring.locator(".powered")).toHaveCount(1);
  await expect(ring.locator(".segment").nth(1)).toHaveAttribute(
    "transform",
    "rotate(120)",
  );
  await click("Base core, HQ level I");
  await click("Select campaign");
  await click("New campaign");
  await page.getByLabel("Campaign name").fill("Vigil");
  await click("Create campaign");
  await click("Base core, HQ level I");
  await expect(page.getByRole("dialog")).toContainText("Vigil");
  await click("Configure base");
  await page.getByLabel(/World Killer/).check();
  await click("Save settings");
  await click("Base core, HQ level I");
  await click("Level IV");
  await expect(ring.locator(".powered")).toHaveCount(4);
  await expect(ring.locator(".segment").last()).toHaveAttribute(
    "transform",
    "rotate(270)",
  );
  await click("Base core, HQ level IV");
  await click("Select campaign");
  await click("Campaign 01");
  await expect(
    page.getByRole("button", { name: "Base core, HQ level I" }),
  ).toBeVisible();
  await expect(page.locator("header")).toBeHidden();
  await click("Exit fullscreen");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("Enter fullscreen");
  await expect(page.locator(".core .arc").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await click("Base core, HQ level I");
  await expect(page.getByRole("dialog")).toContainText("Campaign 01");
});
test("fullscreen labels and mission lineups preserve roles and attempt snapshots", async ({
  page,
}) => {
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Enter fullscreen");
  await expect(page.locator(".fullscreen .screenControls")).toBeVisible();
  await click("Hide room labels");
  await expect(page.locator(".plate")).toHaveCount(0);
  await click("Show room labels");
  await expect(page.locator(".plate").first()).toBeVisible();
  await click("Campaign room");
  const kyle = page.locator(".person .portrait").first();
  await kyle.click();
  await kyle.dblclick();
  await expect(page.locator(".assignments")).toContainText(
    "Kyle Moss · Squad Member",
  );
  await kyle.dblclick();
  await expect(page.locator(".assignments")).toContainText("Player Character");
  await click("Save team");
  const portrait = page.locator(".lineup .portrait").first();
  await portrait.dblclick();
  await expect(portrait).toHaveClass(/squad/);
  const special = async () => {
    await click("Ops room");
    await page
      .locator("dialog select")
      .selectOption({ label: "Special Op 1 · Armed Escort" });
    await click("Select mission");
  };
  await special();
  await portrait.dblclick();
  await expect(portrait).not.toHaveClass(/squad/);
  await click("Campaign room");
  await page.locator(".person .portrait").nth(1).dblclick();
  await click("Save team");
  await page.reload();
  await click("Ops room");
  await click("Record failure");
  await portrait.dblclick();
  await click("Ops room");
  await click("Record success");
  await expect(page.locator(".lineup .portrait")).toHaveCount(1);
  await expect(portrait).toHaveClass(/squad/);
  await click("Mission history");
  await expect(page.locator(".entry").last()).toContainText(
    "Kyle Moss (Player Character)",
  );
  await expect(page.locator(".entry").first()).toContainText(
    "Kyle Moss (Squad Member)",
  );
  await click("Close");
  await special();
  await expect(page.locator(".lineup .squad")).toHaveCount(2);
});
