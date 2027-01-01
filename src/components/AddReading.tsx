import { type DragEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  MAX_READING_LENGTH,
  type ParsedReading,
  parseReading,
} from "../content/importReading.ts";
import { type Reading, readingSlug } from "../domain/reading.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { ownReadingPath } from "../routes.ts";
import { findOwnReading, saveOwnReading } from "../storage/ownReadings.ts";
import { ReadingCheck } from "./ReadingCheck.tsx";

type Outcome =
  | { kind: "checked"; result: ParsedReading }
  | { kind: "sameName"; reading: Reading }
  | { kind: "message"; text: string };

/** A letter takes at most 4 bytes, so a bigger file is surely too long. */
const MAX_FILE_BYTES = MAX_READING_LENGTH * 4;

/** Takes a reading as pasted text or as a file, checks it and saves it. */
export function AddReading() {
  const { source, target, t } = useLanguages();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  /** The last correct reading, which corrections can be added to. */
  const [draft, setDraft] = useState<Reading | null>(null);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const outcomeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outcome) outcomeRef.current?.focus();
  }, [outcome]);

  const save = async (reading: Reading, sameName: "replace" | "keepBoth") => {
    setSaving(true);
    const { own, problem } = await saveOwnReading(reading, sameName);
    setSaving(false);
    if (own) await navigate(ownReadingPath(own));
    else setOutcome({ kind: "message", text: t.saveProblems[problem] });
  };

  /** Saves at once, unless there is already a reading with this name. */
  const saveOrAsk = async (reading: Reading) => {
    const { source, target } = reading;
    if (findOwnReading(source, target, readingSlug(reading))) {
      setOutcome({ kind: "sameName", reading });
    } else {
      await save(reading, "keepBoth");
    }
  };

  const show = async (result: ParsedReading) => {
    const { reading, problems, missingInText, missingInDefinitions } = result;
    if (reading) setDraft(reading);
    const isComplete = [problems, missingInText, missingInDefinitions].every(
      (list) => list.length === 0,
    );
    if (reading && isComplete) await saveOrAsk(reading);
    else setOutcome({ kind: "checked", result });
  };

  /** The field always holds the whole reading, also after corrections. */
  const showCorrected = (result: ParsedReading) => {
    setText(JSON.stringify(result.reading));
    return show(result);
  };

  const openFiles = async (files: FileList) => {
    const [file] = files;
    if (!file) return;
    const fail = (message: string) =>
      setOutcome({ kind: "message", text: message });
    if (files.length > 1) return fail(t.oneFile);
    if (file.size > MAX_FILE_BYTES) {
      return fail(t.problems.tooLong(String(MAX_READING_LENGTH)));
    }
    let content: string;
    try {
      content = await file.text();
    } catch {
      return fail(t.fileFailed);
    }
    const result = parseReading(content, draft);
    if (result.reading) return showCorrected(result);
    setText(content);
    await show(result);
  };

  const hasFiles = (event: DragEvent) =>
    event.dataTransfer.types.includes("Files");

  return (
    // Dropping a file is an extra; the field and the button do the same.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      aria-labelledby="add-reading"
      className={dragging ? "drop-zone dragging" : "drop-zone"}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setDragging(false);
        }
      }}
      onDrop={(event) => {
        setDragging(false);
        if (!hasFiles(event)) return;
        event.preventDefault();
        void openFiles(event.dataTransfer.files);
      }}
    >
      <h2 id="add-reading">{t.addTitle}</h2>
      <p>{t.addSteps}</p>
      {target.aiWarning[source] && <p>{target.aiWarning[source]}</p>}
      <textarea
        className="prompt"
        rows={8}
        value={text}
        aria-label={t.addField}
        spellCheck={false}
        onChange={(event) => {
          setText(event.target.value);
          setOutcome(null);
        }}
      />
      <div className="toolbar-row">
        <button
          type="button"
          disabled={saving || !text.trim()}
          onClick={() => void show(parseReading(text, draft))}
        >
          {t.checkAndSave}
        </button>
        <label>
          {t.chooseFile}
          <input
            type="file"
            accept=".json,.txt,application/json,text/plain"
            onChange={(event) => {
              const { files } = event.target;
              if (files) {
                // Cleared afterwards, so the same file can be chosen again.
                void openFiles(files).finally(() => {
                  event.target.value = "";
                });
              }
            }}
          />
        </label>
      </div>
      {outcome && (
        <div ref={outcomeRef} tabIndex={-1} className="notice outcome">
          {outcome.kind === "message" && <p>{outcome.text}</p>}
          {outcome.kind === "sameName" && (
            <>
              <p>{t.sameName(outcome.reading.title.tr)}</p>
              <div className="toolbar-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void save(outcome.reading, "replace")}
                >
                  {t.replace}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void save(outcome.reading, "keepBoth")}
                >
                  {t.keepBoth}
                </button>
              </div>
            </>
          )}
          {outcome.kind === "checked" && (
            <ReadingCheck
              result={outcome.result}
              saving={saving}
              onSave={(reading) => void saveOrAsk(reading)}
              onCorrect={(result) => void showCorrected(result)}
            />
          )}
        </div>
      )}
    </section>
  );
}
