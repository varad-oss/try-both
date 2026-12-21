import { expect, it } from 'vitest';
import { call, handlers, type Req } from '../../src/entry/resolver';
import { handOver, takeOver } from '../../src/service/life';
import { draw } from '../../src/service/pieces';
import { good, world } from '../helpers';

const onItem = (me: string, issueId: string, payload: unknown = {}): Req =>
  ({ payload, context: { accountId: me, timezone: 'UTC', extension: { issue: { id: issueId }, project: { id: '10001' } } } });

it('says so when the hand-over counts but the comment could not be added', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  const ctx = w.as('ravi');
  const r = await handOver({ ...ctx, jira: { ...ctx.jira, comment: async () => false } }, item.id, w.hand('asha', 30));
  expect(r).toMatchObject({ ok: true, note: 'Handed over. The comment could not be added, so tell Asha yourself.' });
  const quiet = w.newItem(); await draw(w.as('ravi'), quiet.id, 60);
  expect(await handOver(w.as('ravi'), quiet.id, w.hand('asha', 30))).not.toHaveProperty('note');
});
it('the panel passes the note on with the new view', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  const tab = handlers((me) => { const c = w.as(me); return { ...c, jira: { ...c.jira, comment: async () => false } }; });
  const r = await call(tab, 'handOver', onItem('ravi', item.id, { minutes: 30, to: 'asha', comment: true }));
  expect(r).toMatchObject({ ok: true, data: { state: 'waiting' }, note: 'Handed over. The comment could not be added, so tell Asha yourself.' });
});
it('taking a piece over counts as having seen a way, so no guess comes after', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('mina'), item.id, 60);
  expect((await takeOver(w.as('ravi'), item.id)).ok).toBe(true);
  expect(await w.store.get(`guess:${t.id}:ravi`)).toMatchObject({ skipped: true });
});
it('a change that was saved reads as saved, even when rebuilding the summary fails afterwards', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const tab = handlers((me) => {
    const c = w.as(me);
    return { ...c, store: { ...c.store, set: async (k: string, v: unknown) => { if (k.startsWith('sum:')) throw new Error('store busy'); return c.store.set(k, v); } } };
  });
  const r = await call(tab, 'draw', onItem('ravi', item.id, { expected: 60 }));
  expect(r).toMatchObject({ ok: true, data: { state: 'yours' } });
});
