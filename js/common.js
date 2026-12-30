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
   * game guide's gear table so a 32px row icon can be inspected at full size. */
  function openImageModal({ src, title, subtitle }) {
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
    }
    modal.querySelector('.bv-modal-img').src = src;
    modal.querySelector('.bv-modal-img').alt = title || '';
    modal.querySelector('.bv-modal-title').textContent = title || '';
    modal.querySelector('.bv-modal-sub').textContent = subtitle || '';
    modal.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function closeImageModal() {
    const modal = document.getElementById('bvModal');
    if (modal) modal.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  return { fetchJSON, pick, el, mountFooter, mountBackToTop, mountScrollReveal, openImageModal, closeImageModal };
})();
