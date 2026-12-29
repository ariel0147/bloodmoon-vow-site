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

  return { fetchJSON, pick, el, mountFooter, mountBackToTop };
})();
