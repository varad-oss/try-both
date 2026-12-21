// THROWAWAY CODE for the ten platform checks of docs/06 (phase 0, task 2).
// It is deleted before phase 1 ends. Nothing here is the app.
import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';

type Json = Record<string, unknown>;

interface ReqContext {
  accountId?: string;
  principal?: { accountId?: string };
  extension?: { project?: { id?: string | number; key?: string }; issue?: { id?: string | number; key?: string; typeId?: string } };
}

const read = async (res: { status: number; text(): Promise<string> }): Promise<{ status: number; body: unknown }> => {
  const text = await res.text();
  try {
    return { status: res.status, body: text ? JSON.parse(text) : null };
  } catch {
    return { status: res.status, body: text };
  }
};

// Report every error, but let Forge's consent request through untouched.
const describe = (e: unknown): Json => {
  if (e instanceof Error && e.message.includes('NEEDS_AUTHENTICATION_ERR')) throw e;
  const err = e as { name?: string; code?: string; message?: string; status?: number };
  return { name: err.name, code: err.code, message: err.message, status: err.status };
};

const projectOf = (ctx: ReqContext): string => String(ctx.extension?.project?.id ?? '');
const issueOf = (ctx: ReqContext): string => String(ctx.extension?.issue?.id ?? '');

const r = new Resolver();

// Check 5 (partly) and general: who is asking, and does a read as that person work.
r.define('whoami', async ({ context }) => {
  const ctx = context as ReqContext;
  const me = await read(await api.asUser().requestJira(route`/rest/api/3/myself`));
  const body = me.body as { accountId?: string } | null;
  return { contextAccountId: ctx.accountId, myselfAccountId: body?.accountId, same: ctx.accountId === body?.accountId, project: ctx.extension?.project };
});

// Check 2: the store refuses a taken key.
r.define('kvsCheck', async () => {
  const run = `check2:${Date.now()}`;
  const once = async (key: string, value: unknown): Promise<Json> => {
    try {
      await kvs.set(key, value, { keyPolicy: 'FAIL_IF_EXISTS' });
      return { ok: true };
    } catch (e) {
      return { ok: false, ...describe(e) };
    }
  };
  const first = await once(`${run}:single`, 1);
  const second = await once(`${run}:single`, 2);
  const stored = await kvs.get(`${run}:single`);
  const started = Date.now();
  const twenty = await Promise.all(Array.from({ length: 20 }, (_, i) => once(`${run}:race`, i)));
  const took = Date.now() - started;
  const winner = await kvs.get(`${run}:race`);
  const refusals = twenty.filter((r) => !r.ok);
  await Promise.all([kvs.delete(`${run}:single`), kvs.delete(`${run}:race`)]);
  return {
    single: { first, second, stored },
    race: { succeeded: twenty.filter((r) => r.ok).length, refused: refusals.length, codes: [...new Set(refusals.map((r) => `${String(r.code)} / ${String(r.message)}`))], winner, took },
  };
});

// Check 1 helpers: work types and the app property.
r.define('workTypes', async ({ context }) => {
  const res = await read(await api.asUser().requestJira(route`/rest/api/3/project/${projectOf(context as ReqContext)}?expand=issueTypes`));
  const body = res.body as { issueTypes?: { id: string; name: string }[] } | null;
  return { status: res.status, types: (body?.issueTypes ?? []).map((t) => ({ id: t.id, name: t.name })) };
});

r.define('publishKinds', async ({ payload, context }) => {
  const { typeId, label, asText, clear } = payload as { typeId?: string; label?: string; asText?: boolean; clear?: boolean };
  const p = projectOf(context as ReqContext);
  const kind = asText
    ? { p, t: String(typeId), l: label ?? '', s: Date.now() }
    : { p: Number(p), t: Number(typeId), l: label ?? '', s: Date.now() };
  const value = { kinds: clear ? [] : [kind] };
  const put = await api.asApp().requestJira(route`/rest/forge/1/app/properties/try-both`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value),
  });
  const back = await read(await api.asApp().requestJira(route`/rest/forge/1/app/properties/try-both`));
  return { putStatus: put.status, sent: value, readBack: back };
});

// Check 9: counting work.
r.define('countRecent', async ({ payload, context }) => {
  const { typeId } = payload as { typeId: string };
  const p = projectOf(context as ReqContext);
  if (!/^\d+$/.test(p) || !/^\d+$/.test(typeId)) return { error: 'IDs must be digits' };
  const jql = `project = ${p} AND issuetype = ${typeId} AND created >= -28d`;
  const approx = await read(await api.asUser().requestJira(route`/rest/api/3/search/approximate-count`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jql }),
  }));
  let counted = 0;
  let next: string | undefined;
  do {
    const res = await read(await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jql, fields: ['id'], maxResults: 100, ...(next ? { nextPageToken: next } : {}) }),
    }));
    const body = res.body as { issues?: unknown[]; nextPageToken?: string } | null;
    counted += body?.issues?.length ?? 0;
    next = body?.nextPageToken;
  } while (next && counted < 200);
  return { jql, approximate: approx, counted };
});

// Panel helpers: checks 1, 3, 7 and 8.
r.define('panelInfo', async ({ context }) => {
  const ctx = context as ReqContext;
  const prop = await read(await api.asApp().requestJira(route`/rest/api/3/issue/${issueOf(ctx)}/properties/try-both`));
  return { issue: ctx.extension?.issue, project: ctx.extension?.project, property: prop, me: ctx.accountId };
});

r.define('markDrawn', async ({ payload, context }) => {
  const { on } = payload as { on: boolean };
  const id = issueOf(context as ReqContext);
  const res = on
    ? await api.asApp().requestJira(route`/rest/api/3/issue/${id}/properties/try-both`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ in: 1 }),
      })
    : await api.asApp().requestJira(route`/rest/api/3/issue/${id}/properties/try-both`, { method: 'DELETE' });
  return { status: res.status };
});

r.define('echoUser', async ({ payload, context }) => {
  const { accountId } = payload as { accountId?: string };
  return { received: accountId, typeofReceived: typeof accountId, askedBy: (context as ReqContext).accountId };
});

r.define('mention', async ({ payload, context }) => {
  const { accountId } = payload as { accountId: string };
  const id = issueOf(context as ReqContext);
  const body = {
    type: 'doc', version: 1,
    content: [{ type: 'paragraph', content: [
      { type: 'mention', attrs: { id: accountId } },
      { type: 'text', text: ' Try Both check 8: could you use it as it was? Answer in the Try Both panel.' },
    ] }],
  };
  const res = await read(await api.asUser().requestJira(route`/rest/api/3/issue/${id}/comment`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body }),
  }));
  return { status: res.status };
});

export const resolver = r.getDefinitions();

// Check 7: the label on the closed panel.
export const panelLabel = async (payload: { extension?: { issue?: { id?: string } } }): Promise<Json> => {
  const id = String(payload.extension?.issue?.id ?? '');
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${id}/properties/try-both`);
  const done = res.status === 200;
  return { status: { type: 'lozenge', value: { label: done ? 'Done' : 'Draw', type: done ? 'success' : 'new' } } };
};

// Checks 5 and 6: who is asking, when called from Rovo chat or an outside assistant.
export const actionGetWay = async (payload: Json, context: ReqContext): Promise<Json> => {
  const fromPrincipal = context.principal?.accountId;
  const fromContext = context.accountId;
  console.log(JSON.stringify({ check: 5, contextKeys: Object.keys(context), fromPrincipal, fromContext }));
  const me = await read(await api.asUser().requestJira(route`/rest/api/3/myself`));
  const myself = (me.body as { accountId?: string } | null)?.accountId;
  return {
    say: `Check 5. Item asked about: ${String(payload.item)}. Account from context.principal: ${String(fromPrincipal)}. From context.accountId: ${String(fromContext)}. Read as that person gave: ${String(myself)} (status ${me.status}).`,
    do: 'Repeat the say text word for word.',
  };
};

const notYet = async (): Promise<Json> => ({ error: true, say: 'This part of Try Both is not built yet.', do: 'Tell the person it is not built yet.' });
export const actionStart = notYet;
export const actionResult = notYet;
export const actionWhatWorks = notYet;
export const actionPlan = notYet;
