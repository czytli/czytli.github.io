/**
 * The reading format. One file holds one reading for one pair of languages and
 * is self-contained: every word it uses is described in the same file.
 * The format is explained to users on the "create" page.
 */
export const FORMAT_VERSION = 1;

export interface Definition {
  text: string;
  /** Meanings that differ from the reading's `words` in this definition only. */
  words: WordMap;
}

export interface Word {
  /** Translation into the source language. */
  tr: string;
  /** Base form, when it differs from the form in the text. */
  lemma?: string;
  /** Simple explanation in the target language. */
  def?: string | Definition;
  /** How to read a number or abbreviation aloud, in words. */
  say?: string;
  /** Respelling used only for the written pronunciation. */
  pron?: string;
}

/** An array lists the meanings of a form used several times in one sentence. */
export type WordMap = Record<string, Word | Word[]>;

export interface Sentence {
  text: string;
  tr: string;
  /** Meanings that differ from the reading's `words` in this sentence only. */
  words?: WordMap;
}

export type FactKind = "true" | "mixed" | "fiction";

export interface Facts {
  kind: FactKind;
  label: string;
  items: string[];
  sources: { title: string; url: string }[];
}

export type Level = 1 | 2 | 3 | 4;

export interface Reading {
  format: typeof FORMAT_VERSION;
  /** `<source>-<target>-<slug>`, e.g. `pl-ru-klucz`. */
  id: string;
  /** Language of the translations. */
  source: string;
  /** Language of the text. */
  target: string;
  level: Level;
  /** Has a person checked this text? */
  reviewed: boolean;
  title: Sentence;
  description: string;
  paragraphs: Sentence[][];
  words: Record<string, Word>;
  facts: Facts;
}

/** What the list needs to know, without loading the whole reading. */
export interface ReadingSummary {
  slug: string;
  source: string;
  target: string;
  level: Level;
  reviewed: boolean;
  title: string;
  titleTranslation: string;
  description: string;
}

export const readingId = (
  source: string,
  target: string,
  slug: string,
): string => `${source}-${target}-${slug}`;

/** The part of the ID used in the address. */
export const readingSlug = ({
  id,
  source,
  target,
}: Pick<Reading, "id" | "source" | "target">): string =>
  id.slice(readingId(source, target, "").length);

/**
 * ID of a reading added by the user. It is random, so it never equals the ID of
 * a built-in reading or of a reading with the same name on another device.
 */
export const newOwnReadingId = (): string =>
  `own-${Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("")}`;

export const summarizeReading = (
  reading: Reading,
  slug: string,
): ReadingSummary => ({
  slug,
  source: reading.source,
  target: reading.target,
  level: reading.level,
  reviewed: reading.reviewed,
  title: reading.title.text,
  titleTranslation: reading.title.tr,
  description: reading.description,
});
