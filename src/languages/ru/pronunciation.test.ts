import { describe, expect, it } from "vitest";
import fixture from "./pronunciation.fixture.json";
import {
  englishSpelling,
  polishSpelling,
  pronounceRussian,
  type Spelling,
} from "./pronunciation.ts";

const write = (text: string, spelling: Spelling, next?: string) =>
  pronounceRussian(text, next, spelling)
    .map((part) => (part.stressed ? `<b>${part.text}</b>` : part.text))
    .join("");

describe("Russian pronunciation in Polish spelling", () => {
  it.each([
    ["unstressed о becomes a", "Москва́", "maskw<b>a</b>"],
    ["unstressed е becomes i", "ещё", "jiśś<b>o</b>"],
    ["final consonants lose voice", "друг", "dr<b>u</b>k"],
    ["-ого is read with w", "его́", "jiw<b>o</b>"],
    ["что is read with sz", "что", "szt<b>o</b>"],
    ["-тся is read as cca", "сади́тся", "sad<b>i</b>cca"],
  ])("%s", (_rule, word, expected) => {
    expect(write(word, polishSpelling)).toBe(expected);
  });

  it("adapts a preposition to the next word", () => {
    expect(write("в", polishSpelling, "кафе́")).toBe("f");
    expect(write("в", polishSpelling, "го́роде")).toBe("w");
  });

  it("matches the prototype", () => {
    const written = fixture.map(([text, next]) => [
      text,
      next,
      write(text!, polishSpelling, next || undefined),
    ]);
    expect(written).toEqual(fixture);
  });
});

describe("Russian pronunciation in English spelling", () => {
  it.each([
    ["Москва́", "maskv<b>a</b>"],
    ["хорошо́", "kharash<b>o</b>"],
    ["ещё", "yishch<b>o</b>"],
    ["нет", "ny<b>e</b>t"],
    ["кра́сный", "kr<b>a</b>sny"],
    ["лю́ди", "ly<b>oo</b>di"],
  ])("%s → %s", (word, expected) => {
    expect(write(word, englishSpelling)).toBe(expected);
  });
});
