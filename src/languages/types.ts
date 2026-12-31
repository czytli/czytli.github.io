export interface PronunciationPart {
  text: string;
  stressed: boolean;
}

export interface HelpEntry {
  term: string;
  description: string;
}

/** Everything specific to one language that is being learned. */
export interface TargetLanguage {
  code: string;
  /** Matches one word. Everything between matches is punctuation. */
  wordPattern: RegExp;
  /** Whether texts carry stress marks (U+0301) that readers may hide. */
  hasStressMarks: boolean;
  /** Text shown and spoken without learning aids. */
  stripStress(text: string): string;
  /** Written pronunciation, or null when the language does without it. */
  pronounce(
    text: string,
    next: string | undefined,
    source: string,
  ): PronunciationPart[] | null;
  /** Problem with the spelling of one word, e.g. a missing stress mark. */
  checkWord(word: string): string | null;
  /** Higher is better; used to order the voices. */
  rankVoice(voice: { name: string; lang: string; voiceURI: string }): number;
  /** Spoken after choosing a voice or speed. */
  voiceSample: string;
  /** How to read the written pronunciation, by source language. */
  help: Record<string, HelpEntry[]>;
  /** Extra rules for the AI prompt, by source language. */
  promptRules: Record<string, string[]>;
}
