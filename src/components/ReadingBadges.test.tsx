import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { MESSAGES } from "../i18n/index.ts";
import { ReadingBadges } from "./ReadingBadges.tsx";

it("always says the text is from AI, and adds when it is verified", () => {
  const { rerender } = render(
    <ReadingBadges reviewed={false} t={MESSAGES.pl} />,
  );
  expect(screen.getByText("Wygenerowane przez AI")).toBeInTheDocument();
  expect(screen.queryByText("✓ Zweryfikowane")).not.toBeInTheDocument();
  rerender(<ReadingBadges reviewed t={MESSAGES.pl} />);
  expect(screen.getByText("Wygenerowane przez AI")).toBeInTheDocument();
  expect(screen.getByText("✓ Zweryfikowane")).toBeInTheDocument();
});
