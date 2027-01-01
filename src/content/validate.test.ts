import { describe, expect, it } from "vitest";
import type { Reading } from "../domain/reading.ts";
import { SOURCE_CODES, TARGET_LANGUAGES } from "../languages/index.ts";
import { MESSAGES } from "../i18n/index.ts";
import { exampleReading } from "./example.ts";
import { describeProblem } from "./problems.ts";
import { compareVersions, validateReading } from "./validate.ts";

/** Problems found after changing a correct reading. */
function problemsAfter(change: (reading: Reading) => void): string {
  const reading = structuredClone(exampleReading("pl", "ru"));
  change(reading);
  const result = validateReading(reading);
  return result.problems
    .map((problem) => describeProblem(problem, MESSAGES.en))
    .join("\n");
}

describe("validateReading", () => {
  it.each(
    SOURCE_CODES.flatMap((source) =>
      TARGET_LANGUAGES.map(({ code }) => [source, code] as const),
    ),
  )("accepts the example for %s-%s", (source, target) => {
    const reading = exampleReading(source, target);
    expect(validateReading(reading)).toEqual({ reading, problems: [] });
  });

  it.each([null, [], "text", 1, {}])("rejects %j", (value) => {
    expect(validateReading(value).reading).toBeNull();
  });

  it("requires every word to be described", () => {
    expect(problemsAfter((r) => delete r.words["спит"])).toContain(
      '"спит" is not described',
    );
  });

  it("requires words of definitions to be described", () => {
    expect(problemsAfter((r) => delete r.words["он"])).toContain(
      'title, definition of “Кот”, „Он говори́т «мя́у».”: "Он" is not described',
    );
  });

  it("requires stress marks in Russian", () => {
    expect(
      problemsAfter((r) => {
        r.paragraphs[0]![0]!.text = "Кот спит дома.";
        r.words["дома"] = { tr: "w domu" };
      }),
    ).toContain('no stress mark in "дома"');
  });

  it("requires sources for a true story", () => {
    expect(problemsAfter((r) => (r.facts.kind = "true"))).toContain(
      "at least one source",
    );
  });

  it.each(["http://example.com", "javascript:alert(1)", "example"])(
    "rejects the source address %s",
    (url) => {
      expect(
        problemsAfter((r) => r.facts.sources.push({ title: "x", url })),
      ).toContain("https");
    },
  );

  it("requires numbers to be written in words", () => {
    expect(
      problemsAfter((r) => {
        r.title.text = "Кот 5";
        r.words["5"] = { tr: "5" };
      }),
    ).toContain("needs say");
  });

  it.each(["help", "create", "words"])(
    "does not allow the name %s, used by another page",
    (slug) => {
      expect(problemsAfter((r) => (r.id = `pl-ru-${slug}`))).toContain(
        "reserved",
      );
    },
  );

  it("points out unused words", () => {
    expect(problemsAfter((r) => (r.words["нет"] = { tr: "nie" }))).toContain(
      '"нет" is not used',
    );
  });
});

describe("compareVersions", () => {
  it("accepts versions that differ only in translation", () => {
    expect(
      compareVersions(exampleReading("pl", "ru"), exampleReading("en", "ru")),
    ).toEqual([]);
  });

  it("finds a definition changed in one version", () => {
    const changed = exampleReading("en", "ru");
    changed.words["кот"]!.def = "Он спит.";
    expect(
      compareVersions(exampleReading("pl", "ru"), changed).length,
    ).toBeGreaterThan(0);
  });
});
