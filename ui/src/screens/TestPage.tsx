import type { TestRow } from '../../../src/core/page';
import { call } from '../bridge';
import { useLoad } from '../load';
import { SAY, statusLine } from '../words';
import { Failed, Loading } from './States';

/** One test. The question shows at once from the list; the rest when the server has answered. */
export function TestPage({ row, onBack }: { row: TestRow; onBack?: () => void }) {
  const view = useLoad(() => call('getTest', { testId: row.id }), SAY.cantLoadTest);
  return (
    <>
      {onBack && <p className="back"><button type="button" className="link" onClick={onBack}>{SAY.back}</button></p>}
      <div className="top">
        <div>
          <h1>{row.question}</h1>
          {view.kind === 'ok' && <p className="quiet">{statusLine(view.data.test, view.data.progress)}</p>}
        </div>
      </div>
      {view.kind === 'loading' && <Loading slow={view.slow} label={row.question} />}
      {view.kind === 'error' && <Failed say={view.say} onRetry={view.reload} />}
      {view.kind === 'ok' && (
        <div className="say">
          <h2 className="sentence">{view.data.reading.sentence}</h2>
          {[view.data.reading.detail, view.data.reading.why].some((t) => t) && (
            <p>{[view.data.reading.detail, view.data.reading.why].filter((t) => t).join(' ')}</p>
          )}
        </div>
      )}
    </>
  );
}
