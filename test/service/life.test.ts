import { expect, it } from 'vitest';
import { draw } from '../../src/service/pieces';
import { answer, anotherWay, cancel, changeTime, handOver, takeOver } from '../../src/service/life';
import { stopTest } from '../../src/service/results';
import { good, world } from '../helpers';

it('goes from draw to answer, and the comment gives nothing away', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  expect((await handOver(w.as('mina'), item.id, w.hand('asha', 45))).ok).toBe(false);
  expect((await handOver(w.as('ravi'), item.id, w.hand('ravi', 45)))).toMatchObject({ ok: false, say: 'Pick someone else. The next person has to judge this for you.' });
  expect((await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).ok).toBe(true);
  const said = w.jira.comments.at(-1)!;
  expect(said.to).toBe('asha');
  for (const way of [t.ways.A, t.ways.B]) {
    expect(said.text).not.toContain(way.name);
    expect(said.text).not.toContain(way.how);
  }
  expect(said.text).not.toMatch(/Rovo|outline|draft/i);
  expect(await answer(w.as('ravi'), item.id, { use: 'asis', minutes: 0 })).toEqual({ ok: false, say: 'Someone else has to answer this.' });
  expect((await answer(w.as('asha'), item.id, { use: 'fixed', minutes: 30 })).ok).toBe(true);
  expect((await answer(w.as('asha'), item.id, { use: 'redone', minutes: 90 })).ok).toBe(true);   // may correct it
  expect(await w.store.get(`answer:${t.id}:0000`)).toEqual({ by: 'asha', at: w.now(), use: 'redone', minutes: 90 });
});
it('another way changes what the maker does, not what the piece counts for', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const p = await draw(w.as('ravi'), item.id, 60);
  const q = await anotherWay(w.as('ravi'), item.id, 'It was too urgent');
  expect(q).toMatchObject({ ok: true, data: { way: p.ok && p.data.way, otherWay: 'It was too urgent' } });
});
it('kindly refuses what comes after the end', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60); await stopTest(w.as('owner'), t.id);
  expect(await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).toEqual({ ok: false, say: 'The test has ended. You can stop counting.' });
});

it('a late answer after the end is thanked, and not counted', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  await handOver(w.as('ravi'), item.id, w.hand('asha', 45));
  await stopTest(w.as('owner'), t.id);
  expect(await answer(w.as('asha'), item.id, { use: 'asis', minutes: 0 })).toEqual({ ok: false, say: 'The test has ended, so this answer no longer counts. Thank you all the same.' });
  expect(await w.store.get(`answer:${t.id}:0000`)).toBeUndefined();
});
it('suggests no 14 hours for work drawn last evening and handed over this morning', async () => {
  const w = world(); await w.running(good); w.later({ hours: 8 }); const item = w.newItem();   // 17:00 UTC
  await draw(w.as('ravi'), item.id, 60);
  w.later({ hours: 14 });                                                                     // 07:00 next day
  const r = await handOver(w.as('ravi'), item.id, w.hand('asha', 90));
  expect(r).toMatchObject({ ok: true, data: { handed: { minutes: 90, clock: null, to: 'asha' } } });
});
it('keeps the clock beside the typed time when it makes sense', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60); w.later({ minutes: 50 });
  expect(await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).toMatchObject({ ok: true, data: { handed: { minutes: 45, clock: 50 } } });
});
it('hands over without a comment when asked, and only to someone who can open the item', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  w.jira.hide(item.id, 'asha');
  expect(await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).toEqual({ ok: false, say: "Asha can't open this item. Pick someone who can." });
  expect(await handOver(w.as('ravi'), item.id, { ...w.hand('mina', 45), comment: false })).toMatchObject({ ok: true });
  expect(w.jira.comments).toEqual([]);
});
it('needs a hand-over before an answer, and real minutes for fixes', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  expect(await answer(w.as('asha'), item.id, { use: 'asis', minutes: 0 })).toEqual({ ok: false, say: 'This brief has not been handed over yet.' });
  await handOver(w.as('ravi'), item.id, w.hand('asha', 45));
  expect((await answer(w.as('asha'), item.id, { use: 'fixed', minutes: 0 })).ok).toBe(false);
  expect((await answer(w.as('asha'), item.id, { use: 'maybe' as 'asis', minutes: 0 })).ok).toBe(false);
  expect((await answer(w.as('asha'), item.id, { use: 'asis', minutes: 25 })).ok).toBe(true);
  expect(await w.store.get(`answer:${t.id}:0000`)).toMatchObject({ use: 'asis', minutes: 0 });
});
it('lets someone who used it instead answer, but not overwrite another answer', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  await handOver(w.as('ravi'), item.id, w.hand('asha', 45));
  expect((await answer(w.as('mina'), item.id, { use: 'asis', minutes: 0 })).ok).toBe(true);
  expect(await answer(w.as('asha'), item.id, { use: 'redone', minutes: 60 })).toEqual({ ok: false, say: 'Someone else has answered this already.' });
});
it('the maker may change the time, cancel before hand-over, and nobody else may', async () => {
  const w = world(); await w.running(good); const a = w.newItem(), b = w.newItem();
  await draw(w.as('ravi'), a.id, 60); await draw(w.as('ravi'), b.id, 60);
  await handOver(w.as('ravi'), a.id, w.hand('asha', 45));
  expect(await changeTime(w.as('ravi'), a.id, 50)).toMatchObject({ ok: true, data: { handed: { minutes: 50 } } });
  expect((await changeTime(w.as('mina'), a.id, 5)).ok).toBe(false);
  expect((await cancel(w.as('ravi'), a.id)).ok).toBe(false);
  expect(await cancel(w.as('ravi'), b.id)).toMatchObject({ ok: true, data: { cancelled: w.now() } });
  expect((await handOver(w.as('ravi'), b.id, w.hand('asha', 45))).ok).toBe(false);
});
it('someone may take a piece over before hand-over; it keeps its way', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const p = await draw(w.as('ravi'), item.id, 60);
  expect(await takeOver(w.as('guest'), item.id)).toMatchObject({ ok: false });
  const q = await takeOver(w.as('mina'), item.id);
  expect(q).toMatchObject({ ok: true, data: { maker: 'mina', way: p.ok && p.data.way, n: 0 } });
  expect((await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).ok).toBe(false);
  expect((await handOver(w.as('mina'), item.id, w.hand('asha', 45))).ok).toBe(true);
  expect((await takeOver(w.as('asha'), item.id)).ok).toBe(false);
});
it('needs a reason for another way', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60);
  expect(await anotherWay(w.as('ravi'), item.id, ' ')).toMatchObject({ ok: false, errors: { reason: 'Say in a few words why.' } });
  expect((await anotherWay(w.as('mina'), item.id, 'Because')).ok).toBe(false);
});
