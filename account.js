/* SA Hub: akaun Google, kunci akses (senarai dibenarkan) dan backup semua data app ke Google Drive.
   - Semua app di mohdridzuan87.github.io berkongsi localStorage dengan SA Hub, jadi satu snapshot menyimpan data
     kesemua 8 app pada peranti ini (kecuali kunci log masuk / token).
   - Satu fail Drive untuk setiap peranti: "Data SA Hub - <peranti>", jadi telefon lain tidak menulis ganti fail ini.
   - Restore hanya MENAMBAH kunci yang tiada pada peranti ini; data sedia ada tidak pernah diganti. */
(function () {
  "use strict";
  const CFG = window.HUB_CONFIG || (window.HUB_CONFIG = {});
  const USER_KEY = "hub.user", DEV_KEY = "hub.device", BK_KEY = "hub.backup";
  const EXCL = /^hub\.(device|user|backup|drive\.)|(^|[._-])(tok|rt)$|token|secret|password|cred/i;
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };

  /* peranti ini */
  function device() {
    let d = load(DEV_KEY, null);
    if (!d) {
      const ua = navigator.userAgent;
      const kind = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet")
        : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "Device";
      d = { id: Math.random().toString(36).slice(2, 6), kind };
      localStorage.setItem(DEV_KEY, JSON.stringify(d));
    }
    return d;
  }
  const dev = device();
  CFG.driveFileName = `Data SA Hub - ${dev.kind} ${dev.id}`;

  let B = load(BK_KEY, {}), state = "off", busy = false, timer = 0;
  const user = () => load(USER_KEY, null);
  const saveB = () => localStorage.setItem(BK_KEY, JSON.stringify(B));
  const notify = () => dispatchEvent(new Event("hub-account"));
  function setState(s) { state = s; notify(); if ($("sheet") && !$("sheet").hidden) renderSheet(); }

  async function sha(email) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("sa-hub:" + email.trim().toLowerCase()));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  function snapshot() {
    const keys = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!EXCL.test(k)) keys[k] = localStorage.getItem(k); }
    return keys;
  }
  function sig(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) | 0; return str.length + ":" + h; }
  const hasAppData = () => !!(localStorage.getItem("fuc.data") || localStorage.getItem("vso.orders.v1"));

  /* ---------- Backup ---------- */
  async function backupNow(force) {
    const u = user();
    if (!u || u.preview || busy || !window.Drive || !Drive.connected()) { if (u && !u.preview && !busy) setState("off"); return; }
    const keys = snapshot(), str = JSON.stringify(keys), s = sig(str);
    if (!force && s === B.sig) { if (state !== "ok") setState("ok"); return; }
    busy = true; setState("sync");
    const data = { app: "SA Hub", version: 1, savedAt: new Date().toISOString(), device: dev, keys };
    try {
      let id = B.fileId;
      if (id) { try { const m = await Drive.meta(id); if (m.trashed) id = ""; } catch (e) { id = ""; } }
      if (!id) { const f = await Drive.findFiles(); id = f[0] ? f[0].id : ""; }
      if (id) await Drive.update(id, data); else id = (await Drive.create(data)).id;
      B = { fileId: id, sig: s, at: Date.now() }; saveB(); busy = false; setState("ok");
    } catch (e) {
      busy = false; B.err = String(e.message || e); saveB(); setState("err");
    }
  }
  const soon = (ms = 4000) => { clearTimeout(timer); timer = setTimeout(() => backupNow(false), ms); };
  addEventListener("storage", e => { if (e.key && !EXCL.test(e.key)) soon(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) backupNow(false); else soon(1500); });
  setInterval(() => backupNow(false), 120000);

  /* ---------- Restore: tambah apa yang tiada sahaja ---------- */
  async function restore(id) {
    const data = await Drive.read(id);
    if (!data || !data.keys) throw new Error("This backup could not be read.");
    let n = 0;
    for (const k in data.keys) if (!EXCL.test(k) && localStorage.getItem(k) === null) { localStorage.setItem(k, data.keys[k]); n++; }
    return n;
  }

  /* ---------- Log masuk dan kunci ---------- */
  async function signIn() {
    const err = $("lockErr"); err.textContent = "";
    $("lockBtn").disabled = true; $("lockBtn").lastChild.textContent = " Signing in…";
    try {
      await Drive.getToken(true);
      const email = await Drive.email();
      if (!email) throw new Error("Google didn't share your email. Try again.");
      const i = (CFG.allowed || []).indexOf(await sha(email));
      if (i < 0) { Drive.forget(); throw new Error(`${email} doesn't have access to Wan Jasni Hub. Ask Wan to add it.`); }
      localStorage.setItem(USER_KEY, JSON.stringify({ email, owner: i === 0, at: Date.now() }));
      unlock(); notify();
      backupNow(true);
      if (!hasAppData()) {
        const others = (await Drive.listBackups()).filter(f => f.name !== CFG.driveFileName);
        if (others.length) open("restore");
      }
    } catch (e) {
      const m = String(e.message || e);
      err.textContent = /popup_closed|access_denied/.test(m) ? "Sign-in was cancelled." : /popup_failed/.test(m) ? "Allow pop-ups for this site, then try again." : m;
    } finally {
      const b = $("lockBtn"); // tiada lagi selepas berjaya (skrin kunci sudah ditutup)
      if (b) { b.disabled = false; b.lastChild.textContent = " Sign in with Google"; }
    }
  }
  const GOOGLE_G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
  function lock() {
    const l = $("lock");
    l.innerHTML = `<div class="lock-box"><img src="icons/icon-192.png" alt="" class="lock-icon"><h1>Wan Jasni Hub</h1>
      <p>A private app. Sign in with your Google account to continue.</p>
      <button class="gbtn" id="lockBtn">${GOOGLE_G}<span> Sign in with Google</span></button>
      <p class="lock-err" id="lockErr" role="alert"></p>
      <p class="lock-note">Your data stays on this phone and in your own Google Drive.</p>
      ${isLocal ? `<button class="link" id="lockSkip">Skip sign-in (preview only)</button>` : ""}</div>`;
    l.hidden = false;
    $("lockBtn").onclick = signIn;
    if (isLocal) $("lockSkip").onclick = () => { localStorage.setItem(USER_KEY, JSON.stringify({ email: "preview", owner: true, preview: true })); unlock(); notify(); };
  }
  function unlock() { $("lock").hidden = true; $("lock").innerHTML = ""; }
  function signOut() {
    if (!confirm("Sign out of Wan Jasni Hub on this device? Your data stays on this phone and in Drive.")) return;
    if (window.Drive) Drive.forget();
    localStorage.removeItem(USER_KEY); B = {}; saveB(); close(); state = "off"; notify(); lock();
  }

  /* ---------- Lembaran akaun ---------- */
  let backups = null, sheetMsg = "";
  function when(t) {
    if (!t) return "never";
    const d = new Date(t), now = new Date(), hm = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return d.toDateString() === now.toDateString() ? `today ${hm}` : `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} ${hm}`;
  }
  function statusText() {
    const u = user();
    if (u && u.preview) return "Preview: backup is off";
    return { ok: `Last backup ${when(B.at)}`, sync: "Backing up…", err: "Backup paused. Tap Back up now.", off: "Not connected. Tap Back up now." }[state];
  }
  function renderSheet() {
    const u = user() || {}, s = $("sheet");
    const list = backups === null ? `<p class="sh-muted">Loading backups…</p>` : !backups.length ? `<p class="sh-muted">No backups in your Drive yet.</p>` :
      backups.map(f => `<div class="sh-row"><div><div class="sh-name">${esc(f.name.replace("Data SA Hub - ", ""))}${f.name === CFG.driveFileName ? " (this device)" : ""}</div>
        <div class="sh-muted">${esc(when(f.modifiedTime))}</div></div>${f.name === CFG.driveFileName ? "" : `<button class="btn small" data-restore="${esc(f.id)}">Restore</button>`}</div>`).join("");
    s.innerHTML = `<div class="sh-box" role="dialog" aria-modal="true" aria-label="Account">
      <div class="sh-head"><h2>Account</h2><button class="nb" data-close aria-label="Close">Done</button></div>
      <div class="sh-card"><div class="sh-name">${esc(u.email || "")}</div><div class="sh-muted">${u.owner ? "Owner" : "Member"} · ${esc(dev.kind)}</div></div>
      <p class="sh-label">Google Drive backup</p>
      <div class="sh-card"><div class="sh-row"><div><div class="sh-name">All app data on this device</div><div class="sh-muted"><span class="sdot ${state}"></span>${esc(statusText())}</div></div>
        <button class="btn small" data-backup>Back up now</button></div></div>
      <p class="sh-label">Restore to this device</p>
      <div class="sh-card">${list}</div>
      <p class="sh-foot">Restore only adds what this device is missing. It never replaces data that's already here.${sheetMsg ? `<br><b>${esc(sheetMsg)}</b>` : ""}</p>
      <button class="btn danger" data-signout>Sign out</button></div>`;
  }
  async function loadBackups() {
    backups = null; renderSheet();
    try { await Drive.getToken(false, (user() || {}).email); backups = await Drive.listBackups(); } catch (e) { backups = []; sheetMsg = "Couldn't reach Google Drive. Tap Back up now to reconnect."; }
    renderSheet();
  }
  function open(mode) {
    const s = $("sheet"); sheetMsg = mode === "restore" ? "Backups from your other devices were found. Tap Restore to bring their data here." : "";
    s.hidden = false; renderSheet();
    if ((user() || {}).preview) { backups = []; renderSheet(); } else loadBackups();
  }
  function close() { $("sheet").hidden = true; }
  document.addEventListener("click", async e => {
    const el = e.target.closest("#sheet [data-close],#sheet [data-backup],#sheet [data-restore],#sheet [data-signout],#sheet");
    if (!el) return;
    if (el.id === "sheet") { if (e.target.id === "sheet") close(); return; }
    if (el.dataset.close !== undefined) return close();
    if (el.dataset.signout !== undefined) return signOut();
    if (el.dataset.backup !== undefined) {
      if ((user() || {}).preview) return;
      try { if (!Drive.connected()) await Drive.getToken(false, user().email, true); } catch (err) { sheetMsg = "Couldn't connect to Google. Try again."; return renderSheet(); }
      await backupNow(true); sheetMsg = state === "ok" ? "Backed up." : ""; loadBackups(); return;
    }
    if (el.dataset.restore) {
      if (!confirm("Restore this backup? It only adds data this device is missing.")) return;
      try { const n = await restore(el.dataset.restore); alert(n ? `Restored ${n} item${n === 1 ? "" : "s"}. Wan Jasni Hub will reload.` : "Nothing to add. This device already has all of it."); if (n) location.reload(); }
      catch (err) { sheetMsg = String(err.message || err); renderSheet(); }
    }
  });

  window.HubAccount = { user, status: () => state, open, changed: () => soon(), isLocal };
  if (!user()) lock(); else { setState(window.Drive && Drive.connected() ? "ok" : "off"); soon(2500); }
})();
