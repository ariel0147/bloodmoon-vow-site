// Generates SVG icons for item slots, jewels, potions and skills, using the real colors and
// shape language from the game's theme.ts / itemIconSpec.ts / skillIconSpec.ts (read-only).
// Faithful in color and silhouette meaning, not a pixel copy of the Phaser renderer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_ITEMS = path.join(ROOT, 'img/icons/items');
const OUT_SKILLS = path.join(ROOT, 'img/icons/skills');
fs.mkdirSync(OUT_ITEMS, { recursive: true });
fs.mkdirSync(OUT_SKILLS, { recursive: true });

const RARITY = { common: '#c8ccd6', rare: '#29aefa', epic: '#9b6bff', legendary: '#f0b43c' };
const CLASS_COLOR = { warrior: '#2f6fff', mage: '#6a5cff', archer: '#7fc23a', assassin: '#e02a3a' };
const JEWEL_COLOR = {
  jewel_azure: '#29aefa', jewel_radiance: '#f0d58a', jewel_legend: '#e02a3a',
  charm_warding: '#54b257', shard_starlit: '#cfe6ff', core_voidbound: '#7a3cff',
};
const HP = '#cb393f';
const MP = '#1f7be0';
const PANEL = '#0b1530';
const GOLD = '#c9a24a';

function svgShell(inner, glowColor, glowStrength = 0.3) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="${glowColor}" stop-opacity="${glowStrength}"/>
      <stop offset="100%" stop-color="${glowColor}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="60" fill="${PANEL}"/>
  <circle cx="64" cy="64" r="58" fill="url(#glow)"/>
  ${inner}
</svg>`;
}

// ---------- Item slot silhouettes ----------
const SLOT_SHAPE = {
  weapon: (c) => `<g fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M64 20 L64 86" />
    <path d="M50 30 L78 30" />
    <path d="M56 86 L72 86 L68 100 L60 100 Z" fill="${c}" stroke="none"/>
  </g>`,
  shield: (c) => `<path d="M64 24 L94 36 V62 C94 84 80 98 64 104 C48 98 34 84 34 62 V36 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M64 40 V88" stroke="${c}" stroke-width="3" opacity="0.6"/>`,
  helm: (c) => `<path d="M40 70 C40 40 50 24 64 24 C78 24 88 40 88 70 L88 78 L76 78 L76 68 L52 68 L52 78 L40 78 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="52" y="58" width="24" height="8" fill="${c}" opacity="0.7"/>`,
  armor: (c) => `<path d="M64 26 L84 34 L92 48 L82 54 L82 100 L46 100 L46 54 L36 48 L44 34 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  gloves: (c) => `<path d="M48 100 V60 C48 50 52 44 58 44 V36 C58 32 62 30 64 30 C66 30 70 32 70 36 V44 C76 44 80 50 80 60 V100 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  pants: (c) => `<path d="M48 28 H80 L82 60 L72 100 H60 L58 64 L56 100 H44 L46 60 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  boots: (c) => `<path d="M52 26 H76 V68 L96 82 V100 H52 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  ring: (c) => `<circle cx="64" cy="70" r="24" fill="none" stroke="${c}" stroke-width="7"/>
    <path d="M64 46 L56 30 H72 Z" fill="${c}"/>`,
  generic: (c) => `<rect x="42" y="46" width="44" height="40" rx="6" fill="none" stroke="${c}" stroke-width="5"/>
    <path d="M42 58 H86" stroke="${c}" stroke-width="4"/>`,
};

const SLOTS = Object.keys(SLOT_SHAPE);
let itemCount = 0;
for (const slot of SLOTS) {
  if (slot === 'generic') continue;
  for (const [rarity, color] of Object.entries(RARITY)) {
    const svg = svgShell(SLOT_SHAPE[slot](color), color, rarity === 'legendary' ? 0.45 : rarity === 'epic' ? 0.38 : rarity === 'rare' ? 0.32 : 0.18);
    fs.writeFileSync(path.join(OUT_ITEMS, `icon_${slot}_${rarity}.svg`), svg, 'utf8');
    itemCount++;
  }
}
fs.writeFileSync(path.join(OUT_ITEMS, 'icon_generic.svg'), svgShell(SLOT_SHAPE.generic(GOLD), GOLD, 0.2), 'utf8');
itemCount++;

for (const [id, color] of Object.entries(JEWEL_COLOR)) {
  const inner = `<path d="M64 28 L86 50 L64 100 L42 50 Z" fill="${color}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>
    <path d="M64 28 L86 50 L64 68 L42 50 Z" fill="#ffffff" fill-opacity="0.25"/>`;
  fs.writeFileSync(path.join(OUT_ITEMS, `jewel_${id}.svg`), svgShell(inner, color, 0.4), 'utf8');
  itemCount++;
}

for (const [kind, color] of [['hp', HP], ['mp', MP]]) {
  for (const [size, scale] of [['small', 0.7], ['medium', 0.85], ['large', 1]]) {
    const w = 20 * scale, h = 30 * scale;
    const x = 64 - w / 2, y = 70 - h / 2;
    const inner = `<rect x="${x}" y="${y - 6}" width="${w * 0.4}" height="8" fill="${color}" opacity="0.8"/>
      <path d="M${x} ${y} h${w} v${h} q0 8 -${w / 2} 8 q-${w / 2} 0 -${w / 2} -8 z" fill="${color}" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2"/>`;
    fs.writeFileSync(path.join(OUT_ITEMS, `potion_${kind}_${size}.svg`), svgShell(inner, color, 0.3), 'utf8');
    itemCount++;
  }
}

// ---------- Skill icons ----------
const GLYPH = {
  fan: (c) => `<path d="M64 90 L30 50 A48 48 0 0 1 98 50 Z" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`,
  sword: (c) => `<path d="M64 18 V86 M50 30 H78 M58 86 H70 L66 98 H62 Z" stroke="${c}" stroke-width="6" fill="${c}" stroke-linecap="round"/>`,
  orb: (c) => `<circle cx="64" cy="64" r="26" fill="${c}" opacity="0.85"/><circle cx="64" cy="64" r="26" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="3"/>`,
  arrow: (c) => `<path d="M30 64 H92 M92 64 L72 48 M92 64 L72 80" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  dagger: (c) => `<path d="M64 20 L72 60 L64 100 L56 60 Z" fill="${c}"/><path d="M50 56 H78" stroke="${c}" stroke-width="5"/>`,
  comet: (c) => `<circle cx="72" cy="56" r="16" fill="${c}"/><path d="M58 70 L36 96" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  chevrons: (c) => `<path d="M40 40 L64 64 L40 88 M64 40 L88 64 L64 88" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  beam: (c) => `<path d="M24 64 H104" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`,
  nova: (c) => `<circle cx="64" cy="64" r="30" fill="none" stroke="${c}" stroke-width="7"/><circle cx="64" cy="64" r="10" fill="${c}"/>`,
  burst: (c) => `<path d="M64 30 L72 56 L98 64 L72 72 L64 98 L56 72 L30 64 L56 56 Z" fill="${c}"/>`,
  meteor: (c) => `<circle cx="64" cy="70" r="20" fill="${c}"/><path d="M64 20 L72 50 M64 20 L56 50" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  bolt: (c) => `<path d="M70 22 L44 66 H62 L54 104 L86 56 H66 Z" fill="${c}"/>`,
  spikes: (c) => `<path d="M40 90 L50 50 L58 90 M58 90 L68 44 L76 90 M76 90 L86 54 L94 90" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  cloud: (c) => `<ellipse cx="64" cy="68" rx="30" ry="16" fill="${c}" opacity="0.8"/><ellipse cx="48" cy="60" rx="14" ry="12" fill="${c}" opacity="0.7"/><ellipse cx="82" cy="60" rx="14" ry="12" fill="${c}" opacity="0.7"/>`,
  flame: (c) => `<path d="M64 24 C48 48 44 62 54 78 C50 68 58 62 60 56 C64 70 78 72 78 86 C94 70 86 44 64 24 Z" fill="${c}"/>`,
  shield: (c) => `<path d="M64 24 L92 36 V60 C92 80 80 92 64 98 C48 92 36 80 36 60 V36 Z" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`,
  wings: (c) => `<path d="M64 64 C50 40 30 36 20 44 C32 50 40 58 46 70 Z M64 64 C78 40 98 36 108 44 C96 50 88 58 82 70 Z" fill="${c}"/>`,
  eye: (c) => `<path d="M24 64 C40 42 88 42 104 64 C88 86 40 86 24 64 Z" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><circle cx="64" cy="64" r="12" fill="${c}"/>`,
  cross: (c) => `<path d="M56 24 H72 V56 H104 V72 H72 V104 H56 V72 H24 V56 H56 Z" fill="${c}"/>`,
};

const BADGE_GLYPH = {
  stun: '#f0d58a', freeze: '#9fdcff', bleed: '#8e1424', slow: '#9b6bff', pull: '#29aefa',
};

function skillSvg({ glyph, color, mirrored, badge, pips, ultimate }) {
  const body = GLYPH[glyph] ? GLYPH[glyph](color) : GLYPH.orb(color);
  const transform = mirrored ? ' transform="scale(-1,1) translate(-128,0)"' : '';
  const ring = ultimate
    ? `<circle cx="64" cy="64" r="58" fill="none" stroke="${GOLD}" stroke-width="4"/>`
    : `<circle cx="64" cy="64" r="58" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>`;
  const badgeMark = badge
    ? `<circle cx="100" cy="28" r="13" fill="${PANEL}" stroke="${BADGE_GLYPH[badge]}" stroke-width="3"/><circle cx="100" cy="28" r="6" fill="${BADGE_GLYPH[badge]}"/>`
    : '';
  const pipRow = pips > 0
    ? Array.from({ length: pips }, (_, i) => `<circle cx="${40 + i * 10}" cy="112" r="3.5" fill="${GOLD}"/>`).join('')
    : '';
  return svgShell(`${ring}<g${transform}>${body}</g>${badgeMark}${pipRow}`, color, 0.3);
}

const skills = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/skills.json'), 'utf8')).skills;
const manifest = { itemSlots: {}, jewels: {}, potions: {}, skills: {} };

for (const slot of SLOTS) {
  if (slot === 'generic') { manifest.itemSlots.generic = 'icons/items/icon_generic.svg'; continue; }
  for (const rarity of Object.keys(RARITY)) manifest.itemSlots[`${slot}_${rarity}`] = `icons/items/icon_${slot}_${rarity}.svg`;
}
for (const id of Object.keys(JEWEL_COLOR)) manifest.jewels[id] = `icons/items/jewel_${id}.svg`;
for (const kind of ['hp', 'mp']) for (const size of ['small', 'medium', 'large']) manifest.potions[`${kind}_${size}`] = `icons/items/potion_${kind}_${size}.svg`;

// Port of glyphFor()/skillIconSpec() from the game's skillIconSpec.ts
const SELF_GLYPH = { berserk: 'flame', buff_def: 'shield', buff_speed: 'wings', stealth: 'eye', heal: 'cross' };
function glyphFor(s) {
  if (s.shape === 'self') return SELF_GLYPH[s.effect] || 'nova';
  const WEAPON = { warrior: 'sword', mage: 'orb', archer: 'arrow', assassin: 'dagger' };
  switch (s.shape) {
    case 'cone': return 'fan';
    case 'single': return s.splashRadius > 0 ? 'comet' : WEAPON[s.classId];
    case 'dash': return 'chevrons';
    case 'line': return 'beam';
    case 'circle': return s.delayMs > 0 ? 'meteor' : (s.at === 'self' ? 'nova' : 'burst');
    default: return 'orb';
  }
}
const BADGES = ['stun', 'freeze', 'bleed', 'slow', 'pull'];
let skillCount = 0;
for (const s of skills) {
  const glyph = glyphFor(s);
  const badge = BADGES.includes(s.effect) ? s.effect : null;
  const pips = s.hits > 1 ? Math.min(s.hits, 6) : 0;
  const ultimate = s.unlockLevel >= 100;
  const mirrored = s.shape === 'dash' && false; // `backwards` toward self-escape skills; silhouette direction is cosmetic only
  const svg = skillSvg({ glyph, color: CLASS_COLOR[s.classId], mirrored, badge, pips, ultimate });
  fs.writeFileSync(path.join(OUT_SKILLS, `skill_${s.id}.svg`), svg, 'utf8');
  manifest.skills[s.id] = `icons/skills/skill_${s.id}.svg`;
  skillCount++;
}

fs.writeFileSync(path.join(ROOT, 'img/icons/manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`items: ${itemCount}, skills: ${skillCount}`);
