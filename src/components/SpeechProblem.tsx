import { Link } from "react-router";
import { languageName } from "../i18n/index.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { HELP_SLUG, pagePath } from "../routes.ts";
import type { Speech } from "../speech/useSpeech.ts";

/** Explains why nothing can be read aloud; empty when it can. */
export function SpeechProblem({ status }: { status: Speech["status"] }) {
  const { source, target, t } = useLanguages();
  const isProblem = status === "unsupported" || status === "no-voice";
  return (
    <output className={isProblem ? "notice" : undefined}>
      {status === "unsupported" && t.speechUnsupported}
      {status === "no-voice" && (
        <>
          {t.noVoice(languageName(target.code, source))}{" "}
          <Link to={pagePath(source, target.code, HELP_SLUG)}>
            {t.noVoiceHelp}
          </Link>
        </>
      )}
    </output>
  );
}
