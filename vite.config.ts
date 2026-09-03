import path from "node:path";

import react from "@vitejs/plugin-react";
import browserslist from "browserslist";
import { browserslistToTargets } from "lightningcss";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig, PluginOption } from "vite";

export default defineConfig(({ mode }) => {
  const plugins: PluginOption[] = [react()];

  if (mode === "analyze") {
    plugins.push(
      visualizer({
        open: true,
        filename: "bundle-visualization.html",
      }),
    );
  }

  return {
    plugins,
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
      },
    },
    css: {
      transformer: "lightningcss",
      lightningcss: {
        cssModules: {
          grid: false,
        },
        // `not dead` matters: without it this compiled CSS for end-of-life browsers
        // that the JS bundle does not support anyway. Vite's build.target defaults to
        // "baseline-widely-available", so a browser inside the old query but outside
        // baseline received parseable CSS and an unparseable bundle — a blank page.
        targets: browserslistToTargets(browserslist(">= 0.25%, not dead")),
      },
    },
  };
});
