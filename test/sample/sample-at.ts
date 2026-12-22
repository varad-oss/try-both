import type { Test } from '../../src/core/model';
import type { PageInput } from '../../src/core/page';
import { sampleAt as at, T0 } from '../../src/core/sample';

export { T0 };

/**
 * The sample team (made-up data) with its first n pieces drawn, read on the day after the last one.
 * Pieces after `doneUpTo` are still open. Used by the tests and by the page's fake bridge.
 */
export function sampleAt(n: number, status: Test['status'] = 'running', doneUpTo = n): PageInput {
  const { input } = at(n, {
    status, doneUpTo, id: 'tsample000001', projectId: '10001', workType: { id: '10042', name: 'Brief' },
    may: { manage: true, create: true }, me: 'nobody', mine: 'A', coverage: { through: 30, done: 32 },
  });
  delete input.test.sample;
  input.summary.rev = 7;
  return input;
}
