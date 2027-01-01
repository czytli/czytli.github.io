import type { Reading, Sentence, Word } from "../domain/reading.ts";
import { findTargetLanguage, type TargetLanguage } from "../languages/index.ts";
import { isAboutStress, type Problem, type ProblemCode } from "./problems.ts";
import { resolveSentence, wordKey } from "./resolve.ts";
import { validateReading } from "./validate.ts";

/** About 20 times the longest built-in reading. */
export const MAX_READING_LENGTH = 500_000;

export interface ParsedReading {
  /** Null when there is an error. */
  reading: Reading | null;
  /** Without words that have no description; those are below. */
  problems: Problem[];
  /** Forms used in the text, but not described. */
  missingInText: string[];
  /** Forms used only in definitions, which the reader can do without. */
  missingInDefinitions: string[];
  /** Words without a required stress mark. */
  missingStress: string[];
}

/** They do no harm in a reading that only its owner sees. */
const IGNORED: readonly ProblemCode[] = [
  "reservedName",
  "notInSentence",
  "unused",
  "undescribed",
];

const failure = (code: ProblemCode, value?: string): ParsedReading => ({
  reading: null,
  problems: [{ code, where: "", value }],
  missingInText: [],
  missingInDefinitions: [],
  missingStress: [],
});

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Changes all texts, and keys in `words`, which become lower-case. */
function mapTexts(
  value: unknown,
  change: (text: string) => string,
  isWords = false,
): unknown {
  if (typeof value === "string") return change(value);
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, change));
  if (!isObject(value)) return value;
  const changed = new Map<string, unknown>();
  for (const [key, item] of Object.entries(value)) {
    const name = isWords ? wordKey(change(key)) : key;
    if (changed.has(name)) continue;
    changed.set(name, mapTexts(item, change, !isWords && key === "words"));
  }
  return Object.fromEntries(changed);
}

const WORD = /[\p{L}\p{M}]+/gu;

/**
 * Adds stress marks that are known from elsewhere in the same data, or from
 * the `corrections` of the AI. A word marked in two ways is left alone.
 */
function fillStress(
  data: unknown,
  corrections: unknown,
  language: TargetLanguage,
): unknown {
  if (!language.hasStressMarks) return data;
  const marked = (source: unknown) => {
    const forms = new Map<string, Set<string>>();
    const texts = JSON.stringify(source) ?? "";
    for (const [word] of texts.normalize("NFC").matchAll(WORD)) {
      const form = wordKey(word);
      const plain = language.stripStress(form);
      if (plain === form) continue;
      forms.set(plain, (forms.get(plain) ?? new Set()).add(form));
    }
    return forms;
  };
  const known = new Map([...marked(data), ...marked(corrections)]);

  const fill = (word: string) => {
    if (!language.findMissingStress(word)) return word;
    const [form, ...others] = known.get(wordKey(word)) ?? [];
    if (!form || others.length > 0) return word;
    // Keeps the letter case of the word.
    const letters = [...word];
    return [...form]
      .map((char) =>
        language.stripStress(char) === "" ? char : letters.shift(),
      )
      .join("");
  };
  return mapTexts(data, (text) => text.normalize("NFC").replace(WORD, fill));
}

/** New words, and corrected fields of the words that were there. */
function mergeWords(old: Reading["words"], added: Json): Json {
  const merged: Json = { ...old };
  for (const [key, word] of Object.entries(added)) {
    const previous = Object.hasOwn(old, key) ? old[key] : undefined;
    merged[key] = isObject(word) ? { ...previous, ...word } : word;
  }
  return merged;
}

const sentencesOf = (reading: Reading): Sentence[] => [
  reading.title,
  ...reading.paragraphs.flat(),
];

/**
 * Describes forms that differ from a described one only in having, or not
 * having, a stress mark. Different stress can mean a different word, so then
 * nothing is assumed.
 */
function describeByStress(
  reading: Reading,
  missing: string[],
  language: TargetLanguage,
): Record<string, Word> {
  const keys = Object.keys(reading.words);
  const added: [string, Word][] = [];
  for (const form of missing) {
    const plain = language.stripStress(form);
    const similar = keys.filter((key) => language.stripStress(key) === plain);
    const [key] = similar;
    if (similar.length === 1 && key && (form === plain || key === plain)) {
      added.push([form, reading.words[key]!]);
    }
  }
  return Object.fromEntries(added);
}

const undescribed = (problems: Problem[], inDefinitions: boolean): string[] => [
  ...new Set(
    problems
      .filter(
        ({ code, definitionOf }) =>
          code === "undescribed" &&
          (definitionOf !== undefined) === inDefinitions,
      )
      .map(({ value = "" }) => wordKey(value)),
  ),
];

function check(data: Json): ParsedReading {
  let { reading, problems } = validateReading(data);
  if (reading) {
    const language = findTargetLanguage(reading.target)!;
    const missing = problems
      .filter(({ code }) => code === "undescribed")
      .map(({ value = "" }) => wordKey(value));
    const added = describeByStress(reading, missing, language);
    if (Object.keys(added).length > 0) {
      ({ reading, problems } = validateReading({
        ...reading,
        words: { ...reading.words, ...added },
      }));
    }
  }
  const missingInText = undescribed(problems, false);
  const unused = new Set(
    problems.flatMap(({ code, value }) => (code === "unused" ? [value] : [])),
  );
  return {
    reading: reading && {
      ...reading,
      words: Object.fromEntries(
        Object.entries(reading.words).filter(([key]) => !unused.has(key)),
      ),
    },
    problems: problems.filter(({ code }) => !IGNORED.includes(code)),
    missingInText,
    missingInDefinitions: undescribed(problems, true).filter(
      (form) => !missingInText.includes(form),
    ),
    missingStress: [
      ...new Set(
        problems.flatMap((problem) =>
          isAboutStress(problem) ? [problem.value ?? ""] : [],
        ),
      ),
    ],
  };
}

/**
 * Finds a reading in the answer of an AI chat, or in a file, and checks it.
 * The answer may also hold only corrections of the `draft`: `words`, and
 * `stress`, a list of words with the stress marked.
 */
export function parseReading(
  text: string,
  draft: Reading | null = null,
): ParsedReading {
  if (text.length > MAX_READING_LENGTH) {
    return failure("tooLong", String(MAX_READING_LENGTH));
  }
  // The answer may have words or code marks around the JSON.
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  if (!json.startsWith("{")) return failure("noJson");

  try {
    return checkAnswer(JSON.parse(json) as Json, draft);
  } catch (error) {
    return failure("badJson", error instanceof Error ? error.message : "");
  }
}

function checkAnswer(
  { stress, ...answer }: Json,
  draft: Reading | null,
): ParsedReading {
  const isCorrection =
    !("paragraphs" in answer) && ("words" in answer || stress !== undefined);
  if (isCorrection && !draft) return failure("onlyWords");
  const language = findTargetLanguage(
    String(isCorrection ? draft?.target : answer.target),
  );
  const repaired = (value: unknown) =>
    language
      ? mapTexts(value, (text) => language.repairText(text))
      : value;

  let data = repaired(answer) as Json;
  const { words = {} } = data;
  if (isCorrection && draft) {
    data = {
      ...draft,
      words: isObject(words) ? mergeWords(draft.words, words) : words,
    };
  } else if (draft && draft.id === data.id && isObject(words)) {
    // A corrected version keeps the words added to the previous one.
    data = { ...data, words: { ...draft.words, ...words } };
  }
  if (language) {
    data = fillStress(data, [repaired(stress), words], language) as Json;
  }
  // Only the author of the site decides that a text is verified.
  return check({ ...data, reviewed: false });
}

/** The example for the prompt, which asks only for words of the text. */
export function withoutDefinitionWords(reading: Reading): Reading {
  const language = findTargetLanguage(reading.target)!;
  const used = new Set(
    sentencesOf(reading).flatMap((sentence) =>
      resolveSentence(sentence, reading, language).map((token) =>
        typeof token === "string" ? "" : wordKey(token.text),
      ),
    ),
  );
  return {
    ...reading,
    words: Object.fromEntries(
      Object.entries(reading.words).filter(([key]) => used.has(key)),
    ),
  };
}
