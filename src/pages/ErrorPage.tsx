import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { MESSAGES } from "../i18n/index.ts";
import { isSourceCode } from "../languages/index.ts";
import { preferredSource, usePageTitle } from "./useLanguages.ts";

/** Also used outside the layout, so it finds the language on its own. */
export function ErrorPage() {
  const error = useRouteError();
  const fromAddress = location.pathname.split("/")[1];
  const source = isSourceCode(fromAddress) ? fromAddress : preferredSource();
  const t = MESSAGES[source];
  const isMissing = isRouteErrorResponse(error) && error.status === 404;
  usePageTitle(isMissing ? t.notFoundTitle : t.errorTitle);

  return (
    <div className="message-page" lang={source}>
      <h1>{isMissing ? t.notFoundTitle : t.errorTitle}</h1>
      <p>{isMissing ? t.notFoundText : t.errorText}</p>
      <p>
        {isMissing ? (
          <Link to="/">{t.backToList}</Link>
        ) : (
          <button type="button" onClick={() => location.reload()}>
            {t.reload}
          </button>
        )}
      </p>
    </div>
  );
}
