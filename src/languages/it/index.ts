import type { TargetLanguage } from "../types.ts";
import { help, promptRules } from "./texts.ts";

export const italian: TargetLanguage = {
  code: "it",
  // An elided article is a word of its own: l'acqua → l' + acqua.
  wordPattern: /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:-[\p{L}\p{N}\p{M}]+)*['’]?/gu,
  // Accents are part of Italian spelling, so there is nothing to hide.
  hasStressMarks: false,
  stripStress: (text) => text,
  // Spelling says almost everything; only an irregular stress, marked with an
  // accent in `pron` (mèdico), is worth showing. Ordinary spelling has accents
  // only at the end of a word (città), so those are left out.
  pronounce(text) {
    const match = /^(.*?)(\p{L}[\u0300\u0301])(.+)$/su.exec(
      text.normalize("NFD"),
    );
    if (!match) return null;
    return match
      .slice(1)
      .map((part, i) => ({ text: part.normalize("NFC"), stressed: i === 1 }))
      .filter((part) => part.text);
  },
  findMissingStress: () => null,
  repairText: (text) => text,
  rankVoice({ name, lang, voiceURI }) {
    const label = `${name} ${voiceURI}`.toLowerCase();
    let rank = 0;
    if (/google|natural|alice|federica|luca|elsa|isabella/.test(label)) {
      rank += 8;
    }
    if (lang.replace("_", "-").toLowerCase() === "it-it") rank += 4;
    if (/espeak|\+/.test(label)) rank -= 12;
    return rank;
  },
  voiceSample: "Buongiorno. Come stai? Molto bene.",
  help,
  aiWarning: {},
  promptRules,
};
