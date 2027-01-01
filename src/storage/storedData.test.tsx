import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openApp as open } from "../test/app.tsx";
import { stubSpeech } from "../test/speech.ts";
import type { SavedWord } from "./data.ts";

const button = (name: string | RegExp) => screen.getByRole("button", { name });

async function save(user: UserEvent, word: string) {
  await user.click(screen.getAllByRole("button", { name: word })[0]!);
  await user.click(button(/Zapisz słowo/));
  await user.keyboard("{Escape}");
}

const store = (key: string, data: unknown) =>
  localStorage.setItem(`czytli.${key}`, JSON.stringify({ version: 1, data }));

const savedWord = (change: Partial<SavedWord>): SavedWord => ({
  id: "pl-it-moja/gatto/kot",
  updatedAt: "2027-01-01T00:00:00.000Z",
  source: "pl",
  target: "it",
  readingId: "pl-it-moja",
  readingTitle: "La mia storia",
  readingTitleTr: "Moja historia",
  text: "gatto",
  tr: "kot",
  sentence: "Ho un gatto.",
  ...change,
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("settings", () => {
  it("are kept after the page is reloaded", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(button("Najpierw definicja"));
    await open("/pl/ru/klucz/");
    expect(button("Najpierw definicja")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("include the voice and speed", async () => {
    stubSpeech([
      { name: "Google русский", lang: "ru-RU" },
      { name: "Milena", lang: "ru-RU" },
    ]);
    const user = await open("/pl/ru/klucz/");
    const other = screen
      .getAllByRole<HTMLOptionElement>("option", { name: /ru-RU/ })
      .find((option) => !option.selected)!;
    await user.selectOptions(screen.getByLabelText("Głos"), other);
    await user.selectOptions(screen.getByLabelText("Tempo"), "wolno");
    await open("/pl/ru/klucz/");
    expect(screen.getByLabelText("Głos")).toHaveValue(other.value);
    expect(screen.getByLabelText("Tempo")).toHaveDisplayValue("wolno");
  });

  it("fall back to the defaults where the saved ones are damaged", async () => {
    store("settings", {
      value: { stressMarks: "x", sentenceTranslations: true },
    });
    await open("/pl/ru/klucz/");
    expect(button("Akcenty")).toHaveAttribute("aria-pressed", "true");
    expect(button("Tłumaczenie zdań")).toHaveAttribute("aria-pressed", "true");
  });
});

describe("finished readings", () => {
  it("are marked at the end of the text and shown on the list", async () => {
    let user = await open("/pl/ru/klucz/");
    await user.click(button("Oznacz jako przeczytane"));
    user = await open("/pl/ru/");
    expect(screen.getAllByText(/✓ Przeczytane/)).toHaveLength(1);
    await user.click(screen.getByRole("link", { name: "Ключ" }));
    await user.click(
      await screen.findByRole("button", { name: "Oznacz jako nieprzeczytane" }),
    );
    await open("/pl/ru/");
    expect(screen.queryByText(/✓ Przeczytane/)).not.toBeInTheDocument();
  });
});

describe("my words", () => {
  it("says how to save a word when there are none", async () => {
    await open("/pl/ru/words/");
    expect(screen.getByText(/Nie masz jeszcze/)).toBeInTheDocument();
  });

  it("shows a saved word with its reading and sentence", async () => {
    const user = await open("/pl/ru/klucz/");
    await save(user, "ста́нции");
    await user.click(screen.getByRole("link", { name: "Moje słowa" }));
    const group = (
      await screen.findByRole("heading", { level: 2, name: "Ключ Klucz" })
    ).closest("section")!;
    for (const text of [
      "ста́нции",
      "[stancyi]",
      "Ме́сто, где стои́т по́езд.",
      "„Ви́ктор стои́т на ста́нции метро́.”",
    ]) {
      expect(group).toHaveTextContent(text);
    }
    expect(within(group).getByRole("link", { name: "Ключ" })).toHaveAttribute(
      "href",
      "/pl/ru/klucz/",
    );
  });

  it("saves a word of a definition, and removes it in the bubble", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(screen.getAllByRole("button", { name: "ста́нции" })[0]!);
    await user.click(button("Ме́сто"));
    await user.click(button(/Zapisz słowo/));
    const [word] = Object.values<SavedWord>(
      JSON.parse(localStorage.getItem("czytli.words")!).data,
    );
    expect(word).toMatchObject({
      text: "Ме́сто",
      sentence: "Ме́сто, где стои́т по́езд.",
    });
    expect(word).not.toHaveProperty("sentenceTr");
    await user.click(button(/Usuń z moich słów/));
    expect(JSON.parse(localStorage.getItem("czytli.words")!).data).toEqual({});
  });

  it("highlights saved words in the text, only with the saved meaning", async () => {
    let user = await open("/pl/ru/klucz/");
    await save(user, "Идёт");
    user = await open("/pl/ru/klucz/");
    const [snowing] = screen.getAllByRole("button", { name: "Идёт" });
    expect(snowing).toHaveClass("saved");
    // The same form, but about a train.
    expect(screen.getAllByRole("button", { name: "идёт" })[0]).not.toHaveClass(
      "saved",
    );
    await user.click(snowing!);
    await user.click(button(/Usuń z moich słów/));
    expect(snowing).not.toHaveClass("saved");
  });

  it("groups words by reading, the last used first", async () => {
    const words = [
      savedWord({}),
      savedWord({
        id: "b",
        text: "cane",
        readingId: "pl-it-czarny-kot",
        readingTitle: "Il gatto nero",
        updatedAt: "2027-01-02T00:00:00.000Z",
      }),
      savedWord({ id: "c", text: "casa" }),
      savedWord({ id: "d", source: "en", text: "altro" }),
      savedWord({ id: "e", target: "ru", text: "кот" }),
    ];
    store("words", Object.fromEntries(words.map((word) => [word.id, word])));
    await open("/pl/it/words/");
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["Il gatto nero Moja historia", "La mia storia Moja historia"]);
    expect(screen.queryByText("altro")).not.toBeInTheDocument();
    expect(screen.queryByText("кот")).not.toBeInTheDocument();
  });

  it("lists words of one reading in the order of saving", async () => {
    store("words", {
      b: savedWord({
        id: "b",
        text: "secondo",
        updatedAt: "2027-01-02T00:00:00.000Z",
      }),
      a: savedWord({ id: "a", text: "primo" }),
    });
    await open("/pl/it/words/");
    expect(
      screen
        .getAllByRole("button", { name: /^Usuń: / })
        .map((element) => element.getAttribute("aria-label")),
    ).toEqual(["Usuń: primo", "Usuń: secondo"]);
  });

  it("keeps words of a reading that no longer exists", async () => {
    store("words", { a: savedWord({}), b: { id: "b", text: 5 } });
    await open("/pl/it/words/");
    expect(screen.getByText("gatto")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "La mia storia" }),
    ).not.toBeInTheDocument();
  });

  it("shows the definition, and the translation only on request", async () => {
    store("words", {
      a: savedWord({ def: "Un animale.", sentenceTr: "Mam kota." }),
      b: savedWord({ id: "b", text: "cane", tr: "pies" }),
    });
    const user = await open("/pl/it/words/");
    expect(screen.getByText("Un animale.")).toBeInTheDocument();
    expect(screen.queryByText("kot")).not.toBeInTheDocument();
    expect(screen.queryByText("Mam kota.")).not.toBeInTheDocument();
    await user.click(button("Tłumaczenie: gatto"));
    expect(screen.getByText("kot")).toBeInTheDocument();
    expect(screen.queryByText("pies")).not.toBeInTheDocument();
    await user.click(button("Tłumaczenie: gatto"));
    expect(screen.queryByText("kot")).not.toBeInTheDocument();
  });

  it("shows or hides each part for all words, and remembers it", async () => {
    store("words", {
      a: savedWord({ def: "Un animale." }),
      b: savedWord({ id: "b", text: "cane", tr: "pies" }),
    });
    let user = await open("/pl/it/words/");
    await user.click(button("Tłumaczenia"));
    await user.click(button("Definicje"));
    user = await open("/pl/it/words/");
    expect(screen.getByText("kot")).toBeInTheDocument();
    expect(screen.getByText("pies")).toBeInTheDocument();
    expect(screen.queryByText("Un animale.")).not.toBeInTheDocument();
    await user.click(button("Definicja: gatto"));
    expect(screen.getByText("Un animale.")).toBeInTheDocument();
    // Nothing to reveal where there is no definition.
    expect(
      screen.queryByRole("button", { name: "Definicja: cane" }),
    ).not.toBeInTheDocument();
  });

  it("hides revealed parts again after a switch is used", async () => {
    store("words", { a: savedWord({}) });
    const user = await open("/pl/it/words/");
    await user.click(button("Tłumaczenie: gatto"));
    await user.click(button("Tłumaczenia"));
    expect(screen.getByText("kot")).toBeInTheDocument();
    await user.click(button("Tłumaczenia"));
    expect(screen.queryByText("kot")).not.toBeInTheDocument();
  });

  it("hides stress marks when they are turned off", async () => {
    const word = savedWord({
      target: "ru",
      text: "ко́шка",
      def: "Э́то живо́тное.",
      sentence: "Ко́шка спит.",
    });
    store("words", { a: word });
    store("settings", { value: { stressMarks: false } });
    await open("/pl/ru/words/");
    for (const text of ["кошка", "Это животное.", "„Кошка спит.”"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  it("reads one word or all of them aloud, numbers in words", async () => {
    const spoken = stubSpeech([{ name: "Alice", lang: "it-IT" }]);
    store("words", {
      a: savedWord({}),
      b: savedWord({
        id: "b",
        text: "1911",
        say: "millenovecentoundici",
        updatedAt: "2027-01-02T00:00:00.000Z",
      }),
    });
    const user = await open("/pl/it/words/");
    await user.click(button("Odczytaj: gatto"));
    await user.click(button(/Czytaj słowa/));
    expect(spoken.map(({ text }) => text)).toEqual([
      "gatto",
      "gatto",
      "millenovecentoundici",
    ]);
    await user.click(button(/Stop/));
    expect(button(/Stop/)).toBeDisabled();
  });

  it("has no reading buttons without a voice, and says why", async () => {
    store("words", { a: savedWord({}) });
    await open("/pl/it/words/");
    expect(screen.getByText(/nie obsługuje czytania/)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Odczytaj|Czytaj/ }),
    ).not.toBeInTheDocument();
  });

  it("does not offer to undo after the language changes", async () => {
    store("words", { a: savedWord({}) });
    const user = await open("/pl/it/words/");
    await user.click(button("Usuń: gatto"));
    await user.selectOptions(screen.getByLabelText("Uczę się"), "ru");
    await waitFor(() => expect(location.pathname).toBe("/pl/ru/words/"));
    expect(
      screen.queryByRole("button", { name: "Cofnij" }),
    ).not.toBeInTheDocument();
  });

  it("deletes a word and can undo it", async () => {
    store("words", { a: savedWord({}) });
    const user = await open("/pl/it/words/");
    await user.click(button("Usuń: gatto"));
    expect(screen.queryByText("„Ho un gatto.”")).not.toBeInTheDocument();
    expect(button("Cofnij")).toHaveFocus();
    await user.click(button("Cofnij"));
    expect(screen.getByText("„Ho un gatto.”")).toBeInTheDocument();
  });
});

describe("storage problems", () => {
  it("are explained, and the change still works", async () => {
    const user = await open("/pl/ru/klucz/");
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("no", "QuotaExceededError");
      });
    await user.click(button("Oznacz jako przeczytane"));
    expect(screen.getByRole("alert")).toHaveTextContent(/Brak miejsca/);
    expect(screen.getByText("✓ Przeczytane")).toBeInTheDocument();
    setItem.mockRestore();
    await user.click(button("Oznacz jako nieprzeczytane"));
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });
  it("say when the browser blocks saving", async () => {
    const user = await open("/pl/ru/klucz/");
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("no", "SecurityError");
      });
    await user.click(button("Oznacz jako przeczytane"));
    expect(screen.getByRole("alert")).toHaveTextContent(/nie pozwala/);
    // Saving again leaves nothing unsaved for the next test.
    setItem.mockRestore();
    await user.click(button("Oznacz jako nieprzeczytane"));
  });
});
