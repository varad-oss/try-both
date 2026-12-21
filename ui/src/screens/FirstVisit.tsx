import { SAY } from '../words';

/** The drawing beside the first words: four sticks with long tails above, four without below. Made up. */
const ART: [number, number][][] = [
  [[20, 26], [14, 30], [26, 18], [17, 35]],
  [[38, 0], [30, 4], [44, 0], [34, 0]],
];

export function FirstVisit({ mayCreate, onPlan, onSample }: { mayCreate: boolean; onPlan: () => void; onSample?: () => void }) {
  return (
    <div className="empty">
      <div>
        <h1 className="sentence">{SAY.firstTitle}</h1>
        <p>{SAY.firstText}</p>
        <div className="buttons">
          {mayCreate && <button type="button" className="go" onClick={onPlan}>{SAY.plan}</button>}
          {onSample && <button type="button" onClick={onSample}>{SAY.seeSample}</button>}
        </div>
        {!mayCreate && <p className="quiet">{SAY.mayNotPlan}</p>}
      </div>
      <div className="art" aria-hidden="true">
        {ART.map((group, g) => (
          <div key={g} style={{ display: 'contents' }}>
            {g > 0 && <hr />}
            {group.map(([making, fixing], i) => (
              <div className="stick" key={i}>
                <i className="making" style={{ width: `${making}%` }} />
                {fixing > 0 && <i className="fixing" style={{ width: `${fixing}%` }} />}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
