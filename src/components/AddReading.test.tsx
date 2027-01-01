import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { exampleReading } from "../content/example.ts";
import { MAX_READING_LENGTH } from "../content/importReading.ts";
import type { Reading } from "../domain/reading.ts";
import { openApp as open } from "../test/app.tsx";

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const field = () =>
  screen.getByRole("textbox", { name: "Czytanka w formacie JSON" });
const text = (change: Partial<Reading> = {}) =>
  JSON.stringify({ ...exampleReading("pl", "it"), ...change });
const withGap = text({
  paragraphs: [[{ text: "Il gatto beve.", tr: "Kot pije." }]],
});
const file = (content: string) =>
  new File([content], "kot.json", { type: "application/json" });

async function add(user: UserEvent, content: string) {
  fireEvent.change(field(), { target: { value: content } });
  await user.click(button("Sprawdź i zapisz"));
}
/** Waits until the reading is open and returns its address. */
const openedPath = async () => {
  await screen.findByRole("heading", { level: 1, name: "Il gatto" });
  return location.pathname;
};
const drop = (files: File[]) =>
  fireEvent.drop(screen.getByRole("region", { name: "Dodaj czytankę" }), {
    dataTransfer: { types: ["Files"], files },
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("adding a reading", () => {
  it("saves a pasted reading, opens it and puts it on the list", async () => {
    const user = await open("/pl/it/create/");
    await add(user, text());
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    await open("/pl/it/own/kot/");
    expect(screen.getByText("Wygenerowane przez AI")).toBeInTheDocument();
    await open("/pl/it/");
    expect(
      screen.getByRole("heading", { name: "Twoje czytanki" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Il gatto" })).toHaveAttribute(
      "href",
      "/pl/it/own/kot/",
    );
  });

  it("opens the reading in its own languages", async () => {
    const user = await open("/en/ru/create/");
    fireEvent.change(
      screen.getByRole("textbox", { name: "Reading in JSON format" }),
      { target: { value: text() } },
    );
    await user.click(button("Check and save"));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
  });

  it("takes a dropped file", async () => {
    await open("/pl/it/create/");
    drop([file(text())]);
    expect(await openedPath()).toBe("/pl/it/own/kot/");
  });

  it("takes a chosen file", async () => {
    const user = await open("/pl/it/create/");
    await user.upload(screen.getByLabelText("lub plik:"), file(text()));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
  });

  it("refuses several files and a file that is too big", async () => {
    await open("/pl/it/create/");
    drop([file(text()), file(text())]);
    expect(await screen.findByText(/jeden plik naraz/)).toBeInTheDocument();
    drop([file("x".repeat(MAX_READING_LENGTH * 4 + 1))]);
    expect(await screen.findByText(/za długi/)).toBeInTheDocument();
  });

  it("lists errors and prepares a message for the AI", async () => {
    const user = await open("/pl/it/create/");
    await add(user, text({ description: "", level: 9 as Reading["level"] }));
    expect(screen.getByText("description: brakuje tekstu")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Zapisz mimo to" }),
    ).not.toBeInTheDocument();
    await user.click(button("Kopiuj wiadomość do AI"));
    const message = await navigator.clipboard.readText();
    expect(message).toContain("- description: brakuje tekstu");
    expect(message).toContain("- level: musi być liczbą od 1 do 4");
    // The pasted text stays for corrections.
    expect(field()).not.toHaveValue("");
  });

  it("lists missing words, but allows saving", async () => {
    const user = await open("/pl/it/create/");
    await add(user, withGap);
    expect(screen.getByText(/słów z tekstu \(1\): beve\./)).toBeVisible();
    await user.click(button("Zapisz mimo to"));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    await user.click(button("beve"));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Brak opisu tego słowa.",
    );
  });

  it("adds missing words from a second answer", async () => {
    const user = await open("/pl/it/create/");
    await add(user, withGap);
    await user.click(button("Kopiuj prośbę o poprawki"));
    expect(await navigator.clipboard.readText()).toMatch(/\nbeve$/);
    const words = screen.getByRole("textbox", {
      name: "Odpowiedź AI z poprawkami",
    });
    fireEvent.change(words, { target: { value: "nie wiem" } });
    await user.click(button("Dołącz poprawki"));
    expect(screen.getByText(/nie znaleziono JSON-a/)).toBeVisible();
    fireEvent.change(words, {
      target: { value: '{"words": {"beve": {"tr": "pije"}}}' },
    });
    await user.click(button("Dołącz poprawki"));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    await user.click(button("beve"));
    await waitFor(() =>
      expect(screen.getByRole("dialog")).toHaveTextContent("pije"),
    );
  });

  it("corrects missing stress marks from a short answer", async () => {
    const reading = exampleReading("pl", "ru");
    reading.paragraphs[0]!.push({ text: "Или кот?", tr: "Albo kot?" });
    reading.words["или"] = { tr: "albo" };
    const user = await open("/pl/ru/create/");
    await add(user, JSON.stringify(reading));
    expect(screen.getByText(/„Или кот\?”: brakuje znaku/)).toBeVisible();
    await user.click(button("Kopiuj prośbę o poprawki"));
    expect(await navigator.clipboard.readText()).toMatch(/\nили$/);
    const answer = screen.getByRole("textbox", {
      name: "Odpowiedź AI z poprawkami",
    });
    fireEvent.change(answer, { target: { value: '{"stress": ["или"]}' } });
    await user.click(button("Dołącz poprawki"));
    expect(screen.getByText(/niczego nie zmieniła/)).toBeVisible();
    fireEvent.change(answer, { target: { value: '{"stress": ["и́ли"]}' } });
    await user.click(button("Dołącz poprawki"));
    expect(await screen.findByRole("button", { name: "И́ли" })).toBeVisible();
  });

  it("adds missing words from a file", async () => {
    const user = await open("/pl/it/create/");
    await add(user, withGap);
    drop([file('{"words": {"beve": {"tr": "pije"}}}')]);
    expect(await openedPath()).toBe("/pl/it/own/kot/");
  });

  it("does not require words of definitions", async () => {
    const reading = exampleReading("pl", "it");
    delete reading.words.miao;
    const user = await open("/pl/it/create/");
    await add(user, JSON.stringify(reading));
    expect(
      screen.getByRole("heading", { name: "Czytankę można już zapisać" }),
    ).toBeInTheDocument();
    await user.click(button("Zapisz"));
    await openedPath();
    await user.click(screen.getAllByRole("button", { name: "gatto" })[0]!);
    const bubble = screen.getByRole("dialog");
    expect(bubble).toHaveTextContent("Dice «miao».");
    expect(within(bubble).getByRole("button", { name: "Dice" })).toBeVisible();
    expect(
      within(bubble).queryByRole("button", { name: "miao" }),
    ).not.toBeInTheDocument();
  });

  it("warns about stress only where the language needs it", async () => {
    await open("/pl/ru/create/");
    expect(screen.getByText(/rosyjskie akcenty w złym/)).toBeInTheDocument();
    await open("/pl/it/create/");
    expect(screen.queryByText(/akcenty w złym/)).not.toBeInTheDocument();
  });

  it("asks what to do with the same name", async () => {
    let user = await open("/pl/it/create/");
    await add(user, text());
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    user = await open("/pl/it/create/");
    await add(user, text());
    expect(screen.getByText(/o tej samej nazwie/)).toBeInTheDocument();
    await user.click(button("Zachowaj obie"));
    expect(await openedPath()).toBe("/pl/it/own/kot-2/");
    user = await open("/pl/it/create/");
    await add(user, text());
    await user.click(button("Zastąp"));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    await open("/pl/it/");
    expect(screen.getAllByRole("link", { name: "Il gatto" })).toHaveLength(2);
  });

  it("keeps the pasted text when there is no space", async () => {
    const user = await open("/pl/it/create/");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("no", "QuotaExceededError");
    });
    await add(user, text());
    expect(await screen.findByText(/Brak miejsca/)).toBeInTheDocument();
    expect(field()).toHaveValue(text());
  });
});

describe("own readings", () => {
  const save = async () => {
    const user = await open("/pl/it/create/");
    await add(user, text());
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    return user;
  };

  it("show data from the file only as text", async () => {
    const user = await open("/pl/it/create/");
    await add(user, text({ description: "<img src=x onerror=alert(1)>" }));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
    expect(screen.getByText(/<img src=x/)).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });

  it("have words of their own, which outlive them", async () => {
    let user = await save();
    await user.click(screen.getAllByRole("button", { name: "gatto" })[0]!);
    await user.click(button(/Zapisz słowo/));
    await open("/pl/it/words/");
    expect(screen.getByRole("link", { name: "Il gatto" })).toHaveAttribute(
      "href",
      "/pl/it/own/kot/",
    );
    user = await open("/pl/it/");
    await user.click(button("Usuń: Il gatto"));
    await open("/pl/it/words/");
    const group = screen.getByRole("heading", { level: 2, name: /Il gatto/ });
    expect(within(group).queryByRole("link")).not.toBeInTheDocument();
  });

  it("can be deleted and restored on the list", async () => {
    await save();
    const user = await open("/pl/it/");
    await user.click(button("Usuń: Il gatto"));
    expect(
      screen.queryByRole("link", { name: "Il gatto" }),
    ).not.toBeInTheDocument();
    expect(button("Cofnij")).toHaveFocus();
    await user.click(button("Cofnij"));
    await user.click(screen.getByRole("link", { name: "Il gatto" }));
    expect(await openedPath()).toBe("/pl/it/own/kot/");
  });

  it.each(["/pl/it/own/kot/", "/pl/it/own/"])(
    "are explained when missing: %s",
    async (path) => {
      await open(path);
      expect(
        screen.getByRole("heading", { name: "Nie masz tej czytanki" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: "Wszystkie czytanki" }),
      ).toHaveAttribute("href", "/pl/it/");
    },
  );

  it("lead to the list when the language changes", async () => {
    const user = await save();
    await user.selectOptions(screen.getByLabelText("Mój język"), "en");
    await waitFor(() => expect(location.pathname).toBe("/en/it/"));
  });
});
