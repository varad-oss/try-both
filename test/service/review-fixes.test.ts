import { expect, it } from 'vitest';
import { draw, leaveOut } from '../../src/service/pieces';
import { handOver } from '../../src/service/life';
import { deleteTest, rebuild, stopTest, summary } from '../../src/service/results';
import { startTest } from '../../src/service/tests';
import { good, world } from '../helpers';

it('a second tap on start after the last lot does not bring the panel back', async () => {
  const w = world(); const t = await w.running(good); await w.drawMany(40);
  expect(w.jira.published.at(-1)).toEqual([]);
  await startTest(w.as('owner'), t.id);
  expect(w.jira.published.at(-1)).toEqual([]);
});
it('writes that land after the end do not move the result', async () => {
  const w = world(); const t = await w.running(good);
  const a = w.newItem(), b = w.newItem();
  await draw(w.as('ravi'), a.id, 60); await draw(w.as('ravi'), b.id, 60);
  await handOver(w.as('ravi'), a.id, w.hand('asha', 45));
  await stopTest(w.as('owner'), t.id);
  const first = await summary(w.as('mina'), t.id);
  w.later({ minutes: 1 });
  // As if these had passed their checks just before the stop and landed just after it.
  const piece = (n: number) => w.store.get<Record<string, unknown>>(`piece:${t.id}:000${n}`);
  await w.store.set(`answer:${t.id}:0000`, { by: 'asha', at: w.now(), use: 'asis', minutes: 0 });
  await w.store.set(`piece:${t.id}:0001`, { ...(await piece(1)), handed: { at: w.now(), minutes: 30, clock: null, to: 'asha' } });
  await w.store.set(`answer:${t.id}:0001`, { by: 'asha', at: w.now(), use: 'asis', minutes: 0 });
  await w.store.set(`piece:${t.id}:0002`, { ...(await piece(1)), n: 2, issueId: 'x', drawnAt: w.now() });
  const after = await rebuild(w.as('mina'), t.id);
  expect(after.progress).toEqual(first.progress);
  expect(after.judgement).toEqual(first.judgement);
});
it('a kind left in the app property by a stop that died half-way is taken out at the next rebuild', async () => {
  const w = world(); const t = await w.running(good);
  const dying = { ...w.as('owner'), store: { ...w.dyingAfter(3).store } };
  await stopTest(dying, t.id).catch(() => undefined);
  expect(w.jira.published.at(-1)).toHaveLength(1);
  await rebuild(w.as('mina'), t.id);
  expect(w.jira.published.at(-1)).toEqual([]);
});
it('deleting a running test leaves nothing that names it, even with draws and a rebuild under way', async () => {
  for (let round = 0; round < 60; round++) {
    const w = world(); const t = await w.running(good);
    const a = w.newItem(), b = w.newItem();
    await draw(w.as('ravi'), a.id, 60); await leaveOut(w.as('ravi'), b.id, 'Too urgent');
    const more = [w.newItem(), w.newItem(), w.newItem()];
    await Promise.all([
      deleteTest(w.as('owner'), t.id),
      ...more.map((i) => draw(w.as('mina'), i.id, 60).catch(() => undefined)),
      rebuild(w.as('mina'), t.id).catch(() => undefined),
    ]);
    const left: string[] = [];
    for (const k of w.store.keys()) if (k.includes(t.id) || JSON.stringify(await w.store.get(k)).includes(t.id)) left.push(k);
    expect(left).toEqual([]);
  }
});
