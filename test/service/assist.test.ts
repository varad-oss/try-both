import { expect, it } from 'vitest';
import { getResult, getWay, planTest, startItem, whatWorks, type Links } from '../../src/service/assist';
import { answer, handOver } from '../../src/service/life';
import { decide } from '../../src/service/results';
import { leaveOut } from '../../src/service/pieces';
import { fail, good, world, type World } from '../helpers';

const links: Links = { item: (key) => `https://site.test/browse/${key}`, page: (p) => `https://site.test/page/${p.key}` };
const WAYS = [good.ways.A.name, good.ways.B.name];

async function drawn(w: World, who = 'ravi') {
  const item = w.newItem();
  const a = await startItem(w.as(who), links, item.key, 90);
  if (!('state' in a) || a.state !== 'yours') fail();
  return { item, a };
}

it('says an item outside any test is not part of one', async () => {
  const w = world();
  await w.running(good);
  const item = w.newItem({ type: '10043' });
  expect(await getWay(w.as('ravi'), links, item.key)).toEqual({
    state: 'not-in-test', say: `${item.key} is not part of a test.`, do: 'Help in any way you like.',
  });
});

it('asks for the minutes before anything is drawn', async () => {
  const w = world();
  await w.running(good);
  const item = w.newItem();
  expect(await getWay(w.as('ravi'), links, item.key)).toEqual({
    state: 'not-started',
    say: `${item.key} is part of a test: ${good.question} It has not drawn its way yet.`,
    do: 'Ask: "How long should this one take, until it is ready to use?" Then call start-item with the minutes. Draft nothing before that.',
    test: good.question, one: 'brief',
  });
  expect(w.jira.drawn.size).toBe(0);
});

it('draws once: a second start gives the same way, and so does asking again', async () => {
  const w = world();
  await w.running(good);
  const { item, a } = await drawn(w);
  if (!('way' in a)) fail();
  expect(WAYS).toContain(a.way.name);
  expect(a.say).toBe(`${item.key} drew: ${a.way.name}.`);
  expect(a.do).toBe(`Follow this way exactly: ${a.way.how} If it says the person does a step, ask them for it.`);
  expect(await startItem(w.as('ravi'), links, item.key, 30)).toEqual(a);
  expect(await getWay(w.as('ravi'), links, item.key)).toEqual(a);
});

it('refuses 0 and 6,001 minutes and draws nothing', async () => {
  const w = world();
  await w.running(good);
  const item = w.newItem();
  for (const m of [0, 6001, 1.5, Number.NaN]) {
    expect(await startItem(w.as('ravi'), links, item.key, m)).toEqual({
      error: true, say: 'Minutes must be between 1 and 6,000.', do: 'Ask how long it should take, in minutes.',
    });
  }
  expect(w.jira.drawn.size).toBe(0);
});

it('keeps the way hidden from everyone but the maker while the test runs', async () => {
  const w = world();
  await w.running(good);
  const { item } = await drawn(w);
  const asked = await getWay(w.as('mina'), links, item.key);
  expect(asked).toEqual({
    state: 'hidden', say: `Ravi is working on ${item.key}. Which way it drew stays hidden until the test ends.`,
    do: 'Do not guess or hint which way it was.',
  });
  if ((await handOver(w.as('ravi'), item.id, w.hand('asha', 50))).ok !== true) fail();
  for (const who of ['mina', 'owner', 'guest']) {
    const text = JSON.stringify(await getWay(w.as(who), links, item.key));
    for (const name of WAYS) expect(text).not.toContain(name);
  }
  // Starting it again as someone else draws nothing and shows nothing either.
  const text = JSON.stringify(await startItem(w.as('mina'), links, item.key, 60));
  for (const name of WAYS) expect(text).not.toContain(name);
});

it('sends the next person to the panel, without the way', async () => {
  const w = world();
  await w.running(good);
  const { item } = await drawn(w);
  if ((await handOver(w.as('ravi'), item.id, w.hand('asha', 50))).ok !== true) fail();
  const a = await getWay(w.as('asha'), links, item.key);
  expect(a).toEqual({
    state: 'your-answer', say: `Ravi handed you ${item.key}. One question is waiting: could you use it as it was?`,
    do: `Send them to the Try Both panel on ${item.key}. Do not guess which way it was.`, link: `https://site.test/browse/${item.key}`,
  });
  for (const name of WAYS) expect(JSON.stringify(a)).not.toContain(name);
});

it('says a finished piece is done', async () => {
  const w = world();
  await w.running(good);
  const { item } = await drawn(w);
  if ((await handOver(w.as('ravi'), item.id, w.hand('asha', 50))).ok !== true) fail();
  if ((await answer(w.as('asha'), item.id, { use: 'asis', minutes: 0 })).ok !== true) fail();
  expect(await getWay(w.as('asha'), links, item.key)).toEqual({ state: 'done', say: `${item.key} is finished. Thank you.`, do: 'Nothing.' });
});

it('says a left-out item is not part of the test', async () => {
  const w = world();
  await w.running(good);
  const item = w.newItem();
  if ((await leaveOut(w.as('ravi'), item.id, 'A copy of last week')).ok !== true) fail();
  expect(await getWay(w.as('ravi'), links, item.key)).toEqual({
    state: 'not-in-test', say: `${item.key} was left out of the test.`, do: 'Help in any way you like.',
  });
});

it('gives the chosen way on new items once the team decided', async () => {
  const w = world();
  const t = await w.finished({ ...good, planned: 24 });
  if ((await decide(w.as('owner'), t.id, 'B', true)).ok !== true) fail();
  w.later({ minutes: 1 });
  const item = w.newItem();
  expect(await getWay(w.as('mina'), links, item.key)).toEqual({
    state: 'settled', say: `Your team tested this. For briefs it uses: ${good.ways.B.name}.`,
    do: 'Follow this way unless the person wants something else.', way: { name: good.ways.B.name, how: good.ways.B.how },
  });
});

it("can't find an item that does not exist or that the person may not open", async () => {
  const w = world();
  expect(await getWay(w.as('ravi'), links, 'MKT-99999')).toEqual({
    error: true, say: "I can't find MKT-99999, or you can't open it.", do: 'Ask them to check the key.',
  });
});

it('gives the running test word for word, with the careful lines', async () => {
  const w = world();
  const t = await w.running(good);
  const r = await getResult(w.as('mina'), links, { project: 'MKT' });
  expect(r).toMatchObject({ question: good.question, sentence: 'Too early to say.', finished: 0, planned: 40, running: true, link: 'https://site.test/page/MKT' });
  expect(r).toMatchObject({ do: 'Repeat the sentence and the detail word for word. Do not reword, shorten or join them. Calculate nothing.' });
  expect(await getResult(w.as('mina'), links, { project: 'MKT', test: t.id })).toEqual(r);
  expect(await getResult(w.as('mina'), links, { project: '10001', test: 'campaign briefs' })).toEqual(r);
});

it('asks which test when the words match two', async () => {
  const w = world();
  await w.finished({ ...good, planned: 24, question: 'Do checklists help our briefs?' });
  await w.draft({ ...good, question: 'Do checklists help our job ads?', workType: { id: '10043', name: 'Task' } });
  await w.running({ ...good, question: 'Do checklists help our briefs, take two?' });
  const r = await getResult(w.as('mina'), links, { project: 'MKT', test: 'checklists briefs' });
  expect(r).toEqual({
    error: true, say: 'Which test do you mean?', do: 'Ask which one, then call get-result with words from its question.',
    choose: ['Do checklists help our briefs, take two?', 'Do checklists help our briefs?'],
  });
});

it('says when a project has no running test, and refuses a project the person cannot open', async () => {
  const w = world();
  expect(await getResult(w.as('mina'), links, { project: 'MKT' })).toEqual({ error: true, say: 'That project has no running test.', do: 'Offer to plan one.' });
  expect(await getResult(w.as('mina'), links, { project: 'NOPE' })).toEqual({ error: true, say: "I can't find the project NOPE, or you can't open it.", do: 'Ask them to check the key.' });
  expect(await getResult(w.as('mina'), links, {})).toEqual({ error: true, say: 'Which project? Give its key, such as MKT.', do: 'Ask for the project key.' });
});

it('lists finished tests and what the team decided, newest first', async () => {
  const w = world();
  const a = await w.finished({ ...good, planned: 24, question: 'First test?' });
  if ((await decide(w.as('owner'), a.id, 'A', false)).ok !== true) fail();
  w.later({ days: 1 });
  await w.finished({ ...good, planned: 24, question: 'Second test?' });
  const r = await whatWorks(w.as('mina'), links, { project: 'MKT' });
  if (!('tests' in r)) fail();
  expect(r.tests.map((t) => t.question)).toEqual(['Second test?', 'First test?']);
  expect(r.tests[1]).toMatchObject({ decided: good.ways.A.name, link: 'https://site.test/page/MKT' });
  expect(r.tests[0]!.decided).toBeNull();
});

it('gives each ended test its work type and both ways, so it can be planned again', async () => {
  const w = world();
  await w.finished({ ...good, planned: 24 });
  const r = await whatWorks(w.as('mina'), links, { project: 'MKT' });
  if (!('tests' in r)) fail();
  expect(r.tests[0]).toMatchObject({ workType: 'Brief', ways: [good.ways.A, good.ways.B] });
  expect(r.do).toContain('plan-test');
});

it('says nothing about the ways of a test that still runs', async () => {
  const w = world();
  await w.running(good);
  const r = await whatWorks(w.as('mina'), links, { project: 'MKT' });
  for (const way of [good.ways.A, good.ways.B]) {
    expect(JSON.stringify(r)).not.toContain(way.name);
    expect(JSON.stringify(r)).not.toContain(way.how);
  }
});

it('saves a plan as a draft and starts nothing', async () => {
  const w = world();
  const r = await planTest(w.as('ravi'), links, {
    project: 'MKT', workType: 'brief', question: good.question,
    wayAName: good.ways.A.name, wayAHow: good.ways.A.how, wayBName: good.ways.B.name, wayBHow: good.ways.B.how,
  });
  expect(r).toEqual({
    say: 'Saved as a draft. Nothing changes for the team until a project admin starts it.',
    do: 'Give the link, and say that a project admin has to start it.', link: 'https://site.test/page/MKT',
  });
  const tests = await w.store.list<{ status: string; one: string; many: string; planned: number }>('test:');
  expect(tests.map((t) => t.value)).toMatchObject([{ status: 'draft', one: 'brief', many: 'briefs', planned: 40 }]);
  expect(w.jira.published).toEqual([]);
});

it('refuses a plan with a missing piece, a work type the project lacks, or a person who may not create', async () => {
  const w = world();
  const base = { project: 'MKT', workType: 'Brief', question: good.question, wayAName: 'A', wayAHow: 'Do A.', wayBName: 'B', wayBHow: 'Do B.' };
  expect(await planTest(w.as('ravi'), links, { ...base, workType: 'Poem' })).toEqual({
    error: true, say: 'MKT has no work type called Poem. It has: Brief, Task.', do: 'Ask which one they mean.',
  });
  expect(await planTest(w.as('ravi'), links, { ...base, question: 'Hm' })).toMatchObject({ error: true, say: 'Some fields need a look. Question: Use at least 5 characters.' });
  expect(await planTest(w.as('ravi'), links, { ...base, wayBName: 'a' })).toMatchObject({ error: true, say: 'Some fields need a look. Way B name: Give the two ways different names.' });
  expect(await planTest(w.as('ravi'), links, { ...base, wayAHow: '' })).toMatchObject({ error: true, say: 'Some fields need a look. Way A instruction: Say in a sentence how to work this way.' });
  expect(await planTest(w.as('guest'), links, base)).toMatchObject({ error: true, say: 'Only people who can create items here can plan a test.' });
});

it('takes minutes said as text, such as "90", and still refuses what is not a whole number', async () => {
  const w = world();
  await w.running(good);
  for (const m of ['ninety', '90.5', '', '-5']) {
    expect(await startItem(w.as('ravi'), links, w.newItem().key, m)).toMatchObject({ error: true, say: 'Minutes must be between 1 and 6,000.' });
  }
  expect(w.jira.drawn.size).toBe(0);
  expect(await startItem(w.as('ravi'), links, w.newItem().key, ' 90 ')).toMatchObject({ state: 'yours' });
});

it('tells the caller which item it drew, once, so the summary can follow', async () => {
  const w = world();
  await w.running(good);
  const item = w.newItem();
  const seen: string[] = [];
  const after = async (id: string) => { seen.push(id); };
  await startItem(w.as('ravi'), links, item.key, 90, after);
  await startItem(w.as('ravi'), links, item.key, 90, after);
  expect(seen).toEqual([item.id]);
});

it('takes a project given as a number', async () => {
  const w = world();
  await w.running(good);
  expect(await getResult(w.as('ravi'), links, { project: 10001 })).toMatchObject({ question: good.question });
});

it('saves a plan for work already being tested, and says the running test is in the way', async () => {
  const w = world();
  await w.running(good);
  const r = await planTest(w.as('ravi'), links, {
    project: 'MKT', workType: 'Brief', question: 'Does a second look help?', wayAName: 'One look', wayAHow: 'Look once.', wayBName: 'Two looks', wayBHow: 'Look twice.',
  });
  expect(r).toMatchObject({ say: `Saved as a draft. Nothing changes for the team until a project admin starts it. “Brief” is already being tested: ${good.question} One test at a time for each kind of work.` });
});
