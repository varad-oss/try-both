import { expect, it } from 'vitest';
import { panelLabel } from '../../src/entry/label';
import { draw } from '../../src/service/pieces';
import { handOver } from '../../src/service/life';
import { good, world } from '../helpers';

const ask = (w: ReturnType<typeof world>, me: string | undefined, id: string) =>
  panelLabel((who) => w.as(who), { extension: { issue: { id } } }, me === undefined ? {} : { principal: { accountId: me } });

it('shows the lozenge for the person who looks, from the same view as the panel', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  expect(await ask(w, 'ravi', item.id)).toEqual({ status: { type: 'lozenge', value: { label: 'Draw', type: 'new' } } });
  await draw(w.as('ravi'), item.id, 60);
  expect(await ask(w, 'ravi', item.id)).toEqual({ status: { type: 'lozenge', value: { label: 'Yours', type: 'inprogress' } } });
  expect(await ask(w, 'mina', item.id)).toEqual({});
  await handOver(w.as('ravi'), item.id, w.hand('asha', 30));
  expect(await ask(w, 'asha', item.id)).toEqual({ status: { type: 'lozenge', value: { label: 'Your answer', type: 'moved' } } });
});
it('shows nothing when it cannot tell who looks, or the item cannot be read', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  expect(await ask(w, undefined, item.id)).toEqual({});
  w.jira.hide(item.id, 'mina');
  expect(await ask(w, 'mina', item.id)).toEqual({});
});
it('lets the request for consent through', async () => {
  const w = world(); const consent = Object.assign(new Error('Authentication Required'), { name: 'NEEDS_AUTHENTICATION_ERR' });
  await expect(panelLabel((me) => ({ ...w.as(me), jira: { ...w.as(me).jira, item: async () => { throw consent; } } }), { extension: { issue: { id: '1' } } }, { principal: { accountId: 'ravi' } })).rejects.toBe(consent);
});
