const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const fs = require("node:fs/promises");

async function capture(page, name) {
  await fs.mkdir("artifacts/screenshots", { recursive: true });
  await page.screenshot({
    path: "artifacts/screenshots/" + name + ".png",
    fullPage: true,
    animations: "disabled",
  });
}

async function auditA11y(page, name) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  await fs.mkdir("artifacts/accessibility", { recursive: true });
  await fs.writeFile(
    "artifacts/accessibility/" + name + ".json",
    JSON.stringify(result, null, 2),
    "utf8",
  );
  const serious = result.violations.filter((item) =>
    ["critical", "serious"].includes(item.impact),
  );
  expect(
    serious.map((item) => ({
      id: item.id,
      impact: item.impact,
      description: item.description,
      nodes: item.nodes.length,
    })),
    name + " has serious or critical WCAG violations",
  ).toEqual([]);
}

async function expectNoHorizontalOverflow(page, label) {
  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  expect(
    size.document,
    label + " document horizontal overflow: " + JSON.stringify(size),
  ).toBeLessThanOrEqual(size.viewport + 1);
}

test("desktop archive routes, search, tabs and record dialog work", async ({
  page,
}) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#footerStatus")).toContainText("ACTIVE", {
    timeout: 30000,
  });
  await expect(page.locator('[data-view="home"]')).toBeVisible();
  await expect(page.locator("main h1")).toHaveCount(1);
  await capture(page, "home-desktop");
  await auditA11y(page, "home-desktop");

  await page.locator('a[data-route="archive"]').click();
  await expect(page.locator('[data-view="archive"]')).toBeVisible();
  await expect(page.locator('[data-view="home"]')).toBeHidden();
  await expect(
    page.locator("#archiveResults .archive-record").first(),
  ).toBeVisible();
  await capture(page, "archive-desktop");
  await expectNoHorizontalOverflow(page, "archive desktop");
  await auditA11y(page, "archive-desktop");

  await page.locator("#archiveResults .archive-record").first().click();
  await expect(page.locator("#recordDialog")).toBeVisible();
  const labelledBy = await page
    .locator("#recordDialog")
    .getAttribute("aria-labelledby");
  expect(labelledBy).toBeTruthy();
  await expect(page.locator("#" + labelledBy)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#recordDialog")).toBeHidden();
  await expect(page).toHaveURL(/#archive$/);
  await expect(page.locator('[data-view="archive"]')).toBeVisible();

  await page.locator('a[data-route="gallery"]').click();
  await expect(page.locator('[data-view="gallery"]')).toBeVisible();
  await expect(page.locator('[data-view="home"]')).toBeHidden();
  await expectNoHorizontalOverflow(page, "gallery desktop");
  await capture(page, "gallery-desktop");
  await auditA11y(page, "gallery-desktop");

  // The homepage-only material strip must not leak into the routed views.
  await expect(
    page.locator('[data-view="home"] .materials-home-grid'),
  ).toBeAttached();
  await expect(
    page.locator("main > .home-section").filter({ hasText: "NEW.MATERIALS" }),
  ).toHaveCount(0);

  await page.locator('a[data-route="index"]').click();
  await expect(page.locator('[data-view="index"]')).toBeVisible();
  await expect(page.locator("#indexContent .index-row").first()).toBeVisible();
  await expect(page.locator("#indexContent")).toHaveAttribute(
    "aria-labelledby",
    "tab-artists",
  );
  await page.locator("#tab-artists").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#tab-exhibitions")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator("#tab-exhibitions")).toBeFocused();
  await expect(page.locator("#indexContent")).toHaveAttribute(
    "aria-labelledby",
    "tab-exhibitions",
  );
  await page.keyboard.press("End");
  await expect(page.locator("#tab-snapshots")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("Home");
  await expect(page.locator("#tab-artists")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await auditA11y(page, "index-desktop");
  await capture(page, "index-desktop");

  await page.locator("#indexContent .index-row").first().click();
  await expect(page.locator("#recordDialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#recordDialog")).toBeHidden();
  await expect(page).toHaveURL(/#index$/);

  await page.locator(".search-toggle").click();
  await expect(page.locator("#searchDialog")).toBeVisible();
  await page.locator("#globalSearch").fill("PARAZIT");
  await expect(
    page.locator("#searchResults .search-result").first(),
  ).toBeVisible();
  await page.locator("#searchClose").click();
  await expect(page.locator("#searchDialog")).toBeHidden();

  expect(pageErrors, "uncaught browser errors").toEqual([]);
});

test("materials page is readable and responsive on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/materials.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#materialsMain h1")).toHaveText("MATERIALS");
  await expect(page.locator("#texts .material-card").first()).toBeVisible({
    timeout: 30000,
  });
  await expectNoHorizontalOverflow(page, "materials mobile");
  await capture(page, "materials-mobile");
  await auditA11y(page, "materials-mobile");

  await page.setViewportSize({ width: 768, height: 900 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#materialsMain h1")).toBeVisible();
  await expectNoHorizontalOverflow(page, "materials tablet");
  await capture(page, "materials-tablet");
});

test("collection detail loads and remains navigable", async ({ page }) => {
  await page.goto(
    "/collection.html?folder=" +
      encodeURIComponent("images/10 новых плохих работ"),
    { waitUntil: "domcontentloaded" },
  );
  await expect(page.locator("#title")).not.toHaveText("ЗАГРУЗКА…", {
    timeout: 30000,
  });
  await expect(page.locator("#title")).not.toHaveText("COLLECTION ERROR");
  await expect(page.locator("#grid figure").first()).toBeVisible();
  await expectNoHorizontalOverflow(page, "collection desktop");
  await capture(page, "collection-desktop");
  await auditA11y(page, "collection-desktop");
});
