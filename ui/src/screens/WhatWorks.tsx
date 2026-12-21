import type { TestRow } from '../../../src/core/page';
import { SAY } from '../words';

/** The tests that ended with a decision, newest first. Built out in full in task 16. */
export function WhatWorks({ rows }: { rows: TestRow[] }) {
  const decided = rows.filter((r) => r.decision).sort((a, b) => (b.decision?.at ?? 0) - (a.decision?.at ?? 0));
  return (
    <>
      <div className="top"><h1>{SAY.works}</h1></div>
      {decided.length === 0 ? (
        <p className="state">{SAY.nothingDecided}</p>
      ) : (
        <ul className="finds">
          {decided.map((r) => (
            <li key={r.id}>
              <div>
                <h2 className="quiet">{r.question}</h2>
                <p className="big">{r.decision!.choice === 'free' ? 'People choose' : `Use “${r.ways[r.decision!.choice].name}”`}</p>
                {r.sentence !== null && <p className="quiet">{r.sentence}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
