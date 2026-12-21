import type { Answer, Piece, Test } from '../core/model';
import type { Ctx } from './context';

/** What the key `item:{issueId}` holds. Without `n` and `out`, a draw has begun but has no place yet. */
export interface ItemMark { testId: string; n?: number; out?: { reason: string; by: string; at: number } }

const place = (n: number) => String(n).padStart(4, '0');
export const placeKeys = {
  item: (issueId: string) => `item:${issueId}`,
  piece: (testId: string, n: number) => `piece:${testId}:${place(n)}`,
  answer: (testId: string, n: number) => `answer:${testId}:${place(n)}`,
};

const GROUP = 25;

/**
 * Reads the places from 0 up, in groups, until a group has a gap. Returns the pieces seen and the
 * first empty place seen. A group read is not one moment, so places after that one may be filled:
 * the walk must start at the first empty place, never at the number counted.
 */
export async function readPlaces(ctx: Ctx, t: Test): Promise<{ seen: (Piece | undefined)[]; firstEmpty: number }> {
  const seen: (Piece | undefined)[] = [];
  for (let from = 0; from < t.planned; from += GROUP) {
    const places = [...Array(Math.min(GROUP, t.planned - from)).keys()].map((i) => from + i);
    const group = await ctx.store.getMany<Piece>(places.map((n) => placeKeys.piece(t.id, n)));
    seen.push(...group);
    const gap = group.indexOf(undefined);
    if (gap >= 0) return { seen, firstEmpty: from + gap };
  }
  return { seen, firstEmpty: t.planned };
}

/** Every drawn piece in order of place, with its answer if there is one. */
export async function readAll(ctx: Ctx, t: Test): Promise<{ pieces: Piece[]; answers: (Answer | undefined)[] }> {
  const { seen } = await readPlaces(ctx, t);
  const pieces = seen.filter((p): p is Piece => p !== undefined);
  const answers = await ctx.store.getMany<Answer>(pieces.map((p) => placeKeys.answer(t.id, p.n)));
  return { pieces, answers };
}

/**
 * For a writer that may have raced a delete of its test: if the test is gone, removes the keys it
 * wrote and says so. Called after the writes, so a delete that finished first is always seen.
 */
export async function undoIfGone(ctx: Ctx, testId: string, written: readonly string[]): Promise<boolean> {
  if ((await ctx.store.get(`test:${testId}`)) !== undefined) return false;
  for (const key of written) await ctx.store.delete(key);
  return true;
}
