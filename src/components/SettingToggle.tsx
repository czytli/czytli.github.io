import type { ReactNode } from "react";
import type { SwitchSetting } from "../settings/defaults.ts";
import { useSettings } from "../settings/settings.ts";

/** A button that turns one setting on or off. */
export function SettingToggle({
  setting,
  children,
}: {
  setting: SwitchSetting;
  children: ReactNode;
}) {
  const { settings, update } = useSettings();
  return (
    <button
      type="button"
      aria-pressed={settings[setting]}
      onClick={() => update({ [setting]: !settings[setting] })}
    >
      {children}
    </button>
  );
}
