import { expect, it } from 'vitest';
import { publicTest, publish, saveDraft, startTest } from '../../src/service/tests';
import { fail, good, world } from '../helpers';

it('starts a test, claims the kind and publishes it as numbers', async () => {
  const w = world();
  const draft = await saveDraft(w.as('ravi'), '10001', good);
  const t = draft.ok ? draft.data : fail();
  expect(await startTest(w.as('ravi'), t.id)).toMatchObject({ ok: false, say: 'Only project admins can start a test. Save it as a draft and ask one of them.' });
  expect(await startTest(w.as('owner'), t.id)).toMatchObject({ ok: true, data: { status: 'running' } });
  expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: w.now() }]);
});
it('lets one test run for each kind of work', async () => {
  const w = world();
  const [one, two] = await Promise.all([w.draft(good), w.draft({ ...good, question: 'Is one reviewer enough?' })]);
  const r = await Promise.all([startTest(w.as('owner'), one.id), startTest(w.as('owner'), two.id)]);
  expect(r.filter((x) => x.ok)).toHaveLength(1);
  expect(r.find((x) => !x.ok)).toMatchObject({ say: expect.stringContaining('is already being tested') });
});
it('never gives the seed away', async () => {
  const w = world();
  const t = await w.running(good);
  expect(JSON.stringify(publicTest(t))).not.toContain(t.seed);
});

it('says what is wrong, field by field, and saves nothing', async () => {
  const w = world();
  const r = await saveDraft(w.as('ravi'), '10001', { ...good, question: 'AI?', planned: 41 });
  expect(r).toEqual({ ok: false, say: 'Some fields need a look.', errors: { question: 'Use at least 5 characters.', planned: 'Choose 24, 40 or 80.' } });
  expect(w.store.keys()).toEqual([]);
});
it('takes only work types of this project', async () => {
  const w = world();
  const r = await saveDraft(w.as('ravi'), '10001', { ...good, workType: { id: '99999', name: 'Brief' } });
  expect(r).toMatchObject({ ok: false, errors: { workType: 'Choose a work type.' } });
});
it('saves a draft only for people who can create items', async () => {
  const w = world();
  expect(await saveDraft(w.as('guest'), '10001', good)).toMatchObject({ ok: false, say: 'Only people who can create items here can plan a test.' });
});
it('edits a draft and keeps its ID, but not once it runs', async () => {
  const w = world();
  const t = await w.draft(good);
  const r = await saveDraft(w.as('mina'), '10001', { ...good, question: 'Should Rovo write our briefs?' }, t.id);
  expect(r).toMatchObject({ ok: true, data: { id: t.id, seed: t.seed, question: 'Should Rovo write our briefs?', createdBy: 'ravi' } });
  await startTest(w.as('owner'), t.id);
  expect(await saveDraft(w.as('mina'), '10001', good, t.id)).toMatchObject({ ok: false, say: 'This test has started. Its plan can no longer change.' });
  expect(await saveDraft(w.as('mina'), '10002', good, t.id)).toMatchObject({ ok: false, say: 'This test no longer exists.' });
});
it('a second tap on start changes nothing', async () => {
  const w = world();
  const t = await w.draft(good);
  await startTest(w.as('owner'), t.id);
  w.later({ minutes: 1 });
  expect(await startTest(w.as('owner'), t.id)).toMatchObject({ ok: true, data: { status: 'running', startedAt: w.now() - 60_000 } });
  expect(w.jira.published.at(-1)).toHaveLength(1);
});
it('finishes a start that died half-way', async () => {
  for (const writes of [0, 1, 2, 3]) {
    const w = world();
    const t = await w.draft(good);
    const dying = { ...w.dyingAfter(writes), jira: w.as('owner').jira };
    const owner = w.as('owner');
    await startTest({ ...owner, store: dying.store }, t.id).catch(() => undefined);
    expect(await startTest(owner, t.id)).toMatchObject({ ok: true, data: { status: 'running' } });
    expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: expect.any(Number) }]);
  }
});
it('publishes every running kind, with its label', async () => {
  const w = world();
  await w.running(good);
  w.later({ hours: 1 });
  await w.running({ ...good, workType: { id: '10043', name: 'Task' }, label: 'q4' });
  expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: w.now() - 3_600_000 }, { p: 10001, t: 10043, l: 'q4', s: w.now() }]);
  await publish(w.as('ravi'));
  expect(w.jira.published.at(-1)).toHaveLength(2);
});
it('shows a test without its seed or who made it, and with its plan', async () => {
  const w = world();
  const t = await w.running(good);
  const p = publicTest(t);
  expect(Object.keys(p).sort()).toEqual(['id', 'label', 'many', 'one', 'planned', 'question', 'startedAt', 'status', 'ways', 'workType']);
});
