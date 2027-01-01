import { useSyncExternalStore } from "react";
import { ENTRIES, readMarksEntry, savedWordsEntry } from "./data.ts";
import { type Entry, type StorageProblem, subscribe } from "./storage.ts";

export const useEntry = <T>(entry: Entry<T>): T =>
  useSyncExternalStore(subscribe, entry.read);

export const useReadMarks = () => useEntry(readMarksEntry);
export const useSavedWords = () => useEntry(savedWordsEntry);

const firstProblem = () =>
  ENTRIES.map((entry) => entry.problem()).find((problem) => problem);

/** Why the latest changes are not saved, if they are not. */
export const useStorageProblem = (): StorageProblem | undefined =>
  useSyncExternalStore(subscribe, firstProblem);
