import type { PronunciationPart } from "../types.ts";

/*
 * Russian pronunciation written with the letters of the reader's language.
 * The sound rules are shared; a Spelling only decides how sounds are written.
 */

type VowelSound = "a" | "o" | "u" | "e" | "y" | "i";

export interface Spelling {
  consonants: Record<string, string>;
  /** л before a soft vowel or ь. */
  softL: string;
  /** Consonants followed by ь; others get an apostrophe. */
  softened: Record<string, string>;
  vowel(sound: VowelSound, stressed: boolean): string;
  /** й-like sound that starts е, ё, ю, я. */
  glide: string;
  /** Softness of the consonant before е, ё, ю, я. */
  softGlide(previous: string): string;
  /** й directly after ы. */
  finalJ: string;
}

const STRESS = "\u0301";
const SOFT_APOSTROPHE = "ʼ";
const VOWELS = "аеёиоуыэюя";
/** Short words that carry no stress of their own. */
const CLITICS = new Set(
  "о но не ни на по до за от об под из без для при со во ко и а же бы ли в к с у перед".split(
    " ",
  ),
);
const PREPOSITIONS = new Set("в к с из без от об под над перед".split(" "));

const VOICED: Record<string, string> = {
  п: "б",
  ф: "в",
  к: "г",
  т: "д",
  ш: "ж",
  с: "з",
};
const DEVOICED: Record<string, string> = Object.fromEntries(
  Object.entries(VOICED).map(([voiceless, voiced]) => [voiced, voiceless]),
);

export const isVowel = (char: string | undefined): boolean =>
  char !== undefined && VOWELS.includes(char);
export const isClitic = (word: string): boolean => CLITICS.has(word);

export const polishSpelling: Spelling = {
  consonants: {
    б: "b",
    в: "w",
    г: "g",
    д: "d",
    ж: "ż",
    з: "z",
    й: "j",
    к: "k",
    л: "ł",
    м: "m",
    н: "n",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    ф: "f",
    х: "ch",
    ц: "c",
    ч: "cz",
    ш: "sz",
    щ: "śś",
  },
  softL: "l",
  softened: { с: "ś", з: "ź", н: "ń", л: "l" },
  vowel: (sound) => sound,
  glide: "j",
  softGlide: (previous) => (previous === "л" ? "" : "i"),
  finalJ: "j",
};

export const englishSpelling: Spelling = {
  consonants: {
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    ж: "zh",
    з: "z",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    ф: "f",
    х: "kh",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "shch",
  },
  softL: "l",
  softened: {},
  vowel: (sound, stressed) => {
    if (sound === "u") return "oo";
    if (sound === "i") return stressed ? "ee" : "i";
    return sound;
  },
  glide: "y",
  softGlide: () => "y",
  finalJ: "",
};

interface Letter {
  char: string;
  stressed: boolean;
}

/** Marks the only possible stress: on ё or on the single vowel. */
function addObviousStress(word: string): string {
  if (word.includes(STRESS)) return word;
  if (word.includes("ё")) return word.replace("ё", `ё${STRESS}`);
  if ([...word].filter(isVowel).length === 1 && !CLITICS.has(word)) {
    return word.replace(/[аеиоуыэюя]/, `$&${STRESS}`);
  }
  return word;
}

/** Irregular and simplified spellings, e.g. -тся, что, -ого. */
function applySpellingRules(word: string, plain: string): string {
  const s = STRESS;
  let result = word
    .replace(/^что/, "што")
    .replace(`коне${s}чно`, `коне${s}шно`)
    .replace(new RegExp(`л(е${s}?|ё${s}?)г([кч])`), "л$1х$2")
    .replace(new RegExp(`^сего${s}д`), `сево${s}д`)
    .replace(/стн/, "сн")
    .replace(/здн/, "зн")
    .replace(/рдц/, "рц")
    .replace(/лнц/, "нц")
    .replace(new RegExp(`(здра${s}|чу${s})вств`), "$1ств")
    .replace(/ться$|тся$/, "цца")
    .replace(/дц/, "цц")
    .replace(/сч|зч|жч/, "щ");
  if (!/^(мно|немно|стро|доро)/.test(plain)) {
    result = result.replace(new RegExp(`([ое]${s}?)г(о${s}?)$`), "$1в$2");
  }
  return result;
}

function toLetters(word: string): Letter[] {
  const letters: Letter[] = [];
  for (const char of word) {
    const previous = letters.at(-1);
    if (char === STRESS) {
      if (previous) previous.stressed = true;
    } else {
      letters.push({ char, stressed: false });
    }
  }
  return letters;
}

/** Voicing spreads backwards: from the next consonant or the next word. */
function assimilateVoicing(
  letters: Letter[],
  plain: string,
  next: string | undefined,
): void {
  for (let i = letters.length - 1; i >= 0; i--) {
    const letter = letters[i]!;
    let following = letters
      .slice(i + 1)
      .find(({ char }) => char !== "ь" && char !== "ъ")?.char;
    following ??= PREPOSITIONS.has(plain)
      ? (next?.toLowerCase()[0] ?? "а")
      : "п";
    const devoiced = DEVOICED[letter.char];
    const voiced = VOICED[letter.char];
    if (devoiced && "пфктшсхцчщ".includes(following)) letter.char = devoiced;
    else if (voiced && "бгджз".includes(following)) letter.char = voiced;
  }
}

function pronounceWord(
  source: string,
  next: string | undefined,
  spelling: Spelling,
): PronunciationPart[] {
  const lower = source.toLowerCase();
  const plain = lower.replaceAll(STRESS, "");
  const letters = toLetters(applySpellingRules(addObviousStress(lower), plain));
  assimilateVoicing(letters, plain, next);

  const stressIndex = letters.findIndex(({ stressed }) => stressed);
  const parts: PronunciationPart[] = [];
  const add = (text: string, stressed = false) => {
    const last = parts.at(-1);
    if (last && last.stressed === stressed) last.text += text;
    else if (text) parts.push({ text, stressed });
  };

  letters.forEach(({ char, stressed }, i) => {
    if (char === "ъ" || char === "ь") return;
    const previous = letters[i - 1]?.char;
    const following = letters[i + 1]?.char;
    const isLast = i === letters.length - 1;

    if (!isVowel(char)) {
      const written = spelling.consonants[char] ?? char;
      if (following === "ь" && !"жшчщцй".includes(char)) {
        add(spelling.softened[char] ?? written + SOFT_APOSTROPHE);
      } else if (
        char === "л" &&
        following !== undefined &&
        "еёиюя".includes(following)
      ) {
        add(spelling.softL);
      } else if (char === "й" && previous === "ы") {
        add(spelling.finalJ);
      } else {
        add(written);
      }
      return;
    }

    const afterSibilant = previous !== undefined && "жшц".includes(previous);
    const afterSoftHushing = previous !== undefined && "чщ".includes(previous);
    const afterConsonant =
      previous !== undefined && !isVowel(previous) && !"ьъй".includes(previous);
    const beforeStress = stressIndex < 0 || i < stressIndex;

    let glide = "";
    let softening = "";
    if ("еёюя".includes(char)) {
      if (!afterConsonant) glide = spelling.glide;
      else if (!afterSibilant && !afterSoftHushing) {
        softening = spelling.softGlide(previous);
      }
    }
    if (char === "и" && previous === "ь") glide = spelling.glide;

    let sound: VowelSound;
    switch (char) {
      case "а":
        sound =
          !stressed && afterSoftHushing && beforeStress && !isLast ? "i" : "a";
        break;
      case "о":
        sound =
          stressed || plain === "но" || (isLast && previous === "и")
            ? "o"
            : "a";
        break;
      case "у":
      case "ю":
        sound = "u";
        break;
      case "э":
        sound = "e";
        break;
      case "ы":
        sound = "y";
        break;
      case "и":
        sound = afterSibilant ? "y" : "i";
        break;
      case "ё":
        sound = "o";
        break;
      case "е":
        if (stressed || isLast) sound = "e";
        else {
          sound = afterSibilant ? "y" : "i";
          softening = "";
        }
        break;
      default: {
        // я keeps its "a" in some endings after the stress.
        const keepsA =
          stressed ||
          isLast ||
          (!beforeStress && (!afterConsonant || /(т|х|м|ми)$/.test(plain)));
        sound = keepsA ? "a" : "i";
        if (!keepsA) softening = "";
      }
    }
    add(glide + softening);
    add(spelling.vowel(sound, stressed), stressed);
  });
  return parts;
}

/** Pronunciation of a word or of a few words, such as a number. */
export function pronounceRussian(
  text: string,
  next: string | undefined,
  spelling: Spelling,
): PronunciationPart[] {
  const pieces = text.split(/([ -])/);
  return pieces.flatMap((piece, i) =>
    /[а-яё]/i.test(piece)
      ? pronounceWord(piece, pieces[i + 2] ?? next, spelling)
      : piece
        ? [{ text: piece, stressed: false }]
        : [],
  );
}
