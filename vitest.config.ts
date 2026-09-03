import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    name: "program-portal",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    // node by default; only the hook/component suites pay for a DOM, via
    // a `// @vitest-environment jsdom` docblock at the top of the file.
    environment: "node",
  },
});
