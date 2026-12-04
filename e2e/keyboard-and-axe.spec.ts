import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// a11y.manual: senza, l'addon di Storybook avvia axe in parallelo a quello del test.
const open = (page: Page, story: string) =>
  page.goto(`/iframe.html?viewMode=story&id=components-${story}&globals=a11y.manual:!true`);

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]);
}

test("combobox: keyboard selection and axe with the list open", async ({ page }) => {
  await open(page, "combobox--default");
  const input = page.getByRole("combobox", { name: "City" });
  await input.focus();
  await input.press("ArrowDown");
  await expect(page.getByRole("listbox")).toBeVisible();
  await expectNoViolations(page);
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveValue("Napoli");
  await expect(page.getByRole("listbox")).toBeHidden();
});

test("modal: focus stays inside and returns to the trigger", async ({ page }) => {
  await open(page, "modal--default");
  const trigger = page.getByRole("button", { name: "Open Modal" });
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }
  // L'animazione di apertura altera i colori calcolati: attendere che finisca.
  await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await expectNoViolations(page);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("tabs: automatic activation with arrows, Home and End", async ({ page }) => {
  await open(page, "tabs--automatic");
  const account = page.getByRole("tab", { name: "Account" });
  const password = page.getByRole("tab", { name: "Password" });
  await account.focus();
  await page.keyboard.press("End");
  await expect(password).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(account).toHaveAttribute("aria-selected", "true");
  await expectNoViolations(page);
});

test("data table: sorting from the keyboard", async ({ page }) => {
  await open(page, "datatable--default");
  await page.getByRole("button", { name: "Tests" }).press("Enter");
  await page.getByRole("button", { name: "Tests" }).press("Enter");
  await expect(page.getByRole("row").nth(1)).toContainText("Spazio UI");
  await expectNoViolations(page);
});

test("bar chart: data table reachable from the keyboard", async ({ page }) => {
  await open(page, "barchart--default");
  await page.getByText("Show data table").press("Enter");
  await expect(page.getByRole("table")).toBeVisible();
  await expectNoViolations(page);
});

test("tooltip: stays open while the pointer moves onto it", async ({ page }) => {
  await open(page, "tooltip--top");
  await page.getByRole("button", { name: "Hover me" }).hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  const box = (await tooltip.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
  await expect(tooltip).toBeVisible();
  await expectNoViolations(page);
});

test("menu: open from the keyboard, select, Escape and Tab", async ({ page }) => {
  await open(page, "menu--default");
  const trigger = page.getByRole("button", { name: "Actions" });
  const menu = page.getByRole("menu");
  await trigger.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
  await expectNoViolations(page);
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Space");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu).toBeHidden();
});

test("tooltip: long content wraps instead of growing without limit", async ({ page }) => {
  await open(page, "tooltip--top");
  await page.getByRole("button", { name: "Hover me" }).hover();
  const tooltip = page.getByRole("tooltip");
  await tooltip.evaluate((el) => (el.textContent = "a rather long description ".repeat(10)));
  expect((await tooltip.boundingBox())!.width).toBeLessThanOrEqual(256);
});

test("accordion: collapsed content is not reachable with Tab", async ({ page }) => {
  await open(page, "accordion--single");
  const first = page.getByRole("button").first();
  const region = page.locator("[role=region]").first();
  await region.evaluate((el) => (el.querySelector("div div")!.innerHTML = "<a href='#x'>hidden link</a>"));
  await expect(page.getByText("hidden link")).toBeHidden();
  await first.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByText("hidden link")).not.toBeFocused();
});
