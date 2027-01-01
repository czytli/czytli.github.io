import { useLanguages } from "../pages/useLanguages.ts";
import { useSettings } from "../settings/settings.ts";
import type { Speech } from "../speech/useSpeech.ts";
import { SettingToggle } from "./SettingToggle.tsx";
import { SpeechProblem } from "./SpeechProblem.tsx";

interface Props {
  speech: Speech;
  onReadAll: () => void;
}

export function ReaderToolbar({ speech, onReadAll }: Props) {
  const { target, t } = useLanguages();
  const { settings, update } = useSettings();
  const { status, voices, voice, speaking, speak, stop } = speech;

  return (
    <section className="toolbar" aria-label={t.readingSettings}>
      <div className="toolbar-row">
        <SettingToggle setting="definitionsFirst">
          {t.definitionsFirst}
        </SettingToggle>
        <SettingToggle setting="sentenceTranslations">
          {t.sentenceTranslations}
        </SettingToggle>
        {target.hasStressMarks && (
          <SettingToggle setting="stressMarks">{t.stressMarks}</SettingToggle>
        )}
      </div>
      {voice && (
        <div className="toolbar-row">
          <button type="button" onClick={onReadAll}>
            ▶ {t.readAll}
          </button>
          <button type="button" onClick={stop} disabled={!speaking}>
            ■ {t.stop}
          </button>
          <label>
            {t.voice}
            <select
              value={voice.voiceURI}
              onChange={(event) => {
                const voiceURI = event.target.value;
                update({
                  voices: { ...settings.voices, [target.code]: voiceURI },
                });
                speak([target.voiceSample], { voiceURI });
              }}
            >
              {voices.map(({ voiceURI, name, lang }) => (
                <option key={voiceURI} value={voiceURI}>
                  {name} ({lang})
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.rate}
            <select
              value={settings.rate}
              onChange={(event) => {
                const rate = Number(event.target.value);
                update({ rate });
                speak([target.voiceSample], { rate });
              }}
            >
              {Object.entries(t.rates)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([rate, name]) => (
                  <option key={rate} value={rate}>
                    {name}
                  </option>
                ))}
            </select>
          </label>
        </div>
      )}
      <SpeechProblem status={status} />
    </section>
  );
}
