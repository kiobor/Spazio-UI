import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const open = (page: Page, story: string, theme: string) =>
  page.goto(`/iframe.html?viewMode=story&id=components-${story}&globals=theme:${theme};a11y.manual:!true`);

const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  );

// Stato aperto: axe, Escape con ritorno del focus e nessuno scroll orizzontale a 320 px.
const cases = [
  ["popover--default", "Filters", "dialog"],
  ["popover--near-right-edge", "Filters", "dialog"],
  ["alertdialog--destructive", "Delete project", "alertdialog"],
  ["drawer--default", "Open right drawer", "dialog"],
  ["drawer--left", "Open left drawer", "dialog"],
  ["drawer--bottom", "Open bottom drawer", "dialog"],
  ["modal--default", "Open Modal", "dialog"],
  ["menu--default", "Actions", "menu"],
] as const;

for (const theme of ["light", "dark"]) {
  for (const [story, trigger, role] of cases) {
    test(`${story} open, ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await open(page, story, theme);
      const button = page.getByRole("button", { name: trigger, exact: true });
      await button.press("Enter");
      const layer = page.getByRole(role);
      await expect(layer).toBeVisible();
      await settle(page);
      const box = (await layer.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      const { violations } = await new AxeBuilder({ page })
        .include("body")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(layer).toBeHidden();
      await expect(button).toBeFocused();
    });
  }
}
