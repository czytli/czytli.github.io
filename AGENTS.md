# AGENTS.md

Guidance for AI coding agents and contributors working on czytli.

Sections marked **TODO** are for the maintainer to fill in. Agents: treat an
unfilled TODO as unknown, and ask instead of guessing.

## Project

czytli is a free, privacy-first web app for learning languages through the
natural method (comprehensible input). It is frontend-only and is served as a
static site at <https://czytli.github.io>.

- **Target users:** TODO
- **Problem it solves:** TODO
- **Core features, in priority order:** TODO
- **Out of scope:** TODO
- **Current status and next milestone:** TODO

## Domain

- **Languages taught:** TODO
- **Interface languages:** TODO (currently English)
- **How the natural method is applied here:** TODO
- **Content sources and their licences:** TODO
- **Glossary of project terms:** TODO

## Tech stack

| Area            | Choice                                    |
| --------------- | ----------------------------------------- |
| Runtime (dev)   | Node.js 26, pinned in `.nvmrc`            |
| Package manager | npm, with a committed `package-lock.json` |
| UI              | React 19                                  |
| Language        | TypeScript 7, `strict`                    |
| Build           | Vite 8                                    |
| Styling         | Plain CSS                                 |
| Tests           | Vitest, React Testing Library, jsdom      |
| Linting         | Oxlint                                    |
| Formatting      | Prettier, default settings                |
| CI/CD, hosting  | GitHub Actions, GitHub Pages              |

There is no router, state library or UI framework yet. Oxlint is used because
`typescript-eslint` did not support TypeScript 7 when the project was set up.

## Commands

```sh
npm ci                # install exact locked dependencies
npm run dev           # development server
npm test              # run tests once
npm run lint          # lint; warnings fail
npm run typecheck     # type-check
npm run format        # format all files
npm run build         # type-check and build to dist/
```

Before finishing a change, run `npm run format`, `npm run lint`, `npm test`
and `npm run build`. CI runs the same checks.

## Layout

- `src/main.tsx`: entry point
- `src/App.tsx`: root component
- `src/test/setup.ts`: test setup, loaded before every test file
- `public/`: static files copied to the site root
- `.github/workflows/ci.yml`: checks and deployment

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
- **Privacy rules (storage, analytics, third-party requests):** TODO
- **Accessibility target:** TODO
- **Supported browsers and devices:** TODO
- **Offline support:** TODO

## Workflow

- **Branching and review:** TODO
- **Commit message style:** TODO
- **Actions that need the maintainer's approval:** TODO
- **Contact:** TODO
