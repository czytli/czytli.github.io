import { useState } from "react";
import { Link } from "react-router";
import { Pronunciation } from "../components/Pronunciation.tsx";
import { hasReading } from "../content/library.ts";
import { pagePath } from "../routes.ts";
import { useSettings } from "../settings/settings.ts";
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
  const saved = useSavedWords();
  const [hidden, setHidden] = useState(false);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [removed, setRemoved] = useState<SavedWord | null>(null);
  usePageTitle(t.wordsTitle);

  const words = Object.values(saved).filter(
    (word) => word.source === source && word.target === target.code,
  );
  const display = (text: string) =>
    settings.stressMarks ? text : target.stripStress(text);

  const renderWord = (word: SavedWord) => {
    const pronunciation = target.pronounce(
      word.pron ?? word.say ?? word.text,
      word.next,
      source,
    );
    const name = target.stripStress(word.text);
    return (
      <li key={word.id}>
        <div className="saved-word">
          <p>
            <strong lang={target.code}>{display(word.text)}</strong>{" "}
            {pronunciation && <Pronunciation parts={pronunciation} />}
          </p>
          <p className="saved-sentence" lang={target.code}>
            {display(word.sentence)}
          </p>
          {hidden && !revealed.has(word.id) ? (
            <button
              type="button"
              aria-label={`${t.showMeaning}: ${name}`}
              onClick={() => setRevealed(new Set(revealed).add(word.id))}
            >
              {t.showMeaning}
            </button>
          ) : (
            <div className="saved-meaning">
              {word.def && <p lang={target.code}>{display(word.def)}</p>}
              <p>
                <strong>{word.tr}</strong>
                {word.lemma && (
                  <>
                    {" "}
                    · {t.baseForm}{" "}
                    <span lang={target.code}>{display(word.lemma)}</span>
                  </>
                )}
              </p>
              {word.sentenceTr && (
                <p className="saved-sentence">{word.sentenceTr}</p>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label={`${t.removeWord}: ${name}`}
          onClick={() => {
            removeWord(word.id);
            setRemoved(word);
          }}
        >
          {t.removeWord}
        </button>
      </li>
    );
  };

  return (
    <>
      <h1>{t.wordsTitle}</h1>
      <p className="lead">{words.length > 0 ? t.wordsIntro : t.wordsEmpty}</p>
      {words.length > 0 && (
        <button
          type="button"
          aria-pressed={hidden}
          onClick={() => {
            setHidden(!hidden);
            setRevealed(new Set());
          }}
        >
          {t.hideMeanings}
        </button>
      )}
      {groupByReading(words).map(([readingId, group]) => {
        const { readingTitle, readingTitleTr } = group.at(-1)!;
        const slug = readingId.slice(`${source}-${target.code}-`.length);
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
            <ul>{group.map(renderWord)}</ul>
          </section>
        );
      })}
      {/* Always present, so that screen readers announce the change. */}
      <output className="undo">
        {removed && !saved[removed.id] && (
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
