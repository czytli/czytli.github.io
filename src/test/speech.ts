import { vi } from "vitest";

/** Installs a fake Web Speech API and returns the texts sent to it. */
export function stubSpeech(
  voices: { name: string; lang: string }[],
): SpeechSynthesisUtterance[] {
  const spoken: SpeechSynthesisUtterance[] = [];
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      text: string;
      constructor(text: string) {
        this.text = text;
      }
    },
  );
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => voices.map((v) => ({ ...v, voiceURI: v.name })),
    speak: (utterance: SpeechSynthesisUtterance) => spoken.push(utterance),
    cancel: vi.fn<() => void>(),
    addEventListener: vi.fn<() => void>(),
    removeEventListener: vi.fn<() => void>(),
  });
  return spoken;
}
