import { useState } from 'react';
import type { TestView } from '../../../src/core/page';
import type { Way } from '../../../src/core/model';
import { call } from '../bridge';
import { expectedLine, guessedLine, SAY } from '../words';

/**
 * What everyone expected. While the test runs, someone who has not guessed may guess here; the rest
 * see only how many guessed. After the end, the totals.
 */
export function Expected({ view, onGuessed }: { view: TestView; onGuessed: () => void }) {
  const { guesses, test } = view;
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const ways = ['A', 'B'] as const;

  async function guess(way: Way | null) {
    setBusy(true); setSaid(null);
    try {
      const r = await call('guess', { testId: test.id, way });
      if (r.ok) onGuessed(); else setSaid(r.say);
    } catch {
      setSaid("Couldn't save your guess. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (guesses.totals) {
    const total = guesses.totals.A + guesses.totals.B;
    return (
      <section className="expected" aria-labelledby="expected-title">
        <h2 id="expected-title">{SAY.expected}</h2>
        {total === 0 ? <p className="quiet">Nobody guessed before the end.</p> : (
          <ul>
            {ways.map((w) => (
              <li key={w}>
                <span className="tally" aria-hidden="true">{Array.from({ length: guesses.totals![w] }, (_, k) => <i key={k} />)}</span>
                <span>{expectedLine(guesses.totals![w], total, test.ways[w].name)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  }

  const canGuess = test.status === 'running' && guesses.mine === null;
  return (
    <section className="expected" aria-labelledby="expected-title">
      <h2 id="expected-title">{SAY.expect}</h2>
      {canGuess ? (
        <>
          <p>{SAY.guessAsk}</p>
          <div className="buttons">
            {ways.map((w) => <button key={w} type="button" disabled={busy} onClick={() => void guess(w)}>{test.ways[w].name}</button>)}
            <button type="button" className="link" disabled={busy} onClick={() => void guess(null)}>{SAY.skip}</button>
          </div>
          {said && <p className="error" role="alert">{said}</p>}
        </>
      ) : (
        <p>{guessedLine(guesses.count)}</p>
      )}
    </section>
  );
}
