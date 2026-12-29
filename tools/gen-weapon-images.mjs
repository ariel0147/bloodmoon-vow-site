// Extracts a representative "idle/s/00" frame from each real weapon/shield sprite sheet
// (assets/sprites/<class>/weapon_*.webp, read-only) into img/weapons/<key>.webp, for the gear
// table. These are the game's own rendered art, not generated — the same frames the character
// equips in-game. Run with: node tools/gen-weapon-images.mjs (requires ffmpeg on PATH).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const GAME_SPRITES = 'C:/projcet_game/assets/sprites';
const OUT_DIR = path.join(SITE_ROOT, 'img/weapons');
fs.mkdirSync(OUT_DIR, { recursive: true });

// key -> [classFolder, spriteBaseName]. Keys match items.json's `weaponSprite` field for tier
// 2-4 ("sword_t2" etc.); tier-1 items have no weaponSprite field and use the base file (no
// suffix), listed here as "sword", "shield", "staff", "bow", "daggers".
const WEAPONS = {
  sword: ['warrior', 'weapon_sword'], sword_t2: ['warrior', 'weapon_sword_t2'], sword_t3: ['warrior', 'weapon_sword_t3'], sword_t4: ['warrior', 'weapon_sword_t4'],
  shield: ['warrior', 'weapon_shield'], shield_t2: ['warrior', 'weapon_shield_t2'], shield_t3: ['warrior', 'weapon_shield_t3'], shield_t4: ['warrior', 'weapon_shield_t4'],
  staff: ['mage', 'weapon_staff'], staff_t2: ['mage', 'weapon_staff_t2'], staff_t3: ['mage', 'weapon_staff_t3'], staff_t4: ['mage', 'weapon_staff_t4'],
  bow: ['archer', 'weapon_bow'], bow_t2: ['archer', 'weapon_bow_t2'], bow_t3: ['archer', 'weapon_bow_t3'], bow_t4: ['archer', 'weapon_bow_t4'],
  daggers: ['assassin', 'weapon_daggers'], daggers_t2: ['assassin', 'weapon_daggers_t2'], daggers_t3: ['assassin', 'weapon_daggers_t3'], daggers_t4: ['assassin', 'weapon_daggers_t4'],
};

// Twin daggers are held low and barely visible facing south in the idle pose (one faint blade);
// facing north shows both crossed on the back instead, a much clearer weapon showcase.
const FRAME_OVERRIDE = { daggers: 'idle/n/00', daggers_t2: 'idle/n/00', daggers_t3: 'idle/n/00', daggers_t4: 'idle/n/00' };

const manifest = {};
for (const [key, [cls, base]] of Object.entries(WEAPONS)) {
  const atlasJsonPath = path.join(GAME_SPRITES, cls, `${base}.json`);
  const atlasImgPath = path.join(GAME_SPRITES, cls, `${base}.webp`);
  const atlas = JSON.parse(fs.readFileSync(atlasJsonPath, 'utf8'));
  const frameKey = FRAME_OVERRIDE[key] ?? 'idle/s/00';
  const frame = atlas.frames[frameKey];
  if (!frame) { console.log('MISSING', frameKey, 'for', key); continue; }
  const { frame: f } = frame;
  const outFile = path.join(OUT_DIR, `${key}.webp`);
  // Crop just the trimmed (visible-pixel) region and pad it to a square on its longer side,
  // rather than placing it inside the full idle-pose canvas: in that pose the weapon is a small
  // sliver held at the character's side, so padding to the untrimmed 160x160 canvas (as the
  // monster-card extraction does, to keep a full-body creature centered) would leave the weapon
  // itself tiny and off-centre in the thumbnail. Here we want the weapon to fill the icon.
  const side = Math.max(f.w, f.h);
  const padX = Math.round((side - f.w) / 2);
  const padY = Math.round((side - f.h) / 2);
  const filter = `crop=${f.w}:${f.h}:${f.x}:${f.y},pad=${side}:${side}:${padX}:${padY}:color=black@0.0,scale=256:256:flags=lanczos`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', atlasImgPath, '-vf', filter, outFile]);
  manifest[key] = `weapons/${key}.webp`;
  console.log('wrote', key);
}

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log('Done.', Object.keys(manifest).length, 'weapon images.');
