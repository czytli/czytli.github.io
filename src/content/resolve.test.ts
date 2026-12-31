import { describe, expect, it } from "vitest";
import type { Reading, Sentence, Word } from "../domain/reading.ts";
import { russian } from "../languages/ru/index.ts";
import { exampleReading } from "./example.ts";
import {
  resolveDefinition,
  resolveSentence,
  spokenText,
  type WordToken,
} from "./resolve.ts";

const goes: Word = { tr: "jedzie" };
const words: Reading["words"] = {
  идёт: { tr: "pada", def: "Снег." },
  снег: { tr: "śnieg" },
  "1983": { tr: "1983", say: "ты́сяча" },
};
const reading: Reading = { ...exampleReading("pl", "ru"), words };
const resolve = (sentence: Omit<Sentence, "tr">) =>
  resolveSentence({ tr: "", ...sentence }, reading, russian);
const translations = (sentence: Omit<Sentence, "tr">) =>
  resolve(sentence)
    .filter((token) => typeof token !== "string")
    .map((token) => token.word?.tr);

describe("choosing the meaning of a word", () => {
  it("uses the reading's words, whatever the letter case", () => {
    expect(translations({ text: "Идёт снег." })).toEqual(["pada", "śnieg"]);
  });

  it("prefers a meaning given in the sentence", () => {
    expect(translations({ text: "Идёт.", words: { идёт: goes } })).toEqual([
      "jedzie",
    ]);
  });

  it("tells apart two uses in one sentence", () => {
    const list = [{ tr: "pada" }, goes];
    expect(translations({ text: "Идёт, идёт", words: { идёт: list } })).toEqual(
      ["pada", "jedzie"],
    );
  });

  it("keeps punctuation and reports unknown words as null", () => {
    expect(resolve({ text: "«Кто?»" })).toEqual([
      "«",
      { text: "Кто", word: null, next: undefined },
      "?»",
    ]);
  });

  it("does not take built-in object properties for words", () => {
    expect(translations({ text: "constructor" })).toEqual([undefined]);
  });

  it("finds words inside a definition", () => {
    const [first] = resolve({ text: "Идёт" }) as [WordToken];
    const definition = resolveDefinition(first.word!, reading, russian)!;
    expect(definition[0]).toMatchObject({ word: { tr: "śnieg" } });
  });
});

describe("text for the voice", () => {
  it("has numbers in words and no stress marks", () => {
    const tokens = resolve({ text: "Москва́, 1983." });
    expect(spokenText(tokens, russian)).toBe("Москва, тысяча.");
  });
});
