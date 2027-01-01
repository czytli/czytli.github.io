import type { TargetLanguage } from "../languages/index.ts";
import { settingsEntry, updateSettings } from "../storage/data.ts";
import { useEntry } from "../storage/useStorage.ts";
import type { Settings } from "./defaults.ts";

export const useSettings = (): {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
} => ({ settings: useEntry(settingsEntry).value, update: updateSettings });

/** Returns a function that hides stress marks if the reader turned them off. */
export function useStressDisplay(
  target: TargetLanguage,
): (text: string) => string {
  const { stressMarks } = useSettings().settings;
  return (text) => (stressMarks ? text : target.stripStress(text));
}
