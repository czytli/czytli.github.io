import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Plugin } from "vite";
import { summarizeReading } from "../src/domain/reading.ts";
import { MESSAGES } from "../src/i18n/index.ts";
import { SOURCE_CODES, TARGET_LANGUAGES } from "../src/languages/index.ts";
import {
  CREATE_SLUG,
  HELP_SLUG,
  listPath,
  pagePath,
  WORDS_SLUG,
} from "../src/routes.ts";
import { CONTENT_DIR, readContent } from "./content-files.ts";

const MODULE_ID = "virtual:readings";
const RESOLVED_ID = `\0${MODULE_ID}`;

const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");

/**
 * Provides the index of readings, and writes an HTML file for every address so
 * that direct links work on a static host.
 */
export function readings(directory = CONTENT_DIR): Plugin {
  let outDir = "";

  const load = () => {
    const { files, problems } = readContent(directory);
    if (problems.length > 0) {
      throw new Error(`Invalid readings:\n${problems.join("\n")}`);
    }
    return files
      .map(({ reading, slug }) => summarizeReading(reading, slug))
      .sort((a, b) => a.level - b.level || a.slug.localeCompare(b.slug));
  };

  return {
    name: "czytli-readings",
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    resolveId: (id) => (id === MODULE_ID ? RESOLVED_ID : undefined),
    load: (id) =>
      id === RESOLVED_ID
        ? `export default ${JSON.stringify(load())}`
        : undefined,
    configureServer(server) {
      server.watcher.on("all", (_event, path) => {
        if (!path.startsWith(directory)) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      });
    },
    // Not closeBundle: that also runs after a failed build and hides its error.
    writeBundle() {
      const template = readFileSync(join(outDir, "index.html"), "utf8");
      const write = (
        path: string,
        lang: string,
        title: string,
        description: string,
      ) => {
        const html = template
          .replace(/<html lang="[^"]*"/, () => `<html lang="${lang}"`)
          .replace(
            /<title>.*?<\/title>/s,
            () => `<title>${escapeHtml(title)} · czytli</title>`,
          )
          .replace(
            /(<meta\s+name="description"\s+content=")[^"]*/,
            (_match, start: string) => start + escapeHtml(description),
          );
        const file = join(outDir, path, "index.html");
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      };

      const summaries = load();
      for (const source of SOURCE_CODES) {
        const t = MESSAGES[source];
        for (const { code } of TARGET_LANGUAGES) {
          const page = (slug: string) => pagePath(source, code, slug);
          write(listPath(source, code), source, t.listTitle, t.tagline);
          write(page(WORDS_SLUG), source, t.wordsTitle, t.tagline);
          write(page(HELP_SLUG), source, t.helpTitle, t.tagline);
          write(page(CREATE_SLUG), source, t.createTitle, t.tagline);
        }
      }
      for (const { source, target, slug, ...summary } of summaries) {
        write(
          pagePath(source, target, slug),
          source,
          `${summary.title.replaceAll("\u0301", "")} (${summary.titleTranslation})`,
          summary.description,
        );
      }
      writeFileSync(join(outDir, "404.html"), template);
    },
  };
}
