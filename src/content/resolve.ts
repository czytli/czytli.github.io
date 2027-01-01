import type { Reading, Sentence, Word, WordMap } from "../domain/reading.ts";
import type { TargetLanguage } from "../languages/index.ts";

/** One word of a text together with its meaning in that place. */
export interface WordToken {
  text: string;
  /** Null when the reading does not describe the word. */
  word: Word | null;
  /** The following word as it is read, which can affect pronunciation. */
  next: string | undefined;
}

/** Strings are punctuation and spaces between words. */
export type Token = string | WordToken;

export const wordKey = (form: string): string =>
  form.normalize("NFC").replaceAll("’", "'").toLowerCase();

const own = <T>(map: Record<string, T>, key: string): T | undefined =>
  Object.hasOwn(map, key) ? map[key] : undefined;

/** How a word is read, in letters: its own text unless described otherwise. */
export const spelledSound = (
  text: string,
  word: Pick<Word, "pron" | "say"> | null,
): string => word?.pron ?? word?.say ?? text;

export const definitionText = (word: Word | null): string | undefined =>
  typeof word?.def === "object" ? word.def.text : word?.def;

/** Splits a text into words and finds meanings, the closest scope first. */
export function resolveText(
  text: string,
  scopes: (WordMap | undefined)[],
  language: TargetLanguage,
): Token[] {
  const tokens: Token[] = [];
  const occurrences = new Map<string, number>();
  let position = 0;
  for (const match of text.normalize("NFC").matchAll(language.wordPattern)) {
    const form = match[0];
    if (match.index > position) {
      tokens.push(text.normalize("NFC").slice(position, match.index));
    }
    position = match.index + form.length;

    const key = wordKey(form);
    const occurrence = occurrences.get(key) ?? 0;
    occurrences.set(key, occurrence + 1);
    let word: Word | null = null;
    for (const scope of scopes) {
      const entry = scope && own(scope, key);
      if (entry === undefined) continue;
      word = (Array.isArray(entry) ? entry[occurrence] : entry) ?? null;
      if (word) break;
    }
    tokens.push({ text: form, word, next: undefined });
  }
  const rest = text.normalize("NFC").slice(position);
  if (rest) tokens.push(rest);

  const words = tokens.filter((token) => typeof token !== "string");
  words.forEach((token, i) => {
    const following = words[i + 1];
    token.next = following && spelledSound(following.text, following.word);
  });
  return tokens;
}

export const resolveSentence = (
  sentence: Sentence,
  reading: Reading,
  language: TargetLanguage,
): Token[] =>
  resolveText(sentence.text, [sentence.words, reading.words], language);

export function resolveDefinition(
  word: Word,
  reading: Reading,
  language: TargetLanguage,
): Token[] | null {
  if (!word.def) return null;
  return typeof word.def === "string"
    ? resolveText(word.def, [reading.words], language)
    : resolveText(word.def.text, [word.def.words, reading.words], language);
}

/** Text for the voice: numbers and abbreviations in words, no stress marks. */
export const spokenText = (
  tokens: Token[],
  language: TargetLanguage,
): string =>
  language.stripStress(
    tokens
      .map((token) =>
        typeof token === "string" ? token : (token.word?.say ?? token.text),
      )
      .join(""),
  );
