import { expect, test, type Page } from '@playwright/test';
import { testView } from '../../src/core/page';
import { sampleAt } from '../sample/sample-at';

const running = testView(sampleAt(34, 'running', 32));

async function open(page: Page, show: string) {
  await page.setViewportSize({ width: 1280, height: 1400 });
  await page.goto(`/?show=${show}`);
  await expect(page.locator('.lane')).toHaveCount(2);
}

test('hovering over a stick shows its facts, and no title while the test runs', async ({ page }) => {
  await open(page, 'running');
  const first = page.locator('.lane').first().getByRole('img').first();
  await first.hover();
  const tip = page.locator('.tip');
  await expect(tip).toBeVisible();
  await expect(tip).toContainText('making');
  await expect(tip).toContainText('You will see which brief is which when the test ends.');
  await expect(tip.locator('b')).toHaveCount(0);
});

test('the keyboard reaches each lane once, and arrows move between its sticks', async ({ page }) => {
  await open(page, 'running');
  const lane = page.getByRole('group', { name: /Rovo drafts, we fix it/ });
  const sticks = lane.getByRole('img');
  await expect(lane.locator('[tabindex="0"]')).toHaveCount(1);
  await sticks.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(sticks.nth(1)).toBeFocused();
  await expect(page.locator('.tip')).toContainText(await sticks.nth(1).getAttribute('aria-label').then((l) => l!.slice(0, 12)));
  await page.keyboard.press('End');
  await expect(sticks.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('group', { name: /We outline/ }).getByRole('img').first()).toBeFocused();
});

test('the table holds the same numbers as the lanes', async ({ page }) => {
  await open(page, 'running');
  await page.getByText('See every brief and the numbers').click();
  for (const [w, name] of [['A', 'Rovo drafts, we fix it'], ['B', 'We outline, Rovo fills it in']] as const) {
    const rows = page.locator('table', { has: page.locator('caption', { hasText: name }) }).locator('tbody tr');
    await expect(rows).toHaveCount(running.lanes[w].sticks.length);
    const labels = await page.getByRole('group', { name: new RegExp(name) }).getByRole('img').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    const cells = await rows.evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent)));
    cells.forEach(([expected, making], i) => {
      expect(labels[i]).toContain(`${making} making`);
      expect(labels[i]).toContain(`Expected ${expected}.`);
    });
  }
});

test('once the test has ended, sticks carry their titles', async ({ page }) => {
  await open(page, 'finished');
  await expect(page.getByRole('img', { name: /^Black Friday emails: 1 h 30 making, 2 h fixing/ })).toBeVisible();
});

test('while the test runs, nothing grows into place', async ({ page }) => {
  await open(page, 'running');
  await expect(page.locator('.lanes.grow')).toHaveCount(0);
});

test('with reduced motion, nothing moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'running');
  const moving = await page.locator('.average').first().evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(moving).toBe('0s');
});

for (const show of ['running', 'finished', 'dark']) {
  test(`the ${show} page looks as it did`, async ({ page }) => {
    await open(page, show);
    await expect(page.locator('main')).toHaveScreenshot(`${show}.png`, { maxDiffPixelRatio: 0.01 });
  });
}
