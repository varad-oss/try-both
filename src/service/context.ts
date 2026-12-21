import type { Jira } from '../ports/jira';
import type { Store } from '../ports/store';

/** Everything a use case needs. `me` comes from Forge's context, never from the input. */
export interface Ctx {
  store: Store;
  jira: Jira;
  me: string;
  now: () => number;
  random: () => number;
}

/** `note`: a sentence to show beside a change that worked, such as a comment that could not be added. */
export type Result<T> = { ok: true; data: T; note?: string } | { ok: false; say: string; errors?: Record<string, string> };

export const done = <T>(data: T): Result<T> => ({ ok: true, data });
export const refuse = <T = never>(say: string, errors?: Record<string, string>): Result<T> =>
  errors === undefined ? { ok: false, say } : { ok: false, say, errors };
