import { type Reading, readingId } from "../domain/reading.ts";
import type { SourceCode } from "../languages/index.ts";

type Texts = Record<SourceCode, string>;

const TEXTS: Record<
  string,
  {
    slug: string;
    title: string;
    titleTr: Texts;
    sentences: { text: string; tr: Texts }[];
    words: Record<string, { lemma?: string; def?: string; tr: Texts }>;
  }
> = {
  ru: {
    slug: "kot",
    title: "Кот",
    titleTr: { pl: "Kot", en: "The Cat" },
    sentences: [
      {
        text: "Кот спит до́ма.",
        tr: { pl: "Kot śpi w domu.", en: "The cat is sleeping at home." },
      },
      { text: "Я ви́жу кота́.", tr: { pl: "Widzę kota.", en: "I see the cat." } },
    ],
    words: {
      кот: { def: "Он говори́т «мя́у».", tr: { pl: "kot", en: "cat" } },
      спит: { lemma: "спать", tr: { pl: "śpi", en: "sleeps" } },
      "до́ма": { tr: { pl: "w domu", en: "at home" } },
      я: { tr: { pl: "ja", en: "I" } },
      "ви́жу": { lemma: "ви́деть", tr: { pl: "widzę", en: "see" } },
      "кота́": { lemma: "кот", tr: { pl: "kota", en: "cat" } },
      он: { tr: { pl: "on", en: "he, it" } },
      "говори́т": { lemma: "говори́ть", tr: { pl: "mówi", en: "says" } },
      "мя́у": { tr: { pl: "miau", en: "meow" } },
    },
  },
  it: {
    slug: "kot",
    title: "Il gatto",
    titleTr: { pl: "Kot", en: "The Cat" },
    sentences: [
      {
        text: "Il gatto dorme a casa.",
        tr: { pl: "Kot śpi w domu.", en: "The cat is sleeping at home." },
      },
      { text: "Amo i gatti.", tr: { pl: "Kocham koty.", en: "I love cats." } },
    ],
    words: {
      il: { tr: { pl: "(rodzajnik)", en: "the" } },
      gatto: { def: "Dice «miao».", tr: { pl: "kot", en: "cat" } },
      dorme: { lemma: "dormire", tr: { pl: "śpi", en: "sleeps" } },
      a: { tr: { pl: "w, do", en: "at, to" } },
      casa: { tr: { pl: "dom", en: "home, house" } },
      amo: { lemma: "amare", tr: { pl: "kocham", en: "I love" } },
      i: { tr: { pl: "(rodzajnik)", en: "the" } },
      gatti: { lemma: "gatto", tr: { pl: "koty", en: "cats" } },
      dice: { lemma: "dire", tr: { pl: "mówi", en: "says" } },
      miao: { tr: { pl: "miau", en: "meow" } },
    },
  },
};

const FACTS: Record<SourceCode, { label: string; item: string }> = {
  pl: { label: "Fikcja", item: "Ta historia jest zmyślona." },
  en: { label: "Fiction", item: "This story is invented." },
};

/** The smallest complete reading, shown on the "create" page. */
export function exampleReading(source: SourceCode, target: string): Reading {
  const texts = TEXTS[target];
  if (!texts) throw new Error(`No example for "${target}"`);
  return {
    format: 1,
    id: readingId(source, target, texts.slug),
    source,
    target,
    level: 1,
    reviewed: false,
    title: { text: texts.title, tr: texts.titleTr[source] },
    description: FACTS[source].label,
    paragraphs: [
      texts.sentences.map(({ text, tr }) => ({ text, tr: tr[source] })),
    ],
    words: Object.fromEntries(
      Object.entries(texts.words).map(([form, { tr, ...word }]) => [
        form,
        { ...word, tr: tr[source] },
      ]),
    ),
    facts: {
      kind: "fiction",
      label: FACTS[source].label,
      items: [FACTS[source].item],
      sources: [],
    },
  };
}
