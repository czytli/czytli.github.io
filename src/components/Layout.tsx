import { useEffect } from "react";
import {
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigate,
  useNavigation,
} from "react-router";
import { hasReading } from "../content/library.ts";
import { languageName } from "../i18n/index.ts";
import { SOURCE_CODES, TARGET_LANGUAGES } from "../languages/index.ts";
import { useLanguages } from "../pages/useLanguages.ts";
import {
  CREATE_SLUG,
  HELP_SLUG,
  listPath,
  OWN_SLUG,
  pagePath,
  RESERVED_SLUGS,
  WORDS_SLUG,
} from "../routes.ts";
import { useStorageProblem } from "../storage/useStorage.ts";

export function Layout() {
  const { source, target, t } = useLanguages();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const storageProblem = useStorageProblem();
  const page = pathname.split("/")[3];

  useEffect(() => {
    document.documentElement.lang = source;
  }, [source]);

  const changeLanguages = (nextSource: string, nextTarget: string) => {
    const keepsPage =
      page &&
      page !== OWN_SLUG &&
      (RESERVED_SLUGS.includes(page) ||
        hasReading(nextSource, nextTarget, page));
    void navigate(
      keepsPage
        ? pagePath(nextSource, nextTarget, page)
        : listPath(nextSource, nextTarget),
    );
  };

  return (
    <>
      <a className="skip-link" href="#content">
        {t.skipToContent}
      </a>
      <header className="site-header">
        <NavLink className="brand" to={listPath(source, target.code)} end>
          czytli
        </NavLink>
        <nav aria-label={t.mainNavigation}>
          <NavLink to={listPath(source, target.code)} end>
            {t.listTitle}
          </NavLink>
          <NavLink to={pagePath(source, target.code, WORDS_SLUG)}>
            {t.wordsTitle}
          </NavLink>
          <NavLink to={pagePath(source, target.code, HELP_SLUG)}>
            {t.helpTitle}
          </NavLink>
          <NavLink to={pagePath(source, target.code, CREATE_SLUG)}>
            {t.createTitle}
          </NavLink>
        </nav>
        <div className="language-pickers">
          <label>
            {t.sourceLanguage}
            <select
              value={source}
              onChange={(event) =>
                changeLanguages(event.target.value, target.code)
              }
            >
              {SOURCE_CODES.map((code) => (
                <option key={code} value={code} lang={code}>
                  {languageName(code, code)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.targetLanguage}
            <select
              value={target.code}
              onChange={(event) => changeLanguages(source, event.target.value)}
            >
              {TARGET_LANGUAGES.map(({ code }) => (
                <option key={code} value={code}>
                  {languageName(code, source)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        aria-busy={navigation.state === "loading"}
      >
        <div role="alert">
          {storageProblem && (
            <p className="notice">{t.storageProblems[storageProblem]}</p>
          )}
        </div>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  );
}
