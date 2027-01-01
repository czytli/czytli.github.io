import { useState } from "react";
import { ReadingItem } from "../components/ReadingItem.tsx";
import { UndoNotice } from "../components/UndoNotice.tsx";
import { listReadings } from "../content/library.ts";
import { readingId } from "../domain/reading.ts";
import { languageName } from "../i18n/index.ts";
import { ownReadingPath, pagePath } from "../routes.ts";
import type { OwnReading } from "../storage/data.ts";
import { removeOwnReading } from "../storage/ownReadings.ts";
import { useOwnReadings } from "../storage/useStorage.ts";
import { useLanguages, usePageTitle } from "./useLanguages.ts";

export function ListPage() {
  const { source, target, t } = useLanguages();
  const allOwn = useOwnReadings();
  const [removed, setRemoved] = useState<{
    own: OwnReading;
    restore: () => void;
  } | null>(null);
  usePageTitle(`${t.listTitle}: ${languageName(target.code, source)}`);

  const isShown = (own: OwnReading) =>
    own.source === source && own.target === target.code;
  const own = Object.values(allOwn)
    .filter(isShown)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const builtIn = listReadings(source, target.code);
  const name = ({ title }: OwnReading) => target.stripStress(title);

  return (
    <>
      <h1>{t.listTitle}</h1>
      <p className="lead">{t.tagline}</p>
      {own.length > 0 && (
        <section>
          <h2>{t.ownReadings}</h2>
          <ul className="reading-list">
            {own.map((reading) => (
              <ReadingItem
                key={reading.id}
                id={reading.id}
                path={ownReadingPath(reading)}
                summary={reading}
                heading="h3"
                actions={
                  <button
                    type="button"
                    className="remove-reading"
                    aria-label={`${t.remove}: ${name(reading)}`}
                    onClick={() =>
                      setRemoved({
                        own: reading,
                        restore: removeOwnReading(reading),
                      })
                    }
                  >
                    {t.remove}
                  </button>
                }
              />
            ))}
          </ul>
          <h2>{t.builtInReadings}</h2>
        </section>
      )}
      {builtIn.length === 0 && <p>{t.emptyList}</p>}
      <ul className="reading-list">
        {builtIn.map((reading) => (
          <ReadingItem
            key={reading.slug}
            id={readingId(source, target.code, reading.slug)}
            path={pagePath(source, target.code, reading.slug)}
            summary={reading}
            heading={own.length > 0 ? "h3" : "h2"}
          />
        ))}
      </ul>
      <UndoNotice
        removed={
          removed && isShown(removed.own) && !allOwn[removed.own.id]
            ? {
                id: removed.own.id,
                message: (
                  <>
                    {t.removed}{" "}
                    <span lang={target.code}>{name(removed.own)}</span>
                  </>
                ),
                undo: removed.restore,
              }
            : null
        }
      />
    </>
  );
}
