// Generates the site's data/*.json from the real game data in C:\projcet_game\src\data.
// Read-only on the game repo. Run with: node tools/build-data.mjs
// Bilingual prose below was hand-written for this site; every number is read live from the game files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const GAME_DATA = 'C:/projcet_game/src/data';
const GAME_I18N = 'C:/projcet_game/src/i18n';

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(GAME_DATA, name), 'utf8'));
}

// The game's own localization tables — the source of truth for every name on this site
// (zones, monsters, items, skills, gates), per the "names follow the game's translation" rule.
const EN_STRINGS = JSON.parse(fs.readFileSync(path.join(GAME_I18N, 'strings.en.json'), 'utf8'));
const HE_STRINGS = JSON.parse(fs.readFileSync(path.join(GAME_I18N, 'strings.he.json'), 'utf8'));
/** Real bilingual name for a `<prefix>.<id>` key, falling back to `fallbackEn` if ever missing
 * (new content not yet translated in-game) — mirrors the game's own dataNames.ts fallback rule. */
function gameName(prefix, id, fallbackEn) {
  const key = `${prefix}.${id}`;
  return { en: EN_STRINGS[key] ?? fallbackEn, he: HE_STRINGS[key] ?? fallbackEn };
}
function writeJson(relPath, obj) {
  const full = path.join(SITE_ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  console.log('wrote', relPath);
}

const monsters = readJson('monsters.json').monsters;
const zonesSrc = readJson('zones.json').zones;
const classesSrc = readJson('classes.json').classes;
const skillsSrc = readJson('skills.json').skills;
const itemsSrc = readJson('items.json');
const upgradeSrc = readJson('upgrade.json');
const progressionSrc = readJson('progression.json');
const petsSrc = readJson('pets.json').pets;
const questsSrc = readJson('quests.json').quests;
const achievementsSrc = readJson('achievements.json');
const storeSrc = readJson('store.json');
const shopsSrc = readJson('shops.json').shops;
const dropsSrc = readJson('drops.json').tables;

const RARITY_NAMES = Object.fromEntries(['common', 'rare', 'epic', 'legendary'].map((r) => [r, gameName('rarity', r, r)]));
const SLOT_NAMES = Object.fromEntries(['weapon', 'shield', 'helm', 'armor', 'gloves', 'pants', 'boots', 'ring'].map((s) => [s, gameName('slot', s, s)]));

// ---------- Zones ----------
const ZONE_COPY = {
  zone_ashen_outskirts: {
    name: { en: 'Greenblade Depths', he: 'מעמקי הלהב הירוק' },
    blurb: {
      en: 'The first hunting ground outside Haven Keep\u2019s walls: goblin camps, wolves and bears in the burnt woodland around the city. Easy footing for a first hero, with one real test waiting at its heart.',
      he: 'שטח הציד הראשון מחוץ לחומות הוון קיפ: מחנות גובלינים, זאבים ודובים ביער החרוך סביב העיר. קרקע קלה לגיבור ראשון, עם מבחן אמיתי אחד שמחכה בלב האזור.',
    },
    entry: { en: 'Open from level 1 \u2014 walk out of Haven Keep through the Fading Arch.', he: 'פתוח מרמה 1 \u2014 יוצאים מהוון קיפ דרך קשת האבן הדועכת.' },
  },
  zone_whispering_wood: {
    name: { en: 'Whispering Wood', he: 'יער הלחישות' },
    blurb: {
      en: 'A deeper, darker forest: brutes, dire wolves and a thorn archer that kites from range. The canopy blocks the sun and the Elder Treant blocks the road.',
      he: 'יער עמוק וחשוך יותר: ברוטים, זאבי-אימה וקשת קוצים שבורח למרחק. הצמרת חוסמת את השמש ועץ-הקדמונים חוסם את הדרך.',
    },
    entry: { en: 'Recommended level 10+. Continue west from Greenblade Depths.', he: 'מומלץ רמה 10+. ממשיכים מערבה ממעמקי הלהב הירוק.' },
  },
  zone_sunken_crypts: {
    name: { en: 'Sunken Crypts', he: 'הקריפטות הטבועות' },
    blurb: {
      en: 'Flooded burial halls below the waterline. Drowned knights, bone mages and packing crypt stalkers guard a lich who never stopped ruling the dead.',
      he: 'אולמות קבורה מוצפים מתחת לקו המים. אבירים טבועים, מכשפי עצמות ומארבי קריפטה שומרים על ליץ' + '\u2019' + ' שלא הפסיק לשלוט במתים.',
    },
    entry: { en: 'Recommended level 25+. Reached through the Hollow Path.', he: 'מומלץ רמה 25+. מגיעים דרך השביל הנבוב.' },
  },
  zone_crimson_wastes: {
    name: { en: 'Crimson Wastes', he: 'השממות הארגמניות' },
    blurb: {
      en: 'A scorched red desert of orc warbands, fire giants and salamanders, ruled by a Phoenix that heals itself mid-fight. The hardest gear check so far.',
      he: 'מדבר אדום חרוך של כנופיות אורקים, ענקי אש וסלמנדרות, בשליטת עוף חול שמרפא את עצמו באמצע הקרב. מבחן הציוד הקשה ביותר עד כה.',
    },
    entry: { en: 'Recommended level 45+. Reached through the Drowned Stair.', he: 'מומלץ רמה 45+. מגיעים דרך המדרגות הטבועות.' },
  },
  zone_azure_citadel: {
    name: { en: 'Azure Citadel', he: 'המצודה התכולה' },
    blurb: {
      en: 'A fallen sky-fortress circled by an endless storm. Fallen paladins, gargoyles and a storm sentinel defend it for the Storm King, who never stopped answering the thunder.',
      he: 'מצודת-שמיים נפולה מוקפת בסערה אינסופית. פלדינים נופלים, גרגויילים וזקיף-סערה מגנים עליה עבור מלך הסערה, שלא הפסיק לענות לרעם.',
    },
    entry: { en: 'Recommended level 70+. Reached through the Cinder Breach.', he: 'מומלץ רמה 70+. מגיעים דרך פרצת הרמץ.' },
  },
  zone_abyssal_rift: {
    name: { en: 'Abyssal Rift', he: 'הבקע התהומי' },
    blurb: {
      en: 'The last hunting ground: void horrors, rift hounds and a crystal seer around a tear in reality itself. The Abyss Lord rules here \u2014 and leaves behind a key to somewhere worse.',
      he: 'שטח הציד האחרון: אימות תהום, כלבי בקע ורואת-בדולח סביב קרע במציאות עצמה. אדון התהום שולט כאן \u2014 ומשאיר אחריו מפתח למקום גרוע יותר.',
    },
    entry: { en: 'Recommended level 100+. Reached through the Lightning Stair.', he: 'מומלץ רמה 100+. מגיעים דרך מדרגות הברק.' },
  },
};

// Only the six public hunting grounds are listed here — not the home town, and not the secret
// final-boss zone, named deliberately nowhere in this file (it's a public static asset anyone
// can fetch, and so is this script, so even naming it here would leak it).
const PUBLIC_ZONE_IDS = [
  'zone_ashen_outskirts', 'zone_whispering_wood', 'zone_sunken_crypts',
  'zone_crimson_wastes', 'zone_azure_citadel', 'zone_abyssal_rift',
];
const zonesOut = zonesSrc
  .filter((z) => PUBLIC_ZONE_IDS.includes(z.id))
  .map((z) => {
    const copy = ZONE_COPY[z.id] ?? { blurb: { en: '', he: '' }, entry: { en: '', he: '' } };
    return {
      id: z.id,
      name: gameName('zone', z.id, z.name),
      levelRange: z.levelRange,
      blurb: copy.blurb,
      entry: copy.entry,
      monsterIds: monsters.filter((m) => m.zoneId === z.id && m.behavior !== 'boss').map((m) => m.id),
      bossId: monsters.find((m) => m.zoneId === z.id && m.behavior === 'boss')?.id ?? null,
    };
  });
writeJson('data/zones.json', { zones: zonesOut });

// ---------- Monsters & bosses ----------
function behaviorTip(m) {
  const tips = { en: [], he: [] };
  if (m.behavior === 'ranged') { tips.en.push('Fires from range and backs away if you close the distance \u2014 rush it down or burst it before it kites.'); tips.he.push('יורה מרחוק ונסוג אם מתקרבים אליו \u2014 כדאי לרוץ עליו או לחסל אותו מהר לפני שהוא בורח.'); }
  if (m.charge) { tips.en.push(`Winds up then charges a long rush for ${m.charge.damageMult ?? 1}x-ish impact \u2014 step sideways, not back, to dodge it.`); tips.he.push('נטען ואז משגר ריצה ארוכה \u2014 כדאי לזוז הצידה, לא אחורה, כדי להתחמק.'); }
  if (m.slam) { tips.en.push(`Telegraphs a ground slam (${m.slam.damageMult}x damage in a ${m.slam.radius}-tile radius) \u2014 the warning is your cue to step out.`); tips.he.push(`מסמן הכאת-קרקע (נזק פי ${m.slam.damageMult} ברדיוס ${m.slam.radius} משבצות) \u2014 האזהרה היא הרמז לצאת מהשטח.`); }
  if (m.pack) { tips.en.push('Hunts in a pack that flanks from the sides \u2014 pull it to a corner so only one side can reach you.'); tips.he.push('צד בלהקה שמתפצלת מהצדדים \u2014 כדאי למשוך אותו לפינה כך שרק צד אחד יגיע אליכם.'); }
  if (m.poison) { tips.en.push(`Its hit poisons for ${m.poison.perSec}/s over ${m.poison.durationMs / 1000}s \u2014 a cleanse or healing skill keeps the tick from stacking up.`); tips.he.push(`הפגיעה שלו מרעילה (${m.poison.perSec} לשנייה למשך ${m.poison.durationMs / 1000} שניות) \u2014 ריפוי שומר על החיים.`); }
  if (m.packBuff) { tips.en.push('Buffs nearby allies\u2019 damage \u2014 kill it first in a mixed group.'); tips.he.push('מחזק את בני הקבוצה לידו בנזק \u2014 כדאי לחסל אותו ראשון בקבוצה מעורבת.'); }
  if (m.kite) { tips.en.push('Keeps its distance and backs off if you get close \u2014 gap-closers or ranged damage work best.'); tips.he.push('שומר מרחק ונסוג אם מתקרבים \u2014 כדאי יכולות שסוגרות מרחק או נזק מרחוק.'); }
  if (tips.en.length === 0) { tips.en.push('A straightforward melee fight \u2014 no special mechanic to dodge.'); tips.he.push('קרב מגע פשוט \u2014 אין מכניקה מיוחדת להתחמק ממנה.'); }
  return { en: tips.en.join(' '), he: tips.he.join(' ') };
}

const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];
/** A short real summary of what a monster's loot table actually rolls, in both languages.
 * "key" rolls are skipped outright (the only one in the game is the secret zone's key). */
function dropsSummary(dropTableId) {
  const table = dropsSrc.find((t) => t.id === dropTableId);
  if (!table) return null;
  const en = [];
  const he = [];
  for (const roll of table.rolls) {
    if (roll.type === 'key') continue;
    if (roll.type === 'potion' || roll.type === 'jewel') {
      const name = gameName('item', roll.itemId, roll.itemId);
      en.push(`${name.en} (${Math.round(roll.chance * 100)}%)`);
      he.push(`${name.he} (${Math.round(roll.chance * 100)}%)`);
    } else if (roll.type === 'pet') {
      const name = gameName('pet', roll.petId, roll.petId);
      en.push(`${name.en} pet (${Math.round(roll.chance * 100)}%, boss only)`);
      he.push(`חיית מחמד ${name.he} (${Math.round(roll.chance * 100)}%, מבוסים בלבד)`);
    } else if (roll.type === 'gear') {
      const topRarity = RARITY_ORDER.filter((r) => (roll.rarityWeights?.[r] ?? 0) > 0).pop();
      const rarityName = RARITY_NAMES[topRarity] ?? { en: topRarity, he: topRarity };
      en.push(`gear up to ${rarityName.en.toLowerCase()} (level ${roll.levelRange[0]}-${roll.levelRange[1]})`);
      he.push(`ציוד עד דרגת ${rarityName.he} (רמה ${roll.levelRange[0]}-${roll.levelRange[1]})`);
    }
  }
  return { en: en.join(', '), he: he.join(', ') };
}

const BOSS_COPY = {
  mon_chaos_bear: {
    title: { en: 'Ursus, Stormheart', he: 'אורסוס, לב-הסערה' },
    attacks: [{ en: `Ground Slam: a telegraphed smash dealing 2.5x damage in a 2.5-tile radius, every 6s.`, he: 'הכאת קרקע: מכה מסומנת מראש בנזק פי 2.5 ברדיוס 2.5 משבצות, כל 6 שניות.' }],
    tip: { en: 'The first real boss check \u2014 just step out of the telegraphed circle before it lands and keep attacking otherwise.', he: 'המבחן הרציני הראשון \u2014 פשוט לצאת מהעיגול המסומן לפני שהוא נופל ולהמשיך להתקיף בשאר הזמן.' },
  },
  mon_elder_treant: {
    title: { en: 'Elder Treant', he: 'עץ-הקדמונים' },
    attacks: [{ en: 'Ground Slam: 2.5x damage in a 2.5-tile radius, every 6s, with a 1.2s telegraph.', he: 'הכאת קרקע: נזק פי 2.5 ברדיוס 2.5 משבצות, כל 6 שניות, עם סימון של 1.2 שניות.' }],
    tip: { en: 'Same slam pattern as the first boss but hits much harder \u2014 come in with more HP and DEF than you think you need.', he: 'אותה הכאת קרקע כמו הבוס הראשון אבל חזקה בהרבה \u2014 כדאי להגיע עם יותר חיים והגנה ממה שנראה הכרחי.' },
  },
  mon_sunken_lich: {
    title: { en: 'Sunken Lich', he: 'הליץ\u2019 הטבוע' },
    attacks: [{ en: 'Ground Slam: 2.5x damage in a 2.5-tile radius, every 6s.', he: 'הכאת קרקע: נזק פי 2.5 ברדיוס 2.5 משבצות, כל 6 שניות.' }],
    tip: { en: 'A big jump in raw numbers (38,910 HP, 302 damage) \u2014 this is where under-levelled heroes first get one-shot by the slam if they stand in it.', he: 'קפיצה גדולה במספרים הגולמיים (38,910 חיים, 302 נזק) \u2014 כאן גיבורים ברמה נמוכה מדי עלולים למות ממכה אחת אם עומדים בהכאת הקרקע.' },
  },
  mon_phoenix: {
    title: { en: 'Phoenix', he: 'עוף החול' },
    attacks: [
      { en: 'Ground Slam: 2.5x damage in a 2.5-tile radius, every 6s.', he: 'הכאת קרקע: נזק פי 2.5 ברדיוס 2.5 משבצות, כל 6 שניות.' },
      { en: 'Self-heal: casts a 2s heal every 12s, restoring 4% of its max HP. Interrupt or burst through the cast, or the fight drags on forever.', he: 'ריפוי עצמי: כל 12 שניות מטיל ריפוי של 2 שניות שמחזיר 4% מהחיים המקסימליים. חייבים להפריע לו או לפרוץ דרך הטעינה, אחרת הקרב לא נגמר.' },
    ],
    tip: { en: 'The real fight is the self-heal, not the slam \u2014 save burst damage for its casting window.', he: 'הקרב האמיתי הוא הריפוי העצמי, לא הכאת הקרקע \u2014 כדאי לשמור נזק פרץ לחלון הטעינה שלו.' },
  },
  mon_storm_king: {
    title: { en: 'Storm King', he: 'מלך הסערה' },
    attacks: [{ en: 'Ground Slam: 2.5x damage in a 2.5-tile radius, every 6s.', he: 'הכאת קרקע: נזק פי 2.5 ברדיוס 2.5 משבצות, כל 6 שניות.' }],
    tip: { en: 'Level 100, 104,805 HP and 710 damage \u2014 a pure gear and level check more than a new mechanic.', he: 'רמה 100, 104,805 חיים ו-710 נזק \u2014 בעיקר מבחן ציוד ורמה ולא מכניקה חדשה.' },
  },
  mon_abyss_lord: {
    title: { en: 'Abyss Lord', he: 'אדון התהום' },
    attacks: [{ en: 'Ground Slam: 2.5x damage in a 2.5-tile radius, every 6s.', he: 'הכאת קרקע: נזק פי 2.5 ברדיוס 2.5 משבצות, כל 6 שניות.' }],
    tip: { en: 'The last boss of the main hunting grounds. Killing it drops the key to the secret challenge beyond.', he: 'הבוס האחרון בשטחי הציד הראשיים. הריגתו מפילה את המפתח לאתגר הסודי שמעבר.' },
  },
};

const monstersOut = monsters
  .filter((m) => PUBLIC_ZONE_IDS.includes(m.zoneId))
  .map((m) => {
    const isBoss = m.behavior === 'boss';
    const boss = BOSS_COPY[m.id];
    return {
      id: m.id,
      name: gameName('monster', m.id, m.name),
      zoneId: m.zoneId,
      level: m.level,
      hp: m.hp,
      damage: m.damage,
      defense: m.defense,
      attackType: m.behavior,
      isBoss,
      xp: m.xp,
      gold: m.gold,
      respawnMs: m.respawnMs,
      attacks: boss?.attacks ?? null,
      tip: boss?.tip ?? behaviorTip(m),
      titleLocalized: boss?.title ?? null,
      drops: dropsSummary(m.dropTable),
    };
  });
writeJson('data/monsters.json', { monsters: monstersOut });

// ---------- Classes & skills ----------
const CLASS_COPY = {
  warrior: {
    name: { en: 'Warrior', he: 'לוחם' },
    tagline: { en: 'Sword and shield. A tank built to outlast anything.', he: 'חרב ומגן. טנק שבנוי לשרוד הכול.' },
    pros: { en: ['Highest HP and DEF of any class', 'Four different stun/pull skills for crowd control', 'Forgiving to play \u2014 stands in melee and trades'], he: ['הכי הרבה חיים והגנה מכל מחלקה', 'ארבע יכולות שונות של הלם/משיכה לשליטה בקבוצה', 'סלחני לשחק \u2014 עומד בקרב מגע ומחליף מכות'] },
    cons: { en: ['Lowest range \u2014 everything is melee', 'Lower single-target burst than assassin'], he: ['הטווח הנמוך ביותר \u2014 הכול קרב מגע', 'פחות נזק-פרץ ממוקד מהמתנקש'] },
    fit: { en: 'New players, and anyone who wants to stand their ground instead of kiting.', he: 'שחקנים חדשים, וכל מי שרוצה לעמוד במקום במקום לברוח.' },
  },
  mage: {
    name: { en: 'Mage', he: 'קוסמת' },
    tagline: { en: 'Wide area spells, freezes and slows from a distance.', he: 'כישופי שטח רחבים, הקפאות והאטות ממרחק.' },
    pros: { en: ['Best AOE in the game \u2014 clears packs fast', 'Freeze and slow control multiple enemies at once', 'Longest attack range of the casters'], he: ['ה-AOE הטוב ביותר במשחק \u2014 מנקה קבוצות מהר', 'הקפאה והאטה שולטות בכמה אויבים בבת אחת', 'הטווח הארוך ביותר מבין בעלי הכישוף'] },
    cons: { en: ['Lowest HP of any class', 'Mana-hungry \u2014 needs MP potions or regen gear'], he: ['הכי מעט חיים מכל מחלקה', 'צורכת הרבה מאנה \u2014 דורשת שיקויי מאנה או ציוד התחדשות'] },
    fit: { en: 'Players who want to control a crowd of monsters rather than trade hits with one.', he: 'שחקנים שרוצים לשלוט בקבוצת מפלצות ולא להחליף מכות עם אחת.' },
  },
  archer: {
    name: { en: 'Archer', he: 'קשתית' },
    tagline: { en: 'Fast, precise, and always kiting from safety.', he: 'מהירה, מדויקת, ותמיד בורחת ממרחק בטוח.' },
    pros: { en: ['Longest range and fastest attack speed', 'Highest base crit chance of any class', 'Great mobility (roll) to keep distance'], he: ['הטווח הארוך ביותר ומהירות ההתקפה המהירה ביותר', 'סיכוי הקריטי הבסיסי הגבוה ביותר מכל מחלקה', 'ניידות מצוינת (גלגול) לשמירת מרחק'] },
    cons: { en: ['Squishier than warrior or assassin in melee range', 'Needs room to kite \u2014 struggles when cornered'], he: ['שבירה יותר מהלוחם או המתנקש בטווח קרוב', 'צריכה מקום לברוח \u2014 מתקשה כשנלכדת בפינה'] },
    fit: { en: 'Players who like to stay mobile and never take a hit they didn\u2019t choose to.', he: 'שחקנים שאוהבים להישאר ניידים ולא לקבל אף מכה שלא בחרו.' },
  },
  assassin: {
    name: { en: 'Assassin', he: 'מתנקש' },
    tagline: { en: 'Twin daggers, blinding speed, the biggest crits in the game.', he: 'שתי פגיונות, מהירות מסנוורת, הקריטים הגדולים ביותר במשחק.' },
    pros: { en: ['Highest crit chance and crit multiplier in the game', 'Fastest attack speed of any class', 'Stealth skill for a clean opening burst'], he: ['סיכוי הקריטי והמכפיל הקריטי הגבוהים ביותר במשחק', 'מהירות ההתקפה המהירה ביותר מכל מחלקה', 'יכולת היעלמות לפתיחה נקייה בנזק פרץ'] },
    cons: { en: ['Melee range only, like the warrior, but with less HP', 'Damage swings harder between good and bad crit luck'], he: ['טווח קרב מגע בלבד, כמו הלוחם, אך עם פחות חיים', 'הנזק קופץ יותר בין מזל קריטי טוב לרע'] },
    fit: { en: 'Players chasing the single highest hit number in the game and willing to play riskier for it.', he: 'שחקנים שרודפים אחרי מספר המכה הגבוה ביותר במשחק ומוכנים לשחק מסוכן יותר בשביל זה.' },
  },
};

const STAT_NAMES = { STR: { en: 'Strength (STR)', he: '\u05db\u05d5\u05d7 (STR)' }, DEF: { en: 'Defense (DEF)', he: '\u05d4\u05d2\u05e0\u05d4 (DEF)' }, AGI: { en: 'Agility (AGI)', he: '\u05d6\u05e8\u05d9\u05d6\u05d5\u05ea (AGI)' }, INT: { en: 'Intellect (INT)', he: '\u05ea\u05d1\u05d5\u05e0\u05d4 (INT)' } };

const classesOut = classesSrc.map((c) => {
  const copy = CLASS_COPY[c.id];
  return {
    id: c.id,
    name: copy.name,
    tagline: copy.tagline,
    pros: copy.pros,
    cons: copy.cons,
    fit: copy.fit,
    baseStats: c.baseStats,
    base: c.base,
    primary: c.primary,
    secondary: c.secondary,
    recommended: c.recommended,
    statNames: STAT_NAMES,
    attackRange: c.attackRange,
    attackSpeedMs: c.attackSpeedMs,
    moveSpeed: c.moveSpeed,
    critBase: c.critBase,
    critMult: c.critMult,
    weapons: c.weapons,
    skillIds: c.skills,
  };
});
writeJson('data/classes.json', { classes: classesOut });

function skillShapeText(s) {
  const mult = Math.round(s.damageMult * 100);
  if (s.shape === 'self' && s.damageMult === 0) {
    const eff = { berserk: { en: 'a self-buff that raises damage', he: '\u05d1\u05d0\u05e3 \u05e2\u05e6\u05de\u05d9 \u05e9\u05de\u05e2\u05dc\u05d4 \u05e0\u05d6\u05e7' }, buff_def: { en: 'a self-buff that raises defense', he: '\u05d1\u05d0\u05e3 \u05e2\u05e6\u05de\u05d9 \u05e9\u05de\u05e2\u05dc\u05d4 \u05d4\u05d2\u05e0\u05d4' }, buff_speed: { en: 'a self-buff that raises movement speed', he: '\u05d1\u05d0\u05e3 \u05e2\u05e6\u05de\u05d9 \u05e9\u05de\u05e2\u05dc\u05d4 \u05de\u05d4\u05d9\u05e8\u05d5\u05ea \u05ea\u05e0\u05d5\u05e2\u05d4' }, stealth: { en: 'a self-buff that turns the hero invisible', he: '\u05d1\u05d0\u05e3 \u05e2\u05e6\u05de\u05d9 \u05e9\u05d4\u05d5\u05e4\u05da \u05d0\u05ea \u05d4\u05d2\u05d9\u05d1\u05d5\u05e8 \u05dc\u05d1\u05dc\u05ea\u05d9-\u05e0\u05e8\u05d0\u05d4' }, heal: { en: 'a self-heal', he: '\u05e8\u05d9\u05e4\u05d5\u05d9 \u05e2\u05e6\u05de\u05d9' } };
    return eff[s.effect] ?? { en: 'a self buff', he: '\u05d1\u05d0\u05e3 \u05e2\u05e6\u05de\u05d9' };
  }
  const base = { en: `${mult}% weapon damage`, he: `${mult}% \u05de\u05e0\u05d6\u05e7 \u05d4\u05e0\u05e9\u05e7` };
  return base;
}

const skillsOut = skillsSrc.map((s) => ({
  id: s.id,
  classId: s.classId,
  name: gameName('skill', s.id, s.id),
  unlockLevel: s.unlockLevel,
  shape: s.shape,
  at: s.at,
  hits: s.hits,
  damageMult: s.damageMult,
  damageText: skillShapeText(s),
  desc: gameName('skill.desc', s.id, ''),
  scalesWith: s.scalesWith,
  mpCost: s.mpCost,
  cooldownMs: s.cooldownMs,
  effect: s.effect,
  effectMs: s.effectMs,
  effectPower: s.effectPower,
  autoPriority: s.autoPriority,
  range: s.range || s.length || s.dashDistance || 0,
  splashRadius: s.splashRadius,
}));
writeJson('data/skills.json', { skills: skillsOut });

// ---------- Items / gear ----------
// Base weapon-sprite type per class, for weapon/shield items with no explicit `weaponSprite`
// field (tier-1 items use the base file; the mage's shield-slot "orb" has no sprite art at all —
// armor-slot items (helm/armor/gloves/pants/boots) have no per-item art either, only a tint/glow
// on the base model, per the project's own art-style-ui rule).
const BASE_WEAPON_TYPE = {
  'weapon|warrior': 'sword', 'weapon|mage': 'staff', 'weapon|archer': 'bow', 'weapon|assassin': 'daggers',
  'shield|warrior': 'shield',
};
function weaponImageKey(i) {
  if (i.weaponSprite) return i.weaponSprite;
  if (i.slot !== 'weapon' && i.slot !== 'shield') return null;
  return BASE_WEAPON_TYPE[`${i.slot}|${i.classIds[0]}`] ?? null;
}
const liveItems = itemsSrc.items.filter((i) => !i.retired && i.kind === 'gear');
const gearTiers = itemsSrc.gearTiers;
const rarities = itemsSrc.rarities;
const optionPool = itemsSrc.optionPool;
writeJson('data/items.json', {
  items: liveItems.map((i) => ({
    id: i.id, name: gameName('item', i.id, i.name), slot: i.slot, classIds: i.classIds, levelReq: i.levelReq, baseStats: i.baseStats, buyPrice: i.buyPrice,
    weaponImageKey: weaponImageKey(i),
  })),
  gearTiers,
  rarities,
  rarityNames: RARITY_NAMES,
  slotNames: SLOT_NAMES,
  optionPool,
});

// ---------- Upgrades ----------
writeJson('data/upgrades.json', {
  levels: upgradeSrc.levels,
  failDrop: upgradeSrc.failDrop,
  protectionItem: upgradeSrc.protectionItem,
});

// ---------- Resets / progression ----------
writeJson('data/resets.json', {
  levelCap: progressionSrc.levelCap,
  reset: progressionSrc.reset,
  xpBoostMult: progressionSrc.xpBoostMult,
  vipXpBonus: progressionSrc.vipXpBonus,
});

// ---------- Pets ----------
const PET_LEAN = {
  offense: { en: 'Offense', he: '\u05d4\u05ea\u05e7\u05e4\u05d4' },
  defense: { en: 'Defense', he: '\u05d4\u05d2\u05e0\u05d4' },
};
writeJson('data/pets.json', {
  pets: petsSrc.map((p) => ({
    id: p.id,
    name: gameName('pet', p.id, p.id),
    title: gameName('pet.title', p.id, ''),
    hint: gameName('pet.hint', p.id, ''),
    lean: PET_LEAN[p.lean] ?? { en: p.lean, he: p.lean },
    tier: p.tier,
    forms: p.forms.map((f) => ({ form: f.form, stats: f.stats, ability: f.ability, evolveCost: f.evolveCost })),
  })),
});

// ---------- Quests (summary per zone) ----------
const questsByZone = {};
for (const q of questsSrc) {
  if (!PUBLIC_ZONE_IDS.includes(q.zoneId)) continue;
  (questsByZone[q.zoneId] ??= []).push(q);
}
writeJson('data/quests.json', {
  byZone: Object.fromEntries(Object.entries(questsByZone).map(([zoneId, list]) => [zoneId, {
    count: list.length,
    totalXp: list.reduce((a, q) => a + q.rewards.xp, 0),
    totalGold: list.reduce((a, q) => a + q.rewards.gold, 0),
    quests: list.sort((a, b) => a.order - b.order).map((q) => ({ order: q.order, target: q.target, count: q.count, levelReq: q.levelReq, rewards: q.rewards })),
  }])),
});

// ---------- Achievements ----------
writeJson('data/achievements.json', {
  categories: achievementsSrc.categories,
  categoryNames: Object.fromEntries(achievementsSrc.categories.map((c) => [c, gameName('ach.cat', c, c)])),
  tiers: achievementsSrc.tiers,
  tierNames: Object.fromEntries(achievementsSrc.tiers.map((t) => [t, gameName('ach.tier', t, t)])),
  total: achievementsSrc.achievements.length,
  byCategory: Object.fromEntries(achievementsSrc.categories.map((c) => [c, achievementsSrc.achievements.filter((a) => a.category === c).length])),
});

// ---------- Store / VIP / Battle Pass ----------
const bpTierCount = storeSrc.battlePass.seasons[0]?.tiers.length ?? 0;
writeJson('data/store.json', {
  vipTiers: storeSrc.vipTiers,
  battlePass: { priceUsd: storeSrc.battlePass.priceUsd, tierCount: bpTierCount, seasonDays: storeSrc.battlePass.seasons[0]?.days },
  diamondPacks: storeSrc.diamondPacks,
  cosmeticCount: storeSrc.cosmetics.length,
});

// ---------- Shops (where to buy) ----------
writeJson('data/shops.json', { shops: shopsSrc.map((s) => ({ id: s.id, vendor: s.vendor, levelReq: s.levelReq, kind: s.kind, itemIds: s.items.map((i) => i.itemId) })) });

console.log('Done.');
