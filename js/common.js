// Small shared helpers used by every page.
window.BVCommon = (function () {
  async function fetchJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
  }

  function pick(entry, lang) {
    if (entry == null) return '';
    if (typeof entry === 'string') return entry;
    return entry[lang] ?? entry.en ?? '';
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else if (v !== null && v !== undefined) node.setAttribute(k, v);
    }
    for (const c of [].concat(children || [])) {
      if (c == null) continue;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return node;
  }

  function mountFooter(id) {
    const mount = document.getElementById(id || 'site-footer');
    if (!mount) return;
    mount.innerHTML = `
      <footer>
        <div class="wrap">
          <div class="footer-sigil">◆</div>
          <div class="footer-classes">
            <img src="img/heroes/warrior.webp" alt="Warrior" loading="lazy">
            <img src="img/heroes/mage.webp" alt="Mage" loading="lazy">
            <img src="img/heroes/archer.webp" alt="Archer" loading="lazy">
            <img src="img/heroes/assassin.webp" alt="Assassin" loading="lazy">
          </div>
          <p data-i18n="footer.rights"></p>
          <p><a href="https://ariel0147.github.io/bloodmoon-vow-privacy/" data-i18n="footer.privacy"></a></p>
        </div>
      </footer>`;
  }

  /** A floating "back to top" button, shown once the page has scrolled a bit. Shared across every
   * page since the guide can get long, but harmless (and unobtrusive) anywhere else too. */
  function mountBackToTop() {
    if (document.getElementById('backToTop')) return;
    const btn = el('button', { id: 'backToTop', 'aria-label': 'Back to top', type: 'button' }, '↑');
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);
    const onScroll = () => btn.classList.toggle('visible', window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /** Fades cards/sections in as they scroll into view. Safe to call repeatedly (e.g. after a
   * dynamic re-render on language change) — already-bound elements are skipped via `.reveal-bound`,
   * and anything already on screen at call time reveals immediately instead of waiting on a
   * scroll event that may never come. */
  function mountScrollReveal(root) {
    const scope = root || document;
    const selector = ['.frame', '.feature', '.class-card', '.mon-card', '.boss-card', '.news-card', '.section-head']
      .map((s) => s + ':not(.reveal-bound)').join(', ');
    const targets = scope.querySelectorAll(selector);
    if (!targets.length) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targets.forEach((t) => t.classList.add('reveal-bound'));
    if (prefersReduced) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((t) => {
      t.classList.add('reveal');
      obs.observe(t);
    });
  }

  /** A small reusable lightbox for zooming in on a single image with a caption — used by the
   * game guide's gear table so a 32px row icon can be inspected at full size, and by the homepage
   * gallery for full screenshots. `photo: true` (screenshots, real photos) drops the fixed 160px
   * icon-zoom box for a large responsive one sized off the image's own aspect ratio instead. */
  function openImageModal({ src, title, subtitle, photo }) {
    let modal = document.getElementById('bvModal');
    if (!modal) {
      modal = el('div', { id: 'bvModal', class: 'bv-modal', role: 'dialog', 'aria-modal': 'true' }, [
        el('div', { class: 'bv-modal-backdrop' }),
        el('div', { class: 'bv-modal-card' }, [
          el('button', { type: 'button', class: 'bv-modal-close', 'aria-label': 'Close' }, '×'),
          el('img', { class: 'bv-modal-img', alt: '' }),
          el('h3', { class: 'bv-modal-title' }),
          el('p', { class: 'bv-modal-sub' }),
        ]),
      ]);
      document.body.appendChild(modal);
      modal.querySelector('.bv-modal-backdrop').addEventListener('click', closeImageModal);
      modal.querySelector('.bv-modal-close').addEventListener('click', closeImageModal);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeImageModal(); });
      attachTilt(modal.querySelector('.bv-modal-img'), { maxTilt: 12 });
    }
    modal.querySelector('.bv-modal-img').src = src;
    modal.querySelector('.bv-modal-img').alt = title || '';
    modal.querySelector('.bv-modal-title').textContent = title || '';
    modal.querySelector('.bv-modal-sub').textContent = subtitle || '';
    modal.querySelector('.bv-modal-card').classList.toggle('is-photo', !!photo);
    modal.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function closeImageModal() {
    const modal = document.getElementById('bvModal');
    if (modal) modal.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  /** A light mouse-move tilt (rotateX/rotateY) for portraits/icons, skipped on touch devices
   * (no hover) and when the visitor prefers reduced motion. `el` must sit inside a parent with
   * CSS `perspective` set for the 3D effect to read. */
  function attachTilt(target, opts) {
    if (!target) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tilt = (opts && opts.maxTilt) || 10;
    const base = (opts && opts.baseTransform) || '';
    target.classList.add('bv-tilt');
    target.addEventListener('mousemove', (e) => {
      const rect = target.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      target.style.transform = `${base}rotateY(${(x * tilt).toFixed(2)}deg) rotateX(${(-y * tilt).toFixed(2)}deg)`;
    });
    target.addEventListener('mouseleave', () => { target.style.transform = ''; });
  }

  /** A thin fixed progress bar under the nav, filled by how far down the page the visitor has
   * scrolled — for long pages like the game guide. Safe to call more than once. */
  function mountScrollProgress() {
    if (document.getElementById('bvScrollProgress')) return;
    const fill = el('div', { class: 'bv-scroll-progress-fill' });
    document.body.appendChild(el('div', { id: 'bvScrollProgress', class: 'bv-scroll-progress' }, [fill]));
    function update() {
      const h = document.documentElement;
      const scrollable = h.scrollHeight - h.clientHeight;
      fill.style.width = (scrollable > 0 ? Math.min(100, (h.scrollTop / scrollable) * 100) : 0) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /** The ambient title-theme toggle, shared across every page so the choice (and the track
   * itself) follows the visitor as they navigate. Defaults to "on" unless the visitor has
   * explicitly turned it off before (remembered in localStorage) — a fresh page load still has
   * to honor the browser's autoplay policy, so the first-ever visit may need one click, but every
   * page after that first click attempts to keep playing automatically. */
  function mountMusicToggle() {
    if (document.getElementById('musicToggle')) return;
    const KEY = 'bv_music_on';
    const audio = el('audio', { id: 'bgMusic', src: 'audio/title-theme.mp3', loop: '', preload: 'none' });
    const btn = el('button', { type: 'button', id: 'musicToggle', 'aria-label': 'Toggle background music', 'aria-pressed': 'false' }, '♪');
    document.body.appendChild(audio);
    document.body.appendChild(btn);
    audio.volume = 0.35;
    function setVisual(on) {
      btn.classList.toggle('playing', on);
      btn.setAttribute('aria-pressed', String(on));
    }
    function tryPlay() {
      audio.play().then(() => setVisual(true)).catch(() => setVisual(false));
    }
    btn.addEventListener('click', () => {
      if (audio.paused) { localStorage.setItem(KEY, '1'); tryPlay(); }
      else { audio.pause(); localStorage.setItem(KEY, '0'); setVisual(false); }
    });
    if (localStorage.getItem(KEY) !== '0') tryPlay();
  }

  /** A soft glow that follows the cursor across any `.frame` card (CSS reads --spot-x/--spot-y
   * via `.frame::after`). One delegated listener for the whole page, skipped on touch devices. */
  function mountSpotlight() {
    if (window.__bvSpotlightBound) return;
    window.__bvSpotlightBound = true;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.frame');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
      card.style.setProperty('--spot-y', ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
    }, { passive: true });
  }

  function mountBloodMoon() {
    if (document.getElementById('bvBloodMoon')) return;
    // The homepage mounts a real three.js moon instead (js/moon3d.js) — set before this runs.
    if (document.documentElement.dataset.moon3d === '1') return;
    const moon = el('div', { id: 'bvBloodMoon' });
    document.body.appendChild(moon);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let ticking = false;
      function update() {
        moon.style.setProperty('--moon-y', Math.min(70, window.scrollY * 0.05).toFixed(1) + 'px');
        ticking = false;
      }
      window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(update); ticking = true; }
      }, { passive: true });
    }
  }

  function mountAtmosphere() {
    if (document.getElementById('bvAtmosphere')) return;
    document.body.appendChild(el('div', { id: 'bvAtmosphere' }));
  }

  /** Intermittent crimson lightning inside the storm clouds (site-wide, like the blood moon and
   * atmosphere it sits alongside): two jagged bolts plus a sky wash. Pure CSS keyframes, no JS
   * timer — this just mounts the nodes. */
  function mountLightning() {
    if (document.getElementById('bvLightning')) return;
    document.body.appendChild(el('div', { id: 'bvLightning' }, [
      el('div', { class: 'bv-wash' }),
      el('div', { class: 'bv-bolt b1' }),
      el('div', { class: 'bv-bolt b2' }),
    ]));
  }

  /** A handful of embers drifting up through `container` (the hero, usually) — randomized so
   * they don't look like a single repeating sprite. Skips entirely under reduced motion since
   * the CSS animation is already gated the same way; no point creating dead nodes. */
  function mountEmbers(container, count) {
    if (!container || container.querySelector('.ember')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < (count || 14); i++) {
      const left = (Math.random() * 100).toFixed(1) + '%';
      const duration = (6 + Math.random() * 5).toFixed(1) + 's';
      const delay = (Math.random() * 10).toFixed(1) + 's';
      const drift = Math.round((Math.random() - 0.5) * 60) + 'px';
      const scale = (0.6 + Math.random() * 0.9).toFixed(2);
      container.appendChild(el('div', {
        class: 'ember',
        style: `left:${left}; --ember-drift:${drift}; animation-duration:${duration}; animation-delay:${delay}; transform: scale(${scale});`,
      }));
    }
  }

  return {
    fetchJSON, pick, el, mountFooter, mountBackToTop, mountScrollReveal, openImageModal, closeImageModal,
    attachTilt, mountScrollProgress, mountMusicToggle, mountSpotlight, mountBloodMoon,
    mountAtmosphere, mountEmbers, mountLightning,
  };
})();
