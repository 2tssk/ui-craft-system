// scripts/audit-contrast.mjs
// Automated WCAG 2.1 Contrast Ratio Auditor for UI Craft System tokens
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const raw = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'tokens', 'master.tokens.json'), 'utf8')
);

function resolveRef(val) {
  if (typeof val !== 'string' || !val.startsWith('{') || !val.endsWith('}')) return val;
  return val
    .slice(1, -1)
    .split('.')
    .reduce((acc, k) => (acc ? acc[k] : undefined), raw);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const checks = [
  { mode: 'light', fg: 'fg.primary', bg: 'surface.page', min: 4.5 },
  { mode: 'light', fg: 'fg.primary', bg: 'surface.card', min: 4.5 },
  { mode: 'light', fg: 'fg.secondary', bg: 'surface.card', min: 4.5 },
  { mode: 'light', fg: 'fg.muted', bg: 'surface.card', min: 4.5 },
  { mode: 'light', fg: 'accent.fg', bg: 'accent', min: 4.5 },
  { mode: 'light', fg: 'fg.inverse', bg: 'danger', min: 4.5 },
  { mode: 'dark', fg: 'fg.primary', bg: 'surface.page', min: 4.5 },
  { mode: 'dark', fg: 'fg.primary', bg: 'surface.card', min: 4.5 },
  { mode: 'dark', fg: 'fg.secondary', bg: 'surface.card', min: 4.5 },
  { mode: 'dark', fg: 'fg.muted', bg: 'surface.card', min: 4.5 },
  { mode: 'dark', fg: 'accent.fg', bg: 'accent', min: 4.5 },
  { mode: 'dark', fg: 'fg.inverse', bg: 'fg.primary', min: 4.5 },
];

let failed = 0;
console.log('WCAG 2.1 Contrast Audit Report');
console.log('------------------------------------------------------------');
for (const c of checks) {
  const fgHex = resolveRef(raw.semantic[c.mode][c.fg]);
  const bgHex = resolveRef(raw.semantic[c.mode][c.bg]);
  const ratio = contrastRatio(fgHex, bgHex);
  const ok = ratio >= c.min;
  if (!ok) failed++;
  const badge = ok ? 'PASS' : 'FAIL';
  console.log(
    `[${badge}] ${c.mode.padEnd(5)} ${c.fg.padEnd(13)} on ${c.bg.padEnd(13)} (${fgHex} / ${bgHex}) => ${ratio.toFixed(2)}:1 (min ${c.min}:1)`
  );
}
console.log('------------------------------------------------------------');

// Also audit brand theme accent buttons
const themesDir = path.join(rootDir, 'tokens', 'themes');
if (fs.existsSync(themesDir)) {
  for (const file of fs.readdirSync(themesDir).filter((f) => f.endsWith('.json')).sort()) {
    const theme = JSON.parse(fs.readFileSync(path.join(themesDir, file), 'utf8'));
    for (const mode of ['light', 'dark']) {
      const cfg = theme[mode];
      if (!cfg?.accent || !cfg['accent.fg']) continue;
      const ratio = contrastRatio(cfg['accent.fg'], cfg.accent);
      const ok = ratio >= 4.5;
      if (!ok) failed++;
      console.log(
        `[${ok ? 'PASS' : 'FAIL'}] theme:${theme.name.padEnd(7)} ${mode.padEnd(5)} accent.fg on accent (${cfg['accent.fg']} / ${cfg.accent}) => ${ratio.toFixed(2)}:1 (min 4.5:1)`
      );
    }
  }
}

if (failed > 0) {
  console.error(`\nContrast audit failed: ${failed} pair(s) below WCAG threshold.`);
  process.exit(1);
}
console.log('\nAll contrast checks passed WCAG AA.');
