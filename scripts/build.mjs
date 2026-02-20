/**
 * Build orchestrator for Minimal Cookie Guard.
 *
 * Runs three Vite builds in sequence:
 * 1. Popup (React SPA)
 * 2. Content script (IIFE bundle)
 * 3. Background service worker (ES module)
 *
 * Then copies static assets (manifest.json, icons).
 */

import { execSync } from "child_process";
import { cpSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = resolve(__dirname, "..");

function run(cmd, label) {
  console.log(`\n[build] ${label}...`);
  try {
    execSync(cmd, { cwd: root, stdio: "inherit" });
    console.log(`[build] ${label} - done`);
  } catch (error) {
    console.error(`[build] ${label} - FAILED`);
    process.exit(1);
  }
}

// Step 1: Build popup (this clears dist/)
run("npx vite build --mode popup", "Building popup");

// Step 2: Build content script (IIFE, appended to dist/)
run("npx vite build --mode content", "Building content script");

// Step 3: Build background service worker (ES module, appended to dist/)
run("npx vite build --mode background", "Building background worker");

// Step 4: Copy manifest.json
console.log("\n[build] Copying manifest.json...");
cpSync(
  resolve(root, "src/manifest.json"),
  resolve(root, "dist/manifest.json")
);

// Step 5: Copy icons
console.log("[build] Copying icons...");
const iconsSource = resolve(root, "public/icons");
const iconsDest = resolve(root, "dist/icons");

if (existsSync(iconsSource)) {
  mkdirSync(iconsDest, { recursive: true });
  cpSync(iconsSource, iconsDest, { recursive: true });
} else {
  console.warn("[build] Warning: No icons found in public/icons/. Add icons before publishing.");
  mkdirSync(iconsDest, { recursive: true });
}

console.log("\n[build] Build complete! Output in dist/");
console.log("[build] Load as unpacked extension in chrome://extensions");
