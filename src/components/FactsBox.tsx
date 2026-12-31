import type { Facts } from "../domain/reading.ts";
import type { Messages } from "../i18n/index.ts";

export function FactsBox({ facts, t }: { facts: Facts; t: Messages }) {
  return (
    <details className="facts">
      <summary>{t.factsTitle}</summary>
      <p>
        <strong>{facts.label}</strong>
      </p>
      <ul>
        {facts.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {facts.sources.length > 0 && (
        <>
          <p>{t.sources}</p>
          <ul>
            {facts.sources.map(({ title, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
