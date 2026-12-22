import { expect, test, type Page } from '@playwright/test';

/** 1280 px at 400% zoom is 320 px of page: everything must still fit without sideways scrolling. */
const SCREENS: [string, (page: Page) => Promise<void>][] = [
  ['running', async (p) => { await p.goto('/?show=running'); await expect(p.locator('.sentence').first()).toBeVisible(); }],
  ['finished', async (p) => { await p.goto('/?show=finished'); await expect(p.locator('.sentence').first()).toBeVisible(); }],
  ['list', async (p) => { await p.goto('/?show=list'); await expect(p.getByText('Should we pair on reviews of event pages?')).toBeVisible(); }],
  ['empty', async (p) => { await p.goto('/?show=empty'); await expect(p.getByText('Stop guessing which way works better')).toBeVisible(); }],
  ['what works here', async (p) => { await p.goto('/?show=works'); await p.getByRole('button', { name: 'What works here' }).click(); await expect(p.getByRole('switch').first()).toBeVisible(); }],
  ['new test', async (p) => { await p.goto('/?show=empty'); await p.getByRole('button', { name: 'Plan a test' }).click(); await expect(p.getByRole('heading', { name: 'New test' })).toBeVisible(); }],
  ['sample', async (p) => { await p.goto('/?show=empty'); await p.getByRole('button', { name: 'See it with a sample team' }).click(); await expect(p.locator('.sentence').first()).toBeVisible(); }],
];

for (const [name, reach] of SCREENS) {
  test(`${name} fits at 400% zoom (320 px)`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await reach(page);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sideways, 'no sideways scrolling').toBeLessThanOrEqual(0);
  });
}
