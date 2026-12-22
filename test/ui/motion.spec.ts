import { expect, test } from '@playwright/test';

/** Every transition and animation on the page, on elements and their ::before and ::after. */
function moving() {
  const out: string[] = [];
  const secs = (v: string) => Math.max(...v.split(',').map((s) => parseFloat(s) || 0));
  for (const el of Array.from(document.querySelectorAll('*'))) {
    for (const pseudo of [null, '::before', '::after']) {
      const s = getComputedStyle(el, pseudo);
      if (secs(s.transitionDuration) > 0 || (s.animationName !== 'none' && secs(s.animationDuration) > 0)) {
        out.push(`${el.tagName.toLowerCase()}.${el.className}${pseudo ?? ''}`);
      }
    }
  }
  return out;
}

for (const show of ['running', 'finished', 'dark']) {
  test(`?show=${show}: nothing moves when reduced motion is asked for`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/?show=${show}`);
    await expect(page.locator('.sentence').first()).toBeVisible();
    expect(await page.evaluate(moving)).toEqual([]);
  });
}

test('What works here: the switch does not slide when reduced motion is asked for', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?show=works');
  await page.getByRole('button', { name: 'What works here' }).click();
  await expect(page.getByRole('switch').first()).toBeVisible();
  expect(await page.evaluate(moving)).toEqual([]);
});
