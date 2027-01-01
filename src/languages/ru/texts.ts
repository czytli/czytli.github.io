import type { HelpEntry } from "../types.ts";

export const help: Record<string, HelpEntry[]> = {
  pl: [
    {
      term: "Podkreślona samogłoska",
      description:
        "Akcent. W rosyjskim jest ruchomy, więc warto go zapamiętywać razem ze słowem.",
    },
    {
      term: "„a” tam, gdzie widzisz „о”",
      description: "Nieakcentowane о brzmi jak a: Москва́ → maskwa.",
    },
    {
      term: "„i” tam, gdzie widzisz „е” lub „я”",
      description: "Bez akcentu te litery zbliżają się do i: ещё → jiśśo.",
    },
    { term: "ti, di", description: "Miękkie t i d, ale nie polskie ć i dź." },
    {
      term: "Apostrof (tʼ, rʼ, mʼ)",
      description: "Spółgłoska miękka, bez dodatkowego i.",
    },
    {
      term: "cz, śś",
      description: "ч jest bardziej miękkie niż polskie cz. щ to długie ś.",
    },
    {
      term: "ł, l",
      description:
        "Twarde л to dawne „kresowe” ł z językiem przy zębach, nie angielskie w.",
    },
  ],
  en: [
    {
      term: "Underlined vowel",
      description:
        "The stress. In Russian it can fall on any syllable, so learn it together with the word.",
    },
    {
      term: "“a” where you see “о”",
      description: "Unstressed о sounds like a: Москва́ → maskva.",
    },
    {
      term: "“i” where you see “е” or “я”",
      description:
        "Without stress these letters move towards i: ещё → yishcho.",
    },
    {
      term: "ee, i, oo",
      description:
        "ee as in “see”, i as a shorter version of the same sound, oo as in “moon”.",
    },
    {
      term: "y",
      description:
        "Before a vowel, as in “yes”. Between or after consonants it is ы: a sound like the i in “bit”, but further back in the mouth.",
    },
    {
      term: "ny, ty, dy before a vowel",
      description:
        "One soft consonant, not two sounds: нет → nyet, like the ny in “canyon”.",
    },
    {
      term: "Apostrophe (tʼ, rʼ, mʼ)",
      description:
        "A soft consonant with nothing after it: say it with the tongue raised, as if a y were coming.",
    },
    {
      term: "kh, zh, shch",
      description:
        "kh as in Scottish “loch”, zh as the s in “pleasure”, shch as a long, soft sh.",
    },
  ],
};

export const aiWarning: Record<string, string> = {
  pl: "AI często stawia rosyjskie akcenty w złym miejscu, a aplikacja tego nie wykryje. Ważne słowa sprawdź w słowniku.",
  en: "AI often puts Russian stress marks in the wrong place, and the app cannot notice it. Check important words in a dictionary.",
};

export const promptRules: Record<string, string[]> = {
  pl: [
    "W każdym rosyjskim słowie, które ma więcej niż jedną samogłoskę, zaznacz akcent znakiem U+0301 po akcentowanej samogłosce (Москва́). Dotyczy to też kluczy w „words”, pól „lemma” i „def”. Nie pomijaj częstych słów, np. и́ли, когда́, по́сле, че́рез. Nie zaznaczaj akcentu na ё.",
    "Rosyjskie słowa pisz wyłącznie cyrylicą. Nie używaj łacińskich liter á, é, ó: akcent to osobny znak po literze.",
  ],
  en: [
    "In every Russian word with more than one vowel, mark the stress with U+0301 after the stressed vowel (Москва́). This also applies to the keys of “words” and to “lemma” and “def”. Do not skip common words such as и́ли, когда́, по́сле, че́рез. Do not mark stress on ё.",
    "Write Russian words only in Cyrillic. Do not use the Latin letters á, é, ó: the stress mark is a separate character after the letter.",
  ],
};
