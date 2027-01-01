import type { TargetLanguage } from "../types.ts";
import { repairLatinLetters } from "./latinLetters.ts";
import { aiWarning, help, promptRules } from "./texts.ts";
import {
  englishSpelling,
  isClitic,
  isVowel,
  polishSpelling,
  pronounceRussian,
} from "./pronunciation.ts";

const STRESS = "\u0301";

export const russian: TargetLanguage = {
  code: "ru",
  wordPattern: /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:-[\p{L}\p{N}\p{M}]+)*/gu,
  hasStressMarks: true,
  stripStress: (text) => text.replaceAll(STRESS, ""),
  pronounce: (text, next, source) =>
    pronounceRussian(
      text,
      next,
      source === "pl" ? polishSpelling : englishSpelling,
    ),
  // Only says that a mark is missing, not whether it is in the right place.
  findMissingStress(text) {
    const missing = text
      .toLowerCase()
      .split(/[ -]/)
      .find(
        (part) =>
          [...part].filter(isVowel).length > 1 &&
          !part.includes(STRESS) &&
          !part.includes("ё") &&
          !isClitic(part),
      );
    return missing ?? null;
  },
  repairText: repairLatinLetters,
  rankVoice({ name, lang, voiceURI }) {
    const label = `${name} ${voiceURI}`.toLowerCase();
    const code = lang.replace("_", "-").toLowerCase();
    let rank = 0;
    if (
      /google|natural|rhvoice|milena|irina|pavel|svetlana|dmitry|anna|elena|aleksandr|artemiy/.test(
        label,
      )
    ) {
      rank += 8;
    }
    if (code === "ru-ru") rank += 4;
    else if (code === "ru") rank += 2;
    // eSpeak, and above all its ru-LV voice, does not reduce vowels.
    if (/espeak|\+/.test(label)) rank -= 12;
    if (code === "ru-lv" || label.includes("latvia")) rank -= 100;
    return rank;
  },
  voiceSample: "Москва. Хорошо. Молодая.",
  help,
  aiWarning,
  promptRules,
};
