import { ASK, oops } from '../core/assist';
import { SAY } from '../core/words';
import { getResult, getWay, planTest, startItem, whatWorks, type Links } from '../service/assist';
import type { Project } from '../ports/jira';
import type { Ctx } from '../service/context';
import { describe, isConsent, settle } from './resolver';

/** What Forge hands an action as its second argument. Who asks comes from here, never from the input. */
export interface ActionContext { principal?: { accountId?: string }; accountId?: string }
type Payload = Record<string, unknown> & { context?: { jira?: { projectKey?: unknown; projectId?: unknown } } };

/**
 * The five tools of the agent and of MCP. No rules here: each one reads the person from the context,
 * builds the links and calls the service. Consent requests go on to Forge untouched.
 */
export function actions(ctxFor: (me: string) => Ctx, pageUrl: (base: string, project: Project) => string) {
  const run = <T>(name: string, fn: (ctx: Ctx, links: Links, p: Payload) => Promise<T>) =>
    async (payload: unknown, context: ActionContext | undefined) => {
      // The tool's name only: no input, no person. The forty questions check which tool ran.
      console.info(`Try Both: tool ${name}`);
      const me = context?.principal?.accountId ?? context?.accountId;
      if (typeof me !== 'string' || me === '') return oops(SAY.signIn, 'Say that they need to sign in to Jira.');
      const p: Payload = payload !== null && typeof payload === 'object' ? (payload as Payload) : {};
      try {
        const ctx = ctxFor(me);
        const base = (await ctx.jira.baseUrl()).replace(/\/+$/, '');
        const links: Links = { item: (key) => `${base}/browse/${key}`, page: (project) => pageUrl(base, project) };
        return await fn(ctx, links, p);
      } catch (e) {
        if (isConsent(e)) throw e;
        console.error(`Try Both: action ${name} failed`, describe(e));
        return oops(ASK.failed, ASK.tryLater);
      }
    };
  /** The project asked for, or the one the chat is in. */
  const project = (p: Payload): unknown => (typeof p.project === 'string' && p.project.trim() !== '' ? p.project : p.context?.jira?.projectKey ?? p.context?.jira?.projectId);

  return {
    getWay: run('get-way-for-item', (ctx, links, p) => getWay(ctx, links, p.item)),
    start: run('start-item', (ctx, links, p) => startItem(ctx, links, p.item, p.expectedMinutes, (id) => settle(ctx, id))),
    result: run('get-result', (ctx, links, p) => getResult(ctx, links, { test: p.test, project: project(p) })),
    whatWorks: run('list-what-works', (ctx, links, p) => whatWorks(ctx, links, { project: project(p) })),
    plan: run('plan-test', (ctx, links, p) => planTest(ctx, links, { ...p, project: project(p) })),
  };
}

const PATHS: Record<string, string> = { business: 'core', service_desk: 'servicedesk' };

/** The Try Both page of a project. Jira's path differs by project type: on the site a business project's page is under core, and the software path gave 404. */
export const projectPage = (base: string, p: Project, appId: string, envId: string): string =>
  `${base}/jira/${PATHS[p.type] ?? 'software'}/projects/${encodeURIComponent(p.key)}/apps/${appId}/${envId}`;
