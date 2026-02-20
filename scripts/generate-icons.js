import { mkdirSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = resolve(__dirname, "..");
const iconsDir = resolve(root, "public/icons");

mkdirSync(iconsDir, { recursive: true });

const SIZES = [16, 32, 48, 128];

function createShieldSVG(size) {
  const strokeWidth = Math.max(1, Math.round(size / 16));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="#2563eb" stroke="#1d4ed8" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <polyline points="9 12 11 14 15 10" fill="none" stroke="#ffffff" stroke-width="${strokeWidth + 0.5}"/>
</svg>`;
}

for (const size of SIZES) {
  const svg = createShieldSVG(size);
  const filename = `icon-${size}.svg`;
  writeFileSync(resolve(iconsDir, filename), svg, "utf-8");
  console.log(`Created: public/icons/${filename}`);
}

console.log("\\nPlaceholder SVG icons generated successfully.");
console.log(
  "NOTE: For Chrome Web Store submission, convert these SVGs to PNG format.",
);
console.log(
  "You can use tools like sharp, Inkscape, ImageMagick, or online converters.",
);
