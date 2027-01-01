import { describe, expect, it } from "vitest";
import type { Reading } from "../domain/reading.ts";
import { exampleReading } from "./example.ts";
import {
  MAX_READING_LENGTH,
  parseReading,
  withoutDefinitionWords,
} from "./importReading.ts";

const example = exampleReading("pl", "ru");
const parseAfter = (change: (reading: Reading) => void) => {
  const reading = structuredClone(example);
  change(reading);
  return parseReading(JSON.stringify(reading));
};
const codes = (text: string) =>
  parseReading(text).problems.map(({ code }) => code);

describe("parseReading", () => {
  it("finds the JSON in an answer of an AI chat", () => {
    const answer = `Oto czytanka:\n\`\`\`json\n${JSON.stringify(example)}\n\`\`\`\nMiłej nauki!`;
    expect(parseReading(answer)).toEqual({
      reading: example,
      problems: [],
      missingInText: [],
      missingInDefinitions: [],
      missingStress: [],
    });
  });

  it.each([
    ["nic tu nie ma", "noJson"],
    ['{"format": 1,', "noJson"],
    ['{"format": 1,}', "badJson"],
    ["x".repeat(MAX_READING_LENGTH + 1), "tooLong"],
  ])("explains why there is no reading in %.20s", (text, code) => {
    expect(codes(text)).toEqual([code]);
    expect(parseReading(text).reading).toBeNull();
  });

  it("never believes that the text is verified", () => {
    expect(parseAfter((r) => (r.reviewed = true)).reading?.reviewed).toBe(
      false,
    );
  });

  it("removes unused words without a warning", () => {
    const { reading, problems } = parseAfter(
      (r) => (r.words["нет"] = { tr: "nie" }),
    );
    expect(problems).toEqual([]);
    expect(reading?.words).not.toHaveProperty("нет");
  });

  it("says where a stress mark is missing, but allows the reading", () => {
    const { reading, problems, missingStress } = parseAfter((r) => {
      r.paragraphs.push([{ text: "Она спит.", tr: "Ona śpi." }]);
      r.words["она"] = { tr: "ona" };
    });
    expect(problems).toEqual([
      {
        code: "noStress",
        value: "она",
        where: "paragraphs[1][0]",
        quote: "Она спит.",
      },
    ]);
    expect(missingStress).toEqual(["она"]);
    expect(reading).not.toBeNull();
  });

  it("adds a stress mark known from elsewhere in the reading", () => {
    const { reading, problems } = parseAfter((r) => {
      r.paragraphs.push([{ text: "Она спит.", tr: "Ona śpi." }]);
      r.words["она́"] = { tr: "ona" };
    });
    expect(problems).toEqual([]);
    expect(reading?.paragraphs[1]?.[0]?.text).toBe("Она́ спит.");
  });

  it("leaves a word that is marked in two ways", () => {
    const { missingStress } = parseAfter((r) => {
      r.title.text = "Замок, за́мок, замо́к";
    });
    expect(missingStress).toEqual(["замок"]);
  });

  it("does not guess when the stress is different", () => {
    const { missingInText } = parseAfter((r) => {
      r.title.text = "За́мок";
      r.words["замо́к"] = { tr: "kłódka" };
    });
    expect(missingInText).toEqual(["за́мок"]);
  });

  it("lists missing words once, those of definitions separately", () => {
    const result = parseAfter((r) => {
      r.title.text = "Кот и пёс, и дом";
      r.words["пёс"] = { tr: "pies", def: "Он гро́мкий, как дом." };
    });
    expect(result.missingInText).toEqual(["и", "дом"]);
    expect(result.missingInDefinitions).toEqual(["гро́мкий", "как"]);
    expect(result.problems).toEqual([]);
  });

  it("repairs Latin letters and capital letters in keys", () => {
    const { reading, problems, missingInText } = parseAfter((r) => {
      // Latin: a with an accent, and o with an accent.
      r.title.text = "Большáя Мóжет";
      r.words["больша́я"] = { tr: "duża" };
      r.words["Мо́жет"] = { tr: "może" };
    });
    expect([problems, missingInText]).toEqual([[], []]);
    expect(reading?.title.text).toBe("Больша́я Мо́жет");
  });

  it("does not allow an unsafe link", () => {
    const { reading, problems } = parseAfter((r) =>
      r.facts.sources.push({ title: "x", url: "javascript:alert(1)" }),
    );
    expect(reading).toBeNull();
    expect(problems.map(({ code }) => code)).toEqual(["badSource"]);
  });

  it("corrects stress everywhere: texts, keys, base forms", () => {
    const { reading: draft, missingStress } = parseAfter((r) => {
      r.title.text = "Или";
      r.words["или"] = { tr: "albo", def: "Или кот.", lemma: "капот" };
    });
    expect(missingStress).toEqual(["или", "капот"]);
    const result = parseReading('{"stress": ["и́ли", "капо́т"]}', draft);
    expect(result.missingStress).toEqual([]);
    expect(result.reading?.title.text).toBe("И́ли");
    expect(result.reading?.words["и́ли"]).toEqual({
      tr: "albo",
      def: "И́ли кот.",
      lemma: "капо́т",
    });
  });

  it("adds and corrects words, keeping the rest of their description", () => {
    const { reading: draft, missingInText } = parseAfter((r) => {
      r.title.text = "Кот и дом";
    });
    expect(missingInText).toEqual(["и", "дом"]);
    const answer = {
      words: { и: { tr: "i" }, дом: { tr: "dom" }, кот: { tr: "kotek" } },
    };
    const result = parseReading(JSON.stringify(answer), draft);
    expect(result).toMatchObject({ problems: [], missingInText: [] });
    expect(result.reading?.words).toMatchObject({
      дом: { tr: "dom" },
      кот: { tr: "kotek", def: "Он говори́т «мя́у»." },
    });
  });

  it.each([{ words: [] }, { words: { дом: { tr: "" } } }])(
    "refuses wrong words: %j",
    (answer) => {
      const result = parseReading(JSON.stringify(answer), {
        ...example,
        title: { text: "Дом", tr: "Dom" },
      });
      expect(result.reading).toBeNull();
    },
  );

  it("needs a reading to add words to", () => {
    expect(codes('{"words": {"дом": {"tr": "dom"}}}')).toEqual(["onlyWords"]);
  });

  it("keeps added words when a corrected version comes", () => {
    const draft = structuredClone(example);
    draft.title.text = "Дом";
    draft.words["дом"] = { tr: "dom" };
    const corrected = { ...example, title: { text: "Дом", tr: "Dom" } };
    const result = parseReading(JSON.stringify(corrected), draft);
    expect(result.missingInText).toEqual([]);
  });
});

describe("withoutDefinitionWords", () => {
  it("leaves only the words of the text", () => {
    expect(Object.keys(withoutDefinitionWords(example).words)).toEqual([
      "кот",
      "спит",
      "до́ма",
      "я",
      "ви́жу",
      "кота́",
    ]);
  });
});
