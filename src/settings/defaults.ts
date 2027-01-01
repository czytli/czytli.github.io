export interface Settings {
  definitionsFirst: boolean;
  stressMarks: boolean;
  sentenceTranslations: boolean;
  /** What "My words" shows without asking. */
  wordDefinitions: boolean;
  wordTranslations: boolean;
  rate: number;
  /** Chosen voice by target language. */
  voices: Record<string, string>;
}

/** Settings that are either on or off. */
export type SwitchSetting = {
  [K in keyof Settings]: Settings[K] extends boolean ? K : never;
}[keyof Settings];

export const DEFAULT_SETTINGS: Settings = {
  definitionsFirst: true,
  stressMarks: true,
  sentenceTranslations: false,
  wordDefinitions: true,
  wordTranslations: false,
  rate: 0.7,
  voices: {},
};
