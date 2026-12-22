import { invoke, router, view } from '@forge/bridge';
import type { PageFunction, PageFunctions, Reply } from '../../src/core/functions';

/** Calls one server function. Who asks and which project come from Forge's context, not from here. */
export async function call<K extends PageFunction>(name: K, payload: PageFunctions[K]['in']): Promise<Reply<PageFunctions[K]['out']>> {
  return (await invoke(name, payload)) as Reply<PageFunctions[K]['out']>;
}

/** Opens a work item in Jira, in this tab. */
export async function openItem(key: string): Promise<void> {
  await router.navigate(`/browse/${encodeURIComponent(key)}`);
}

/** Lets Jira's own tokens decide colours, spacing and dark mode. */
export async function start(): Promise<void> {
  await view.theme.enable();
}
