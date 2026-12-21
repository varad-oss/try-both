import { useEffect, useRef, useState } from 'react';
import type { TestView } from '../../../src/core/page';
import type { Way } from '../../../src/core/model';
import { SIZES } from '../../../src/engine/index';
import { call } from '../bridge';
import { SAY } from '../words';

type Act = (run: () => Promise<{ ok: true } | { ok: false; say: string }>) => Promise<boolean>;

/** Runs one action against the server, says what went wrong, and reloads the view when it worked. */
export function useAct(after: () => void): { busy: boolean; said: string | null; act: Act } {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const act: Act = async (run) => {
    setBusy(true); setSaid(null);
    try {
      const r = await run();
      if (!r.ok) { setSaid(r.say); return false; }
      after();
      return true;
    } catch {
      setSaid("Couldn't reach Jira. Nothing changed. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, said, act };
}

/** The size of a new round: the test's own size if it is one of the three, else 40. */
export const moreOf = (planned: number) => SIZES.find((s) => s === planned) ?? 40;

/** The question inside the page before an admin stops a running test early (R16). */
export function StopAsk({ view, onClose, onDone }: { view: TestView; onClose: () => void; onDone: () => void }) {
  const { busy, said, act } = useAct(onDone);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus(); }, []);
  const { finished } = view.progress;
  return (
    <div className="ask-box" role="group" aria-labelledby="stop-title" tabIndex={-1} ref={box}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <h2 id="stop-title">{SAY.stopAsk}</h2>
      <p>{finished} of {view.test.planned} {view.test.planned === 1 ? view.test.one : view.test.many} have an answer.{!view.reading.canStop && ` ${SAY.stopWarn}`}</p>
      <div className="buttons">
        <button type="button" className="go" disabled={busy} onClick={() => void act(() => call('stopTest', { testId: view.test.id }))}>{SAY.stop}</button>
        <button type="button" disabled={busy} onClick={onClose}>{SAY.keepRunning}</button>
      </div>
      {said && <p className="error" role="alert">{said}</p>}
    </div>
  );
}

/** After the end: what happens to new work. Admins choose; everyone else sees the choice. */
export function Decide({ view, onDone }: { view: TestView; onDone: () => void }) {
  const { test, reading, may } = view;
  const [changing, setChanging] = useState(false);
  const [more, setMore] = useState(false);
  const { busy, said, act } = useAct(() => { setChanging(false); setMore(false); onDone(); });
  const size = moreOf(test.planned);
  const name = (w: Way) => test.ways[w].name;
  const chosen = test.decision;

  if (!may.manage) {
    return <p className="quiet decided">{chosen ? choiceLine(chosen.choice, name) : SAY.notDecided}</p>;
  }
  const decide = (choice: Way | null, showOnNew = true) => act(() => call('decide', { testId: test.id, choice, showOnNew }));

  if (chosen && !changing) {
    return (
      <div className="decide">
        <p><b>{choiceLine(chosen.choice, name)}</b> <button type="button" className="link" onClick={() => setChanging(true)}>{SAY.change}</button></p>
        {chosen.choice !== 'free' && (
          <label className="switch">
            <input type="checkbox" role="switch" checked={chosen.showOnNew} aria-disabled={busy}
              onChange={(e) => !busy && void decide(chosen.choice as Way, e.target.checked)} />
            Show on new {test.many}
          </label>
        )}
        {said && <p className="error" role="alert">{said}</p>}
      </div>
    );
  }

  const ways: Way[] = reading.leader ? [reading.leader] : ['A', 'B'];
  return (
    <div className="decide" role="group" aria-labelledby="decide-title">
      <h2 id="decide-title">What will you do with new {test.many}?</h2>
      {more ? (
        <>
          <p>Draw {size} more {test.many}? The test opens again with the same lots. Only {test.many} created from now on take part.</p>
          <div className="buttons">
            <button type="button" className="go" disabled={busy} onClick={() => void act(() => call('drawMore', { testId: test.id, count: size }))}>Draw {size} more</button>
            <button type="button" disabled={busy} onClick={() => setMore(false)}>{SAY.cancel}</button>
          </div>
        </>
      ) : (
        <>
          <div className="buttons">
            {ways.map((w) => (
              <button key={w} type="button" className={reading.leader ? 'go' : ''} disabled={busy} onClick={() => void decide(w)}>Use “{name(w)}”</button>
            ))}
            <button type="button" className={reading.leader ? '' : 'go'} disabled={busy} onClick={() => void decide(null, false)}>{SAY.letChoose}</button>
            <button type="button" disabled={busy} onClick={() => setMore(true)}>Draw {size} more</button>
            {changing && <button type="button" className="link" onClick={() => setChanging(false)}>{SAY.cancel}</button>}
          </div>
          <p className="quiet">New {test.many} will show your choice in the side panel. You can change it at any time.</p>
        </>
      )}
      {said && <p className="error" role="alert">{said}</p>}
    </div>
  );
}

export function choiceLine(choice: Way | 'free', name: (w: Way) => string): string {
  return choice === 'free' ? 'People choose.' : `Use “${name(choice)}”.`;
}
