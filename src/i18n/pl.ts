import type { ProblemCode } from "../content/problems.ts";

export const pl = {
  tagline:
    "Darmowa nauka języków przez czytanie. Bez kont, reklam i śledzenia.",
  listTitle: "Czytanki",
  wordsTitle: "Moje słowa",
  helpTitle: "Jak czytać",
  createTitle: "Własna czytanka",
  sourceLanguage: "Mój język",
  targetLanguage: "Uczę się",
  mainNavigation: "Menu główne",
  skipToContent: "Przejdź do treści",
  loading: "Wczytywanie…",
  notFoundTitle: "Nie ma takiej strony",
  notFoundText: "Adres jest nieprawidłowy albo czytanka została usunięta.",
  errorTitle: "Coś poszło nie tak",
  errorText:
    "Nie udało się wczytać strony. Sprawdź połączenie i spróbuj ponownie.",
  reload: "Spróbuj ponownie",
  backToList: "Wszystkie czytanki",
  emptyList: "Nie ma jeszcze czytanek w tym języku.",
  levels: {
    1: "1 · najłatwiejszy",
    2: "2 · łatwy",
    3: "3 · średni",
    4: "4 · trudniejszy",
  },
  aiGenerated: "Wygenerowane przez AI",
  verified: "Zweryfikowane",
  readingSettings: "Ustawienia czytania",
  stressMarks: "Akcenty",
  definitionsFirst: "Najpierw definicja",
  sentenceTranslations: "Tłumaczenie zdań",
  hintDefinition:
    "Najedź na słowo albo je dotknij, żeby zobaczyć objaśnienie prostymi słowami. Tłumaczenie odsłoni przycisk z kodem języka.",
  hintTranslation:
    "Najedź na słowo albo je dotknij, żeby zobaczyć tłumaczenie.",
  hintKeyboard:
    "Na klawiaturze: strzałki zmieniają słowo, Enter otwiera dymek.",
  readWords: "Czytaj słowa",
  readAll: "Czytaj całość",
  stop: "Stop",
  voice: "Głos",
  rate: "Tempo",
  rates: {
    0.4: "bardzo wolno",
    0.55: "wolno",
    0.7: "spokojnie",
    0.85: "szybciej",
    1: "normalnie",
  },
  speechUnsupported: "Ta przeglądarka nie obsługuje czytania na głos.",
  noVoice: (language: string) =>
    `Nie znaleziono głosu dla języka: ${language}. Możesz czytać dalej bez dźwięku.`,
  noVoiceHelp: "Jak dodać głos?",
  back: "Wróć",
  showTranslation: "Pokaż tłumaczenie",
  close: "Zamknij",
  sayWord: "Słowo",
  sayDefinition: "Definicja",
  readSentence: "Odczytaj zdanie",
  sayPrefix: "Odczytaj",
  translateSentence: "Przetłumacz zdanie",
  hideSentenceTranslation: "Ukryj tłumaczenie zdania",
  baseForm: "od:",
  noDescription: "Brak opisu tego słowa.",
  saveWord: "Zapisz słowo",
  unsaveWord: "Usuń z moich słów",
  read: "Przeczytane",
  markRead: "Oznacz jako przeczytane",
  markUnread: "Oznacz jako nieprzeczytane",
  wordsIntro:
    "Zakryj definicje i tłumaczenia, żeby się sprawdzić. Przy każdym słowie możesz je odsłonić osobno.",
  wordsEmpty:
    "Nie masz jeszcze zapisanych słów w tym języku. Kliknij słowo w czytance i wybierz gwiazdkę.",
  wordDefinitions: "Definicje",
  wordTranslations: "Tłumaczenia",
  wordDefinition: "Definicja",
  wordTranslation: "Tłumaczenie",
  remove: "Usuń",
  removed: "Usunięto:",
  undo: "Cofnij",
  storageProblems: {
    blocked:
      "Przeglądarka nie pozwala zapisywać danych. Zmiany znikną po zamknięciu lub odświeżeniu strony.",
    full: "Brak miejsca w pamięci przeglądarki. Ostatnie zmiany znikną po zamknięciu lub odświeżeniu strony. Usuń niepotrzebne czytanki lub słowa, żeby zwolnić miejsce.",
    newer:
      "Dane zapisała nowsza wersja czytli. Odśwież stronę, żeby ją wczytać. Do tego czasu zmiany nie są zapisywane.",
  },
  factsTitle: "Co jest prawdą?",
  sources: "Źródła:",
  helpIntro:
    "Wymowa jest zapisana polskimi literami i uproszczona. Najlepiej połączyć ją ze słuchaniem.",
  voiceHelpTitle: "Czytanie na głos",
  voiceHelp: [
    "Czytli korzysta z głosu przeglądarki lub systemu. Głos i tempo zmienisz nad tekstem.",
    "Część głosów (np. Google w Chrome) działa przez internet: przeglądarka wysyła wtedy czytany tekst do ich dostawcy.",
    "Windows, macOS, Android i iOS: dodaj język w ustawieniach mowy lub zamiany tekstu na mowę.",
    "Linux: Chrome ma zwykle własne głosy, a Firefox potrzebuje programu speech-dispatcher i głosu, np. RHVoice.",
  ],
  dataHelpTitle: "Twoje dane",
  dataHelp: [
    "Ustawienia, przeczytane i własne czytanki oraz zapisane słowa są tylko w tej przeglądarce. Czytli nigdzie ich nie wysyła.",
    "Znikną, gdy wyczyścisz dane przeglądarki. Safari może je też usunąć, gdy długo nie odwiedzasz strony.",
  ],
  ownMissingTitle: "Nie masz tej czytanki",
  ownMissingText:
    "Własne czytanki są zapisane tylko w przeglądarce, w której je dodano. Tej nie dodano tutaj albo została usunięta.",
  ownReadings: "Twoje czytanki",
  builtInReadings: "Gotowe czytanki",
  addTitle: "Dodaj czytankę",
  addSteps:
    "Wklej odpowiedź AI albo przeciągnij tutaj plik z dysku. Czytanka zostanie zapisana tylko w tej przeglądarce.",
  addField: "Czytanka w formacie JSON",
  chooseFile: "lub plik:",
  checkAndSave: "Sprawdź i zapisz",
  oneFile: "Dodaj jeden plik naraz.",
  fileFailed: "Nie udało się odczytać pliku.",
  sameName: (title: string) =>
    `Masz już czytankę o tej samej nazwie co „${title}”. Zastąpić ją czy zachować obie?`,
  replace: "Zastąp",
  keepBoth: "Zachowaj obie",
  errorsTitle: "Nie można zapisać tej czytanki",
  errorsText: "Skopiuj wiadomość do AI, a potem wklej tu poprawioną odpowiedź.",
  readyTitle: "Czytankę można już zapisać",
  save: "Zapisz",
  missingInText: (words: string[]) =>
    `Brakuje opisu słów z tekstu (${words.length}): ${words.join(", ")}.`,
  missingInDefinitions: (count: number) =>
    `Słowa użyte tylko w definicjach nie mają tłumaczenia (${count}). Bez niego nie można ich kliknąć.`,
  missingSteps:
    "AI może to uzupełnić: skopiuj prośbę do tego samego czatu i wklej tu odpowiedź albo przeciągnij tu plik. Ten krok możesz pominąć.",
  nothingChanged: "Ta odpowiedź niczego nie zmieniła.",
  copyCorrections: "Kopiuj prośbę o poprawki",
  correctionsField: "Odpowiedź AI z poprawkami",
  addCorrections: "Dołącz poprawki",
  correctionsRequest: (options: {
    title: string;
    inText: string[];
    inDefinitions: string[];
    stress: string[];
    rules: string[];
  }) => {
    const { title, inText, inDefinitions, stress, rules } = options;
    const hasWords = inText.length + inDefinitions.length > 0;
    const format = [
      hasWords &&
        `"words": {"forma z listy": {"tr": "polskie tłumaczenie tej formy", "lemma": "forma podstawowa"}}`,
      stress.length > 0 && `"stress": ["słowo ze znakiem akcentu"]`,
    ].filter(Boolean);
    return [
      `Czytanka „${title}” wymaga poprawek. Nie odsyłaj jej całej. Zwróć plik JSON do pobrania z samymi poprawkami, a jeśli nie możesz utworzyć pliku, jeden blok JSON. Format:`,
      `{${format.join(", ")}}`,
      hasWords &&
        `W „words” opisz każde słowo z list poniżej. Klucze przepisz dokładnie, litera po literze. Pomiń „lemma”, gdy jest taka sama jak klucz.`,
      rules.map((rule) => `- ${rule}`).join("\n"),
      inText.length > 0 &&
        `Słowa z tekstu do „words” (dodaj też „def”: objaśnienie prostymi słowami w języku tekstu):\n${inText.join("\n")}`,
      inDefinitions.length > 0 &&
        `Słowa z definicji do „words” (bez „def”):\n${inDefinitions.join("\n")}`,
      stress.length > 0 &&
        `Słowa bez znaku akcentu. Wypisz je wszystkie w „stress” z poprawnie zaznaczonym akcentem:\n${stress.join("\n")}`,
    ]
      .filter(Boolean)
      .join("\n\n");
  },
  warningsTitle: "Czytanka ma drobne braki",
  warningsText: "Możesz ją zapisać mimo to albo poprosić AI o poprawki.",
  saveAnyway: "Zapisz mimo to",
  copyFixRequest: "Kopiuj wiadomość do AI",
  fixRequest: (list: string[]) =>
    `W czytance są błędy. Popraw je i zwróć całą poprawioną czytankę jako plik JSON do pobrania, a jeśli nie możesz utworzyć pliku, jako jeden blok JSON. Niczego nie skracaj. Nie zmieniaj niczego innego.

Błędy:
${list.map((line) => `- ${line}`).join("\n")}`,
  saveProblems: {
    blocked:
      "Przeglądarka nie pozwala zapisywać danych, więc czytanka nie została zapisana.",
    full: "Brak miejsca w pamięci przeglądarki, więc czytanka nie została zapisana. Usuń niepotrzebne czytanki lub słowa i spróbuj ponownie.",
    newer:
      "Dane zapisała nowsza wersja czytli. Skopiuj tekst, odśwież stronę i spróbuj ponownie.",
  },
  problemTitle: "tytuł",
  problemSentence: (paragraph: number, sentence: number) =>
    `akapit ${paragraph}, zdanie ${sentence}`,
  problemDefinition: (word: string) => `definicja słowa „${word}”`,
  problems: {
    noJson: () => "nie znaleziono JSON-a (tekstu w nawiasach { })",
    badJson: (value: string) => `nieprawidłowy JSON: ${value}`,
    tooLong: (value: string) => `tekst jest za długi, limit to ${value} znaków`,
    onlyWords: () =>
      "to same poprawki, a nie ma czytanki, do której można je dołączyć. Najpierw dodaj całą czytankę",
    notObject: () => "musi być obiektem",
    noTranslation: () => "brakuje tłumaczenia (tr)",
    noText: () => "brakuje tekstu (text)",
    emptyField: (value: string) => `${value} musi być niepustym tekstem`,
    missing: () => "brakuje tekstu",
    notList: () => "musi być listą",
    textList: () => "musi być listą tekstów",
    notBoolean: () => "musi mieć wartość true lub false",
    format: (value: string) => `musi mieć wartość ${value}`,
    unknownLanguage: () => "nieznany język",
    badId: (value: string) =>
      `musi zaczynać się od „${value}”, a dalej mieć nazwę z małych liter łacińskich bez znaków diakrytycznych, cyfr i łączników`,
    badLevel: () => "musi być liczbą od 1 do 4",
    badParagraphs: () => "musi być listą akapitów, a akapit listą zdań",
    factsKind: () => "musi mieć wartość true, mixed lub fiction (jako tekst)",
    badSource: () => "źródło musi mieć tytuł (title) i adres https (url)",
    unknownField: (value: string) => `nieznane pole „${value}”`,
    keyCase: (value: string) =>
      `klucz „${value}” musi być zapisany małymi literami`,
    noSources: () => "prawdziwa historia powinna mieć co najmniej jedno źródło",
    reservedName: (value: string) => `nazwa „${value}” jest zarezerwowana`,
    noStress: (value: string) => `brakuje znaku akcentu w „${value}”`,
    noStressInLemma: (value: string) =>
      `brakuje znaku akcentu w formie podstawowej „${value}”`,
    undescribed: (value: string) => `słowo „${value}” nie jest opisane w words`,
    noSay: (value: string) =>
      `„${value}” wymaga pola say: liczby zapisanej słownie`,
    notInSentence: (value: string) => `słowa „${value}” nie ma w tym zdaniu`,
    unused: (value: string) => `słowo „${value}” nie jest używane`,
  } satisfies Record<ProblemCode, (value: string) => string>,
  createIntro:
    "Czytanka to jeden plik JSON dla jednej pary języków. Zawiera wszystko, czego potrzebuje czytelnik: tekst, tłumaczenia i objaśnienie każdego słowa. Nie trzeba pisać go ręcznie, możesz poprosić o to dowolny czat AI.",
  promptTitle: "Prompt dla AI",
  promptSteps:
    "Wybierz poziom, wpisz temat, skopiuj prompt i wklej go do czatu AI. Przeczytaj wynik krytycznie: AI popełnia błędy.",
  level: "Poziom",
  topic: "Temat",
  topicPlaceholder: "np. zagubiony klucz",
  topicDefault: "dowolny, ciekawy",
  copy: "Kopiuj prompt",
  copied: "Skopiowano",
  copyFailed: "Nie udało się skopiować. Zaznacz tekst i skopiuj go ręcznie.",
  formatTitle: "Format pliku",
  exampleTitle: "Najmniejszy pełny przykład",
  formatFields: [
    ["format", "Wersja formatu, zawsze 1."],
    [
      "id",
      "Język tłumaczenia, język tekstu i nazwa małymi literami bez polskich znaków.",
    ],
    ["source, target", "Kod języka tłumaczenia i kod języka tekstu."],
    ["level", "Poziom od 1 (najłatwiejszy) do 4."],
    ["reviewed", "Czy tekst sprawdził człowiek. Dla tekstu z AI: false."],
    ["title", "Tytuł (text) i jego tłumaczenie (tr)."],
    ["description", "Krótki opis na liście, bez zdradzania zakończenia."],
    ["paragraphs", "Lista akapitów. Akapit to lista zdań z text i tr."],
    [
      "words",
      "Każde słowo z tytułu i zdań, dokładnie w takiej formie jak w tekście, małymi literami. Opisane słowa z definicji też można kliknąć.",
    ],
    ["words → tr", "Tłumaczenie. Wymagane."],
    [
      "words → def",
      "Objaśnienie prostymi słowami w języku tekstu. Pomiń je tylko wtedy, gdy słowa nie da się prosto objaśnić.",
    ],
    ["words → lemma", "Forma podstawowa, jeśli jest inna niż w tekście."],
    ["words → say", "Liczba lub skrót zapisane słownie, do czytania na głos."],
    [
      "words → pron",
      "Zapis pomocniczy, gdy słowo wymawia się inaczej, niż wskazuje pisownia.",
    ],
    [
      "words w zdaniu",
      "Gdy słowo znaczy w jednym zdaniu coś innego, dodaj „words” do tego zdania.",
    ],
    [
      "facts",
      "Co jest prawdą, a co fikcją. kind: true, mixed lub fiction. Prawdziwa historia wymaga źródeł z adresem https.",
    ],
  ],
  prompt: (options: {
    target: string;
    targetCode: string;
    level: string;
    topic: string;
    rules: string[];
    example: string;
  }) => `Napisz krótką czytankę do nauki języka: ${options.target}. Tłumaczenia i opisy napisz po polsku.

Temat: ${options.topic}
Poziom: ${options.level} (w skali od 1 do 4)
Długość: 120–150 słów, krótkie zdania, wciągająca historia z puentą.

Zwróć odpowiedź jako plik JSON do pobrania, nazwany tak jak „id”, np. pl-${options.targetCode}-kot.json. Jeśli nie możesz utworzyć pliku, odpowiedz tylko jednym blokiem JSON. Zawartość ma mieć dokładnie taki format jak przykład na końcu.

Zasady:
${[
  "Opisz w „words” każde słowo z tytułu i zdań, także krótkie i powtarzające się. Klucz to forma dokładnie taka jak w tekście, małymi literami.",
  "Każda odmieniona forma to osobny klucz. Gdyby w tekście były „kot”, „kota” i „koty”, trzeba opisać wszystkie trzy.",
  "Słów użytych tylko w „def” nie opisuj. Poproszę o nie osobno.",
  "Jeden wpis w akapicie to jedno zdanie. Nie łącz kilku zdań w jeden wpis. Podziel tekst na 3–5 akapitów.",
  "„def” to objaśnienie bardzo prostymi słowami w języku tekstu, a „tr” to polskie tłumaczenie tej formy w tym kontekście.",
  "Dodaj „def” do każdego słowa, które da się prosto objaśnić. Przyimki i spójniki objaśniaj krótkim przykładem.",
  "Dodaj „lemma”, gdy forma podstawowa jest inna niż forma w tekście.",
  "Do liczb i skrótów dodaj „say”: zapis słowny w formie pasującej do zdania.",
  "Gdy słowo ma w jednym zdaniu inne znaczenie niż zwykle, dodaj do tego zdania własne „words” z tym słowem.",
  "W „facts” napisz, co jest prawdą, a co fikcją. Dla prawdziwej historii ustaw „kind” na „true” lub „mixed” i podaj prawdziwe źródła (title, url z https). Nie wymyślaj źródeł.",
  "„reviewed” ma wartość false.",
  ...options.rules,
  "Przed odpowiedzią przejdź tekst słowo po słowie i sprawdź, czy każda forma ma swój klucz w „words”.",
]
  .map((rule) => `- ${rule}`)
  .join("\n")}

Przykład:
${options.example}`,
};
