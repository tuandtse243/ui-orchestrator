import { expect, test, type Page } from '@playwright/test';

/** Press Tab until the element with data-testid has focus (fails after `max` presses). */
async function tabTo(page: Page, testId: string, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.getByTestId(testId).evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`could not Tab to ${testId}`);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('every primitive trigger is reachable by Tab, in order', async ({ page }) => {
  const order = ['dialog-trigger', 'menu-trigger', 'popover-trigger', 'select-trigger', 'tab-overview'];
  for (const id of order) await tabTo(page, id, 15);
});

test('dialog: Enter opens, focus is trapped, Escape closes and restores focus', async ({ page }) => {
  await tabTo(page, 'dialog-trigger');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Confirm order' });
  await expect(dialog).toBeVisible();
  // Focus moves inside and stays inside while tabbing.
  for (let i = 0; i < 6; i++) {
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId('dialog-trigger')).toBeFocused();
});

test('dropdown menu: arrows move, disabled item skipped, Enter selects, Escape closes', async ({ page }) => {
  await tabTo(page, 'menu-trigger');
  await page.keyboard.press('ArrowDown');
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('ArrowDown'); // skips disabled "Archive"
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(page.getByTestId('menu-result')).toHaveText('delete');
  await expect(page.getByTestId('menu-trigger')).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(page.getByTestId('menu-trigger')).toBeFocused();
});

test('tabs: arrow keys move and activate, Home/End jump', async ({ page }) => {
  await tabTo(page, 'tab-overview');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('tab-shipping')).toBeFocused();
  await expect(page.getByTestId('tab-shipping')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('Express courier');
  await page.keyboard.press('End');
  await expect(page.getByTestId('tab-history')).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('no issues logged');
  await page.keyboard.press('Home');
  await expect(page.getByTestId('tab-overview')).toHaveAttribute('aria-selected', 'true');
  // Tab leaves the tab list and lands in the panel.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel')).toBeFocused();
});

test('popover: Enter opens with focus inside, Escape closes and restores focus', async ({ page }) => {
  await tabTo(page, 'popover-trigger');
  await page.keyboard.press('Enter');
  const content = page.getByTestId('popover-content');
  await expect(content).toBeVisible();
  expect(await content.evaluate((c) => c.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(content).toBeHidden();
  await expect(page.getByTestId('popover-trigger')).toBeFocused();
});

test('select: keyboard opens, arrows choose, Enter commits, Escape cancels', async ({ page }) => {
  await tabTo(page, 'select-trigger');
  await page.keyboard.press('Enter');
  const listbox = page.getByRole('listbox');
  await expect(listbox).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('option', { name: 'Growth' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(listbox).toBeHidden();
  await expect(page.getByTestId('select-result')).toHaveText('growth');
  await expect(page.getByTestId('select-trigger')).toBeFocused();

  await page.keyboard.press('Space');
  await expect(listbox).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(listbox).toBeHidden();
  await expect(page.getByTestId('select-result')).toHaveText('growth');
});

test('focus ring is visible on keyboard focus', async ({ page }) => {
  await tabTo(page, 'dialog-trigger');
  const outline = await page.getByTestId('dialog-trigger').evaluate((el) => {
    const cs = getComputedStyle(el);
    return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
  });
  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThanOrEqual(2);
});
