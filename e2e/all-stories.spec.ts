import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Ogni storia, in entrambi i temi: axe senza violazioni e nessuno scroll orizzontale a 320 px.
for (const theme of ["light", "dark"]) {
  test(`all stories: axe and reflow, ${theme} theme`, async ({ page, request }) => {
    test.setTimeout(300_000);
    const { entries } = await (await request.get("/index.json")).json();
    const ids = Object.values<{ id: string; type: string }>(entries)
      .filter((e) => e.type === "story")
      .map((e) => e.id);
    expect(ids.length).toBeGreaterThan(30);

    const problems: string[] = [];
    for (const id of ids) {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto(`/iframe.html?viewMode=story&id=${id}&globals=theme:${theme};a11y.manual:!true`);
      await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished),
        ),
      );
      const { violations } = await new AxeBuilder({ page })
        .include("body")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      for (const v of violations) problems.push(`${id}: ${v.id} ${v.nodes[0]?.target}`);

      await page.setViewportSize({ width: 320, height: 640 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) problems.push(`${id}: scroll orizzontale a 320px (${overflow}px)`);
    }
    expect(problems).toEqual([]);
  });
}
