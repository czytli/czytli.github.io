import { type ReactNode, useMemo, useState } from "react";
import { DEFAULT_SETTINGS, SettingsContext } from "./settings.ts";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const value = useMemo(
    () => ({
      settings,
      update: (change: Partial<typeof settings>) =>
        setSettings((current) => ({ ...current, ...change })),
    }),
    [settings],
  );
  return <SettingsContext value={value}>{children}</SettingsContext>;
}
