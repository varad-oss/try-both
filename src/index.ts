import { getAppContext } from '@forge/api';
import Resolver from '@forge/resolver';
import { actions, projectPage } from './entry/actions';
import { panelLabel as labelFor } from './entry/label';
import { call, handlers, type Req } from './entry/resolver';
import { forgeJira } from './ports/forge-jira';
import { kvsStore } from './ports/forge-store';
import type { Ctx } from './service/context';

const random = (): number => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;
const ctxFor = (me: string): Ctx => ({ store: kvsStore(), jira: forgeJira(), me, now: Date.now, random });

const table = handlers(ctxFor);
const resolverDefinitions = new Resolver();
for (const name of table.fns.keys()) resolverDefinitions.define(name, (req) => call(table, name, req as unknown as Req));

export const resolver = resolverDefinitions.getDefinitions();
export const panelLabel = (payload: Parameters<typeof labelFor>[1], context: Parameters<typeof labelFor>[2]) => labelFor(ctxFor, payload, context ?? {});

/** The agent's and the MCP tools' five actions. */
const tools = actions(ctxFor, (base, project) => {
  const app = getAppContext();
  return projectPage(base, project, app.appAri.appId, app.environmentAri.environmentId);
});
export const actionGetWay = tools.getWay;
export const actionStart = tools.start;
export const actionResult = tools.result;
export const actionWhatWorks = tools.whatWorks;
export const actionPlan = tools.plan;
