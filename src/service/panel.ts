import { panelView, type PanelInput, type PanelView } from '../core/panel';
import type { Answer, Piece, Test } from '../core/model';
import { SAY } from '../core/words';
import { done, refuse, type Ctx, type Result } from './context';
import { guessKey, type GuessRecord } from './guesses';
import { testFor } from './pieces';
import { placeKeys, type ItemMark } from './places';
import { summary } from './results';
import { sampleProgress } from './sample';
import { keys, loadTest } from './tests';

/** The panel of one item, for the person who asks. Only the view leaves the server. */
export async function getPanel(ctx: Ctx, itemId: string, timeZone: string): Promise<Result<PanelView>> {
  const item = await ctx.jira.item(itemId);
  if (!item) return refuse(SAY.cantOpen);
  const mayEdit = (await ctx.jira.rights(item.projectId)).edit;
  const base = { me: ctx.me, now: ctx.now(), timeZone: typeof timeZone === 'string' ? timeZone : 'UTC', mayEdit, names: {}, myGuess: null };

  const mark = await ctx.store.get<ItemMark>(placeKeys.item(item.id));
  let input: PanelInput;
  if (mark) {
    const test = (await loadTest(ctx, mark.testId)) ?? null;
    if (!test) return done({ state: 'none' });
    const piece = mark.n === undefined ? undefined : await ctx.store.get<Piece>(placeKeys.piece(test.id, mark.n));
    const answer = piece ? await ctx.store.get<Answer>(placeKeys.answer(test.id, piece.n)) : undefined;
    input = { ...base, test, place: 'marked', mark, ...(piece && { piece }), ...(answer && { answer }) };
    if (piece && (answer || piece.cancelled !== undefined)) {
      const s = await summary(ctx, test.id);
      input.progress = { finished: s.progress.finished, planned: test.planned };
    }
    const people = piece ? [piece.maker, ...(piece.handed ? [piece.handed.to] : [])] : [];
    if (people.length > 0) input.names = await ctx.jira.names(people);
  } else {
    const running = await testFor(ctx, item);
    if (running) input = { ...base, test: running, place: 'enter' };
    else {
      const tipped = await tipFor(ctx, item.projectId, item.workTypeId, item.labels, item.created);
      if (!tipped) return done({ state: 'none' });
      const s = await summary(ctx, tipped.id);
      input = { ...base, test: tipped, place: 'tip', tip: { finished: s.progress.finished, sentence: s.judgement.sentence } };
    }
  }
  if (input.test?.sample) {
    // The sample asks for no guess, and counts the visitor's piece with the made-up ones.
    input.myGuess = { skipped: true };
    if (input.progress) input.progress = await sampleProgress(ctx, input.test.projectId);
  } else if (input.test) {
    const g = await ctx.store.get<GuessRecord>(guessKey(input.test.id, ctx.me));
    input.myGuess = !g ? null : 'way' in g ? { way: g.way } : { skipped: true };
  }
  return done(panelView(input));
}

/** The ended test whose chosen way new items of this kind show, if the item came after the decision. */
async function tipFor(ctx: Ctx, projectId: string, workTypeId: string, labels: string[], created: number): Promise<Test | undefined> {
  const id = await ctx.store.get<string>(keys.tip(projectId, workTypeId));
  const t = id === undefined ? undefined : await loadTest(ctx, id);
  const d = t?.decision;
  if (!t || !d || !d.showOnNew || d.choice === 'free' || t.status !== 'ended') return undefined;
  return created >= d.at && (t.label === '' || labels.includes(t.label)) ? t : undefined;
}
