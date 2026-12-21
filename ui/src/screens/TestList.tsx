import type { TestRow } from '../../../src/core/page';
import { rowLine } from '../words';

/** Every test of the project, newest first, each with the engine's sentence as last kept. */
export function TestList({ rows, onOpen }: { rows: TestRow[]; onOpen: (id: string) => void }) {
  return (
    <>
      <div className="top"><h1>Tests</h1></div>
      <ul className="list">
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => onOpen(r.id)}>
              <span className="question">{r.question}</span>
              <span className="quiet">{rowLine(r)}</span>
              {r.sentence !== null && <span className="said">{r.sentence}</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
