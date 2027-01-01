import { cleanup, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { App } from "../App.tsx";

/** Opens an address; again in one test, it is like reloading the page. */
export async function openApp(path: string): Promise<UserEvent> {
  cleanup();
  window.history.replaceState(null, "", path);
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("heading", { level: 1 });
  return user;
}
