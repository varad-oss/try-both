import { expect, it } from 'vitest';
import { forgeJira, kindJql, type ApiLike } from '../../src/ports/forge-jira';

type Call = { as: 'user' | 'app'; path: string; method: string; body?: unknown };
function fakeApi(answer: (c: Call) => { status: number; json?: unknown } | Error) {
  const calls: Call[] = [];
  const requester = (as: 'user' | 'app') => ({
    async requestJira(path: { value: string }, init?: { method?: string; body?: string }) {
      const c: Call = { as, path: path.value, method: init?.method ?? 'GET', ...(init?.body && { body: JSON.parse(init.body) }) };
      calls.push(c);
      const a = answer(c);
      if (a instanceof Error) throw a;
      return { ok: a.status >= 200 && a.status < 300, status: a.status, json: async () => a.json };
    },
  });
  const api = { asUser: () => requester('user'), asApp: () => requester('app') } as unknown as ApiLike;
  return { api, calls };
}
const NOW = Date.parse('2026-12-21T12:00:00Z');

it('writes JQL only from digits and a label without quotes', () => {
  const q = { projectId: '10001', workTypeId: '10042', label: '', since: NOW - 28 * 86_400_000 };
  expect(kindJql(q, NOW)).toBe('project = 10001 AND issuetype = 10042 AND (labels IS EMPTY OR labels != "try-both-sample") AND created >= -40320m');
  expect(kindJql({ ...q, label: 'q4' }, NOW)).toBe('project = 10001 AND issuetype = 10042 AND labels = "q4" AND (labels IS EMPTY OR labels != "try-both-sample") AND created >= -40320m');
  for (const bad of [{ projectId: '1 OR 1=1' }, { workTypeId: 'x' }, { label: 'a"b' }, { label: 'a b' }, { label: 'a\\b' }]) expect(kindJql({ ...q, ...bad }, NOW)).toBeNull();
});
it('can end the window and keep only some items, for the coverage line', () => {
  const q = { projectId: '10001', workTypeId: '10042', label: '', since: NOW - 28 * 86_400_000 };
  expect(kindJql({ ...q, until: NOW - 60 * 60_000, among: ['20001', '20002'] }, NOW)).toBe('project = 10001 AND issuetype = 10042 AND (labels IS EMPTY OR labels != "try-both-sample") AND created >= -40320m AND created <= -60m AND id in (20001, 20002)');
  expect(kindJql({ ...q, among: ['20001', '1) OR (1=1'] }, NOW)).toBeNull();
});
it('counts none among no items, without asking Jira', async () => {
  const { api, calls } = fakeApi(() => ({ status: 200, json: { count: 17 } }));
  expect(await forgeJira(api, () => NOW).countDone({ projectId: '10001', workTypeId: '10042', label: '', since: 0, among: [] })).toBe(0);
  expect(calls).toHaveLength(0);
});
it('reads an item as the person, and gives null when they may not see it', async () => {
  const { api, calls } = fakeApi((c) => c.path.includes('/issue/20001')
    ? { status: 200, json: { id: '20001', key: 'MKT-1', fields: { project: { id: '10001' }, issuetype: { id: '10042' }, labels: ['q4'], created: '2026-12-01T10:00:00.000+0000' } } }
    : { status: 404 });
  const j = forgeJira(api, () => NOW);
  expect(await j.item('20001')).toEqual({ id: '20001', key: 'MKT-1', projectId: '10001', workTypeId: '10042', labels: ['q4'], created: Date.parse('2026-12-01T10:00:00Z') });
  expect(await j.item('20002')).toBeNull();
  expect(calls.every((c) => c.as === 'user')).toBe(true);
});
it('lets the request for consent through untouched', async () => {
  const consent = Object.assign(new Error('Authentication Required'), { name: 'NEEDS_AUTHENTICATION_ERR' });
  const j = forgeJira(fakeApi(() => consent).api, () => NOW);
  await expect(j.item('20001')).rejects.toBe(consent);
  await expect(j.rights('10001')).rejects.toBe(consent);
});
it('maps the permissions, with project admin as manage', async () => {
  const have = (on: string[]) => Object.fromEntries(['BROWSE_PROJECTS', 'EDIT_ISSUES', 'CREATE_ISSUES', 'DELETE_ISSUES', 'ADMINISTER_PROJECTS'].map((p) => [p, { havePermission: on.includes(p) }]));
  const j = forgeJira(fakeApi(() => ({ status: 200, json: { permissions: have(['BROWSE_PROJECTS', 'ADMINISTER_PROJECTS']) } })).api, () => NOW);
  expect(await j.rights('10001')).toEqual({ see: true, edit: false, create: false, delete: false, manage: true });
  expect(await j.rights('10001/../x')).toEqual({ see: false, edit: false, create: false, delete: false, manage: false });
});
it('counts with approximate-count, and not at all for a bad label', async () => {
  const { api, calls } = fakeApi(() => ({ status: 200, json: { count: 17 } }));
  const j = forgeJira(api, () => NOW);
  expect(await j.countCreated({ projectId: '10001', workTypeId: '10042', label: '', since: NOW - 60_000 })).toBe(17);
  expect(calls.at(-1)).toMatchObject({ path: '/rest/api/3/search/approximate-count', method: 'POST', body: { jql: 'project = 10001 AND issuetype = 10042 AND (labels IS EMPTY OR labels != "try-both-sample") AND created >= -1m' } });
  expect(await j.countCreated({ projectId: '10001', workTypeId: '10042', label: 'x"y', since: 0 })).toBe(0);
  expect(calls).toHaveLength(1);
});
it('mentions the next person in the comment, as the person', async () => {
  const { api, calls } = fakeApi(() => ({ status: 201 }));
  expect(await forgeJira(api, () => NOW).comment('20001', { id: 'acc-asha', name: 'Asha' }, 'this brief is ready for you.')).toBe(true);
  expect(calls[0]).toMatchObject({ as: 'user', method: 'POST', path: '/rest/api/3/issue/20001/comment' });
  const para = (calls[0]!.body as { body: { content: { content: unknown[] }[] } }).body.content[0]!.content;
  expect(para).toEqual([{ type: 'mention', attrs: { id: 'acc-asha', text: '@Asha' } }, { type: 'text', text: ', this brief is ready for you.' }]);
});
it('marks a drawn item and publishes kinds as the app', async () => {
  const { api, calls } = fakeApi(() => ({ status: 200 }));
  const j = forgeJira(api, () => NOW);
  expect(await j.markDrawn('20001')).toBe(true);
  expect(await j.unmarkDrawn('20001')).toBe(true);
  expect(await j.publishKinds([{ p: 10001, t: 10042, l: '', s: 5 }])).toBe(true);
  expect(calls).toEqual([
    { as: 'app', path: '/rest/api/3/issue/20001/properties/try-both', method: 'PUT', body: { in: 1 } },
    { as: 'app', path: '/rest/api/3/issue/20001/properties/try-both', method: 'DELETE' },
    { as: 'app', path: '/rest/forge/1/app/properties/try-both', method: 'PUT', body: { kinds: [{ p: 10001, t: 10042, l: '', s: 5 }] } },
  ]);
});
it('a failed app write is a false, never a throw', async () => {
  const j = forgeJira(fakeApi(() => ({ status: 500 })).api, () => NOW);
  expect(await j.markDrawn('20001')).toBe(false);
  expect(await j.publishKinds([])).toBe(false);
});
it('asks for names fifty at a time', async () => {
  const { api, calls } = fakeApi((c) => ({ status: 200, json: { values: [...new URLSearchParams(c.path.split('?')[1]).getAll('accountId')].map((id) => ({ accountId: id, displayName: id.toUpperCase() })) } }));
  const ids = [...Array(60).keys()].map((i) => `a${i}`);
  const names = await forgeJira(api, () => NOW).names(ids);
  expect(Object.keys(names)).toHaveLength(60);
  expect(names.a7).toBe('A7');
  expect(calls).toHaveLength(2);
});

it('says someone can open an item only when Jira names that very person', async () => {
  const { api, calls } = fakeApi((c) => ({ status: 200, json: c.path.includes('accountId=acc-asha') ? [{ accountId: 'acc-asha' }] : [{ accountId: 'acc-other' }] }));
  const j = forgeJira(api, () => NOW);
  expect(await j.canSee('acc-asha', 'MKT-1')).toBe(true);
  expect(await j.canSee('acc-mina', 'MKT-1')).toBe(false);
  expect(calls[0]!.path).toMatch(/^\/rest\/api\/3\/user\/viewissue\/search\?/);
});

it('counts an item that is already gone as deleted, and a refusal as not', async () => {
  expect(await forgeJira(fakeApi(() => ({ status: 404 })).api, () => NOW).deleteItem('20001')).toBe(true);
  expect(await forgeJira(fakeApi(() => ({ status: 403 })).api, () => NOW).deleteItem('20001')).toBe(false);
});

it('finds a project by key as the person, and never asks with a strange key', async () => {
  const { api, calls } = fakeApi(() => ({ status: 200, json: { id: 10201, key: 'TB', projectTypeKey: 'business' } }));
  const j = forgeJira(api, () => NOW);
  expect(await j.project('TB')).toEqual({ id: '10201', key: 'TB', type: 'business' });
  expect(await j.project('TB/../x')).toBeNull();
  expect(calls).toEqual([{ as: 'user', path: '/rest/api/3/project/TB', method: 'GET' }]);
});

it('reads the site address for links', async () => {
  const j = forgeJira(fakeApi(() => ({ status: 200, json: { baseUrl: 'https://one.atlassian.net' } })).api, () => NOW);
  expect(await j.baseUrl()).toBe('https://one.atlassian.net');
});
