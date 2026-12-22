import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PAGE_FUNCTIONS } from '../../src/core/functions';
import { actions } from '../../src/entry/actions';
import { call, handlers, type Req } from '../../src/entry/resolver';
import { good, world, type World } from '../helpers';

/**
 * Task 21: every function called directly by people who should get nothing from it.
 * Each row says who called, what, with which input, what should happen and what did.
 */
interface Row { who: string; fn: string; input: string; expected: string; seen: string; ok: boolean }

const snap = async (w: World): Promise<string> => {
  // The summary, its revision and when it was last checked are rebuilt from the records after any call, so they are left out.
  const keys = w.store.keys().filter((k) => !k.startsWith('sum:') && !k.startsWith('rev:') && !k.startsWith('checked:')).sort();
  return JSON.stringify(await Promise.all(keys.map(async (k) => [k, await w.store.get(k)])));
};

async function setUp() {
  const w = world();
  const t = await w.running(good);
  const mine = w.newItem(); const other = w.newItem();
  const ravi = handlers((me) => w.as(me));
  const req = (me: string, issueId: string, payload: unknown, project = '10001'): Req =>
    ({ payload, context: { accountId: me, timezone: 'UTC', extension: { issue: { id: issueId }, project: { id: project } } } });
  await call(ravi, 'draw', req('ravi', mine.id, { expected: 60 }));
  await call(ravi, 'draw', req('mina', other.id, { expected: 30 }));
  await call(ravi, 'handOver', req('mina', other.id, { minutes: 20, to: 'asha', comment: false }));
  const d = await w.draft({ ...good, workTypeId: '10043' });
  return { w, t, mine, other, d, tab: ravi, req };
}

/** A payload for each function that would work for the right person. */
const valid = (testId: string, draftId: string): Record<string, Record<string, unknown>> => ({
  guess: { testId, way: 'A' }, draw: { expected: 45 }, anotherWay: { reason: 'x' },
  handOver: { minutes: 30, to: 'asha', comment: true }, changeTime: { minutes: 20 }, answer: { use: 'fixed', minutes: 5 },
  leaveOut: { reason: 'x' }, saveDraft: { draft: good, testId: draftId }, startTest: { testId: draftId }, stopTest: { testId },
  decide: { testId, choice: 'A', showOnNew: true }, drawMore: { testId, count: 40 }, testAgain: { testId }, deleteTest: { testId },
  getRev: { testId }, getTest: { testId }, getDraft: { testId: draftId }, countRecent: { workTypeId: '10042', label: '' },
});

it('someone without rights changes nothing and learns nothing, whatever they call', async () => {
  const rows: Row[] = [];
  const { w, t, mine, other, d, tab, req } = await setUp();
  const test = await w.store.get<{ seed: string }>(`test:${t.id}`);
  const hows = [t.ways.A.how, t.ways.B.how];
  const leaks = (text: string) => [test!.seed, ...hows, 'ravi', 'mina', 'asha'].filter((s) => text.includes(s));

  const cases: [string, string, string, unknown, string][] = [];
  for (const fn of PAGE_FUNCTIONS) cases.push(['stranger', fn, mine.id, valid(t.id, d.id)[fn] ?? {}, '10001']);
  // Ravi works in project 10002 too, so the sample there is his to use; everything about MKT's tests is not.
  for (const fn of PAGE_FUNCTIONS.filter((f) => !f.includes('Sample') && !['listTests', 'workTypes', 'countRecent'].includes(f)))
    cases.push(['ravi', fn, '', valid(t.id, d.id)[fn] ?? {}, '10002']);
  for (const fn of ['anotherWay', 'handOver', 'changeTime', 'cancel', 'answer', 'leaveOut', 'putBack', 'draw'])
    cases.push(['mina', fn, mine.id, valid(t.id, d.id)[fn] ?? {}, '10001']);
  for (const fn of ['startTest', 'stopTest', 'decide', 'drawMore', 'deleteTest', 'saveDraft', 'trySampleItem'])
    cases.push(['guest', fn, '', valid(t.id, d.id)[fn] ?? {}, '10001']);

  // Text, sizes and names nobody would send from the screens.
  const fresh = w.newItem();
  for (const expected of ['60', 'abc', -5, 0, 1e9, null]) cases.push(['ravi', 'draw', fresh.id, { expected }, '10001']);
  for (const minutes of ['40', -1, 1e9]) cases.push(['ravi', 'handOver', mine.id, { minutes, to: 'asha', comment: true }, '10001']);
  cases.push(['ravi', 'handOver', mine.id, { minutes: 30, to: 'ravi', comment: true }, '10001']);
  cases.push(['ravi', 'handOver', mine.id, { minutes: 30, to: 'stranger', comment: true }, '10001']);
  for (const count of ['40', 7, -40, 1e6]) cases.push(['owner', 'drawMore', '', { testId: t.id, count }, '10001']);
  cases.push(['owner', 'decide', '', { testId: t.id, choice: 'C' }, '10001']);
  cases.push(['asha', 'answer', other.id, { use: 'hacked', minutes: 5 }, '10001']);
  cases.push(['asha', 'answer', other.id, { use: 'fixed', minutes: 'five' }, '10001']);
  cases.push(['ravi', 'guess', '', { testId: t.id, way: 'C' }, '10001']);
  cases.push(['ravi', 'getTest', '', { testId: '../test:x' }, '10001']);
  cases.push(['ravi', 'nosuch', '', {}, '10001']);

  for (const [who, fn, item, payload, project] of cases) {
    const before = await snap(w);
    const r = await call(tab, fn, req(who, item, { ...(payload as object), accountId: 'owner' }, project));
    const text = JSON.stringify(r);
    const changed = (await snap(w)) !== before;
    const leaked = leaks(text);
    const fine = !changed && leaked.length === 0 && (r.ok === false || text.length < 400);
    rows.push({ who, fn, input: `${project}${item ? ` item ${item}` : ''}`, expected: 'refused, nothing stored, nothing said',
      seen: `${r.ok ? 'ok' : `refused: "${(r as { say: string }).say}"`}${changed ? ', STORE CHANGED' : ''}${leaked.length ? `, LEAKED ${leaked.join(' ')}` : ''}`, ok: fine });
  }
  writeFileSync(process.env.AUDIT_OUT ?? '/dev/null', rows.map((r) => `| ${r.who} | ${r.fn} | ${r.input} | ${r.seen} | ${r.ok ? 'pass' : 'FAIL'} |`).join('\n'));
  expect(rows.filter((r) => !r.ok)).toEqual([]);
});

it('the five assistant tools give someone without rights nothing, and change nothing', async () => {
  const { w, t, mine, other } = await setUp();
  const a = actions(w.as, (base, p) => `${base}/page/${p.key}`);
  const test = await w.store.get<{ seed: string }>(`test:${t.id}`);
  const secrets = [test!.seed, t.ways.A.how, t.ways.B.how, t.ways.A.name, t.ways.B.name, 'ravi', 'mina', 'asha'];
  const asStranger = { principal: { accountId: 'stranger' } };
  const before = await snap(w);
  const said = [
    await a.getWay({ item: mine.key }, asStranger),
    await a.getWay({ item: other.key }, asStranger),
    await a.start({ item: mine.key, expectedMinutes: 30 }, asStranger),
    await a.start({ item: w.newItem().key, expectedMinutes: 30, accountId: 'ravi' }, asStranger),
    await a.result({ project: 'MKT', question: '' }, asStranger),
    await a.result({ project: 'MKT', question: t.id }, asStranger),
    await a.whatWorks({ project: 'MKT' }, asStranger),
    await a.plan({ project: 'MKT', question: 'q', workType: 'Brief', wayA: 'a', wayB: 'b' }, asStranger),
  ];
  expect(await snap(w)).toBe(before);
  for (const r of said) {
    expect(r).toMatchObject({ error: true });
    for (const s of secrets) expect(JSON.stringify(r)).not.toContain(s);
  }
});
