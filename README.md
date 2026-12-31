# czytli

A free, privacy-first web app for learning languages through the natural method (comprehensible input)

Live at <https://czytli.github.io>.

## Development

Requires Node.js 26 (see `.nvmrc`).

```sh
npm ci
npm run dev
```

| Command                | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Start the development server                  |
| `npm run build`        | Type-check and build for production (`dist/`) |
| `npm run preview`      | Serve the production build locally            |
| `npm test`             | Run the tests once                            |
| `npm run test:watch`   | Run the tests in watch mode                   |
| `npm run typecheck`    | Type-check only                               |
| `npm run validate`     | Check all readings in `content/`              |
| `npm run lint`         | Lint with Oxlint                              |
| `npm run format`       | Format with Prettier                          |
| `npm run format:check` | Check formatting without changing files       |

## Readings

Each reading is one self-contained file for one pair of languages:
`content/<source>/<target>/<name>.json`, for example `content/pl/ru/klucz.json`
for Polish speakers learning Russian. It appears at `/pl/ru/klucz/`.

The format is described in [`src/domain/reading.ts`](src/domain/reading.ts) and,
for users, on the "Create your own" page. Run `npm run validate` after a change.
Versions of one reading for different source languages must have the same text
and definitions; only the translations differ.

## Deployment

Every push to `main` is checked, built and deployed to GitHub Pages by
[`.github/workflows/ci.yml`](.github/workflows/ci.yml). In the repository
settings, **Pages → Source** must be set to **GitHub Actions**.
