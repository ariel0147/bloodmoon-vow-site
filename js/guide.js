// Renders the full game guide from data/*.json. Nothing here is hand-typed game content —
// every number comes from the fetched JSON, which was itself generated from the game's own data.
(function () {
  const STAT_KEYS = ['STR', 'DEF', 'AGI', 'INT'];

  async function loadAll() {
    const [zones, monsters, classes, skills, items, upgrades, resets, pets, quests, achievements, store, copy, monsterManifest, iconManifest] =
      await Promise.all([
        'data/zones.json', 'data/monsters.json', 'data/classes.json', 'data/skills.json', 'data/items.json',
        'data/upgrades.json', 'data/resets.json', 'data/pets.json', 'data/quests.json', 'data/achievements.json',
        'data/store.json', 'data/guide-copy.json', 'img/monsters/manifest.json', 'img/icons/manifest.json',
      ].map((p) => BVCommon.fetchJSON(p).catch(() => null)));
    return { zones, monsters, classes, skills, items, upgrades, resets, pets, quests, achievements, store, copy, monsterManifest, iconManifest };
  }

  function pick(v, lang) { return BVCommon.pick(v, lang); }
  function el(tag, attrs, children) { return BVCommon.el(tag, attrs, children); }

  function monsterImg(id, manifest) {
    const entry = manifest && manifest[id];
    return entry ? 'img/' + entry.file : 'img/monsters/_placeholder.svg';
  }

  // Every live gear item has a real painted icon exported straight from the game's own
  // assets/art/icons (tools/gen-item-icons.mjs), named by item id — no fallback needed.
  function itemImg(item) {
    return `img/items/${item.id}.webp`;
  }

  /** A framed image box (ornate gold corners over a glowing backdrop), matching the site's
   * window style. `size` is the reserved width/height in px for layout before the image loads. */
  function imgFrame(src, alt, size, extraClass) {
    const box = el('div', { class: 'img-frame' + (extraClass ? ' ' + extraClass : '') }, [
      el('div', { class: 'frame-corner tl' }), el('div', { class: 'frame-corner tr' }),
      el('div', { class: 'frame-corner bl' }), el('div', { class: 'frame-corner br' }),
      el('img', { src, alt, loading: 'lazy', width: String(size), height: String(size) }),
    ]);
    return box;
  }

  // ---------- Static copy (data-copy paragraphs) ----------
  function applyCopy(copy, lang) {
    document.querySelectorAll('[data-copy]').forEach((node) => {
      const path = node.getAttribute('data-copy').split('.');
      let v = copy;
      for (const k of path) v = v && v[k];
      if (!v) return;
      node.textContent = pick(v, lang);
    });
    const list = document.getElementById('firstHourList');
    if (list && copy.start && copy.start.firstHour) {
      list.innerHTML = '';
      const items = copy.start.firstHour[lang] || copy.start.firstHour.en;
      items.forEach((t) => list.appendChild(el('li', {}, t)));
    }
  }

  // ---------- Zones ----------
  /** A horizontal (desktop) / vertical (mobile) path of nodes, one per public hunting ground in
   * order, mirroring the in-game world map's progression line. Purely a navigation aid over the
   * same real zone data already rendered below — no new facts, just another way to see them. */
  function renderZonePath(data, lang) {
    const mount = document.getElementById('zonePathMount');
    mount.innerHTML = '';
    const path = el('div', { class: 'zone-path' });
    (data.zones.zones || []).filter((z) => !z.secret).forEach((z) => {
      const node = el('a', { class: 'zone-path-node', href: '#zone-' + z.id }, [
        el('span', { class: 'zone-path-dot' }),
        el('span', { class: 'zone-path-label' }, [
          el('strong', {}, pick(z.name, lang)),
          el('span', { class: 'zone-path-level' }, `Lv. ${z.levelRange[0]}–${z.levelRange[1]}`),
        ]),
      ]);
      path.appendChild(node);
    });
    mount.appendChild(path);
  }

  function renderZones(data, lang) {
    const mount = document.getElementById('zonesMount');
    mount.innerHTML = '';
    const monstersByZone = {};
    (data.monsters.monsters || []).forEach((m) => { (monstersByZone[m.zoneId] ??= []).push(m); });

    (data.zones.zones || []).forEach((z) => {
      const block = el('div', { class: 'zone-block', id: 'zone-' + z.id, 'data-search-block': '1' });
      const head = el('div', { class: 'zone-head' }, [
        el('h3', {}, pick(z.name, lang)),
        el('span', { class: 'zone-level' }, z.secret ? '' : `Lv. ${z.levelRange[0]}–${z.levelRange[1]}`),
      ]);
      block.appendChild(head);
      block.appendChild(el('p', { class: 'zone-meta' }, pick(z.blurb, lang)));
      block.appendChild(el('p', { class: 'zone-meta' }, pick(z.entry, lang)));

      const grid = el('div', { class: 'mon-grid' });
      (monstersByZone[z.id] || []).filter((m) => !m.isBoss).forEach((m) => {
        const mName = pick(m.name, lang);
        const card = el('div', { class: 'frame mon-card', 'data-search-name': mName.toLowerCase() });
        card.appendChild(imgFrame(monsterImg(m.id, data.monsterManifest), mName, 220));
        card.appendChild(el('h4', {}, mName));
        card.appendChild(el('div', { class: 'mon-level' }, `Lv. ${m.level}`));
        card.appendChild(el('div', { class: 'mon-stats' }, [
          el('span', {}, `HP ${m.hp.toLocaleString()}`),
          el('span', {}, `DMG ${m.damage}`),
          el('span', {}, `DEF ${m.defense}`),
        ]));
        card.appendChild(el('p', { class: 'mon-tip' }, pick(m.tip, lang)));
        if (m.drops && pick(m.drops, lang)) {
          card.appendChild(el('p', { class: 'mon-drops' }, `${lang === 'he' ? 'שלל' : 'Drops'}: ${pick(m.drops, lang)}`));
        }
        grid.appendChild(card);
      });
      block.appendChild(grid);

      const boss = (monstersByZone[z.id] || []).find((m) => m.isBoss);
      if (boss) {
        const title = pick(boss.titleLocalized, lang) || pick(boss.name, lang);
        const bc = el('div', { class: 'frame frame-sigil boss-card', 'data-search-name': title.toLowerCase() });
        bc.appendChild(imgFrame(monsterImg(boss.id, data.monsterManifest), title, 420, 'boss-img'));
        const body = el('div', { class: 'boss-body' });
        body.appendChild(el('h4', {}, title));
        body.appendChild(el('div', { class: 'boss-stats' }, [
          el('span', {}, `Lv. ${boss.level}`),
          el('span', {}, `HP ${boss.hp.toLocaleString()}`),
          el('span', {}, `DMG ${boss.damage}`),
          el('span', {}, `DEF ${boss.defense}`),
          el('span', {}, `${lang === 'he' ? 'חזרה' : 'Respawn'}: ${Math.round(boss.respawnMs / 1000)}s`),
        ]));
        const atkList = el('ul', { class: 'boss-attacks' });
        (boss.attacks || []).forEach((a) => atkList.appendChild(el('li', {}, pick(a, lang))));
        body.appendChild(atkList);
        body.appendChild(el('p', { class: 'boss-tip' }, pick(boss.tip, lang)));
        if (boss.drops && pick(boss.drops, lang)) {
          body.appendChild(el('p', { class: 'boss-drops' }, `${lang === 'he' ? 'שלל' : 'Drops'}: ${pick(boss.drops, lang)}`));
        }
        bc.appendChild(body);
        block.appendChild(bc);
      }

      const qz = data.quests.byZone && data.quests.byZone[z.id];
      if (qz) {
        block.appendChild(el('p', { class: 'quest-summary' },
          lang === 'he'
            ? `${qz.count} משימות הריגה באזור זה — סה"כ ${qz.totalXp.toLocaleString()} XP ו-${qz.totalGold.toLocaleString()} זהב.`
            : `${qz.count} kill-quests in this zone — ${qz.totalXp.toLocaleString()} XP and ${qz.totalGold.toLocaleString()} gold total.`));
      }

      mount.appendChild(block);
    });

    // The secret final-boss zone is intentionally never fetched or referenced by id/name anywhere
    // in this site's data — this note is static, hand-written text, not sourced from the game data.
    mount.appendChild(el('div', { class: 'frame secret-note' },
      lang === 'he'
        ? 'אתגר סודי מסתתר מעבר לבקע התהומי. אנחנו לא חושפים פרטים עליו באתר — שאלו אותנו אם תרצו לדעת.'
        : 'A secret challenge lies beyond the Abyssal Rift. We’re not sharing details here — ask us if you want to know.'));
  }

  // ---------- Classes ----------
  const CLASS_ORDER = ['warrior', 'mage', 'archer', 'assassin'];
  function renderClassTabs(data, lang, active) {
    const tabs = document.getElementById('classTabs');
    tabs.innerHTML = '';
    CLASS_ORDER.forEach((id) => {
      const c = data.classes.classes.find((x) => x.id === id);
      const btn = el('button', { class: 'class-tab' + (id === active ? ' active' : '') }, pick(c.name, lang));
      btn.addEventListener('click', () => renderClasses(data, lang, id));
      tabs.appendChild(btn);
    });
  }

  function statBar(label, value, max) {
    const pct = Math.max(4, Math.min(100, Math.round((value / max) * 100)));
    return el('div', { class: 'stat-bar-row' }, [
      el('span', {}, label), el('div', { class: 'stat-bar-track' }, [el('div', { class: 'stat-bar-fill', style: `width:${pct}%` })]), el('span', {}, String(value)),
    ]);
  }

  /** A small canvas radar chart comparing all four classes' real base stats at a glance —
   * the same STR/DEF/AGI/INT numbers shown per-class below, just overlaid for comparison. */
  function renderClassRadar(data, lang) {
    const mount = document.getElementById('classRadarMount');
    mount.innerHTML = '';
    mount.appendChild(el('h3', { style: 'margin-top:0' }, lang === 'he' ? 'השוואת סטטים בין המחלקות' : 'Class Stat Comparison'));
    const size = 300;
    const canvas = el('canvas', { width: String(size), height: String(size), class: 'class-radar-canvas' });
    const wrap = el('div', { class: 'class-radar-wrap' }, [canvas]);
    mount.appendChild(wrap);
    const legend = el('div', { class: 'class-radar-legend' });
    mount.appendChild(legend);

    const classesInOrder = CLASS_ORDER.map((id) => data.classes.classes.find((c) => c.id === id)).filter(Boolean);
    const maxStat = Math.max(...classesInOrder.flatMap((c) => STAT_KEYS.map((k) => c.baseStats[k])));
    const rootStyle = getComputedStyle(document.documentElement);
    const colorFor = (id) => rootStyle.getPropertyValue('--class-' + id).trim();

    const ctx = canvas.getContext('2d');
    const cx = size / 2, cy = size / 2, radius = size * 0.32;
    const axisCount = STAT_KEYS.length;
    const angleFor = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / axisCount;

    [0.25, 0.5, 0.75, 1].forEach((f) => {
      ctx.beginPath();
      for (let i = 0; i <= axisCount; i++) {
        const a = angleFor(i % axisCount);
        const x = cx + Math.cos(a) * radius * f, y = cy + Math.sin(a) * radius * f;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(232,236,245,0.85)';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    STAT_KEYS.forEach((k, i) => {
      const a = angleFor(i);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius); ctx.stroke();
      ctx.fillText(k, cx + Math.cos(a) * (radius + 18), cy + Math.sin(a) * (radius + 18));
    });

    classesInOrder.forEach((c) => {
      const color = colorFor(c.id);
      ctx.beginPath();
      STAT_KEYS.forEach((k, i) => {
        const v = c.baseStats[k] / maxStat;
        const a = angleFor(i);
        const x = cx + Math.cos(a) * radius * v, y = cy + Math.sin(a) * radius * v;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = color + '2e';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    classesInOrder.forEach((c) => {
      legend.appendChild(el('span', { class: 'class-radar-chip' }, [
        el('span', { class: 'class-radar-dot', style: `background:${colorFor(c.id)}` }),
        pick(c.name, lang),
      ]));
    });
  }

  function renderClasses(data, lang, active) {
    renderClassTabs(data, lang, active);
    const mount = document.getElementById('classesMount');
    mount.innerHTML = '';
    const c = data.classes.classes.find((x) => x.id === active);
    const skillsForClass = data.skills.skills.filter((s) => s.classId === active);
    const maxStat = Math.max(...STAT_KEYS.map((k) => c.baseStats[k]));

    const panel = el('div', { class: 'class-panel active' });
    const portrait = el('img', { src: `img/heroes/${active}.webp`, alt: pick(c.name, lang), width: '160', height: '240' });
    window.BVCommon.attachTilt(portrait, { maxTilt: 10 });
    const head = el('div', { class: 'frame frame-sigil class-head' }, [
      portrait,
      el('div', {}, [
        el('h3', {}, pick(c.name, lang)),
        el('p', { style: 'color:var(--gold)' }, pick(c.tagline, lang)),
        el('p', { style: 'color:var(--text-dim);font-size:0.88rem' },
          `${lang === 'he' ? 'טווח התקפה' : 'Attack range'}: ${c.attackRange} · ${lang === 'he' ? 'מהירות התקפה' : 'Attack speed'}: ${c.attackSpeedMs}ms · ${lang === 'he' ? 'קריטי בסיס' : 'Base crit'}: ${Math.round(c.critBase * 100)}%`),
      ]),
    ]);
    panel.appendChild(head);

    const cols = el('div', { class: 'class-cols' }, [
      el('div', {}, [el('h3', {}, lang === 'he' ? 'יתרונות' : 'Strengths'), el('ul', {}, (pick(c.pros, lang) || []).map((t) => el('li', {}, t)))]),
      el('div', {}, [el('h3', {}, lang === 'he' ? 'חסרונות' : 'Weaknesses'), el('ul', {}, (pick(c.cons, lang) || []).map((t) => el('li', {}, t)))]),
    ]);
    panel.appendChild(cols);
    panel.appendChild(el('p', {}, pick(c.fit, lang)));

    panel.appendChild(el('h3', {}, lang === 'he' ? 'סטטים וסדר עדיפויות' : 'Stats & Priority'));
    const bars = el('div', { class: 'stat-bars' });
    STAT_KEYS.forEach((k) => bars.appendChild(statBar(pick(c.statNames[k], lang), c.baseStats[k], maxStat)));
    panel.appendChild(bars);
    panel.appendChild(el('p', { style: 'color:var(--text-dim);font-size:0.85rem' },
      (lang === 'he' ? 'נקודות מומלצות לכל רמה (מתוך 5): ' : 'Recommended points per level (out of 5): ') +
      STAT_KEYS.map((k) => `${pick(c.statNames[k], lang)} ${c.recommended[k]}`).join(' · ')));

    panel.appendChild(el('h3', {}, lang === 'he' ? 'מיומנויות' : 'Skills'));
    const chain = el('div', { class: 'zone-path skill-chain' });
    skillsForClass.slice().sort((a, b) => a.unlockLevel - b.unlockLevel).forEach((s) => {
      const iconPath = data.iconManifest && data.iconManifest.skills[s.id];
      chain.appendChild(el('div', { class: 'zone-path-node' }, [
        iconPath ? el('img', { class: 'skill-chain-icon', src: 'img/' + iconPath, alt: '' }) : el('span', { class: 'zone-path-dot' }),
        el('span', { class: 'zone-path-label' }, [
          el('strong', {}, pick(s.name, lang)),
          el('span', { class: 'zone-path-level' }, `Lv. ${s.unlockLevel}`),
        ]),
      ]));
    });
    panel.appendChild(chain);
    const table = el('table', { class: 'skill-table' });
    const thead = el('thead', {}, el('tr', {}, [
      el('th', {}, ''), el('th', {}, lang === 'he' ? 'מיומנות' : 'Skill'), el('th', {}, lang === 'he' ? 'רמה' : 'Lv'),
      el('th', {}, lang === 'he' ? 'נזק' : 'Damage'), el('th', {}, 'MP'), el('th', {}, lang === 'he' ? 'צינון' : 'CD'), el('th', {}, lang === 'he' ? 'אפקט' : 'Effect'),
    ]));
    table.appendChild(thead);
    const tbody = el('tbody');
    skillsForClass.slice().sort((a, b) => a.unlockLevel - b.unlockLevel).forEach((s) => {
      const iconPath = data.iconManifest && data.iconManifest.skills[s.id];
      const nameCell = el('td', {}, [el('div', {}, pick(s.name, lang))]);
      const descText = pick(s.desc, lang);
      if (descText) nameCell.appendChild(el('div', { class: 'skill-desc' }, descText));
      tbody.appendChild(el('tr', {}, [
        el('td', {}, iconPath ? el('img', { src: 'img/' + iconPath, alt: '' }) : ''),
        nameCell,
        el('td', {}, String(s.unlockLevel)),
        el('td', {}, pick(s.damageText, lang)),
        el('td', {}, String(s.mpCost)),
        el('td', {}, (s.cooldownMs / 1000) + 's'),
        el('td', {}, s.effect || '—'),
      ]));
    });
    table.appendChild(tbody);
    panel.appendChild(el('div', { class: 'table-scroll frame' }, table));

    panel.appendChild(el('h3', {}, lang === 'he' ? 'סדר עדיפויות לציד אוטומטי (מהגבוה ביותר)' : 'Auto-Hunt Priority (highest first)'));
    const plist = el('ul', { class: 'priority-list' });
    skillsForClass.slice().sort((a, b) => b.autoPriority - a.autoPriority).forEach((s) => {
      const iconPath = data.iconManifest && data.iconManifest.skills[s.id];
      plist.appendChild(el('li', {}, [iconPath ? el('img', { src: 'img/' + iconPath, alt: '' }) : null, pick(s.name, lang)]));
    });
    panel.appendChild(plist);

    panel.appendChild(el('p', { style: 'color:var(--text-dim)' },
      (lang === 'he' ? 'נשק: ' : 'Weapon: ') + c.weapons.join(', ')));

    const path = data.copy.classPath && data.copy.classPath[active];
    if (path) {
      panel.appendChild(el('h3', {}, lang === 'he' ? 'מסלול מומלץ' : 'Recommended Path'));
      const stages = [
        ['early', lang === 'he' ? 'תחילת המשחק' : 'Early game'],
        ['mid', lang === 'he' ? 'אמצע המשחק' : 'Mid game'],
        ['late', lang === 'he' ? 'סוף המשחק' : 'Late game'],
        ['postReset', lang === 'he' ? 'אחרי ריסט' : 'After a reset'],
      ];
      const pathList = el('div', { class: 'class-path' });
      stages.forEach(([key, label]) => {
        if (!path[key]) return;
        pathList.appendChild(el('div', { class: 'class-path-stage' }, [
          el('h4', {}, label),
          el('p', {}, pick(path[key], lang)),
        ]));
      });
      panel.appendChild(pathList);
    }

    mount.appendChild(panel);
  }

  // ---------- Gear ----------
  function renderGearRarity(data, lang) {
    const mount = document.getElementById('rarityTableMount');
    mount.innerHTML = '';
    const table = el('table', { class: 'rarity-table frame' });
    table.appendChild(el('thead', {}, el('tr', {}, [
      el('th', {}, lang === 'he' ? 'דרגה' : 'Rarity'), el('th', {}, lang === 'he' ? 'מכפיל סטטים' : 'Stat multiplier'), el('th', {}, lang === 'he' ? 'סטטים נוספים' : 'Bonus stats'),
    ])));
    const tbody = el('tbody');
    Object.entries(data.items.rarities).forEach(([name, r]) => {
      tbody.appendChild(el('tr', {}, [
        el('td', { class: 'rarity-' + name }, pick(data.items.rarityNames[name], lang) || name),
        el('td', {}, `×${r.mult}`),
        el('td', {}, String(r.options)),
      ]));
    });
    table.appendChild(tbody);
    mount.appendChild(el('div', { class: 'table-scroll' }, table));
  }

  function populateGearFilters(data, lang) {
    const classSel = document.getElementById('gearClassFilter');
    const slotSel = document.getElementById('gearSlotFilter');
    const allLabel = lang === 'he' ? 'הכול' : 'All';
    classSel.innerHTML = '';
    classSel.appendChild(el('option', { value: '' }, allLabel));
    CLASS_ORDER.forEach((id) => {
      const c = data.classes.classes.find((x) => x.id === id);
      classSel.appendChild(el('option', { value: id }, c ? pick(c.name, lang) : id));
    });
    const slots = [...new Set(data.items.items.map((i) => i.slot))];
    slotSel.innerHTML = '';
    slotSel.appendChild(el('option', { value: '' }, allLabel));
    slots.forEach((s) => slotSel.appendChild(el('option', { value: s }, pick(data.items.slotNames[s], lang) || s)));
  }

  function renderGearTable(data, lang) {
    const mount = document.getElementById('gearTableMount');
    const classFilter = document.getElementById('gearClassFilter').value;
    const slotFilter = document.getElementById('gearSlotFilter').value;
    const rows = data.items.items.filter((i) =>
      (!classFilter || i.classIds.includes(classFilter)) && (!slotFilter || i.slot === slotFilter));
    mount.innerHTML = '';
    if (rows.length === 0) {
      mount.appendChild(el('div', { class: 'empty-state' }, [
        el('strong', {}, lang === 'he' ? 'אין ציוד תואם' : 'No matching gear'),
        lang === 'he'
          ? 'אין פריטים במשבצת הזו עבור המחלקה שנבחרה — נסו שילוב אחר של מחלקה ומשבצת.'
          : 'No items in this slot for the chosen class — try a different class/slot combination.',
      ]));
      return;
    }
    const table = el('table', { class: 'gear-table' });
    table.appendChild(el('thead', {}, el('tr', {}, [
      el('th', {}, ''), el('th', {}, lang === 'he' ? 'שם' : 'Name'), el('th', {}, lang === 'he' ? 'משבצת' : 'Slot'),
      el('th', {}, lang === 'he' ? 'מחלקות' : 'Classes'), el('th', {}, lang === 'he' ? 'רמה נדרשת' : 'Level req'),
      el('th', {}, lang === 'he' ? 'סטטים' : 'Stats'), el('th', {}, lang === 'he' ? 'מחיר קנייה' : 'Buy price'),
    ])));
    const tbody = el('tbody');
    rows.forEach((i) => {
      const statsText = Object.entries(i.baseStats || {}).map(([k, v]) => `${k} ${v}`).join(', ');
      const iName = pick(i.name, lang);
      const classNames = i.classIds.map((id) => {
        const c = data.classes.classes.find((x) => x.id === id);
        return c ? pick(c.name, lang) : id;
      }).join(', ');
      const iconBtn = el('button', { type: 'button', class: 'gear-icon-btn', 'aria-label': iName }, [
        el('img', { src: itemImg(i), alt: '', width: '32', height: '32', loading: 'lazy' }),
      ]);
      const subLines = [
        `${pick(data.items.slotNames[i.slot], lang) || i.slot} • ${classNames}`,
        (lang === 'he' ? `רמה נדרשת ${i.levelReq}` : `Level req ${i.levelReq}`) + (statsText ? ` • ${statsText}` : ''),
        (lang === 'he' ? `מחיר קנייה: ${i.buyPrice.toLocaleString()}` : `Buy price: ${i.buyPrice.toLocaleString()}`),
      ];
      iconBtn.addEventListener('click', () => window.BVCommon.openImageModal({ src: itemImg(i), title: iName, subtitle: subLines.join('\n') }));
      tbody.appendChild(el('tr', { 'data-search-name': iName.toLowerCase() }, [
        el('td', { class: 'gear-icon-cell' }, iconBtn),
        el('td', {}, iName), el('td', {}, pick(data.items.slotNames[i.slot], lang) || i.slot), el('td', {}, classNames),
        el('td', {}, String(i.levelReq)), el('td', {}, statsText), el('td', {}, i.buyPrice.toLocaleString()),
      ]));
    });
    table.appendChild(tbody);
    mount.appendChild(table);
  }

  // ---------- Upgrades ----------
  function renderUpgrades(data, lang) {
    const mount = document.getElementById('upgradeTableMount');
    const table = el('table');
    table.appendChild(el('thead', {}, el('tr', {}, [
      el('th', {}, lang === 'he' ? 'דרגה' : 'Level'), el('th', {}, lang === 'he' ? 'אבן נדרשת' : 'Jewel'),
      el('th', {}, lang === 'he' ? 'סיכוי הצלחה' : 'Success chance'), el('th', {}, lang === 'he' ? 'עלות' : 'Fee'),
      el('th', {}, lang === 'he' ? 'בונוס סטטים' : 'Stat bonus'), el('th', {}, lang === 'he' ? 'בכישלון' : 'On failure'),
    ])));
    const tbody = el('tbody');
    data.upgrades.levels.forEach((lv) => {
      tbody.appendChild(el('tr', {}, [
        el('td', {}, '+' + lv.level), el('td', {}, lv.jewel.replace('jewel_', '')),
        el('td', {}, Math.round(lv.chance * 100) + '%'), el('td', {}, lv.fee.toLocaleString()),
        el('td', {}, '+' + lv.statBonusPct + '%'),
        el('td', {}, lang === 'he' ? `יורד ל-+${Math.max(0, lv.level - data.upgrades.failDrop - 1)}` : `Drops to +${Math.max(0, lv.level - data.upgrades.failDrop - 1)}`),
      ]));
    });
    table.appendChild(tbody);
    mount.innerHTML = '';
    mount.appendChild(table);
  }

  // ---------- Resets ----------
  function renderResetsKeep(data, lang) {
    const mount = document.getElementById('resetsKeepMount');
    const table = el('table');
    const tbody = el('tbody');
    data.copy.resetsKeep.en.forEach((_, idx) => {
      const row = data.copy.resetsKeep.en[idx];
      tbody.appendChild(el('tr', {}, [el('td', {}, pick(row.k, lang)), el('td', {}, pick(row.v, lang))]));
    });
    table.appendChild(tbody);
    mount.innerHTML = '';
    mount.appendChild(table);
  }

  // ---------- Systems ----------
  function renderPets(data, lang) {
    const mount = document.getElementById('petsMount');
    mount.innerHTML = '';
    const grid = el('div', { class: 'mon-grid' });
    data.pets.pets.forEach((p) => {
      const last = p.forms[p.forms.length - 1];
      const card = el('div', { class: 'frame mon-card' });
      card.appendChild(imgFrame(`img/pets/${p.id.replace('pet_', '')}_large.webp`, pick(p.name, lang), 220));
      card.appendChild(el('h4', {}, pick(p.name, lang)));
      const petTitle = pick(p.title, lang);
      if (petTitle) card.appendChild(el('div', { style: 'color:var(--gold);font-size:0.78rem' }, petTitle));
      card.appendChild(el('div', { class: 'mon-level' }, pick(p.lean, lang)));
      card.appendChild(el('p', { class: 'mon-tip' },
        (lang === 'he' ? 'דרגה 3: ' : 'Form 3: ') + Object.entries(last.stats).filter(([, v]) => v).map(([k, v]) => `${k} +${v}%`).join(', ')));
      const petHint = pick(p.hint, lang);
      if (petHint) card.appendChild(el('p', { class: 'mon-tip pet-hint' }, `${lang === 'he' ? 'איך משיגים אותה' : 'How to get it'}: ${petHint}`));
      grid.appendChild(card);
    });
    mount.appendChild(grid);
  }

  function renderAchievements(data, lang) {
    const mount = document.getElementById('achMount');
    mount.innerHTML = '';
    const grid = el('div', { class: 'ach-grid' });
    Object.entries(data.achievements.byCategory).forEach(([cat, count]) => {
      const catName = pick(data.achievements.categoryNames?.[cat], lang) || cat;
      grid.appendChild(el('div', { class: 'frame ach-tile' }, [
        el('div', { class: 'frame-corner tl' }), el('div', { class: 'frame-corner br' }),
        el('div', { class: 'ach-tile-count' }, String(count)),
        el('div', { class: 'ach-tile-name' }, catName),
      ]));
    });
    mount.appendChild(grid);
    mount.appendChild(el('p', { style: 'color:var(--text-dim);font-size:0.85rem;margin:14px 0 0' },
      (lang === 'he' ? `${data.achievements.total} הישגים בסך הכול.` : `${data.achievements.total} achievements in total.`)));

    const legend = el('div', { class: 'tier-legend' });
    (data.achievements.tiers || []).forEach((t) => {
      legend.appendChild(el('span', { class: 'tier-chip' }, [
        el('span', { class: 'tier-dot tier-' + t }), pick(data.achievements.tierNames?.[t], lang) || t,
      ]));
    });
    mount.appendChild(legend);
  }

  function renderStore(data, lang) {
    const mount = document.getElementById('storeMount');
    mount.innerHTML = '';
    const table = el('table');
    table.appendChild(el('thead', {}, el('tr', {}, [
      el('th', {}, lang === 'he' ? 'דרגת VIP' : 'VIP tier'), el('th', {}, lang === 'he' ? 'בונוס XP' : 'XP bonus'), el('th', {}, lang === 'he' ? 'משבצות בנק' : 'Bank slots'),
    ])));
    const tbody = el('tbody');
    data.store.vipTiers.forEach((v) => {
      tbody.appendChild(el('tr', {}, [el('td', {}, 'VIP ' + v.tier), el('td', {}, '+' + Math.round(v.xpBonus * 100) + '%'), el('td', {}, String(v.bankSlots))]));
    });
    table.appendChild(tbody);
    mount.appendChild(el('div', { class: 'table-scroll frame' }, table));
    mount.appendChild(el('p', { style: 'color:var(--text-dim);font-size:0.85rem;margin-top:10px' },
      (lang === 'he' ? `Battle Pass: ${data.store.battlePass.tierCount} דרגות, עונה בת ${data.store.battlePass.seasonDays} ימים.` : `Battle Pass: ${data.store.battlePass.tierCount} tiers, a ${data.store.battlePass.seasonDays}-day season.`)));
  }

  function renderGlossary(data, lang) {
    const mount = document.getElementById('glossaryMount');
    mount.innerHTML = '';
    data.copy.glossary.forEach((g) => {
      mount.appendChild(el('dt', {}, pick(g.term, lang)));
      mount.appendChild(el('dd', {}, pick(g.def, lang)));
    });
  }

  // ---------- Search ----------
  function setupSearch() {
    const input = document.getElementById('guideSearch');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      document.querySelectorAll('[data-search-name]').forEach((node) => {
        const match = !q || node.getAttribute('data-search-name').includes(q);
        node.classList.toggle('hidden-by-search', !match);
      });
    });
  }

  function showDataHealthBanner(data, lang) {
    const mount = document.getElementById('dataHealthBanner');
    if (!mount) return;
    const required = ['zones', 'monsters', 'classes', 'skills', 'items', 'upgrades', 'resets', 'pets', 'quests', 'achievements'];
    const missing = required.filter((k) => !data[k]);
    mount.innerHTML = '';
    if (!missing.length) return;
    const banner = el('div', { class: 'frame empty-state', style: 'margin-bottom:20px' }, [
      el('strong', {}, lang === 'he' ? 'חלק מהתוכן לא נטען' : 'Some content didn’t load'),
      lang === 'he'
        ? 'כנראה בעיית רשת זמנית. רענון הדף אמור לפתור את זה.'
        : 'Likely a temporary connection hiccup — reloading the page should fix it.',
    ]);
    const btn = el('button', { type: 'button', class: 'btn btn-ghost', style: 'margin-top:12px' }, lang === 'he' ? 'רענן' : 'Reload');
    btn.addEventListener('click', () => location.reload());
    banner.appendChild(btn);
    mount.appendChild(banner);
  }

  async function main() {
    const data = await loadAll();
    if (!data.zones || !data.classes) return;

    // One of the ~14 parallel fetches in loadAll() can occasionally fail on a flaky connection
    // (loadAll() turns that into a null dataset rather than rejecting). A single unguarded render
    // call throwing on a null dataset used to abort every section after it, leaving the rest of
    // the page silently blank with no visible error -- wrap each section so the others still render.
    function safeRender(name, fn) {
      try { fn(); } catch (err) { console.error('[guide] ' + name + ' failed to render:', err); }
    }

    function renderAllSections() {
      const lang = BVI18n.getLang();
      window.BVI18n.applyStrings(document.body);
      showDataHealthBanner(data, lang);
      safeRender('copy', () => applyCopy(data.copy, lang));
      safeRender('zonePath', () => renderZonePath(data, lang));
      safeRender('zones', () => renderZones(data, lang));
      safeRender('classRadar', () => renderClassRadar(data, lang));
      safeRender('classes', () => renderClasses(data, lang, CLASS_ORDER[0]));
      safeRender('gearRarity', () => renderGearRarity(data, lang));
      safeRender('gearFilters', () => populateGearFilters(data, lang));
      safeRender('gearTable', () => renderGearTable(data, lang));
      safeRender('upgrades', () => renderUpgrades(data, lang));
      safeRender('resetsKeep', () => renderResetsKeep(data, lang));
      safeRender('pets', () => renderPets(data, lang));
      safeRender('achievements', () => renderAchievements(data, lang));
      safeRender('store', () => renderStore(data, lang));
      safeRender('glossary', () => renderGlossary(data, lang));
      window.BVCommon.mountScrollReveal();
    }

    document.getElementById('gearClassFilter').addEventListener('change', () => renderGearTable(data, BVI18n.getLang()));
    document.getElementById('gearSlotFilter').addEventListener('change', () => renderGearTable(data, BVI18n.getLang()));
    setupSearch();
    window.BVCommon.mountScrollProgress();

    renderAllSections();
    document.addEventListener('bv:langchange', renderAllSections);

    // Content above the target renders after the browser's own hash-scroll already ran (it was
    // 0-height at that point), and images without explicit dimensions keep shifting layout as
    // they load — so re-scroll now, and again once everything has settled.
    const scrollToHash = () => {
      if (!location.hash) return;
      const target = document.querySelector(location.hash);
      if (target) target.scrollIntoView();
    };
    scrollToHash();
    window.addEventListener('load', scrollToHash);
    setTimeout(scrollToHash, 400);

    const toc = document.querySelectorAll('.guide-toc a');
    const sections = [...document.querySelectorAll('.guide-section')];
    const onScroll = () => {
      const y = window.scrollY + 120;
      let current = sections[0];
      sections.forEach((s) => { if (s.offsetTop <= y) current = s; });
      toc.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', main);
  else main();
})();
