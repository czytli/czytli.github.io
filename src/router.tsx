import { redirect, type RouteObject } from "react-router";
import { Layout } from "./components/Layout.tsx";
import { MESSAGES } from "./i18n/index.ts";
import {
  findTargetLanguage,
  isSourceCode,
  TARGET_LANGUAGES,
} from "./languages/index.ts";
import { CreatePage } from "./pages/CreatePage.tsx";
import { ErrorPage } from "./pages/ErrorPage.tsx";
import { HelpPage } from "./pages/HelpPage.tsx";
import { ListPage } from "./pages/ListPage.tsx";
import { ownReadingLoader, readingLoader } from "./pages/readingLoader.ts";
import { ReadingPage } from "./pages/ReadingPage.tsx";
import { preferredSource } from "./pages/useLanguages.ts";
import { WordsPage } from "./pages/WordsPage.tsx";
import {
  CREATE_SLUG,
  HELP_SLUG,
  listPath,
  OWN_SLUG,
  WORDS_SLUG,
} from "./routes.ts";

const notFound = () => new Response(null, { status: 404 });

export const routes: RouteObject[] = [
  {
    ErrorBoundary: ErrorPage,
    HydrateFallback: () => <p>{MESSAGES[preferredSource()].loading}</p>,
    children: [
      {
        index: true,
        loader: () =>
          redirect(listPath(preferredSource(), TARGET_LANGUAGES[0]!.code)),
      },
      {
        path: "/:source/:target",
        Component: Layout,
        loader: ({ params }) => {
          if (
            !isSourceCode(params.source) ||
            !findTargetLanguage(params.target)
          ) {
            throw notFound();
          }
          return null;
        },
        children: [
          {
            ErrorBoundary: ErrorPage,
            children: [
              { index: true, Component: ListPage },
              { path: WORDS_SLUG, Component: WordsPage },
              { path: HELP_SLUG, Component: HelpPage },
              { path: CREATE_SLUG, Component: CreatePage },
              {
                path: `${OWN_SLUG}/:slug`,
                Component: ReadingPage,
                loader: ownReadingLoader,
              },
              {
                path: ":slug",
                Component: ReadingPage,
                loader: readingLoader,
              },
            ],
          },
        ],
      },
      {
        path: "*",
        loader: () => {
          throw notFound();
        },
      },
    ],
  },
];
