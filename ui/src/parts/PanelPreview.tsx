import { minutes } from '../../../src/engine/index';

const CHIPS = [15, 30, 45, 60, 90, 120, 180, 240];
const CHOSEN = 90;

/** What the team will see on a new item: the panel's "before you start", as it will look. Not clickable. */
export function PanelPreview({ question, one }: { question: string; one: string }) {
  return (
    <aside className="preview" aria-labelledby="preview-title">
      <h2 id="preview-title">What your team will see</h2>
      <div className="panel">
        <div className="panel-top"><b>Try Both</b><span className="loz">Draw</span></div>
        <p>This {one || 'piece'} is part of a test: {question || '…'}</p>
        <p className="ask">How long should this one take, until it is ready to use?</p>
        <div className="chips">
          {CHIPS.map((m) => <span key={m} className={`chip${m === CHOSEN ? ' on' : ''}`}>{minutes(m, m >= 60)}</span>)}
          <span className="chip">Other</span>
        </div>
        <span className="go wide">Draw my way</span>
        <span className="link">Leave this one out</span>
      </div>
    </aside>
  );
}
