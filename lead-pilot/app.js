(function () {
  'use strict';
  var E = window.Engine;
  var $ = function (id) { return document.getElementById(id); };
  var LABEL = { stop: 'Matikan', scale: 'Tambah bajet', watch: 'Pantau', keep: 'Kekalkan', wait: 'Tunggu data' };

  function load(k, fallback) {
    try { return JSON.parse(localStorage.getItem('lp.' + k)) || fallback; } catch (e) { return fallback; }
  }
  function store(k, v) {
    try { localStorage.setItem('lp.' + k, JSON.stringify(v)); }
    catch (e) { $('status').textContent = 'Tak dapat simpan dalam browser ini.'; }
  }
  function save(k, v) {
    store(k, v);
    if (k === 'settings' || k === 'phone') store(k + 'At', Date.now());
    scheduleSync(800);
  }
  function markGone(kind, id) {
    var gone = load('gone', {});
    (gone[kind] || (gone[kind] = {}))[id] = Date.now();
    save('gone', gone);
  }

  /* ---- Sync dua hala dengan Google Drive (fail "Data Lead Pilot" dalam folder SA Hub Data) ----
     Telefon dan laptop baca fail yang sama, gabung ikut rekod (E.mergeData), kemudian tulis semula. */
  var SYNC = ['settings', 'settingsAt', 'phone', 'phoneAt', 'report', 'next', 'codes', 'leads', 'funnel', 'gone'];
  var syncTimer = null, syncing = false, again = false;
  if (window.HUB_CONFIG) window.HUB_CONFIG.driveFileName = 'Data Lead Pilot';

  function collect() {
    var doc = {};
    SYNC.forEach(function (k) { var v = load(k, null); if (v !== null) doc[k] = v; });
    return doc;
  }
  function driveStatus(text, offer) {
    $('drive').textContent = text;
    $('connect').hidden = !offer;
  }
  function scheduleSync(ms) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sync, ms);
  }
  function takeIn(merged) {
    var changed = JSON.stringify(E.mergeData(collect(), {})) !== JSON.stringify(merged);
    if (!changed) return;
    SYNC.forEach(function (k) { if (k in merged) store(k, merged[k]); });
    var focused = document.activeElement && document.activeElement.id;
    hydrate();
    if (focused && $(focused)) $(focused).focus();
  }
  function sync() {
    if (!window.Drive || !Drive.connected()) {
      driveStatus('Belum disambung ke Google Drive. Rekod disimpan dalam peranti ini sahaja.', !!window.Drive);
      return Promise.resolve();
    }
    if (syncing) { again = true; return Promise.resolve(); }
    syncing = true;
    var files = [];
    return Drive.findFiles().then(function (found) {
      files = found;
      return Promise.all(files.map(function (f) { return Drive.read(f.id); }));
    }).then(function (docs) {
      if (files.length && !docs[0]) throw new Error('BAD_FILE'); /* jangan tulis ganti fail yang tak dapat dibaca */
      var remote = docs.map(function (d) { return d && d.data; }).filter(Boolean);
      var merged = remote.reduce(E.mergeData, E.mergeData(collect(), {}));
      takeIn(merged);
      var body = { app: 'Lead Pilot', savedAt: new Date().toISOString(), data: merged };
      if (!files.length) return Drive.create(body);
      if (JSON.stringify(E.mergeData(remote[0], {})) !== JSON.stringify(merged)) return Drive.update(files[0].id, body);
    }).then(function () {
      driveStatus('Sync dengan Google Drive ' + new Date().toLocaleTimeString('en-GB') + '.');
    }).catch(function (e) {
      var m = String(e && e.message || e);
      if (m === 'BAD_FILE') driveStatus('Fail Data Lead Pilot di Drive tak dapat dibaca, jadi tak ditulis ganti.');
      else if (/AUTH|popup|invalid_grant|interaction|consent|access_denied/.test(m)) driveStatus('Sambungan Google Drive tamat. Sambung semula.', true);
      else driveStatus('Belum dapat sync (tiada internet?). Rekod disimpan dalam peranti, akan cuba lagi.');
    }).then(function () {
      syncing = false;
      if (again) { again = false; scheduleSync(300); }
    });
  }
  function connect() {
    var user = null;
    try { user = JSON.parse(localStorage.getItem('hub.user')); } catch (e) { /* tiada */ }
    driveStatus('Menyambung ke Google Drive...');
    var ask = user && user.email ? Drive.getToken(false, user.email, true) : Drive.getToken(true);
    ask.then(function () { return sync(); }, function () { driveStatus('Tak dapat sambung. Benarkan pop-up, kemudian cuba lagi.', true); });
  }

  var settings, report, funnels, codes, leads, result = null;
  var GRADE = { panas: 'Panas', suam: 'Suam', sejuk: 'Sejuk', belum: 'Belum lengkap' };
  var TONE = { panas: 'scale', suam: 'watch', sejuk: 'wait', belum: 'keep' };
  var FIELDS = ['name', 'phone', 'code', 'when', 'job', 'salary', 'ctos', 'deposit'];
  var QUESTIONS = [
    'Hi, tq sbb berminat 😊',
    'Nak tanya sikit, senang sy check utk awak',
    'Plan nak ambik kete bila ye?',
    'Keje tetap, kontrak ke sendiri? Dh brp lama?',
    'Gaji bersih sebulan dlm brp?',
    'Ada isu ccris/ctos ke yg sy patut tau?',
    'Ada deposit, atau nak trade in?'
  ].join('\n');
  var leadFilter = '';
  var editing = null;

  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function money(n) { return n == null ? '-' : E.rm(n); }
  /* Terkumpul setiap iklan, supaya kiraan tak hilang bila CSV baharu dimuat naik */
  function funnelKey() { return report.demo ? 'contoh' : 'semua'; }

  function funnelInput(ad, field, label) {
    var wrap = el('label', label);
    var input = el('input');
    input.type = 'number'; input.min = '0'; input.inputMode = 'numeric';
    input.value = ad[field] || '';
    input.id = field + '-' + ad.key;
    input.addEventListener('change', function () {
      var period = funnels[funnelKey()] || (funnels[funnelKey()] = {});
      var row = period[ad.key] || (period[ad.key] = {});
      row[field] = Math.max(0, Math.floor(Number(input.value) || 0));
      row.u = Date.now();
      if (!report.demo) save('funnel', funnels);
      var id = document.activeElement && document.activeElement.id;
      render();
      if (id && $(id)) $(id).focus();
    });
    wrap.appendChild(input);
    return wrap;
  }

  function render() {
    $('report').hidden = !report;
    if (!report) return;
    var stats = report.demo ? {} : E.leadStats(leads, settings.minSalary);
    result = E.analyse(report.ads, settings, E.withLeads(report.ads, funnels[funnelKey()], stats));
    var t = result.total;
    $('s-spend').textContent = money(t.spend);
    $('s-leads').textContent = String(t.leads);
    $('s-cpl').textContent = money(result.cpl);
    $('s-cpb').textContent = money(result.cpb);
    $('wasted').textContent = result.wasted
      ? money(result.wasted) + ' telah dibelanjakan pada iklan yang dicadang untuk dimatikan.'
      : 'Tiada iklan yang perlu dimatikan sekarang.';

    var box = $('ads'); box.textContent = '';
    var only = $('adfilter').value;
    result.ads.filter(function (a) { return !only || a.verdict === only; }).forEach(function (a) {
      var row = el('article', null, 'ad');
      row.appendChild(el('span', LABEL[a.verdict], 'tag ' + a.verdict));
      row.appendChild(el('h3', a.ad || a.adset || a.campaign));
      row.appendChild(el('div', [a.campaign, a.adset].filter(Boolean).join(' · '), 'where'));
      row.appendChild(el('p', a.why));
      row.appendChild(el('div', 'Belanja ' + money(a.spend) + ' · Lead ' + a.leads + ' · Per lead ' + money(a.cpl)
        + (a.ctr == null ? '' : ' · CTR ' + (a.ctr * 100).toFixed(2) + '%'), 'nums'));
      if (a.auto) {
        row.appendChild(el('div', 'Dari saringan: ' + a.serious + ' panas, ' + a.booking + ' booking (' + a.screened + ' disaring).', 'nums'));
      } else {
        var mini = el('div', null, 'mini');
        mini.appendChild(funnelInput(a, 'serious', 'Lead serius'));
        mini.appendChild(funnelInput(a, 'booking', 'Booking'));
        row.appendChild(mini);
      }
      box.appendChild(row);
    });
    if (!box.firstChild) box.appendChild(el('p', 'Tiada iklan dalam kategori ini.', 'note'));

    var plan = $('plan'); plan.textContent = '';
    var add = function (name, amount) {
      var li = el('li'); li.appendChild(el('span', name)); li.appendChild(el('b', money(amount) + ' sehari')); plan.appendChild(li);
    };
    result.plan.forEach(function (p) { add(p.name, p.amount); });
    add(result.plan.length ? 'Uji iklan baharu' : 'Belum ada pemenang: semua bajet untuk uji iklan baharu', result.reserve);

    var warn = (report.demo ? ['Ini data contoh rekaan, bukan iklan sebenar.'] : []).concat(report.warnings || []);
    if (report.period) warn.unshift('Tempoh: ' + report.period + '.');
    $('status').textContent = warn.join(' ');
  }

  function use(text, demo) {
    try {
      report = E.readReport(text);
      report.demo = !!demo;
      report.at = Date.now();
      if (!demo) save('report', report); /* data contoh tak disimpan */
      render();
    } catch (e) { $('status').textContent = e.message; }
  }

  ['target', 'daily', 'minSalary'].forEach(function (k) {
    $(k).addEventListener('change', function () {
      var v = Number($(k).value);
      settings[k] = v > 0 ? v : E.DEFAULTS[k];
      $(k).value = settings[k];
      save('settings', settings);
      renderLeads();
      renderCodes();
      render();
    });
  });

  $('pick').addEventListener('click', function () { $('file').click(); });

  $('file').addEventListener('change', function () {
    var f = this.files[0];
    if (f) f.text().then(function (t) { use(t, false); });
    this.value = '';
  });

  $('demo').addEventListener('click', function () {
    use([
      'Campaign name,Ad set name,Ad name,Amount spent (MYR),Impressions,Link clicks,Messaging conversations started,Reporting starts,Reporting ends',
      'Vios Contoh,Klang Valley 25-45,Video ansuran,62.00,5400,96,11,2026-01-01,2026-01-07',
      'Vios Contoh,Klang Valley 25-45,Gambar poster,48.00,4100,29,2,2026-01-01,2026-01-07',
      'Yaris Contoh,First jobber,Video first car,35.00,3000,51,4,2026-01-01,2026-01-07',
      'Yaris Contoh,First jobber,Carousel warna,27.00,2600,18,0,2026-01-01,2026-01-07',
      'Hilux Contoh,Pantai Timur,Video muatan,9.00,700,12,0,2026-01-01,2026-01-07'
    ].join('\n'), true);
  });

  $('copy').addEventListener('click', function () {
    var text = result.ads.map(function (a) {
      return LABEL[a.verdict].toUpperCase() + ': ' + (a.ad || a.adset || a.campaign) + ' - ' + a.why;
    }).join('\n');
    var button = this;
    navigator.clipboard.writeText(text).then(
      function () { button.textContent = 'Disalin'; },
      function () { button.textContent = 'Tak dapat salin'; });
  });

  function copyButton(label, text) {
    var b = el('button', label, 'btn ghost small');
    b.type = 'button';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(text).then(
        function () { b.textContent = 'Disalin'; },
        function () { $('codestatus').textContent = 'Tak dapat salin. Salin sendiri: ' + text; });
    });
    return b;
  }

  function renderCodes() {
    var box = $('codes'); box.textContent = '';
    var phone = load('phone', '');
    var stats = E.leadStats(leads, settings.minSalary);
    codes.slice().reverse().forEach(function (c) {
      var adName = [c.model, c.note, '[' + c.code + ']'].filter(Boolean).join(' ');
      var message = E.waText(c.model, c.code);
      var link = E.waLink(phone, message);
      var row = el('article', null, 'ad');
      row.appendChild(el('span', c.code, 'tag keep'));
      row.appendChild(el('h3', adName));
      row.appendChild(el('p', message));
      var n = stats[c.code];
      if (n) row.appendChild(el('div', n.total + ' lead · ' + n.serious + ' panas · ' + n.booking + ' booking', 'nums'));
      var buttons = el('div', null, 'actions left');
      buttons.appendChild(copyButton('Salin nama iklan', adName));
      buttons.appendChild(copyButton('Salin teks WhatsApp', message));
      if (link) buttons.appendChild(copyButton('Salin link WhatsApp', link));
      var remove = el('button', 'Buang', 'btn ghost small');
      remove.type = 'button';
      remove.addEventListener('click', function () {
        if (!window.confirm('Buang kod ' + c.code + '?')) return;
        codes = load('codes', []).filter(function (x) { return x.code !== c.code; });
        save('codes', codes);
        markGone('codes', c.code);
        renderCodes();
        renderCodeOptions();
      });
      buttons.appendChild(remove);
      row.appendChild(buttons);
      box.appendChild(row);
    });
  }

  $('phone').addEventListener('change', function () {
    var v = $('phone').value.trim();
    save('phone', v);
    $('codestatus').textContent = v && !E.waLink(v, 'x') ? 'Nombor tu tak nampak sah, jadi link WhatsApp tak dibuat.' : '';
    renderCodes();
  });

  $('codeform').addEventListener('submit', function (event) {
    event.preventDefault();
    var model = $('model').value.trim();
    if (!model) return;
    var n = load('next', 1); /* nombor tak diguna semula selepas dibuang */
    codes = load('codes', []);
    codes.push({ code: E.makeCode(model, n), model: model, note: $('adnote').value.trim(), u: Date.now() });
    save('next', n + 1);
    save('codes', codes);
    $('adnote').value = '';
    renderCodes();
    renderCodeOptions();
  });

  /* ---- Saringan lead ---- */
  function renderCodeOptions(keep) {
    var select = $('lcode'), current = keep === undefined ? select.value : keep;
    select.textContent = '';
    var list = [['', 'Tiada kod']].concat(codes.slice().reverse().map(function (c) {
      return [c.code, c.code + ' - ' + [c.model, c.note].filter(Boolean).join(' ')];
    }));
    if (current && !codes.some(function (c) { return c.code === current; })) list.push([current, current]);
    list.forEach(function (o) { var n = el('option', o[1]); n.value = o[0]; select.appendChild(n); });
    select.value = current;
  }

  function smallButton(label, onClick) {
    var b = el('button', label, 'btn ghost small');
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function outLink(label, href) {
    var a = el('a', label, 'btn ghost small');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }

  /* Baca semula dari simpanan sebelum ubah, supaya tab lain tak ditimpa */
  function changeLeads(update) {
    leads = update(load('leads', []));
    save('leads', leads);
    renderLeads();
    renderCodes();
    render();
  }

  function resetLeadForm() {
    editing = null;
    var code = $('lcode').value;
    $('leadform').reset();
    renderCodeOptions(code);
    $('lsave').textContent = 'Simpan lead';
    $('lcancel').hidden = true;
  }

  function editLead(lead) {
    editing = lead.id;
    renderCodeOptions(lead.code || '');
    FIELDS.forEach(function (f) { if (f !== 'code') $('l' + f).value = lead[f] || ''; });
    $('lsave').textContent = 'Kemas kini';
    $('lcancel').hidden = false;
    $('leadform').scrollIntoView({ behavior: 'smooth' });
    $('lname').focus({ preventScroll: true });
  }

  function renderLeads() {
    var scored = leads.map(function (l) { return { lead: l, s: E.scoreLead(l, settings.minSalary) }; });
    var match = function (x, f) { return !f || (f === 'booking' ? !!x.lead.booking : x.s.grade === f); };

    var chips = $('leadfilter'); chips.textContent = '';
    [['', 'Semua'], ['panas', 'Panas'], ['suam', 'Suam'], ['sejuk', 'Sejuk'], ['belum', 'Belum lengkap'], ['booking', 'Booking']].forEach(function (c) {
      var count = scored.filter(function (x) { return match(x, c[0]); }).length;
      var b = smallButton(c[1] + ' (' + count + ')', function () { leadFilter = c[0]; renderLeads(); });
      if (leadFilter === c[0]) b.classList.remove('ghost');
      b.setAttribute('aria-pressed', String(leadFilter === c[0]));
      chips.appendChild(b);
    });

    var order = { panas: 0, suam: 1, belum: 2, sejuk: 3 };
    var box = $('leads'); box.textContent = '';
    scored.filter(function (x) { return match(x, leadFilter); })
      .sort(function (a, b) { return order[a.s.grade] - order[b.s.grade] || b.lead.id - a.lead.id; })
      .forEach(function (x) {
        var l = x.lead;
        var row = el('article', null, 'ad');
        row.appendChild(el('span', GRADE[x.s.grade] + (l.booking ? ' · Booking' : ''), 'tag ' + TONE[x.s.grade]));
        row.appendChild(el('h3', l.name));
        row.appendChild(el('div', [l.code, l.phone, new Date(l.id).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })].filter(Boolean).join(' · '), 'where'));
        if (x.s.flags.length) row.appendChild(el('p', 'Perhatian: ' + x.s.flags.join(', ') + '.'));
        var buttons = el('div', null, 'actions left');
        var wa = E.waLink(l.phone, 'Hi ' + l.name);
        if (wa) buttons.appendChild(outLink('WhatsApp', wa));
        if (x.s.grade === 'panas' || x.s.grade === 'suam') buttons.appendChild(outLink('Semak kelayakan', 'https://mohdridzuan87.github.io/loan-screening/'));
        buttons.appendChild(smallButton(l.booking ? 'Batal booking' : 'Tanda booking', function () {
          changeLeads(function (all) { return all.map(function (o) { return o.id === l.id ? Object.assign({}, o, { booking: !l.booking, u: Date.now() }) : o; }); });
        }));
        buttons.appendChild(smallButton('Edit', function () { editLead(l); }));
        buttons.appendChild(smallButton('Buang', function () {
          if (!window.confirm('Buang lead ' + l.name + '?')) return;
          changeLeads(function (all) { return all.filter(function (o) { return o.id !== l.id; }); });
          markGone('leads', l.id);
          if (editing === l.id) resetLeadForm();
        }));
        row.appendChild(buttons);
        box.appendChild(row);
      });
    if (!box.firstChild) box.appendChild(el('p', leads.length ? 'Tiada lead dalam kategori ini.' : 'Belum ada lead disimpan.', 'note'));
  }

  $('questions').textContent = QUESTIONS;
  $('copyq').addEventListener('click', function () {
    var b = this;
    navigator.clipboard.writeText(QUESTIONS).then(
      function () { b.textContent = 'Disalin'; },
      function () { b.textContent = 'Tak dapat salin'; });
  });
  $('leadform').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = {};
    FIELDS.forEach(function (f) { values[f] = $('l' + f).value.trim(); });
    if (!values.name) return;
    var id = editing;
    changeLeads(function (all) {
      if (id && all.some(function (o) { return o.id === id; }))
        return all.map(function (o) { return o.id === id ? Object.assign({}, o, values, { u: Date.now() }) : o; });
      return all.concat([Object.assign({ id: id || Date.now(), u: Date.now() }, values)]);
    });
    resetLeadForm();
  });
  $('lcancel').addEventListener('click', resetLeadForm);
  $('adfilter').addEventListener('change', render);

  function hydrate() {
    settings = Object.assign({}, E.DEFAULTS, load('settings', {}));
    report = load('report', null);
    funnels = load('funnel', {});
    codes = load('codes', []);
    leads = load('leads', []);
    $('minSalary').value = settings.minSalary;
    $('target').value = settings.target;
    $('daily').value = settings.daily;
    $('phone').value = load('phone', '');
    renderCodeOptions();
    renderLeads();
    renderCodes();
    render();
  }

  $('connect').addEventListener('click', connect);
  addEventListener('online', function () { scheduleSync(0); });
  addEventListener('focus', function () { scheduleSync(0); });
  document.addEventListener('visibilitychange', function () { scheduleSync(0); });
  addEventListener('storage', function (e) { if (e.key && e.key.indexOf('lp.') === 0) hydrate(); });
  setInterval(function () { if (document.visibilityState === 'visible') sync(); }, 60000);

  hydrate();
  sync();
})();
