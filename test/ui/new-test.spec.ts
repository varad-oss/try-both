import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function plan(page: Page, show = 'empty') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`/?show=${show}`);
  await page.getByRole('button', { name: 'Plan a test' }).click();
  await expect(page.getByRole('heading', { name: 'New test' })).toBeVisible();
  return errors;
}

test('goes from an empty form to a saved draft by keyboard alone', async ({ page }) => {
  const errors = await plan(page);
  await expect(page.getByLabel('Question')).toBeFocused();
  await page.keyboard.type('Should Rovo write the first draft of our campaign briefs?');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Work type')).toBeFocused();
  await expect(page.getByRole('option', { name: 'Brief' })).toBeAttached();
  await page.keyboard.press('b'); // Typing a letter picks the first type that starts with it.
  await expect(page.getByText('This project started 56 briefs in the last 4 weeks. That is about 14 a week.')).toBeVisible();
  await page.keyboard.press('Tab'); // label
  await page.keyboard.press('Tab'); // change the words
  await page.keyboard.press('Tab'); // first starting point
  await expect(page.getByRole('button', { name: 'Two ways of using Rovo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('One way', { exact: true })).toHaveValue('Rovo drafts, we fix it');
  await page.getByRole('button', { name: 'Save as a draft' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Should Rovo write the first draft of our campaign briefs?')).toBeVisible();
  await expect(page.getByText('Draft', { exact: false }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('lists what needs a look at the top, links each line to its field, and keeps what was typed', async ({ page }) => {
  await plan(page);
  await page.getByLabel('Question').fill('Why');
  await page.getByRole('button', { name: 'Start the test' }).click();
  const list = page.getByRole('alert');
  await expect(list).toBeFocused();
  await expect(list.getByRole('link', { name: 'Question: Use at least 5 characters.' })).toBeVisible();
  await expect(list.getByRole('link', { name: 'Work type: Choose a work type.' })).toBeVisible();
  // The same words stand beside the field.
  await expect(page.locator('#question-error')).toHaveText('Use at least 5 characters.');
  await list.getByRole('link', { name: 'Work type: Choose a work type.' }).click();
  await expect(page.getByLabel('Work type')).toBeFocused();
  await expect(page.getByLabel('Question')).toHaveValue('Why');
});

test('keeps typed text after a reload', async ({ page }) => {
  await plan(page);
  await page.getByLabel('Question').fill('Does a checklist save fixing time?');
  await page.reload();
  await page.getByRole('button', { name: 'Plan a test' }).click();
  await expect(page.getByLabel('Question')).toHaveValue('Does a checklist save fixing time?');
});

test('shows odd names as typed, in the form and in the preview', async ({ page }) => {
  await plan(page);
  const names = ['"Fast" & <b>loose</b>', '🚀 Rovo'];
  await page.getByLabel('One way', { exact: true }).fill(names[0]!);
  await page.getByLabel('The other way').fill(names[1]!);
  await page.getByLabel('Question').fill('Donaudampfschifffahrtsgesellschaftskapitän');
  await expect(page.getByLabel('One way', { exact: true })).toHaveValue(names[0]!);
  await expect(page.locator('.preview')).toContainText('Donaudampfschifffahrtsgesellschaftskapitän');
  await expect(page.locator('b', { hasText: 'loose' })).toHaveCount(0);
  const width = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(width).toBe(true);
});

test('gives the hint about “with” and “without” only when a way leaves AI out', async ({ page }) => {
  await plan(page);
  const hint = page.getByText('Two ways of using AI work better than “with” against “without”.');
  await expect(hint).toHaveCount(0);
  await page.getByLabel('The other way').fill('Without AI');
  await expect(hint).toBeVisible();
});

test('says when the work is too rare for a test', async ({ page }) => {
  await plan(page);
  await page.getByLabel('Work type').selectOption({ label: 'Task' });
  await expect(page.getByText('This project started 3 tasks in the last 4 weeks. That is too few for a test. Pick work you do more often.')).toBeVisible();
});

test('a person who may plan but not start sees why, and can still save a draft', async ({ page }) => {
  await plan(page, 'planner');
  await expect(page.getByRole('button', { name: 'Start the test' })).toHaveCount(0);
  await expect(page.getByText('Only project admins can start a test. Save it as a draft and ask one of them.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save as a draft' })).toBeVisible();
});

test('offers to open the test that already covers this work', async ({ page }) => {
  await page.goto('/?show=list');
  await page.getByRole('button', { name: 'New test' }).click();
  await page.getByLabel('Question').fill('Should Rovo write the first draft of our campaign briefs?');
  await page.getByLabel('Work type').selectOption({ label: 'Brief' });
  await page.getByRole('button', { name: 'Two ways of using Rovo' }).click();
  await page.getByRole('button', { name: 'Start the test' }).click();
  await expect(page.getByText('is already being tested')).toBeVisible();
  await page.getByRole('button', { name: 'Open it' }).click();
  await expect(page.getByRole('button', { name: 'All tests' })).toBeVisible();
});

for (const width of [390, 1280]) {
  test(`passes the accessibility check at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await plan(page);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
}

test('opens a saved draft from the list with everything in place', async ({ page }) => {
  await page.goto('/?show=list');
  await page.getByRole('button', { name: 'New test' }).click();
  await page.getByLabel('Question').fill('Does one reviewer or two catch more?');
  await page.getByLabel('Work type').selectOption({ label: 'Story' });
  await page.getByRole('button', { name: 'One reviewer or two' }).click();
  await page.getByLabel('80 stories, about 16 weeks').check();
  await page.getByRole('button', { name: 'Save as a draft' }).click();
  await page.getByRole('button', { name: /Does one reviewer or two catch more\?/ }).click();
  await expect(page.getByRole('heading', { name: 'Draft test' })).toBeVisible();
  await expect(page.getByLabel('Question')).toHaveValue('Does one reviewer or two catch more?');
  await expect(page.getByLabel('Work type')).toHaveValue('10044');
  await expect(page.getByLabel('The other way')).toHaveValue('Two reviewers');
  await expect(page.getByLabel('80 stories, about 16 weeks')).toBeChecked();
});

test('a starting point picked over typed ways can be undone', async ({ page }) => {
  await plan(page);
  await page.getByLabel('One way', { exact: true }).fill('Pair on it');
  await page.getByRole('button', { name: 'One reviewer or two' }).click();
  await expect(page.getByLabel('One way', { exact: true })).toHaveValue('One reviewer');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('One way', { exact: true })).toHaveValue('Pair on it');
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
});
