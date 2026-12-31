import { createContext, use } from "react";

/** Kept only until the page is reloaded. */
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

export interface SettingsContextValue {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
}

export const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  update: () => {},
});

export const useSettings = (): SettingsContextValue => use(SettingsContext);
