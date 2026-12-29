// Shared language state: 'en' | 'he', persisted in localStorage, read by every page.
(function () {
  const KEY = 'bv_lang';

  function getLang() {
    try {
      return localStorage.getItem(KEY) === 'he' ? 'he' : 'en';
    } catch {
      return 'en';
    }
  }

  function setLang(lang) {
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* private browsing: language just won't persist across pages */
    }
    applyLang(lang);
    document.dispatchEvent(new CustomEvent('bv:langchange', { detail: { lang } }));
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  }

  let siteStrings = null;
  async function loadSiteStrings() {
    if (siteStrings) return siteStrings;
    const res = await fetch('data/site-strings.json');
    siteStrings = await res.json();
    return siteStrings;
  }

  function t(key, lang) {
    lang = lang || getLang();
    const entry = siteStrings && siteStrings[key];
    if (!entry) return key;
    return entry[lang] || entry.en || key;
  }

  /** Walk the DOM applying data-i18n (text) / data-i18n-html (innerHTML) attributes. */
  function applyStrings(root) {
    root = root || document;
    const lang = getLang();
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'), lang);
    });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'), lang);
    });
    root.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      el.placeholder = t(el.getAttribute('data-i18n-ph'), lang);
    });
  }

  applyLang(getLang());
  window.BVI18n = { getLang, setLang, t, loadSiteStrings, applyStrings };
})();
