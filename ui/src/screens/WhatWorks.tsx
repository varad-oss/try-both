import type { Way } from '../../../src/core/model';
import type { TestList } from '../../../src/core/page';
import { call } from '../bridge';
import { choiceLine, moreOf, useAct } from '../parts/Decide';
import { dayMonth, SAY } from '../words';

/** After this long a decision gets the note that a short retest is worth it (R18). */
const SIX_MONTHS = 182 * 86_400_000;
/** Verdicts that name no answer yet: drawing more helps more than testing again. */
const UNSETTLED = new Set(['too-early', 'too-close', 'not-safe']);

/** The tests that ended with a decision, newest first. Each keeps the engine's sentence, word for word. */
export function WhatWorks({ list, onNew, onDraft, onChanged }: {
  list: TestList; onNew: () => void; onDraft: (id: string) => void; onChanged: () => void;
}) {
  const decided = list.tests.filter((r) => r.decision).sort((a, b) => (b.decision?.at ?? 0) - (a.decision?.at ?? 0));
  const { busy, said, act } = useAct(onChanged);
  const now = Date.now();
  const n = decided.length;

  return (
    <>
      <div className="top">
        <div>
          <h1>{SAY.works}</h1>
          {n > 0 && <p className="quiet">{n === 1 ? '1 question' : `${n} questions`} answered in this project. New work shows the way you chose.</p>}
        </div>
        {list.may.create && <div className="buttons"><button type="button" className="go" onClick={onNew}>{SAY.newTest}</button></div>}
      </div>
      {said && <p className="error" role="alert">{said}</p>}
      {n === 0 ? <p className="state">{SAY.nothingDecided}</p> : (
        <ul className="finds">
          {decided.map((r) => {
            const d = r.decision!;
            const unsettled = r.verdict !== undefined && UNSETTLED.has(r.verdict);
            const size = moreOf(r.planned);
            const tested = r.ended?.at ?? d.at;
            return (
              <li key={r.id}>
                <div>
                  <h2 className="quiet small-head">{r.question}</h2>
                  <p className="big">{choiceLine(d.choice, (w) => r.ways[w].name).replace(/\.$/, '')}</p>
                  <p className="quiet">{r.sentence !== null && `${r.sentence} `}Decided on {dayMonth(d.at)}.</p>
                  {d.choice !== 'free' && list.may.manage && (
                    <label className="switch">
                      <input type="checkbox" role="switch" checked={d.showOnNew} aria-disabled={busy}
                        onChange={(e) => !busy && void act(() => call('decide', { testId: r.id, choice: d.choice as Way, showOnNew: e.target.checked }))} />
                      Show on new {r.many}
                    </label>
                  )}
                  {now - tested >= SIX_MONTHS && <p className="careline">{SAY.oldNote}</p>}
                </div>
                {unsettled ? (
                  list.may.manage && <button type="button" className="plain" disabled={busy}
                    onClick={() => void act(() => call('drawMore', { testId: r.id, count: size }))}>Draw {size} more</button>
                ) : (
                  list.may.create && <button type="button" className="plain" disabled={busy}
                    onClick={() => void act(async () => { const x = await call('testAgain', { testId: r.id }); if (x.ok) onDraft(x.data.id); return x; })}>{SAY.testAgain}</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
