/* SA Hub: satu app untuk 8 alat SA Wan (peringkat 1: shell + iframe). */
"use strict";
/* Glass nav: penunjuk meluncur dengan regangan dan picit (rujukan: video Navigation Tabs 1 dan 2, Wan 13 Dis 2026).
   sync(nav, kunci, selektorAktif, {icon, notch, size, y}) letak/animasi penunjuk .gn-ind ke item aktif. Hormati prefers-reduced-motion. */
const GlassNav = (() => {
  const mem = new Map(), reg = new Map();
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = t => { const c = 1.15, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
  const box = (nav, el, o) => {
    const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
    const b = { x: r.left - n.left - nav.clientLeft, y: r.top - n.top - nav.clientTop, w: r.width, h: r.height };
    return o.size ? { x: b.x + b.w / 2 - o.size / 2, y: o.y, w: o.size, h: o.size } : b;
  };
  const paint = (nav, ind, r, o, sq, st) => {
    ind.style.width = (r.w + st) + "px"; ind.style.height = r.h + "px";
    ind.style.transform = "translate(" + (r.x - st / 2) + "px," + r.y + "px) scale(1," + (1 - sq) + ")";
    if (o.notch) nav.style.setProperty("--nx", (r.x + r.w / 2) + "px");
  };
  function sync(nav, key, sel, o = {}, instant) {
    if (!nav) return;
    reg.set(key, [nav, sel, o]);
    const on = nav.querySelector(sel);
    let ind = nav.querySelector(":scope > .gn-ind");
    if (!ind) { ind = document.createElement("i"); ind.className = "gn-ind"; ind.setAttribute("aria-hidden", "true"); nav.prepend(ind); }
    cancelAnimationFrame(ind._raf);
    const ok = !!on && nav.offsetWidth > 0;
    nav.classList.toggle("gn-has", !!on);
    nav.classList.toggle("gn-ok", ok);
    if (!ok) { ind.style.opacity = "0"; if (!on) mem.delete(key); return; }
    ind.style.opacity = "";
    if (o.icon) { const s = on.querySelector("svg"); if (s) ind.replaceChildren(s.cloneNode(true)); else ind.replaceChildren(); }
    const from = mem.get(key), to0 = box(nav, on, o);
    if (!from || instant || still() || (Math.abs(from.x - to0.x) < .5 && Math.abs(from.w - to0.w) < .5)) { paint(nav, ind, to0, o, 0, 0); mem.set(key, to0); return; }
    const t0 = performance.now();
    const step = now => {
      if (!on.isConnected) return;
      const p = Math.min(1, (now - t0) / 560), to = box(nav, on, o), e = ease(p), s = Math.sin(Math.PI * p);
      const r = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
      paint(nav, ind, r, o, .1 * s, Math.min(Math.abs(to.x - from.x) * .3, 34) * s);
      mem.set(key, r);
      if (p < 1) ind._raf = requestAnimationFrame(step); else mem.set(key, to);
    };
    ind._raf = requestAnimationFrame(step);
  }
  const resync = () => reg.forEach(([n, s, o], k) => { if (n.isConnected) sync(n, k, s, o, true); });
  addEventListener("resize", resync);
  if (document.fonts) document.fonts.ready.then(resync);
  /* Kawalan segmen (.seg): penunjuk ikut butang .on walaupun paparan dibina semula. */
  let q = 0;
  const segs = () => document.querySelectorAll(".seg").forEach((sg, i) => { const b = sg.querySelector("button"); sync(sg, "seg:" + ((b && b.dataset.set) || i), "button.on"); });
  const watchSegs = () => { new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(segs); }).observe(document.body, { childList: true, subtree: true }); segs(); };
  return { sync, segs, watchSegs };
})();
const BASE = "https://mohdridzuan87.github.io/";

const P = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.4.2 4.3 1.9 5 4.4"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  car: '<path d="M5 17H4a1 1 0 0 1-1-1v-3l2.2-4.4A2 2 0 0 1 7 7.5h10a2 2 0 0 1 1.8 1.1L21 13v3a1 1 0 0 1-1 1h-1"/><path d="M3 13h18M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  calc: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="3.5" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3" rx="1"/><path d="M9 11h6M9 15h4"/>',
  tag: '<path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 13.5h3"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  seal: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 12l2 2 4-4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  reload: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
  wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9.5 9.5c0 2.5 2.5 5 5 5l1-1.5-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  carf: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M5 11l1.6-4.3A2 2 0 0 1 8.5 5.4h7a2 2 0 0 1 1.9 1.3L19 11h.5a1.5 1.5 0 0 1 1.5 1.5V17a1 1 0 0 1-1 1h-1v1.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V18H8.5v1.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V18H4a1 1 0 0 1-1-1v-4.5A1.5 1.5 0 0 1 4.5 11zM7.3 11h9.4l-1.1-3.2a.9.9 0 0 0-.85-.6h-5.5a.9.9 0 0 0-.85.6zM5.65 14.6a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0zM15.65 14.6a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0z"/>',
  folderf: '<path fill="currentColor" stroke="none" d="M2.5 6.5A2 2 0 0 1 4.5 4.5h4.6l2.2 2.4h8.2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2z"/><path stroke="#fff" stroke-width="1.6" d="M2.5 10.2h19"/>',
  bank: '<path d="M3 9.5L12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.8 4.1-5.8 7.5-5.8s6.3 2 7.5 5.8"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
  pencil: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>'
};
const ic = (k, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;

const TOOLS = [
  { id: "loan", name: "Loan Calculator", sub: "Calculate monthly instalment", path: "toyota-loan-calculator/", group: "sell", color: "#0a84ff", icon: "calc" },
  { id: "loanscreen", name: "Loan Screening", sub: "Check approval chance from the customer's documents", path: "loan-screening/", group: "sell", color: "#2f6df6", icon: "check" },
  { id: "leadpilot", name: "Lead Pilot", sub: "Ad results, lead screening and ad codes", path: "sa-hub/lead-pilot/", group: "sell", color: "#ff2d55", icon: "tag" },
  { id: "wachat", name: "Customer Lead To Whatsapp", sub: "Paste a phone number, open the chat", path: "sa-hub/wa-chat/", group: "sell", color: "#25d366", icon: "user" },
  { id: "loanbal", name: "Loan Balance", sub: "Remaining months and amount, poster for WhatsApp", path: "sa-hub/loan-balance/", group: "sell", color: "#30b0c7", icon: "calc" },
  { id: "ncd", name: "NCD Calculator", sub: "No Claim Discount and premium estimate, poster for WhatsApp", path: "sa-hub/ncd-calculator/", group: "sell", color: "#5856d6", icon: "calc" },
  { id: "breakdown", name: "Payment Breakdown", sub: "Full cost list for the customer", path: "car-payment-breakdown/", group: "sell", color: "#34c759", icon: "receipt" },
  { id: "pricelist", name: "Price List", sub: "Every Toyota variant, updated daily", path: "toyota-price-list/", group: "sell", color: "#ff3b30", icon: "tag" },
  { id: "bankref", name: "Bank Reference Form", sub: "Required information for the bank", path: "maklumat-pelanggan/", group: "paper", color: "#7c4dff", icon: "id", share: true },
  { id: "vso", name: "VSO Order", sub: "Vehicle sales order", path: "vso-order/", group: "paper", color: "#0a7cff", icon: "doc" },
  { id: "ehak", name: "Request e-Hak Letter", sub: "Letter to the bank for e-Hakmilik", path: "e-Hak/", group: "paper", color: "#f0a020", icon: "seal" },
  { id: "sacalc", name: "Broker Claim", sub: "Commission claim form", path: "sa-calculation-form/", group: "paper", color: "#ff8a00", icon: "clip" },
  { id: "bos", name: "Bill Of Sale (Dummy)", sub: "Bill of sale, Google sync", path: "bill-of-sale/", group: "paper", color: "#ff8a1f", icon: "doc" },
  { id: "onepdf", name: "1 Pdf", sub: "I.C, payslip and statements in one PDF, ready for WhatsApp", path: "sa-hub/one-pdf/", group: "paper", color: "#f04438", icon: "layers" },
  { id: "followup", name: "Follow Up Cust", sub: "Customers, status and reminders", path: "Follow-Up-Customer/", group: "cust", color: "#a64ee8", icon: "bell" }
];
const GROUPS = [["cust", "Customers"], ["sell", "Sell"], ["paper", "Paperwork"]];
const tool = id => TOOLS.find(t => t.id === id);
/* Ikon glyph rata ikut mockup Wan (9 Dec 01:19): bentuk putih atas squircle gradien (kad), atau glyph berwarna atas petak pucat (baris telefon). */
const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0z`;
const GLYPH = {
  leadpilot: `<path fill-rule="evenodd" d="${circ(12, 12, 9.6)}${circ(12, 12, 6.6)}${circ(12, 12, 3.4)}"/>`,
  followup: `<path d="M12 2.4a1.5 1.5 0 0 1 1.5 1.5v.7a6.6 6.6 0 0 1 5.1 6.4v4.2l1.9 2.4v1.1h-17v-1.1l1.9-2.4V11a6.6 6.6 0 0 1 5.1-6.4v-.7A1.5 1.5 0 0 1 12 2.4zM9.4 20h5.2a2.6 2.6 0 0 1-5.2 0z"/>`,
  loan: `<path fill-rule="evenodd" d="${rr(5, 2, 14, 20, 3)}${rr(7.6, 4.6, 8.8, 4, 1)}${[12, 15.4, 18.8].map(y => [8.9, 12, 15.1].map(x => circ(x, y, 1.15)).join("")).join("")}"/>`,
  vso: `<path fill-rule="evenodd" d="M5 11l1.6-4.3A2 2 0 0 1 8.5 5.4h7a2 2 0 0 1 1.9 1.3L19 11h.5a1.5 1.5 0 0 1 1.5 1.5V17a1 1 0 0 1-1 1h-1v1.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V18H8.5v1.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V18H4a1 1 0 0 1-1-1v-4.5A1.5 1.5 0 0 1 4.5 11zM7.3 11h9.4l-1.1-3.2a.9.9 0 0 0-.85-.6h-5.5a.9.9 0 0 0-.85.6z${circ(7, 14.6, 1.35)}${circ(17, 14.6, 1.35)}${rr(10, 14, 4, 1.4, .7)}"/>`,
  breakdown: `<path fill-rule="evenodd" d="M5 3h14v18l-2.33-1.5L14.33 21 12 19.5 9.67 21l-2.34-1.5L5 21z${rr(8, 7, 8, 1.7, .85)}${rr(8, 10.6, 8, 1.7, .85)}${rr(8, 14.2, 5, 1.7, .85)}"/>`,
  pricelist: `<path fill-rule="evenodd" d="M3 4.5A1.5 1.5 0 0 1 4.5 3h7.4a1.5 1.5 0 0 1 1.06.44l7.6 7.6a1.5 1.5 0 0 1 0 2.12l-7.4 7.4a1.5 1.5 0 0 1-2.12 0l-7.6-7.6A1.5 1.5 0 0 1 3 11.9z${circ(7.6, 7.6, 1.7)}"/>`,
  ehak: `<path d="M12 2.3l9.5 5v1.9h-19V7.3z"/><path d="${rr(4.4, 10.6, 2.4, 7, .5)}${rr(8.5, 10.6, 2.4, 7, .5)}${rr(13.1, 10.6, 2.4, 7, .5)}${rr(17.2, 10.6, 2.4, 7, .5)}${rr(2.5, 18.6, 19, 2.6, .7)}"/>`,
  bankref: `<path fill-rule="evenodd" d="${rr(2, 4.5, 20, 15, 3)}${circ(8, 10.2, 2.3)}M4.8 16.4c.4-2.1 1.7-3.2 3.2-3.2s2.8 1.1 3.2 3.2z${rr(13.3, 8.9, 6, 1.8, .9)}${rr(13.3, 12.9, 4.4, 1.8, .9)}"/>`,
  wachat: `<path fill-rule="evenodd" d="M12 2.3a9.7 9.7 0 0 0-8.3 14.7L2.4 21.7l4.8-1.3A9.7 9.7 0 1 0 12 2.3zM8.6 7.4c.3 0 .5 0 .7.5l.8 1.9c.1.2.1.4 0 .6l-.6.8c-.1.2-.2.3 0 .6.5.9 1.8 2.2 3.1 2.9.3.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.5 0 .6-.3 1.4-1 1.8-.6.4-1.5.5-2.4.3-2.4-.6-4.4-2.1-5.8-4.3-.9-1.2-1.3-2.5-1-3.6.2-.8.8-1.4 1.3-1.6.2-.1.3-.1.5-.1z"/>`,
  loanscreen: `<path d="M3 15.5a9 9 0 0 1 18 0h-3.4a5.6 5.6 0 0 0-11.2 0z"/><path d="M10.9 16.4l4.1-6.2 1.7 1.1-4.3 6.1z"/><path d="${circ(12, 15.8, 2)}"/><path d="${rr(3, 19.2, 18, 2.2, 1.1)}"/>`,
  loanbal: `<path fill-rule="evenodd" d="M7 2.5a1 1 0 0 1 1 1V5h8V3.5a1 1 0 1 1 2 0V5h.5A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5H6V3.5a1 1 0 0 1 1-1zM5 10v8.5a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5V10z${rr(7, 12, 10, 2, 1)}${rr(7, 15.5, 6, 2, 1)}"/>`,
  ncd: `<path fill-rule="evenodd" d="M12 2.2l8 3v6.3c0 4.9-3.3 8.6-8 10.3-4.700-1.700-8-5.400-8-10.300V5.200z${circ(9.200, 9, 1.700)}${circ(14.800, 14.400, 1.700)}M13.900 7.300l1.700 1.100-5.500 7.800-1.700-1.100z"/>`,
  bos: `<path fill-rule="evenodd" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z${circ(12, 10.4, 2.6)}${rr(7.4, 15, 9.2, 1.7, .85)}${rr(7.4, 18.1, 5.6, 1.7, .85)}"/>`,
  onepdf: `<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 8.6V19a2 2 0 0 1-2 2H9"/></g><path fill-rule="evenodd" d="M6.5 2.4h6.4l4.6 4.6v10.4a1.9 1.9 0 0 1-1.9 1.9H6.5a1.9 1.9 0 0 1-1.9-1.9V4.3a1.9 1.9 0 0 1 1.9-1.9z${rr(7.4, 10.2, 7.8, 1.6, .8)}${rr(7.4, 13.4, 7.8, 1.6, .8)}${rr(7.4, 6.8, 3.4, 1.6, .8)}"/>`,
  sacalc: `<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></g>`
};
const gico = t => `<span class="gi" style="--c:${t.color}"><svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[t.id] || P[t.icon]}</svg></span>`;
/* Ikon app gaya Apple (Codex, icons/apps/<id>.png); ikon garis kekal di bawah sebagai sandaran jika PNG gagal. */
const icoBox = (t, sm) => `<span class="ico${sm ? " sm" : ""}" style="background:${t.color}">${ic(t.icon)}<img src="icons/apps/${t.id}.png" alt="" draggable="false" onerror="this.remove()"></span>`;

const TABS = [
  { id: "today", name: "Today", icon: "home" },
  { id: "customers", name: "Customers", icon: "users" },
  { id: "tools", name: "Tools", icon: "grid" },
  { id: "models", name: "Models", icon: "car" }
];

/* Status sama seperti Follow Up Cust (app.js STATUS + STATUS_COLOR). */
const STATUS = {
  pdoc: ["Pending Documents", "#ffcc00"], pproc: ["Pending Processing", "#ff9500"], lou: ["LOU", "#af52de"],
  agree: ["Agreement Signed", "#5856d6"], ehak: ["Requested e-Hak", "#a2845e"], jpj: ["JPJ Registration", "#0a84ff"],
  deliver: ["Delivered", "#34c759"], disburse: ["Disbursed", "#30b0c7"], rejected: ["Loan Rejected", "#ff2d55"], lost: ["Lost", "#ff3b30"]
};
const DONE = ["deliver", "disburse", "rejected", "lost"];

/* Perjalanan customer: langkah -> alat. */
const JOURNEY = [
  { name: "Quotation", tools: ["loan", "breakdown", "pricelist"] },
  { name: "Bank reference", tools: ["bankref"] },
  { name: "VSO Order", tools: ["vso"] },
  { name: "e-Hak Letter", tools: ["ehak"] },
  { name: "Registration and delivery", tools: ["followup", "sacalc"] }
];
function stageOf(c) {
  if (c.status === "agree" && c.allocated) return 3;
  return { pdoc: 1, pproc: 1, lou: 2, agree: 2, ehak: 4, jpj: 4, deliver: 5, disburse: 5 }[c.status] ?? 0;
}

/* ---------- Data customer (dibaca dari Follow Up Cust, asal yang sama di github.io) ---------- */
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const todayISO = () => iso(new Date());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
function demoCustomers() {
  return [
    { id: "d1", name: "Ahmad Faizal", phone: "0123456701", model: "Corolla Cross", variant: "1.8 HEV", colour: "Attitude Black", status: "lou", followUp: todayISO() },
    { id: "d2", name: "Nurul Aina", phone: "0123456702", model: "Vios", variant: "1.5G", colour: "Red Mica", status: "pproc", followUp: addDays(-2) },
    { id: "d3", name: "Lim Wei Jie", phone: "0123456703", model: "Hilux", variant: "2.4V", colour: "Silver Metallic", status: "agree", allocated: true, followUp: addDays(1) },
    { id: "d4", name: "Siti Hajar", phone: "0123456704", model: "Veloz", variant: "1.5", colour: "White", status: "pdoc", followUp: todayISO() },
    { id: "d5", name: "Muthu Kumar", phone: "0123456705", model: "Fortuner", variant: "2.8 VRZ", colour: "Phantom Brown", status: "jpj", followUp: addDays(3) },
    { id: "d6", name: "Hafiz Rahman", phone: "0123456706", model: "Yaris", variant: "1.5E", colour: "Grey Metallic", status: "deliver", followUp: "" }
  ];
}
let DEMO = false;
function loadCustomers() {
  try {
    const db = JSON.parse(localStorage.getItem("fuc.data"));
    if (db && Array.isArray(db.customers)) { DEMO = false; return db.customers.filter(c => c && !c.deleted); }
  } catch (e) { /* abaikan */ }
  if (!/^(localhost|127.0.0.1)$/.test(location.hostname)) { DEMO = false; return []; } // data demo hanya dalam pratonton
  DEMO = true; return demoCustomers();
}
let CUST = loadCustomers();
const active = c => !DONE.includes(c.status);
const dueToday = c => active(c) && c.followUp && c.followUp <= todayISO();
const FILTERS = [
  ["all", "All", () => true],
  ["due", "Follow up due", dueToday],
  ["bank", "Waiting bank", c => c.status === "pdoc" || c.status === "pproc"],
  ["ehak", "Ready for e-Hak", c => c.status === "agree" && c.allocated],
  ["done", "Delivered", c => c.status === "deliver" || c.status === "disburse"]
];

/* ---------- Keadaan ---------- */
const S = Object.assign({ tab: "today", filter: "all", q: "" }, JSON.parse(localStorage.getItem("hub.state") || "{}"), { stack: [] });
const save = () => localStorage.setItem("hub.state", JSON.stringify({ tab: S.tab, filter: S.filter }));
const wide = matchMedia("(min-width:700px)");
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const initials = n => (n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const carOf = c => [c.model, c.variant].filter(Boolean).join(" ");
function dueLabel(c) {
  if (!c.followUp || !active(c)) return ["", ""];
  const d = Math.round((new Date(c.followUp) - new Date(todayISO())) / 864e5);
  if (d === 0) return ["Today", "today"];
  if (d < 0) return [`${-d} day${d === -1 ? "" : "s"} late`, "late"];
  if (d === 1) return ["Tomorrow", ""];
  return [new Date(c.followUp).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), ""];
}

/* ---------- Navigasi (butang back Android ikut sejarah) ---------- */
function push(item, root) {
  if (root && S.stack.length) { S.stack = [item]; history.replaceState({ depth: 1 }, ""); }
  else { S.stack.push(item); history.pushState({ depth: S.stack.length }, ""); }
  render();
}
/* App dalam iframe (cth Follow Up Cust tukar location.hash tiap tab) menambah entri dalam sejarah pelayar yang sama.
   history.back() sekali hanya undur iframe, jadi "‹ Tools" perlu ditekan banyak kali (Wan 8 Dec 20:37).
   backTo(): undur berulang kali sehingga entri SA Hub sendiri berubah (popstate di tetingkap utama), lompat entri iframe. */
let closing = null;
function backTo(depth) {
  if (closing) { closing.depth = Math.min(closing.depth, depth); return; }
  closing = { depth, n: 0, t: 0 };
  stepBack();
}
function stepBack() {
  if (!closing) return;
  clearTimeout(closing.t);
  if (++closing.n > 60) { closing = null; return; }
  history.back();
  closing.t = setTimeout(stepBack, 350); // iframe tukar halaman penuh (tiada popstate): cuba lagi
}
function back() { backTo(Math.max(0, S.stack.length - 1)); }
addEventListener("popstate", e => {
  const d = (e.state && e.state.depth) || 0;
  if (closing) {
    if (d > closing.depth) { stepBack(); return; }
    clearTimeout(closing.t); closing = null;
  }
  if (S.stack.length > d) { S.stack.length = d; if (!d) heroAnim = true; }
  render();
});
function setTab(t) {
  const d = S.stack.length; if (t === "tools" || t === "today") heroAnim = true; S.tab = t; S.stack = []; S.q = ""; S.edit = false; save();
  if (d) backTo(0);
  render(); $("masterScroll").scrollTop = 0;
}
const openTool = id => push({ type: "tool", id }, wide.matches && !S.stack.some(x => x.type === "cust"));
const openCust = id => push({ type: "cust", id }, wide.matches);

/* ---------- Paparan senarai (master) ---------- */
function custRow(c) {
  const st = STATUS[c.status] || ["", "#8e8e93"], [lab, cls] = dueLabel(c);
  const sel = S.stack[0] && S.stack[0].type === "cust" && S.stack[0].id === c.id ? " sel" : "";
  return `<button class="row${sel}" data-cust="${esc(c.id)}"><span class="avatar" style="background:${st[1]}">${esc(initials(c.name))}</span>
    <span class="tx"><div class="nm">${esc(c.name)}</div><div class="sb">${esc(carOf(c))}${st[0] ? " · " + st[0] : ""}</div></span>
    <span class="rt ${cls}">${lab}</span><span class="chev">${ic("right")}</span></button>`;
}
function toolRow(t) {
  const sel = S.stack.length && S.stack[S.stack.length - 1].type === "tool" && S.stack[S.stack.length - 1].id === t.id ? " sel" : "";
  return `<button class="row${sel}" data-tool="${t.id}">${icoBox(t, true)}<span class="tx"><div class="nm">${t.name}</div><div class="sb">${t.sub}</div></span><span class="chev">${ic("right")}</span></button>`;
}
const notice = () => DEMO ? `<div class="notice">Demo customers for preview. Your Follow Up Cust list shows here once Wan Jasni Hub is live on github.io.</div>` : "";
const searchBox = ph => `<label class="search">${ic("search")}<input id="q" type="search" placeholder="${ph}" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></label>`;
function matches(c, q) { q = q.toLowerCase(); return [c.name, c.phone, c.model, c.variant, c.colour].some(v => String(v || "").toLowerCase().includes(q)); }

/* Today gaya sama dengan Tools (Wan 9 Dec 01:15): kepala + foto, kad Today berwarna, Quick Access, senarai follow up. */
function viewToday() {
  const now = new Date(), h = now.getHours();
  const hi0 = h < 12 ? "Good morning" : h < 19 ? "Good afternoon" : "Good evening";
  const u = window.HubAccount && HubAccount.user(), owner = u && u.owner;
  const n = k => CUST.filter(FILTERS.find(f => f[0] === k)[2]).length;
  const due = CUST.filter(dueToday).sort((a, b) => a.followUp.localeCompare(b.followUp));
  const date = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const desc = due.length ? `${due.length} follow up${due.length > 1 ? "s" : ""} waiting today. Let's close some deals.` : "No follow ups due today. You're all caught up.";
  const head = hubHero(`${hi0},${owner ? " <br>Wan." : ""}`, `<span class="ph">Productivity Hub</span><span class="wd">Wan Jasni Productivity Hub</span>`, desc, date) +
    `<label class="search tl-search">${ic("search")}<input id="q" type="search" placeholder="Search customer, model or tool…" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></label>`;
  if (S.q) {
    const cs = CUST.filter(c => matches(c, S.q)), ts = TOOLS.filter(t => (t.name + " " + t.sub).toLowerCase().includes(S.q.toLowerCase()));
    return head + `${notice()}
      ${cs.length ? `<div class="tl-h"><h2>${ic("users", "hi")}Customers</h2></div><div class="td-list">${cs.map(custRow).join("")}</div>` : ""}
      ${ts.length ? `<div class="tl-h"><h2>${ic("grid", "hi")}Tools</h2></div><div class="tl-list">${ts.map(t => tlItem(t, "tl-it", [])).join("")}</div>` : ""}
      ${!cs.length && !ts.length ? `<p class="empty">Nothing matches “${esc(S.q)}”.</p>` : ""}`;
  }
  const stat = (k, c, icon, label) => `<button class="td-st" data-filter="${k}" style="--c:${c}"><span class="td-ic">${ic(icon)}</span><b>${n(k)}</b><span class="td-lb">${label}</span><span class="chev">${ic("right")}</span></button>`;
  const quick = quickIds();
  return head + notice() + `
    <div class="tl-h"><h2>${ic("home", "hi")}Today</h2></div>
    <div class="td-stats">${stat("due", "#ff9500", "bell", "Follow up due")}${stat("bank", "#0a7cff", "bank", "Waiting bank")}${stat("ehak", "#34c759", "seal", "Ready for e&#8209;Hak")}</div>
    ${quick.length ? `<div class="tl-h"><h2>${ic("layers", "hi")}Quick Access</h2><button class="tl-edit" data-tab="tools">All tools${ic("right")}</button></div>
    <div class="tl-quick">${quick.map(id => tlItem(tool(id), "tl-qc", quick)).join("")}</div>` : ""}
    <div class="tl-h"><h2>${ic("users", "hi")}Follow up today</h2><button class="tl-edit" data-filter="due">See all${ic("right")}</button></div>
    ${due.length ? `<div class="td-list">${due.slice(0, 5).map(custRow).join("")}</div>` : `<p class="empty">You're all caught up.</p>`}`;
}
/* Butang akaun: huruf awal + titik status backup Drive */
function acctBtn() {
  const u = window.HubAccount && HubAccount.user(); if (!u) return "";
  const st = HubAccount.status(), ch = u.preview ? "P" : (u.email || "?")[0].toUpperCase();
  return `<button class="acct" data-acct aria-label="Account and backup">${ch}<span class="sdot ${st}"></span></button>`;
}
function viewCustomers() {
  const f = FILTERS.find(x => x[0] === S.filter) || FILTERS[0];
  let list = CUST.filter(f[2]);
  if (S.q) list = list.filter(c => matches(c, S.q));
  list.sort((a, b) => (active(b) - active(a)) || String(a.followUp || "9").localeCompare(String(b.followUp || "9")));
  return `<h1 class="title">Customers</h1>${notice()}${searchBox("Name, phone or model")}
    <div class="chips" style="margin-top:12px">${FILTERS.map(x => `<button class="chip${x[0] === f[0] ? " on" : ""}" data-chip="${x[0]}">${x[1]}</button>`).join("")}</div>
    ${list.length ? `<div class="list">${list.map(custRow).join("")}</div>` : `<p class="empty">No customers here.</p>`}
    <p style="text-align:center;margin-top:18px"><button class="btn ghost" data-tool="followup">${ic("bell")} Open Follow Up Cust</button></p>`;
}
/* Setiap app ada kad sendiri (Wan 8 Dec 2026). */
function appCard(t) {
  const top = S.stack[S.stack.length - 1], sel = top && top.type === "tool" && top.id === t.id ? " sel" : "";
  return `<button class="card${sel}" data-tool="${t.id}">${icoBox(t)}<span class="ctx"><span class="nm">${t.name}</span><span class="sb">${t.sub}</span></span></button>`;
}
const cards = ids => `<div class="cards">${ids.map(id => appCard(tool(id))).join("")}</div>`;
/* Tools gaya Toyota (Wan 9 Dec 2026, ikut mockup): kepala dengan logo Toyota + Corolla Cross, Quick Access (boleh Edit),
   Sales & Customer, Documents & Admin. Telefon: senarai baris. Skrin lebar (Honor dalam, Tab A11): kad 3 lajur. */
const QUICK_KEY = "hub.quick";
/* Foto Wan berpeluk tubuh meluncur masuk: bila SA Hub dibuka, tekan tab Tools, atau kembali ke Tools dari app (Wan 9 Dec 01:00). */
let heroAnim = true;
const SECTIONS = [
  { id: "sales", name: "Sales & Customer", icon: "carf", tools: ["followup", "leadpilot", "loan", "loanscreen", "wachat", "loanbal", "ncd", "vso", "breakdown", "pricelist"] },
  { id: "docs", name: "Documents & Admin", icon: "folderf", tools: ["ehak", "bankref", "sacalc", "bos", "onepdf"] }
];
function quickIds() {
  let q = null;
  try { q = JSON.parse(localStorage.getItem(QUICK_KEY)); } catch (e) { q = null; }
  return (Array.isArray(q) ? q : ["followup", "loan"]).filter(id => tool(id));
}
function togglePin(id) {
  const q = quickIds(), i = q.indexOf(id);
  if (i >= 0) q.splice(i, 1); else q.push(id);
  localStorage.setItem(QUICK_KEY, JSON.stringify(q));
  if (window.HubAccount) HubAccount.changed();
  renderMaster();
}
const TNAME = { followup: "Follow Up Customer", vso: "Create VSO", pricelist: "Price List (Roadshow &amp; Duty)" };
function tlItem(t, kind, quick) {
  const top = S.stack[S.stack.length - 1], sel = top && top.type === "tool" && top.id === t.id ? " sel" : "";
  const on = quick.includes(t.id), pin = S.edit ? `<span class="pin${on ? " on" : ""}" aria-hidden="true">${on ? "−" : "+"}</span>` : "";
  return `<button class="${kind}${sel}" ${S.edit ? `data-pin="${t.id}"` : `data-tool="${t.id}"`} style="--c:${t.color}">${gico(t)}` +
    `<span class="tx"><span class="nm">${TNAME[t.id] || t.name}</span></span><span class="chev">${ic("right")}</span>${pin}</button>`;
}
/* Kepala gaya Toyota + apple.com, dikongsi Today dan Tools: logo, loceng + profil, tajuk, foto Wan meluncur masuk. */
function hubHero(title, sub, desc, eyebrow) {
  const u = window.HubAccount && HubAccount.user(), due = CUST.filter(dueToday).length;
  const anim = heroAnim; heroAnim = false;
  return `<header class="tl-hero${anim ? " anim" : ""}">
      <div class="tl-top"><img class="tl-logo" src="img/toyota-logo.svg" alt="Toyota">
        <span class="tl-btns"><button class="tl-rb" data-tool="followup" aria-label="Follow up due">${ic("bell")}${due ? `<i class="tl-dot"></i>` : ""}</button>` +
        (u ? `<button class="tl-rb" data-acct aria-label="Account and backup">${ic("user")}<span class="sdot ${HubAccount.status()}"></span></button>` : "") + `</span></div>
      ${eyebrow ? `<p class="tl-eyebrow">${eyebrow}</p>` : ""}
      <h1 class="tl-title">${title}</h1>
      <p class="tl-sub">${sub}</p>
      <span class="tl-bar"></span>
      ${desc ? `<p class="tl-desc">${desc}</p>` : ""}
      <img class="tl-me" src="img/wan-arms.webp" alt="" draggable="false">
    </header>`;
}
function viewTools() {
  const q = S.q.toLowerCase(), hit = id => { const t = tool(id); return !q || (t.name + " " + (TNAME[id] || "") + " " + t.sub).toLowerCase().includes(q); };
  const quick = quickIds();
  const qa = quick.filter(hit);
  const lay = sectionLayout(), edit = S.edit && !S.q; // mode Edit: bahagian kosong pun dipapar supaya boleh diseret masuk
  const secs = SECTIONS.map(s => ({ ...s, ids: lay[s.id].filter(id => !quick.includes(id) && hit(id)) })).filter(s => s.ids.length || edit);
  return hubHero(`<span class="ph">Wan Jasni</span><span class="wd">Tools</span>`,
      `<span class="ph">Productivity Hub</span><span class="wd">Wan Jasni Productivity Hub</span>`, "") + `
    <label class="search tl-search">${ic("search")}<input id="q" type="search" placeholder="Search tools, e.g. loan calculator, VSO order…" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></label>
    ${qa.length || !S.q ? `<div class="tl-h"><h2>${ic("layers", "hi")}Quick Access</h2><button class="tl-edit" data-qedit>${S.edit ? "Done" : ic("pencil", "pen") + "Edit"}</button></div>
    ${S.edit ? `<p class="tl-hint">Hold a tool and drag to move it, also between sections. Tap for Quick Access (+ / −). <button class="tl-reset" data-reset>Reset order</button></p>` : ""}
    <div class="tl-quick" data-zone="quick">${qa.map(id => tlItem(tool(id), "tl-qc", quick)).join("")}<p class="empty">Nothing pinned yet. Tap Edit to add tools.</p></div>` : ""}
    ${secs.map(s => `<div class="tl-h"><h2>${ic(s.icon, "hi")}${s.name}</h2></div><div class="tl-list" data-zone="${s.id}">${s.ids.map(id => tlItem(tool(id), "tl-it", quick)).join("")}${edit ? `<p class="empty">Drag a tool here.</p>` : ""}</div>`).join("")}
    ${!qa.length && !secs.length ? `<p class="empty">Nothing matches “${esc(S.q)}”.</p>` : ""}`;
}
function viewModels() {
  const t = tool("pricelist");
  return `<h1 class="title">Models</h1>
    <button class="hero" data-tool="pricelist">${icoBox(t)}<div class="big">Toyota Price List</div><p>Every model and variant, updated from toyota.com.my every day.</p></button>
    <p class="group-label">Quote a model</p>${cards(["loan", "breakdown"])}`;
}

/* ---------- Paparan butiran (detail) ---------- */
function viewCust(c) {
  const st = STATUS[c.status] || ["", "#8e8e93"], stage = stageOf(c), dead = c.status === "rejected" || c.status === "lost";
  const wa = String(c.phone || "").replace(/\D/g, "").replace(/^0/, "60");
  return `<div class="cust-head"><span class="avatar" style="background:${st[1]}">${esc(initials(c.name))}</span>
      <h1>${esc(c.name)}</h1><p>${esc(carOf(c))}${c.colour ? " · " + esc(c.colour) : ""}</p>
      ${st[0] ? `<span class="pill" style="background:${st[1]}22;color:${st[1]}">${st[0]}</span>` : ""}
      ${c.phone ? `<div class="actions"><a class="btn" href="https://wa.me/${wa}" target="_blank" rel="noopener">${ic("wa")} WhatsApp</a><a class="btn ghost" href="tel:${esc(c.phone)}">${ic("phone")} Call</a></div>` : ""}</div>
    <h2 class="h2">Journey</h2>
    <div class="journey">${JOURNEY.map((s, i) => {
      const cls = dead ? "" : i < stage ? "done" : i === stage ? "now" : "";
      return `<div class="step ${cls}"><span class="dot">${cls === "done" ? ic("check") : i + 1}</span><div>
        <div class="sn">${s.name}</div><div class="tools">${s.tools.map(id => `<button class="tchip" data-tool="${id}">${tool(id).name}${ic("right")}</button>`).join("")}</div></div></div>`;
    }).join("")}</div>
    <p class="foot">Forms open empty for now. Next step: they fill in ${esc(c.name.split(" ")[0])}'s name, IC, model and colour for you.</p>`;
}
const frames = {};
function showFrame(id) {
  const box = $("frames"), t = tool(id);
  if (!frames[id]) {
    const f = document.createElement("iframe");
    f.src = BASE + t.path; f.title = t.name; f.allow = "clipboard-read; clipboard-write; web-share; fullscreen";
    const ld = document.createElement("div"); ld.className = "loading"; ld.textContent = "Loading " + t.name + "…";
    f.addEventListener("load", () => {
      ld.remove();
      // undur dalam iframe semasa backTo(): terus undur lagi (asal sama github.io, jadi boleh dengar)
      try { f.contentWindow.addEventListener("popstate", () => { if (closing) { clearTimeout(closing.t); closing.t = setTimeout(stepBack, 0); } }); } catch (e) { /* asal lain */ }
    });
    box.append(ld, f); frames[id] = f;
  }
  for (const k in frames) frames[k].classList.toggle("on", k === id);
}

function renderDetail() {
  const det = $("detail"), top = S.stack[S.stack.length - 1], prev = S.stack[S.stack.length - 2];
  $("app").classList.toggle("has-detail", !!top);
  $("app").classList.toggle("tool-open", !!top && top.type === "tool"); // skrin lebar: app guna skrin penuh (Wan 8 Dec 21:07)
  if (!top) {
    det.classList.remove("tool");
    $("navbar").innerHTML = "";
    $("navbar").style.display = "none"; $("linkbar").hidden = true;
    $("detailBody").innerHTML = `<div class="placeholder"><img src="icons/icon-192.png" alt=""><h3>Wan Jasni Hub</h3><p>Choose a customer or a tool. It opens here, and your forms keep their place when you switch.</p></div>`;
    $("detailBody").style.display = "flex";
    return;
  }
  $("navbar").style.display = ""; $("detailBody").style.display = "";
  const showBack = true; // skrin lebar: "‹ Tools" tutup app dan senarai kembali lebar penuh
  const prevName = prev ? (prev.type === "cust" ? (CUST.find(c => c.id === prev.id) || {}).name : tool(prev.id).name) : TABS.find(t => t.id === S.tab).name;
  const backBtn = showBack ? `<button class="nb back" data-back>${ic("left")}<span>${esc(prevName || "Back")}</span></button>` : `<span class="nav-side"></span>`;
  if (top.type === "tool") {
    const t = tool(top.id);
    det.classList.add("tool");
    $("navbar").innerHTML = `${backBtn}<div class="nt">${t.name}</div><span class="nav-side"><button class="nb" data-reload="${t.id}" aria-label="Reload">${ic("reload")}</button><a class="nb" href="${BASE + t.path}" target="_blank" rel="noopener" aria-label="Open in browser">${ic("ext")}</a></span>`;
    const url = BASE + t.path;
    $("linkbar").innerHTML = `${ic("link", "lk")}<span class="lu" data-copy="${url}">${url.replace(/^https:\/\//, "")}</span>` +
      `<button class="lbtn" data-copy="${url}">${ic("copy")}<span>Copy</span></button>` +
      (navigator.share ? `<button class="lbtn" data-share="${t.id}" aria-label="Share">${ic("share")}</button>` : "");
    $("linkbar").hidden = !t.share; // pautan hanya untuk app yang dihantar kepada customer (Wan: Bank Reference Form sahaja)
    showFrame(t.id);
  } else {
    $("linkbar").hidden = true;
    const c = CUST.find(x => x.id === top.id);
    det.classList.remove("tool");
    $("navbar").innerHTML = `${backBtn}<div class="nt">${c ? "" : "Customer"}</div><span class="nav-side"><button class="nb" data-tool="followup" style="font-size:15px">Edit</button></span>`;
    $("detailBody").innerHTML = c ? viewCust(c) : `<p class="empty">This customer is no longer in Follow Up Cust.</p>`;
    $("detailBody").scrollTop = 0;
  }
}
/* ---------- Susunan kad (Wan 15 Dis 2026) ----------
   Dalam mode Edit: tekan lama dan seret (tetikus: terus seret) untuk susun semula atau pindah antara
   Quick Access, Sales & Customer dan Documents & Admin. Disimpan dalam hub.layout + hub.quick (ikut backup). */
const LAYOUT_KEY = "hub.layout";
// Susunan tersimpan digabung dengan senarai asal: alat baharu masuk bahagian asalnya, id lama dibuang, tiada pendua.
function sectionLayout() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LAYOUT_KEY)); } catch (e) {}
  const seen = new Set(), out = {};
  SECTIONS.forEach(s => {
    const list = saved && Array.isArray(saved[s.id]) ? saved[s.id] : [];
    out[s.id] = list.filter(id => tool(id) && !seen.has(id) && seen.add(id));
  });
  SECTIONS.forEach(s => s.tools.forEach(id => { if (!seen.has(id)) { seen.add(id); out[s.id].push(id); } }));
  return out;
}
const Drag = (() => {
  let d = null, droppedAt = 0;
  const place = () => { d.ghost.style.transform = `translate(${d.x - 32}px, ${d.y - 36}px)`; };
  function over() {
    const hit = document.elementFromPoint(d.x, d.y), zone = hit && hit.closest("[data-zone]");
    if (!zone) return;
    const item = hit.closest("[data-pin]");
    if (item === d.el) return;
    if (item) {
      const rc = item.getBoundingClientRect();
      const after = item.parentNode === d.el.parentNode
        ? !!(d.el.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING)
        : d.y > rc.top + rc.height / 2;
      zone.insertBefore(d.el, after ? item.nextSibling : item);
    } else if (!zone.contains(d.el)) zone.appendChild(d.el);
    else return;
    const quick = zone.dataset.zone === "quick";
    d.el.classList.toggle("tl-qc", quick); d.el.classList.toggle("tl-it", !quick);
  }
  // Seret ke tepi atas/bawah: skrol senarai supaya bahagian di bawah boleh dicapai pada telefon.
  function autoScroll() {
    const ms = $("masterScroll"), rc = ms.getBoundingClientRect(), before = ms.scrollTop;
    if (d.y < rc.top + 70) ms.scrollTop -= 9;
    else if (d.y > Math.min(rc.bottom, innerHeight) - 110) ms.scrollTop += 9;
    if (ms.scrollTop !== before) over();
    d.raf = requestAnimationFrame(autoScroll);
  }
  function start() {
    const t = tool(d.el.dataset.pin);
    d.on = true;
    d.ghost = document.createElement("div"); d.ghost.className = "drag-ghost"; d.ghost.style.setProperty("--c", t.color);
    d.ghost.innerHTML = gico(t) + `<span>${TNAME[t.id] || t.name}</span>`;
    document.body.appendChild(d.ghost);
    d.el.classList.add("dragging"); document.body.classList.add("drag-on");
    if (navigator.vibrate) navigator.vibrate(15);
    place(); d.raf = requestAnimationFrame(autoScroll);
  }
  function store() {
    const ms = $("masterScroll"), ids = z => [...ms.querySelectorAll(`[data-zone="${z}"] [data-pin]`)].map(e => e.dataset.pin);
    const quick = ids("quick"), old = sectionLayout(), shown = new Set(SECTIONS.flatMap(s => ids(s.id))), next = {};
    SECTIONS.forEach(s => {
      const list = ids(s.id);
      // Alat yang dipin tetap ingat bahagian dan tempatnya, supaya balik ke situ bila dinyahpin.
      old[s.id].forEach((id, i) => { if (quick.includes(id) && !shown.has(id)) list.splice(Math.min(i, list.length), 0, id); });
      next[s.id] = list;
    });
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(next));
    localStorage.setItem(QUICK_KEY, JSON.stringify(quick));
    if (window.HubAccount) HubAccount.changed();
  }
  function end(commit) {
    if (!d) return;
    const was = d; clearTimeout(was.timer);
    if (!was.on) { d = null; return; }
    cancelAnimationFrame(was.raf); was.ghost.remove(); document.body.classList.remove("drag-on");
    if (commit) store();
    d = null; droppedAt = Date.now(); renderMaster();
  }
  addEventListener("pointerdown", e => {
    if (!S.edit || S.q || d || e.button > 0) return;
    const el = e.target.closest && e.target.closest("#masterScroll [data-zone] [data-pin]");
    if (!el) return;
    d = { el, id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, mouse: e.pointerType === "mouse" };
    if (!d.mouse) d.timer = setTimeout(start, 220);
  });
  addEventListener("pointermove", e => {
    if (!d || e.pointerId !== d.id) return;
    d.x = e.clientX; d.y = e.clientY;
    if (!d.on) {
      if (Math.hypot(d.x - d.sx, d.y - d.sy) < (d.mouse ? 5 : 10)) return;
      if (!d.mouse) return end(false); // jari bergerak sebelum tekan lama: itu skrol
      start();
    }
    place(); over();
  });
  addEventListener("pointerup", e => { if (d && e.pointerId === d.id) end(true); });
  addEventListener("pointercancel", e => { if (d && e.pointerId === d.id) end(false); });
  addEventListener("touchmove", e => { if (d && d.on && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", e => { if (S.edit && e.target.closest("[data-pin]")) e.preventDefault(); });
  // Lepas seret, "klik" yang menyusul tidak boleh pin/nyahpin.
  document.addEventListener("click", e => { if (Date.now() - droppedAt < 300) { e.stopPropagation(); e.preventDefault(); } }, true);
  return { get on() { return !!(d && d.on); } };
})();
function renderMaster() {
  if (Drag.on) return; // jangan bina semula senarai di tengah seretan
  const v = { today: viewToday, customers: viewCustomers, tools: viewTools, models: viewModels }[S.tab] || viewToday;
  const focused = document.activeElement && document.activeElement.id === "q", pos = focused ? document.activeElement.selectionStart : 0;
  $("masterScroll").innerHTML = v();
  $("masterScroll").classList.toggle("tl-page", S.tab === "tools" || S.tab === "today");
  $("masterScroll").classList.toggle("tl-fit", S.tab === "tools" || S.tab === "today");
  if (focused) { const q = $("q"); q.focus(); q.setSelectionRange(pos, pos); }
  /* Tab bar dibina sekali sahaja supaya animasi kembang dan penunjuk meluncur tidak terputus. */
  const tbEl = $("tabbar");
  if (tbEl.querySelectorAll(".tab").length !== TABS.length) tbEl.innerHTML = TABS.map(t => `<button class="tab" data-tab="${t.id}">${ic(t.icon)}<span>${t.name}</span></button>`).join("");
  tbEl.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.tab === S.tab));
  GlassNav.sync(tbEl, "hub-tabs", ".tab.on");
  const counts = { customers: CUST.filter(active).length, tools: TOOLS.length };
  $("sidebar").innerHTML = `<div class="brand"><img src="icons/icon-192.png" alt="">Wan Jasni Hub</div>` +
    TABS.map(t => `<button class="sb-item${t.id === S.tab ? " on" : ""}" data-tab="${t.id}">${ic(t.icon)}${t.name}<span class="ct">${counts[t.id] || ""}</span></button>`).join("") +
    (window.HubAccount && HubAccount.user() ? `<button class="sb-item sb-acct" data-acct><span class="sdot ${HubAccount.status()}"></span>Account and backup</button>` : "");
  fitTools();
}
/* Tools muat satu skrin (Wan 9 Dec): cuba tahap 0 (selesa) hingga 3 (padat) sehingga senarai habis di atas tab bar. */
function fitTools() {
  const ms = $("masterScroll");
  if (!ms.classList.contains("tl-fit")) { delete ms.dataset.fit; return; }
  /* Today: baris follow up yang tidak muat disorok (butang "See all" buka senarai penuh). Tidak semasa mencari. */
  const rows = S.q ? [] : [...ms.querySelectorAll(".td-list .row")];
  rows.forEach(r => r.style.display = "");
  const tb = $("tabbar"), tbOn = tb.offsetParent && getComputedStyle(tb).display !== "none";
  const over = () => {
    const last = ms.lastElementChild; if (!last) return false;
    const lim = (tbOn ? tb.getBoundingClientRect().top : ms.getBoundingClientRect().bottom) - 10;
    return last.getBoundingClientRect().bottom + ms.scrollTop > lim + 0.5;
  };
  ms.classList.remove("tl-tight");
  for (let k = 0; k <= 3; k++) { ms.dataset.fit = k; if (!over()) return; }
  if (S.tab === "tools") { ms.classList.add("tl-tight"); return; } /* 14 alat: telefon perlu baris lebih rapat */
  for (let i = rows.length - 1; i > 0 && over(); i--) rows[i].style.display = "none";
}
let fitRaf = 0;
addEventListener("resize", () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitTools); });
if (document.fonts) document.fonts.ready.then(fitTools);
function render() { renderMaster(); renderDetail(); }

/* ---------- Sentuhan ---------- */
/* Pautan app untuk dikongsi kepada customer: sentiasa sedia, satu tekan untuk salin. */
function copyText(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(() => legacyCopy(s));
  return Promise.resolve(legacyCopy(s));
}
function legacyCopy(s) {
  const ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-100px;opacity:0";
  document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, s.length); try { document.execCommand("copy"); } catch (e) {} ta.remove();
}
document.addEventListener("click", e => {
  const cp = e.target.closest("[data-copy]"), sh = e.target.closest("[data-share]");
  if (cp) {
    copyText(cp.dataset.copy).then(() => {
      const b = $("linkbar").querySelector("button[data-copy]"); if (!b) return;
      b.classList.add("ok"); b.querySelector("span").textContent = "Copied";
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("ok"); b.querySelector("span").textContent = "Copy"; }, 1800);
    });
    return;
  }
  if (sh) { const t = tool(sh.dataset.share); navigator.share({ title: t.name, url: BASE + t.path }).catch(() => {}); return; }
}, true);
document.addEventListener("click", e => {
  const el = e.target.closest("[data-tab],[data-tool],[data-cust],[data-filter],[data-chip],[data-back],[data-reload],[data-qedit],[data-reset],[data-pin],[data-acct]");
  if (!el) return;
  const d = el.dataset;
  if (el.matches("[data-acct]")) return HubAccount.open();
  if (d.qedit !== undefined) { S.edit = !S.edit; return renderMaster(); }
  if (d.reset !== undefined) {
    localStorage.removeItem(LAYOUT_KEY); localStorage.removeItem(QUICK_KEY);
    if (window.HubAccount) HubAccount.changed();
    return renderMaster();
  }
  if (d.pin) return togglePin(d.pin);
  if (d.back !== undefined) return back();
  if (d.reload) { const f = frames[d.reload]; if (f) f.src = f.src; return; }
  if (d.tab) return setTab(d.tab);
  if (d.tool) return openTool(d.tool);
  if (d.cust) return openCust(d.cust);
  if (d.filter) { S.filter = d.filter; return setTab("customers"); }
  if (d.chip) { S.filter = d.chip; save(); return renderMaster(); }
});
document.addEventListener("input", e => { if (e.target.id === "q") { S.q = e.target.value; renderMaster(); } });

/* Data Follow Up Cust berubah (dalam iframe atau tab lain): muat semula senarai. */
const refresh = () => { CUST = loadCustomers(); render(); };
addEventListener("storage", e => { if (e.key === "fuc.data") refresh(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { heroAnim = true; refresh(); } });
wide.addEventListener("change", render);
addEventListener("hub-account", () => renderMaster());

history.replaceState({ depth: 0 }, "");
render();
/* Swipe kiri/kanan untuk tukar tab (Wan, 13 Dis 2026): seret ke kiri = tab seterusnya, ke kanan = tab sebelumnya. Tiada pusingan di hujung.
   Diabaikan bila bermula pada input/slider, kawasan yang boleh skrol ke tepi, kanvas, dialog/overlay, atau teks sedang dipilih. */
const SwipeNav = {
  init(o) {
    let s = null;
    const blocked = el => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(n.tagName) || n.isContentEditable) return true;
        if (n.matches && n.matches('[role="dialog"],.fv,.sheet,.sheet-wrap,.modal,.ov,dialog')) return true;
        const cs = getComputedStyle(n);
        if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 4) return true;
      }
      return false;
    };
    addEventListener("touchstart", e => {
      if (e.touches.length !== 1 || (o.enabled && !o.enabled(e)) || blocked(e.target)) { s = null; return; }
      const t = e.touches[0]; s = { x: t.clientX, y: t.clientY, t: Date.now() };
    }, { passive: true });
    addEventListener("touchend", e => {
      if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, dt = Date.now() - s.t; s = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6 || dt > 700) return;
      const sel = getSelection && getSelection(); if (sel && String(sel).length > 0) return;
      const order = o.order(), i = order.indexOf(o.current()), j = i + (dx < 0 ? 1 : -1);
      if (i < 0 || j < 0 || j >= order.length) return;
      o.go(order[j]);
    }, { passive: true });
  }
};
SwipeNav.init({ order: () => TABS.map(t => t.id), current: () => S.tab, go: setTab, enabled: e => !S.edit && (wide.matches ? !!(e.target.closest && e.target.closest('#master')) : !S.stack.length) && !document.querySelector('[role="dialog"]:not([hidden]),.modal:not([hidden]),.sheet:not([hidden]),.lock:not([hidden])') });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
