import type { Messages } from "../i18n/index.ts";

/** The reading works without these, only less well. */
const WARNINGS = [
  "unknownField",
  "keyCase",
  "noSources",
  "reservedName",
  "noStress",
  "noStressInLemma",
  "undescribed",
  "noSay",
  "notInSentence",
  "unused",
] as const;

type ErrorCode =
  | "noJson"
  | "badJson"
  | "tooLong"
  | "onlyWords"
  | "notObject"
  | "noTranslation"
  | "noText"
  | "emptyField"
  | "missing"
  | "notList"
  | "textList"
  | "notBoolean"
  | "format"
  | "unknownLanguage"
  | "badId"
  | "badLevel"
  | "badParagraphs"
  | "factsKind"
  | "badSource";

export type ProblemCode = (typeof WARNINGS)[number] | ErrorCode;

export interface Problem {
  code: ProblemCode;
  /** Path in the JSON; empty for the whole text. */
  where: string;
  /** What the problem is about, e.g. the word. */
  value?: string | undefined;
  /** The sentence or definition with the problem. */
  quote?: string | undefined;
  /** The word whose definition is quoted. */
  definitionOf?: string | undefined;
}

export const isWarning = ({ code }: Problem): boolean =>
  (WARNINGS as readonly string[]).includes(code);

export const isAboutStress = ({ code }: Problem): boolean =>
  code === "noStress" || code === "noStressInLemma";

/** One line that says where the problem is and what is wrong. */
export function describeProblem(problem: Problem, t: Messages): string {
  const { code, where, value = "", quote, definitionOf } = problem;
  const sentence = /^paragraphs\[(\d+)\]\[(\d+)\]$/.exec(where);
  const place = sentence
    ? t.problemSentence(Number(sentence[1]) + 1, Number(sentence[2]) + 1)
    : where === "title"
      ? t.problemTitle
      : where;
  const parts = [
    place,
    definitionOf && t.problemDefinition(definitionOf),
    quote && `„${quote}”`,
  ].filter(Boolean);
  const message = t.problems[code](value);
  return parts.length > 0 ? `${parts.join(", ")}: ${message}` : message;
}
