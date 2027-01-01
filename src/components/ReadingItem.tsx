import type { ReactNode } from "react";
import { Link } from "react-router";
import type { ReadingSummary } from "../domain/reading.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import { useReadMarks } from "../storage/useStorage.ts";
import { ReadingBadges } from "./ReadingBadges.tsx";

interface Props {
  id: string;
  path: string;
  summary: ReadingSummary;
  /** Level of the heading. */
  heading: "h2" | "h3";
  actions?: ReactNode;
}

export function ReadingItem({
  id,
  path,
  summary,
  heading: Heading,
  actions,
}: Props) {
  const { target, t } = useLanguages();
  const readMarks = useReadMarks();
  return (
    <li>
      <Heading>
        <Link to={path}>
          <span lang={target.code}>{target.stripStress(summary.title)}</span>
        </Link>
      </Heading>
      <p>
        {summary.titleTranslation} · {t.levels[summary.level]}
        {readMarks[id] && <strong> · ✓ {t.read}</strong>}
      </p>
      <p>{summary.description}</p>
      <ReadingBadges reviewed={summary.reviewed} t={t} />
      {actions}
    </li>
  );
}
