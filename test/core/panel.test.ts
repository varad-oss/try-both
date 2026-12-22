import { describe, expect, it } from 'vitest';
import { label, panelView, type PanelInput } from '../../src/core/panel';
import type { Answer, Piece, Test } from '../../src/core/model';
import { good } from '../helpers';

const T0 = Date.parse('2026-12-01T10:42:00Z');
const test: Test = { ...good, id: 'tabcdefabcdef', projectId: '10001', status: 'running', seed: 'q'.repeat(32), createdBy: 'ravi', createdAt: T0 - 864e5, startedAt: T0 - 864e5 };
const piece: Piece = { n: 3, issueId: '20004', issueKey: 'MKT-4', way: 'B', maker: 'ravi', expected: 60, drawnAt: T0 };
const handed: Piece = { ...piece, handed: { at: T0 + 53 * 60_000, minutes: 45, clock: 53, to: 'asha' } };
const answer: Answer = { by: 'asha', at: T0 + 2 * 3_600_000, use: 'fixed', minutes: 30 };
const names = { ravi: 'Ravi', asha: 'Asha', mina: 'Mina', owner: 'Olu Owner' };

function input(over: Partial<PanelInput>): PanelInput {
  return { me: 'ravi', now: T0 + 50 * 60_000, timeZone: 'UTC', mayEdit: true, test, place: 'enter', myGuess: null, names, progress: { finished: 31, planned: 40 }, ...over };
}

/** The same piece, made by ravi and handed to asha, at that moment, seen by that person. */
function situation(moment: 'drawn' | 'handed' | 'answered', person: string): PanelInput {
  const p = moment === 'drawn' ? piece : handed;
  return input({ me: person, place: 'marked', mark: { testId: test.id, n: 3 }, piece: p, ...(moment === 'answered' && { answer }), myGuess: { skipped: true } });
}

describe('the way stays hidden', () => {
  it('shows the way to its maker and to nobody else', () => {
    for (const moment of ['drawn', 'handed', 'answered'] as const) {
      for (const person of ['asha', 'mina', 'owner']) {
        const text = JSON.stringify(panelView(situation(moment, person)));
        expect(text).not.toContain(piece.way === 'A' ? test.ways.A.name : test.ways.B.name);
        expect(text).not.toMatch(/"way"/);
        expect(text).not.toContain(test.seed);
      }
      expect(JSON.stringify(panelView(situation('drawn', 'ravi')))).toContain(test.ways[piece.way].how);
    }
  });
  it('shows the way to everyone once the test has ended', () => {
    const over = { ...situation('answered', 'mina'), test: { ...test, status: 'ended' as const, ended: { at: T0 + 9e6, how: 'complete' as const, finished: 40 } } };
    expect(panelView(over)).toMatchObject({ state: 'done', drew: { name: test.ways.B.name } });
  });
});

describe('guessing', () => {
  it('asks for a guess once, before the first draw, and never shows other guesses', () => {
    const g = panelView(input({ myGuess: null }));
    expect(g).toEqual({ state: 'guess', testId: test.id, question: test.question, one: test.one, ways: { A: test.ways.A.name, B: test.ways.B.name } });
    expect(panelView(input({ myGuess: { way: 'A' } })).state).toBe('start');
    expect(panelView(input({ myGuess: { skipped: true } })).state).toBe('start');
    expect(panelView(situation('drawn', 'ravi')).state).toBe('yours');
    expect(JSON.stringify(panelView(input({ myGuess: { way: 'A' } })))).not.toMatch(/guess/i);
  });
  it('does not ask someone who may not draw', () => {
    expect(panelView(input({ mayEdit: false }))).toMatchObject({ state: 'start', canDraw: false });
  });
});

describe('one view for each state of document 02', () => {
  it('2 before you start: the question and the time chips', () => {
    expect(panelView(input({ myGuess: { skipped: true } }))).toEqual({
      state: 'start', question: test.question, one: 'brief', chips: [15, 30, 45, 60, 90, 120, 180, 240], canDraw: true,
    });
  });
  it('3 your way: name and how, when it started, and the clock\'s suggestion for the hand-over', () => {
    expect(panelView(situation('drawn', 'ravi'))).toEqual({
      state: 'yours', one: 'brief', name: test.ways.B.name, how: test.ways.B.how, drawnAt: T0, expected: 60,
      otherWay: null, chips: [15, 30, 45, 60, 90, 120, 180, 240], suggest: { clock: 50, chip: 45 },
    });
  });
  it('3 your way: no suggestion when the clock makes no sense, and the other-way line', () => {
    const late = { ...situation('drawn', 'ravi'), now: T0 + 20 * 3_600_000, piece: { ...piece, otherWay: 'Too urgent' } };
    expect(panelView(late)).toMatchObject({ state: 'yours', suggest: null, otherWay: 'Too urgent' });
  });
  it('5 waiting, for the maker: who has it, since when, and the time to change', () => {
    expect(panelView(situation('handed', 'ravi'))).toEqual({ state: 'waiting', one: 'brief', to: 'Asha', at: handed.handed!.at, maker: true, minutes: 45, expected: 60 });
  });
  it('5 waiting, for anyone else: they may answer instead', () => {
    expect(panelView(situation('handed', 'mina'))).toEqual({ state: 'waiting', one: 'brief', to: 'Asha', at: handed.handed!.at, maker: false, canAnswer: true });
    expect(panelView({ ...situation('handed', 'mina'), mayEdit: false })).toMatchObject({ canAnswer: false });
  });
  it('6 the next person: who handed it, and the fixing chips', () => {
    expect(panelView(situation('handed', 'asha'))).toEqual({ state: 'answer', one: 'brief', from: 'Ravi', chips: [5, 10, 15, 30, 45, 60, 120, 240] });
  });
  it('7 done: thanks and how far the test is; the next person may add fixing time', () => {
    expect(panelView(situation('answered', 'asha'))).toEqual({ state: 'done', one: 'brief', many: 'briefs', finished: 31, planned: 40, testId: test.id, cancelled: false, mine: { use: 'fixed', minutes: 30 }, drew: null });
    expect(panelView(situation('answered', 'ravi'))).toMatchObject({ state: 'done', mine: null });
  });
  it('7 done also covers a cancelled piece', () => {
    expect(panelView({ ...situation('drawn', 'mina'), piece: { ...piece, cancelled: T0 } })).toMatchObject({ state: 'done', cancelled: true });
  });
  it('8 someone else\'s: who is working on it, and whether you may take it over', () => {
    expect(panelView(situation('drawn', 'mina'))).toEqual({ state: 'someoneElses', one: 'brief', maker: 'Ravi', canTakeOver: true });
    expect(panelView({ ...situation('drawn', 'mina'), mayEdit: false })).toMatchObject({ canTakeOver: false });
  });
  it('left out: why, and whether it can be put back', () => {
    const out = input({ place: 'marked', mark: { testId: test.id, out: { reason: 'too urgent', by: 'ravi', at: T0 } } });
    expect(panelView(out)).toEqual({ state: 'leftOut', one: 'brief', reason: 'too urgent', canPutBack: true });
  });
  it('a draw that began but has no place yet is offered again', () => {
    expect(panelView(input({ place: 'marked', mark: { testId: test.id }, myGuess: { skipped: true } }))).toMatchObject({ state: 'start' });
  });
  it('over while you work: the test has ended, and the way may now be told', () => {
    const ended = { ...test, status: 'ended' as const, ended: { at: T0 + 3_600_000, how: 'stopped' as const, finished: 20 } };
    expect(panelView({ ...situation('drawn', 'ravi'), test: ended })).toEqual({ state: 'over', one: 'brief', many: 'briefs', drew: { name: test.ways.B.name }, chosen: null });
    const decided = { ...ended, decision: { choice: 'A' as const, by: 'owner', at: T0 + 4e6, showOnNew: true } };
    expect(panelView({ ...situation('drawn', 'mina'), test: decided })).toMatchObject({ state: 'over', chosen: { name: test.ways.A.name, how: test.ways.A.how } });
  });
  it('9 after the decision: the chosen way, and the engine\'s final sentence word for word', () => {
    const decided = { ...test, status: 'ended' as const, ended: { at: T0, how: 'complete' as const, finished: 39 }, decision: { choice: 'B' as const, by: 'owner', at: T0, showOnNew: true } };
    const sentence = '“We outline, Rovo fills it in” is probably quicker for the team, about 9 in 10 sure.';
    expect(panelView(input({ place: 'tip', test: decided, tip: { finished: 39, sentence } }))).toEqual({
      state: 'tip', testId: test.id, many: 'briefs', name: test.ways.B.name, how: test.ways.B.how, endedAt: T0, finished: 39, sentence,
    });
  });
  it('nothing, outside a test', () => {
    expect(panelView(input({ place: 'none', test: null }))).toEqual({ state: 'none' });
  });
});

describe('the label on the closed panel', () => {
  it('says what there is to do, and nothing when there is nothing', () => {
    expect(label(panelView(input({ myGuess: null })))).toEqual({ text: 'Draw', type: 'new' });
    expect(label(panelView(input({ myGuess: { skipped: true } })))).toEqual({ text: 'Draw', type: 'new' });
    expect(label(panelView(input({ mayEdit: false })))).toBeNull();
    expect(label(panelView(situation('drawn', 'ravi')))).toEqual({ text: 'Yours', type: 'inprogress' });
    expect(label(panelView(situation('handed', 'ravi')))).toEqual({ text: 'Waiting', type: 'default' });
    expect(label(panelView(situation('handed', 'asha')))).toEqual({ text: 'Your answer', type: 'moved' });
    expect(label(panelView(situation('answered', 'asha')))).toEqual({ text: 'Done', type: 'success' });
    expect(label(panelView(situation('drawn', 'mina')))).toBeNull();
    expect(label(panelView(input({ place: 'none', test: null })))).toBeNull();
  });
});
