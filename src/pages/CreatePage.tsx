import { useState } from "react";
import { exampleReading } from "../content/example.ts";
import { languageName } from "../i18n/index.ts";
import { useLanguages, usePageTitle } from "./useLanguages.ts";

const LEVELS = ["1", "2", "3", "4"];

export function CreatePage() {
  const { source, target, t } = useLanguages();
  const [level, setLevel] = useState("1");
  const [topic, setTopic] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  usePageTitle(t.createTitle);

  const example = JSON.stringify(exampleReading(source, target.code), null, 2);
  const prompt = t.prompt({
    target: languageName(target.code, source),
    level,
    topic: topic.trim() || t.topicDefault,
    rules: target.promptRules[source] ?? [],
    example,
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyMessage(t.copied);
    } catch {
      setCopyMessage(t.copyFailed);
    }
  };

  return (
    <>
      <h1>{t.createTitle}</h1>
      <p className="notice">
        <strong>{t.createNotice}</strong>
      </p>
      <p>{t.createIntro}</p>

      <h2>{t.promptTitle}</h2>
      <p>{t.promptSteps}</p>
      <div className="toolbar-row">
        <label>
          {t.level}
          <select
            value={level}
            onChange={(event) => {
              setLevel(event.target.value);
              setCopyMessage("");
            }}
          >
            {LEVELS.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="topic">
          {t.topic}
          <input
            type="text"
            value={topic}
            placeholder={t.topicPlaceholder}
            onChange={(event) => {
              setTopic(event.target.value);
              setCopyMessage("");
            }}
          />
        </label>
        <button type="button" onClick={() => void copy()}>
          {t.copy}
        </button>
        <output>{copyMessage}</output>
      </div>
      <textarea
        className="prompt"
        readOnly
        rows={16}
        value={prompt}
        aria-label={t.promptTitle}
      />

      <h2>{t.formatTitle}</h2>
      <dl className="terms">
        {t.formatFields.map(([field, description]) => (
          <div key={field}>
            <dt>
              <code>{field}</code>
            </dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <h2>{t.exampleTitle}</h2>
      <pre>
        <code>{example}</code>
      </pre>
    </>
  );
}
