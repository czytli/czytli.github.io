import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  resolveSentence,
  spokenText,
  type Token,
  type WordToken,
} from "../content/resolve.ts";
import type { Reading, Sentence } from "../domain/reading.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { useSettings, useStressDisplay } from "../settings/settings.ts";
import { useSpeech } from "../speech/useSpeech.ts";
import { setRead } from "../storage/data.ts";
import { useIsWordSaved, useReadMarks } from "../storage/useStorage.ts";
import { FactsBox } from "./FactsBox.tsx";
import { ReaderToolbar } from "./ReaderToolbar.tsx";
import { ReadingBadges } from "./ReadingBadges.tsx";
import { WordBubble } from "./WordBubble.tsx";

/** The title is sentence 0, the text starts with sentence 1. */
interface ReaderSentence {
  index: number;
  sentence: Sentence;
  tokens: Token[];
}

interface ActiveWord {
  key: string;
  sentence: ReaderSentence;
  token: WordToken;
  anchor: HTMLElement;
  pinned: boolean;
}

export function Reader({ reading }: { reading: Reading }) {
  const { target, t } = useLanguages();
  const { settings } = useSettings();
  const speech = useSpeech(target);
  const display = useStressDisplay(target);
  const isWordSaved = useIsWordSaved(reading);
  const isRead = reading.id in useReadMarks();
  const bubbleId = useId();
  const textRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<ActiveWord | null>(null);
  /** The one word that the Tab key stops at; arrows move it. */
  const [tabStop, setTabStop] = useState("0:0");
  const [translated, setTranslated] = useState<ReadonlySet<number>>(new Set());

  const { title, paragraphs } = useMemo(() => {
    let index = 0;
    const prepare = (sentence: Sentence): ReaderSentence => ({
      index: index++,
      sentence,
      tokens: resolveSentence(sentence, reading, target),
    });
    return {
      title: prepare(reading.title),
      paragraphs: reading.paragraphs.map((sentences) => sentences.map(prepare)),
    };
  }, [reading, target]);

  const pinned = active?.pinned ?? false;
  const close = () => {
    const bubble = document.getElementById(bubbleId);
    if (bubble?.contains(document.activeElement)) {
      active?.anchor.focus({ preventScroll: true });
    }
    setActive(null);
  };

  useEffect(() => {
    if (!pinned) return;
    const closeOutside = (event: Event) => {
      if (
        event.target instanceof Element &&
        !event.target.closest(".bubble, .word")
      ) {
        setActive(null);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [pinned]);

  const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") return close();
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || !(event.target instanceof HTMLElement)) return;
    const words = [
      ...(textRef.current?.querySelectorAll<HTMLElement>(".word") ?? []),
    ];
    const position = words.indexOf(event.target);
    const next = position < 0 ? undefined : words[position + step];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  const renderTokens = (sentence: ReaderSentence) =>
    sentence.tokens.map((token, i) => {
      if (typeof token === "string") return token;
      const key = `${sentence.index}:${i}`;
      const isActive = active?.key === key;
      const show = (anchor: HTMLElement, pin: boolean) =>
        setActive({ key, sentence, token, anchor, pinned: pin });
      const togglePin = (anchor: HTMLElement) => {
        setTabStop(key);
        if (isActive && active.pinned) close();
        else show(anchor, true);
      };
      return (
        <span
          key={key}
          className={`word${isWordSaved(token) ? " saved" : ""}${isActive ? " active" : ""}`}
          // Unlike a button, a span wraps and can be selected like normal text.
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
          role="button"
          tabIndex={tabStop === key ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={isActive && active.pinned}
          aria-describedby={isActive && !active.pinned ? bubbleId : undefined}
          onClick={(event) => togglePin(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            togglePin(event.currentTarget);
          }}
          onFocus={(event) => {
            setTabStop(key);
            if (!pinned && event.currentTarget.matches(":focus-visible")) {
              show(event.currentTarget, false);
            }
          }}
          onBlur={() => {
            if (isActive && !active.pinned) setActive(null);
          }}
          onPointerEnter={(event: PointerEvent<HTMLElement>) => {
            if (!pinned && event.pointerType === "mouse") {
              show(event.currentTarget, false);
            }
          }}
          onPointerLeave={(event: PointerEvent<HTMLElement>) => {
            if (!pinned && event.pointerType === "mouse") setActive(null);
          }}
        >
          {display(token.text)}
        </span>
      );
    });

  const toggleTranslation = (index: number) => {
    setTranslated((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });
    close();
  };

  const spoken = (sentence: ReaderSentence) =>
    spokenText(sentence.tokens, target);

  return (
    <>
      <ReaderToolbar
        speech={speech}
        onReadAll={() =>
          speech.speak([title, ...paragraphs.flat()].map(spoken))
        }
      />
      {/* The words inside are the interactive elements; this only moves focus. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <article ref={textRef} onKeyDown={moveFocus}>
        <h1 className="reading-title" lang={target.code}>
          {renderTokens(title)}
        </h1>
        <p className="reading-subtitle">
          {reading.title.tr} · {t.levels[reading.level]}
          <br />
          {reading.description}
        </p>
        <ReadingBadges reviewed={reading.reviewed} t={t} />
        <p className="hint">
          {settings.definitionsFirst ? t.hintDefinition : t.hintTranslation}{" "}
          <span className="keyboard-hint">{t.hintKeyboard}</span>
        </p>
        <div className="reading-text" lang={target.code}>
          {paragraphs.map((sentences) => (
            <p key={sentences[0]?.index}>
              {sentences.map((sentence) => (
                <span key={sentence.index}>
                  {renderTokens(sentence)}{" "}
                  {(settings.sentenceTranslations ||
                    translated.has(sentence.index)) && (
                    <span
                      className="sentence-translation"
                      lang={reading.source}
                    >
                      {sentence.sentence.tr}
                    </span>
                  )}
                </span>
              ))}
            </p>
          ))}
        </div>
      </article>
      <FactsBox facts={reading.facts} t={t} />
      <p className="read-mark">
        {isRead && <strong>✓ {t.read}</strong>}
        <button type="button" onClick={() => setRead(reading.id, !isRead)}>
          {isRead ? t.markUnread : t.markRead}
        </button>
      </p>
      {active && (
        <WordBubble
          key={active.key}
          id={bubbleId}
          anchor={active.anchor}
          token={active.token}
          sentence={active.sentence.sentence}
          reading={reading}
          speech={speech}
          pinned={active.pinned}
          onClose={close}
          onSaySentence={() => speech.speak([spoken(active.sentence)])}
          sentenceTranslation={
            active.sentence === title || settings.sentenceTranslations
              ? undefined
              : {
                  shown: translated.has(active.sentence.index),
                  toggle: () => toggleTranslation(active.sentence.index),
                }
          }
        />
      )}
    </>
  );
}
