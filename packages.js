/* =========================================================
   PACKAGE SETTINGS: edit prices and options here
   ========================================================= */
const PRICING = {
  currency: "$",
  extraCatPerDay: 2.5, // for each cat after the first, per day

  packages: [
    {
      id: "single",
      name: "Single visit",
      tagline: "One visit a day. Feeding, litter and play.",
      price: 7, unit: "visit",
      visitsPerDay: 1,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    },
    {
      id: "twice",
      name: "Twice daily",
      tagline: "Morning and evening visits. Great for kittens and seniors.",
      price: 9, unit: "day",
      visitsPerDay: 2,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/></svg>`,
    },
    {
      id: "allday",
      name: "All day",
      tagline: "I stay with your cat for the day. Priced by the hour.",
      price: 5, unit: "hour",
      minHours: 4, maxHours: 12, defaultHours: 8,
      visitsPerDay: 1,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>`,
    },
  ],

  // Longer visits (not offered for All day)
  extendedVisit: { label: "Extended", detail: "About 60 minutes", price: 2.5 }, // per visit

  // Extras. unit: "visit" (charged every visit), "day", "booking" (once), or price 0 for free
  addons: [
    { id: "play",    name: "Extra playtime",       detail: "15 more minutes of play with wand toys and treats.", price: 1, unit: "visit", not: ["allday"] },
    { id: "brush",   name: "Brushing & grooming",  detail: "A gentle brush to keep coats tidy and hairballs down.", price: 1, unit: "day" },
    { id: "video",   name: "Video check-in",       detail: "A short live video call so you can see your cat.", price: 0 },
    { id: "litter",  name: "Full litter change",   detail: "Empty, wash and refill the litter box once.", price: 5, unit: "booking" },
    { id: "meds",    name: "Medication",           detail: "Pills, liquids or drops, given as you show me.", price: 0 },
    { id: "plants",  name: "Plant watering",       detail: "Keep your plants alive while you're away.", price: 0 },
    { id: "mail",    name: "Mail & trash",         detail: "Bring in the mail and take out the trash.", price: 0 },
  ],
};

/* =========================================================
   Package builder
   ========================================================= */
(function initConfigurator() {
  const root = document.querySelector("[data-configurator]");
  if (!root) return;

  const $ = (n) => `${PRICING.currency}${Number.isInteger(n) ? n : n.toFixed(2)}`;
  const unitLabel = { visit: "visit", day: "day", hour: "hour", booking: "booking" };
  const state = { pkg: null, start: null, end: null, days: 0, hours: 8, extended: false, cats: 1, addons: new Set(), notes: "",
    customer: { name: "", contact: "", address1: "", address2: "" }, invoiceNo: null, invoiceFor: "" };

  // ---------- Dates ----------
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + 12, 1);
  const calView = new Date(firstMonth);
  const fmtDay = (d, opts = {}) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", ...opts });
  const fmtLong = (d) => fmtDay(d, { year: "numeric" });
  const dayCount = () => (state.start && state.end ? Math.round((state.end - state.start) / 86400000) + 1 : 0);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const dateRange = () => !state.start ? "" : !state.end || +state.start === +state.end
    ? fmtLong(state.start)
    : `${fmtLong(state.start)} to ${fmtLong(state.end)}`;
  const NOTES_MAX_WORDS = 300;
  const esc = (v) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const wordCount = (t) => (t.match(/\S+/g) || []).length;
  const pkg = () => PRICING.packages.find((p) => p.id === state.pkg);
  const addonsFor = (p) => PRICING.addons.filter((a) => !(a.not || []).includes(p.id));

  // ---------- Pricing ----------
  function quote() {
    const p = pkg();
    const lines = [];
    let perDay = 0;
    let once = 0;

    if (p.unit === "hour") {
      const v = p.price * state.hours;
      perDay += v;
      lines.push([`${p.name}: ${state.hours} hours × ${$(p.price)}`, v, "day"]);
    } else {
      const v = p.unit === "visit" ? p.price * p.visitsPerDay : p.price;
      perDay += v;
      lines.push([p.name, v, "day"]);
      if (state.extended) {
        const e = PRICING.extendedVisit.price * p.visitsPerDay;
        perDay += e;
        lines.push([`Extended visits (${p.visitsPerDay} × ${$(PRICING.extendedVisit.price)})`, e, "day"]);
      }
    }

    if (state.cats > 1) {
      const c = (state.cats - 1) * PRICING.extraCatPerDay;
      perDay += c;
      lines.push([`${state.cats - 1} extra cat${state.cats > 2 ? "s" : ""}`, c, "day"]);
    }

    for (const a of addonsFor(p)) {
      if (!state.addons.has(a.id)) continue;
      if (!a.price) { lines.push([a.name, 0, "free"]); continue; }
      if (a.unit === "booking") { once += a.price; lines.push([a.name, a.price, "once"]); continue; }
      const v = a.unit === "visit" ? a.price * p.visitsPerDay : a.price;
      perDay += v;
      lines.push([a.name, v, "day"]);
    }

    return { lines, perDay, once, total: perDay * state.days + once };
  }

  function customerLines() {
    const c = state.customer;
    const address = [c.address1, c.address2].map((v) => v.trim()).filter(Boolean).join(", ");
    const rows = [["Name", c.name], ["Contact", c.contact], ["Address", address]].filter(([, v]) => v.trim());
    return rows.length ? ["", ...rows.map(([k, v]) => `${k}: ${v.trim()}`)] : [];
  }

  // Structured rows for the PDF invoice
  function invoiceLines() {
    const p = pkg();
    const q = quote();
    const short = { month: "short", day: "numeric" };
    const range = +state.start === +state.end
      ? state.start.toLocaleDateString("en-US", { ...short, year: "numeric" })
      : `${state.start.toLocaleDateString("en-US", short)} – ${state.end.toLocaleDateString("en-US", { ...short, year: "numeric" })}`;
    return {
      range,
      lines: q.lines.map(([label, v, kind], i) => {
        const qty = kind === "day" ? state.days : 1;
        let sub = null;
        if (i === 0) sub = p.unit === "hour"
          ? `${range} · ${state.hours} hours a day`
          : `${range} · ${plural(p.visitsPerDay, "visit")} a day, ${state.extended ? "extended" : "standard"} length`;
        return { desc: label, sub, qty, unit: v, amount: v * qty, free: kind === "free" };
      }),
      total: q.total,
    };
  }

  function summaryText() {
    const p = pkg();
    const q = quote();
    const extras = addonsFor(p).filter((a) => state.addons.has(a.id)).map((a) => a.name);
    return [
      "Hi LyHeng! I'd like to book cat sitting:",
      state.invoiceNo ? `Invoice: ${state.invoiceNo}` : null,
      "",
      `Package: ${p.name}`,
      `Dates: ${dateRange()} (${plural(state.days, "day")})`,
      p.unit === "hour" ? `Hours per day: ${state.hours}` : `Visit length: ${state.extended ? "Extended (about 60 min)" : "Standard (about 30 min)"}`,
      `Cats: ${state.cats}`,
      `Extras: ${extras.length ? extras.join(", ") : "None"}`,
      state.notes.trim() ? `Notes: ${state.notes.trim()}` : null,
      ...customerLines(),
      "",
      `Estimated total: ${$(q.total)} (${$(q.perDay)}/day × ${plural(state.days, "day")}${q.once ? ` + ${$(q.once)} one-time` : ""})`,
    ].filter((l) => l !== null).join("\n");
  }

  // ---------- Views ----------
  // Draw a screen, then hand it to the site-wide scroll animations
  function show(view) {
    view();
    if (window.revealObserve) window.revealObserve(root);
  }

  function go(view) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    show(view);
  }

  function viewChoose() {
    root.innerHTML = `
      <header class="config-head">
        <span class="eyebrow">Packages</span>
        <h1>Which package is right for your cat?</h1>
        <p>Pick a starting point. You'll customize everything on the next step.</p>
      </header>
      <div class="pkg-grid">
        ${PRICING.packages.map((p) => `
          <button class="pkg" type="button" data-pkg="${p.id}">
            <span class="pkg-icon">${p.icon}</span>
            <h2>${p.name}</h2>
            <p>${p.tagline}</p>
            <span class="pkg-price">From ${$(p.price)}<small> / ${unitLabel[p.unit]}</small></span>
            <span class="pkg-cta">Customize &rsaquo;</span>
          </button>`).join("")}
      </div>
      <p class="config-foot">Not sure? <a href="contact.html">Message me</a> and we'll figure it out together.</p>`;
    root.querySelectorAll("[data-pkg]").forEach((b) =>
      b.addEventListener("click", () => {
        if (state.pkg !== b.dataset.pkg) { state.pkg = b.dataset.pkg; state.addons.clear(); state.extended = false; }
        const p = pkg();
        if (p.unit === "hour") state.hours = Math.min(Math.max(state.hours, p.minHours), p.maxHours) || p.defaultHours;
        go(viewCustomize);
      })
    );
  }

  const stepper = (name, value, min, max, suffix) => `
    <div class="stepper" data-stepper="${name}" data-min="${min}" data-max="${max}">
      <button type="button" data-step="-1" aria-label="Fewer">&minus;</button>
      <output aria-live="polite"><b>${value}</b> ${suffix}</output>
      <button type="button" data-step="1" aria-label="More">+</button>
    </div>`;

  const priceTag = (a) => a.price ? `+${$(a.price)} <small>/ ${unitLabel[a.unit]}</small>` : `<span class="free">Free</span>`;

  function viewCustomize() {
    const p = pkg();
    const hourly = p.unit === "hour";
    root.innerHTML = `
      <div class="config-layout">
        <aside class="config-visual">
          <div class="visual-card">
            <span class="visual-icon">${p.icon}</span>
            <span class="eyebrow">Customize</span>
            <h1>${p.name}</h1>
            <p>${p.tagline}</p>
            <button class="link-btn" type="button" data-back>&lsaquo; Change package</button>
          </div>
        </aside>

        <div class="config-options">
          <fieldset class="opt">
            <legend><b>When will you be away?</b> Tap your first day, then your last.</legend>
            <div class="cal-card">
              <div class="cal-head">
                <button class="cal-nav" type="button" data-cal="-1" aria-label="Previous month">&lsaquo;</button>
                <h3 data-cal-title aria-live="polite"></h3>
                <button class="cal-nav" type="button" data-cal="1" aria-label="Next month">&rsaquo;</button>
              </div>
              <div class="calendar" data-calendar></div>
              <div class="cal-summary">
                <span data-range></span>
                <button class="link-btn" type="button" data-clear hidden>Clear</button>
              </div>
            </div>
          </fieldset>

          ${hourly ? `
          <fieldset class="opt">
            <legend><b>How many hours a day?</b> ${$(p.price)} an hour, ${p.minHours} to ${p.maxHours} hours.</legend>
            ${stepper("hours", state.hours, p.minHours, p.maxHours, "hours")}
          </fieldset>` : `
          <fieldset class="opt">
            <legend><b>Visit length.</b> How long should each visit be?</legend>
            <div class="choice-grid">
              <label class="choice"><input type="radio" name="length" value="std"${state.extended ? "" : " checked"}>
                <span><b>Standard</b><small>About 30 minutes</small></span><em>Included</em></label>
              <label class="choice"><input type="radio" name="length" value="ext"${state.extended ? " checked" : ""}>
                <span><b>${PRICING.extendedVisit.label}</b><small>${PRICING.extendedVisit.detail}</small></span><em>+${$(PRICING.extendedVisit.price)} <small>/ visit</small></em></label>
            </div>
          </fieldset>`}

          <fieldset class="opt">
            <legend><b>How many cats?</b> +${$(PRICING.extraCatPerDay)} a day for each cat after the first.</legend>
            <div class="choice-grid cats">
              ${[1, 2, 3, 4, 5].map((n) => `
                <label class="choice choice-sm"><input type="radio" name="cats" value="${n}"${state.cats === n ? " checked" : ""}>
                  <span><b>${n}${n === 5 ? "+" : ""}</b><small>${n === 1 ? "cat" : "cats"}</small></span></label>`).join("")}
            </div>
          </fieldset>

          <fieldset class="opt">
            <legend><b>Add extras.</b> Pick anything you'd like done with or for your cat.</legend>
            <div class="choice-grid addons">
              ${addonsFor(p).map((a) => `
                <label class="choice"><input type="checkbox" name="addon" value="${a.id}"${state.addons.has(a.id) ? " checked" : ""}>
                  <span><b>${a.name}</b><small>${a.detail}</small></span><em>${priceTag(a)}</em></label>`).join("")}
            </div>
          </fieldset>

          <fieldset class="opt">
            <legend><b>Anything else?</b> Optional. Names, routines, quirks.</legend>
            <textarea name="notes" rows="3" aria-describedby="notes-count" placeholder="e.g. Mochi hides under the bed at first, Tofu needs wet food at 7pm">${esc(state.notes)}</textarea>
            <p class="word-count" id="notes-count" aria-live="polite">${wordCount(state.notes)} / ${NOTES_MAX_WORDS} words</p>
          </fieldset>
        </div>
      </div>

      <div class="config-bar">
        <div class="container config-bar-inner">
          <div>
            <span class="bar-label">Estimated total</span>
            <strong class="bar-total" data-total></strong>
            <span class="bar-sub" data-sub></span>
          </div>
          <button class="btn" type="button" data-review>Review</button>
        </div>
      </div>`;

    root.querySelector("[data-back]").addEventListener("click", () => go(viewChoose));
    root.querySelector("[data-review]").addEventListener("click", () => { if (dayCount()) go(viewReview); });

    root.querySelectorAll("[data-stepper]").forEach((s) => {
      s.addEventListener("click", (e) => {
        const b = e.target.closest("[data-step]");
        if (!b) return;
        const key = s.dataset.stepper;
        const v = Math.min(+s.dataset.max, Math.max(+s.dataset.min, state[key] + +b.dataset.step));
        state[key] = v;
        s.querySelector("output").innerHTML = `<b>${v}</b> hours`;
        syncSteppers();
        updateTotal();
      });
    });

    root.addEventListener("change", (e) => {
      const t = e.target;
      if (t.name === "length") state.extended = t.value === "ext";
      if (t.name === "cats") state.cats = +t.value;
      if (t.name === "addon") t.checked ? state.addons.add(t.value) : state.addons.delete(t.value);
      updateTotal();
      if (t.name === "length" || t.name === "cats") advance(t);
    });
    const notesCount = root.querySelector("#notes-count");
    root.querySelector("textarea[name=notes]").addEventListener("input", (e) => {
      const ta = e.target;
      if (wordCount(ta.value) > NOTES_MAX_WORDS) {
        // Keep the first 300 words, cut the rest
        const re = /\S+/g; let m, n = 0, end = 0;
        while ((m = re.exec(ta.value)) && n < NOTES_MAX_WORDS) { n++; end = m.index + m[0].length; }
        ta.value = ta.value.slice(0, end);
      }
      state.notes = ta.value;
      const n = wordCount(ta.value);
      notesCount.textContent = `${n} / ${NOTES_MAX_WORDS} words`;
      notesCount.classList.toggle("full", n >= NOTES_MAX_WORDS);
    });

    const cal = root.querySelector("[data-calendar]");
    root.querySelectorAll("[data-cal]").forEach((b) =>
      b.addEventListener("click", () => { calView.setMonth(calView.getMonth() + +b.dataset.cal); renderCalendar(); })
    );
    cal.addEventListener("click", (e) => {
      const b = e.target.closest("[data-date]");
      if (!b || b.disabled) return;
      const d = new Date(+b.dataset.date);
      if (!state.start || state.end) { state.start = d; state.end = null; }
      else if (d < state.start) { state.start = d; }
      else { state.end = d; }
      renderCalendar();
      updateTotal();
      if (state.end) advance(cal);
    });
    // Preview the range while choosing the last day
    cal.addEventListener("mouseover", (e) => {
      const b = e.target.closest("[data-date]");
      if (!b || !state.start || state.end) return;
      const h = +b.dataset.date;
      cal.querySelectorAll("[data-date]").forEach((c) => {
        const t = +c.dataset.date;
        c.classList.toggle("preview", t > +state.start && t <= h);
      });
    });
    cal.addEventListener("mouseleave", () => cal.querySelectorAll(".preview").forEach((c) => c.classList.remove("preview")));
    root.querySelector("[data-clear]").addEventListener("click", () => { state.start = state.end = null; renderCalendar(); updateTotal(); });

    renderCalendar();
    syncSteppers();
    updateTotal();
  }

  function renderCalendar() {
    const cal = root.querySelector("[data-calendar]");
    if (!cal) return;
    root.querySelector("[data-cal-title]").textContent = calView.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    root.querySelector('[data-cal="-1"]').disabled = calView <= firstMonth;
    root.querySelector('[data-cal="1"]').disabled = calView >= lastMonth;

    const dows = ["S", "M", "T", "W", "T", "F", "S"].map((d) => `<div class="dow">${d}</div>`).join("");
    let cells = "";
    for (let i = 0; i < calView.getDay(); i++) cells += `<div class="day empty"></div>`;
    const daysInMonth = new Date(calView.getFullYear(), calView.getMonth() + 1, 0).getDate();
    for (let n = 1; n <= daysInMonth; n++) {
      const d = new Date(calView.getFullYear(), calView.getMonth(), n);
      const cls = ["day"];
      const past = d < today;
      if (past) cls.push("past");
      if (+d === +today) cls.push("today");
      const isStart = state.start && +d === +state.start;
      const isEnd = state.end && +d === +state.end;
      if (isStart || isEnd) cls.push("selected");
      if (isStart && state.end && !isEnd) cls.push("range-start");
      if (isEnd && !isStart) cls.push("range-end");
      if (state.start && state.end && d > state.start && d < state.end) cls.push("in-range");
      cells += `<button type="button" class="${cls.join(" ")}" data-date="${+d}" aria-label="${fmtLong(d)}"${past ? " disabled" : ""}${isStart || isEnd ? ' aria-pressed="true"' : ""}>${n}</button>`;
    }
    cal.innerHTML = dows + cells;

    state.days = dayCount();
    const range = root.querySelector("[data-range]");
    range.innerHTML = !state.start ? "Pick your first day."
      : !state.end ? `<b>${fmtDay(state.start)}</b>. Now pick your last day, or tap it again for a single day.`
      : `<b>${dateRange()}</b> · ${plural(state.days, "day")}`;
    root.querySelector("[data-clear]").hidden = !state.start;
  }

  // Glide to the next question once one is answered
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let advanceTimer;
  function advance(fromEl) {
    const next = fromEl.closest(".opt")?.nextElementSibling;
    if (!next || !next.classList.contains("opt")) return;
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(() => {
      const headerH = (document.querySelector(".site-header")?.offsetHeight || 0) + 24;
      const top = next.getBoundingClientRect().top + scrollY - headerH;
      if (top > scrollY + 4) window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" }); // never jump back up
    }, 380);
  }

  function syncSteppers() {
    root.querySelectorAll("[data-stepper]").forEach((s) => {
      const v = state[s.dataset.stepper];
      s.querySelector('[data-step="-1"]').disabled = v <= +s.dataset.min;
      s.querySelector('[data-step="1"]').disabled = v >= +s.dataset.max;
    });
  }

  function updateTotal() {
    state.days = dayCount();
    const q = quote();
    const total = root.querySelector("[data-total]");
    const review = root.querySelector("[data-review]");
    total.classList.remove("bump"); void total.offsetWidth; total.classList.add("bump");
    if (!state.days) {
      total.textContent = `${$(q.perDay)} a day`;
      root.querySelector("[data-sub]").textContent = q.once ? `+ ${$(q.once)} one-time · pick your dates for the total` : "Pick your dates for the total";
      review.disabled = true;
      return;
    }
    total.textContent = $(q.total);
    root.querySelector("[data-sub]").textContent =
      `${$(q.perDay)} a day × ${plural(state.days, "day")}${q.once ? ` + ${$(q.once)} one-time` : ""}`;
    review.disabled = false;
  }

  function viewReview() {
    const p = pkg();
    const q = quote();
    const tg = SITE.social && SITE.social.telegram;
    const short = { month: "short", day: "numeric" };
    const subject = () => `Cat sitting: ${p.name}, ${state.start.toLocaleDateString(undefined, short)}${+state.end !== +state.start ? ` to ${state.end.toLocaleDateString(undefined, short)}` : ""}${state.invoiceNo ? ` (${state.invoiceNo})` : ""}`;
    // Keep the same invoice number unless the plan itself changes
    const planKey = JSON.stringify([state.pkg, +state.start, +state.end, state.hours, state.extended, state.cats, [...state.addons].sort()]);
    if (!state.invoiceNo || state.invoiceFor !== planKey) { state.invoiceNo = invoiceNumber(); state.invoiceFor = planKey; }
    const c = state.customer;

    root.innerHTML = `
      <header class="config-head">
        <span class="eyebrow">Review</span>
        <h1>Here's your ${p.name.toLowerCase()} plan.</h1>
        <p>Send it to me and I'll get back to you. Nothing is booked until I confirm.</p>
      </header>

      <div class="review card">
        <dl class="review-facts">
          <div><dt>Package</dt><dd>${p.name}</dd></div>
          <div class="wide"><dt>Dates</dt><dd>${dateRange()} <small>(${plural(state.days, "day")})</small></dd></div>
          ${p.unit === "hour" ? `<div><dt>Hours a day</dt><dd>${state.hours}</dd></div>` : `<div><dt>Visit length</dt><dd>${state.extended ? "Extended" : "Standard"}</dd></div>`}
          <div><dt>Cats</dt><dd>${state.cats}</dd></div>
        </dl>

        <table class="review-lines">
          ${q.lines.map(([label, v, kind]) => `
            <tr><td>${label}</td><td>${kind === "free" ? "Free" : `${$(v)}${kind === "day" ? " / day" : " once"}`}</td></tr>`).join("")}
          <tr class="review-total"><td>Estimated total<small>${$(q.perDay)} a day × ${plural(state.days, "day")}${q.once ? ` + ${$(q.once)} one-time` : ""}</small></td><td>${$(q.total)}</td></tr>
        </table>
        ${state.notes.trim() ? `<p class="review-notes"><b>Notes:</b> ${esc(state.notes.trim())}</p>` : ""}
      </div>

      <div class="review card details">
        <h2>Your details <small>So I know who's asking. Shown on your invoice and in your message.</small></h2>
        <div class="details-grid">
          <label class="field">
            <span>Your name <em class="req">Required</em></span>
            <input name="name" autocomplete="name" required aria-describedby="err-name" value="${esc(c.name)}" placeholder="e.g. Sophea Chan">
            <small class="field-error" id="err-name">Please enter your name.</small>
          </label>
          <label class="field">
            <span>Phone or Telegram <em class="req">Required</em></span>
            <input name="contact" autocomplete="tel" required aria-describedby="err-contact" value="${esc(c.contact)}" placeholder="e.g. @sophea or 012 345 678">
            <small class="field-error" id="err-contact">Please add a phone number or Telegram username.</small>
          </label>
          <label class="field wide">
            <span>Address line 1 <em class="opt-tag">Optional</em></span>
            <input name="address1" autocomplete="address-line1" value="${esc(c.address1)}" placeholder="e.g. House 12, Street 302">
          </label>
          <label class="field wide">
            <span>Address line 2 <em class="opt-tag">Optional</em></span>
            <input name="address2" autocomplete="address-line2" value="${esc(c.address2)}" placeholder="e.g. Sangkat Boeung Keng Kang 1, Khan Chamkarmon">
          </label>
        </div>
      </div>

      <div class="send">
        ${tg ? `<button class="btn" type="button" data-send="telegram">Copy &amp; open Telegram</button>` : ""}
        <a class="btn btn-outline" target="_blank" rel="noopener" data-gmail>Send with Gmail</a>
        <button class="btn btn-outline" type="button" data-send="copy">Copy summary</button>
        <button class="btn btn-outline" type="button" data-pdf>Download invoice (PDF)</button>
      </div>
      <p class="send-note" data-note>Telegram can't pre-fill messages, so this button copies your plan for you. Just paste it into the chat.</p>
      <p class="send-alt">Not on Gmail? <a data-mailto>Use your email app instead</a>.</p>
      <p class="config-foot"><button class="link-btn" type="button" data-edit>&lsaquo; Make changes</button></p>`;

    const refreshLinks = () => {
      const body = encodeURIComponent(summaryText());
      root.querySelector("[data-gmail]").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=${encodeURIComponent(subject())}&body=${body}`;
      root.querySelector("[data-mailto]").href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject())}&body=${body}`;
    };
    refreshLinks();
    root.querySelectorAll(".details-grid input").forEach((i) =>
      i.addEventListener("input", () => {
        state.customer[i.name] = i.value;
        if (i.value.trim()) i.closest(".field").classList.remove("invalid"), i.removeAttribute("aria-invalid");
        refreshLinks();
      })
    );

    // Name and contact must be filled in before anything is sent or downloaded
    const detailsOk = () => {
      const missing = ["name", "contact"].filter((k) => !state.customer[k].trim());
      root.querySelectorAll(".details-grid input[required]").forEach((i) => {
        const bad = missing.includes(i.name);
        i.closest(".field").classList.toggle("invalid", bad);
        bad ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid");
      });
      if (!missing.length) return true;
      const first = root.querySelector(`.details-grid input[name="${missing[0]}"]`);
      first.closest(".details").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      first.focus({ preventScroll: true });
      const note = root.querySelector("[data-note]");
      note.textContent = "Please fill in your name and a phone number or Telegram username first.";
      note.classList.add("ok");
      return false;
    };
    root.querySelector("[data-gmail]").addEventListener("click", (e) => { if (!detailsOk()) e.preventDefault(); });
    root.querySelector("[data-mailto]").addEventListener("click", (e) => { if (!detailsOk()) e.preventDefault(); });

    root.querySelector("[data-edit]").addEventListener("click", () => go(viewCustomize));
    root.querySelectorAll("[data-send]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!detailsOk()) return;
        let copied = false;
        try { await navigator.clipboard.writeText(summaryText()); copied = true; } catch (e) {}
        const note = root.querySelector("[data-note]");
        note.textContent = copied ? "Copied! Paste it into the chat and send." : "Couldn't copy automatically. Please use \"Send with Gmail\" instead.";
        note.classList.add("ok");
        if (b.dataset.send === "telegram") window.open(tg, "_blank", "noopener");
      })
    );

    const pdfBtn = root.querySelector("[data-pdf]");
    pdfBtn.addEventListener("click", async () => {
      if (!detailsOk()) return;
      const label = pdfBtn.textContent;
      pdfBtn.disabled = true;
      pdfBtn.textContent = "Preparing PDF…";
      try {
        const inv = invoiceLines();
        await downloadInvoicePdf({
          number: state.invoiceNo,
          issued: new Date(),
          packageName: p.name,
          period: inv.range,
          lines: inv.lines,
          total: inv.total,
          customer: state.customer,
          notes: state.notes.trim(),
        });
        const note = root.querySelector("[data-note]");
        note.textContent = `Invoice ${state.invoiceNo} downloaded. You can attach it when you message me.`;
        note.classList.add("ok");
      } catch (e) {
        const note = root.querySelector("[data-note]");
        note.textContent = "Sorry, the PDF couldn't be created. Please use one of the other options.";
        note.classList.add("ok");
      } finally {
        pdfBtn.disabled = false;
        pdfBtn.textContent = label;
      }
    });
  }

  // Allow linking straight to a package, e.g. packages.html#allday
  const start = location.hash.slice(1);
  if (PRICING.packages.some((p) => p.id === start)) { state.pkg = start; show(viewCustomize); }
  else show(viewChoose);
})();
