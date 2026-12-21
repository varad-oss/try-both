import { label } from '../core/panel';
import type { Ctx } from '../service/context';
import { getPanel } from '../service/panel';
import { isConsent } from './resolver';

interface LabelPayload { extension?: { issue?: { id?: string | number } } }
interface LabelContext { principal?: { accountId?: string }; accountId?: string; timezone?: string }
type Status = { status: { type: 'lozenge'; value: { label: string; type: string } } } | Record<string, never>;

/** The lozenge on the closed panel, for the person who looks. Nothing when there is nothing to do. */
export async function panelLabel(ctxFor: (me: string) => Ctx, payload: LabelPayload, context: LabelContext): Promise<Status> {
  const me = context.principal?.accountId ?? context.accountId;
  const id = payload.extension?.issue?.id;
  if (!me || id === undefined) return {};
  try {
    const r = await getPanel(ctxFor(me), String(id), context.timezone ?? 'UTC');
    const l = r.ok ? label(r.data) : null;
    return l ? { status: { type: 'lozenge', value: { label: l.text, type: l.type } } } : {};
  } catch (e) {
    if (isConsent(e)) throw e;
    console.error(`Try Both: label failed (${e instanceof Error ? e.name : 'unknown'})`);
    return {};
  }
}
