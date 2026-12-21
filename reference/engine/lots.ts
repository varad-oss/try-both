import { randomFrom } from './random.ts';
import type { Way } from './types.ts';

/**
 * The ways for a whole test, in the order they will be drawn. The same seed always gives the same
 * lots, so a test can be checked afterwards.
 *
 * Lots come in blocks of 4 or 6 with both ways equally often, so the two never drift far apart.
 * The block size is drawn too, so nobody can work out the next lot from the last ones.
 * Never send the seed or the coming lots to a browser.
 */
export function drawLots(seed: string, count: number): Way[] {
  const random = randomFrom(seed);
  const lots: Way[] = [];
  while (lots.length < count) {
    const half = random() < 0.5 ? 2 : 3;
    const block: Way[] = [...Array<Way>(half).fill('A'), ...Array<Way>(half).fill('B')];
    for (let i = block.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [block[i], block[j]] = [block[j]!, block[i]!];
    }
    lots.push(...block);
  }
  return lots.slice(0, count);
}
