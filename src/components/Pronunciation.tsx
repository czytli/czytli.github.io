import type { PronunciationPart } from "../languages/index.ts";

export function Pronunciation({ parts }: { parts: PronunciationPart[] }) {
  return (
    <span className="pronunciation">
      [
      {parts.map((part, i) =>
        part.stressed ? <u key={i}>{part.text}</u> : part.text,
      )}
      ]
    </span>
  );
}
