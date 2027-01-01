# AGENTS.md

Guidance for AI coding agents and contributors working on czytli.

Sections marked **TODO** are for the maintainer to fill in. Agents: treat an
unfilled TODO as unknown, and ask instead of guessing.

## Project

czytli is a free, privacy-first web app for learning languages through the
natural method (comprehensible input). It is frontend-only and is served as a
static site at <https://czytli.github.io>.

Work on one stage at a time and do not build ahead for later stages.

- **Target users:** TODO (languages today: Polish and English speakers)
- **Problem it solves:** TODO
- **Core features, in priority order:** reading texts with explanations of every
  word; reading aloud; later, the user's own readings and optional sync
- **Out of scope:** accounts, payments, ads, tracking, spaced repetition, native
  apps. No backend before stage 3
- **Current status and next milestone:** stage 1 (reading ready-made texts)
  and steps 2a (saving settings, finished readings and words) and 2b (own
  readings) are built. Next is 2c (export, import, links)

## Domain

- **Languages taught (target):** Russian, Italian
- **Interface and translation languages (source):** Polish, English
- **How the natural method is applied here:** a word is explained first in simple
  words of the target language. The translation is a fallback, shown on request
- **Content sources and their licences:** texts are written by AI and marked
  `reviewed: false` until a person checks them. True stories list their sources.
  Code and texts are MIT
- **Glossary of project terms:** a _czytanka_ is a short reading; _source_ is the
  reader's language; _target_ is the language being learned

## Tech stack

| Area            | Choice                                    |
| --------------- | ----------------------------------------- |
| Runtime (dev)   | Node.js 26, pinned in `.nvmrc`            |
| Package manager | npm, with a committed `package-lock.json` |
| UI              | React 19                                  |
| Routing         | React Router 8, as a library              |
| Language        | TypeScript 7, `strict`                    |
| Build           | Vite 8                                    |
| Styling         | Plain CSS                                 |
| Tests           | Vitest, React Testing Library, jsdom      |
| Linting         | Oxlint                                    |
| Formatting      | Prettier, default settings                |
| CI/CD, hosting  | GitHub Actions, GitHub Pages              |

There is no state library or UI framework. Do not add dependencies without need. Oxlint is used because
`typescript-eslint` did not support TypeScript 7 when the project was set up.

## Commands

```sh
npm ci                # install exact locked dependencies
npm run dev           # development server
npm test              # run tests once
npm run lint          # lint; warnings fail
npm run typecheck     # type-check
npm run validate      # check all readings
npm run format        # format all files
npm run build         # type-check and build to dist/
```

Before finishing a change, run `npm run format`, `npm run lint`,
`npm run validate`, `npm test` and `npm run build`. CI runs the same checks.

## Layout

- `content/<source>/<target>/<name>.json`: the readings
- `src/domain/reading.ts`: the reading format
- `src/content/`: loading, word lookup and validation. `library.ts` loads
  built-in readings; `importReading.ts` and `problems.ts` handle readings added by
  users
- `src/languages/<code>/`: everything specific to one target language
- `src/i18n/`: interface texts
- `src/pages/`, `src/components/`: the UI. `src/router.tsx` lists the routes
- `src/speech/`: Web Speech API. `src/settings/`: reading settings
- `src/storage/`: data saved in the browser. `storage.ts` is the only place that
  touches localStorage, `data.ts` defines what is saved,
  `ownReadings.ts` keeps the readings added by users, compressed
- `scripts/`: content check and the Vite plugin that builds the index of readings
  and an HTML file for every address
- `docs/prototype/`: the original prototype, for reference only
- `.github/workflows/ci.yml`: checks and deployment

## Readings

- A reading is one file for one language pair and is self-contained: every word
  of its title, sentences and definitions is described in that file. Do not add
  shared dictionaries.
- `words` holds the usual meaning of a form. A sentence or definition can
  override it with its own `words`.
- Readings added by users are kept in their browser, at
  `/<source>/<target>/own/<name>/`, with a random ID (`own-…`). Use the ID, never
  the name, to refer to a reading in saved data.
- The ID of a built-in reading is `<source>-<target>-<name>`. Names are permanent, because they are
  part of the address.
- Versions of a reading for different source languages must have identical text
  and definitions. `npm run validate` checks this, so change all of them together.
- Readings added by users may have undescribed words; built-in ones may not. The
  AI prompt asks only for words of the text, and a second message for the rest.
- Russian words with more than one vowel need a stress mark (U+0301), except ё.
- Never set `reviewed` to `true` yourself; only a person can do that.

## Conventions

- Put tests next to the code they cover, as `*.test.ts` or `*.test.tsx`.
- Test what the user sees; prefer `getByRole` queries.
- Use named exports and function components.
- Include the file extension in relative imports (`./App.tsx`).
- The site is served from the domain root, so do not set Vite's `base`.
- **Additional conventions:** TODO

## Constraints

- There is no backend. Everything in the build is public, so never add secrets.
- Pushing to `main` deploys to production.
- **Privacy rules (storage, analytics, third-party requests):** no analytics and
  no third-party requests. User data stays in localStorage. Some browser voices send
  the text being read to their provider
- Show data from readings only as text, never as HTML. Links must be `https:`.
- **Accessibility target:** TODO (everything must work from the keyboard)
- **Supported browsers and devices:** TODO (computers and phones, light and dark
  theme)
- **Offline support:** TODO

## Workflow

- **Branching and review:** TODO
- **Commit message style:** TODO
- **Actions that need the maintainer's approval:** TODO
- **Contact:** TODO
