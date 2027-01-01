import type { Messages } from "./index.ts";

export const en: Messages = {
  tagline:
    "Learn languages by reading, for free. No accounts, ads or tracking.",
  listTitle: "Readings",
  wordsTitle: "My words",
  helpTitle: "How to read",
  createTitle: "Create your own",
  sourceLanguage: "My language",
  targetLanguage: "I'm learning",
  mainNavigation: "Main menu",
  skipToContent: "Skip to content",
  loading: "Loading…",
  notFoundTitle: "Page not found",
  notFoundText: "The address is wrong or the reading has been removed.",
  errorTitle: "Something went wrong",
  errorText:
    "The page could not be loaded. Check your connection and try again.",
  reload: "Try again",
  backToList: "All readings",
  emptyList: "There are no readings in this language yet.",
  levels: {
    1: "1 · easiest",
    2: "2 · easy",
    3: "3 · medium",
    4: "4 · harder",
  },
  aiGenerated: "AI-generated",
  verified: "Verified",
  readingSettings: "Reading settings",
  stressMarks: "Stress marks",
  definitionsFirst: "Definition first",
  sentenceTranslations: "Sentence translations",
  hintDefinition:
    "Hover over a word or tap it to see it explained in simple words. The button with the language code shows the translation.",
  hintTranslation: "Hover over a word or tap it to see the translation.",
  hintKeyboard:
    "On a keyboard, the arrow keys change the word and Enter opens the bubble.",
  readAll: "Read all aloud",
  stop: "Stop",
  voice: "Voice",
  rate: "Speed",
  rates: {
    0.4: "very slow",
    0.55: "slow",
    0.7: "calm",
    0.85: "faster",
    1: "normal",
  },
  speechUnsupported: "This browser cannot read aloud.",
  noVoice: (language) =>
    `No voice was found for this language: ${language}. You can keep reading without sound.`,
  noVoiceHelp: "How do I add a voice?",
  back: "Back",
  showTranslation: "Show translation",
  close: "Close",
  sayWord: "Word",
  sayDefinition: "Definition",
  saySentence: "Sentence",
  sayPrefix: "Read aloud",
  translateSentence: "Translate sentence",
  hideSentenceTranslation: "Hide sentence translation",
  baseForm: "from:",
  noDescription: "This word has no description.",
  saveWord: "Save word",
  unsaveWord: "Remove from my words",
  read: "Read",
  markRead: "Mark as read",
  markUnread: "Mark as unread",
  wordsIntro:
    "Hide definitions and translations to test yourself. You can reveal them separately for each word.",
  wordsEmpty:
    "You have no saved words in this language yet. Click a word in a reading and choose “Save word”.",
  wordDefinitions: "Definitions",
  wordTranslations: "Translations",
  wordDefinition: "Definition",
  wordTranslation: "Translation",
  removeWord: "Delete",
  wordRemoved: "Deleted:",
  undo: "Undo",
  storageProblems: {
    blocked:
      "The browser does not allow saving data. Changes will be lost when you close or reload the page.",
    full: "The browser's storage is full. The latest changes will be lost when you close or reload the page. Delete words you don't need to free up space.",
    newer:
      "The data was saved by a newer version of czytli. Reload the page to get it. Until then, changes are not saved.",
  },
  factsTitle: "What is true?",
  sources: "Sources:",
  helpIntro:
    "Pronunciation is written with English spelling and simplified. It works best together with listening.",
  voiceHelpTitle: "Reading aloud",
  voiceHelp: [
    "Czytli uses the voice of your browser or system. You can change the voice and speed above the text.",
    "Some voices (such as Google's in Chrome) work over the internet: the browser then sends the text being read to their provider.",
    "Windows, macOS, Android and iOS: add the language in the speech or text-to-speech settings.",
    "Linux: Chrome usually has its own voices, while Firefox needs speech-dispatcher and a voice such as RHVoice.",
  ],
  dataHelpTitle: "Your data",
  dataHelp: [
    "Settings, finished readings and saved words are kept only in this browser. Czytli does not send them anywhere.",
    "They disappear if you clear the browser's data. Safari may also delete them if you don't visit the site for a long time.",
  ],
  createNotice:
    "This feature is not available yet. You cannot load your own reading yet, but you can already learn the format and prepare a text.",
  createIntro:
    "A reading is one JSON file for one pair of languages. It holds everything the reader needs: the text, the translations and an explanation of every word. You don't have to write it by hand; any AI chat can do it for you.",
  promptTitle: "Prompt for AI",
  promptSteps:
    "Choose a level, enter a topic, copy the prompt and paste it into an AI chat. Read the result critically: AI makes mistakes.",
  level: "Level",
  topic: "Topic",
  topicPlaceholder: "e.g. a lost key",
  topicDefault: "anything interesting",
  copy: "Copy prompt",
  copied: "Copied",
  copyFailed: "Copying failed. Select the text and copy it yourself.",
  formatTitle: "File format",
  exampleTitle: "The smallest complete example",
  formatFields: [
    ["format", "Version of the format, always 1."],
    [
      "id",
      "Translation language, text language and a name in lower-case latin letters.",
    ],
    ["source, target", "Code of the translation language and of the text."],
    ["level", "From 1 (easiest) to 4."],
    ["reviewed", "Whether a person has checked the text. For AI text: false."],
    ["title", "The title (text) and its translation (tr)."],
    ["description", "A short description for the list, without spoilers."],
    [
      "paragraphs",
      "A list of paragraphs. A paragraph is a list of sentences with text and tr.",
    ],
    [
      "words",
      "Every word of the title, sentences and definitions, in exactly the form used in the text, in lower case.",
    ],
    ["words → tr", "Translation. Required."],
    [
      "words → def",
      "Explanation in simple words in the language of the text. Leave it out only if the word cannot be explained simply.",
    ],
    ["words → lemma", "Base form, if it differs from the form in the text."],
    ["words → say", "A number or abbreviation in words, for reading aloud."],
    [
      "words → pron",
      "A helper spelling for words pronounced differently from how they are written.",
    ],
    [
      "words in a sentence",
      "If a word means something else in one sentence, add “words” to that sentence.",
    ],
    [
      "facts",
      "What is true and what is fiction. kind: true, mixed or fiction. A true story needs sources with an https address.",
    ],
  ],
  prompt: ({ target, level, topic, rules, example }) =>
    `Write a short reading for learning this language: ${target}. Write the translations and descriptions in English.

Topic: ${topic}
Level: ${level} (on a scale from 1 to 4)
Length: 120–150 words, short sentences, a gripping story with a twist.

Answer with a single JSON block only, in exactly the same format as the example at the end.

Rules:
${[
  "Describe every word of the title, sentences and definitions in “words”. The key is the form used in the text, in lower case.",
  "“def” is an explanation in very simple words in the language of the text, and “tr” is the English translation of that form in this context.",
  "Add “def” to every word that can be explained simply. Explain prepositions and conjunctions with a short example.",
  "Add “lemma” when the base form differs from the form in the text.",
  "Add “say” to numbers and abbreviations: the words to read aloud, in the form that fits the sentence.",
  "When a word has a different meaning in one sentence, give that sentence its own “words” with that word.",
  "In “facts” say what is true and what is fiction. For a true story set “kind” to “true” or “mixed” and give real sources (title, https url). Do not invent sources.",
  "“reviewed” is false.",
  ...rules,
]
  .map((rule) => `- ${rule}`)
  .join("\n")}

Example:
${example}`,
};
