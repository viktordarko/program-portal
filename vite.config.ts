import path from "node:path";

import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig, type Plugin, type PluginOption } from "vite";

/**
 * Link previews need absolute addresses, and only the host knows the site's: Netlify puts it in
 * `URL` during a build. Elsewhere the tags are left out rather than pointed somewhere wrong.
 */
const socialMeta = (siteUrl = process.env.URL): Plugin => ({
  name: "social-meta",
  transformIndexHtml: () =>
    siteUrl
      ? [
          { tag: "meta", attrs: { property: "og:url", content: siteUrl } },
          { tag: "meta", attrs: { property: "og:image", content: `${siteUrl}/social-card.jpg` } },
          { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
          { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        ]
      : [],
});

export default defineConfig(({ mode }) => {
  // Emits the service worker from the installed msw into every build, so the worker and the
  // runtime that talks to it cannot drift apart. "worker-only" because this site mocks its API in
  // production too, and starts the worker itself in src/mocks/browser.ts.
  const plugins: PluginOption[] = [
    react(),
    // The React Compiler memoizes components and hooks. Through Babel, because the native port in
    // `react({ compiler: true })` is still marked experimental; and through Babel 7, because
    // compiler 1.0 skips every component with a default prop when Babel 8 parses it.
    babel({ presets: [reactCompilerPreset()] }),
    msw({ mode: "worker-only" }),
    socialMeta(),
  ];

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
        // No `targets`: Vite then compiles CSS for the same "baseline-widely-available"
        // browsers as the JS bundle. A separate browser query here could only disagree with it.
      },
    },
  };
});
