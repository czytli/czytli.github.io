import { describe, expect, it } from "vitest";
import { exampleReading } from "../content/example.ts";
import { savedWordsEntry, saveWord } from "./data.ts";

const reading = exampleReading("pl", "ru");
const saved = () => Object.values(savedWordsEntry.read());

describe("saveWord", () => {
  it("keeps everything needed without the reading", () => {
    saveWord(
      reading,
      {
        text: "Идёт",
        next: "снег",
        word: {
          tr: "pada",
          lemma: "идти́",
          def: { text: "Снег па́дает.", words: {} },
          say: "идёт",
          pron: "идьо́т",
        },
      },
      { text: "Идёт снег.", tr: "Pada śnieg." },
    );
    expect(saved()).toEqual([
      {
        id: "pl-ru-kot/идёт/pada",
        updatedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
        source: "pl",
        target: "ru",
        readingId: "pl-ru-kot",
        readingTitle: "Кот",
        readingTitleTr: "Kot",
        text: "Идёт",
        tr: "pada",
        lemma: "идти́",
        def: "Снег па́дает.",
        say: "идёт",
        pron: "идьо́т",
        next: "снег",
        sentence: "Идёт снег.",
        sentenceTr: "Pada śnieg.",
      },
    ]);
  });

  it("saves a form with one meaning once, and other meanings separately", () => {
    for (const [text, tr] of [
      ["Идёт", "pada"],
      ["идёт", "pada"],
      ["идёт", "jedzie"],
    ] as const) {
      const token = { text, next: undefined, word: { tr } };
      saveWord(reading, token, { text: "" });
    }
    expect(saved().map(({ tr }) => tr)).toEqual(["pada", "jedzie"]);
  });

  it("ignores a word without a description", () => {
    const token = { text: "кот", next: undefined, word: null };
    saveWord(reading, token, { text: "" });
    expect(saved()).toEqual([]);
  });
});
