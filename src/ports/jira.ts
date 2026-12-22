/** One running test or chosen way, as the app property holds it for display conditions. */
export interface Kind {
  /** Project ID. */
  p: number;
  /** Work type ID. */
  t: number;
  /** Label, or '' for every item of the type. */
  l: string;
  /** Only items created at or after this moment. */
  s: number;
}

export interface Item {
  id: string;
  key: string;
  projectId: string;
  workTypeId: string;
  labels: string[];
  created: number;
}

/** `type` is Jira's project type key: software, business or service_desk. */
export interface Project { id: string; key: string; type: string }

export interface Rights { see: boolean; edit: boolean; create: boolean; delete: boolean; manage: boolean }

export interface CountQuery {
  projectId: string; workTypeId: string; label: string; since: number;
  /** Only items created up to this moment. */
  until?: number;
  /** Only these item IDs. An empty list counts none. */
  among?: readonly string[];
}

/** Jira, as the person who asks, except `markDrawn`, `unmarkDrawn` and `publishKinds`, which act as the app. */
export interface Jira {
  /** Null when it does not exist or this person may not see it. */
  item(idOrKey: string): Promise<Item | null>;
  rights(projectId: string): Promise<Rights>;
  /** A project by key or ID, as this person sees it. Null when it does not exist or they may not see it. */
  project(keyOrId: string): Promise<Project | null>;
  /** The site's address, such as https://example.atlassian.net, for links. */
  baseUrl(): Promise<string>;
  workTypes(projectId: string): Promise<{ id: string; name: string }[]>;
  countCreated(q: CountQuery): Promise<number>;
  countDone(q: CountQuery): Promise<number>;
  /** Titles of the items this person may see; the others are left out. */
  titles(ids: readonly string[]): Promise<Record<string, string>>;
  names(accountIds: readonly string[]): Promise<Record<string, string>>;
  canSee(accountId: string, itemKey: string): Promise<boolean>;
  comment(itemId: string, to: { id: string; name: string }, text: string): Promise<boolean>;
  createItem(projectId: string, workTypeId: string, title: string, label: string): Promise<Item | null>;
  deleteItem(itemId: string): Promise<boolean>;
  markDrawn(itemId: string): Promise<boolean>;
  /** Takes the panel off an item whose test was deleted. */
  unmarkDrawn(itemId: string): Promise<boolean>;
  publishKinds(kinds: readonly Kind[]): Promise<boolean>;
}
