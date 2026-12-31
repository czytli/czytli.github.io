import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App.tsx";

describe("App", () => {
  it("shows the app name as the main heading", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "czytli" }),
    ).toBeInTheDocument();
  });

  it("describes what the app is for", () => {
    render(<App />);

    expect(screen.getByRole("main")).toHaveTextContent(
      /learning languages through the natural method/i,
    );
  });
});
