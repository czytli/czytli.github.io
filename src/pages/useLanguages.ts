import { useEffect } from "react";
import { useParams } from "react-router";
import { MESSAGES, type Messages } from "../i18n/index.ts";
import {
  findTargetLanguage,
  isSourceCode,
  type SourceCode,
  type TargetLanguage,
} from "../languages/index.ts";

/** Interface language for visitors who have not chosen one. */
export const preferredSource = (): SourceCode => {
  for (const language of navigator.languages) {
    const code = language.split("-")[0]?.toLowerCase();
    if (isSourceCode(code)) return code;
  }
  return "en";
};

/** Languages from the address. Use only below the layout, which checks them. */
export function useLanguages(): {
  source: SourceCode;
  target: TargetLanguage;
  t: Messages;
} {
  const params = useParams();
  const target = findTargetLanguage(params.target);
  if (!isSourceCode(params.source) || !target) {
    throw new Error("Unknown languages in the address");
  }
  return { source: params.source, target, t: MESSAGES[params.source] };
}

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · czytli`;
  }, [title]);
}
