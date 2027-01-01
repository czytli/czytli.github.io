import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  definitionText,
  resolveDefinition,
  spelledSound,
  spokenText,
  type Token,
  type WordToken,
} from "../content/resolve.ts";
import type { Reading, Sentence } from "../domain/reading.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { useSettings, useStressDisplay } from "../settings/settings.ts";
import type { Speech } from "../speech/useSpeech.ts";
import { removeWord, savedWordId, saveWord } from "../storage/data.ts";
import { useIsWordSaved } from "../storage/useStorage.ts";
import { Icon } from "./Icon.tsx";
import { IconButton } from "./IconButton.tsx";
import { Pronunciation } from "./Pronunciation.tsx";

const GAP = 8;

interface Props {
  id: string;
  anchor: HTMLElement;
  token: WordToken;
  /** Where the word stands in the text. */
  sentence: Sentence;
  reading: Reading;
  speech: Speech;
  /** A pinned bubble has buttons; otherwise it is only a preview. */
  pinned: boolean;
  onClose: () => void;
  onSaySentence: () => void;
  /** Missing where the translation is always visible. */
  sentenceTranslation?: { shown: boolean; toggle: () => void } | undefined;
}

export function WordBubble({
  id,
  anchor,
  token,
  sentence,
  reading,
  speech,
  pinned,
  onClose,
  onSaySentence,
  sentenceTranslation,
}: Props) {
  const { source, target, t } = useLanguages();
  const { settings } = useSettings();
  const display = useStressDisplay(target);
  /** The word from the text, then words opened from definitions. */
  const [trail, setTrail] = useState([{ token, revealed: false }]);
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const current = trail.at(-1)!;
  const { word } = current.token;
  const isSaved = useIsWordSaved(reading)(current.token);
  const definition =
    word && settings.definitionsFirst
      ? resolveDefinition(word, reading, target)
      : null;
  const showsTranslation = !definition || current.revealed;
  const pronunciation = target.pronounce(
    spelledSound(current.token.text, word),
    current.token.next,
    source,
  );

  // Placed in the page, not the window, so that it scrolls with the text.
  useLayoutEffect(() => {
    const place = () => {
      const bubble = ref.current?.getBoundingClientRect();
      const word = anchor.getClientRects()[0] ?? anchor.getBoundingClientRect();
      if (!bubble) return;
      const width = document.documentElement.clientWidth;
      const left = word.left + word.width / 2 - bubble.width / 2;
      const above = word.top - bubble.height - GAP;
      setPosition({
        left:
          window.scrollX +
          Math.max(GAP, Math.min(width - bubble.width - GAP, left)),
        top: window.scrollY + (above > GAP ? above : word.bottom + GAP),
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [anchor, trail, pinned, settings, isSaved]);

  useEffect(() => {
    if (pinned) ref.current?.focus({ preventScroll: true });
  }, [pinned, trail]);

  const save = () => {
    const definition = definitionText(trail.at(-2)?.token.word ?? null);
    saveWord(
      reading,
      current.token,
      definition ? { text: definition } : sentence,
    );
  };

  /** A word opened from a definition does not stand in the sentence. */
  const hasSentenceActions =
    pinned && trail.length === 1 && (speech.voice || sentenceTranslation);

  const say = (label: string, tokens: Token[]) =>
    pinned &&
    speech.voice && (
      <IconButton
        icon="play"
        filled
        label={`${t.sayPrefix}: ${label}`}
        onClick={() => speech.speak([spokenText(tokens, target)])}
      />
    );

  return createPortal(
    // The role is chosen below, which the rule cannot see.
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={ref}
      id={id}
      className={pinned ? "bubble pinned" : "bubble"}
      style={position}
      role={pinned ? "dialog" : "tooltip"}
      aria-label={pinned ? target.stripStress(current.token.text) : undefined}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div className="bubble-header">
        {trail.length > 1 && (
          <IconButton
            icon="back"
            label={t.back}
            onClick={() => setTrail(trail.slice(0, -1))}
          />
        )}
        <p className="bubble-title">
          <strong lang={target.code}>{display(current.token.text)}</strong>{" "}
          {pronunciation && <Pronunciation parts={pronunciation} />}{" "}
          {say(t.sayWord, [current.token])}
        </p>
        {pinned && word && (
          <IconButton
            icon="star"
            filled={isSaved}
            label={isSaved ? t.unsaveWord : t.saveWord}
            onClick={() =>
              isSaved
                ? removeWord(savedWordId(reading, current.token.text, word.tr))
                : save()
            }
          />
        )}
        {pinned && (
          <IconButton icon="close" label={t.close} onClick={onClose} />
        )}
      </div>

      {definition && (
        <p className="bubble-definition">
          <span lang={target.code}>
            {definition.map((part, i) =>
              typeof part === "string" ? (
                part
              ) : pinned && part.word ? (
                <button
                  key={i}
                  type="button"
                  className="definition-word"
                  onClick={() =>
                    setTrail([...trail, { token: part, revealed: false }])
                  }
                >
                  {display(part.text)}
                </button>
              ) : (
                display(part.text)
              ),
            )}
          </span>{" "}
          {say(t.sayDefinition, definition)}
        </p>
      )}

      {showsTranslation ? (
        <p className="bubble-translation">
          <strong>{word?.tr ?? t.noDescription}</strong>
          {word?.lemma && (
            <span className="bubble-lemma">
              {" "}
              · {t.baseForm}{" "}
              <span lang={target.code}>{display(word.lemma)}</span>
            </span>
          )}
        </p>
      ) : (
        pinned && (
          <button
            type="button"
            className="reveal"
            onClick={() =>
              setTrail([...trail.slice(0, -1), { ...current, revealed: true }])
            }
          >
            <strong>{source.toUpperCase()}</strong> {t.showTranslation}
          </button>
        )
      )}

      {hasSentenceActions && (
        <div className="bubble-sentence">
          {speech.voice && (
            <button type="button" onClick={onSaySentence}>
              <Icon name="play" filled /> {t.readSentence}
            </button>
          )}
          {sentenceTranslation && (
            <button type="button" onClick={sentenceTranslation.toggle}>
              {sentenceTranslation.shown
                ? t.hideSentenceTranslation
                : t.translateSentence}
            </button>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}
