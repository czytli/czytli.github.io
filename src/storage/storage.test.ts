import { afterEach, describe, expect, it, vi } from "vitest";
import { createEntry, subscribe } from "./storage.ts";

const parse = (data: unknown): string[] => (Array.isArray(data) ? data : []);
const add = (text: string) => (list: string[]) => [...list, text];
const failWith = (name: string) =>
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("no", name);
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createEntry", () => {
  it("saves with a schema version and reads it back", () => {
    createEntry("test", parse).update(add("a"));
    expect(JSON.parse(localStorage.getItem("czytli.test")!)).toEqual({
      version: 1,
      data: ["a"],
    });
    expect(createEntry("test", parse).read()).toEqual(["a"]);
  });

  it("returns the same object until the data changes", () => {
    const entry = createEntry("test", parse);
    entry.update(add("a"));
    expect(entry.read()).toBe(entry.read());
  });

  it("builds on changes made in another tab", () => {
    const [one, two] = [createEntry("test", parse), createEntry("test", parse)];
    one.update(add("a"));
    two.update(add("b"));
    one.update(add("c"));
    expect(two.read()).toEqual(["a", "b", "c"]);
  });

  it("reports changes, also from other tabs", () => {
    const listener = vi.fn<() => void>();
    const unsubscribe = subscribe(listener);
    createEntry("test", parse).update(add("a"));
    window.dispatchEvent(new StorageEvent("storage"));
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    window.dispatchEvent(new StorageEvent("storage"));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it.each(["{", "null", "[]", '{"version":1}'])(
    "treats damaged data as missing: %s",
    (raw) => {
      localStorage.setItem("czytli.test", raw);
      expect(createEntry("test", parse).read()).toEqual([]);
    },
  );

  it("never overwrites data of a newer version", () => {
    const raw = JSON.stringify({ version: 2, data: { a: 1 } });
    localStorage.setItem("czytli.test", raw);
    const entry = createEntry("test", parse);
    entry.update(add("a"));
    expect(entry.read()).toEqual(["a"]);
    expect(entry.problem()).toBe("newer");
    expect(localStorage.getItem("czytli.test")).toBe(raw);
  });

  it.each([
    ["QuotaExceededError", "full"],
    ["SecurityError", "blocked"],
  ])("keeps changes in memory after %s", (name, problem) => {
    const entry = createEntry("test", parse);
    const other = createEntry("other", parse);
    const setItem = failWith(name);
    entry.update(add("a"));
    entry.update(add("b"));
    expect(entry.read()).toEqual(["a", "b"]);
    expect(entry.problem()).toBe(problem);

    // Saving something else successfully also saves what was waiting.
    setItem.mockRestore();
    other.update(add("c"));
    expect(entry.problem()).toBeUndefined();
    expect(createEntry("test", parse).read()).toEqual(["a", "b"]);
  });

  it("works when even reading is blocked", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("no", "SecurityError");
    });
    const entry = createEntry("test", parse);
    expect(entry.read()).toEqual([]);
    entry.update(add("a"));
    expect(entry.read()).toEqual(["a"]);
    expect(entry.problem()).toBe("blocked");
  });
});
