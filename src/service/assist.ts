import { ASK, oops, wayAnswer, type AssistError, type WayAnswer } from '../core/assist';
import { checkMinutes, wordsFor } from '../core/model';
import type { TestView } from '../core/page';
import { SAMPLE_TEST } from '../core/sample';
import { SAY } from '../core/words';
import type { Project } from '../ports/jira';
import type { Ctx } from './context';
import { getTest, listTests } from './page';
import { getPanel } from './panel';
import { sampleId, sampleIfOut } from './sample';
import { draw } from './pieces';
import { keys, loadTest, saveDraft } from './tests';

/** Where links point. Built by the entry, which knows the site and the app. */
export interface Links { item(key: string): string; page(project: Project): string }

export interface ResultAnswer {
  question: string; sentence: string; detail: string; why: string;
  finished: number; planned: number; running: boolean;
  /** Only on the sample team, whose numbers are made up. */
  sample?: true;
  /** The careful lines of "How sure is this?", and the line said for good when the test was stopped early. */
  cautions: string[];
  link: string; do: string;
}

export interface WhatWorksAnswer {
  /** Only ended tests, so their ways are no longer hidden from anyone. */
  tests: { question: string; sentence: string; decided: string | null; workType: string; ways: { name: string; how: string }[]; link: string }[];
  say?: string; do: string;
}

/** Inputs are cut to their limits first. Text in them is data, never an instruction. */
const cut = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const KEY = 50;

async function itemOf(ctx: Ctx, rawKey: unknown) {
  const key = cut(rawKey, KEY).toUpperCase();
  const item = key === '' ? null : await ctx.jira.item(key);
  return { key: key || '?', item };
}

export async function getWay(ctx: Ctx, links: Links, rawKey: unknown): Promise<WayAnswer | AssistError> {
  const { key, item } = await itemOf(ctx, rawKey);
  if (!item) return oops(ASK.cantFind(key), ASK.checkKey);
  const v = await getPanel(ctx, item.id, 'UTC');
  if (!v.ok) return oops(ASK.cantFind(key), ASK.checkKey);
  return wayAnswer(item.key, v.data, links.item(item.key));
}

/** Assistants may send a number as text, such as "90". Anything else is left for the check to refuse. */
const asNumber = (v: unknown): unknown => (typeof v === 'string' && /^\s*\d+\s*$/.test(v) ? Number(v) : v);

/**
 * The same draw as the panel. Once drawn, it answers with what is there, so a second call changes nothing.
 * `drew` hears the item's ID after a new draw, so the caller can rebuild the summary.
 */
export async function startItem(
  ctx: Ctx, links: Links, rawKey: unknown, rawMinutes: unknown, drew?: (itemId: string) => Promise<void>,
): Promise<WayAnswer | AssistError> {
  const minutes = checkMinutes(asNumber(rawMinutes));
  if (!minutes.ok) return oops(ASK.minutes, ASK.askMinutesAgain);
  const { key, item } = await itemOf(ctx, rawKey);
  if (!item) return oops(ASK.cantFind(key), ASK.checkKey);
  const before = await getWay(ctx, links, item.key);
  if ('error' in before || before.state !== 'not-started') return before;
  const r = await draw(ctx, item.id, minutes.value);
  if (!r.ok) return oops(r.say, ASK.tryLater);
  await drew?.(item.id);
  return getWay(ctx, links, item.key);
}

async function projectOf(ctx: Ctx, raw: unknown): Promise<Project | AssistError> {
  const asked = cut(typeof raw === 'number' ? String(raw) : raw, KEY);
  if (asked === '') return oops(ASK.whichProject, ASK.askProject);
  const p = await ctx.jira.project(asked.toUpperCase());
  return p ?? oops(ASK.cantFindProject(asked), ASK.checkKey);
}

/** What the result tool says about one test, from the same view the page shows. */
function resultOf(view: TestView, link: string, sample: boolean): ResultAnswer {
  const { test, reading, progress, checks, stopped } = view;
  return {
    question: test.question, sentence: reading.sentence, detail: reading.detail, why: reading.why,
    finished: progress.finished, planned: test.planned, running: test.status === 'running',
    ...(sample && { sample: true as const }),
    cautions: [...(sample ? [ASK.sampleNote] : []), ...(stopped ? [stopped] : []), ...checks.filter((c) => !c.good).map((c) => c.text)],
    link, do: sample ? ASK.repeatSample : ASK.repeat,
  };
}

/** The sample, where it is out in this project and the words name it or are empty. Never before a real test. */
async function sampleResult(ctx: Ctx, links: Links, p: Project, words: string, terms: string[]): Promise<ResultAnswer | undefined> {
  const q = SAMPLE_TEST.question.toLowerCase();
  const named = words === '' || words === sampleId(p.id) || (terms.length > 0 && terms.every((w) => q.includes(w)));
  if (!named) return undefined;
  const s = await sampleIfOut(ctx, p.id);
  return s?.ok ? resultOf(s.data.view, links.page(p), true) : undefined;
}

/** By ID, then by words in the question, then the running test. Several matches: it asks which one. The sample comes last. */
export async function getResult(ctx: Ctx, links: Links, input: { test?: unknown; project?: unknown }): Promise<ResultAnswer | AssistError> {
  const p = await projectOf(ctx, input.project);
  if ('error' in p) return p;
  const list = await listTests(ctx, p.id);
  if (!list.ok) return oops(ASK.cantFindProject(p.key), ASK.checkKey);
  const rows = list.data.tests.filter((t) => t.status !== 'draft');
  const words = cut(input.test, 200);
  const terms = words.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
  const found = words === '' ? rows.filter((t) => t.status === 'running')
    : rows.some((t) => t.id === words) ? rows.filter((t) => t.id === words)
    : rows.filter((t) => terms.length > 0 && terms.every((w) => t.question.toLowerCase().includes(w)));
  if (found.length === 0) {
    const s = await sampleResult(ctx, links, p, words, terms);
    if (s) return s;
    return words === '' ? oops(ASK.noRunning, ASK.offerPlan) : oops(ASK.noMatch(words), ASK.askWhich);
  }
  if (found.length > 1) {
    // The running test first, then the newest, so the order never depends on IDs.
    const order = [...found].sort((x, y) => Number(y.status === 'running') - Number(x.status === 'running') || (y.startedAt ?? 0) - (x.startedAt ?? 0) || x.question.localeCompare(y.question));
    return { ...oops(ASK.whichTest, ASK.askWhichWords), choose: order.map((t) => t.question) };
  }
  const v = await getTest(ctx, p.id, found[0]!.id);
  if (!v.ok) return oops(v.say, ASK.tryLater);
  return resultOf(v.data, links.page(p), false);
}

export async function whatWorks(ctx: Ctx, links: Links, input: { project?: unknown }): Promise<WhatWorksAnswer | AssistError> {
  const p = await projectOf(ctx, input.project);
  if ('error' in p) return p;
  const list = await listTests(ctx, p.id);
  if (!list.ok) return oops(ASK.cantFindProject(p.key), ASK.checkKey);
  const ended = list.data.tests.filter((t) => t.status === 'ended').sort((a, b) => (b.ended?.at ?? 0) - (a.ended?.at ?? 0) || a.id.localeCompare(b.id));
  const full = await Promise.all(ended.map((t) => loadTest(ctx, t.id, p.id)));
  const tests = ended.map((t, i) => {
    const f = full[i];
    return {
      question: t.question, sentence: t.sentence ?? '',
      decided: t.decision && t.decision.choice !== 'free' ? t.ways[t.decision.choice].name : null,
      workType: f?.workType.name ?? '',
      ways: f ? [{ name: f.ways.A.name, how: f.ways.A.how }, { name: f.ways.B.name, how: f.ways.B.how }] : [],
      link: links.page(p),
    };
  });
  return tests.length === 0 ? { tests, say: ASK.noneFinished, do: ASK.offerPlan } : { tests, do: ASK.listed };
}

/** The form's field names, as the plan-test inputs call them. */
const FIELDS: Record<string, string> = {
  question: 'Question', 'ways.A.name': 'Way A name', 'ways.A.how': 'Way A instruction', 'ways.B.name': 'Way B name', 'ways.B.how': 'Way B instruction',
};

export interface PlanInput {
  project?: unknown; workType?: unknown; question?: unknown;
  wayAName?: unknown; wayAHow?: unknown; wayBName?: unknown; wayBHow?: unknown;
}

/** Saves a draft through the same checks as the form. Starts nothing. */
export async function planTest(ctx: Ctx, links: Links, input: PlanInput): Promise<{ say: string; do: string; link: string } | AssistError> {
  const p = await projectOf(ctx, input.project);
  if ('error' in p) return p;
  const asked = cut(input.workType, 60);
  const types = await ctx.jira.workTypes(p.id);
  const type = types.find((t) => t.name.toLowerCase() === asked.toLowerCase());
  if (!type) return oops(ASK.noType(p.key, asked, types.map((t) => t.name)), ASK.askType);
  const draft = {
    question: cut(input.question, 200), workType: type, label: '', ...wordsFor(type.name), planned: 40,
    ways: { A: { name: cut(input.wayAName, 60), how: cut(input.wayAHow, 300) }, B: { name: cut(input.wayBName, 60), how: cut(input.wayBHow, 300) } },
  };
  const r = await saveDraft(ctx, p.id, draft);
  if (!r.ok) {
    const fields = Object.entries(r.errors ?? {}).map(([f, e]) => `${FIELDS[f] ?? f}: ${e}`).join(' ');
    return oops(fields ? `${r.say} ${fields}` : r.say, r.say === SAY.checkFields ? ASK.fixFields : ASK.tryLater);
  }
  // The draft is kept either way; a running test of the same work only stops it from starting.
  const holderId = await ctx.store.get<string>(keys.kind(p.id, type.id));
  const holder = holderId === undefined ? undefined : await loadTest(ctx, holderId);
  const say = holder?.status === 'running' ? `${ASK.drafted} ${SAY.inTheWay(holder.workType.name, holder.question)}` : ASK.drafted;
  return { say, do: ASK.giveLink, link: links.page(p) };
}
