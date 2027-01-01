import { Link } from "react-router";
import { languageName } from "../i18n/index.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { HELP_SLUG, pagePath } from "../routes.ts";
import { useSettings } from "../settings/settings.ts";
import type { Speech } from "../speech/useSpeech.ts";
import { SettingToggle } from "./SettingToggle.tsx";

interface Props {
  speech: Speech;
  onReadAll: () => void;
}

export function ReaderToolbar({ speech, onReadAll }: Props) {
  const { source, target, t } = useLanguages();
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
      <output className={isProblem(status) ? "notice" : undefined}>
        {status === "unsupported" && t.speechUnsupported}
        {status === "no-voice" && (
          <>
            {t.noVoice(languageName(target.code, source))}{" "}
            <Link to={pagePath(source, target.code, HELP_SLUG)}>
              {t.noVoiceHelp}
            </Link>
          </>
        )}
      </output>
    </section>
  );
}

const isProblem = (status: Speech["status"]) =>
  status === "unsupported" || status === "no-voice";
