import { useLanguages, usePageTitle } from "./useLanguages.ts";

export function HelpPage() {
  const { source, target, t } = useLanguages();
  usePageTitle(t.helpTitle);

  return (
    <>
      <h1>{t.helpTitle}</h1>
      {target.hasStressMarks && <p className="lead">{t.helpIntro}</p>}
      <dl className="terms">
        {target.help[source]?.map(({ term, description }) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <h2>{t.voiceHelpTitle}</h2>
      {t.voiceHelp.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h2>{t.dataHelpTitle}</h2>
      {t.dataHelp.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </>
  );
}
