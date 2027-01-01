import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { MESSAGES } from "../i18n/index.ts";
import { findTargetLanguage, isSourceCode } from "../languages/index.ts";
import { listPath, OWN_SLUG } from "../routes.ts";
import { preferredSource, usePageTitle } from "./useLanguages.ts";

/** Also used outside the layout, so it finds the language on its own. */
export function ErrorPage() {
  const error = useRouteError();
  const [, fromAddress, target = "", page] = location.pathname.split("/");
  const source = isSourceCode(fromAddress) ? fromAddress : preferredSource();
  const t = MESSAGES[source];
  const isMissing = isRouteErrorResponse(error) && error.status === 404;
  const isOwn =
    isMissing && page === OWN_SLUG && findTargetLanguage(target) !== undefined;
  const title = isOwn
    ? t.ownMissingTitle
    : isMissing
      ? t.notFoundTitle
      : t.errorTitle;
  const text = isOwn
    ? t.ownMissingText
    : isMissing
      ? t.notFoundText
      : t.errorText;
  usePageTitle(title);

  return (
    <div className="message-page" lang={source}>
      <h1>{title}</h1>
      <p>{text}</p>
      <p>
        {isMissing ? (
          <Link to={isOwn ? listPath(source, target) : "/"}>
            {t.backToList}
          </Link>
        ) : (
          <button type="button" onClick={() => location.reload()}>
            {t.reload}
          </button>
        )}
      </p>
    </div>
  );
}
