import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../App.tsx";
import type { SavedWord } from "./data.ts";

/** Like opening the address in a new tab. */
async function open(path: string) {
  cleanup();
  window.history.replaceState(null, "", path);
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("heading", { level: 1 });
  return user;
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });

async function save(user: ReturnType<typeof userEvent.setup>, word: string) {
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
      "stacji",
      "Ме́сто, где стои́т по́езд.",
      "Wiktor stoi na stacji metra.",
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
    ];
    store("words", Object.fromEntries(words.map((word) => [word.id, word])));
    await open("/pl/it/words/");
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["Il gatto nero Moja historia", "La mia storia Moja historia"]);
    expect(screen.queryByText("altro")).not.toBeInTheDocument();
  });

  it("keeps words of a reading that no longer exists", async () => {
    store("words", { a: savedWord({}), b: { id: "b", text: 5 } });
    await open("/pl/it/words/");
    expect(screen.getByText("gatto")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "La mia storia" }),
    ).not.toBeInTheDocument();
  });

  it("hides meanings and reveals them one by one", async () => {
    store("words", {
      a: savedWord({}),
      b: savedWord({ id: "b", text: "cane", tr: "pies" }),
    });
    const user = await open("/pl/it/words/");
    await user.click(button("Zakryj znaczenia"));
    expect(screen.queryByText("kot")).not.toBeInTheDocument();
    await user.click(button("Pokaż znaczenie: gatto"));
    expect(screen.getByText("kot")).toBeInTheDocument();
    expect(screen.queryByText("pies")).not.toBeInTheDocument();
  });

  it("deletes a word and can undo it", async () => {
    store("words", { a: savedWord({}) });
    const user = await open("/pl/it/words/");
    await user.click(button("Usuń: gatto"));
    expect(screen.queryByText("Ho un gatto.")).not.toBeInTheDocument();
    expect(button("Cofnij")).toHaveFocus();
    await user.click(button("Cofnij"));
    expect(screen.getByText("Ho un gatto.")).toBeInTheDocument();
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
});
