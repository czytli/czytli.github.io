import { type Reading, readingId } from "../domain/reading.ts";
import type { SourceCode } from "../languages/index.ts";

type Texts = Record<SourceCode, string>;

const TEXTS: Record<
  string,
  {
    slug: string;
    title: string;
    titleTr: Texts;
    sentence: string;
    sentenceTr: Texts;
    words: Record<string, { lemma?: string; def?: string; tr: Texts }>;
  }
> = {
  ru: {
    slug: "kot",
    title: "Кот",
    titleTr: { pl: "Kot", en: "The Cat" },
    sentence: "Кот спит до́ма.",
    sentenceTr: { pl: "Kot śpi w domu.", en: "The cat is sleeping at home." },
    words: {
      кот: { def: "Он говори́т «мя́у».", tr: { pl: "kot", en: "cat" } },
      спит: { lemma: "спать", tr: { pl: "śpi", en: "sleeps" } },
      "до́ма": { tr: { pl: "w domu", en: "at home" } },
      он: { tr: { pl: "on", en: "he, it" } },
      "говори́т": { lemma: "говори́ть", tr: { pl: "mówi", en: "says" } },
      "мя́у": { tr: { pl: "miau", en: "meow" } },
    },
  },
  it: {
    slug: "kot",
    title: "Il gatto",
    titleTr: { pl: "Kot", en: "The Cat" },
    sentence: "Il gatto dorme a casa.",
    sentenceTr: { pl: "Kot śpi w domu.", en: "The cat is sleeping at home." },
    words: {
      il: { tr: { pl: "(rodzajnik)", en: "the" } },
      gatto: { def: "Dice «miao».", tr: { pl: "kot", en: "cat" } },
      dorme: { lemma: "dormire", tr: { pl: "śpi", en: "sleeps" } },
      a: { tr: { pl: "w, do", en: "at, to" } },
      casa: { tr: { pl: "dom", en: "home, house" } },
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
    paragraphs: [[{ text: texts.sentence, tr: texts.sentenceTr[source] }]],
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
