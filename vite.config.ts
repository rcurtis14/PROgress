import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative paths, so the site works at any address, including
  // https://<you>.github.io/<repository>/.
  base: "./",
  plugins: [react()],
  test: { include: ["src/**/*.test.ts"] },
});
