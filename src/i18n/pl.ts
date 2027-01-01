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
  saySentence: "Zdanie",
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
    "Nie masz jeszcze zapisanych słów w tym języku. Kliknij słowo w czytance i wybierz „Zapisz słowo”.",
  wordDefinitions: "Definicje",
  wordTranslations: "Tłumaczenia",
  wordDefinition: "Definicja",
  wordTranslation: "Tłumaczenie",
  removeWord: "Usuń",
  wordRemoved: "Usunięto:",
  undo: "Cofnij",
  storageProblems: {
    blocked:
      "Przeglądarka nie pozwala zapisywać danych. Zmiany znikną po zamknięciu lub odświeżeniu strony.",
    full: "Brak miejsca w pamięci przeglądarki. Ostatnie zmiany znikną po zamknięciu lub odświeżeniu strony. Usuń niepotrzebne słowa, żeby zwolnić miejsce.",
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
    "Ustawienia, przeczytane czytanki i zapisane słowa są tylko w tej przeglądarce. Czytli nigdzie ich nie wysyła.",
    "Znikną, gdy wyczyścisz dane przeglądarki. Safari może je też usunąć, gdy długo nie odwiedzasz strony.",
  ],
  createNotice:
    "Ta funkcja nie jest jeszcze dostępna. Nie można jeszcze wczytać własnej czytanki, ale możesz już poznać format i przygotować tekst.",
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
      "Każde słowo z tytułu, zdań i definicji, dokładnie w takiej formie jak w tekście, małymi literami.",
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
    level: string;
    topic: string;
    rules: string[];
    example: string;
  }) => `Napisz krótką czytankę do nauki języka: ${options.target}. Tłumaczenia i opisy napisz po polsku.

Temat: ${options.topic}
Poziom: ${options.level} (w skali od 1 do 4)
Długość: 120–150 słów, krótkie zdania, wciągająca historia z puentą.

Odpowiedz tylko jednym blokiem JSON, dokładnie w takim formacie jak przykład na końcu.

Zasady:
${[
  "Opisz w „words” każde słowo z tytułu, zdań i definicji. Klucz to forma z tekstu, małymi literami.",
  "„def” to objaśnienie bardzo prostymi słowami w języku tekstu, a „tr” to polskie tłumaczenie tej formy w tym kontekście.",
  "Dodaj „def” do każdego słowa, które da się prosto objaśnić. Przyimki i spójniki objaśniaj krótkim przykładem.",
  "Dodaj „lemma”, gdy forma podstawowa jest inna niż forma w tekście.",
  "Do liczb i skrótów dodaj „say”: zapis słowny w formie pasującej do zdania.",
  "Gdy słowo ma w jednym zdaniu inne znaczenie niż zwykle, dodaj do tego zdania własne „words” z tym słowem.",
  "W „facts” napisz, co jest prawdą, a co fikcją. Dla prawdziwej historii ustaw „kind” na „true” lub „mixed” i podaj prawdziwe źródła (title, url z https). Nie wymyślaj źródeł.",
  "„reviewed” ma wartość false.",
  ...options.rules,
]
  .map((rule) => `- ${rule}`)
  .join("\n")}

Przykład:
${options.example}`,
};
