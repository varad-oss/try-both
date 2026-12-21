import sampleFile from './sample/sample-team.json';
import { memoryStore, type Store } from '../src/ports/store';
import type { Jira } from '../src/ports/jira';
import type { Ctx } from '../src/service/context';
import { JiraState, PEOPLE } from './fake-jira';
import { saveDraft, startTest } from '../src/service/tests';
import type { Piece, Test } from '../src/core/model';
import { draw } from '../src/service/pieces';
import { answer, handOver } from '../src/service/life';
import { rebuild } from '../src/service/results';
import type { Answer } from '../src/core/model';
import { drawLots } from '../src/engine/index';

export { PROJECT, TYPES, PEOPLE } from './fake-jira';

/** The draft of Task 3. */
export const good = {
  question: 'Should Rovo write the first draft of our campaign briefs?',
  workType: { id: '10042', name: 'Brief' }, label: '', one: 'brief', many: 'briefs', planned: 40,
  ways: { A: { name: 'Rovo drafts, we fix it', how: 'Ask Rovo for a full first draft.' },
          B: { name: 'We outline, Rovo fills it in', how: 'Write the outline yourself.' } },
};
export const sample = sampleFile;

export function fail(): never {
  throw new Error('This should not happen in this test');
}

const START = Date.parse('2026-11-02T09:00:00Z');
const MINUTE = 60_000;
const DAY = 86_400_000;

/** A small world: a store, a fake Jira, a clock moved by hand, and four people. */
export function world() {
  let clock = START;
  const now = () => clock;
  const store = memoryStore();
  const jira = new JiraState(now);

  const as = (person: string): Ctx => {
    if (!PEOPLE[person]) throw new Error(`No such person: ${person}`);
    return { store, jira: jira.as(person), me: person, now, random: Math.random };
  };

  /** ravi, whose store writes and app calls throw `died` once `writes` of them have gone through. */
  const dyingAfter = (writes: number): Ctx => {
    let left = writes;
    const write = <A extends unknown[], R>(f: (...a: A) => Promise<R>) => async (...a: A): Promise<R> => {
      if (left <= 0) throw new Error('died');
      left--;
      return f(...a);
    };
    const base = as('ravi');
    const s: Store = { ...store, set: write(store.set), setNew: write(store.setNew), delete: write(store.delete) };
    const j: Jira = { ...base.jira, markDrawn: write(base.jira.markDrawn), unmarkDrawn: write(base.jira.unmarkDrawn), publishKinds: write(base.jira.publishKinds) };
    return { ...base, store: s, jira: j };
  };

  return {
    store,
    jira,
    now,
    later({ days = 0, hours = 0, minutes = 0 }: { days?: number; hours?: number; minutes?: number }) {
      clock += ((days * 24 + hours) * 60 + minutes) * MINUTE;
    },
    as,
    dyingAfter,
    newItem({ type = '10042', label = '' }: { type?: string; label?: string } = {}) {
      return jira.add(type, label);
    },
    /** A saved draft by ravi. */
    async draft(input: unknown): Promise<Test> {
      const r = await saveDraft(as('ravi'), '10001', input);
      return r.ok ? r.data : fail();
    },
    /** A draft by ravi, started by the owner. */
    async running(input: unknown): Promise<Test> {
      const d = await this.draft(input);
      const r = await startTest(as('owner'), d.id);
      return r.ok ? r.data : fail();
    },
    /** n new items, each drawn by ravi with 60 minutes expected. */
    async drawMany(n: number): Promise<Piece[]> {
      const out: Piece[] = [];
      for (let i = 0; i < n; i++) {
        const r = await draw(as('ravi'), jira.add('10042', '').id, 60);
        out.push(r.ok ? r.data : fail());
      }
      return out;
    },
    /** Every piece of the test (the only one, if no ID is given), in order of place. */
    async pieces(testId?: string): Promise<Piece[]> {
      const prefix = testId === undefined ? 'piece:' : `piece:${testId}:`;
      return (await store.list<Piece>(prefix)).map((e) => e.value).sort((a, b) => a.n - b.n);
    },
    /** The lots of a test as its seed and size give them. */
    async lots(testId: string) {
      const t = await store.get<Test>(`test:${testId}`);
      return t ? drawLots(t.seed, t.planned) : fail();
    },
    /** A started test in which every planned piece was drawn by ravi and answered by asha. It has ended. */
    async finished(input: unknown): Promise<Test> {
      const t = await this.running(input);
      const pieces = await this.drawMany(t.planned);
      for (const p of pieces) {
        if (!(await handOver(as('ravi'), p.issueId, this.hand('asha', 45))).ok) fail();
        if (!(await answer(as('asha'), p.issueId, { use: 'asis', minutes: 0 })).ok) fail();
      }
      await rebuild(as('ravi'), t.id);
      return (await store.get<Test>(`test:${t.id}`)) ?? fail();
    },
    /**
     * Puts the first n pieces of the sample team (made-up data) into a running test, with the sample's
     * own ways and days, and moves the clock past the last answer. Returns the test's ID.
     */
    async playSample(n: number): Promise<string> {
      const t = await this.running({ ...good, question: sample.test.question, ways: sample.test.ways });
      const start = clock;
      let last = start;
      for (const sp of sample.pieces.filter((p) => p.n <= n)) {
        const item = jira.add('10042', '', sp.title);
        const drawnAt = start + sp.startDay * DAY + MINUTE;
        const piece: Piece = { n: sp.n - 1, issueId: item.id, issueKey: item.key, way: sp.way as 'A' | 'B', maker: sp.maker, expected: sp.expected, drawnAt };
        if (sp.otherWay) piece.otherWay = 'Sample: done another way';
        if (sp.cancelled) piece.cancelled = drawnAt + MINUTE;
        else if (sp.finishDay !== null) {
          const at = start + sp.finishDay * DAY + 2 * MINUTE;
          piece.handed = { at, minutes: sp.making, clock: null, to: sp.next };
          const a: Answer = { by: sp.next, at, use: sp.use as Answer['use'], minutes: sp.fixing };
          await store.set(`answer:${t.id}:${String(piece.n).padStart(4, '0')}`, a);
          last = Math.max(last, at);
        }
        await store.set(`piece:${t.id}:${String(piece.n).padStart(4, '0')}`, piece);
        await store.set(`item:${item.id}`, { testId: t.id, n: piece.n });
      }
      clock = Math.max(clock, last + MINUTE);
      return t.id;
    },
    hand(to: string, minutes: number) {
      return { to, minutes, comment: true, timeZone: 'UTC' };
    },
  };
}
export type World = ReturnType<typeof world>;
