import { expect, it } from "vitest";
import { repairLatinLetters } from "./latinLetters.ts";

it.each([
  ["большáя", "больша́я"],
  ["Мóжет", "Мо́жет"],
  // Nothing to repair, also in letters made of two characters.
  ["ещё мой", "ещё мой"],
  ["Anna ma kota, кот", "Anna ma kota, кот"],
  // No Cyrillic letter looks like this one.
  ["котw", "котw"],
])("turns %s into %s", (text, expected) => {
  expect(repairLatinLetters(text)).toBe(expected);
});
