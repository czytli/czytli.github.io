import { settingsEntry, updateSettings } from "../storage/data.ts";
import { useEntry } from "../storage/useStorage.ts";
import type { Settings } from "./defaults.ts";

export const useSettings = (): {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
} => ({ settings: useEntry(settingsEntry).value, update: updateSettings });
