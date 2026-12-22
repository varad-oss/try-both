import { expect, test } from '@playwright/test';

/** Fixes from the review of phase 3, each seen failing first. */

test('an action keeps the page in place and focus where it was', async ({ page }) => {
  await page.goto('/?show=finished');
  await expect(page.getByRole('button', { name: 'Copy result' })).toBeVisible();
  const title = await page.locator('main h1').elementHandle();
  await page.getByRole('button', { name: 'Use “We outline, Rovo fills it in”' }).click();
  const sw = page.getByRole('switch', { name: 'Show on new briefs' });
  await sw.focus();
  await sw.press('Space');
  await expect(sw).not.toBeChecked();
  await expect(sw).toBeFocused();
  expect(await title!.evaluate((e) => e.isConnected)).toBe(true);
});

test('a refused start saves one draft, not one per try', async ({ page }) => {
  await page.goto('/?show=list');
  await page.getByRole('button', { name: 'New test' }).click();
  await page.getByLabel('Question').fill('A second test of briefs?');
  await page.getByLabel('Work type').selectOption({ label: 'Brief' });
  await page.getByRole('button', { name: 'Two ways of using Rovo' }).click();
  for (let k = 0; k < 3; k++) {
    await page.getByRole('button', { name: 'Start the test' }).click();
    await expect(page.getByText('is already being tested')).toBeVisible();
  }
  await page.getByRole('button', { name: 'All tests' }).click();
  await expect(page.getByRole('button', { name: /A second test of briefs\?/ })).toHaveCount(1);
});

test('a test just started opens even when the list has not caught up', async ({ page }) => {
  await page.goto('/?show=empty&lag');
  await page.getByRole('button', { name: 'Plan a test' }).click();
  await page.getByLabel('Question').fill('Does a checklist save fixing time?');
  await page.getByLabel('Work type').selectOption({ label: 'Story' });
  await page.getByRole('button', { name: 'With and without a checklist' }).click();
  await page.getByRole('button', { name: 'Start the test' }).click();
  await expect(page.getByText('No story has drawn its way yet.', { exact: false })).toBeVisible();
});

test('What works here has the switch for showing a chosen way on new work', async ({ page }) => {
  await page.goto('/?show=works');
  await page.getByRole('button', { name: 'What works here' }).click();
  const row = page.getByRole('listitem').filter({ hasText: 'Should Rovo write' });
  const sw = row.getByRole('switch', { name: 'Show on new briefs' });
  await expect(sw).toBeChecked();
  await sw.click();
  await expect(sw).not.toBeChecked();
  await expect(page.getByRole('listitem').filter({ hasText: 'Do job ads' }).getByRole('switch')).toHaveCount(0);
});

test('the first visit offers no button that does nothing', async ({ page }) => {
  await page.goto('/?show=empty');
  await expect(page.getByRole('button', { name: 'Plan a test' })).toBeVisible();
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await expect(page.getByText('This is a sample team.')).toBeVisible();
});

test('an average at the right end of the axis keeps its label inside the page', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto('/?show=one');
  const label = page.locator('.average span').first();
  await expect(label).toBeVisible();
  const box = await label.boundingBox();
  const lane = await page.locator('.lane').first().boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(lane!.x + lane!.width + 1);
});

test('closing the stop question puts focus back on its button', async ({ page }) => {
  await page.goto('/?show=running');
  await page.getByRole('button', { name: 'Stop the test' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Stop the test' })).toBeFocused();
});


test('changing the work type keeps words someone typed', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'Plan a test' }).click();
  await page.getByLabel('Work type').selectOption({ label: 'Story' });
  await page.getByRole('button', { name: 'Change the words' }).click();
  await page.getByLabel('One is called').fill('user story');
  await page.getByLabel('Work type').selectOption({ label: 'Task' });
  await expect(page.getByLabel('One is called')).toHaveValue('user story');
});
