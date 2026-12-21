import { expect, it } from 'vitest';
import { world } from './helpers';

it('starts the clock on 2 November 2026 at 09:00 UTC and moves it by hand', () => {
  const w = world();
  expect(new Date(w.now()).toISOString()).toBe('2026-11-02T09:00:00.000Z');
  w.later({ days: 1, hours: 2, minutes: 3 });
  expect(new Date(w.now()).toISOString()).toBe('2026-11-03T11:03:00.000Z');
  expect(w.as('ravi').now()).toBe(w.now());
});
it('makes items created now, of the brief type unless asked', async () => {
  const w = world();
  const a = w.newItem();
  w.later({ minutes: 5 });
  const b = w.newItem({ type: '10043', label: 'q4' });
  expect(a).toMatchObject({ projectId: '10001', workTypeId: '10042', labels: [], created: Date.parse('2026-11-02T09:00:00Z') });
  expect(b).toMatchObject({ workTypeId: '10043', labels: ['q4'] });
  expect(a.id).not.toBe(b.id);
  expect(await w.as('mina').jira.item(a.key)).toEqual(a);
  expect(await w.as('mina').jira.item('nope')).toBeNull();
});
it('knows who may do what', async () => {
  const w = world();
  expect(await w.as('owner').jira.rights('10001')).toEqual({ see: true, edit: true, create: true, delete: true, manage: true });
  expect(await w.as('ravi').jira.rights('10001')).toMatchObject({ see: true, edit: true, create: true, manage: false });
});
it('remembers what the app told Jira, as copies', async () => {
  const w = world();
  const kinds = [{ p: 10001, t: 10042, l: '', s: 1 }];
  await w.as('ravi').jira.publishKinds(kinds);
  kinds.pop();
  expect(w.jira.published).toEqual([[{ p: 10001, t: 10042, l: '', s: 1 }]]);
  await w.as('ravi').jira.comment('20001', { id: 'asha', name: 'Asha' }, 'Over to you');
  expect(w.jira.comments).toEqual([{ item: '20001', to: 'asha', text: '@Asha, Over to you' }]);
});
it('a dying context fails on the write after the given number', async () => {
  const w = world();
  const ctx = w.dyingAfter(2);
  await ctx.store.set('a', 1);
  await ctx.jira.markDrawn('20001');
  await expect(ctx.store.setNew('b', 1)).rejects.toThrow('died');
  await expect(ctx.store.get('a')).resolves.toBe(1);
  await expect(w.dyingAfter(0).jira.publishKinds([])).rejects.toThrow('died');
});
