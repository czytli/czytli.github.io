import { useState } from "react";
import { Link } from "react-router";
import { SavedWordItem } from "../components/SavedWordItem.tsx";
import { SettingToggle } from "../components/SettingToggle.tsx";
import { SpeechProblem } from "../components/SpeechProblem.tsx";
import { UndoNotice } from "../components/UndoNotice.tsx";
import { hasReading } from "../content/library.ts";
import { readingSlug } from "../domain/reading.ts";
import { ownReadingPath, pagePath } from "../routes.ts";
import { useSettings, useStressDisplay } from "../settings/settings.ts";
import { useSpeech } from "../speech/useSpeech.ts";
import { removeWord, restoreWord, type SavedWord } from "../storage/data.ts";
import { useOwnReadings, useSavedWords } from "../storage/useStorage.ts";
import { useLanguages, usePageTitle } from "./useLanguages.ts";

/** Words in the order of saving; the reading used last comes first. */
function groupByReading(words: SavedWord[]): [string, SavedWord[]][] {
  const groups = new Map<string, SavedWord[]>();
  const newestFirst = words.toSorted((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  for (const word of newestFirst) {
    const group = groups.get(word.readingId);
    if (group) group.unshift(word);
    else groups.set(word.readingId, [word]);
  }
  return [...groups];
}

export function WordsPage() {
  const { source, target, t } = useLanguages();
  const { settings } = useSettings();
  const display = useStressDisplay(target);
  const saved = useSavedWords();
  const own = useOwnReadings();
  const speech = useSpeech(target);
  const [removed, setRemoved] = useState<SavedWord | null>(null);
  usePageTitle(t.wordsTitle);

  const isShown = (word: SavedWord) =>
    word.source === source && word.target === target.code;
  const groups = groupByReading(Object.values(saved).filter(isShown));
  const words = groups.flatMap(([, group]) => group);
  const spoken = ({ say, text }: SavedWord) => target.stripStress(say ?? text);
  /** As a key, it hides again what was revealed before a switch was used. */
  const switches = `${settings.wordDefinitions}/${settings.wordTranslations}`;

  /** Undefined when the reading no longer exists. */
  const pathOf = (id: string) => {
    if (own[id]) return ownReadingPath(own[id]);
    const slug = readingSlug({ id, source, target: target.code });
    return hasReading(source, target.code, slug)
      ? pagePath(source, target.code, slug)
      : undefined;
  };

  return (
    <>
      <h1>{t.wordsTitle}</h1>
      <p className="lead">{words.length > 0 ? t.wordsIntro : t.wordsEmpty}</p>
      {words.length > 0 && (
        <div className="toolbar-row">
          <SettingToggle setting="wordDefinitions">
            {t.wordDefinitions}
          </SettingToggle>
          <SettingToggle setting="wordTranslations">
            {t.wordTranslations}
          </SettingToggle>
          {speech.voice && (
            <>
              <button
                type="button"
                onClick={() => speech.speak(words.map(spoken))}
              >
                ▶ {t.readWords}
              </button>
              <button
                type="button"
                onClick={speech.stop}
                disabled={!speech.speaking}
              >
                ■ {t.stop}
              </button>
            </>
          )}
        </div>
      )}
      {words.length > 0 && <SpeechProblem status={speech.status} />}
      {groups.map(([readingId, group]) => {
        const { readingTitle, readingTitleTr } = group.at(-1)!;
        const path = pathOf(readingId);
        const title = (
          <span lang={target.code}>{target.stripStress(readingTitle)}</span>
        );
        return (
          <section key={readingId} className="word-group">
            <h2>
              {path ? <Link to={path}>{title}</Link> : title}{" "}
              <small>{readingTitleTr}</small>
            </h2>
            <ul key={switches}>
              {group.map((word) => (
                <SavedWordItem
                  key={word.id}
                  word={word}
                  onSay={speech.voice && (() => speech.speak([spoken(word)]))}
                  onRemove={() => {
                    removeWord(word.id);
                    setRemoved(word);
                  }}
                />
              ))}
            </ul>
          </section>
        );
      })}
      <UndoNotice
        removed={
          removed && isShown(removed) && !saved[removed.id]
            ? {
                id: removed.id,
                message: (
                  <>
                    {t.removed}{" "}
                    <span lang={target.code}>{display(removed.text)}</span>
                  </>
                ),
                undo: () => restoreWord(removed),
              }
            : null
        }
      />
    </>
  );
}
