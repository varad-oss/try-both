import { SAY } from '../core/words';
import { done, refuse, type Ctx, type Result } from './context';
import { placeKeys, type ItemMark } from './places';
import { rebuild, sumKeys } from './results';
import { loadTest } from './tests';

const RECENT_DAYS = 28;
const DAY = 86_400_000;

/** A test is reached only from its own project's page. */
export async function inProject(ctx: Ctx, projectId: string, testId: unknown): Promise<boolean> {
  return (await loadTest(ctx, testId, projectId)) !== undefined;
}

/** The summary's number, so an open page knows when to read again. */
export async function getRev(ctx: Ctx, projectId: string, testId: unknown): Promise<Result<number>> {
  const t = await loadTest(ctx, testId, projectId);
  if (!t || !(await ctx.jira.rights(projectId)).see) return refuse(SAY.noTest);
  return done((await ctx.store.get<number>(sumKeys.rev(t.id))) ?? 0);
}

/** How many items of one kind were created in the last 28 days, for planning a test's size. */
export async function countRecent(ctx: Ctx, projectId: string, workTypeId: string, label: string): Promise<Result<{ count: number }>> {
  if (!(await ctx.jira.rights(projectId)).see) return refuse(SAY.cantOpen);
  const count = await ctx.jira.countCreated({ projectId, workTypeId, label, since: ctx.now() - RECENT_DAYS * DAY });
  return done({ count });
}

export async function workTypes(ctx: Ctx, projectId: string): Promise<Result<{ id: string; name: string }[]>> {
  if (!(await ctx.jira.rights(projectId)).see) return refuse(SAY.cantOpen);
  return done(await ctx.jira.workTypes(projectId));
}

/** After a change on an item: the summary of its test is rebuilt, so pages and the label follow. */
export async function afterItemChange(ctx: Ctx, itemId: string): Promise<void> {
  const mark = await ctx.store.get<ItemMark>(placeKeys.item(itemId));
  if (mark && (await loadTest(ctx, mark.testId))) await rebuild(ctx, mark.testId);
}
