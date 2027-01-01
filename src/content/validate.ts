import {
  FORMAT_VERSION,
  type Reading,
  readingId,
  type Sentence,
  type Word,
} from "../domain/reading.ts";
import {
  findTargetLanguage,
  isSourceCode,
  type TargetLanguage,
} from "../languages/index.ts";
import { RESERVED_SLUGS } from "../routes.ts";
import { isWarning, type Problem, type ProblemCode } from "./problems.ts";
import {
  definitionText,
  resolveDefinition,
  resolveSentence,
  spelledSound,
  type Token,
  wordKey,
} from "./resolve.ts";

export interface ValidationResult {
  /** Null when the data has an error and is not safe to use. */
  reading: Reading | null;
  /** Errors and warnings, each once. */
  problems: Problem[];
}

type Json = Record<string, unknown>;
type Report = (
  where: string,
  code: ProblemCode,
  value?: string,
  context?: Pick<Problem, "quote" | "definitionOf">,
) => void;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "";

function isHttpsUrl(value: unknown): boolean {
  return (
    isText(value) && URL.canParse(value) && new URL(value).protocol === "https:"
  );
}

function checkKeys(
  value: Json,
  allowed: string[],
  where: string,
  report: Report,
) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) report(where, "unknownField", key);
  }
}

function checkWord(value: unknown, where: string, report: Report) {
  if (!isObject(value)) return report(where, "notObject");
  checkKeys(value, ["tr", "lemma", "def", "say", "pron"], where, report);
  if (!isText(value.tr)) report(where, "noTranslation");
  for (const key of ["lemma", "say", "pron"]) {
    if (value[key] !== undefined && !isText(value[key])) {
      report(where, "emptyField", key);
    }
  }
  if (isObject(value.def)) {
    checkKeys(value.def, ["text", "words"], `${where}.def`, report);
    if (!isText(value.def.text)) report(`${where}.def`, "noText");
    checkWordMap(value.def.words, `${where}.def.words`, report);
  } else if (value.def !== undefined && !isText(value.def)) {
    report(where, "emptyField", "def");
  }
}

function checkWordMap(
  value: unknown,
  where: string,
  report: Report,
  allowArrays = true,
) {
  if (!isObject(value)) return report(where, "notObject");
  for (const [key, entry] of Object.entries(value)) {
    if (key !== wordKey(key)) {
      report(where, "keyCase", key);
    }
    const path = `${where}["${key}"]`;
    if (Array.isArray(entry) && allowArrays) {
      entry.forEach((item, i) => checkWord(item, `${path}[${i}]`, report));
    } else {
      checkWord(entry, path, report);
    }
  }
}

function checkSentence(value: unknown, where: string, report: Report) {
  if (!isObject(value)) return report(where, "notObject");
  checkKeys(value, ["text", "tr", "words"], where, report);
  if (!isText(value.text)) report(where, "noText");
  if (!isText(value.tr)) report(where, "noTranslation");
  if (value.words !== undefined) {
    checkWordMap(value.words, `${where}.words`, report);
  }
}

function checkFacts(value: unknown, report: Report) {
  if (!isObject(value)) return report("facts", "notObject");
  checkKeys(value, ["kind", "label", "items", "sources"], "facts", report);
  if (!["true", "mixed", "fiction"].includes(String(value.kind))) {
    report("facts.kind", "factsKind");
  }
  if (!isText(value.label)) report("facts.label", "missing");
  if (
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    !value.items.every(isText)
  ) {
    report("facts.items", "textList");
  }
  if (!Array.isArray(value.sources)) {
    return report("facts.sources", "notList");
  }
  value.sources.forEach((source: unknown, i) => {
    if (!isObject(source) || !isText(source.title) || !isHttpsUrl(source.url)) {
      report(`facts.sources[${i}]`, "badSource");
    }
  });
  if (value.kind !== "fiction" && value.sources.length === 0) {
    report("facts.sources", "noSources");
  }
}

/** Shape only; what the words mean is checked once the shape is right. */
function checkShape(value: Json, report: Report) {
  checkKeys(
    value,
    [
      "format",
      "id",
      "source",
      "target",
      "level",
      "reviewed",
      "title",
      "description",
      "paragraphs",
      "words",
      "facts",
    ],
    "reading",
    report,
  );
  if (value.format !== FORMAT_VERSION) {
    report("format", "format", String(FORMAT_VERSION));
  }
  if (!isSourceCode(value.source as string)) report("source", "unknownLanguage");
  if (!findTargetLanguage(value.target as string)) {
    report("target", "unknownLanguage");
  }
  const prefix = readingId(String(value.source), String(value.target), "");
  const id = isText(value.id) ? value.id : "";
  const slug = id.startsWith(prefix) ? id.slice(prefix.length) : "";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    report("id", "badId", prefix);
  } else if (RESERVED_SLUGS.includes(slug)) {
    report("id", "reservedName", slug);
  }
  if (![1, 2, 3, 4].includes(value.level as number)) {
    report("level", "badLevel");
  }
  if (typeof value.reviewed !== "boolean") {
    report("reviewed", "notBoolean");
  }
  if (!isText(value.description)) report("description", "missing");
  checkSentence(value.title, "title", report);
  if (
    !Array.isArray(value.paragraphs) ||
    value.paragraphs.length === 0 ||
    !value.paragraphs.every((p) => Array.isArray(p) && p.length > 0)
  ) {
    report("paragraphs", "badParagraphs");
  } else {
    value.paragraphs.forEach((paragraph: unknown[], p) =>
      paragraph.forEach((sentence, s) =>
        checkSentence(sentence, `paragraphs[${p}][${s}]`, report),
      ),
    );
  }
  checkWordMap(value.words, "words", report, false);
  checkFacts(value.facts, report);
}

function checkMeanings(
  reading: Reading,
  language: TargetLanguage,
  report: Report,
) {
  const used = new Set<string>();
  const checked = new Set<Word>();

  const checkTokens = (
    tokens: Token[],
    where: string,
    context: Pick<Problem, "quote" | "definitionOf">,
  ) => {
    for (const token of tokens) {
      if (typeof token === "string") continue;
      const { text, word } = token;
      used.add(wordKey(text));
      const unstressed = language.findMissingStress(spelledSound(text, word));
      if (unstressed) report(where, "noStress", unstressed, context);
      if (!word) {
        report(where, "undescribed", text, context);
        continue;
      }
      if (/\d/.test(text) && !word.say) report(where, "noSay", text, context);
      if (checked.has(word)) continue;
      checked.add(word);
      const lemma = word.lemma && language.findMissingStress(word.lemma);
      if (lemma) report(where, "noStressInLemma", lemma, context);
      const definition = resolveDefinition(word, reading, language);
      if (definition) {
        checkTokens(definition, where, {
          quote: definitionText(word),
          definitionOf: text,
        });
      }
    }
  };
  const checkText = (sentence: Sentence, where: string) => {
    const tokens = resolveSentence(sentence, reading, language);
    checkTokens(tokens, where, { quote: sentence.text });
    const forms = new Set(
      tokens.flatMap((t) => (typeof t === "string" ? [] : [wordKey(t.text)])),
    );
    for (const key of Object.keys(sentence.words ?? {})) {
      if (!forms.has(key)) report(where, "notInSentence", key);
    }
  };

  checkText(reading.title, "title");
  reading.paragraphs.forEach((paragraph, p) =>
    paragraph.forEach((sentence, s) =>
      checkText(sentence, `paragraphs[${p}][${s}]`),
    ),
  );
  for (const key of Object.keys(reading.words)) {
    if (!used.has(key)) report("words", "unused", key);
  }
}

/** Checks data of unknown origin before the app uses it as a reading. */
export function validateReading(value: unknown): ValidationResult {
  const problems = new Map<string, Problem>();
  const report: Report = (where, code, value, context) => {
    const problem = { where, code, value, ...context };
    problems.set(JSON.stringify(problem), problem);
  };
  if (!isObject(value)) {
    report("", "notObject");
    return { reading: null, problems: [...problems.values()] };
  }
  checkShape(value, report);
  if (![...problems.values()].every(isWarning)) {
    return { reading: null, problems: [...problems.values()] };
  }
  const reading = value as unknown as Reading;
  checkMeanings(reading, findTargetLanguage(reading.target)!, report);
  return { reading, problems: [...problems.values()] };
}

/**
 * Versions of one reading for different source languages must share the text
 * and the explanations, so that a correction is never made in only one of them.
 */
export function compareVersions(a: Reading, b: Reading): string[] {
  const language = findTargetLanguage(a.target)!;
  const describe = (reading: Reading) =>
    [reading.title, ...reading.paragraphs.flat()].map((sentence) =>
      resolveSentence(sentence, reading, language).map((token) => {
        if (typeof token === "string") return token;
        const { lemma, say, pron } = token.word ?? {};
        const text = definitionText(token.word);
        return JSON.stringify([token.text, lemma, text, say, pron]);
      }),
    );
  const [left, right] = [describe(a), describe(b)];
  const problems: string[] = [];
  if (a.level !== b.level) problems.push("different levels");
  if (left.length !== right.length) problems.push("different sentence count");
  left.forEach((tokens, i) => {
    const other = right[i] ?? [];
    const at = tokens.findIndex((token, t) => token !== other[t]);
    if (at >= 0 || tokens.length !== other.length) {
      problems.push(
        `${i === 0 ? "title" : `sentence ${i}`}: ${tokens[at] ?? "(end)"} ≠ ${other[at] ?? "(end)"}`,
      );
    }
  });
  return problems;
}
