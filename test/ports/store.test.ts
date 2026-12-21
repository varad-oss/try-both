import { expect, it } from 'vitest';
import { memoryStore } from '../../src/ports/store';

it('lets exactly one of many writers have a free key', async () => {
  const s = memoryStore();
  const won = await Promise.all(Array.from({ length: 20 }, (_, i) => s.setNew('piece:t1:0000', i)));
  expect(won.filter(Boolean)).toHaveLength(1);
});
it('hands out copies, never the stored object itself', async () => {
  const s = memoryStore();
  await s.set('a', { n: 1 });
  (await s.get<{ n: number }>('a'))!.n = 2;
  expect(await s.get('a')).toEqual({ n: 1 });
});
it('keeps a copy of what it was given, too', async () => {
  const s = memoryStore();
  const v = { n: 1 };
  await s.set('a', v);
  v.n = 2;
  expect(await s.get('a')).toEqual({ n: 1 });
});
it('refuses what Forge would refuse', async () => {
  const s = memoryStore();
  await expect(s.set('a/b', 1)).rejects.toThrow('key');
  await expect(s.set('x'.repeat(501), 1)).rejects.toThrow('key');
  await expect(s.set('   ', 1)).rejects.toThrow('key');
  await expect(s.set('big', 'x'.repeat(240 * 1024 + 1))).rejects.toThrow('240');
  await expect(s.setNew('a/b', 1)).rejects.toThrow('key');
});
it('reads many keys in the order asked, any number of them', async () => {
  const s = memoryStore();
  for (let i = 0; i < 60; i += 2) await s.set(`k:${i}`, i);
  const got = await s.getMany<number>([...Array(60).keys()].map((i) => `k:${i}`));
  expect(got).toEqual([...Array(60).keys()].map((i) => (i % 2 ? undefined : i)));
});
it('lists by prefix and deletes', async () => {
  const s = memoryStore();
  await s.set('in:1:a', 1); await s.set('in:1:b', 2); await s.set('in:2:a', 3);
  await s.delete('in:1:a');
  expect(await s.list('in:1:')).toEqual([{ key: 'in:1:b', value: 2 }]);
  expect(s.keys().sort()).toEqual(['in:1:b', 'in:2:a']);
});
it('setNew writes nothing when the key is taken', async () => {
  const s = memoryStore();
  expect(await s.setNew('a', 1)).toBe(true);
  expect(await s.setNew('a', 2)).toBe(false);
  expect(await s.get('a')).toBe(1);
});
