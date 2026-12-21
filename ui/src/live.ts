const EVERY = 10_000;
const BACK_OFF = [20_000, 40_000];

export interface Follow {
  /** The test's change number, from the server. */
  rev: () => Promise<number>;
  /** Loads the full view; called only when the number changed. */
  load: (rev: number) => Promise<void>;
  visible: () => boolean;
  wait: (ms: number) => Promise<void>;
  /** The number of the view already on screen. */
  start: number;
  /** Told after each question to the server whether it answered. */
  heard?: (ok: boolean) => void;
}

/**
 * Keeps a page up to date: every 10 s while it can be seen, asks for the change number, and loads the
 * whole view only when that number moved. After failures it waits 20 s, then 40 s, until one succeeds.
 * Returns a function that stops it.
 */
export function follow(f: Follow): () => void {
  let on = true;
  let last = f.start;
  let failures = 0;
  void (async () => {
    while (on) {
      await f.wait(failures === 0 ? EVERY : BACK_OFF[Math.min(failures, BACK_OFF.length) - 1]!);
      if (!on || !f.visible()) continue;
      try {
        const rev = await f.rev();
        if (!on) return;
        if (rev !== last) { await f.load(rev); last = rev; }
        failures = 0;
        f.heard?.(true);
      } catch {
        failures++;
        f.heard?.(false);
      }
    }
  })();
  return () => { on = false; };
}
