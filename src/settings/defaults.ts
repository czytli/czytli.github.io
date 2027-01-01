export interface Settings {
  definitionsFirst: boolean;
  stressMarks: boolean;
  sentenceTranslations: boolean;
  rate: number;
  /** Chosen voice by target language. */
  voices: Record<string, string>;
}

export const DEFAULT_SETTINGS: Settings = {
  definitionsFirst: true,
  stressMarks: true,
  sentenceTranslations: false,
  rate: 0.7,
  voices: {},
};
