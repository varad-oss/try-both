import { expect, it } from 'vitest';
import { call, handlers, who, type Req } from '../../src/entry/resolver';
import type { Ctx } from '../../src/service/context';
import { fail, good, world } from '../helpers';
import { PAGE_FUNCTIONS } from '../../src/core/functions';

const onItem = (me: string, issueId: string, payload: unknown = {}, project = '10001'): Req =>
  ({ payload, context: { accountId: me, timezone: 'UTC', extension: { issue: { id: issueId }, project: { id: project } } } });
const onPage = (me: string, payload: unknown = {}, project = '10001'): Req =>
  ({ payload, context: { accountId: me, extension: { project: { id: project } } } });
const table = (w: ReturnType<typeof world>, change?: (c: Ctx) => Ctx) => handlers((me) => (change ? change(w.as(me)) : w.as(me)));

it('takes who is asking from the context, never from the payload', async () => {
  const w = world(); const t = await w.draft(good);
  expect(who(onPage('ravi', { accountId: 'owner' }))).toBe('ravi');
  expect(await call(table(w), 'startTest', onPage('ravi', { testId: t.id, accountId: 'owner' }))).toMatchObject({ ok: false, say: 'Only project admins can start a test. Save it as a draft and ask one of them.' });
  expect(await call(table(w), 'getPanel', { payload: {}, context: {} } as Req)).toMatchObject({ ok: false });
});
it('a person who may not manage cannot start, stop, decide or delete by calling the function directly', async () => {
  const w = world(); const f = await w.finished(good); const d = await w.draft(good);
  const tab = table(w);
  for (const [name, payload] of [['startTest', { testId: d.id }], ['stopTest', { testId: f.id }], ['decide', { testId: f.id, choice: 'A', showOnNew: true }], ['deleteTest', { testId: f.id }], ['drawMore', { testId: f.id, count: 24 }]] as const) {
    expect(await call(tab, name, onPage('ravi', payload))).toMatchObject({ ok: false, say: expect.stringMatching(/admins/) });
  }
  expect(await w.store.get(`test:${f.id}`)).toMatchObject({ status: 'ended' });
});
it('refuses a test from another project', async () => {
  const w = world(); const t = await w.running(good);
  expect(await call(table(w), 'stopTest', onPage('owner', { testId: t.id }, '10002'))).toEqual({ ok: false, say: 'This test no longer exists.' });
  expect(await call(table(w), 'getRev', onPage('mina', { testId: t.id }, '10002'))).toEqual({ ok: false, say: 'This test no longer exists.' });
});
it('acts on the item in the context, never on an item named in the payload', async () => {
  const w = world(); await w.running(good); const mine = w.newItem(), other = w.newItem();
  const r = await call(table(w), 'draw', onItem('ravi', mine.id, { expected: 60, itemId: other.id }));
  expect(r).toMatchObject({ ok: true, data: { state: 'yours' } });
  expect(await w.store.get(`item:${other.id}`)).toBeUndefined();
  expect(await w.store.get(`item:${mine.id}`)).toMatchObject({ n: 0 });
});
it('gives a plain sentence for a function that does not exist', async () => {
  const w = world();
  expect(await call(table(w), 'dropTables', onPage('ravi'))).toEqual({ ok: false, say: 'Try Both cannot do that.' });
  expect(await call(table(w), 'constructor', onPage('ravi'))).toEqual({ ok: false, say: 'Try Both cannot do that.' });
});
it('lets the request for consent through unchanged', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const consent = Object.assign(new Error('Authentication Required'), { name: 'NEEDS_AUTHENTICATION_ERR' });
  const tab = table(w, (c) => ({ ...c, jira: { ...c.jira, item: async () => { throw consent; } } }));
  await expect(call(tab, 'getPanel', onItem('ravi', item.id))).rejects.toBe(consent);
});
it('turns any other failure into a kind sentence that gives nothing away', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const tab = table(w, (c) => ({ ...c, store: { ...c.store, get: async () => { throw new Error('secret internals 12345'); } } }));
  const r = await call(tab, 'draw', onItem('ravi', item.id, { expected: 60 }));
  expect(r).toEqual({ ok: false, say: "Couldn't save that. Your tap is still here." });
});
it('says a failed read could not load, not that a tap was lost', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  const tab = table(w, (c) => ({ ...c, store: { ...c.store, get: async () => { throw new Error('secret internals 12345'); } } }));
  const loadFailed = { ok: false, say: "Couldn't load this. Nothing is lost." };
  expect(await call(tab, 'getPanel', onItem('ravi', item.id))).toEqual(loadFailed);
  expect(await call(tab, 'getTest', onPage('mina', { testId: t.id }))).toEqual(loadFailed);
  expect(await call(tab, 'listTests', onPage('mina'))).toEqual(loadFailed);
});
it('rebuilds the summary after a change, so the page follows along', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  const tab = table(w);
  const before = await call(tab, 'getRev', onPage('mina', { testId: t.id }));
  await call(tab, 'draw', onItem('ravi', item.id, { expected: 60 }));
  const after = await call(tab, 'getRev', onPage('mina', { testId: t.id }));
  expect(after.ok && before.ok && (after.data as number) > (before.data as number)).toBe(true);
});
it('plays a whole piece through the functions, and the way reaches only its maker', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  const tab = table(w);
  const r = await call(tab, 'draw', onItem('ravi', item.id, { expected: 60 }));
  const name = r.ok && 'name' in (r.data as object) ? (r.data as { name: string }).name : fail();
  expect([t.ways.A.name, t.ways.B.name]).toContain(name);
  expect(await call(tab, 'handOver', onItem('ravi', item.id, { minutes: 45, to: 'asha', comment: true }))).toMatchObject({ ok: true, data: { state: 'waiting', maker: true } });
  const asha = await call(tab, 'getPanel', onItem('asha', item.id));
  expect(JSON.stringify(asha)).not.toContain(name);
  expect(await call(tab, 'answer', onItem('asha', item.id, { use: 'fixed', minutes: 20 }))).toMatchObject({ ok: true, data: { state: 'done' } });
});
it('returns a test without its seed', async () => {
  const w = world(); const d = await w.draft(good);
  const r = await call(table(w), 'startTest', onPage('owner', { testId: d.id }));
  expect(r).toMatchObject({ ok: true, data: { id: d.id, status: 'running' } });
  expect(JSON.stringify(r)).not.toContain(d.seed);
});
it('saves a draft from the page, with errors by field', async () => {
  const w = world();
  expect(await call(table(w), 'saveDraft', onPage('ravi', { draft: { ...good, question: 'AI?' } }))).toMatchObject({ ok: false, errors: { question: 'Use at least 5 characters.' } });
  const r = await call(table(w), 'saveDraft', onPage('ravi', { draft: good }));
  expect(r).toMatchObject({ ok: true, data: { status: 'draft', question: good.question } });
  expect(JSON.stringify(r)).not.toMatch(/seed/);
});
it('counts the work of the last 28 days for the planning form', async () => {
  const w = world();
  w.newItem(); w.newItem(); w.newItem({ type: '10043' });
  expect(await call(table(w), 'countRecent', onPage('mina', { workTypeId: '10042', label: '' }))).toEqual({ ok: true, data: { count: 2 } });
  expect(await call(table(w), 'workTypes', onPage('mina'))).toEqual({ ok: true, data: [{ id: '10042', name: 'Brief' }, { id: '10043', name: 'Task' }] });
});
it('serves the page its list of tests and one test, as the person in the context', async () => {
  const w = world(); const t = await w.running(good);
  expect(await call(table(w), 'listTests', onPage('mina'))).toMatchObject({ ok: true, data: { tests: [{ id: t.id, status: 'running' }], may: { manage: false, create: true } } });
  const r = await call(table(w), 'getTest', onPage('mina', { testId: t.id }));
  expect(r).toMatchObject({ ok: true, data: { test: { id: t.id }, may: { manage: false, create: true } } });
  expect(JSON.stringify(r)).not.toContain(t.seed);
});
it('takes a guess from the page, where there is no item', async () => {
  const w = world(); const t = await w.running(good);
  expect(await call(table(w), 'guess', onPage('mina', { testId: t.id, way: 'B' }))).toEqual({ ok: true, data: null });
  expect(await w.store.get(`guess:${t.id}:mina`)).toMatchObject({ way: 'B' });
});
it('has every function the page knows of', () => {
  const fns = table(world()).fns;
  for (const name of PAGE_FUNCTIONS) expect(fns.has(name), name).toBe(true);
});
