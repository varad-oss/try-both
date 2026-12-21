import type { TestView } from '../../../src/core/page';
import { minutes, type Way } from '../../../src/engine/index';
import { SAY } from '../words';

/** "How sure is this?": the lines core wrote, each marked good or careful. */
export function Sure({ checks }: { checks: TestView['checks'] }) {
  return (
    <section className="sure" aria-labelledby="sure-title">
      <h2 id="sure-title">{SAY.sure}</h2>
      <ul>
        {checks.map((c) => (
          <li key={c.text} className={c.good ? 'good' : 'careful'}>
            <span className="mark" aria-hidden="true">{c.good ? '✓' : '!'}</span>
            <span className="visually-hidden">{c.good ? 'Good: ' : 'Careful: '}</span>
            {c.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Where the time went": the lanes' averages, as the engine corrected them. Only once the test has ended. */
export function TimeWent({ lanes, ways, one }: Pick<TestView, 'lanes'> & { ways: TestView['test']['ways']; one: string }) {
  const hours = Math.max(lanes.A.average, lanes.B.average) >= 90;
  return (
    <section className="went" aria-labelledby="went-title">
      <h2 id="went-title">{SAY.timeWent}</h2>
      <table>
        <thead>
          <tr><th scope="col">An average {one}</th><th scope="col">Making</th><th scope="col">Fixing</th><th scope="col">Together</th></tr>
        </thead>
        <tbody>
          {(['A', 'B'] as Way[]).map((w) => (
            <tr key={w}>
              <th scope="row">{ways[w].name}</th>
              <td>{minutes(lanes[w].making, hours)}</td>
              <td>{minutes(lanes[w].fixing, hours)}</td>
              <td><b>{minutes(lanes[w].average, hours)}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
