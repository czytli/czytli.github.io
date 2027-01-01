// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { build } from "vite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { exampleReading } from "../src/content/example.ts";
import { readContent } from "./content-files.ts";
import { readings } from "./vite-readings.ts";

let root: string;
let content: string;

const write = (path: string, text: string) => {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};
const example = JSON.stringify(exampleReading("pl", "ru"));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "czytli-"));
  content = join(root, "content");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("readContent", () => {
  it("accepts a correct file", () => {
    write("content/pl/ru/kot.json", example);
    const { files, problems } = readContent(content);
    expect(problems).toEqual([]);
    expect(files.map(({ slug }) => slug)).toEqual(["kot"]);
  });

  it("reports broken JSON with the file name", () => {
    write("content/pl/ru/kot.json", example.slice(0, -1));
    const { files, problems } = readContent(content);
    expect(files).toEqual([]);
    expect(problems).toEqual([
      expect.stringMatching(/^pl\/ru\/kot\.json: SyntaxError/),
    ]);
  });

  it("requires the id to match the location of the file", () => {
    write("content/pl/ru/pies.json", example);
    expect(readContent(content).problems).toEqual([
      'pl/ru/pies.json: id must be "pl-ru-pies"',
    ]);
  });
});

describe("build", () => {
  const run = () =>
    build({
      root,
      configFile: false,
      logLevel: "silent",
      plugins: [readings(content)],
    });

  beforeEach(() => {
    write(
      "index.html",
      '<html lang="en"><title>x</title><script type="module" src="/main.js"></script></html>',
    );
    write("main.js", 'import list from "virtual:readings"; console.log(list);');
  });

  it("writes a page for every address", async () => {
    write("content/pl/ru/kot.json", example);
    await run();
    const pages = ["", "kot/", "words/", "help/", "create/"];
    const isMissing = (page: string) =>
      !existsSync(join(root, `dist/pl/ru/${page}index.html`));
    expect(pages.filter(isMissing)).toEqual([]);
  });

  it("fails with the real problem when a reading is invalid", async () => {
    write("content/pl/ru/pies.json", example);
    await expect(run()).rejects.toThrow('id must be "pl-ru-pies"');
  });
});
