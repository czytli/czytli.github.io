import { useCallback, useEffect, useMemo, useState } from "react";
import type { TargetLanguage } from "../languages/index.ts";
import { useSettings } from "../settings/settings.ts";

export type SpeechStatus = "unsupported" | "loading" | "no-voice" | "ready";

export interface Speech {
  status: SpeechStatus;
  voices: SpeechSynthesisVoice[];
  voice: SpeechSynthesisVoice | undefined;
  speaking: boolean;
  /** Reads the texts one after another, replacing what is being read. */
  speak: (
    texts: string[],
    options?: { voiceURI?: string; rate?: number },
  ) => void;
  stop: () => void;
}

/** Browsers may deliver voices late, so wait before reporting there is none. */
const VOICE_TIMEOUT_MS = 1500;

const getSynthesis = (): SpeechSynthesis | undefined =>
  "speechSynthesis" in window ? window.speechSynthesis : undefined;

export function useSpeech(language: TargetLanguage): Speech {
  const { settings } = useSettings();
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>(
    () => getSynthesis()?.getVoices() ?? [],
  );
  const [waited, setWaited] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const synthesis = getSynthesis();
    if (!synthesis) return;
    const refresh = () => setAllVoices(synthesis.getVoices());
    synthesis.addEventListener?.("voiceschanged", refresh);
    const timer = setTimeout(() => {
      refresh();
      setWaited(true);
    }, VOICE_TIMEOUT_MS);
    return () => {
      synthesis.removeEventListener?.("voiceschanged", refresh);
      clearTimeout(timer);
      synthesis.cancel();
    };
  }, []);

  const voices = useMemo(
    () =>
      allVoices
        .filter((voice) =>
          new RegExp(`^${language.code}([-_]|$)`, "i").test(voice.lang),
        )
        .sort((a, b) => language.rankVoice(b) - language.rankVoice(a)),
    [allVoices, language],
  );
  const chosen = settings.voices[language.code];
  const voice = voices.find(({ voiceURI }) => voiceURI === chosen) ?? voices[0];

  const speak = useCallback<Speech["speak"]>(
    (texts, options = {}) => {
      const synthesis = getSynthesis();
      const selected =
        voices.find(({ voiceURI }) => voiceURI === options.voiceURI) ?? voice;
      if (!synthesis || !selected || texts.length === 0) return;
      synthesis.cancel();
      const utterances = texts.map((text) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = selected;
        utterance.lang = selected.lang;
        utterance.rate = options.rate ?? settings.rate;
        return utterance;
      });
      const last = utterances.at(-1)!;
      // The event of a replaced reading must not end the new one.
      const finish = () => {
        if (!synthesis.speaking && !synthesis.pending) setSpeaking(false);
      };
      last.onend = finish;
      last.onerror = finish;
      setSpeaking(true);
      for (const utterance of utterances) synthesis.speak(utterance);
    },
    [settings.rate, voice, voices],
  );

  const stop = useCallback(() => {
    getSynthesis()?.cancel();
    setSpeaking(false);
  }, []);

  let status: SpeechStatus = "ready";
  if (!getSynthesis()) status = "unsupported";
  else if (!voice) status = waited ? "no-voice" : "loading";

  return { status, voices, voice, speaking, speak, stop };
}
