import { useState } from "react";
import { spelledSound } from "../content/resolve.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { useSettings, useStressDisplay } from "../settings/settings.ts";
import type { SavedWord } from "../storage/data.ts";
import { Pronunciation } from "./Pronunciation.tsx";

interface Props {
  word: SavedWord;
  /** Missing when there is no voice. */
  onSay: (() => void) | undefined;
  onRemove: () => void;
}

/** One entry of "My words", where hidden parts can be revealed. */
export function SavedWordItem({ word, onSay, onRemove }: Props) {
  const { source, target, t } = useLanguages();
  const { settings } = useSettings();
  const display = useStressDisplay(target);
  const [definitionRevealed, setDefinitionRevealed] = useState(false);
  const [translationRevealed, setTranslationRevealed] = useState(false);

  const pronunciation = target.pronounce(
    spelledSound(word.text, word),
    word.next,
    source,
  );
  const name = target.stripStress(word.text);

  const revealButton = (
    label: string,
    revealed: boolean,
    setRevealed: (revealed: boolean) => void,
  ) => (
    <button
      type="button"
      aria-pressed={revealed}
      aria-label={`${label}: ${name}`}
      onClick={() => setRevealed(!revealed)}
    >
      {label}
    </button>
  );

  return (
    <li>
      <div className="saved-word">
        <p>
          <strong lang={target.code}>{display(word.text)}</strong>{" "}
          {pronunciation && <Pronunciation parts={pronunciation} />}{" "}
          {onSay && (
            <button
              type="button"
              className="say-word"
              aria-label={`${t.sayPrefix}: ${name}`}
              onClick={onSay}
            >
              ▶
            </button>
          )}
        </p>
        <p className="saved-sentence" lang={target.code}>
          „{display(word.sentence)}”
        </p>
        {word.def && (settings.wordDefinitions || definitionRevealed) && (
          <p lang={target.code}>{display(word.def)}</p>
        )}
        {(settings.wordTranslations || translationRevealed) && (
          <>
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
          </>
        )}
      </div>
      <div className="saved-actions">
        {word.def &&
          !settings.wordDefinitions &&
          revealButton(
            t.wordDefinition,
            definitionRevealed,
            setDefinitionRevealed,
          )}
        {!settings.wordTranslations &&
          revealButton(
            t.wordTranslation,
            translationRevealed,
            setTranslationRevealed,
          )}
        <button
          type="button"
          aria-label={`${t.remove}: ${name}`}
          onClick={onRemove}
        >
          {t.remove}
        </button>
      </div>
    </li>
  );
}
