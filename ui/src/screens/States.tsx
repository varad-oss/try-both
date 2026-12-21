import { SAY } from '../words';

/** Nothing at first; after three seconds, the sentence about a slow first start. */
export function Loading({ slow, label }: { slow: boolean; label: string }) {
  return (
    <div className="state" role="status" aria-busy="true" aria-label={label}>
      {slow && <p className="quiet">{SAY.startingUp}</p>}
    </div>
  );
}

export function Failed({ say, onRetry }: { say: string; onRetry: () => void }) {
  return (
    <div className="state" role="alert">
      <p>{say}</p>
      <button type="button" onClick={onRetry}>{SAY.tryAgain}</button>
    </div>
  );
}
