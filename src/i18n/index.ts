import type { SourceCode } from "../languages/index.ts";
import { en } from "./en.ts";
import { pl } from "./pl.ts";

export type Messages = typeof pl;

export const MESSAGES: Record<SourceCode, Messages> = { pl, en };

/** Name of a language in the language of the interface. */
export const languageName = (code: string, locale: string): string =>
  new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
