import { expect, test, type Page } from '@playwright/test';

/* THE CHANGE REVIEW, the front door since 2026-12-18.

   1. A fresh session opens on it, and the product's name returns to it.
   2. The reviewer can use the agent's build, decide, and see the build change.
   3. The two changes that belong to someone else can be sent, never approved.
   4. The design cycle, its tour and the three fixes are one link away.
   5. It works from the keyboard and does not scroll sideways at 320. */

test.use({ viewport: { width: 1280, height: 900 } });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('agent-review:theme', 'light'));
});

async function open(page: Page, hash: string) {
  await page.goto(hash);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
}

const h1 = (page: Page) => page.getByRole('heading', { level: 1 });
const product = (page: Page) => page.locator('.cycle__product-frame');

test('a fresh session opens on the change review', async ({ page }) => {
  await open(page, './');
  await expect(h1(page)).toHaveText('The agent changed bulk archive. What can go ahead?');
  await expect(page).toHaveTitle('Review the change · Agent Review');
  await expect(page.getByText('Demo role')).toBeVisible();
  await expect(page.locator('.cycle__rail')).toHaveCount(0);
  await expect(page.locator('.review__group')).toHaveCount(4);
  await open(page, '#/cycle/learn');
  await page.getByRole('link', { name: 'Agent Review, the change to review' }).click();
  await expect(h1(page)).toHaveText('The agent changed bulk archive. What can go ahead?');
});

test('the agent’s build stops a routine cleanup, and a condition changes that', async ({ page }) => {
  await open(page, '#/');
  await product(page).getByRole('button', { name: 'Archive', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Archive 3 customers' })).toBeVisible();
  await page.getByRole('button', { name: 'Choose Set a condition' }).click();
  await product(page).getByRole('button', { name: 'Archive', exact: true }).click();
  await expect(page.getByRole('toolbar', { name: 'Last action' })).toContainText('3 of 8 customers archived.');
  await page.getByRole('radio', { name: 'Active customer included' }).click();
  await product(page).getByRole('button', { name: 'Archive', exact: true }).click();
  await expect(product(page)).toContainText('Northside Trucking, $5,040 a month');
  await expect(page.locator('[data-line="behavior"]')).toContainText('only when an active customer is selected');
});

test('a shared change can be sent to its owner and never approved here', async ({ page }) => {
  await open(page, '#/');
  await expect(page.getByRole('button', { name: /approve/i })).toHaveCount(0);
  await page.getByRole('button', { name: 'Send to Priya Raman' }).click();
  await expect(page.locator('[data-line="table"]')).toHaveAttribute('data-state', 'waiting');
  await page.getByRole('button', { name: 'Ask Dana Whitfield' }).click();
  await expect(page.getByText('2 of 3')).toBeVisible();
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByText('0 of 3')).toBeVisible();
  await expect(page.locator('[data-line="table"]')).toHaveAttribute('data-state', 'open');
});

test('the cycle, its tour and the three fixes are one link away', async ({ page }) => {
  await open(page, '#/');
  await expect(page.getByRole('link', { name: 'Compare all three' })).toHaveAttribute('href', '#/compare');
  await page.getByRole('link', { name: /The longer story/ }).click();
  await expect(h1(page)).toHaveText('Something is wrong with archiving. What, exactly?');
  await expect(page.getByRole('button', { name: 'Watch the tour' }).first()).toBeVisible();
});

test('a decision can be made from the keyboard', async ({ page }) => {
  await open(page, '#/');
  const pick = page.getByRole('button', { name: 'Choose Request a change' });
  await pick.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Chosen Request a change' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/^Sent back\./)).toBeVisible();
});

for (const width of [320, 390, 768, 1024]) {
  test(`nothing scrolls sideways at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, '#/');
    await page.getByRole('button', { name: 'Choose Set a condition' }).click();
    await page.getByText('Try the rule on three cases it wasn’t written from').click();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
  });
}
