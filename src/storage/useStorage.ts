import { useSyncExternalStore } from "react";
import type { WordToken } from "../content/resolve.ts";
import type { Reading } from "../domain/reading.ts";
import {
  ENTRIES,
  ownReadingsEntry,
  readMarksEntry,
  savedWordId,
  savedWordsEntry,
} from "./data.ts";
import { type Entry, type StorageProblem, subscribe } from "./storage.ts";

export const useEntry = <T>(entry: Entry<T>): T =>
  useSyncExternalStore(subscribe, entry.read);

export const useReadMarks = () => useEntry(readMarksEntry);
export const useOwnReadings = () => useEntry(ownReadingsEntry);
export const useSavedWords = () => useEntry(savedWordsEntry);

/** Returns a function that tells if a word of the reading is saved. */
export function useIsWordSaved(
  reading: Reading,
): (token: WordToken) => boolean {
  const words = useSavedWords();
  return ({ text, word }) =>
    word !== null && Object.hasOwn(words, savedWordId(reading, text, word.tr));
}

const firstProblem = () =>
  ENTRIES.map((entry) => entry.problem()).find((problem) => problem);

/** Why the latest changes are not saved, if they are not. */
export const useStorageProblem = (): StorageProblem | undefined =>
  useSyncExternalStore(subscribe, firstProblem);
