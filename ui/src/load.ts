import { useCallback, useEffect, useRef, useState } from 'react';
import type { Reply } from '../../src/core/functions';

export type Loaded<T> = { kind: 'loading'; slow: boolean } | { kind: 'error'; say: string } | { kind: 'ok'; data: T };

/** After this long, a load says that the first start on a new site can be slow. */
const SLOW = 3000;

/**
 * Loads once, and again on `reload`. `refresh` loads again behind what is shown, so nothing on screen
 * goes away while it does. A refusal and a failure both become a plain sentence.
 */
export function useLoad<T>(get: () => Promise<Reply<T>>, failed: string): Loaded<T> & { reload: () => void; refresh: () => void } {
  const [state, setState] = useState<Loaded<T>>({ kind: 'loading', slow: false });
  const turn = useRef(0);
  const run = useCallback((quiet = false) => {
    const mine = ++turn.current;
    if (!quiet) setState({ kind: 'loading', slow: false });
    const slow = setTimeout(() => { if (turn.current === mine) setState((s) => (s.kind === 'loading' ? { kind: 'loading', slow: true } : s)); }, SLOW);
    get().then(
      (r) => { if (turn.current === mine && (r.ok || !quiet)) setState(r.ok ? { kind: 'ok', data: r.data } : { kind: 'error', say: r.say }); },
      () => { if (turn.current === mine && !quiet) setState({ kind: 'error', say: failed }); },
    ).finally(() => clearTimeout(slow));
    // `get` and `failed` are fixed for the life of the screen that loads.
  }, []);
  useEffect(() => { run(); return () => { turn.current++; }; }, [run]);
  return { ...state, reload: () => run(), refresh: () => run(true) };
}
