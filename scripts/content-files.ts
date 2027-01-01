import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describeProblem } from "../src/content/problems.ts";
import { compareVersions, validateReading } from "../src/content/validate.ts";
import { type Reading, readingSlug } from "../src/domain/reading.ts";
import { MESSAGES } from "../src/i18n/index.ts";

export const CONTENT_DIR = join(import.meta.dirname, "..", "content");

export interface ContentFile {
  path: string;
  slug: string;
  reading: Reading;
}

/** Reads and checks content/<source>/<target>/<slug>.json. */
export function readContent(directory = CONTENT_DIR): {
  files: ContentFile[];
  problems: string[];
} {
  const files: ContentFile[] = [];
  const problems: string[] = [];
  const paths = readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".json"))
    .sort();
  for (const path of paths) {
    const absolute = join(directory, path);
    const name = relative(directory, absolute).replaceAll("\\", "/");
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(absolute, "utf8"));
    } catch (error) {
      problems.push(`${name}: ${String(error)}`);
      continue;
    }
    const result = validateReading(data);
    const { reading } = result;
    if (!reading || result.problems.length > 0) {
      problems.push(
        ...result.problems.map(
          (problem) => `${name}: ${describeProblem(problem, MESSAGES.en)}`,
        ),
      );
      continue;
    }
    const expected = name.replace(/\.json$/, "").replaceAll("/", "-");
    if (reading.id !== expected) {
      problems.push(`${name}: id must be "${expected}"`);
    }
    files.push({ path: name, slug: readingSlug(reading), reading });
  }

  const versions = Map.groupBy(
    files,
    ({ reading, slug }) => `${reading.target}/${slug}`,
  );
  for (const [first, ...others] of versions.values()) {
    for (const other of others) {
      problems.push(
        ...compareVersions(first!.reading, other.reading).map(
          (problem) => `${first!.path} and ${other.path} differ: ${problem}`,
        ),
      );
    }
  }
  return { files, problems };
}
