/* =========================================================
   SITE SETTINGS: edit these to update the site
   ========================================================= */
const SITE = {
  name: "LyHeng's Catsitting",
  email: "lopoohno@gmail.com",
  phone: "+855 97 913 2232",
  area: "Phnom Penh, Cambodia",

  // Social links: paste the full URLs. Leave one as "" to hide it.
  social: {
    telegram: "https://t.me/lyheng_camb0",
    facebook: "https://www.facebook.com/ly.heng.1232760",
    instagram: "https://www.instagram.com/ly_h9ng/",
  },

};

/* =========================================================
   Shared header + footer
   ========================================================= */
const SOCIAL = [
  ["telegram", "Telegram", `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 4.2 2.9 11.4c-1.3.5-1.2 1.3-.2 1.6l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.6zM9.4 14.3l9-8.2c.4-.3-.1-.5-.6-.2L6.9 12.9"/></svg>`],
  ["facebook", "Facebook", `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>`],
  ["instagram", "Instagram", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`],
];

const PHONE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>`;
const MAIL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;

// Only the networks with a URL filled in
const socialLinks = () => SOCIAL.filter(([key]) => SITE.social && SITE.social[key]);
// Two versions of the cat: the orange cat in light mode, the Siamese in dark mode
const CAT_SVG = `<img class="logo-light" src="images/logo.svg" alt="" width="36" height="36"><img class="logo-dark" src="images/logo-dark.svg" alt="" width="36" height="36">`;

const PAGES = [
  ["index.html", "Home"],
  ["about.html", "Meet LyHeng"],
  ["packages.html", "Packages"],
  ["contact.html", "Get in Touch"],
];

function renderChrome() {
  const current = location.pathname.split("/").pop() || "index.html";
  const links = PAGES.map(([href, label]) =>
    `<li><a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a></li>`
  ).join("");

  const header = document.querySelector("[data-header]");
  if (header) {
    header.outerHTML = `
      <header class="site-header">
        <nav class="nav container" aria-label="Main">
          <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-drawer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
          <a class="brand" href="index.html">${CAT_SVG}<span>${SITE.name}</span></a>
          <ul class="nav-links">${links}</ul>
          <div class="nav-actions">
            <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode">
              <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
              <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            </button>
          </div>
        </nav>
      </header>
      <div class="drawer-backdrop" data-drawer-close></div>
      <aside class="drawer" id="site-drawer" aria-label="Menu" aria-hidden="true" inert>
        <div class="drawer-head">
          <a class="brand" href="index.html">${CAT_SVG}<span>${SITE.name}</span></a>
          <button class="drawer-close" type="button" data-drawer-close aria-label="Close menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <ul class="drawer-links">${links}</ul>
        <div class="drawer-foot">
          <button class="theme-switch" type="button" role="switch" data-theme-toggle aria-checked="false">
            <span class="theme-switch-icon"><svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span>
            <span class="theme-switch-label">Dark mode</span>
            <span class="switch" aria-hidden="true"></span>
          </button>
          ${socialLinks().length ? `<div class="social-icons">${socialLinks().map(([key, label, icon]) =>
            `<a href="${SITE.social[key]}" target="_blank" rel="noopener" aria-label="${label}" title="${label}">${icon}</a>`
          ).join("")}</div>` : ""}
        </div>
      </aside>`;
  }

  const footer = document.querySelector("[data-footer]");
  if (footer) {
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <a class="brand" href="index.html">${CAT_SVG}<span>${SITE.name}</span></a>
            <p class="footer-blurb">In-home cat sitting in Phnom Penh, so your cat can stay home while you're away.</p>
            ${socialLinks().length ? `<div class="social-icons">${socialLinks().map(([key, label, icon]) =>
              `<a href="${SITE.social[key]}" target="_blank" rel="noopener" aria-label="${label}" title="${label}">${icon}</a>`
            ).join("")}</div>` : ""}
          </div>
          <nav aria-label="Footer">
            <h4>Pages</h4>
            <ul class="footer-links">${PAGES.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul>
          </nav>
          <div>
            <h4>Get in touch</h4>
            <ul class="footer-links">
              <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
              <li><a href="tel:${SITE.phone.replace(/[^\d+]/g, "")}">${SITE.phone}</a></li>
              ${socialLinks().map(([key, label]) => `<li><a href="${SITE.social[key]}" target="_blank" rel="noopener">${label}</a></li>`).join("")}
            </ul>
          </div>
        </div>
        <div class="container footer-bottom">&copy; ${new Date().getFullYear()} ${SITE.name}</div>
      </footer>`;
  }

  // Light / dark mode: the header button (desktop) and the switch in the menu (mobile)
  const themeBtns = document.querySelectorAll("[data-theme-toggle]");
  if (themeBtns.length) {
    const root = document.documentElement;
    const favicon = document.querySelector('link[rel="icon"]');
    const sync = () => {
      const dark = root.dataset.theme === "dark";
      if (favicon) favicon.href = dark ? "images/logo-dark.svg" : "images/logo.svg";
      themeBtns.forEach((b) => {
        if (b.getAttribute("role") === "switch") b.setAttribute("aria-checked", String(dark));
        else b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      });
    };
    // Light from 6am to 8pm (visitor's local time), dark otherwise.
    // Tapping the toggle overrides that until the next switch time.
    const DAY_START = 6, DAY_END = 20;
    const timeTheme = (d = new Date()) => (d.getHours() >= DAY_START && d.getHours() < DAY_END ? "light" : "dark");
    const nextSwitch = (d = new Date()) => {
      const n = new Date(d);
      n.setMinutes(0, 0, 0);
      const h = d.getHours();
      if (h < DAY_START) n.setHours(DAY_START);
      else if (h < DAY_END) n.setHours(DAY_END);
      else { n.setDate(n.getDate() + 1); n.setHours(DAY_START); }
      return n.getTime();
    };
    const override = () => {
      try {
        const o = JSON.parse(localStorage.getItem("themeOverride") || "null");
        return o && o.until > Date.now() ? o.theme : null;
      } catch (e) { return null; }
    };
    try { localStorage.removeItem("theme"); } catch (e) {} // old always-on setting
    let t;
    const apply = (theme, animate) => {
      if (root.dataset.theme === theme) return;
      if (animate) {
        root.classList.add("theme-anim");
        clearTimeout(t);
        t = setTimeout(() => root.classList.remove("theme-anim"), 450);
      }
      root.dataset.theme = theme;
      sync();
    };
    apply(override() || timeTheme(), false);
    sync();
    // Switch over on its own while the page is open
    setInterval(() => apply(override() || timeTheme(), true), 60000);
    themeBtns.forEach((b) => b.addEventListener("click", () => {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        if (theme === timeTheme()) localStorage.removeItem("themeOverride");
        else localStorage.setItem("themeOverride", JSON.stringify({ theme, until: nextSwitch() }));
      } catch (e) {}
      apply(theme, true);
    }));
  }

  // Side menu (mobile)
  const toggle = document.querySelector(".nav-toggle");
  const drawer = document.querySelector(".drawer");
  if (toggle && drawer) {
    const root = document.documentElement;
    const setOpen = (open) => {
      root.classList.toggle("drawer-open", open);
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      drawer.inert = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) drawer.querySelector(".drawer-close").focus({ preventScroll: true });
      else if (drawer.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    };
    toggle.addEventListener("click", () => setOpen(true));
    document.querySelectorAll("[data-drawer-close]").forEach((el) => el.addEventListener("click", () => setOpen(false)));
    drawer.querySelectorAll(".drawer-links a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("open")) setOpen(false); });
    matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  }

  // Contact tiles (contact page)
  const tiles = document.querySelector("[data-contact-tiles]");
  if (tiles) {
    const copy = {
      telegram: ["Chat with me directly.", "Open chat"],
      facebook: ["Send me a message on Facebook.", "Send a message"],
      instagram: ["Follow along or send a DM.", "Send a DM"],
    };
    const big = socialLinks().map(([key, label, icon]) => `
      <a class="tile" href="${SITE.social[key]}" target="_blank" rel="noopener">
        <span class="tile-icon">${icon}</span>
        <h2>${label}</h2>
        <p>${copy[key][0]}</p>
        <span class="tile-link">${copy[key][1]} &rsaquo;</span>
      </a>`).join("");
    const small = [
      [`tel:${SITE.phone.replace(/[^\d+]/g, "")}`, PHONE_SVG, "Call or text", SITE.phone],
      [`mailto:${SITE.email}`, MAIL_SVG, "Email", SITE.email],
    ].map(([href, icon, label, detail]) => `
      <a class="tile tile-wide" href="${href}">
        <span class="tile-icon">${icon}</span>
        <span><h2>${label}</h2><p>${detail}</p></span>
        <span class="tile-chevron" aria-hidden="true">&rsaquo;</span>
      </a>`).join("");
    tiles.innerHTML = `<div class="tile-row">${big}</div><div class="tile-row tile-row-2">${small}</div>`;
  }

  // Fill any [data-site="email"] etc. placeholders in page content
  document.querySelectorAll("[data-site]").forEach((el) => {
    const key = el.dataset.site;
    el.textContent = SITE[key];
    if (key === "email" && el.tagName === "A") el.href = `mailto:${SITE.email}`;
    if (key === "phone" && el.tagName === "A") el.href = `tel:${SITE.phone.replace(/[^\d+]/g, "")}`;
  });
}

/* =========================================================
   Animations
   ========================================================= */
const REVEAL = ['.page-head > *', '.contact-hero > *', '.hero > div:first-child > *', '.hero-art', 'main section > .eyebrow', 'main section > h2', '.grid-3 > .card', '.steps > li', '.faq > details', '.cta-band', '.about-grid > .portrait', '.about-grid > div > *', '.tile-row > .tile', '.send-me', '.contact-footnote',
  // Package builder screens
  '.config-head > *', '.pkg-grid > .pkg', '.config-visual', '.config-options > .opt', '.review', '.send', '.send-note', '.send-alt', '.config-foot'];

function initAnimations() {
  window.revealReady = true;

  // Header shadow once the page is scrolled
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const root = document.documentElement;
  if (!root.classList.contains("anim")) { window.revealObserve = () => {}; return; }

  // Play when 10% visible; reset once fully off-screen so it replays next time
  const io = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.intersectionRatio >= 0.1) e.target.classList.add("in");
      else if (!e.isIntersecting) e.target.classList.remove("in");
    });
  }, { threshold: [0, 0.1] });

  // Watch every reveal element inside `scope`. Pages that draw content
  // later (like the package builder) call this again after each render.
  window.revealObserve = (scope = document) => {
    const items = [...scope.querySelectorAll(REVEAL.join(","))];
    if (!io) { items.forEach((el) => el.classList.add("in")); return; }
    const counts = new Map(); // stagger siblings that share a parent
    items.forEach((el) => {
      const n = counts.get(el.parentElement) || 0;
      counts.set(el.parentElement, n + 1);
      el.style.setProperty("--d", `${Math.min(n, 6) * 90}ms`);
      io.observe(el);
    });
  };
  window.revealObserve(document);
}

renderChrome();
initAnimations();
