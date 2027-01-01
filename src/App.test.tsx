import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { openApp as open } from "./test/app.tsx";
import { stubSpeech } from "./test/speech.ts";

const RUSSIAN_VOICE = { name: "Google русский", lang: "ru-RU" };

const word = (name: string, index = 0) =>
  screen.getAllByRole("button", { name })[index]!;

describe("navigation", () => {
  it("opens the list in the visitor's language", async () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
    await open("/");
    expect(window.location.pathname).toBe("/pl/ru/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Czytanki",
    );
  });

  it("lists readings and opens one", async () => {
    const user = await open("/pl/ru/");
    await user.click(screen.getByRole("link", { name: "Ключ" }));
    await screen.findByRole("link", { name: /Wszystkie czytanki/ });
    expect(window.location.pathname).toBe("/pl/ru/klucz/");
    expect(document.title).toBe("Ключ (Klucz) · czytli");
  });

  it("keeps the reading when the interface language changes", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.selectOptions(screen.getByLabelText("Mój język"), "en");
    expect(await screen.findByText(/The Key · 1/)).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });

  it("falls back to the list when the other language lacks the reading", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.selectOptions(screen.getByLabelText("Uczę się"), "it");
    expect(
      await screen.findByRole("link", { name: "Il gatto nero" }),
    ).toBeInTheDocument();
  });

  it.each(["/pl/ru/nie-ma/", "/xx/ru/", "/pl/xx/", "/a/b/c/d"])(
    "shows a message at the unknown address %s",
    async (path) => {
      vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl"]);
      await open(path);
      expect(
        screen.getByRole("heading", { name: "Nie ma takiej strony" }),
      ).toBeInTheDocument();
    },
  );
});

describe("word bubble", () => {
  it("previews the definition on hover, without the translation", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.hover(word("ста́нции"));
    const bubble = await screen.findByRole("tooltip");
    expect(bubble).toHaveTextContent("Ме́сто, где стои́т по́езд.");
    expect(bubble).toHaveTextContent("[stancyi]");
    expect(bubble).not.toHaveTextContent("stacji");
    await user.unhover(word("ста́нции"));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("reveals the translation and base form on request", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(word("ста́нции"));
    const bubble = screen.getByRole("dialog");
    expect(bubble).not.toHaveTextContent("stacji");
    await user.click(within(bubble).getByRole("button", { name: /^PL/ }));
    expect(bubble).toHaveTextContent("stacji");
    expect(bubble).toHaveTextContent("od: ста́нция");
  });

  it("opens words of the definition and goes back", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(word("ста́нции"));
    const bubble = screen.getByRole("dialog");
    await user.click(within(bubble).getByRole("button", { name: "Ме́сто" }));
    expect(bubble).toHaveTextContent("miejsce");
    await user.click(within(bubble).getByRole("button", { name: /Wróć/ }));
    expect(bubble).toHaveTextContent("Ме́сто, где стои́т по́езд.");
  });

  it("shows the meaning that fits the sentence", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.hover(word("Идёт"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Снег па́дает");
    await user.hover(word("идёт"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("По́езд е́дет.");
  });

  it("shows the translation at once when asked to", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(
      screen.getByRole("button", { name: "Najpierw definicja" }),
    );
    await user.click(word("ста́нции"));
    expect(screen.getByRole("dialog")).toHaveTextContent("stacji");
    expect(screen.getByRole("dialog")).not.toHaveTextContent("Ме́сто");
  });

  it("closes on a click elsewhere", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(word("ста́нции"));
    await user.click(screen.getByRole("heading", { level: 1 }).parentElement!);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("works from the keyboard", async () => {
    const user = await open("/pl/ru/klucz/");
    word("Ключ").focus();
    await user.keyboard("{ArrowRight}");
    expect(word("Москва́")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(word("Москва́")).toHaveFocus();
  });
});

describe("reading settings", () => {
  it("translates one sentence, or all of them", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(word("ста́нции"));
    await user.click(
      screen.getByRole("button", { name: "Przetłumacz zdanie" }),
    );
    expect(screen.getByText("Wiktor stoi na stacji metra.")).toBeVisible();
    expect(screen.queryByText("Jest dziennikarzem.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tłumaczenie zdań" }));
    expect(screen.getByText("Jest dziennikarzem.")).toBeVisible();
  });

  it("hides stress marks, only where the language has them", async () => {
    const user = await open("/pl/ru/klucz/");
    await user.click(screen.getByRole("button", { name: "Akcenty" }));
    expect(word("Москва")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Uczę się"), "it");
    await user.click(
      await screen.findByRole("link", { name: "Il gatto nero" }),
    );
    await screen.findByText(/Czarny kot/);
    expect(
      screen.queryByRole("button", { name: "Akcenty" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the facts folded and says the text is from AI", async () => {
    await open("/pl/ru/klucz/");
    expect(
      screen.getByText("Co jest prawdą?").closest("details"),
    ).not.toHaveAttribute("open");
    expect(screen.getByText("Wygenerowane przez AI")).toBeInTheDocument();
  });
});

describe("reading aloud", () => {
  it("reads sentence by sentence, with numbers in words", async () => {
    const spoken = stubSpeech([RUSSIAN_VOICE]);
    const user = await open("/pl/ru/klucz/");
    await user.click(screen.getByRole("button", { name: /Czytaj całość/ }));
    expect(spoken.length).toBe(72);
    expect(spoken[1]?.text).toBe(
      "Москва, тысяча девятьсот восемьдесят третий год.",
    );
    expect(spoken[1]?.rate).toBe(0.7);
    await user.click(screen.getByRole("button", { name: /Stop/ }));
    expect(speechSynthesis.cancel).toHaveBeenCalled();
  });

  it("turns Stop off when the reading ends", async () => {
    const spoken = stubSpeech([RUSSIAN_VOICE]);
    const user = await open("/pl/ru/klucz/");
    await user.click(screen.getByRole("button", { name: /Czytaj całość/ }));
    const stop = screen.getByRole("button", { name: /Stop/ });
    expect(stop).toBeEnabled();
    const last = spoken.at(-1)!;
    act(() => last.onend?.(new Event("end") as SpeechSynthesisEvent));
    expect(stop).toBeDisabled();
  });

  it("reads a word, its definition and the sentence", async () => {
    const spoken = stubSpeech([RUSSIAN_VOICE]);
    const user = await open("/pl/ru/klucz/");
    await user.click(word("ста́нции"));
    for (const name of [
      "Odczytaj: Słowo",
      "Odczytaj: Definicja",
      "Odczytaj zdanie",
    ]) {
      await user.click(screen.getByRole("button", { name }));
    }
    expect(spoken.map(({ text }) => text)).toEqual([
      "станции",
      "Место, где стоит поезд.",
      "Виктор стоит на станции метро.",
    ]);
  });

  it("explains that there is no voice for the language", async () => {
    stubSpeech([{ name: "Zosia", lang: "pl-PL" }]);
    await open("/pl/ru/klucz/");
    await waitFor(
      () =>
        expect(
          screen.getByText(/Nie znaleziono głosu dla języka: rosyjski/),
        ).toBeInTheDocument(),
      { timeout: 3000 },
    );
  });
});

describe("creating a reading", () => {
  it("prepares a prompt", async () => {
    const user = await open("/pl/it/create/");
    await user.type(screen.getByLabelText("Temat"), "stary zegar");
    const prompt = screen.getByRole("textbox", { name: "Prompt dla AI" });
    expect(prompt).toHaveTextContent("Temat: stary zegar");
    expect(prompt).toHaveTextContent("włoski");
    expect(prompt).toHaveTextContent("jako plik JSON do pobrania");
    expect(prompt).toHaveTextContent("pl-it-kot.json");
    await user.click(screen.getByRole("button", { name: "Kopiuj prompt" }));
    expect(await navigator.clipboard.readText()).toContain("stary zegar");
  });
  it("says when the prompt could not be copied", async () => {
    const user = await open("/pl/it/create/");
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error());
    await user.click(screen.getByRole("button", { name: "Kopiuj prompt" }));
    expect(
      await screen.findByText(/Nie udało się skopiować/),
    ).toBeInTheDocument();
  });
});

describe("help", () => {
  it("explains where the user's data is kept", async () => {
    await open("/pl/it/help/");
    expect(
      screen.getByRole("heading", { name: "Twoje dane" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/są tylko w tej przeglądarce/)).toBeInTheDocument();
  });
});
