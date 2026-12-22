import { useEffect, useRef, useState } from 'react';
import type { SampleFrame, SampleView } from '../../../src/core/sample';
import { call, openItem } from '../bridge';
import { useLoad } from '../load';
import { Lanes } from '../parts/Lanes';
import { SAY } from '../words';
import { Failed, Loading } from './States';

/** How long each piece of the next two weeks stays on screen. */
const STEP = 350;

/** The sample team: made-up numbers through the real engine, on day 9, with the next two weeks to play. */
export function Sample({ onGone }: { onGone: () => void }) {
  const first = useLoad(() => call('openSample', {}), SAY.cantLoadSample);
  if (first.kind === 'loading') return <Loading slow={first.slow} label={SAY.seeSample} />;
  if (first.kind === 'error') return <Failed say={first.say} onRetry={first.reload} />;
  return <Played start={first.data} onGone={onGone} />;
}

function Played({ start, onGone }: { start: SampleView; onGone: () => void }) {
  const [shown, setShown] = useState<SampleFrame>({ day: start.day, view: start.view });
  const [titles, setTitles] = useState(start.titles);
  const [frames, setFrames] = useState<SampleFrame[] | null>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const main = useRef<HTMLButtonElement>(null);
  const v = shown.view;
  const line = (f: SampleFrame) => SAY.dayLine(f.day, f.view.progress.finished, f.view.test.planned, f.view.test.many);
  /** Cleared first, so the same words said twice are read twice. */
  const announce = (text: string) => { setStatus(''); requestAnimationFrame(() => setStatus(text)); };
  const tell = (f: SampleFrame) => announce(`${line(f)} ${f.view.reading.sentence}`);
  const ended = frames === null ? start.day !== shown.day || start.view.progress.toDraw === 0 : at >= frames.length;

  useEffect(() => {
    if (!playing || !frames) return;
    if (at >= frames.length) { setPlaying(false); tell(frames[frames.length - 1]!); return; }
    const timer = setTimeout(() => { setShown(frames[at]!); setAt(at + 1); }, STEP);
    return () => clearTimeout(timer);
  }, [playing, frames, at]);

  const act = async <T,>(run: () => Promise<{ ok: true; data: T; note?: string } | { ok: false; say: string }>, then: (data: T, note?: string) => void) => {
    setBusy(true); setSaid(null);
    try {
      const r = await run();
      if (r.ok) then(r.data, r.note); else setSaid(r.say);
    } catch { setSaid(SAY.failedSave); } finally { setBusy(false); }
  };
  const go = () => { setPlaying(true); announce(SAY.playing); };
  const play = () => act(() => call('playSample', {}), (d) => { setTitles(d.titles); setFrames(d.frames); setAt(0); go(); });
  const pause = () => { setPlaying(false); tell(shown); };
  const skip = () => { if (!frames) return; const last = frames[frames.length - 1]!; setShown(last); setAt(frames.length); setPlaying(false); tell(last); main.current?.focus(); };
  // One main button that changes its words, so keyboard focus stays on it.
  const [mainLabel, onMain] = frames === null || ended ? [ended ? SAY.playAgain : SAY.play, () => void play()] : playing ? [SAY.pause, pause] : [SAY.goOn, go];
  const [gone, setGone] = useState<string | null>(null);

  if (gone) return <div className="say gone"><p className="careline" role="alert">{gone}</p><button type="button" onClick={onGone}>{SAY.back}</button></div>;
  return (
    <>
      <div className="sample-note">
        <p><b>{SAY.sampleIs}</b> {SAY.sampleMadeUp}</p>
        <div className="buttons">
          <button type="button" className="go" ref={main} aria-disabled={busy} onClick={() => !busy && onMain()}>{mainLabel}</button>
          {frames !== null && !ended && <button type="button" onClick={skip}>{SAY.skipToEnd}</button>}
          <button type="button" disabled={busy} onClick={() => void act(() => call('trySampleItem', {}), (d) => setMade(d.key))}>{SAY.tryItem}</button>
          <button type="button" className="plain" disabled={busy} onClick={() => void act(() => call('removeSample', {}), (_d, note) => (note ? setGone(note) : onGone()))}>{SAY.removeSample}</button>
        </div>
      </div>
      <div className="made">
        <p id="sample-said" role="status">{made && SAY.made(made)}</p>
        {made && <button type="button" className="link" onClick={() => void openItem(made)}>{SAY.openKey(made)}</button>}
      </div>
      {said && <p className="careline" role="alert">{said}</p>}
      <div className="top"><div><h1>{v.test.question}</h1><p className="quiet">{line(shown)}</p></div></div>
      <div className="say">
        <h2 className="sentence">{v.reading.sentence}</h2>
        {[v.reading.detail, v.reading.why].some((t) => t) && <p>{[v.reading.detail, v.reading.why].filter((t) => t).join(' ')}</p>}
      </div>
      <Lanes lanes={v.lanes} ways={v.test.ways} one={v.test.one} many={v.test.many} titles={titles} grow />
      <p className="visually-hidden" role="status">{status}</p>
    </>
  );
}
