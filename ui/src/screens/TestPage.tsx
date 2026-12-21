import { useEffect, useState } from 'react';
import type { TestRow, TestView } from '../../../src/core/page';
import { call } from '../bridge';
import { copy, resultText } from '../parts/copy';
import { Decide, StopAsk } from '../parts/Decide';
import { Expected } from '../parts/Expected';
import { Lanes, StickTable } from '../parts/Lanes';
import { Slots } from '../parts/Slots';
import { Sure, TimeWent } from '../parts/Sure';
import { follow } from '../live';
import { useLoad } from '../load';
import { clock, SAY, statusLine } from '../words';
import { Failed, Loading } from './States';

/** One test. The question shows at once from the list; the rest when the server has answered. */
export function TestPage({ row, onBack, onChanged }: { row: TestRow; onBack: () => void; onChanged: () => void }) {
  const first = useLoad(() => call('getTest', { testId: row.id }), SAY.cantLoadTest);
  const [view, setView] = useState<TestView | null>(null);
  const [shownAt, setShownAt] = useState(0);
  const [stale, setStale] = useState(false);

  const loaded = first.kind === 'ok' ? first.data : null;
  useEffect(() => { if (loaded) { setView(loaded); setShownAt(Date.now()); } }, [loaded]);

  const refresh = async () => {
    const r = await call('getTest', { testId: row.id });
    if (!r.ok) throw new Error(r.say);
    setView(r.data); setShownAt(Date.now());
  };

  const running = view?.test.status === 'running';
  const startRev = view?.rev;
  useEffect(() => {
    if (!running || startRev === undefined) return;
    return follow({
      rev: async () => { const r = await call('getRev', { testId: row.id }); if (!r.ok) throw new Error(r.say); return r.data; },
      load: refresh,
      visible: () => document.visibilityState === 'visible',
      wait: (ms) => new Promise((res) => setTimeout(res, ms)),
      start: startRev,
      heard: (ok) => setStale(!ok),
    });
    // Follows from the view first shown; later loads move its own count on.
  }, [running, row.id, startRev === undefined]);

  const changed = () => { void refresh().catch(() => setStale(true)); onChanged(); };

  return (
    <>
      <p className="back"><button type="button" className="link" onClick={onBack}>{SAY.back}</button></p>
      {view ? <Shown view={view} stale={stale ? SAY.noNews(clock(shownAt)) : null} onChanged={changed} /> : (
        <>
          <div className="top"><h1>{row.question}</h1></div>
          {first.kind === 'loading' && <Loading slow={first.slow} label={row.question} />}
          {first.kind === 'error' && <Failed say={first.say} onRetry={first.reload} />}
        </>
      )}
    </>
  );
}

function Shown({ view, stale, onChanged }: { view: TestView; stale: string | null; onChanged: () => void }) {
  const { test, reading, progress, may } = view;
  const [asking, setAsking] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const ended = test.status === 'ended';
  const empty = progress.finished + progress.open + progress.missing === 0;

  return (
    <>
      <div className="top">
        <div>
          <h1>{test.question}</h1>
          <p className="quiet">{statusLine(test, progress)}</p>
        </div>
        <div className="buttons">
          {!empty && <button type="button" className="plain" onClick={() => void copy(resultText(view)).then((ok) => setCopied(ok ? SAY.copied : SAY.copyFailed))}>{SAY.copy}</button>}
          {test.status === 'running' && may.manage && !asking && <button type="button" className="plain" onClick={() => setAsking(true)}>{SAY.stop}</button>}
        </div>
      </div>
      <p className="visually-hidden" role="status">{copied ?? ''}</p>
      {copied && <p className="quiet copied" aria-hidden="true">{copied}</p>}
      {stale && <p className="careline" role="status">{stale}</p>}
      {asking && <StopAsk view={view} onClose={() => setAsking(false)} onDone={() => { setAsking(false); onChanged(); }} />}

      {empty ? <p className="state">{SAY.nothingYet(test.one, test.many)}</p> : (
        <>
          <div className="say">
            <h2 className="sentence">{reading.sentence}</h2>
            {[reading.detail, reading.why].some((t) => t) && <p>{[reading.detail, reading.why].filter((t) => t).join(' ')}</p>}
            {view.stopped && <p className="careline">{view.stopped}</p>}
          </div>
          {ended && <Decide view={view} onDone={onChanged} />}
          {test.status === 'running' && <Slots p={progress} planned={test.planned} many={test.many} />}
          <Lanes lanes={view.lanes} ways={test.ways} one={test.one} many={test.many} titles={view.titles ?? null} grow={test.sample === true} />
        </>
      )}
      <div className="below">
        {ended && !empty ? <TimeWent lanes={view.lanes} ways={test.ways} one={test.one} /> : !empty && <Sure checks={view.checks} />}
        <Expected view={view} onGuessed={onChanged} />
      </div>
      {ended && !empty && <Sure checks={view.checks} />}
      {!empty && (
        <details className="numbers">
          <summary>See every {test.one} and the numbers</summary>
          <StickTable lanes={view.lanes} ways={test.ways} one={test.one} titles={view.titles ?? null} />
        </details>
      )}
    </>
  );
}
