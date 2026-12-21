import { describe, expect, it } from 'vitest';
import { dayMonth, rowLine, statusLine } from '../../ui/src/words';

const NOV2 = Date.UTC(2026, 10, 2, 9);
const NOV23 = Date.UTC(2026, 10, 23, 9);
const brief = { one: 'brief', many: 'briefs', planned: 40 };

describe('the words of the page', () => {
  it('writes a day as people say it', () => {
    expect(dayMonth(NOV2, 'UTC')).toBe('2 November');
  });
  it('says where a running test stands, as the summary counts it', () => {
    expect(statusLine({ ...brief, status: 'running', startedAt: NOV2 }, { finished: 31, open: 2, missing: 1, toDraw: 6 }, 'UTC'))
      .toBe('Running since 2 November. 31 of 40 briefs finished, 2 being worked on.');
    expect(statusLine({ ...brief, status: 'running', startedAt: NOV2 }, { finished: 0, open: 0, missing: 0, toDraw: 40 }, 'UTC'))
      .toBe('Running since 2 November. 0 of 40 briefs finished.');
    expect(statusLine({ ...brief, status: 'running', startedAt: NOV2 }, { finished: 3, open: 1, missing: 0, toDraw: 36 }, 'UTC'))
      .toBe('Running since 2 November. 3 of 40 briefs finished, 1 being worked on.');
  });
  it('says how an ended test finished', () => {
    expect(statusLine({ ...brief, status: 'ended', startedAt: NOV2, ended: { at: NOV23 } }, { finished: 39, open: 0, missing: 1, toDraw: 0 }, 'UTC'))
      .toBe('Finished on 23 November. 39 of 40 briefs got an answer.');
    expect(statusLine({ one: 'brief', many: 'briefs', planned: 40, status: 'ended', startedAt: NOV2, ended: { at: NOV23 } }, { finished: 1, open: 0, missing: 0, toDraw: 39 }, 'UTC'))
      .toBe('Finished on 23 November. 1 of 1 brief got an answer.');
  });
  it('says a draft has not started', () => {
    expect(statusLine({ ...brief, status: 'draft' }, { finished: 0, open: 0, missing: 0, toDraw: 40 }, 'UTC')).toBe('Draft. Not started yet.');
  });
  it('gives each test in the list a short line', () => {
    expect(rowLine({ status: 'draft' }, 'UTC')).toBe('Draft');
    expect(rowLine({ status: 'running', startedAt: NOV2 }, 'UTC')).toBe('Running since 2 November');
    expect(rowLine({ status: 'ended', ended: { at: NOV23 } }, 'UTC')).toBe('Finished on 23 November');
  });
});
