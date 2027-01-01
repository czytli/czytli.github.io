import { Link } from "react-router";
import { ReadingBadges } from "../components/ReadingBadges.tsx";
import { listReadings } from "../content/library.ts";
import { readingId } from "../domain/reading.ts";
import { languageName } from "../i18n/index.ts";
import { pagePath } from "../routes.ts";
import { useReadMarks } from "../storage/useStorage.ts";
import { useLanguages, usePageTitle } from "./useLanguages.ts";

export function ListPage() {
  const { source, target, t } = useLanguages();
  const readMarks = useReadMarks();
  const readings = listReadings(source, target.code);
  usePageTitle(`${t.listTitle}: ${languageName(target.code, source)}`);

  return (
    <>
      <h1>{t.listTitle}</h1>
      <p className="lead">{t.tagline}</p>
      {readings.length === 0 && <p>{t.emptyList}</p>}
      <ul className="reading-list">
        {readings.map((reading) => (
          <li key={reading.slug}>
            <h2>
              <Link to={pagePath(source, target.code, reading.slug)}>
                <span lang={target.code}>
                  {target.stripStress(reading.title)}
                </span>
              </Link>
            </h2>
            <p>
              {reading.titleTranslation} · {t.levels[reading.level]}
              {readMarks[readingId(source, target.code, reading.slug)] && (
                <strong> · ✓ {t.read}</strong>
              )}
            </p>
            <p>{reading.description}</p>
            <ReadingBadges reviewed={reading.reviewed} t={t} />
          </li>
        ))}
      </ul>
    </>
  );
}
