import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../assets/ui/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const END = '“We outline, Rovo fills it in” is probably quicker for the team, about 9 in 10 sure.';
const shot = async (page: Page, name: string) => { await page.waitForTimeout(250); await page.locator('main').screenshot({ path: `${OUT}${name}.png`, animations: 'disabled' }); };
/** The sentence, the day line and where the parts sit, in the picture's own pixels (2x). */
async function where(page: Page) {
  const main = (await page.locator('main').boundingBox())!;
  const box = async (sel: string) => { const b = await page.locator(sel).first().boundingBox(); return b && { x: (b.x - main.x) * 2, y: (b.y - main.y) * 2, w: b.width * 2, h: b.height * 2 }; };
  return { sentence: await page.locator('main h2.sentence').textContent(), day: await page.locator('main .top .quiet').textContent(),
    boxes: { sentence: await box('main h2.sentence'), lane1: await box('main section.lane >> nth=0'), lane2: await box('main section.lane >> nth=1'), play: await box('main button >> nth=0') } };
}
const index: Record<string, unknown> = {};

test('first visit and planning', async ({ page }) => {
  await page.goto('/?show=empty');
  await expect(page.getByRole('button', { name: 'Plan a test' })).toBeVisible();
  await shot(page, 'first-visit');
  await page.getByRole('button', { name: 'Plan a test' }).click();
  await expect(page.getByRole('heading', { name: 'New test' })).toBeVisible();
  await shot(page, 'plan-0');
  await page.getByLabel('Question').fill('Should Rovo write the first draft of our campaign briefs?');
  await shot(page, 'plan-1');
  await page.getByLabel('Work type').selectOption({ label: 'Brief' });
  await expect(page.getByText('This project started 56 briefs', { exact: false })).toBeVisible();
  await shot(page, 'plan-2');
  await page.getByRole('button', { name: 'Two ways of using Rovo' }).click();
  await expect(page.getByLabel('One way', { exact: true })).toHaveValue('Rovo drafts, we fix it');
  await shot(page, 'plan-3');
  await page.setViewportSize({ width: 1000, height: 2600 });
  await shot(page, 'plan-full');
});

test('the sample team, played', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 2200 });
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await expect(page.getByText('Day 9. 17 of 40 briefs finished.')).toBeVisible();
  await shot(page, 'sample-day-9');
  index['sample-day-9'] = await where(page);
  await page.getByRole('button', { name: 'Play the next two weeks' }).click();
  const seen = new Set<string>();
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const buf = await page.locator('main').screenshot({ animations: 'disabled' });
    const h = createHash('md5').update(buf).digest('hex');
    if (!seen.has(h)) { seen.add(h); const name = `play-${String(n++).padStart(2, '0')}`; writeFileSync(`${OUT}${name}.png`, buf); index[name] = await where(page); }
    if (await page.getByRole('heading', { name: END }).isVisible()) break;
  }
  await page.waitForTimeout(600);
  await shot(page, 'sample-day-21');
  index['sample-day-21'] = await where(page);
  writeFileSync(`${OUT}index.json`, JSON.stringify(index, null, 1));
});

test('what works here', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 1600 });
  await page.goto('/?show=works');
  await page.waitForTimeout(1500);
  await shot(page, 'what-works');
});
