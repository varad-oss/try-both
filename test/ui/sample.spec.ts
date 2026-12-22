import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const END = '“We outline, Rovo fills it in” is probably quicker for the team, about 9 in 10 sure.';

test('reaches the turning point from the first visit in two clicks', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await expect(page.getByText('This is a sample team.')).toBeVisible();
  await expect(page.getByText('Day 9. 17 of 40 briefs finished.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Leaning to “Rovo drafts, we fix it”, about 3 in 4 sure.' })).toBeVisible();
  await expect(page.getByText('Spring service offer')).toHaveCount(0); // titles show on hover, not as text
  await page.getByRole('button', { name: 'Play the next two weeks' }).click();
  await expect(page.getByRole('heading', { name: END })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('main .top .quiet')).toHaveText(/39 of 40 briefs finished\./);
  await expect(page.getByText('This is a sample team.')).toBeVisible();
});

test('can be paused, go on, and be skipped to the end', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await page.getByRole('button', { name: 'Play the next two weeks' }).click();
  const pause = page.getByRole('button', { name: 'Pause' });
  await pause.click();
  const line = page.locator('main .top .quiet');
  const at = await line.textContent();
  await page.waitForTimeout(1000);
  await expect(line).toHaveText(at!);
  await expect(page.getByRole('button', { name: 'Go on' })).toBeFocused();
  await page.getByRole('button', { name: 'Skip to the end' }).click();
  await expect(page.getByRole('heading', { name: END })).toBeVisible();
  await expect(page.getByRole('status').last()).toContainText(END);
});

test('makes a sample item to try, and says where it is', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await page.getByRole('button', { name: 'Try it on a work item' }).click();
  await expect(page.getByText('Made MKT-41. Open it and play both roles: draw, hand it to yourself, and answer.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open MKT-41' })).toBeVisible();
});

test('removing the sample goes back to the first visit', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await page.getByRole('button', { name: 'Remove the sample' }).click();
  await expect(page.getByRole('button', { name: 'See it with a sample team' })).toBeVisible();
});

test('the sample has no accessibility violations, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/?show=empty');
    await page.getByRole('button', { name: 'See it with a sample team' }).click();
    await expect(page.getByText('Day 9.', { exact: false })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  }
});

test('a project with tests still reaches the sample from its list', async ({ page }) => {
  await page.goto('/?show=list');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await expect(page.getByText('This is a sample team.')).toBeVisible();
});

test('keeps keyboard focus on the main button as it changes', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await page.getByRole('button', { name: 'Play the next two weeks' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
  await expect(page.getByRole('status').last()).toHaveText('Playing the next two weeks.');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Go on' })).toBeFocused();
  await page.getByRole('button', { name: 'Skip to the end' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Play again' })).toBeFocused();
});

test('keeps focus when the play ends by itself, and says what was made', async ({ page }) => {
  await page.goto('/?show=empty');
  await page.getByRole('button', { name: 'See it with a sample team' }).click();
  await page.getByRole('button', { name: 'Play the next two weeks' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Play again' })).toBeFocused({ timeout: 15_000 });
  await expect(page.locator('#sample-said')).toHaveText('');
  await page.getByRole('button', { name: 'Try it on a work item' }).click();
  await expect(page.locator('#sample-said')).toContainText('Made MKT-41.');
});
