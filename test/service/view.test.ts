import { expect, it } from 'vitest';
import { getDraft, getTest, listTests } from '../../src/service/page';
import { guess } from '../../src/service/guesses';
import { draw } from '../../src/service/pieces';
import { stopTest, sumKeys } from '../../src/service/results';
import { answer, handOver } from '../../src/service/life';
import { good, world } from '../helpers';

it('shows a test only from its own project', async () => {
  const w = world(); const t = await w.running(good);
  expect(await getTest(w.as('ravi'), '10002', t.id)).toEqual({ ok: false, say: 'This test no longer exists.' });
  expect(await getTest(w.as('ravi'), '10001', 'tnotatest0000')).toEqual({ ok: false, say: 'This test no longer exists.' });
});

it('says what this person may do, as Jira says', async () => {
  const w = world(); const t = await w.running(good);
  const may = async (who: string) => { const r = await getTest(w.as(who), '10001', t.id); return r.ok ? r.data.may : null; };
  expect(await may('owner')).toEqual({ manage: true, create: true });
  expect(await may('ravi')).toEqual({ manage: false, create: true });
  expect(await may('guest')).toEqual({ manage: false, create: false });
});

it('tells each person their own guess and how many guessed, and the split only after the end', async () => {
  const w = world(); const t = await w.running(good);
  await guess(w.as('ravi'), t.id, 'A'); await guess(w.as('mina'), t.id, 'B'); await guess(w.as('asha'), t.id, null);
  const view = async (who: string) => { const r = await getTest(w.as(who), '10001', t.id); if (!r.ok) throw new Error(r.say); return r.data; };
  expect((await view('ravi')).guesses).toEqual({ mine: 'A', count: 2 });
  expect((await view('asha')).guesses).toEqual({ mine: 'skipped', count: 2 });
  expect((await view('tomas')).guesses).toEqual({ mine: null, count: 2 });
  expect(JSON.stringify(await view('ravi'))).not.toContain('mina');
  await stopTest(w.as('owner'), t.id);
  expect((await view('tomas')).guesses).toEqual({ mine: null, count: 2, totals: { A: 1, B: 1 } });
});

it('counts the items of the kind finished since the start, and how many of them were drawn', async () => {
  const w = world(); const t = await w.running(good);
  w.later({ hours: 1 });
  const a = w.newItem(), b = w.newItem(), c = w.newItem(); w.newItem({ type: '10043' });
  await draw(w.as('ravi'), a.id, 60); await draw(w.as('ravi'), b.id, 60);
  for (const i of [a, b, c]) w.jira.items.get(i.id)!.done = w.now();
  const r = await getTest(w.as('ravi'), '10001', t.id);
  expect(r.ok && r.data.checks).toContainEqual({ good: false, text: 'Only 2 of the 3 briefs finished since the start went through the test. The rest may be different.' });
});

it('lists the project’s tests with their status and kept sentence, and nothing more', async () => {
  const w = world(); const t = await w.running(good); const d = await w.draft({ ...good, question: 'Should we pair on reviews?' });
  const r = await listTests(w.as('ravi'), '10001');
  if (!r.ok) throw new Error(r.say);
  expect(r.data.may).toEqual({ manage: false, create: true });
  const byId = Object.fromEntries(r.data.tests.map((x) => [x.id, x]));
  expect(byId[d.id]).toMatchObject({ question: 'Should we pair on reviews?', status: 'draft', sentence: null });
  expect(byId[t.id]).toMatchObject({ question: good.question, status: 'running', one: 'brief', ways: { A: { name: good.ways.A.name } } });
  expect(typeof byId[t.id]!.sentence).toBe('string');
  expect(JSON.stringify(r.data)).not.toMatch(/seed|ravi|createdBy/);
  expect(await listTests(w.as('ravi'), '10002')).toMatchObject({ ok: true, data: { tests: [] } });
});

it('names the sticks only once the test has ended, and only what this person may open', async () => {
  const w = world(); const t = await w.running(good);
  const [a, b] = await w.drawMany(2);
  for (const p of [a!, b!]) {
    await handOver(w.as('ravi'), p.issueId, w.hand('asha', 30));
    await answer(w.as('asha'), p.issueId, { use: 'asis', minutes: 0 });
  }
  const view = async () => { const r = await getTest(w.as('mina'), '10001', t.id); if (!r.ok) throw new Error(r.say); return r.data; };
  expect((await view()).titles).toBeUndefined();
  await stopTest(w.as('owner'), t.id);
  w.jira.hide(b!.issueId, 'mina');
  expect((await view()).titles).toEqual({ [a!.issueId]: `Item ${a!.issueKey}` });
});

it('gives a draft back for editing to people who may plan, and only a draft', async () => {
  const w = world(); const d = await w.draft(good); const t = await w.running({ ...good, workType: { id: '10043', name: 'Task' } });
  const r = await getDraft(w.as('mina'), '10001', d.id);
  expect(r).toMatchObject({ ok: true, data: { id: d.id, status: 'draft', workType: good.workType, ways: good.ways } });
  expect(JSON.stringify(r)).not.toMatch(/seed|createdBy|ravi/);
  expect(await getDraft(w.as('guest'), '10001', d.id)).toEqual({ ok: false, say: 'Only people who can create items here can plan a test.' });
  expect(await getDraft(w.as('mina'), '10001', t.id)).toEqual({ ok: false, say: 'This test has started. Its plan can no longer change.' });
  expect(await getDraft(w.as('mina'), '10002', d.id)).toEqual({ ok: false, say: 'This test no longer exists.' });
});

it('lists each test with its work type', async () => {
  const w = world(); const t = await w.running(good);
  const r = await listTests(w.as('mina'), '10001');
  expect(r.ok && r.data.tests.find((x) => x.id === t.id)?.workTypeId).toBe('10042');
});

it('lists each started test with the engine’s verdict and its size', async () => {
  const w = world(); const t = await w.running(good); const d = await w.draft({ ...good, workType: { id: '10043', name: 'Task' } });
  const r = await listTests(w.as('mina'), '10001');
  const rows = r.ok ? r.data.tests : [];
  expect(rows.find((x) => x.id === t.id)).toMatchObject({ verdict: 'too-early', planned: 40 });
  expect(rows.find((x) => x.id === d.id)?.verdict).toBeUndefined();
});

it('rebuilds a summary kept by an older version instead of trusting its shape', async () => {
  const w = world(); const t = await w.running(good);
  const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  await stopTest(w.as('owner'), t.id);
  // As phase 2 kept it: no open list, no left-out count, no shape number.
  const kept = await w.store.get<Record<string, unknown>>(sumKeys.sum(t.id));
  const { open: _o, leftOut: _l, v: _v, ...old } = kept!;
  await w.store.set(sumKeys.sum(t.id), old);
  expect((await getTest(w.as('mina'), '10001', t.id)).ok).toBe(true);
  await w.store.set(sumKeys.sum(t.id), old);
  const list = await listTests(w.as('mina'), '10001');
  expect(list.ok && list.data.tests.find((x) => x.id === t.id)?.sentence).toEqual(expect.any(String));
  expect((await w.store.get<Record<string, unknown>>(sumKeys.sum(t.id)))?.open).toEqual(expect.any(Array));
});
