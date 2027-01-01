import { definitionText, wordKey, type WordToken } from "../content/resolve.ts";
import type { Reading, ReadingSummary } from "../domain/reading.ts";
import {
  DEFAULT_SETTINGS,
  type Settings,
  type SwitchSetting,
} from "../settings/defaults.ts";
import { createEntry } from "./storage.ts";

/** Everything saved has a permanent ID and the time of its last change. */
interface StoredRecord {
  id: string;
  /** ISO 8601, in UTC. */
  updatedAt: string;
}

export type Records<T extends StoredRecord> = Record<string, T>;

/** The ID is the ID of the reading. */
export type ReadMark = StoredRecord;

/** Holds its own copy of everything, so it does not need the reading. */
export interface SavedWord extends StoredRecord {
  source: string;
  target: string;
  readingId: string;
  readingTitle: string;
  readingTitleTr: string;
  /** The form used in the text, with stress marks. */
  text: string;
  tr: string;
  lemma?: string;
  def?: string;
  say?: string;
  pron?: string;
  /** The following word, which can affect pronunciation. */
  next?: string;
  /** The sentence, or the definition, that the word was saved from. */
  sentence: string;
  /** Missing when the word was saved from a definition. */
  sentenceTr?: string;
}

/** What the list needs; the text itself is stored separately. */
export interface OwnReading extends StoredRecord, ReadingSummary {}

interface StoredSettings {
  updatedAt: string;
  value: Settings;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasTexts = (
  value: Record<string, unknown>,
  required: string[],
  optional: string[] = [],
) =>
  required.every((key) => typeof value[key] === "string") &&
  optional.every((key) => ["string", "undefined"].includes(typeof value[key]));

const isReadMark = (value: unknown): value is ReadMark =>
  isObject(value) && hasTexts(value, ["id", "updatedAt"]);

const isSavedWord = (value: unknown): value is SavedWord =>
  isObject(value) &&
  hasTexts(
    value,
    [
      "id",
      "updatedAt",
      "source",
      "target",
      "readingId",
      "readingTitle",
      "readingTitleTr",
      "text",
      "tr",
      "sentence",
    ],
    ["lemma", "def", "say", "pron", "next", "sentenceTr"],
  );

const isOwnReading = (value: unknown): value is OwnReading =>
  isObject(value) &&
  hasTexts(value, [
    "id",
    "updatedAt",
    "slug",
    "source",
    "target",
    "title",
    "titleTranslation",
    "description",
  ]) &&
  [1, 2, 3, 4].includes(value.level as number) &&
  typeof value.reviewed === "boolean";

/** Leaves out damaged records instead of losing all of them. */
const parseRecords =
  <T extends StoredRecord>(isValid: (value: unknown) => value is T) =>
  (data: unknown): Records<T> =>
    Object.fromEntries(
      Object.values(isObject(data) ? data : {})
        .filter(isValid)
        .map((record) => [record.id, record]),
    );

function parseSettings(data: unknown): StoredSettings {
  const stored = isObject(data) && isObject(data.value) ? data.value : {};
  const flag = (key: SwitchSetting) => {
    const value = stored[key];
    return typeof value === "boolean" ? value : DEFAULT_SETTINGS[key];
  };
  const voices = isObject(stored.voices) ? stored.voices : {};
  return {
    updatedAt:
      isObject(data) && typeof data.updatedAt === "string"
        ? data.updatedAt
        : "",
    value: {
      definitionsFirst: flag("definitionsFirst"),
      stressMarks: flag("stressMarks"),
      sentenceTranslations: flag("sentenceTranslations"),
      wordDefinitions: flag("wordDefinitions"),
      wordTranslations: flag("wordTranslations"),
      rate:
        typeof stored.rate === "number" ? stored.rate : DEFAULT_SETTINGS.rate,
      voices: Object.fromEntries(
        Object.entries(voices).filter(
          (voice): voice is [string, string] => typeof voice[1] === "string",
        ),
      ),
    },
  };
}

export const settingsEntry = createEntry("settings", parseSettings);
export const readMarksEntry = createEntry("read", parseRecords(isReadMark));
export const savedWordsEntry = createEntry("words", parseRecords(isSavedWord));
export const ownReadingsEntry = createEntry("own", parseRecords(isOwnReading));

export const ENTRIES = [
  settingsEntry,
  readMarksEntry,
  savedWordsEntry,
  ownReadingsEntry,
];

export const now = () => new Date().toISOString();

export const without = <T>(records: Record<string, T>, id: string) =>
  Object.fromEntries(Object.entries(records).filter(([key]) => key !== id));

export const updateSettings = (change: Partial<Settings>): void =>
  settingsEntry.update(({ value }) => ({
    updatedAt: now(),
    value: { ...value, ...change },
  }));

export const setRead = (readingId: string, read: boolean): void =>
  readMarksEntry.update((marks) =>
    read
      ? { ...marks, [readingId]: { id: readingId, updatedAt: now() } }
      : without(marks, readingId),
  );

/** One form with one meaning is saved once per reading. */
export const savedWordId = (reading: Reading, form: string, tr: string) =>
  `${reading.id}/${wordKey(form)}/${tr}`;

export function saveWord(
  reading: Reading,
  { text, word, next }: WordToken,
  context: { text: string; tr?: string },
): void {
  if (!word) return;
  const saved: SavedWord = {
    id: savedWordId(reading, text, word.tr),
    updatedAt: now(),
    source: reading.source,
    target: reading.target,
    readingId: reading.id,
    readingTitle: reading.title.text,
    readingTitleTr: reading.title.tr,
    text,
    tr: word.tr,
    lemma: word.lemma,
    def: definitionText(word),
    say: word.say,
    pron: word.pron,
    next,
    sentence: context.text,
    sentenceTr: context.tr,
  };
  restoreWord(saved);
}

export const restoreWord = (word: SavedWord): void =>
  savedWordsEntry.update((words) => ({ ...words, [word.id]: word }));

export const removeWord = (id: string): void =>
  savedWordsEntry.update((words) => without(words, id));
