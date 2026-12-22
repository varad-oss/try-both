import { expect, it } from 'vitest';
import { getPanel } from '../../src/service/panel';
import { guess } from '../../src/service/guesses';
import { draw } from '../../src/service/pieces';
import { answer, handOver } from '../../src/service/life';
import { decide } from '../../src/service/results';
import { fail, good, world } from '../helpers';

const view = async (w: ReturnType<typeof world>, person: string, itemId: string) => {
  const r = await getPanel(w.as(person), itemId, 'UTC');
  return r.ok ? r.data : fail();
};

it('follows one piece from guess to done, and only its maker ever sees the way', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  expect(await view(w, 'ravi', item.id)).toMatchObject({ state: 'guess' });
  expect(await guess(w.as('ravi'), t.id, 'A')).toEqual({ ok: true, data: null });
  expect(await view(w, 'ravi', item.id)).toMatchObject({ state: 'start', canDraw: true });
  const p = await draw(w.as('ravi'), item.id, 60);
  const way = p.ok ? t.ways[p.data.way] : fail();
  expect(await view(w, 'ravi', item.id)).toMatchObject({ state: 'yours', name: way.name, how: way.how });
  const seen: string[] = [];
  seen.push(JSON.stringify(await view(w, 'mina', item.id)));
  await handOver(w.as('ravi'), item.id, w.hand('asha', 45));
  expect(await view(w, 'asha', item.id)).toMatchObject({ state: 'answer', from: 'Ravi' });
  seen.push(JSON.stringify(await view(w, 'asha', item.id)), JSON.stringify(await view(w, 'mina', item.id)));
  await answer(w.as('asha'), item.id, { use: 'asis', minutes: 0 });
  expect(await view(w, 'asha', item.id)).toMatchObject({ state: 'done', mine: { use: 'asis', minutes: 0 } });
  seen.push(JSON.stringify(await view(w, 'asha', item.id)), JSON.stringify(await view(w, 'owner', item.id)));
  for (const text of seen) {
    expect(text).not.toContain(way.name);
    expect(text).not.toContain(way.how);
    expect(text).not.toMatch(/"way"|seed/);
  }
});
it('keeps each guess to its own person, and takes only the first', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await guess(w.as('ravi'), t.id, 'B');
  await guess(w.as('ravi'), t.id, 'A');
  expect(await w.store.get(`guess:${t.id}:ravi`)).toMatchObject({ way: 'B' });
  expect(await view(w, 'mina', item.id)).toEqual({ state: 'guess', testId: t.id, question: t.question, one: t.one, ways: { A: t.ways.A.name, B: t.ways.B.name } });
  await guess(w.as('mina'), t.id, null);
  expect(await w.store.get(`guess:${t.id}:mina`)).toMatchObject({ skipped: true });
});
it('a first draw without a guess counts as skipped, so no guess is asked after a way was seen', async () => {
  const w = world(); const t = await w.running(good);
  await draw(w.as('mina'), w.newItem().id, 60);
  expect(await w.store.get(`guess:${t.id}:mina`)).toMatchObject({ skipped: true });
  expect(await view(w, 'mina', w.newItem().id)).toMatchObject({ state: 'start' });
  expect((await guess(w.as('mina'), t.id, 'A')).ok).toBe(true);
  expect(await w.store.get(`guess:${t.id}:mina`)).toMatchObject({ skipped: true });
});
it('refuses a guess for a test that is not running', async () => {
  const w = world(); const t = await w.draft(good);
  expect(await guess(w.as('ravi'), t.id, 'A')).toMatchObject({ ok: false });
  expect(await guess(w.as('ravi'), 'nonsense', 'A')).toMatchObject({ ok: false });
});
it('shows the chosen way on items created after the decision, with the final sentence', async () => {
  const w = world(); const t = await w.finished(good);
  const before = w.newItem();
  w.later({ minutes: 1 });
  await decide(w.as('owner'), t.id, 'B', true);
  w.later({ minutes: 1 });
  const v = await view(w, 'mina', w.newItem().id);
  expect(v).toMatchObject({ state: 'tip', name: t.ways.B.name, finished: 40 });
  expect(v.state === 'tip' && v.sentence.length > 0).toBe(true);
  expect(await view(w, 'mina', before.id)).toEqual({ state: 'none' });
});
it('says so when the item cannot be opened, and shows nothing outside a test', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  w.jira.hide(item.id, 'mina');
  expect(await getPanel(w.as('mina'), item.id, 'UTC')).toEqual({ ok: false, say: "You can't open this item." });
  expect(await view(w, 'ravi', w.newItem({ type: '10043' }).id)).toEqual({ state: 'none' });
});
