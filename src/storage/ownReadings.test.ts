import { afterEach, describe, expect, it, vi } from "vitest";
import { exampleReading } from "../content/example.ts";
import { compress, decompress } from "./compress.ts";
import { ownReadingsEntry, readMarksEntry, setRead } from "./data.ts";
import {
  loadOwnReading,
  removeOwnReading,
  saveOwnReading,
} from "./ownReadings.ts";

const reading = exampleReading("pl", "ru");
const load = (slug = "kot") => loadOwnReading("pl", "ru", slug);
const keys = () =>
  Object.keys(localStorage).filter((key) => key.startsWith("czytli.reading."));

async function save(...args: Parameters<typeof saveOwnReading>) {
  const { own, problem } = await saveOwnReading(...args);
  if (!own) throw new Error(problem);
  return own;
}

/** The storage is full for the keys that match. */
const fill = (pattern: RegExp) => {
  const setItem = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    if (pattern.test(key)) throw new DOMException("no", "QuotaExceededError");
    setItem.call(this, key, value);
  });
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("compress", () => {
  it("makes a text smaller and brings it back", async () => {
    const text = "Кот спит до́ма. ".repeat(20_000);
    const packed = await compress(text);
    expect(packed.length).toBeLessThan(text.length / 10);
    expect(await decompress(packed)).toBe(text);
  });
});

describe("own readings", () => {
  it("come back whole, with an ID of their own", async () => {
    const own = await save(reading, "keepBoth");
    expect(own.id).toMatch(/^own-[0-9a-f]{32}$/);
    expect(await load()).toEqual({ ...reading, id: own.id });
  });

  it("keep both under different names and IDs", async () => {
    const saved = [
      await save(reading, "keepBoth"),
      await save(reading, "keepBoth"),
      await save(reading, "keepBoth"),
    ];
    expect(saved.map(({ slug }) => slug)).toEqual(["kot", "kot-2", "kot-3"]);
    expect(new Set(saved.map(({ id }) => id)).size).toBe(3);
  });

  it("keep the ID when replaced", async () => {
    const first = await save(reading, "keepBoth");
    const second = await save({ ...reading, description: "Nowa" }, "replace");
    expect(second.id).toBe(first.id);
    expect((await load())?.description).toBe("Nowa");
    expect(keys()).toHaveLength(1);
  });

  it("can be removed with the read mark, and restored", async () => {
    const own = await save(reading, "keepBoth");
    setRead(own.id, true);
    const restore = removeOwnReading(own);
    expect(await load()).toBeNull();
    expect(keys()).toEqual([]);
    expect(readMarksEntry.read()).toEqual({});
    restore();
    expect(await load()).toEqual({ ...reading, id: own.id });
    expect(readMarksEntry.read()).toHaveProperty(own.id);
  });

  it("are missing when the saved text is damaged", async () => {
    const own = await save(reading, "keepBoth");
    localStorage.setItem(
      `czytli.reading.${own.id}`,
      JSON.stringify({ version: 1, data: "AAAA" }),
    );
    expect(await load()).toBeNull();
  });

  it.each([/reading/, /own$/])(
    "are not saved by half when %s does not fit",
    async (pattern) => {
      const own = await save(reading, "keepBoth");
      fill(pattern);
      const changed = { ...reading, description: "Nowa" };
      for (const sameName of ["replace", "keepBoth"] as const) {
        expect(await saveOwnReading(changed, sameName)).toEqual({
          problem: "full",
        });
      }
      vi.restoreAllMocks();
      expect(Object.keys(ownReadingsEntry.read())).toEqual([own.id]);
      expect((await load())?.description).toBe(reading.description);
      expect(keys()).toHaveLength(1);
      // Saving again leaves nothing unsaved for the next test.
      removeOwnReading(own);
    },
  );
});
