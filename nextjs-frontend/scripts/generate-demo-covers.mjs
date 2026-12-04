// Generates the illustrated cover images used by the demo shops.
// Usage: node scripts/generate-demo-covers.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const iconsDir = join(root, 'public/assets/images/category');
const outDir = join(root, 'public/assets/images/demo');
mkdirSync(outDir, { recursive: true });

const palettes = {
    vegetable: ['#d9f99d', '#4d7c0f'],
    'dairy-products': ['#e0f2fe', '#0369a1'],
    protein: ['#fee2e2', '#b91c1c'],
    alcohol: ['#f3e8ff', '#7e22ce'],
    groceries: ['#fef3c7', '#b45309'],
    plants: ['#dcfce7', '#15803d'],
    health: ['#fce7f3', '#be185d'],
    craftsmanship: ['#ffedd5', '#c2410c'],
    'peer-to-peer': ['#e0e7ff', '#4338ca'],
};

for (const [name, [light, dark]] of Object.entries(palettes)) {
    const icon = readFileSync(join(iconsDir, `${name}.png`)).toString('base64');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${light}"/>
      <stop offset="1" stop-color="${dark}" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#bg)"/>
  <circle cx="120" cy="420" r="180" fill="${dark}" opacity="0.10"/>
  <circle cx="700" cy="80" r="140" fill="#ffffff" opacity="0.35"/>
  <circle cx="400" cy="250" r="165" fill="#ffffff" opacity="0.75"/>
  <image x="290" y="140" width="220" height="220" xlink:href="data:image/png;base64,${icon}"/>
</svg>
`;
    writeFileSync(join(outDir, `${name}.svg`), svg);
    console.log(`wrote demo/${name}.svg`);
}
