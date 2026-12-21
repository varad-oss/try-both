import { useRef, useState, type KeyboardEvent } from 'react';
import type { Stick, TestView } from '../../../src/core/page';
import type { Way } from '../../../src/core/model';
import { minutes } from '../../../src/engine/index';
import { axis, place, stickFacts, tickLabel } from './axis';
import './lanes.css';

export interface LanesProps {
  lanes: TestView['lanes'];
  ways: TestView['test']['ways'];
  one: string;
  many: string;
  /** Titles by item ID, read as the viewer. Null while the test runs: then sticks have no names. */
  titles: Record<string, string> | null;
  /** New sticks grow into place. Only where order gives nothing away (the sample). */
  grow: boolean;
}

const WAYS: Way[] = ['A', 'B'];
/** From this many sticks on, they get thinner. */
const COMPACT = 50;

/** Two lanes, the first way on top, on one time axis. Solid is making, hatched is the next person's fixing. */
export function Lanes({ lanes, ways, one, many, titles, grow }: LanesProps) {
  const all = [...lanes.A.sticks, ...lanes.B.sticks];
  const { end, ticks } = axis(all);
  const hours = Math.max(lanes.A.average, lanes.B.average) >= 90;
  const name = (s: Stick) => (titles === null ? null : (s.issueId && titles[s.issueId]) || `A ${one} you can't open`);

  return (
    <div className={`lanes${all.length > COMPACT ? ' compact' : ''}${grow ? ' grow' : ''}`}>
      <div className="axis" aria-hidden="true">
        <span />
        <div>{ticks.map((t) => <b key={t} style={{ left: `${(t / end) * 100}%` }}>{tickLabel(t)}</b>)}</div>
      </div>
      {WAYS.map((w) => (
        <section className="lane" key={w} aria-labelledby={`lane-${w}`}>
          <div className="lane-words">
            <h3 id={`lane-${w}`}>{ways[w].name}</h3>
            <p>{ways[w].how}</p>
            <p className="fact"><b>{lanes[w].asIs} of {lanes[w].count}</b> could be used as they were</p>
          </div>
          <Sticks
            sticks={lanes[w].sticks} end={end} name={name} one={one} many={many} way={ways[w].name}
            average={lanes[w].count > 0 ? { left: Math.min(100, (lanes[w].average / end) * 100), label: `average ${minutes(lanes[w].average, hours)}` } : null}
            ticks={ticks.map((t) => (t / end) * 100)}
          />
        </section>
      ))}
      <p className="legend">
        <span><i className="making" /> making it</span>
        <span><i className="fixing" /> fixing it, by the next person</span>
        <span className="aside">Averages are corrected for size. Each stick is one {one}.</span>
      </p>
    </div>
  );
}

interface SticksProps {
  sticks: Stick[]; end: number; one: string; many: string; way: string;
  name: (s: Stick) => string | null;
  average: { left: number; label: string } | null;
  ticks: number[];
}

function Sticks({ sticks, end, name, one, many, way, average, ticks }: SticksProps) {
  const [focus, setFocus] = useState(0);
  const [tip, setTip] = useState<number | null>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  const move = (to: number) => {
    const i = Math.max(0, Math.min(sticks.length - 1, to));
    setFocus(i);
    setTip(i);
    refs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: sticks.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); move(to); }
    if (e.key === 'Escape') setTip(null);
  };

  return (
    <div className="sticks" role="group" aria-label={`${sticks.length} ${sticks.length === 1 ? one : many}, ${way}`}>
      {ticks.map((left) => <span key={left} className="tick" style={{ left: `${left}%` }} aria-hidden="true" />)}
      {average && <div className={`average${average.left > 70 ? ' late' : ''}`} style={{ left: `${average.left}%` }} aria-hidden="true"><span>{average.label}</span></div>}
      {sticks.map((s, i) => {
        const p = place(s, end);
        const title = name(s);
        const facts = stickFacts(s);
        return (
          <div
            key={s.issueId ?? i}
            ref={(el) => { refs.current[i] = el; }}
            className="stick"
            role="img"
            tabIndex={i === Math.min(focus, sticks.length - 1) ? 0 : -1}
            aria-label={title ? `${title}: ${facts}` : facts}
            onFocus={() => { setFocus(i); setTip(i); }}
            onBlur={() => setTip((t) => (t === i ? null : t))}
            onMouseEnter={() => setTip(i)}
            onMouseLeave={() => setTip((t) => (t === i ? null : t))}
            onKeyDown={(e) => onKey(e, i)}
          >
            <i className="making" style={{ width: `${p.making}%` }} />
            {p.fixing > 0 && <i className="fixing" style={{ width: `${p.fixing}%` }} />}
            {p.over && <span className="over">{minutes(s.making + s.fixing)}</span>}
            {tip === i && (
              <span className="tip" aria-hidden="true">
                {title && <b>{title}</b>}
                <span>{facts}</span>
                {title === null && <span className="quiet">You will see which {one} is which when the test ends.</span>}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The same numbers as the lanes, as a table, for anyone who would rather read them. */
export function StickTable({ lanes, ways, one, titles }: Pick<LanesProps, 'lanes' | 'ways' | 'one' | 'titles'>) {
  return (
    <div className="stick-tables">
      {WAYS.map((w) => (
        <table key={w}>
          <caption>{ways[w].name}</caption>
          <thead>
            <tr>
              <th scope="col">{titles === null ? `${one[0]!.toUpperCase()}${one.slice(1)}` : 'Title'}</th>
              <th scope="col">Expected</th><th scope="col">Making</th><th scope="col">Fixing</th><th scope="col">Used</th>
            </tr>
          </thead>
          <tbody>
            {lanes[w].sticks.map((s, i) => (
              <tr key={s.issueId ?? i}>
                <th scope="row">{titles === null ? String(i + 1) : (s.issueId && titles[s.issueId]) || `A ${one} you can't open`}</th>
                <td>{minutes(s.expected)}</td><td>{minutes(s.making)}</td><td>{s.fixing > 0 ? minutes(s.fixing) : '0'}</td>
                <td>{{ asis: 'As it was', fixed: 'Small fixes', redone: 'Redone' }[s.use]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}
