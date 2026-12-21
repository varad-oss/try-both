import { expect, it } from 'vitest';
import { call, handlers, type Req } from '../../src/entry/resolver';
import { good, world } from '../helpers';

const PEOPLE = ['owner', 'ravi', 'mina', 'asha', 'tomas', 'ada', 'jonas', 'guest'];

it('while a test runs, nothing the resolver says to anyone holds the seed, the lots, or a way the person did not draw', async () => {
  const w = world(); const t = await w.running(good);
  const tab = handlers((me) => w.as(me));
  const req = (me: string, issueId: string, payload: unknown = {}): Req =>
    ({ payload, context: { accountId: me, timezone: 'Europe/Berlin', extension: { issue: { id: issueId }, project: { id: '10001' } } } });
  const said: { to: string; text: string }[] = [];
  const say = async (me: string, name: string, issueId: string, payload?: unknown) => {
    const r = await call(tab, name, req(me, issueId, payload));
    said.push({ to: me, text: JSON.stringify(r) });
    return r;
  };
  const drew = new Map<string, string>();
  for (let k = 0; k < 12; k++) {
    const item = w.newItem(); const maker = PEOPLE[1 + (k % 6)]!; const next = PEOPLE[1 + ((k + 1) % 6)]!;
    await say(maker, 'guess', item.id, { testId: t.id, way: k % 2 ? 'A' : 'B' });
    await say(maker, 'draw', item.id, { expected: 30 + k });
    drew.set(item.id, maker);
    for (const p of PEOPLE) await say(p, 'getPanel', item.id);
    if (k % 3 === 0) await say(maker, 'handOver', item.id, { minutes: 40, to: next, comment: true });
    if (k % 6 === 0) await say(next, 'answer', item.id, { use: 'fixed', minutes: 10 });
    for (const p of PEOPLE) await say(p, 'getPanel', item.id);
    await say('mina', 'getRev', '', { testId: t.id });
  }
  const test = await w.store.get<{ seed: string; status: string }>(`test:${t.id}`);
  expect(test?.status).toBe('running');
  const hows = [t.ways.A.how, t.ways.B.how];
  for (const { to, text } of said) {
    expect(text).not.toContain(test!.seed);
    expect(text).not.toMatch(/"(seed|lots|way|guess)"/);
    const yours = text.includes('"state":"yours"');
    if (!yours) for (const how of hows) expect(text, `said to ${to}`).not.toContain(how);
  }
  expect(said.filter((s) => s.text.includes('"state":"yours"')).every((s) => [...drew.values()].includes(s.to))).toBe(true);
  for (const c of w.jira.comments) for (const how of hows) expect(c.text).not.toContain(how);
});
