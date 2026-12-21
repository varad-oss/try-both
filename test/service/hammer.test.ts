import { expect, it } from 'vitest';
import { drawLots } from '../../src/engine/index';
import { draw } from '../../src/service/pieces';
import { good, world } from '../helpers';

const ROUNDS = Number(process.env.HAMMER ?? 3000);

it('never gives an item two draws, or a lot two items', async () => {
  for (let round = 0; round < ROUNDS; round++) {
    const w = world(); const t = await w.running(good);
    const items = [...Array(12)].map(() => w.newItem());
    await Promise.all(items.flatMap((i) => ['ravi', 'mina', 'asha'].map((p) => draw(w.as(p), i.id, 60))));
    const pieces = await w.pieces();
    expect(new Set(pieces.map((p) => p.issueId)).size).toBe(12);
    expect(pieces.map((p) => p.way)).toEqual(drawLots(t.seed, 40).slice(0, 12));
  }
}, 300_000);

it('heals every draw that died half-way, at the next try', async () => {
  for (let round = 0; round < ROUNDS / 3; round++) {
    const w = world(); const t = await w.running(good);
    const items = [...Array(12)].map(() => w.newItem());
    await Promise.all(items.flatMap((i) => [
      draw(w.dyingAfter(Math.floor(Math.random() * 5)), i.id, 60).catch(() => undefined),
      draw(w.as('mina'), i.id, 60),
    ]));
    const second = await Promise.all(items.flatMap((i) => ['ravi', 'asha'].map((p) => draw(w.as(p), i.id, 60))));
    expect(second.every((r) => r.ok)).toBe(true);
    const pieces = await w.pieces();
    expect(pieces).toHaveLength(12);
    expect(new Set(pieces.map((p) => p.issueId)).size).toBe(12);
    expect(pieces.map((p) => p.way)).toEqual(drawLots(t.seed, 40).slice(0, 12));
  }
}, 300_000);
