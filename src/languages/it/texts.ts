import type { HelpEntry } from "../types.ts";

export const help: Record<string, HelpEntry[]> = {
  pl: [
    {
      term: "Brak zapisu wymowy",
      description:
        "Włoski czyta się prawie tak, jak się pisze, więc zwykle wystarczy posłuchać głosu.",
    },
    {
      term: "Podkreślona samogłoska",
      description:
        "Akcent pada zwykle na przedostatnią sylabę. Gdy jest inaczej i nie widać tego w pisowni, pokazuje go dymek: mèdico.",
    },
    {
      term: "ch, gh",
      description: "k, g: chiave → kiawe.",
    },
    {
      term: "c, g przed e, i",
      description: "cz, dż: c'è → cze.",
    },
    { term: "gli, gn", description: "Zbliżone do li oraz ń." },
  ],
  en: [
    {
      term: "No written pronunciation",
      description:
        "Italian is read almost as it is written, so listening to the voice is usually enough.",
    },
    {
      term: "Underlined vowel",
      description:
        "The stress usually falls on the last syllable but one. When it does not, and the spelling does not show it, the bubble does: mèdico.",
    },
    { term: "ch, gh", description: "k, hard g: chiave → kyaveh." },
    {
      term: "c, g before e, i",
      description: "ch as in “chess”, j as in “jet”: c'è → cheh.",
    },
    {
      term: "gli, gn",
      description: "Like the lli in “million” and the ny in “canyon”.",
    },
  ],
};

export const promptRules: Record<string, string[]> = {
  pl: [
    "Rodzajnik z apostrofem to osobne słowo: „l'acqua” to „l'” i „acqua”, a „c'è” to „c'” i „è”.",
    "Gdy akcent nie pada na przedostatnią sylabę i nie widać go w pisowni, dodaj „pron” z akcentem: „mèdico”.",
  ],
  en: [
    "An article with an apostrophe is a separate word: “l'acqua” is “l'” and “acqua”, and “c'è” is “c'” and “è”.",
    "When the stress is not on the last syllable but one and the spelling does not show it, add “pron” with the stress marked: “mèdico”.",
  ],
};
