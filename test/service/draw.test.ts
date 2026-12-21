import { expect, it } from 'vitest';
import { drawLots } from '../../src/engine/index';
import { draw, leaveOut, putBack } from '../../src/service/pieces';
import { deleteTest, rebuild } from '../../src/service/results';
import { fail, good, world } from '../helpers';

it('gives one way to one item, however often and by whoever it is drawn', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const r = await Promise.all([...Array(10)].map((_, i) => draw(w.as(i % 2 ? 'ravi' : 'mina'), item.id, 60)));
  const ways = r.map((x) => (x.ok ? `${x.data.n}${x.data.way}${x.data.maker}` : 'error'));
  expect(new Set(ways).size).toBe(1);
});
it('hands out exactly the planned lots, each once, to forty items at once', async () => {
  const w = world(); const t = await w.running(good);
  const items = [...Array(40)].map(() => w.newItem());
  const r = await Promise.all(items.map((i) => draw(w.as('ravi'), i.id, 60)));
  const got = r.map((x) => (x.ok ? x.data : fail())).sort((a, b) => a.n - b.n);
  expect(got.map((p) => p.n)).toEqual([...Array(40).keys()]);
  expect(got.map((p) => p.way)).toEqual(drawLots(t.seed, 40));
});
it('says so when all lots are gone, and frees the item again', async () => {
  const w = world(); await w.running(good); await w.drawMany(40);
  const extra = w.newItem();
  expect(await draw(w.as('ravi'), extra.id, 60)).toEqual({ ok: false, say: 'All 40 briefs have been drawn. This one is not part of the test.' });
  expect(await w.store.get(`item:${extra.id}`)).toBeUndefined();
  expect(w.jira.published.at(-1)).toEqual([]);
});
it.each([1, 2, 3])('recovers when the function dies after write %i, also for two people at once', async (writes) => {
  const w = world(); await w.running(good); const item = w.newItem();
  await expect(draw(w.dyingAfter(writes), item.id, 60)).rejects.toThrow('died');
  const again = await Promise.all([draw(w.as('ravi'), item.id, 60), draw(w.as('mina'), item.id, 60)]);
  for (const r of again) expect(r).toMatchObject({ ok: true, data: { n: 0 } });
  expect((await w.pieces()).length).toBe(1);
});
it('takes only items that belong', async () => {
  const w = world(); const old = w.newItem(); w.later({ hours: 1 }); await w.running(good);
  expect((await draw(w.as('ravi'), old.id, 60)).ok).toBe(false);
  expect((await draw(w.as('ravi'), w.newItem({ type: '10043' }).id, 60)).ok).toBe(false);
});
it('a piece left out takes no lot', async () => {
  const w = world(); await w.running(good); const a = w.newItem(), b = w.newItem();
  await leaveOut(w.as('ravi'), a.id, 'Too urgent');
  expect(await draw(w.as('ravi'), b.id, 60)).toMatchObject({ ok: true, data: { n: 0 } });
  expect((await draw(w.as('ravi'), a.id, 60)).ok).toBe(false);
  await putBack(w.as('ravi'), a.id);
  expect(await draw(w.as('ravi'), a.id, 60)).toMatchObject({ ok: true, data: { n: 1 } });
});
it('counts pieces left out, for "How sure is this?", and forgets one put back', async () => {
  const w = world(); const t = await w.running(good); const a = w.newItem(), b = w.newItem(), c = w.newItem();
  await leaveOut(w.as('ravi'), a.id, 'Too urgent'); await leaveOut(w.as('ravi'), b.id, 'On holiday'); await draw(w.as('ravi'), c.id, 60);
  expect((await rebuild(w.as('ravi'), t.id)).leftOut).toBe(2);
  await putBack(w.as('ravi'), a.id);
  expect((await rebuild(w.as('ravi'), t.id)).leftOut).toBe(1);
  await deleteTest(w.as('owner'), t.id);
  expect(w.store.keys().filter((k) => k.includes(t.id))).toEqual([]);
});

it('the first to write the place is the maker, and the item is marked as the app', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const r = await draw(w.as('mina'), item.id, 45);
  expect(r).toMatchObject({ ok: true, data: { n: 0, maker: 'mina', expected: 45, issueKey: item.key, drawnAt: w.now() } });
  expect(w.jira.drawn.has(item.id)).toBe(true);
});
it('asks for sensible minutes before drawing, and draws nothing otherwise', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  expect(await draw(w.as('ravi'), item.id, 0)).toMatchObject({ ok: false, errors: { minutes: 'Use whole minutes, from 1 to 6000.' } });
  expect(await w.pieces()).toEqual([]);
});
it('lets only people who may edit the item draw, and only if they can open it', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  expect(await draw(w.as('guest'), item.id, 60)).toEqual({ ok: false, say: 'Only people who can edit this item can draw its way.' });
  w.jira.hide(item.id, 'mina');
  expect(await draw(w.as('mina'), item.id, 60)).toEqual({ ok: false, say: "You can't open this item." });
  expect(await w.pieces()).toEqual([]);
});
it('takes items with the label only, when the test has one', async () => {
  const w = world(); await w.running({ ...good, label: 'q4' });
  expect((await draw(w.as('ravi'), w.newItem().id, 60)).ok).toBe(false);
  expect((await draw(w.as('ravi'), w.newItem({ label: 'q4' }).id, 60)).ok).toBe(true);
});
it('a drawn piece cannot be left out', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  expect(await leaveOut(w.as('mina'), item.id, 'Too urgent')).toEqual({ ok: false, say: 'This brief has drawn its way. It stays in the test.' });
  expect(await putBack(w.as('mina'), item.id)).toMatchObject({ ok: false });
});
it('a left out piece says why', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  expect(await leaveOut(w.as('ravi'), item.id, '  ')).toMatchObject({ ok: false, errors: { reason: 'Say in a few words why.' } });
  await leaveOut(w.as('ravi'), item.id, 'too urgent');
  expect(await draw(w.as('ravi'), item.id, 60)).toEqual({ ok: false, say: 'This brief was left out of the test: too urgent.' });
});
