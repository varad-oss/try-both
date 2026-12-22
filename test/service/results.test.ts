import { expect, it } from 'vitest';
import { drawLots } from '../../src/engine/index';
import { draw } from '../../src/service/pieces';
import { answer, handOver } from '../../src/service/life';
import { decide, deleteTest, drawMore, rebuild, stopTest, summary, testAgain } from '../../src/service/results';
import { saveDraft, startTest } from '../../src/service/tests';
import { fail, good, sample, world } from '../helpers';

it('plays the sample team to the same sentences as the engine', async () => {
  const w = world(); const testId = await w.playSample(40);
  const s = await summary(w.as('mina'), testId);
  expect(s.judgement.sentence).toBe(sample.check.at(-1)!.sentence);
  expect(s.judgement.detail).toBe(sample.check.at(-1)!.detail);
});
it('plays every step of the sample to the engine\'s words', async () => {
  for (const step of sample.check) {
    const w = world(); const testId = await w.playSample(step.drawn);
    const s = await summary(w.as('mina'), testId);
    expect([s.judgement.verdict, s.judgement.sentence, s.judgement.detail, s.judgement.why]).toEqual([step.verdict, step.sentence, step.detail, step.why]);
    expect(s.progress.finished).toBe(step.finished);
  }
});
it('drawing more goes on with the same lots', async () => {
  const w = world(); const t = await w.finished(good);
  await drawMore(w.as('owner'), t.id, 40);
  expect((await w.lots(t.id)).slice(0, 40)).toEqual(drawLots(t.seed, 40));
  expect(await w.lots(t.id)).toHaveLength(80);
});
it('deletes everything', async () => {
  const w = world(); const t = await w.finished(good);
  await deleteTest(w.as('owner'), t.id);
  expect(w.store.keys().filter((k) => k.includes(t.id))).toEqual([]);
});

it('deleting a test takes the panel off its drawn items, as no test covers them any more', async () => {
  const w = world(); const t = await w.running(good);
  const a = w.newItem(); const b = w.newItem();
  await draw(w.as('ravi'), a.id, 60); await draw(w.as('ravi'), b.id, 30);
  expect([...w.jira.drawn].sort()).toEqual([a.id, b.id].sort());
  await deleteTest(w.as('owner'), t.id);
  expect([...w.jira.drawn]).toEqual([]);
});

it('ends by itself when the last lot is settled', async () => {
  const w = world(); const t = await w.finished(good);
  expect(t).toMatchObject({ status: 'ended', ended: { how: 'complete', finished: 40 } });
  expect(w.jira.published.at(-1)).toEqual([]);
  expect(await w.store.get(`kind:10001:10042`)).toBeUndefined();
});
it('keeps the answer still once a stopped test has ended', async () => {
  const w = world(); const t = await w.running(good);
  const item = w.newItem(); await draw(w.as('ravi'), item.id, 60);
  await stopTest(w.as('owner'), t.id);
  const first = await summary(w.as('mina'), t.id);
  w.later({ days: 30 });
  const later = await rebuild(w.as('mina'), t.id);
  expect(later.progress).toEqual(first.progress);
  expect(later.judgement).toEqual(first.judgement);
});
it('stopping before the engine offered it is ended as stopped', async () => {
  const w = world(); const testId = await w.playSample(36);
  expect((await summary(w.as('owner'), testId)).judgement.canStop).toBe(false);
  expect(await stopTest(w.as('owner'), testId)).toMatchObject({ ok: true, data: { ended: { how: 'stopped', finished: 35 } } });
});
it('stopping when the engine offered it is ended as sure', async () => {
  const w = world(); const t = await w.running(good);
  for (const p of await w.drawMany(24)) {
    await handOver(w.as('ravi'), p.issueId, w.hand('asha', p.way === 'A' ? 240 : 30));
    await answer(w.as('asha'), p.issueId, { use: 'asis', minutes: 0 });
  }
  expect((await summary(w.as('owner'), t.id)).judgement.canStop).toBe(true);
  expect(await stopTest(w.as('owner'), t.id)).toMatchObject({ ok: true, data: { ended: { how: 'sure', finished: 24 } } });
});
it('rebuilds a summary older than two minutes, and not before', async () => {
  const w = world(); const t = await w.running(good);
  const a = await summary(w.as('mina'), t.id);
  const item = w.newItem(); await draw(w.as('ravi'), item.id, 60);
  expect((await summary(w.as('mina'), t.id)).rev).toBe(a.rev);
  w.later({ minutes: 3 });
  const b = await summary(w.as('mina'), t.id);
  expect(b.rev).toBe(a.rev + 1);
  expect(b.progress).toEqual({ finished: 0, open: 1, missing: 0, toDraw: 39 });
  expect(await w.store.get(`rev:${t.id}`)).toBe(b.rev);
});
it('a decided way shows on new items until a new test of that kind starts', async () => {
  const w = world(); const t = await w.finished(good);
  expect((await decide(w.as('ravi'), t.id, 'B', true)).ok).toBe(false);
  expect(await decide(w.as('owner'), t.id, 'B', true)).toMatchObject({ ok: true, data: { decision: { choice: 'B', showOnNew: true } } });
  expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: w.now() }]);
  expect(await w.store.get('tip:10001:10042')).toBe(t.id);
  const again = await testAgain(w.as('ravi'), t.id);
  const next = again.ok ? again.data : fail();
  expect(next).toMatchObject({ status: 'draft', question: t.question, ways: t.ways });
  expect(next.id).not.toBe(t.id);
  w.later({ hours: 1 });
  await startTest(w.as('owner'), next.id);
  expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: w.now() }]);
  expect(await w.store.get('tip:10001:10042')).toBeUndefined();
});
it('lets people choose, and then shows nothing on new items', async () => {
  const w = world(); const t = await w.finished(good);
  await decide(w.as('owner'), t.id, 'free', true);
  expect(w.jira.published.at(-1)).toEqual([]);
});
it('a decision needs an ended test', async () => {
  const w = world(); const t = await w.running(good);
  expect(await decide(w.as('owner'), t.id, 'A', true)).toMatchObject({ ok: false });
});
it('drawing more opens the test again for items created from now', async () => {
  const w = world(); const t = await w.finished(good);
  const before = w.newItem();
  w.later({ minutes: 1 });
  expect(await drawMore(w.as('owner'), t.id, 24)).toMatchObject({ ok: true, data: { status: 'running', planned: 64, resumedAt: w.now() } });
  expect((await draw(w.as('ravi'), before.id, 60)).ok).toBe(false);
  expect(await draw(w.as('ravi'), w.newItem().id, 60)).toMatchObject({ ok: true, data: { n: 40, way: drawLots(t.seed, 64)[40] } });
  expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: w.now() }]);
});
it('drawing more is refused while another test of that kind runs', async () => {
  const w = world(); const t = await w.finished(good);
  await w.running({ ...good, question: 'Is one reviewer enough?' });
  expect(await drawMore(w.as('owner'), t.id, 24)).toMatchObject({ ok: false, say: expect.stringContaining('is already being tested') });
});
it('only admins delete a test, and a deleted test frees its kind', async () => {
  const w = world(); const t = await w.running(good);
  const item = w.newItem(); await draw(w.as('ravi'), item.id, 60);
  expect((await deleteTest(w.as('ravi'), t.id)).ok).toBe(false);
  expect((await deleteTest(w.as('owner'), t.id)).ok).toBe(true);
  expect(w.store.keys().filter((k) => k.includes(t.id) || k.startsWith('kind:') || k === `item:${item.id}`)).toEqual([]);
  expect(w.jira.published.at(-1)).toEqual([]);
  const d = await saveDraft(w.as('ravi'), '10001', good);
  expect(await startTest(w.as('owner'), d.ok ? d.data.id : fail())).toMatchObject({ ok: true });
});
it('a full answer moves the summary when rebuilt', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  await handOver(w.as('ravi'), item.id, w.hand('asha', 45));
  await answer(w.as('asha'), item.id, { use: 'asis', minutes: 0 });
  expect((await rebuild(w.as('asha'), t.id)).progress).toEqual({ finished: 1, open: 0, missing: 0, toDraw: 39 });
});
it('a rebuild that finds nothing new writes only when it checked, so open pages do not reload', async () => {
  const w = world(); const t = await w.running(good);
  const item = w.newItem(); await draw(w.as('ravi'), item.id, 60);
  const a = await rebuild(w.as('mina'), t.id);
  w.later({ minutes: 3 });
  const ctx = w.as('mina');
  const writes: string[] = [];
  const set = ctx.store.set.bind(ctx.store);
  const counted = { ...ctx, store: { ...ctx.store, set: async <T,>(k: string, v: T) => { writes.push(k); return set(k, v); } } };
  const b = await summary(counted, t.id);
  expect(b.rev).toBe(a.rev);
  expect(b.progress).toEqual(a.progress);
  expect(writes).toEqual([`checked:${t.id}`]);
  expect(await w.store.get(`rev:${t.id}`)).toBe(a.rev);
});
it('a quiet summary is checked once per two minutes, not on every read', async () => {
  const w = world(); const t = await w.running(good);
  const item = w.newItem(); await draw(w.as('ravi'), item.id, 60);
  await rebuild(w.as('mina'), t.id);
  w.later({ minutes: 3 });
  await summary(w.as('mina'), t.id);
  w.later({ minutes: 1 });
  const ctx = w.as('mina');
  const reads: string[] = [];
  const getMany = ctx.store.getMany.bind(ctx.store);
  const counted = { ...ctx, store: { ...ctx.store, getMany: async <T,>(ks: string[]) => { reads.push(...ks); return getMany<T>(ks); } } };
  await summary(counted, t.id);
  expect(reads.filter((k) => k.startsWith('piece:') || k.startsWith('answer:'))).toEqual([]);
});
