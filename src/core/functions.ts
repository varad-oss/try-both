import type { Draft, Test, Way } from './model';
import type { TestList, TestView } from './page';
import type { SampleFrame, SampleView } from './sample';

/** What the server answers: data, or one plain sentence (and errors by field for a form). */
export type Reply<T> = { ok: true; data: T; note?: string } | { ok: false; say: string; errors?: Record<string, string> };

/** The part of a test that may leave the server, as `publicTest` builds it. */
export interface DraftView {
  id: string; question: string; workType: { id: string; name: string }; label: string; one: string; many: string;
  ways: Record<Way, { name: string; how: string }>; planned: number; status: Test['status'];
  startedAt?: number;
  ended?: { at: number; how: 'complete' | 'stopped' | 'sure'; finished: number };
  decision?: { choice: Way | 'free'; at: number; showOnNew: boolean };
  sample?: true;
}

/** Every function the page may call: what it sends and what comes back. One list for the page and the server. */
export interface PageFunctions {
  listTests: { in: Record<string, never>; out: TestList };
  getTest: { in: { testId: string }; out: TestView };
  getDraft: { in: { testId: string }; out: DraftView };
  getRev: { in: { testId: string }; out: number };
  workTypes: { in: Record<string, never>; out: { id: string; name: string }[] };
  countRecent: { in: { workTypeId: string; label: string }; out: { count: number } };
  saveDraft: { in: { draft: Draft; testId?: string }; out: DraftView };
  startTest: { in: { testId: string }; out: DraftView };
  stopTest: { in: { testId: string }; out: DraftView };
  decide: { in: { testId: string; choice: Way | null; showOnNew: boolean }; out: DraftView };
  drawMore: { in: { testId: string; count: number }; out: DraftView };
  testAgain: { in: { testId: string }; out: DraftView };
  deleteTest: { in: { testId: string }; out: null };
  guess: { in: { testId: string; way: Way | null }; out: null };
  openSample: { in: Record<string, never>; out: SampleView };
  playSample: { in: Record<string, never>; out: { frames: SampleFrame[]; titles: Record<string, string> } };
  trySampleItem: { in: Record<string, never>; out: { key: string } };
  removeSample: { in: Record<string, never>; out: { left: string[] } };
}
export type PageFunction = keyof PageFunctions;

/** Every page function by name. The type makes it complete; a test checks the server has each one. */
const NAMES: Record<PageFunction, true> = {
  listTests: true, getTest: true, getDraft: true, getRev: true, workTypes: true, countRecent: true, saveDraft: true, startTest: true,
  stopTest: true, decide: true, drawMore: true, testAgain: true, deleteTest: true, guess: true,
  openSample: true, playSample: true, trySampleItem: true, removeSample: true,
};
export const PAGE_FUNCTIONS = Object.keys(NAMES) as PageFunction[];
