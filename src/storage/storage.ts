/*
 * The only place that touches localStorage. Each entry is one key holding
 * `{ version, data }`. When it cannot be saved, the change is kept in memory
 * until the page is closed, and the reason is reported.
 */
export const SCHEMA_VERSION = 1;

/** `newer`: the data was saved by a newer version of the app. */
export type StorageProblem = "blocked" | "full" | "newer";

export interface Entry<T> {
  /** The same object is returned until the data changes. */
  read: () => T;
  update: (change: (current: T) => T) => void;
  problem: () => StorageProblem | undefined;
}

const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

/** Also reports changes made in other tabs. */
export function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", notify);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", notify);
  };
}

const getRaw = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

function decode(raw: string | null): { version: number; data: unknown } {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    if (typeof value === "object" && value !== null && "data" in value) {
      const version = "version" in value ? Number(value.version) : 0;
      return { version, data: value.data };
    }
  } catch {
    // Damaged data is treated as missing.
  }
  return { version: 0, data: undefined };
}

const problemFrom = (error: unknown): StorageProblem =>
  error instanceof DOMException &&
  /^(QuotaExceededError|NS_ERROR_DOM_QUOTA_REACHED)$/.test(error.name)
    ? "full"
    : "blocked";

const write = (key: string, data: unknown): StorageProblem | undefined => {
  if (decode(getRaw(key)).version > SCHEMA_VERSION) return "newer";
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ version: SCHEMA_VERSION, data }),
    );
    return undefined;
  } catch (error) {
    return problemFrom(error);
  }
};

const PREFIX = "czytli.";

/** One long text under its own key. A text that does not fit is not kept. */
export const textStore = {
  read(name: string): string | undefined {
    const { version, data } = decode(getRaw(PREFIX + name));
    return version <= SCHEMA_VERSION && typeof data === "string"
      ? data
      : undefined;
  },
  write: (name: string, text: string): StorageProblem | undefined =>
    write(PREFIX + name, text),
  remove(name: string): void {
    try {
      localStorage.removeItem(PREFIX + name);
    } catch {
      // Without access there is nothing to remove.
    }
  },
};

/** Changes that could not be saved, to be tried again when one succeeds. */
const retries = new Map<string, () => void>();

/** `parse` gets data of unknown shape, or undefined, and returns valid data. */
export function createEntry<T>(
  name: string,
  parse: (data: unknown) => T,
): Entry<T> {
  const key = PREFIX + name;
  let cache: { raw: string | null; value: T } | undefined;
  let unsaved: { value: T; problem: StorageProblem } | undefined;

  const read = (): T => {
    if (unsaved) return unsaved.value;
    const raw = getRaw(key);
    if (!cache || cache.raw !== raw) {
      const { version, data } = decode(raw);
      cache = {
        raw,
        value: parse(version > SCHEMA_VERSION ? undefined : data),
      };
    }
    return cache.value;
  };

  const save = (value: T) => {
    const problem = write(key, value);
    unsaved = problem && { value, problem };
    if (problem) retries.set(key, () => unsaved && save(unsaved.value));
    else retries.delete(key);
    return !problem;
  };

  return {
    read,
    update: (change) => {
      if (save(change(read()))) {
        // Copied, because a retry may put itself back.
        for (const retry of [...retries.values()]) retry();
      }
      notify();
    },
    problem: () => unsaved?.problem,
  };
}
