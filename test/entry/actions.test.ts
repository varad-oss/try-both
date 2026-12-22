import { expect, it } from 'vitest';
import { actions, projectPage } from '../../src/entry/actions';
import { SAY } from '../../src/core/words';
import { good, world } from '../helpers';

const page = (base: string, p: { key: string }) => `${base}/page/${p.key}`;

it('acts as the person in the context and ignores any person in the input', async () => {
  const w = world();
  await w.running(good);
  const item = w.newItem();
  const a = actions(w.as, page);
  const r = await a.start({ item: item.key, expectedMinutes: 60, accountId: 'mina', as: 'mina' }, { principal: { accountId: 'ravi' } });
  expect(r).toMatchObject({ state: 'yours' });
  const pieces = await w.pieces();
  expect(pieces.map((p) => p.maker)).toEqual(['ravi']);
  expect(await a.getWay({ item: item.key }, { principal: { accountId: 'mina' } })).toMatchObject({ state: 'hidden' });
});

it('takes the older place of the person too, and refuses without one', async () => {
  const w = world();
  const a = actions(w.as, page);
  expect(await a.getWay({ item: 'MKT-1' }, { accountId: 'ravi' })).toMatchObject({ error: true, say: "I can't find MKT-1, or you can't open it." });
  expect(await a.getWay({ item: 'MKT-1' }, {})).toEqual({ error: true, say: SAY.signIn, do: 'Say that they need to sign in to Jira.' });
});

it('uses the project the chat is in when none is given, and links to the page', async () => {
  const w = world();
  await w.running(good);
  const a = actions(w.as, page);
  const r = await a.result({ context: { jira: { projectKey: 'MKT' } } }, { principal: { accountId: 'mina' } });
  expect(r).toMatchObject({ sentence: 'Too early to say.', link: 'https://site.test/page/MKT' });
  expect(await a.whatWorks({ project: 'MKT' }, { principal: { accountId: 'mina' } })).toMatchObject({ tests: [] });
});

it('lets the request for consent through, and turns any other failure into one plain sentence', async () => {
  const w = world();
  const consent = Object.assign(new Error('NEEDS_AUTHENTICATION_ERR'), { name: 'NEEDS_AUTHENTICATION_ERR' });
  const broken = (e: Error) => actions((who) => ({ ...w.as(who), jira: { ...w.as(who).jira, item: async () => { throw e; } } }), page);
  await expect(broken(consent).getWay({ item: 'MKT-1' }, { principal: { accountId: 'ravi' } })).rejects.toBe(consent);
  expect(await broken(new Error('boom')).getWay({ item: 'MKT-1' }, { principal: { accountId: 'ravi' } })).toEqual({
    error: true, say: 'Try Both could not do that just now. Nothing was changed.', do: 'Say so in one sentence, and do not fill the gap with a guess.',
  });
});

it('plans a draft with the inputs as given', async () => {
  const w = world();
  const a = actions(w.as, page);
  const r = await a.plan({ project: 'MKT', workType: 'Brief', question: good.question, wayAName: 'A way', wayAHow: 'Do A.', wayBName: 'B way', wayBHow: 'Do B.' }, { principal: { accountId: 'ravi' } });
  expect(r).toMatchObject({ link: 'https://site.test/page/MKT' });
});

it('links to the Try Both page with the path Jira uses for the project type', () => {
  const at = (type: string) => projectPage('https://x.atlassian.net', { id: '1', key: 'TB', type }, 'app', 'env');
  expect(at('business')).toBe('https://x.atlassian.net/jira/core/projects/TB/apps/app/env');
  expect(at('software')).toBe('https://x.atlassian.net/jira/software/projects/TB/apps/app/env');
  expect(at('service_desk')).toBe('https://x.atlassian.net/jira/servicedesk/projects/TB/apps/app/env');
});

it('rebuilds the summary after the agent draws, as the panel does', async () => {
  const w = world();
  const t = await w.running(good);
  const a = actions(w.as, page);
  const before = (await w.store.get<number>(`rev:${t.id}`)) ?? 0;
  await a.start({ item: w.newItem().key, expectedMinutes: 60 }, { principal: { accountId: 'ravi' } });
  expect(await w.store.get<number>(`rev:${t.id}`)).toBe(before + 1);
});
