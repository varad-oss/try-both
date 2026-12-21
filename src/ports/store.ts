/** The app's key-value store. The real one is Forge's; tests use `memoryStore`. */
export interface Store {
  get<T>(key: string): Promise<T | undefined>;
  /** Any number of keys; the answers come in the same order. */
  getMany<T>(keys: readonly string[]): Promise<(T | undefined)[]>;
  set(key: string, value: unknown): Promise<void>;
  /** Writes only if the key is free. False when it was taken; nothing is written then. */
  setNew(key: string, value: unknown): Promise<boolean>;
  delete(key: string): Promise<void>;
  /** May lag behind. Only for lists on screen, never to decide anything. */
  list<T>(prefix: string): Promise<{ key: string; value: T }[]>;
}

/** Forge's limits for the key-value store (checked 21 December 2026). */
export const KEY_FORMAT = /^(?!\s+$)[a-zA-Z0-9:._\s\-#]+$/;
export const KEY_LENGTH = 500;
export const VALUE_BYTES = 240 * 1024;

export function checkKey(key: string): void {
  if (key.length === 0 || key.length > KEY_LENGTH || !KEY_FORMAT.test(key)) throw new Error(`Not a valid key: ${key.slice(0, 40)}`);
}

export function checkValue(value: unknown): string {
  const json = JSON.stringify(value);
  if (json === undefined) throw new Error('Nothing to store');
  if (new TextEncoder().encode(json).length > VALUE_BYTES) throw new Error('A value may be at most 240 KiB');
  return json;
}

/**
 * A store in memory for tests. Rough on purpose: every call waits a random number of ticks, mostly
 * few, and `getMany` reads each key at its own moment. A smooth fake would hide races.
 */
export function memoryStore(): Store & { keys(): string[] } {
  const data = new Map<string, string>();
  const wait = async () => {
    const ticks = Math.floor(61 * Math.random() ** 4);
    for (let i = 0; i < ticks; i++) await null;
  };
  const read = <T>(key: string): T | undefined => {
    const json = data.get(key);
    return json === undefined ? undefined : (JSON.parse(json) as T);
  };
  const store: Store & { keys(): string[] } = {
    async get<T>(key: string) {
      checkKey(key);
      await wait();
      return read<T>(key);
    },
    getMany<T>(keys: readonly string[]) {
      return Promise.all(keys.map((k) => store.get<T>(k)));
    },
    async set(key, value) {
      checkKey(key);
      const json = checkValue(value);
      await wait();
      data.set(key, json);
    },
    async setNew(key, value) {
      checkKey(key);
      const json = checkValue(value);
      await wait();
      if (data.has(key)) return false;
      data.set(key, json);
      return true;
    },
    async delete(key) {
      checkKey(key);
      await wait();
      data.delete(key);
    },
    async list<T>(prefix: string) {
      await wait();
      return [...data.keys()].filter((k) => k.startsWith(prefix)).sort().map((key) => ({ key, value: read<T>(key) as T }));
    },
    keys: () => [...data.keys()],
  };
  return store;
}
