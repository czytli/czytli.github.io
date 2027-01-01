import type { Messages } from "../i18n/index.ts";

/** Who wrote the text and whether a person has checked it are separate facts. */
export function ReadingBadges({
  reviewed,
  t,
}: {
  reviewed: boolean;
  t: Messages;
}) {
  return (
    <p className="badges">
      <span className="badge">{t.aiGenerated}</span>
      {reviewed && <span className="badge">✓ {t.verified}</span>}
    </p>
  );
}
