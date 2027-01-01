import { type ReactNode, useState } from "react";
import { useLanguages } from "../pages/useLanguages.ts";

/** Copies a text and says whether it worked, until the text changes. */
export function CopyButton({
  text,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  const { t } = useLanguages();
  const [result, setResult] = useState({ text: "", message: "" });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text, message: t.copied });
    } catch {
      setResult({ text, message: t.copyFailed });
    }
  };

  return (
    <>
      <button type="button" onClick={() => void copy()}>
        {children}
      </button>
      <output>{result.text === text && result.message}</output>
    </>
  );
}
