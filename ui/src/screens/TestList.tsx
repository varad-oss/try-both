import type { TestRow } from '../../../src/core/page';
import { rowLine, SAY } from '../words';

/** Every test of the project, newest first, each with the engine's sentence as last kept. */
export function TestList({ rows, mayCreate, onOpen, onNew, onSample }: { rows: TestRow[]; mayCreate: boolean; onOpen: (id: string) => void; onNew: () => void; onSample: () => void }) {
  return (
    <>
      <div className="top">
        <h1>Tests</h1>
        {mayCreate && <div className="buttons"><button type="button" className="go" onClick={onNew}>{SAY.newTest}</button></div>}
      </div>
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
      <p className="quiet"><button type="button" className="link" onClick={onSample}>{SAY.seeSample}</button></p>
    </>
  );
}
