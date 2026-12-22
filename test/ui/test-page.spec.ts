import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { testView } from '../../src/core/page';
import { sampleAt } from '../sample/sample-at';

const finished = testView(sampleAt(40, 'ended'));

async function open(page: Page, show: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`/?show=${show}`);
  return errors;
}

test('an admin stops a running test after a question inside the page, and the page says so for good', async ({ page }) => {
  const errors = await open(page, 'running');
  await page.getByRole('button', { name: 'Stop the test' }).click();
  const ask = page.getByRole('group', { name: 'Stop the test now?' });
  await expect(ask).toBeFocused();
  await expect(ask).toContainText('Stopping early makes an answer look surer than it is.');
  await page.keyboard.press('Escape');
  await expect(ask).toHaveCount(0);
  await page.getByRole('button', { name: 'Stop the test' }).click();
  await ask.getByRole('button', { name: 'Stop the test' }).click();
  await expect(page.getByText(/^Stopped after 31 of 40, while it was ahead\. Stopping early makes an answer look surer than it is\.$/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What will you do with new briefs?' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('someone who may not manage sees no stop and no choices', async ({ page }) => {
  await open(page, 'cannot-manage');
  await expect(page.getByRole('heading', { name: /Leaning to/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Stop the test' })).toHaveCount(0);
});

test('after the end an admin chooses, can switch the panel note off, and change the choice', async ({ page }) => {
  await open(page, 'finished');
  await expect(page.getByRole('heading', { name: finished.reading.sentence })).toBeVisible();
  await page.getByRole('button', { name: 'Use “We outline, Rovo fills it in”' }).click();
  await expect(page.getByText('Use “We outline, Rovo fills it in”.')).toBeVisible();
  const sw = page.getByRole('switch', { name: 'Show on new briefs' });
  await expect(sw).toBeChecked();
  await sw.press('Space');
  await expect(sw).not.toBeChecked();
  await page.getByRole('button', { name: 'Change' }).click();
  await page.getByRole('button', { name: 'Let people choose' }).click();
  await expect(page.getByText('People choose.')).toBeVisible();
  await expect(page.getByRole('switch')).toHaveCount(0);
});

test('drawing more asks first and opens the test again', async ({ page }) => {
  await open(page, 'finished');
  await page.getByRole('button', { name: 'Draw 40 more' }).click();
  await expect(page.getByText('Draw 40 more briefs? The test opens again with the same lots. Only briefs created from now on take part.')).toBeVisible();
  await page.getByRole('button', { name: 'Draw 40 more' }).click();
  await expect(page.getByText(/^Running since 2 November\. 39 of 80 briefs finished/)).toBeVisible();
});

test('shows where the time went and what everyone expected once the test is over', async ({ page }) => {
  await open(page, 'finished');
  const went = page.getByRole('table').filter({ has: page.getByText('An average brief') });
  await expect(went.getByRole('row', { name: /Rovo drafts, we fix it/ })).toContainText('1 h 10');
  await expect(page.getByText('6 of 8 expected “Rovo drafts, we fix it” to win')).toBeVisible();
  for (const c of finished.checks) await expect(page.locator('.sure li', { hasText: c.text })).toContainText(c.good ? 'Good:' : 'Careful:');
});

test('a person who has not guessed may guess, then sees only how many did', async ({ page }) => {
  await open(page, 'guess');
  await expect(page.getByText('Which way will be quicker for the whole team, fixing included?')).toBeVisible();
  await page.getByRole('button', { name: 'Rovo drafts, we fix it' }).click();
  await expect(page.getByText('9 of you guessed which way would win. You will all see the guesses when the test ends.')).toBeVisible();
  await expect(page.getByText(/expected .* to win/)).toHaveCount(0);
});

test('copies the result in the engine’s words', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, 'finished');
  await page.getByRole('button', { name: 'Copy result' }).click();
  await expect(page.getByText('Copied.').first()).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text.startsWith(`${finished.test.question}\n\n${finished.reading.sentence}`)).toBe(true);
});

test('keeps up with new answers about every 10 seconds', async ({ page }) => {
  await page.clock.install();
  await open(page, 'live');
  const status = page.locator('main .top .quiet');
  await expect(status).toContainText('of 40 briefs finished');
  const count = async () => Number((await status.innerText()).match(/(\d+) of 40/)![1]);
  const before = await count();
  await page.clock.runFor(17_000);
  await expect.poll(count).toBeGreaterThan(before);
});

test('tells a screen reader, politely, when news arrives, and not when the page opens', async ({ page }) => {
  await page.clock.install();
  await open(page, 'live');
  const news = page.locator('#news');
  await expect(page.locator('main .top .quiet')).toContainText('of 40 briefs finished');
  await expect(news).toHaveAttribute('role', 'status');
  await expect(news).toHaveText('');
  await page.clock.runFor(17_000);
  await expect(news).toContainText(/\d+ of 40 briefs finished/);
  const sentence = await page.locator('h2.sentence').innerText();
  await expect(news).toContainText(sentence);
});

test('keeps the last good view when it cannot check for news', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-22T14:12:00') });
  await open(page, 'flaky');
  await expect(page.getByRole('heading', { name: /Leaning to/ })).toBeVisible();
  await page.clock.runFor(11_000);
  await expect(page.getByText("Couldn't check for news. Showing 14:12.")).toBeVisible();
  await expect(page.getByRole('heading', { name: /Leaning to/ })).toBeVisible();
});

test('a test with nothing drawn yet says so', async ({ page }) => {
  await open(page, 'empty');
  await page.getByRole('button', { name: 'Plan a test' }).click();
  await page.getByLabel('Question').fill('Does a checklist save fixing time?');
  await page.getByLabel('Work type').selectOption({ label: 'Story' });
  await page.getByRole('button', { name: 'With and without a checklist' }).click();
  await page.getByRole('button', { name: 'Start the test' }).click();
  await expect(page.getByText('No story has drawn its way yet. New stories will show the panel as soon as someone creates them.')).toBeVisible();
});

test('What works here keeps each answer, suggests a retest after six months, and can test again', async ({ page }) => {
  await open(page, 'works');
  await page.getByRole('button', { name: 'What works here' }).click();
  await expect(page.getByText('3 questions answered in this project. New work shows the way you chose.')).toBeVisible();
  const notes = page.getByText('Tested six months ago. Ways of working and AI tools change, so a short retest is worth it.');
  await expect(notes).toHaveCount(1);
  await expect(page.getByRole('listitem').filter({ hasText: 'Do job ads go faster' }).getByRole('button')).toHaveText('Draw 40 more');
  await page.getByRole('listitem').filter({ hasText: 'Should Rovo write' }).getByRole('button', { name: 'Test again' }).click();
  await expect(page.getByRole('heading', { name: 'Draft test' })).toBeVisible();
  await expect(page.getByLabel('Question')).toHaveValue('Should Rovo write the first draft of our campaign briefs?');
});

for (const [show, width] of [['finished', 1280], ['running', 390], ['works', 900]] as const) {
  test(`passes the accessibility check: ${show} at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, show);
    if (show === 'works') await page.getByRole('button', { name: 'What works here' }).click();
    if (show === 'running') await page.getByRole('button', { name: 'Stop the test' }).click();
    await expect(page.locator('main h1')).toBeVisible();
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
