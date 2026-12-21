import Resolver from '@forge/resolver';
import { panelLabel as labelFor } from './entry/label';
import { call, handlers, type Req } from './entry/resolver';
import { forgeJira } from './ports/forge-jira';
import { kvsStore } from './ports/forge-store';
import type { Ctx } from './service/context';
import { checks } from './checks';

const random = (): number => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;
const ctxFor = (me: string): Ctx => ({ store: kvsStore(), jira: forgeJira(), me, now: Date.now, random });

const table = handlers(ctxFor);
const resolverDefinitions = new Resolver();
for (const name of table.fns.keys()) resolverDefinitions.define(name, (req) => call(table, name, req as unknown as Req));

for (const [name, fn] of Object.entries(checks(ctxFor))) resolverDefinitions.define(name, (req) => fn(req as never));
export const resolver = resolverDefinitions.getDefinitions();
export const panelLabel = (payload: Parameters<typeof labelFor>[1], context: Parameters<typeof labelFor>[2]) => labelFor(ctxFor, payload, context ?? {});

/** The agent's and the MCP tools' actions arrive in phase 4. Until then they say so plainly. */
export const notYet = async () => ({ say: 'Try Both is still being built. This tool will work soon.' });
