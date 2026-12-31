import { Link, useLoaderData } from "react-router";
import { Reader } from "../components/Reader.tsx";
import { listPath } from "../routes.ts";
import type { readingLoader } from "./readingLoader.ts";
import { useLanguages, usePageTitle } from "./useLanguages.ts";

export function ReadingPage() {
  const { source, target, t } = useLanguages();
  const reading = useLoaderData<typeof readingLoader>();
  usePageTitle(
    `${target.stripStress(reading.title.text)} (${reading.title.tr})`,
  );

  return (
    <>
      <p className="back-link">
        <Link to={listPath(source, target.code)}>← {t.backToList}</Link>
      </p>
      <Reader key={reading.id} reading={reading} />
    </>
  );
}
