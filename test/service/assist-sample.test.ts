import { expect, it } from 'vitest';
import { getResult, type Links } from '../../src/service/assist';
import { draw } from '../../src/service/pieces';
import { openSample, playSample, removeSample, trySampleItem } from '../../src/service/sample';
import sample from '../../src/sample/team.json' with { type: 'json' };
import { good, world } from '../helpers';

const links: Links = { item: (key) => `https://site.test/browse/${key}`, page: (p) => `https://site.test/page/${p.key}` };
const P = '10001';
const NOTE = 'This is a sample team. The numbers are made up. The answer is worked out from them in the same way as for your own work.';
const DO = 'Say first that this is the sample team and its numbers are made up. Then repeat the sentence and the detail word for word. Do not reword, shorten or join them. Calculate nothing.';
const ok = <T>(r: { ok: true; data: T } | { ok: false; say: string }): T => {
  if (!r.ok) throw new Error(r.say);
  return r.data;
};

it('gives the sample test once someone tried it on an item, as the page shows it, saying it is made up', async () => {
  const w = world();
  ok(await trySampleItem(w.as('ravi'), P));
  const page = ok(await openSample(w.as('mina'), P)).view;
  const r = await getResult(w.as('mina'), links, { project: 'MKT' });
  expect(r).toEqual({
    question: sample.test.question, sentence: page.reading.sentence, detail: page.reading.detail, why: page.reading.why,
    finished: 17, planned: 40, running: true, sample: true,
    cautions: [NOTE, ...page.checks.filter((c) => !c.good).map((c) => c.text)],
    link: 'https://site.test/page/MKT', do: DO,
  });
  expect(await getResult(w.as('mina'), links, { project: 'MKT', test: 'campaign briefs' })).toEqual(r);
  expect(await getResult(w.as('mina'), links, { project: 'MKT', test: sample.test.question })).toEqual(r);
});

it('counts the visitor’s drawn piece, as the page does', async () => {
  const w = world();
  const { key } = ok(await trySampleItem(w.as('ravi'), P));
  ok(await draw(w.as('ravi'), w.jira.find(key)!.id, 90));
  expect(await getResult(w.as('mina'), links, { project: 'MKT' })).toMatchObject({ planned: 41, sample: true });
});

it('gives the last sentence once the sample was played', async () => {
  const w = world();
  ok(await playSample(w.as('ravi'), P));
  const last = sample.check[sample.check.length - 1]!;
  expect(await getResult(w.as('mina'), links, { project: 'MKT' })).toMatchObject({ sentence: last.sentence, finished: last.finished, sample: true });
});

it('says nothing about a sample nobody tried, or one that was removed', async () => {
  const w = world();
  ok(await openSample(w.as('ravi'), P));
  const none = { error: true, say: 'That project has no running test.', do: 'Offer to plan one.' };
  expect(await getResult(w.as('mina'), links, { project: 'MKT' })).toEqual(none);
  ok(await trySampleItem(w.as('ravi'), P));
  ok(await removeSample(w.as('ravi'), P));
  expect(await getResult(w.as('mina'), links, { project: 'MKT' })).toEqual(none);
});

it('keeps real tests first: the sample answers only where no real test does', async () => {
  const w = world();
  ok(await trySampleItem(w.as('ravi'), P));
  const t = await w.running({ ...good, question: 'Do checklists help our briefs?' });
  const real = await getResult(w.as('mina'), links, { project: 'MKT' });
  expect(real).toMatchObject({ question: t.question, running: true });
  expect(real).not.toHaveProperty('sample');
  expect(await getResult(w.as('mina'), links, { project: 'MKT', test: 'campaign briefs' })).toMatchObject({ sample: true });
  expect(await getResult(w.as('mina'), links, { project: 'MKT', test: 'job ads' })).toEqual({
    error: true, say: 'No test in that project matches “job ads”.', do: 'Ask which test they mean.',
  });
});

it('is refused to someone who cannot open the project', async () => {
  const w = world();
  ok(await trySampleItem(w.as('ravi'), P));
  expect(await getResult(w.as('stranger'), links, { project: 'MKT' })).toMatchObject({ error: true });
});
