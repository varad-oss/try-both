import type { Way } from '../core/model';
import { SAY } from '../core/words';
import { done, refuse, type Ctx, type Result } from './context';
import { loadTest } from './tests';

export type GuessRecord = { way: Way; at: number } | { skipped: true; at: number };

export const guessKey = (testId: string, accountId: string) => `guess:${testId}:${accountId}`;

/** A person's one guess, before their first draw. Later guesses change nothing. Nobody else reads it. */
export async function guess(ctx: Ctx, testId: string, way: Way | null): Promise<Result<null>> {
  const t = await loadTest(ctx, testId);
  if (!t || t.status !== 'running') return refuse(SAY.notRunning);
  if (!(await ctx.jira.rights(t.projectId)).see) return refuse(SAY.cantOpen);
  if (way !== null && way !== 'A' && way !== 'B') return refuse(SAY.chooseWay);
  const record: GuessRecord = way === null ? { skipped: true, at: ctx.now() } : { way, at: ctx.now() };
  await ctx.store.setNew(guessKey(t.id, ctx.me), record);
  return done(null);
}

/** After a first draw: a person who has seen a way can no longer guess. */
export async function skipGuess(ctx: Ctx, testId: string): Promise<void> {
  await ctx.store.setNew(guessKey(testId, ctx.me), { skipped: true, at: ctx.now() } satisfies GuessRecord);
}
