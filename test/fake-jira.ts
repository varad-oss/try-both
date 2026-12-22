import type { CountQuery, Item, Jira, Kind, Rights } from '../src/ports/jira';

export const PROJECT = '10001';
/** A second project the people here may also work in. It has no items. */
export const OTHER = '10002';
export const TYPES = [{ id: '10042', name: 'Brief' }, { id: '10043', name: 'Task' }];
export const PEOPLE: Record<string, { name: string; rights: Rights }> = {
  owner: { name: 'Olu Owner', rights: { see: true, edit: true, create: true, delete: true, manage: true } },
  ravi: { name: 'Ravi', rights: { see: true, edit: true, create: true, delete: false, manage: false } },
  mina: { name: 'Mina', rights: { see: true, edit: true, create: true, delete: false, manage: false } },
  asha: { name: 'Asha', rights: { see: true, edit: true, create: true, delete: false, manage: false } },
  tomas: { name: 'Tomás', rights: { see: true, edit: true, create: true, delete: false, manage: false } },
  ada: { name: 'Ada', rights: { see: true, edit: true, create: true, delete: false, manage: false } },
  jonas: { name: 'Jonas', rights: { see: true, edit: true, create: true, delete: false, manage: false } },
  guest: { name: 'Gus Guest', rights: { see: true, edit: false, create: false, delete: false, manage: false } },
  stranger: { name: 'Sam Stranger', rights: { see: false, edit: false, create: false, delete: false, manage: false } },
};

/** What the fake Jira holds and was told. Shared by every person's view of it. */
export class JiraState {
  items = new Map<string, Item & { title: string; done?: number }>();
  hidden = new Map<string, Set<string>>();
  comments: { item: string; to: string; text: string }[] = [];
  published: Kind[][] = [];
  drawn = new Set<string>();
  private next = 20001;
  constructor(private readonly now: () => number) {}

  add(type: string, label: string, title = ''): Item {
    const n = this.next++;
    const item: Item = { id: String(n), key: `MKT-${n - 20000}`, projectId: PROJECT, workTypeId: type, labels: label ? [label] : [], created: this.now() };
    this.items.set(item.id, { ...item, title: title || `Item ${item.key}` });
    return item;
  }
  hide(itemId: string, person: string): void {
    this.hidden.set(itemId, new Set([...(this.hidden.get(itemId) ?? []), person]));
  }
  find(idOrKey: string): (Item & { title: string }) | undefined {
    return this.items.get(idOrKey) ?? [...this.items.values()].find((i) => i.key === idOrKey);
  }
  sees(person: string, idOrKey: string): boolean {
    const i = this.find(idOrKey);
    return i !== undefined && PEOPLE[person]?.rights.see === true && !this.hidden.get(i.id)?.has(person);
  }

  as(person: string): Jira {
    const s = this;
    const plain = (i: Item): Item => ({ id: i.id, key: i.key, projectId: i.projectId, workTypeId: i.workTypeId, labels: [...i.labels], created: i.created });
    const count = (q: CountQuery, doneOnly: boolean) =>
      [...s.items.values()].filter((i) => i.projectId === q.projectId && i.workTypeId === q.workTypeId && (q.label === '' || i.labels.includes(q.label)) && i.created >= q.since && (q.until === undefined || i.created <= q.until) && (q.among === undefined || q.among.includes(i.id)) && (!doneOnly || i.done !== undefined)).length;
    return {
      async item(idOrKey) {
        const i = s.find(idOrKey);
        return i && s.sees(person, i.id) ? plain(i) : null;
      },
      async rights(projectId) {
        const none = { see: false, edit: false, create: false, delete: false, manage: false };
        // The same rights in MKT and one other project; nobody has rights anywhere else.
        return projectId === PROJECT || projectId === OTHER ? { ...(PEOPLE[person]?.rights ?? none) } : none;
      },
      async workTypes() { return TYPES.map((t) => ({ ...t })); },
      async project(keyOrId) {
        return (keyOrId === PROJECT || keyOrId === 'MKT') && PEOPLE[person]?.rights.see ? { id: PROJECT, key: 'MKT', type: 'business' } : null;
      },
      async baseUrl() { return 'https://site.test'; },
      async countCreated(q) { return count(q, false); },
      async countDone(q) { return count(q, true); },
      async titles(ids) {
        return Object.fromEntries(ids.filter((id) => s.sees(person, id)).map((id) => [id, s.items.get(id)!.title]));
      },
      async names(ids) {
        return Object.fromEntries(ids.filter((id) => PEOPLE[id]).map((id) => [id, PEOPLE[id]!.name]));
      },
      async canSee(accountId, itemKey) { return s.sees(accountId, itemKey); },
      async comment(itemId, to, text) {
        s.comments.push({ item: itemId, to: to.id, text: `@${to.name}, ${text}` });
        return true;
      },
      async createItem(projectId, workTypeId, title, label) {
        if (!PEOPLE[person]?.rights.create || projectId !== PROJECT) return null;
        const i = s.add(workTypeId, label, title);
        return plain(i);
      },
      async deleteItem(itemId) {
        if (!PEOPLE[person]?.rights.delete) return false;
        return s.items.delete(itemId);
      },
      async markDrawn(itemId) {
        s.drawn.add(itemId);
        return true;
      },
      async unmarkDrawn(itemId) {
        return s.drawn.delete(itemId);
      },
      async publishKinds(kinds) {
        s.published.push(kinds.map((k) => ({ ...k })));
        return true;
      },
    };
  }
}
