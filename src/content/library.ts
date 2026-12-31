import summaries from "virtual:readings";
import type { Reading, ReadingSummary } from "../domain/reading.ts";

/*
 * The only place that knows where readings come from. Files are checked when
 * the app is built, so they are trusted here.
 */
const files = import.meta.glob<Reading>("/content/*/*/*.json", {
  import: "default",
});

export const listReadings = (
  source: string,
  target: string,
): ReadingSummary[] =>
  summaries.filter(
    (summary) => summary.source === source && summary.target === target,
  );

export const hasReading = (
  source: string,
  target: string,
  slug: string,
): boolean =>
  listReadings(source, target).some((summary) => summary.slug === slug);

/** Downloads one reading; null when it does not exist. */
export async function loadReading(
  source: string,
  target: string,
  slug: string,
): Promise<Reading | null> {
  if (!hasReading(source, target, slug)) return null;
  return (await files[`/content/${source}/${target}/${slug}.json`]?.()) ?? null;
}
