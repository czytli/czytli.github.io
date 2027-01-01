import type { ReactNode } from "react";
import { useLanguages } from "../pages/useLanguages.ts";

interface Props {
  /** Null when there is nothing to undo. */
  removed: { id: string; message: ReactNode; undo: () => void } | null;
}

/** Always on the page, so that screen readers announce the change. */
export function UndoNotice({ removed }: Props) {
  const { t } = useLanguages();
  return (
    <output className="undo">
      {removed && (
        <>
          {removed.message}{" "}
          <button
            key={removed.id}
            type="button"
            // The button that removed the thing had the focus.
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            onClick={removed.undo}
          >
            {t.undo}
          </button>
        </>
      )}
    </output>
  );
}
