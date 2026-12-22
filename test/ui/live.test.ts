import { describe, expect, it } from 'vitest';
import { follow } from '../../ui/src/live';

/** A clock run by hand: `wait` records each wait and resolves when the test says so. */
function world(revs: (number | Error)[], visible = () => true) {
  const waits: number[] = [];
  let wake: (() => void) | null = null;
  const loads: number[] = [];
  let i = 0;
  const stop = follow({
    rev: async () => { const r = revs[Math.min(i++, revs.length - 1)]!; if (r instanceof Error) throw r; return r; },
    load: async (rev) => { loads.push(rev); },
    visible,
    wait: (ms) => new Promise<void>((res) => { waits.push(ms); wake = res; }),
    start: 1,
  });
  const tick = async () => { const w = wake; wake = null; w?.(); for (let k = 0; k < 5; k++) await Promise.resolve(); };
  return { waits, loads, tick, stop };
}

describe('follow', () => {
  it('asks every 10 s and loads the full view only when the number changed', async () => {
    const w = world([1, 1, 2, 2, 3]);
    for (let k = 0; k < 6; k++) await w.tick();
    expect(w.waits.slice(0, 5)).toEqual([10_000, 10_000, 10_000, 10_000, 10_000]);
    expect(w.loads).toEqual([2, 3]);
    w.stop();
  });
  it('does not ask while the page is hidden', async () => {
    let shown = false;
    const w = world([5, 6], () => shown);
    for (let k = 0; k < 3; k++) await w.tick();
    expect(w.loads).toEqual([]);
    shown = true;
    for (let k = 0; k < 3; k++) await w.tick();
    expect(w.loads[0]).toBe(5);
    w.stop();
  });
  it('after failures waits 20 s, then 40 s, and goes back to 10 s after a success', async () => {
    const boom = new Error('down');
    const w = world([boom, boom, boom, 1]);
    for (let k = 0; k < 6; k++) await w.tick();
    expect(w.waits.slice(0, 5)).toEqual([10_000, 20_000, 40_000, 40_000, 10_000]);
    w.stop();
  });
  it('stops asking when told to', async () => {
    const w = world([1, 2, 3]);
    await w.tick();
    w.stop();
    const before = w.waits.length;
    for (let k = 0; k < 3; k++) await w.tick();
    expect(w.waits.length).toBe(before);
  });
  it('slows to every 30 s after five quiet minutes, and is back to 10 s after a change', async () => {
    const w = world([...Array<number>(32).fill(1), 2, 2]);
    for (let k = 0; k < 35; k++) await w.tick();
    expect(w.waits.slice(0, 30)).toEqual(Array(30).fill(10_000));
    expect(w.waits.slice(30, 33)).toEqual([30_000, 30_000, 30_000]);
    expect(w.loads).toEqual([2]);
    expect(w.waits[33]).toBe(10_000);
    w.stop();
  });
});
