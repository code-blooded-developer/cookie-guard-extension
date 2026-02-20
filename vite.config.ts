import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

const root = resolve(__dirname);

export default defineConfig(({ mode }) => {
  // Disable external PostCSS config (avoids picking up the parent Next.js postcss.config.mjs)
  const css = { postcss: { plugins: [] } };

  // Content script build — IIFE bundle, no code splitting
  if (mode === "content") {
    return {
      css,
      build: {
        emptyOutDir: false,
        outDir: resolve(root, "dist"),
        lib: {
          entry: resolve(root, "src/content/index.ts"),
          formats: ["iife"],
          name: "MinimalCookieGuard",
          fileName: () => "content.js",
        },
        rollupOptions: {
          output: { extend: true },
        },
        minify: "esbuild",
      },
      define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
      },
    };
  }

  // Background service worker build — ES module
  if (mode === "background") {
    return {
      css,
      build: {
        emptyOutDir: false,
        outDir: resolve(root, "dist"),
        lib: {
          entry: resolve(root, "src/background/index.ts"),
          formats: ["es"],
          fileName: () => "background.js",
        },
        minify: "esbuild",
      },
      define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
      },
    };
  }

  // Default: Popup React app
  return {
    css,
    plugins: [react()],
    build: {
      emptyOutDir: true,
      outDir: resolve(root, "dist"),
      rollupOptions: {
        input: {
          popup: resolve(root, "popup.html"),
        },
        output: {
          entryFileNames: "assets/[name]-[hash].js",
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash].[ext]",
        },
      },
    },
  };
});
