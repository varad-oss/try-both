import { expect, it } from 'vitest';
import { openSample, playSample, removeSample, sampleId, SAMPLE_LABEL, trySampleItem } from '../../src/service/sample';
import { answer, handOver, takeOver } from '../../src/service/life';
import { draw } from '../../src/service/pieces';
import { getPanel } from '../../src/service/panel';
import { getTest, listTests } from '../../src/service/page';
import { rebuild } from '../../src/service/results';
import sample from '../../src/sample/team.json' with { type: 'json' };
import { good, world } from '../helpers';

const P = '10001';
const ok = <T>(r: { ok: true; data: T } | { ok: false; say: string }): T => {
  if (!r.ok) throw new Error(r.say);
  return r.data;
};

it('opens on day 9 with 17 finished, leaning the wrong way, with titles', async () => {
  const w = world();
  const s = ok(await openSample(w.as('guest'), P));
  expect(s.day).toBe(9);
  expect(s.view.progress.finished).toBe(17);
  expect(s.view.test.planned).toBe(40);
  expect(s.view.test.sample).toBe(true);
  expect(s.view.reading.sentence).toBe('Leaning to “Rovo drafts, we fix it”, about 3 in 4 sure.');
  expect(Object.values(s.titles)).toContain('New year resolution ads');
  expect(s.items).toEqual([]);
});

it('is refused to someone who cannot see the project', async () => {
  const w = world();
  expect((await openSample(w.as('guest'), '10001')).ok).toBe(true);
  expect(await openSample(w.as('guest'), '99999')).toEqual({ ok: false, say: expect.any(String) });
  expect(await openSample(w.as('stranger'), '10001')).toEqual({ ok: false, say: expect.any(String) });
  expect(await openSample(w.as('guest'), 'not a project')).toEqual({ ok: false, say: expect.any(String) });
});

it('plays the next two weeks in 23 frames, ending on the last sentence in the sample file', async () => {
  const w = world();
  const { frames } = ok(await playSample(w.as('ravi'), P));
  expect(frames).toHaveLength(23);
  expect(frames[0]!.view.progress.finished).toBe(18);
  const last = sample.check[sample.check.length - 1]!;
  expect(frames[22]!.view.reading.sentence).toBe(last.sentence);
  expect(frames[22]!.view.progress.finished).toBe(last.finished);
  expect(frames.map((f) => f.day)).toEqual([...frames.map((f) => f.day)].sort((a, b) => a - b));
  // Played once, it opens at the end.
  expect(ok(await openSample(w.as('ravi'), P)).view.reading.sentence).toBe(last.sentence);
});

it('makes one labelled sample item that one person can play as maker and next person', async () => {
  const w = world();
  const { key } = ok(await trySampleItem(w.as('ravi'), P));
  const item = w.jira.find(key)!;
  expect(item.title.startsWith('[Sample]')).toBe(true);
  expect(item.labels).toEqual([SAMPLE_LABEL]);
  expect(w.jira.drawn.has(item.id)).toBe(true);

  const start = ok(await getPanel(w.as('ravi'), item.id, 'UTC'));
  expect(start).toMatchObject({ state: 'start', sample: true });
  ok(await draw(w.as('ravi'), item.id, 60));
  w.later({ minutes: 50 });
  ok(await handOver(w.as('ravi'), item.id, { minutes: 50, to: 'mina', comment: true, timeZone: 'UTC' }));
  expect(w.jira.comments).toEqual([]);
  expect(ok(await getPanel(w.as('ravi'), item.id, 'UTC'))).toMatchObject({ state: 'answer', sample: true, note: 'In real use someone else answers.' });
  ok(await answer(w.as('ravi'), item.id, { use: 'fixed', minutes: 10 }));
  await rebuild(w.as('ravi'), sampleId(P));

  const s = ok(await openSample(w.as('ravi'), P));
  expect(s.view.progress.finished).toBe(18);
  expect(s.view.test.planned).toBe(41);
  expect(s.items).toEqual([{ key }]);
  expect(s.titles[item.id]).toBe(item.title);
  expect(ok(await getPanel(w.as('ravi'), item.id, 'UTC'))).toMatchObject({ state: 'done', finished: 18, planned: 41 });
  // Playing on keeps the visitor's piece.
  const { frames } = ok(await playSample(w.as('ravi'), P));
  expect(frames[22]!.view.progress.finished).toBe(40);
});

it('keeps the sample out of real tests and lists', async () => {
  const w = world(); const t = await w.running({ ...good, workTypeId: '10043' });
  const { key } = ok(await trySampleItem(w.as('ravi'), P));
  const item = w.jira.find(key)!;
  expect(item.workTypeId).toBe('10043');
  ok(await draw(w.as('ravi'), item.id, 30));
  expect(await w.pieces(t.id)).toEqual([]);
  expect(ok(await listTests(w.as('owner'), P)).tests.map((r) => r.id)).toEqual([t.id]);
  expect((await getTest(w.as('owner'), P, sampleId(P))).ok).toBe(false);
});

it('removes every key and item it made', async () => {
  const w = world();
  const { key } = ok(await trySampleItem(w.as('owner'), P));
  const item = w.jira.find(key)!;
  ok(await draw(w.as('owner'), item.id, 60));
  ok(await handOver(w.as('owner'), item.id, { minutes: 50, to: 'owner', comment: false, timeZone: 'UTC' }));
  ok(await answer(w.as('owner'), item.id, { use: 'asis', minutes: 0 }));
  await rebuild(w.as('owner'), sampleId(P));
  await playSample(w.as('owner'), P);
  const r = await removeSample(w.as('owner'), P);
  expect(r).toEqual({ ok: true, data: { left: [] } });
  expect(await w.store.list('')).toEqual([]);
  expect(w.jira.find(key)).toBeUndefined();
  expect(ok(await openSample(w.as('owner'), P)).items).toEqual([]);
});

it('leaves no guess behind when someone else takes a sample item over', async () => {
  const w = world();
  const { key } = ok(await trySampleItem(w.as('ravi'), P));
  const item = w.jira.find(key)!;
  ok(await draw(w.as('ravi'), item.id, 60));
  ok(await takeOver(w.as('mina'), item.id));
  ok(await removeSample(w.as('owner'), P));
  expect(await w.store.list('')).toEqual([]);
});

it('tells a person who may not delete items which ones to delete, and still clears the rest', async () => {
  const w = world();
  const { key } = ok(await trySampleItem(w.as('ravi'), P));
  const item = w.jira.find(key)!;
  ok(await draw(w.as('ravi'), item.id, 60));
  const r = await removeSample(w.as('ravi'), P);
  expect(r).toEqual({ ok: true, data: { left: [key] }, note: `Delete ${key} yourself, or ask someone who may delete work items.` });
  expect(await w.store.list('')).toEqual([]);
  expect(w.jira.find(key)).toBeDefined();
  expect(w.jira.drawn.has(item.id)).toBe(false);
});

it('asks for rights: a guest may watch but not make or remove sample items', async () => {
  const w = world();
  expect((await trySampleItem(w.as('guest'), P)).ok).toBe(false);
  expect((await removeSample(w.as('guest'), P)).ok).toBe(false);
});
