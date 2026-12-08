/* SA Hub: satu app untuk 8 alat SA Wan (peringkat 1: shell + iframe). */
"use strict";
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
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.8 4.1-5.8 7.5-5.8s6.3 2 7.5 5.8"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
  pencil: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>'
};
const ic = (k, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;

const TOOLS = [
  { id: "loan", name: "Loan Calculator", sub: "Calculate monthly instalment", path: "toyota-loan-calculator/", group: "sell", color: "#0a84ff", icon: "calc" },
  { id: "breakdown", name: "Payment Breakdown", sub: "Full cost list for the customer", path: "car-payment-breakdown/", group: "sell", color: "#34c759", icon: "receipt" },
  { id: "pricelist", name: "Price List", sub: "Every Toyota variant, updated daily", path: "toyota-price-list/", group: "sell", color: "#ff3b30", icon: "tag" },
  { id: "bankref", name: "Bank Reference Form", sub: "Required information for the bank", path: "maklumat-pelanggan/", group: "paper", color: "#5856d6", icon: "id", share: true },
  { id: "vso", name: "VSO Order", sub: "Vehicle sales order", path: "vso-order/", group: "paper", color: "#30b0c7", icon: "doc" },
  { id: "ehak", name: "Request e-Hak Letter", sub: "Letter to the bank for e-Hakmilik", path: "e-Hak/", group: "paper", color: "#a2845e", icon: "seal" },
  { id: "sacalc", name: "SA & Broker Comm Claim", sub: "Commission claim form", path: "sa-calculation-form/", group: "paper", color: "#ff9500", icon: "clip" },
  { id: "followup", name: "Follow Up Cust", sub: "Customers, status and reminders", path: "Follow-Up-Customer/", group: "cust", color: "#af52de", icon: "bell" }
];
const GROUPS = [["cust", "Customers"], ["sell", "Sell"], ["paper", "Paperwork"]];
const tool = id => TOOLS.find(t => t.id === id);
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
  const d = S.stack.length; if (t === "tools") heroAnim = true; S.tab = t; S.stack = []; S.q = ""; S.edit = false; save();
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
const notice = () => DEMO ? `<div class="notice">Demo customers for preview. Your Follow Up Cust list shows here once SA Hub is live on github.io.</div>` : "";
const searchBox = ph => `<label class="search">${ic("search")}<input id="q" type="search" placeholder="${ph}" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></label>`;
function matches(c, q) { q = q.toLowerCase(); return [c.name, c.phone, c.model, c.variant, c.colour].some(v => String(v || "").toLowerCase().includes(q)); }

function viewToday() {
  const now = new Date(), h = now.getHours();
  const hi0 = h < 12 ? "Good morning" : h < 19 ? "Good afternoon" : "Good evening";
  const u = window.HubAccount && HubAccount.user(), hi = u && u.owner ? hi0 + ", Wan" : hi0;
  const n = k => CUST.filter(FILTERS.find(f => f[0] === k)[2]).length;
  const due = CUST.filter(dueToday).sort((a, b) => a.followUp.localeCompare(b.followUp));
  if (S.q) {
    const cs = CUST.filter(c => matches(c, S.q)), ts = TOOLS.filter(t => (t.name + " " + t.sub).toLowerCase().includes(S.q.toLowerCase()));
    return `<p class="eyebrow">${now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p><h1 class="title">${hi}.</h1>${searchBox("Customer, model or tool")}
      ${cs.length ? `<p class="group-label">Customers</p><div class="list">${cs.map(custRow).join("")}</div>` : ""}
      ${ts.length ? `<p class="group-label">Tools</p><div class="list">${ts.map(toolRow).join("")}</div>` : ""}
      ${!cs.length && !ts.length ? `<p class="empty">Nothing matches “${esc(S.q)}”.</p>` : ""}`;
  }
  return `<div class="eyebrow-row"><p class="eyebrow">${now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>${acctBtn()}</div>
    <h1 class="title">${hi}.</h1>${notice()}${searchBox("Customer, model or tool")}
    <h2 class="h2">Today</h2>
    <div class="stats">
      <button class="stat" data-filter="due"><b style="color:var(--warn)">${n("due")}</b><span>Follow up due</span></button>
      <button class="stat" data-filter="bank"><b style="color:var(--accent)">${n("bank")}</b><span>Waiting bank</span></button>
      <button class="stat" data-filter="ehak"><b style="color:var(--ok)">${n("ehak")}</b><span>Ready for e&#8209;Hak</span></button>
    </div>
    <h2 class="h2">Quick tools <a data-tab="tools">All tools</a></h2>
    ${cards(["loan", "pricelist", "breakdown", "vso"])}
    <h2 class="h2">Follow up today <a data-filter="due">See all</a></h2>
    ${due.length ? `<div class="list">${due.slice(0, 5).map(custRow).join("")}</div>` : `<p class="empty">You're all caught up.</p>`}`;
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
  { id: "sales", name: "Sales & Customer", icon: "car", tools: ["followup", "loan", "vso", "breakdown", "pricelist"] },
  { id: "docs", name: "Documents & Admin", icon: "folder", tools: ["ehak", "bankref", "sacalc"] }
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
const TNAME = { followup: "Follow Up Customer" };
function tlItem(t, kind, quick) {
  const top = S.stack[S.stack.length - 1], sel = top && top.type === "tool" && top.id === t.id ? " sel" : "";
  const on = quick.includes(t.id), pin = S.edit ? `<span class="pin${on ? " on" : ""}" aria-hidden="true">${on ? "−" : "+"}</span>` : "";
  return `<button class="${kind}${sel}" ${S.edit ? `data-pin="${t.id}"` : `data-tool="${t.id}"`} style="--c:${t.color}">${icoBox(t)}` +
    `<span class="tx"><span class="nm">${TNAME[t.id] || t.name}</span><span class="sb">${t.sub}</span></span><span class="chev">${ic("right")}</span>${pin}</button>`;
}
function viewTools() {
  const q = S.q.toLowerCase(), hit = id => { const t = tool(id); return !q || (t.name + " " + (TNAME[id] || "") + " " + t.sub).toLowerCase().includes(q); };
  const quick = quickIds(), u = window.HubAccount && HubAccount.user(), due = CUST.filter(dueToday).length;
  const qa = quick.filter(hit);
  const secs = SECTIONS.map(s => ({ ...s, ids: s.tools.filter(id => !quick.includes(id) && hit(id)) })).filter(s => s.ids.length);
  const anim = heroAnim; heroAnim = false;
  return `<header class="tl-hero${anim ? " anim" : ""}">
      <div class="tl-top"><img class="tl-logo" src="img/toyota-logo.svg" alt="Toyota">
        <span class="tl-btns"><button class="tl-rb" data-tool="followup" aria-label="Follow up due">${ic("bell")}${due ? `<i class="tl-dot"></i>` : ""}</button>` +
        (u ? `<button class="tl-rb" data-acct aria-label="Account and backup">${ic("user")}<span class="sdot ${HubAccount.status()}"></span></button>` : "") + `</span></div>
      <h1 class="tl-title"><span class="ph">Toyota<br>Sales Advisor</span><span class="wd">Tools</span></h1>
      <p class="tl-sub"><span class="ph">Productivity Hub</span><span class="wd">Toyota Sales Advisor Productivity Hub</span></p>
      <span class="tl-bar"></span>
      <p class="tl-desc">Your daily tools to manage leads, sales and customers, all in one place.</p>
      <img class="tl-me" src="img/wan-arms.webp" alt="" draggable="false">
    </header>
    <label class="search tl-search">${ic("search")}<input id="q" type="search" placeholder="Search tools, e.g. loan calculator, VSO order…" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></label>
    ${qa.length || S.edit ? `<div class="tl-h"><h2>${ic("layers", "hi")}Quick Access</h2><button class="tl-edit" data-qedit>${S.edit ? "Done" : ic("pencil") + "Edit"}</button></div>
    ${S.edit ? `<p class="tl-hint">Tap a tool to add it to Quick Access (+) or take it out (−).</p>` : ""}
    <div class="tl-quick">${qa.map(id => tlItem(tool(id), "tl-qc", quick)).join("") || `<p class="empty">Nothing pinned yet. Tap a tool with + below.</p>`}</div>` : ""}
    ${secs.map(s => `<div class="tl-h"><h2>${ic(s.icon, "hi")}${s.name}</h2></div><div class="tl-list">${s.ids.map(id => tlItem(tool(id), "tl-it", quick)).join("")}</div>`).join("")}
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
    $("detailBody").innerHTML = `<div class="placeholder"><img src="icons/icon-192.png" alt=""><h3>SA Hub</h3><p>Choose a customer or a tool. It opens here, and your forms keep their place when you switch.</p></div>`;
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
function renderMaster() {
  const v = { today: viewToday, customers: viewCustomers, tools: viewTools, models: viewModels }[S.tab] || viewToday;
  const focused = document.activeElement && document.activeElement.id === "q", pos = focused ? document.activeElement.selectionStart : 0;
  $("masterScroll").innerHTML = v();
  $("masterScroll").classList.toggle("tl-page", S.tab === "tools");
  if (focused) { const q = $("q"); q.focus(); q.setSelectionRange(pos, pos); }
  const tabs = TABS.map(t => `<button class="tab${t.id === S.tab ? " on" : ""}" data-tab="${t.id}">${ic(t.icon)}${t.name}</button>`).join("");
  $("tabbar").innerHTML = tabs;
  const counts = { customers: CUST.filter(active).length, tools: TOOLS.length };
  $("sidebar").innerHTML = `<div class="brand"><img src="icons/icon-192.png" alt="">SA Hub</div>` +
    TABS.map(t => `<button class="sb-item${t.id === S.tab ? " on" : ""}" data-tab="${t.id}">${ic(t.icon)}${t.name}<span class="ct">${counts[t.id] || ""}</span></button>`).join("") +
    (window.HubAccount && HubAccount.user() ? `<button class="sb-item sb-acct" data-acct><span class="sdot ${HubAccount.status()}"></span>Account and backup</button>` : "");
}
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
  const el = e.target.closest("[data-tab],[data-tool],[data-cust],[data-filter],[data-chip],[data-back],[data-reload],[data-qedit],[data-pin],[data-acct]");
  if (!el) return;
  const d = el.dataset;
  if (el.matches("[data-acct]")) return HubAccount.open();
  if (d.qedit !== undefined) { S.edit = !S.edit; return renderMaster(); }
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
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
