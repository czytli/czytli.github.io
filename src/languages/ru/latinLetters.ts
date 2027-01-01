/** Latin letters that look like Cyrillic ones. */
const LOOKALIKES = new Map(
  Object.entries({
    a: "а",
    c: "с",
    e: "е",
    o: "о",
    p: "р",
    x: "х",
    y: "у",
    A: "А",
    B: "В",
    C: "С",
    E: "Е",
    H: "Н",
    K: "К",
    M: "М",
    O: "О",
    P: "Р",
    T: "Т",
    X: "Х",
    Y: "У",
    // Accents taken from Latin letters such as à.
    "\u0300": "\u0301",
  }),
);

/**
 * AI sometimes writes a stressed vowel as a Latin letter: большáя with the
 * Latin á. It looks right, but it is a different word for the computer. Only
 * words that mix both alphabets are changed.
 */
export const repairLatinLetters = (text: string): string =>
  text.replace(/[\p{L}\p{M}]+/gu, (word) => {
    if (!/\p{Script=Cyrillic}/u.test(word) || !/\p{Script=Latin}/u.test(word)) {
      return word;
    }
    const repaired = [...word.normalize("NFD")]
      .map((char) => LOOKALIKES.get(char) ?? char)
      .join("")
      .normalize("NFC");
    return /\p{Script=Latin}/u.test(repaired) ? word : repaired;
  });
