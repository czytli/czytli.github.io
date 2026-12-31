import { italian } from "./it/index.ts";
import { russian } from "./ru/index.ts";
import type { TargetLanguage } from "./types.ts";

export type { HelpEntry, PronunciationPart, TargetLanguage } from "./types.ts";

/** Languages of the interface and of the translations. */
export const SOURCE_CODES = ["pl", "en"] as const;
export type SourceCode = (typeof SOURCE_CODES)[number];

/** Languages that can be learned. */
export const TARGET_LANGUAGES: readonly TargetLanguage[] = [russian, italian];

export const isSourceCode = (code: string | undefined): code is SourceCode =>
  SOURCE_CODES.some((known) => known === code);

export const findTargetLanguage = (
  code: string | undefined,
): TargetLanguage | undefined =>
  TARGET_LANGUAGES.find((language) => language.code === code);
