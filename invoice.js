/* =========================================================
   PDF invoice (built in the browser with jsPDF, no backend)
   ========================================================= */
const INVOICE = {
  title: "Invoice",           // shown at the top of the PDF and in the file name
  numberPrefix: "CS",
  logo: "images/logo.svg",
  library: "vendor/jspdf.umd.min.js",
  accent: [200, 98, 62],      // light-mode terracotta, for the link
};

// Load jsPDF only when someone asks for a PDF
function loadJsPdf() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = INVOICE.library;
    s.onload = () => resolve(window.jspdf);
    s.onerror = () => reject(new Error("Could not load the PDF library"));
    document.head.appendChild(s);
  });
}

// Turn the SVG logo into a PNG that jsPDF can embed
function logoPng(size = 240) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      c.getContext("2d").drawImage(img, 0, 0, size, size);
      try { resolve(c.toDataURL("image/png")); } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = INVOICE.logo;
  });
}

// No backend means no running count, so numbers are 4 random characters.
// Look-alikes (0/O, 1/I/L) are left out so numbers are easy to read aloud.
function invoiceNumber() {
  const chars = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `${INVOICE.numberPrefix}-${code}`;
}

/*
  data = {
    number, issued (Date), packageName, period ("Jan 10 – Jan 14, 2027"),
    lines: [{ desc, sub, qty, unit, amount, free }],
    total, customer: { name, contact, address1, address2 }, notes
  }
*/
// The PDF's built-in font only covers basic Latin characters. Anything else
// (emoji, Khmer, curly quotes) makes jsPDF space out and stop wrapping the line,
// so swap in plain look-alikes and drop what can't be drawn.
let pdfDropped = false;
function pdfText(v) {
  const out = String(v ?? "")
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "\u00B7")
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/\r\n?/g, "\n");
  const kept = out.replace(/[^\n\t\x20-\x7E\u00A1-\u00FF]/g, "");
  if (kept !== out) pdfDropped = true;
  return kept.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

async function downloadInvoicePdf(data) {
  pdfDropped = false;
  const [{ jsPDF }, logo] = await Promise.all([loadJsPdf(), logoPng()]);
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const W = doc.internal.pageSize.getWidth();   // 595
  const H = doc.internal.pageSize.getHeight();  // 842
  const L = 42, R = W - 42;
  const money = (n) => `$${n.toFixed(2)}`;
  const ink = () => doc.setTextColor(26, 26, 26);
  const grey = () => doc.setTextColor(110, 110, 110);
  const font = (style, size) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  const rule = (y, x1 = L, x2 = R, w = 0.5, c = 215) => { doc.setDrawColor(c); doc.setLineWidth(w); doc.line(x1, y, x2, y); };
  const BOTTOM = H - 90; // keep clear of the footer
  // Start a new page when the next block won't fit
  const room = (need) => { if (y + need > BOTTOM) { doc.addPage(); y = 64; } };

  // ---------- Title + logo ----------
  ink();
  font("bold", 22);
  doc.text(INVOICE.title, L, 64);
  if (logo) doc.addImage(logo, "PNG", R - 46, 36, 46, 46);

  // ---------- Details ----------
  let y = 108;
  const meta = [
    ["Invoice number", data.number, true],
    ["Date of issue", data.issued.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })],
    ["Service dates", data.period],
    ["Package", data.packageName],
  ];
  for (const [label, value, bold] of meta) {
    font(bold ? "bold" : "normal", 9.5);
    doc.text(label, L, y);
    doc.text(pdfText(value), L + 96, y);
    y += 15;
  }

  // ---------- From / Bill to ----------
  y += 22;
  const colB = L + 262;
  font("bold", 9.5);
  doc.text(SITE.name, L, y);
  doc.text("Bill to", colB, y);
  font("normal", 9.5);
  const telegram = SITE.social && SITE.social.telegram ? `Telegram: @${SITE.social.telegram.split("/").pop()}` : null;
  const from = [SITE.area, SITE.phone, SITE.email, telegram].filter(Boolean);
  const c = data.customer || {};
  const billTo = [c.name, c.address1, c.address2, c.contact].map(pdfText).filter(Boolean);
  from.forEach((line, i) => doc.text(line, L, y + 17 + i * 14));
  if (billTo.length) billTo.forEach((line, i) => doc.text(doc.splitTextToSize(line, R - colB)[0], colB, y + 17 + i * 14));
  else { grey(); doc.text("Not provided", colB, y + 17); ink(); }
  y += 17 + Math.max(from.length, billTo.length || 1) * 14 + 22;

  // ---------- Headline total ----------
  font("bold", 15);
  doc.text(pdfText(`${money(data.total)} USD for ${data.period}`), L, y);
  y += 20;
  if (SITE.social && SITE.social.telegram) {
    font("bold", 9.5);
    doc.setTextColor(...INVOICE.accent);
    const label = "Message LyHeng on Telegram";
    doc.textWithLink(label, L, y, { url: SITE.social.telegram });
    doc.setDrawColor(...INVOICE.accent);
    doc.setLineWidth(0.6);
    doc.line(L, y + 1.5, L + doc.getTextWidth(label), y + 1.5);
    ink();
  }
  y += 34;

  // ---------- Line items ----------
  const xQty = L + 330, xUnit = L + 410, xAmt = R;
  font("normal", 8.5);
  doc.text("Description", L, y);
  doc.text("Qty", xQty, y, { align: "right" });
  doc.text("Unit price", xUnit, y, { align: "right" });
  doc.text("Amount", xAmt, y, { align: "right" });
  y += 7;
  rule(y, L, R, 1, 26);
  y += 17;

  for (const line of data.lines) {
    room(line.sub ? 34 : 20);
    font("normal", 9.5);
    doc.text(pdfText(line.desc), L, y);
    doc.text(String(line.qty), xQty, y, { align: "right" });
    doc.text(line.free ? "-" : money(line.unit), xUnit, y, { align: "right" });
    doc.text(line.free ? "Free" : money(line.amount), xAmt, y, { align: "right" });
    if (line.sub) { grey(); doc.text(pdfText(line.sub), L, y + 14); ink(); y += 14; }
    y += 20;
  }

  // ---------- Totals ----------
  y += 4;
  room(60);
  const tL = L + 262;
  const totals = [["Subtotal", money(data.total)]];
  font("normal", 9.5);
  for (const [label, value] of totals) {
    rule(y - 11, tL, R);
    doc.text(label, tL, y);
    doc.text(value, R, y, { align: "right" });
    y += 17;
  }
  rule(y - 11, tL, R);
  font("bold", 9.5);
  doc.text("Total", tL, y);
  doc.text(`${money(data.total)} USD`, R, y, { align: "right" });
  y += 36;

  // ---------- Notes ----------
  const notes = pdfText(data.notes);
  if (notes) {
    room(40);
    font("bold", 9.5);
    doc.text("Notes", L, y);
    y += 15;
    font("normal", 9.5);
    // Line by line, so long notes carry over to the next page
    for (const line of doc.splitTextToSize(notes, R - L)) {
      room(12);
      doc.text(line, L, y);
      y += 12;
    }
    y += 14;
  }
  if (pdfDropped) {
    room(16);
    grey();
    font("italic", 8.5);
    doc.text("Some characters (like emoji or Khmer text) can't be shown in this PDF. They're in the message you send.", L, y);
    ink();
    y += 16;
  }
  grey();
  font("normal", 8.5);
  const disclaimer = doc.splitTextToSize("Nothing is booked until LyHeng confirms. Send this invoice to LyHeng on Telegram, Facebook, Instagram or email. Prices are in US dollars.", R - L);
  room(disclaimer.length * 11);
  doc.text(disclaimer, L, y);
  ink();

  // ---------- Footer (every page) ----------
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    rule(H - 66, L, R, 0.5, 225);
    ink();
    font("normal", 8);
    doc.text(pdfText(`${data.number} \u00B7 ${money(data.total)} USD for ${data.period}`), L, H - 40);
    doc.text(`Page ${i} of ${pages}`, R, H - 40, { align: "right" });
  }

  doc.save(`${INVOICE.title}-${data.number}.pdf`);
}
