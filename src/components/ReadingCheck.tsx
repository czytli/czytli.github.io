import { useState } from "react";
import { type ParsedReading, parseReading } from "../content/importReading.ts";
import {
  describeProblem,
  isAboutStress,
  type Problem,
} from "../content/problems.ts";
import type { Reading } from "../domain/reading.ts";
import { findTargetLanguage } from "../languages/index.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { CopyButton } from "./CopyButton.tsx";

interface Props {
  result: ParsedReading;
  saving: boolean;
  onSave: (reading: Reading) => void;
  /** Called with the reading checked again, with the corrections. */
  onCorrect: (result: ParsedReading) => void;
}

/** What is wrong with a reading, and ready messages for the AI to fix it. */
export function ReadingCheck({ result, saving, onSave, onCorrect }: Props) {
  const { t } = useLanguages();
  const { reading, problems } = result;
  const describe = (list: Problem[]) =>
    list.map((problem) => describeProblem(problem, t));
  // Missing stress marks are corrected together with missing words.
  const stressLines = describe(reading ? problems.filter(isAboutStress) : []);
  const lines = describe(
    reading ? problems.filter((p) => !isAboutStress(p)) : problems,
  );
  const hasGaps = problems.length > 0 || result.missingInText.length > 0;
  return (
    <>
      <h3>
        {!reading ? t.errorsTitle : hasGaps ? t.warningsTitle : t.readyTitle}
      </h3>
      {reading ? (
        <button type="button" disabled={saving} onClick={() => onSave(reading)}>
          {hasGaps ? t.saveAnyway : t.save}
        </button>
      ) : (
        <p>{t.errorsText}</p>
      )}
      {reading && (
        <Corrections
          // Starts again with an empty field after something is corrected.
          key={JSON.stringify(reading)}
          reading={reading}
          result={result}
          stressLines={stressLines}
          onCorrect={onCorrect}
        />
      )}
      {lines.length > 0 && (
        <>
          {reading && <p>{t.warningsText}</p>}
          <ul>
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <div className="toolbar-row">
            <CopyButton text={t.fixRequest(lines)}>
              {t.copyFixRequest}
            </CopyButton>
          </div>
        </>
      )}
    </>
  );
}

function Corrections({
  reading,
  result: { missingInText, missingInDefinitions, missingStress },
  stressLines,
  onCorrect,
}: {
  reading: Reading;
  result: ParsedReading;
  stressLines: string[];
  onCorrect: Props["onCorrect"];
}) {
  const { source, t } = useLanguages();
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const missing = [missingInText, missingInDefinitions, missingStress];
  if (missing.every((list) => list.length === 0)) return null;

  const request = t.correctionsRequest({
    title: reading.title.text,
    inText: missingInText,
    inDefinitions: missingInDefinitions,
    stress: missingStress,
    rules: findTargetLanguage(reading.target)?.promptRules[source] ?? [],
  });
  const add = () => {
    const corrected = parseReading(answer, reading);
    if (!corrected.reading) {
      setMessage(
        corrected.problems.map((p) => describeProblem(p, t)).join("; "),
      );
    } else if (JSON.stringify(corrected.reading) === JSON.stringify(reading)) {
      setMessage(t.nothingChanged);
    } else {
      onCorrect(corrected);
    }
  };

  return (
    <>
      {missingInText.length > 0 && <p>{t.missingInText(missingInText)}</p>}
      {missingInDefinitions.length > 0 && (
        <p>{t.missingInDefinitions(missingInDefinitions.length)}</p>
      )}
      {stressLines.length > 0 && (
        <ul>
          {stressLines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <p>{t.missingSteps}</p>
      <div className="toolbar-row">
        <CopyButton text={request}>{t.copyCorrections}</CopyButton>
      </div>
      <textarea
        className="prompt"
        rows={4}
        value={answer}
        aria-label={t.correctionsField}
        placeholder={t.correctionsField}
        spellCheck={false}
        onChange={(event) => {
          setAnswer(event.target.value);
          setMessage("");
        }}
      />
      <div className="toolbar-row">
        <button type="button" disabled={!answer.trim()} onClick={add}>
          {t.addCorrections}
        </button>
        <output>{message}</output>
      </div>
    </>
  );
}
