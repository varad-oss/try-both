import { expect, it } from 'vitest';
import { kvsStore, type KvsLike } from '../../src/ports/forge-store';

/** A stand-in for Forge's kvs that behaves as seen on the real site (docs/checks/VERIFIED.md, check 2). */
function fakeKvs(code = 'KEY_CONFLICT') {
  const data = new Map<string, unknown>();
  const batches: number[] = [];
  const k: KvsLike = {
    async get<T>(key: string) { return data.get(key) as T | undefined; },
    async set(key: string, value: unknown, options?: { keyPolicy: 'OVERRIDE' | 'FAIL_IF_EXISTS' }) {
      if (options?.keyPolicy === 'FAIL_IF_EXISTS' && data.has(key)) throw Object.assign(new Error('Provided key already exists and cannot be overwritten'), { name: 'ForgeKvsError', code });
      if (key === 'boom') throw Object.assign(new Error('Too many requests'), { code: 'RATE_LIMIT_EXCEEDED' });
      data.set(key, value);
    },
    async delete(key: string) { data.delete(key); },
    async batchGet<T>(items: { key: string }[]) {
      batches.push(items.length);
      // As on the real site (21 December 2026): a missing key comes back as a failed key, KEY_NOT_FOUND.
      return {
        successfulKeys: items.filter((i) => data.has(i.key)).map((i) => ({ key: i.key, value: data.get(i.key) as T })),
        failedKeys: items.filter((i) => !data.has(i.key)).map((i) => ({ key: i.key, error: { code: 'KEY_NOT_FOUND', message: 'Provided key does not exist' } })),
      };
    },
    query: () => { throw new Error('not used here'); },
  };
  return { k, data, batches };
}

it('says false when the key is taken, with the code the real site gives', async () => {
  const { k } = fakeKvs();
  const s = kvsStore(k);
  expect(await s.setNew('a', 1)).toBe(true);
  expect(await s.setNew('a', 2)).toBe(false);
  expect(await s.get('a')).toBe(1);
});
it('also takes the code the architecture document names', async () => {
  const s = kvsStore(fakeKvs('KEY_ALREADY_EXISTS').k);
  await s.setNew('a', 1);
  expect(await s.setNew('a', 2)).toBe(false);
});
it('throws every other error', async () => {
  const s = kvsStore(fakeKvs().k);
  await expect(s.setNew('boom', 1)).rejects.toThrow('Too many requests');
});
it('reads many keys in groups of 25, in the order asked, with gaps as undefined', async () => {
  const { k, data, batches } = fakeKvs();
  for (let i = 0; i < 60; i += 3) data.set(`k:${i}`, i);
  const got = await kvsStore(k).getMany<number>([...Array(60).keys()].map((i) => `k:${i}`).reverse());
  expect(got).toEqual([...Array(60).keys()].reverse().map((i) => (i % 3 ? undefined : i)));
  expect(batches).toEqual([25, 25, 10]);
});
it('throws when a batch read reports failed keys', async () => {
  const { k } = fakeKvs();
  k.batchGet = async () => ({ successfulKeys: [], failedKeys: [{ key: 'a', error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } }] });
  await expect(kvsStore(k).getMany(['a'])).rejects.toThrow('RATE_LIMIT_EXCEEDED');
});
it('checks keys and sizes as the memory store does', async () => {
  const s = kvsStore(fakeKvs().k);
  await expect(s.set('a/b', 1)).rejects.toThrow('key');
});
