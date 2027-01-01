import { describe, expect, it } from "vitest";
import { italian } from "./it/index.ts";
import { russian } from "./ru/index.ts";

const voice = (name: string, lang: string) => ({ name, lang, voiceURI: name });

describe("Russian", () => {
  it("puts the eSpeak ru-LV voice last", () => {
    const voices = [
      voice("Russian (Latvia)+Annie", "ru-LV"),
      voice("eSpeak Russian", "ru-RU"),
      voice("Google русский", "ru-RU"),
      voice("Other", "ru"),
    ];
    const ordered = voices.toSorted(
      (a, b) => russian.rankVoice(b) - russian.rankVoice(a),
    );
    expect(ordered.map(({ name }) => name)).toEqual([
      "Google русский",
      "Other",
      "eSpeak Russian",
      "Russian (Latvia)+Annie",
    ]);
  });

  it("notices a missing stress mark", () => {
    expect(russian.findMissingStress("Москва")).toBe("москва");
    expect(russian.findMissingStress("Москва́")).toBeNull();
    expect(russian.findMissingStress("ещё")).toBeNull();
    expect(russian.findMissingStress("снег")).toBeNull();
  });
});

describe("Italian", () => {
  it("separates elided words", () => {
    expect("C'è l’acqua.".match(italian.wordPattern)).toEqual([
      "C'",
      "è",
      "l’",
      "acqua",
    ]);
  });

  it("shows an irregular stress with its accent", () => {
    expect(italian.pronounce("mèdico", undefined, "pl")).toEqual([
      { text: "m", stressed: false },
      { text: "è", stressed: true },
      { text: "dico", stressed: false },
    ]);
  });

  it.each(["gatto", "è", "può", "perché"])(
    "shows no pronunciation for the ordinary spelling %s",
    (word) => {
      expect(italian.pronounce(word, undefined, "pl")).toBeNull();
    },
  );
});
