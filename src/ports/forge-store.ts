import { kvs, WhereConditions } from '@forge/kvs';
import { checkKey, checkValue, type Store } from './store';

/** The part of Forge's kvs this app uses. Tests pass a stand-in. */
export interface KvsLike {
  get<T>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown, options?: { keyPolicy: 'OVERRIDE' | 'FAIL_IF_EXISTS' }): Promise<void>;
  delete(key: string): Promise<void>;
  batchGet<T>(items: { key: string }[]): Promise<{ successfulKeys: { key: string; value: T }[]; failedKeys: { key: string; error?: { code?: string; message?: string } }[] }>;
  query: typeof kvs.query;
}

/** The refusal codes for a taken key: what the real site gives (21 December 2026), and what doc 03 names. */
const TAKEN = new Set(['KEY_CONFLICT', 'KEY_ALREADY_EXISTS']);
const MISSING = 'KEY_NOT_FOUND';
const GROUP = 25;
const PAGES = 50;

/** The app's store on Forge's key-value store. */
export function kvsStore(k: KvsLike = kvs as unknown as KvsLike): Store {
  return {
    get<T>(key: string) {
      checkKey(key);
      return k.get<T>(key);
    },
    async getMany<T>(keys: readonly string[]) {
      keys.forEach(checkKey);
      const found = new Map<string, T>();
      for (let from = 0; from < keys.length; from += GROUP) {
        const group = [...new Set(keys.slice(from, from + GROUP))];
        const r = await k.batchGet<T>(group.map((key) => ({ key })));
        // A missing key comes back as a failed key with KEY_NOT_FOUND (seen 21 December 2026). Any other failure throws.
        const failed = r.failedKeys.find((f) => f.error?.code !== MISSING);
        if (failed) throw new Error(`Reading the store failed: ${String(failed.error?.code)} ${String(failed.error?.message)}`);
        for (const s of r.successfulKeys) found.set(s.key, s.value);
      }
      return keys.map((key) => found.get(key));
    },
    async set(key, value) {
      checkKey(key);
      checkValue(value);
      await k.set(key, value);
    },
    async setNew(key, value) {
      checkKey(key);
      checkValue(value);
      try {
        await k.set(key, value, { keyPolicy: 'FAIL_IF_EXISTS' });
        return true;
      } catch (e) {
        if (TAKEN.has(String((e as { code?: unknown }).code))) return false;
        throw e;
      }
    },
    delete(key) {
      checkKey(key);
      return k.delete(key);
    },
    async list<T>(prefix: string) {
      const out: { key: string; value: T }[] = [];
      let cursor: string | undefined;
      for (let page = 0; page < PAGES; page++) {
        let q = k.query().where('key', WhereConditions.beginsWith(prefix)).limit(100);
        if (cursor) q = q.cursor(cursor);
        const r = await q.getMany<T>();
        out.push(...r.results.map((e) => ({ key: e.key, value: e.value })));
        cursor = r.nextCursor;
        if (!cursor) break;
      }
      return out;
    },
  };
}
