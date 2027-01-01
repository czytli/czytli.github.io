import {
  newOwnReadingId,
  type Reading,
  readingSlug,
  summarizeReading,
} from "../domain/reading.ts";
import { compress, decompress } from "./compress.ts";
import {
  now,
  type OwnReading,
  ownReadingsEntry,
  readMarksEntry,
  without,
} from "./data.ts";
import { type StorageProblem, textStore } from "./storage.ts";

const textName = (id: string) => `reading.${id}`;

export const findOwnReading = (
  source: string,
  target: string,
  slug: string,
): OwnReading | undefined =>
  Object.values(ownReadingsEntry.read()).find(
    (own) =>
      own.source === source && own.target === target && own.slug === slug,
  );

/** Null when this browser does not have the reading, or it is damaged. */
export async function loadOwnReading(
  source: string,
  target: string,
  slug: string,
): Promise<Reading | null> {
  const own = findOwnReading(source, target, slug);
  const text = own && textStore.read(textName(own.id));
  if (!text) return null;
  try {
    return JSON.parse(await decompress(text)) as Reading;
  } catch {
    return null;
  }
}

function freeSlug(source: string, target: string, slug: string): string {
  let free = slug;
  for (let i = 2; findOwnReading(source, target, free); i++) {
    free = `${slug}-${i}`;
  }
  return free;
}

/**
 * Saves a checked reading. One with the same name is replaced and keeps its ID,
 * or the new one gets another name.
 */
export async function saveOwnReading(
  reading: Reading,
  sameName: "replace" | "keepBoth",
): Promise<
  | { own: OwnReading; problem?: undefined }
  | { own?: undefined; problem: StorageProblem }
> {
  const { source, target } = reading;
  const wanted = readingSlug(reading);
  const replaced =
    sameName === "replace" ? findOwnReading(source, target, wanted) : undefined;
  const id = replaced?.id ?? newOwnReadingId();
  const slug = replaced ? wanted : freeSlug(source, target, wanted);
  const text = await compress(JSON.stringify({ ...reading, id }));

  const previousText = textStore.read(textName(id));
  const problem = textStore.write(textName(id), text);
  if (problem) return { problem };

  const own = { ...summarizeReading(reading, slug), id, updatedAt: now() };
  ownReadingsEntry.update((all) => ({ ...all, [id]: own }));
  const listProblem = ownReadingsEntry.problem();
  if (!listProblem) return { own };

  // Nothing is saved by half.
  ownReadingsEntry.update((all) =>
    replaced ? { ...all, [id]: replaced } : without(all, id),
  );
  if (previousText) textStore.write(textName(id), previousText);
  else textStore.remove(textName(id));
  return { problem: listProblem };
}

/** Saved words stay. Returns a function that brings the reading back. */
export function removeOwnReading(own: OwnReading): () => void {
  const { id } = own;
  const text = textStore.read(textName(id));
  const mark = readMarksEntry.read()[id];
  ownReadingsEntry.update((all) => without(all, id));
  readMarksEntry.update((marks) => without(marks, id));
  textStore.remove(textName(id));
  return () => {
    if (text) textStore.write(textName(id), text);
    ownReadingsEntry.update((all) => ({ ...all, [id]: own }));
    if (mark) readMarksEntry.update((marks) => ({ ...marks, [id]: mark }));
  };
}
