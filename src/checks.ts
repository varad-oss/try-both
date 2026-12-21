// THROWAWAY CODE for the Task 10 check: 20 draws at the same moment. Lives only on phase2-check-draw.
import type { Ctx } from './service/context';
import { draw } from './service/pieces';
import { deleteTest } from './service/results';
import { placeKeys, type ItemMark } from './service/places';

type R = { payload?: Record<string, unknown>; context: { accountId?: string; extension?: { project?: { id?: string | number } } } };

export function checks(ctxFor: (me: string) => Ctx) {
  const ctx = (req: R) => ctxFor(String(req.context.accountId));
  return {
    checkMakeItems: async (req: R) => {
      const c = ctx(req); const projectId = String(req.context.extension?.project?.id);
      const n = Number(req.payload?.count); const type = String(req.payload?.workTypeId);
      const made = await Promise.all(Array.from({ length: n }, (_, i) => c.jira.createItem(projectId, type, `[Check] draw at once ${i + 1}`, '')));
      return made.map((m) => m && { id: m.id, key: m.key });
    },
    checkDraw: async (req: R) => {
      const started = Date.now();
      const r = await draw(ctx(req), String(req.payload?.itemId), 30);
      return { took: Date.now() - started, ...(r.ok ? { ok: true, n: r.data.n } : { ok: false, say: r.say }) };
    },
    checkPlaces: async (req: R) => {
      const c = ctx(req); const ids = (req.payload?.itemIds as string[]) ?? []; const testId = String(req.payload?.testId);
      const marks = await c.store.getMany<ItemMark>(ids.map((id) => placeKeys.item(id)));
      const pieces = await c.store.getMany<{ n: number; issueId: string }>(Array.from({ length: 30 }, (_, n) => placeKeys.piece(testId, n)));
      return { marks: marks.map((m) => m?.n ?? null), pieces: pieces.map((p) => (p ? p.issueId : null)) };
    },
    checkCleanup: async (req: R) => {
      const c = ctx(req); const ids = (req.payload?.itemIds as string[]) ?? [];
      const del = await deleteTest(c, String(req.payload?.testId));
      const gone = await Promise.all(ids.map((id) => c.jira.deleteItem(id)));
      return { test: del.ok, items: gone.filter(Boolean).length };
    },
  };
}
