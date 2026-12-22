import api, { route } from '@forge/api';
import { SAMPLE_LABEL } from '../core/model';
import type { CountQuery, Item, Jira, Kind, Rights } from './jira';

interface Reply { ok: boolean; status: number; json(): Promise<unknown> }
interface Requester { requestJira(path: ReturnType<typeof route>, init?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<Reply> }
/** The part of @forge/api this app uses. Tests pass a stand-in. */
export interface ApiLike { asUser(): Requester; asApp(): Requester }

const DIGITS = /^\d+$/;
const LABEL = /^[^\s"'\\]{1,255}$/;
const MINUTE = 60_000;
const JSON_HEADERS = { Accept: 'application/json', 'Content-Type': 'application/json' };
const PERMISSIONS = 'BROWSE_PROJECTS,EDIT_ISSUES,CREATE_ISSUES,DELETE_ISSUES,ADMINISTER_PROJECTS';

/** Sample items never count as real work. An empty label list must be asked for, since `!=` skips it. */
const NOT_SAMPLE = ` AND (labels IS EMPTY OR labels != "${SAMPLE_LABEL}")`;

/** Item IDs per JQL count, to keep the query short. */
const AMONG = 100;

/** JQL for one kind of work since a moment. IDs must be digits and a label may hold no quotes. */
export function kindJql(q: CountQuery, now: number): string | null {
  if (!DIGITS.test(q.projectId) || !DIGITS.test(q.workTypeId) || (q.label !== '' && !LABEL.test(q.label))) return null;
  if (q.among?.some((id) => !DIGITS.test(id))) return null;
  const ago = (t: number) => Math.max(1, Math.ceil((now - t) / MINUTE));
  const until = q.until === undefined ? '' : ` AND created <= -${Math.max(0, Math.floor((now - q.until) / MINUTE))}m`;
  const among = q.among === undefined ? '' : ` AND id in (${q.among.join(', ')})`;
  return `project = ${q.projectId} AND issuetype = ${q.workTypeId}${q.label ? ` AND labels = "${q.label}"` : ''}${NOT_SAMPLE} AND created >= -${ago(q.since)}m${until}${among}`;
}

/**
 * Jira as the person who asks; `markDrawn`, `unmarkDrawn` and `publishKinds` as the app. HTTP failures become
 * null or false. Thrown errors, `NEEDS_AUTHENTICATION_ERR` first of all, are never caught here.
 */
export function forgeJira(a: ApiLike = api as unknown as ApiLike, now: () => number = Date.now): Jira {
  const user = () => a.asUser();
  const body = async <T>(r: Reply): Promise<T | null> => (r.ok ? ((await r.json()) as T) : null);
  const post = (path: ReturnType<typeof route>, data: unknown) => user().requestJira(path, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) });
  const count = async (q: CountQuery, extra: string): Promise<number> => {
    if (q.among && q.among.length > AMONG) {
      let sum = 0;
      for (let from = 0; from < q.among.length; from += AMONG) sum += await count({ ...q, among: q.among.slice(from, from + AMONG) }, extra);
      return sum;
    }
    if (q.among?.length === 0) return 0;
    const jql = kindJql(q, now());
    if (jql === null) return 0;
    const r = await body<{ count?: number }>(await post(route`/rest/api/3/search/approximate-count`, { jql: jql + extra }));
    return r?.count ?? 0;
  };

  return {
    async item(idOrKey) {
      const r = await user().requestJira(route`/rest/api/3/issue/${idOrKey}?fields=project,issuetype,labels,created`, { headers: JSON_HEADERS });
      const i = await body<{ id: string; key: string; fields: { project: { id: string }; issuetype: { id: string }; labels?: string[]; created: string } }>(r);
      if (!i) return null;
      return { id: String(i.id), key: i.key, projectId: String(i.fields.project.id), workTypeId: String(i.fields.issuetype.id), labels: i.fields.labels ?? [], created: Date.parse(i.fields.created) } satisfies Item;
    },
    async rights(projectId) {
      const none: Rights = { see: false, edit: false, create: false, delete: false, manage: false };
      if (!DIGITS.test(projectId)) return none;
      const r = await body<{ permissions: Record<string, { havePermission: boolean }> }>(
        await user().requestJira(route`/rest/api/3/mypermissions?projectId=${projectId}&permissions=${PERMISSIONS}`, { headers: JSON_HEADERS }));
      const has = (p: string) => r?.permissions[p]?.havePermission === true;
      return r ? { see: has('BROWSE_PROJECTS'), edit: has('EDIT_ISSUES'), create: has('CREATE_ISSUES'), delete: has('DELETE_ISSUES'), manage: has('ADMINISTER_PROJECTS') } : none;
    },
    async project(keyOrId) {
      if (!/^[A-Za-z][A-Za-z0-9_]{0,49}$|^\d{1,11}$/.test(keyOrId)) return null;
      const p = await body<{ id: string; key: string; projectTypeKey?: string }>(await user().requestJira(route`/rest/api/3/project/${keyOrId}`, { headers: JSON_HEADERS }));
      return p ? { id: String(p.id), key: p.key, type: p.projectTypeKey ?? 'software' } : null;
    },
    async baseUrl() {
      const s = await body<{ baseUrl?: string }>(await user().requestJira(route`/rest/api/3/serverInfo`, { headers: JSON_HEADERS }));
      return s?.baseUrl ?? '';
    },
    async workTypes(projectId) {
      if (!DIGITS.test(projectId)) return [];
      const r = await body<{ issueTypes?: { id: string; name: string; subtask?: boolean }[] }>(
        await user().requestJira(route`/rest/api/3/project/${projectId}?expand=issueTypes`, { headers: JSON_HEADERS }));
      return (r?.issueTypes ?? []).filter((t) => !t.subtask).map((t) => ({ id: String(t.id), name: t.name }));
    },
    countCreated: (q) => count(q, ''),
    countDone: (q) => count(q, ' AND statusCategory = Done'),
    async titles(ids) {
      const out: Record<string, string> = {};
      for (let from = 0; from < ids.length; from += 100) {
        const r = await body<{ issues?: { id: string; fields: { summary: string } }[] }>(
          await post(route`/rest/api/3/issue/bulkfetch`, { issueIdsOrKeys: ids.slice(from, from + 100), fields: ['summary'] }));
        for (const i of r?.issues ?? []) out[String(i.id)] = i.fields.summary;
      }
      return out;
    },
    async names(accountIds) {
      const out: Record<string, string> = {};
      for (let from = 0; from < accountIds.length; from += 50) {
        const params = new URLSearchParams(accountIds.slice(from, from + 50).map((id) => ['accountId', id]));
        const r = await body<{ values?: { accountId: string; displayName: string }[] }>(
          await user().requestJira(route`/rest/api/3/user/bulk?${params}`, { headers: JSON_HEADERS }));
        for (const u of r?.values ?? []) out[u.accountId] = u.displayName;
      }
      return out;
    },
    async canSee(accountId, itemKey) {
      const r = await body<{ accountId?: string }[]>(await user().requestJira(
        route`/rest/api/3/user/viewissue/search?accountId=${accountId}&issueKey=${itemKey}&maxResults=10`, { headers: JSON_HEADERS }));
      return Array.isArray(r) && r.some((u) => u.accountId === accountId);
    },
    async comment(itemId, to, text) {
      const doc = { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [
        { type: 'mention', attrs: { id: to.id, text: `@${to.name}` } },
        { type: 'text', text: `, ${text}` },
      ] }] };
      return (await post(route`/rest/api/3/issue/${itemId}/comment`, { body: doc })).ok;
    },
    async createItem(projectId, workTypeId, title, label) {
      const fields = { project: { id: projectId }, issuetype: { id: workTypeId }, summary: title, ...(label && { labels: [label] }) };
      const r = await body<{ id: string }>(await post(route`/rest/api/3/issue`, { fields }));
      return r ? this.item(String(r.id)) : null;
    },
    async deleteItem(itemId) {
      const r = await user().requestJira(route`/rest/api/3/issue/${itemId}`, { method: 'DELETE' });
      // Already gone, as after a removal that was cut short and then tried again.
      return r.ok || r.status === 404;
    },
    async markDrawn(itemId) {
      const r = await a.asApp().requestJira(route`/rest/api/3/issue/${itemId}/properties/try-both`, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify({ in: 1 }) });
      return r.ok;
    },
    async unmarkDrawn(itemId) {
      return (await a.asApp().requestJira(route`/rest/api/3/issue/${itemId}/properties/try-both`, { method: 'DELETE' })).ok;
    },
    async publishKinds(kinds: readonly Kind[]) {
      const r = await a.asApp().requestJira(route`/rest/forge/1/app/properties/try-both`, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify({ kinds }) });
      return r.ok;
    },
  };
}
