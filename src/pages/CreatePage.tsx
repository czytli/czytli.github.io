import { useState } from "react";
import { AddReading } from "../components/AddReading.tsx";
import { CopyButton } from "../components/CopyButton.tsx";
import { exampleReading } from "../content/example.ts";
import { withoutDefinitionWords } from "../content/importReading.ts";
import { languageName } from "../i18n/index.ts";
import { useLanguages, usePageTitle } from "./useLanguages.ts";

const LEVELS = ["1", "2", "3", "4"];

export function CreatePage() {
  const { source, target, t } = useLanguages();
  const [level, setLevel] = useState("1");
  const [topic, setTopic] = useState("");
  usePageTitle(t.createTitle);

  const example = exampleReading(source, target.code);
  const prompt = t.prompt({
    target: languageName(target.code, source),
    targetCode: target.code,
    level,
    topic: topic.trim() || t.topicDefault,
    rules: target.promptRules[source] ?? [],
    example: JSON.stringify(withoutDefinitionWords(example), null, 2),
  });

  return (
    <>
      <h1>{t.createTitle}</h1>
      <p>{t.createIntro}</p>

      <h2>{t.promptTitle}</h2>
      <p>{t.promptSteps}</p>
      <div className="toolbar-row">
        <label>
          {t.level}
          <select
            value={level}
            onChange={(event) => setLevel(event.target.value)}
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
            onChange={(event) => setTopic(event.target.value)}
          />
        </label>
        <CopyButton text={prompt}>{t.copy}</CopyButton>
      </div>
      <textarea
        className="prompt"
        readOnly
        rows={16}
        value={prompt}
        aria-label={t.promptTitle}
      />

      <AddReading />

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
        <code>{JSON.stringify(example, null, 2)}</code>
      </pre>
    </>
  );
}
