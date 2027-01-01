// Builds the fixed top navigation on every page from data-i18n keys, highlights the current
// page/section, goes solid on scroll, and wires the language switch + mobile menu.
(function () {
  async function build() {
    await window.BVI18n.loadSiteStrings();
    const mount = document.getElementById('site-nav');
    if (!mount) return;
    const page = mount.getAttribute('data-page') || 'home';

    mount.innerHTML = `
      <nav class="topnav" id="topnav">
        <a class="nav-brand" href="index.html" aria-label="Bloodmoon Vow home">
          <img class="crest" src="img/icon.png" alt="" width="36" height="36" loading="eager">
          <span class="nav-title">Bloodmoon Vow</span>
        </a>
        <button class="nav-burger" id="navBurger" aria-label="Menu" aria-expanded="false">&#9776;</button>
        <ul class="nav-links" id="navLinks">
          <li><a href="index.html" data-i18n="nav.home" data-page="home"></a></li>
          <li><a href="news.html" data-i18n="nav.news" data-page="news"></a></li>
          <li><a href="leaderboard.html" data-i18n="nav.leaderboard" data-page="leaderboard"></a></li>
          <li class="has-sub">
            <a href="guide.html" data-i18n="nav.guide" data-page="guide"></a>
            <div class="submenu">
              <a href="guide.html#start" data-i18n="nav.guide.start"></a>
              <a href="guide.html#zones" data-i18n="nav.guide.zones"></a>
              <a href="guide.html#classes" data-i18n="nav.guide.classes"></a>
              <a href="guide.html#gear" data-i18n="nav.guide.gear"></a>
              <a href="guide.html#upgrades" data-i18n="nav.guide.upgrades"></a>
              <a href="guide.html#resets" data-i18n="nav.guide.resets"></a>
              <a href="guide.html#systems" data-i18n="nav.guide.systems"></a>
            </div>
          </li>
          <li class="lang-switch" role="group" aria-label="Language">
            <button type="button" data-lang="en">EN</button>
            <button type="button" data-lang="he">עב</button>
          </li>
        </ul>
      </nav>`;

    mount.querySelectorAll('[data-page]').forEach((a) => {
      if (a.getAttribute('data-page') === page) a.classList.add('active');
    });

    // "New" dot on the News link when there's an update the visitor hasn't seen yet.
    window.BVCommon.fetchJSON('data/news.json').then((news) => {
      const newsLink = mount.querySelector('a[data-page="news"]');
      if (!newsLink) return;
      const SEEN_KEY = 'bv_news_seen';
      if (page === 'news') {
        localStorage.setItem(SEEN_KEY, news.currentVersion);
      } else if (localStorage.getItem(SEEN_KEY) !== news.currentVersion) {
        newsLink.classList.add('has-news-dot');
      }
    }).catch(() => {});

    window.BVI18n.applyStrings(mount);
    window.BVI18n.applyStrings(document.body);
    syncLangButtons();

    const burger = document.getElementById('navBurger');
    const links = document.getElementById('navLinks');
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      links.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }));

    mount.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.addEventListener('click', () => window.BVI18n.setLang(btn.getAttribute('data-lang')));
    });

    const topnav = document.getElementById('topnav');
    const onScroll = () => topnav.classList.toggle('solid', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.BVCommon.mountBackToTop();
    window.BVCommon.mountScrollReveal();
    window.BVCommon.mountMusicToggle();
    window.BVCommon.mountSpotlight();
    window.BVCommon.mountBloodMoon();
    window.BVCommon.mountAtmosphere();
    window.BVCommon.mountLightning();

    document.addEventListener('bv:langchange', () => {
      window.BVI18n.applyStrings(mount);
      window.BVI18n.applyStrings(document.body);
      syncLangButtons();
    });
  }

  function syncLangButtons() {
    const lang = window.BVI18n.getLang();
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
