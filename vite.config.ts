import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { readings } from "./scripts/vite-readings.ts";

export default defineConfig({
  plugins: [react(), readings()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
