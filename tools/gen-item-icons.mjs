// Copies the game's own real painted item icons (assets/art/icons/<icon-or-id>.png, read-only)
// into img/items/<item-id>.webp for every live gear item — the exact resolution order the game
// itself uses (itemIconSpec.ts resolveItemIcon): try `<icon>.png` first, then `<id>.png`.
// Every gear item in the game has one of these two; there is no procedural/fallback case needed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const GAME_ICONS = 'C:/projcet_game/assets/art/icons';
const GAME_ITEMS_JSON = 'C:/projcet_game/src/data/items.json';
const OUT_DIR = path.join(SITE_ROOT, 'img/items');
fs.mkdirSync(OUT_DIR, { recursive: true });

const itemsSrc = JSON.parse(fs.readFileSync(GAME_ITEMS_JSON, 'utf8'));
const liveItems = itemsSrc.items.filter((i) => !i.retired && i.kind === 'gear');

let missing = 0;
for (const item of liveItems) {
  const candidates = [item.icon, item.id].filter(Boolean);
  const srcFile = candidates.map((c) => path.join(GAME_ICONS, `${c}.png`)).find((p) => fs.existsSync(p));
  if (!srcFile) { console.log('NO ICON ART for', item.id, '(icon field:', item.icon, ')'); missing++; continue; }
  const outFile = path.join(OUT_DIR, `${item.id}.webp`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', srcFile, '-vf', 'scale=192:192', outFile]);
}

console.log(`Done. ${liveItems.length - missing}/${liveItems.length} gear items have a real icon image. Missing: ${missing}.`);
