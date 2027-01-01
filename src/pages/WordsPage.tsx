import { useState } from "react";
import { Link } from "react-router";
import { SavedWordItem } from "../components/SavedWordItem.tsx";
import { SettingToggle } from "../components/SettingToggle.tsx";
import { hasReading } from "../content/library.ts";
import { readingSlug } from "../domain/reading.ts";
import { pagePath } from "../routes.ts";
import { useSettings, useStressDisplay } from "../settings/settings.ts";
import { removeWord, restoreWord, type SavedWord } from "../storage/data.ts";
import { useSavedWords } from "../storage/useStorage.ts";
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
  const [removed, setRemoved] = useState<SavedWord | null>(null);
  usePageTitle(t.wordsTitle);

  const isShown = (word: SavedWord) =>
    word.source === source && word.target === target.code;
  const words = Object.values(saved).filter(isShown);
  /** As a key, it hides again what was revealed before a switch was used. */
  const switches = `${settings.wordDefinitions}/${settings.wordTranslations}`;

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
        </div>
      )}
      {groupByReading(words).map(([readingId, group]) => {
        const { readingTitle, readingTitleTr } = group.at(-1)!;
        const slug = readingSlug({
          id: readingId,
          source,
          target: target.code,
        });
        const title = (
          <span lang={target.code}>{target.stripStress(readingTitle)}</span>
        );
        return (
          <section key={readingId} className="word-group">
            <h2>
              {hasReading(source, target.code, slug) ? (
                <Link to={pagePath(source, target.code, slug)}>{title}</Link>
              ) : (
                title
              )}{" "}
              <small>{readingTitleTr}</small>
            </h2>
            <ul key={switches}>
              {group.map((word) => (
                <SavedWordItem
                  key={word.id}
                  word={word}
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
      {/* Always present, so that screen readers announce the change. */}
      <output className="undo">
        {removed && isShown(removed) && !saved[removed.id] && (
          <>
            {t.wordRemoved}{" "}
            <span lang={target.code}>{display(removed.text)}</span>{" "}
            <button
              key={removed.id}
              type="button"
              // The removed word's button had the focus.
              // oxlint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              onClick={() => restoreWord(removed)}
            >
              {t.undo}
            </button>
          </>
        )}
      </output>
    </>
  );
}
