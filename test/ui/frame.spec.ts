import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { testView } from '../../src/core/page';
import { sampleAt } from '../sample/sample-at';

const running = testView(sampleAt(34, 'running', 32)).reading.sentence;
const finished = testView(sampleAt(40, 'ended')).reading.sentence;

/** Each state of the page and a sentence it must show. */
const STATES: [string, string][] = [
  ['running', running],
  ['finished', finished],
  ['empty', 'Stop guessing which way works better'],
  ['loading', 'Starting up. The first time on a new site can take up to a minute.'],
  ['error', "Couldn't load your tests. Nothing is lost."],
  ['cannot-manage', running],
  ['dark', running],
  ['list', 'Should we pair on reviews of event pages?'],
];

async function open(page: Page, show: string, width: number) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/?show=${show}`);
  return errors;
}

for (const [show, text] of STATES) {
  for (const width of [390, 900, 1280]) {
    test(`?show=${show} at ${width} px`, async ({ page }) => {
      const errors = await open(page, show, width);
      await expect(page.getByText(text, { exact: true })).toBeVisible({ timeout: show === 'loading' ? 5000 : 3000 });
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sideways, 'no sideways scrolling').toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
  test(`?show=${show} passes axe`, async ({ page }) => {
    await open(page, show, 1280);
    await expect(page.getByText(text, { exact: true })).toBeVisible({ timeout: 5000 });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('the loading state says nothing for the first three seconds', async ({ page }) => {
  await open(page, 'loading', 1280);
  await page.waitForTimeout(1500);
  await expect(page.getByText('Starting up', { exact: false })).toHaveCount(0);
});

test('dark mode follows Jira’s own marker', async ({ page }) => {
  await open(page, 'dark', 1280);
  await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(31, 31, 33)');
});

test('the error state can try again', async ({ page }) => {
  await open(page, 'error', 1280);
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test('a list of tests opens one, and goes back', async ({ page }) => {
  await open(page, 'list', 1280);
  await page.getByRole('button', { name: /Should Rovo write/ }).click();
  await expect(page.getByText(running, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'All tests' }).click();
  await expect(page.getByText('Should we pair on reviews of event pages?')).toBeVisible();
});
