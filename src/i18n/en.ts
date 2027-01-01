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
  readWords: "Read words aloud",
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
  readSentence: "Read sentence",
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
    "You have no saved words in this language yet. Click a word in a reading and choose the star.",
  wordDefinitions: "Definitions",
  wordTranslations: "Translations",
  wordDefinition: "Definition",
  wordTranslation: "Translation",
  remove: "Delete",
  removed: "Deleted:",
  undo: "Undo",
  storageProblems: {
    blocked:
      "The browser does not allow saving data. Changes will be lost when you close or reload the page.",
    full: "The browser's storage is full. The latest changes will be lost when you close or reload the page. Delete readings or words you don't need to free up space.",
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
    "Settings, finished readings, your own readings and saved words are kept only in this browser. Czytli does not send them anywhere.",
    "They disappear if you clear the browser's data. Safari may also delete them if you don't visit the site for a long time.",
  ],
  ownMissingTitle: "You don't have this text",
  ownMissingText:
    "Your own readings are kept only in the browser where they were added. This one was not added here, or it has been deleted.",
  ownReadings: "Your readings",
  builtInReadings: "Ready-made readings",
  addTitle: "Add a reading",
  addSteps:
    "Paste the answer of the AI, or drag a file here from your computer. The reading is saved only in this browser.",
  addField: "Reading in JSON format",
  chooseFile: "or a file:",
  checkAndSave: "Check and save",
  oneFile: "Add one file at a time.",
  fileFailed: "The file could not be read.",
  sameName: (title) =>
    `You already have a reading with the same name as “${title}”. Replace it or keep both?`,
  replace: "Replace",
  keepBoth: "Keep both",
  errorsTitle: "This reading cannot be saved",
  errorsText:
    "Copy the message for the AI, then paste the corrected answer here.",
  readyTitle: "This reading is ready to save",
  save: "Save",
  missingInText: (words) =>
    `Words of the text without a description (${words.length}): ${words.join(", ")}.`,
  missingInDefinitions: (count) =>
    `Words used only in definitions have no translation (${count}). Without it they cannot be clicked.`,
  missingSteps:
    "The AI can correct this: copy the request to the same chat and paste the answer or drop the file here. You can skip this step.",
  nothingChanged: "This answer did not change anything.",
  copyCorrections: "Copy request for corrections",
  correctionsField: "Answer of the AI with corrections",
  addCorrections: "Add corrections",
  correctionsRequest: (options) => {
    const { title, inText, inDefinitions, stress, rules } = options;
    const hasWords = inText.length + inDefinitions.length > 0;
    const format = [
      hasWords &&
        `"words": {"form from the list": {"tr": "English translation of this form", "lemma": "base form"}}`,
      stress.length > 0 && `"stress": ["word with its stress mark"]`,
    ].filter(Boolean);
    return [
      `The reading “${title}” needs corrections. Do not send all of it back. Return a JSON file to download with only the corrections, or a single JSON block if you cannot create a file. Format:`,
      `{${format.join(", ")}}`,
      hasWords &&
        `In “words” describe every word on the lists below. Copy the keys exactly, letter by letter. Leave out “lemma” when it is the same as the key.`,
      rules.map((rule) => `- ${rule}`).join("\n"),
      inText.length > 0 &&
        `Words of the text for “words” (also add “def”: an explanation in simple words in the language of the text):\n${inText.join("\n")}`,
      inDefinitions.length > 0 &&
        `Words of definitions for “words” (without “def”):\n${inDefinitions.join("\n")}`,
      stress.length > 0 &&
        `Words without a stress mark. List all of them in “stress” with the stress marked correctly:\n${stress.join("\n")}`,
    ]
      .filter(Boolean)
      .join("\n\n");
  },
  warningsTitle: "This reading has small gaps",
  warningsText: "You can save it anyway, or ask the AI to correct it.",
  saveAnyway: "Save anyway",
  copyFixRequest: "Copy message for the AI",
  fixRequest: (list) =>
    `The reading has mistakes. Correct them and return the whole corrected reading as a JSON file to download, or as a single JSON block if you cannot create a file. Do not shorten anything. Do not change anything else.

Mistakes:
${list.map((line) => `- ${line}`).join("\n")}`,
  saveProblems: {
    blocked:
      "The browser does not allow saving data, so the reading was not saved.",
    full: "The browser's storage is full, so the reading was not saved. Delete readings or words you don't need and try again.",
    newer:
      "The data was saved by a newer version of czytli. Copy the text, reload the page and try again.",
  },
  problemTitle: "title",
  problemSentence: (paragraph, sentence) =>
    `paragraph ${paragraph}, sentence ${sentence}`,
  problemDefinition: (word) => `definition of “${word}”`,
  problems: {
    noJson: () => "no JSON (text in { }) was found",
    badJson: (value) => `invalid JSON: ${value}`,
    tooLong: (value) =>
      `the text is too long; the limit is ${value} characters`,
    onlyWords: () =>
      "these are only corrections, and there is no reading to add them to. Add the whole reading first",
    notObject: () => "must be an object",
    noTranslation: () => "needs a translation (tr)",
    noText: () => "needs text",
    emptyField: (value) => `${value} must be a non-empty text`,
    missing: () => "is missing",
    notList: () => "must be a list",
    textList: () => "must be a list of texts",
    notBoolean: () => "must be true or false",
    format: (value) => `must be ${value}`,
    unknownLanguage: () => "is not known",
    badId: (value) =>
      `must be "${value}" and a name in lower-case latin letters`,
    badLevel: () => "must be a number from 1 to 4",
    badParagraphs: () => "must be a list of lists of sentences",
    factsKind: () => 'must be "true", "mixed" or "fiction"',
    badSource: () => "needs a title and an https address",
    unknownField: (value) => `unknown field "${value}"`,
    keyCase: (value) => `"${value}" must be written in lower case`,
    noSources: () => "a true story needs at least one source",
    reservedName: (value) => `the name "${value}" is reserved`,
    noStress: (value) => `no stress mark in "${value}"`,
    noStressInLemma: (value) => `no stress mark in the base form "${value}"`,
    undescribed: (value) => `"${value}" is not described in words`,
    noSay: (value) => `"${value}" needs say: the number written in words`,
    notInSentence: (value) => `"${value}" is not in this sentence`,
    unused: (value) => `"${value}" is not used`,
  },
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
      "Every word of the title and sentences, in exactly the form used in the text, in lower case. Words of definitions can also be clicked if they are described.",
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
  prompt: ({ target, targetCode, level, topic, rules, example }) =>
    `Write a short reading for learning this language: ${target}. Write the translations and descriptions in English.

Topic: ${topic}
Level: ${level} (on a scale from 1 to 4)
Length: 120–150 words, short sentences, a gripping story with a twist.

Return the answer as a JSON file to download, named like the “id”, e.g. en-${targetCode}-kot.json. If you cannot create a file, answer with a single JSON block only. The content must have exactly the same format as the example at the end.

Rules:
${[
  "Describe every word of the title and sentences in “words”, also short and repeated ones. The key is exactly the form used in the text, in lower case.",
  "Every inflected form is a separate key. If the text had “cat”, “cats” and “cat's”, all three would need a description.",
  "Do not describe words used only in “def”. I will ask for them separately.",
  "One entry in a paragraph is one sentence. Do not join several sentences in one entry. Divide the text into 3–5 paragraphs.",
  "“def” is an explanation in very simple words in the language of the text, and “tr” is the English translation of that form in this context.",
  "Add “def” to every word that can be explained simply. Explain prepositions and conjunctions with a short example.",
  "Add “lemma” when the base form differs from the form in the text.",
  "Add “say” to numbers and abbreviations: the words to read aloud, in the form that fits the sentence.",
  "When a word has a different meaning in one sentence, give that sentence its own “words” with that word.",
  "In “facts” say what is true and what is fiction. For a true story set “kind” to “true” or “mixed” and give real sources (title, https url). Do not invent sources.",
  "“reviewed” is false.",
  ...rules,
  "Before answering, go through the text word by word and check that every form has its key in “words”.",
]
  .map((rule) => `- ${rule}`)
  .join("\n")}

Example:
${example}`,
};
