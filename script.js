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

  // Days LyHeng is NOT available. Single days or ranges, as "YYYY-MM-DD".
  booked: [
    // "2027-01-10",
    // ["2027-01-15", "2027-01-18"],
  ],

  monthsAhead: 6, // how far ahead people can pick dates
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
const CAT_SVG = `<img src="images/logo.svg" alt="" width="36" height="36">`;

const PAGES = [
  ["index.html", "Home"],
  ["about.html", "Meet LyHeng"],
  ["schedule.html", "Availability"],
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
          <a class="brand" href="index.html">${CAT_SVG}<span>${SITE.name}</span></a>
          <ul class="nav-links">${links}</ul>
          <div class="nav-actions">
            <button class="theme-toggle" type="button" aria-label="Switch to dark mode">
              <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
              <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            </button>
            <button class="nav-toggle" aria-label="Open menu" aria-expanded="false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            </button>
          </div>
        </nav>
      </header>`;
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

  const themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    const root = document.documentElement;
    const sync = () => {
      const dark = root.dataset.theme === "dark";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    };
    if (!root.dataset.theme) {
      root.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    sync();
    themeBtn.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
      sync();
    });
  }

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Social buttons (schedule page sidebar)
  document.querySelectorAll("[data-social]").forEach((el) => {
    const items = socialLinks();
    if (!items.length) { el.remove(); return; }
    el.innerHTML = `<h3>${el.dataset.title || "Message me on"}</h3><div class="social-buttons">${items.map(([key, label, icon]) =>
      `<a class="social-btn" href="${SITE.social[key]}" target="_blank" rel="noopener">${icon}<span>${label}</span></a>`
    ).join("")}</div>`;
  });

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
   Helpers
   ========================================================= */
const pad = (n) => String(n).padStart(2, "0");
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const fmt = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });

/* =========================================================
   Availability calendar (view only)
   ========================================================= */
function bookedSet() {
  const set = new Set();
  for (const entry of SITE.booked) {
    if (Array.isArray(entry)) {
      const d = fromKey(entry[0]);
      const end = fromKey(entry[1]);
      while (d <= end) { set.add(toKey(d)); d.setDate(d.getDate() + 1); }
    } else {
      set.add(entry);
    }
  }
  return set;
}

function initSchedule() {
  const cal = document.getElementById("calendar");
  if (!cal) return;

  const booked = bookedSet();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + SITE.monthsAhead, 1);
  const view = new Date(firstMonth);

  const title = document.getElementById("cal-title");
  const prev = document.getElementById("cal-prev");
  const next = document.getElementById("cal-next");

  function render() {
    title.textContent = view.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    prev.disabled = view <= firstMonth;
    next.disabled = view >= lastMonth;

    const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<div class="dow">${d}</div>`).join("");
    const offset = view.getDay();
    const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    let cells = "";
    for (let i = 0; i < offset; i++) cells += `<div class="day empty" aria-hidden="true"></div>`;
    for (let n = 1; n <= daysInMonth; n++) {
      const d = new Date(view.getFullYear(), view.getMonth(), n);
      const cls = ["day"];
      let label = fmt(d);
      if (d < today) cls.push("past");
      else if (booked.has(toKey(d))) { cls.push("booked"); label += ", booked"; }
      else label += ", available";
      if (+d === +today) cls.push("today");
      cells += `<div class="${cls.join(" ")}" role="img" aria-label="${label}">${n}</div>`;
    }
    cal.innerHTML = dows + cells;
  }

  prev.addEventListener("click", () => { view.setMonth(view.getMonth() - 1); render(); });
  next.addEventListener("click", () => { view.setMonth(view.getMonth() + 1); render(); });

  render();
}

renderChrome();
initSchedule();
