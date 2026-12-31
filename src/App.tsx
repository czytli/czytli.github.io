import { useState } from "react";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./router.tsx";
import { SettingsProvider } from "./settings/SettingsProvider.tsx";

export function App() {
  const [router] = useState(() => createBrowserRouter(routes));
  return (
    <SettingsProvider>
      <RouterProvider router={router} />
    </SettingsProvider>
  );
}
