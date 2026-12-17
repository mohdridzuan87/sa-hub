/* Lead Pilot: baca CSV Meta Ads Manager dan bagi cadangan. Tiada akses internet. */
(function (root) {
  'use strict';

  var DEFAULTS = { target: 10, daily: 30, stopMult: 2, minLeads: 5, scaleStep: 20, testShare: 20, minSalary: 3000 };

  /* Saringan lead: skor daripada jawapan di WhatsApp */
  function scoreLead(lead, minSalary) {
    var min = Number(minSalary) > 0 ? Number(minSalary) : DEFAULTS.minSalary;
    var salary = Number(lead.salary) || 0;
    var score = 0, answered = 0, flags = [];
    if (lead.when) { answered++; score += lead.when === 'month' ? 3 : lead.when === 'soon' ? 2 : 0; if (lead.when === 'later') flags.push('beli lambat lagi'); }
    if (salary) {
      answered++;
      score += salary >= min ? 3 : salary >= min * 0.8 ? 1 : 0;
      if (salary < min) flags.push('gaji bawah RM' + min);
    }
    if (lead.job) { answered++; score += lead.job === 'tetap' ? 2 : lead.job === 'sendiri' ? 1 : 0; if (lead.job === 'baru') flags.push('kerja belum cukup tempoh'); }
    if (lead.ctos) {
      answered++; score += lead.ctos === 'bersih' ? 2 : 0;
      if (lead.ctos === 'tunggakan') flags.push('ada tunggakan');
      if (lead.ctos === 'blacklist') flags.push('blacklist');
    }
    if (lead.deposit) { answered++; score += lead.deposit === 'ada' ? 1 : 0; if (lead.deposit === 'tiada') flags.push('tiada deposit'); }

    var grade;
    if (lead.ctos === 'blacklist') grade = 'sejuk';
    else if (answered < 3) grade = 'belum';
    else if (score >= 8 && lead.ctos === 'bersih' && salary >= min && lead.when !== 'later' && lead.job !== 'baru') grade = 'panas';
    else grade = score >= 5 ? 'suam' : 'sejuk';
    return { score: score, grade: grade, flags: flags };
  }

  function adCode(name) {
    var m = String(name || '').match(/\[([A-Z0-9]+-\d+)\]/i);
    return m ? m[1].toUpperCase() : '';
  }

  function leadStats(leads, minSalary) {
    var out = {};
    (leads || []).forEach(function (l) {
      if (!l.code) return;
      var c = out[l.code] || (out[l.code] = { total: 0, screened: 0, serious: 0, booking: 0 });
      var grade = scoreLead(l, minSalary).grade;
      c.total++;
      if (grade !== 'belum') c.screened++;
      if (grade === 'panas') c.serious++;
      if (l.booking) c.booking++;
    });
    return out;
  }

  /* Kiraan dari saringan menggantikan kiraan manual bagi iklan yang ada kod */
  function withLeads(ads, manual, stats) {
    var out = Object.assign({}, manual), used = {};
    ads.forEach(function (a) {
      var code = adCode(a.ad) || adCode(a.adset) || adCode(a.campaign);
      if (!code || !stats[code]) return;
      var s = used[code] ? { screened: 0, serious: 0, booking: 0 } : stats[code]; /* jangan kira dua kali */
      used[code] = true;
      out[a.key] = { screened: s.screened, serious: s.serious, booking: s.booking, auto: true };
    });
    return out;
  }

  function parseCSV(text) {
    text = String(text).replace(/^﻿/, '');
    var first = text.split(/\r?\n/, 1)[0];
    var sep = first.split('\t').length > first.split(',').length ? '\t' : ',';
    if (first.split(';').length > first.split(sep).length) sep = ';';
    var rows = [], row = [], cell = '', quoted = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
        } else cell += c;
      } else if (c === '"' && cell === '') quoted = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ''; }); });
  }

  function num(v) {
    var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }

  function findCol(headers, patterns) {
    for (var p = 0; p < patterns.length; p++)
      for (var i = 0; i < headers.length; i++)
        if (patterns[p].test(headers[i])) return i;
    return -1;
  }

  function readReport(text) {
    var rows = parseCSV(text);
    if (rows.length < 2) throw new Error('Fail CSV kosong.');
    var h = rows[0].map(function (x) { return x.trim().toLowerCase(); });
    var col = {
      campaign: findCol(h, [/^campaign name$/]),
      adset: findCol(h, [/^ad ?set name$/]),
      ad: findCol(h, [/^ad name$/]),
      spend: findCol(h, [/^amount spent/]),
      impr: findCol(h, [/^impressions$/]),
      clicks: findCol(h, [/^link clicks$/]),
      chats: findCol(h, [/^messaging conversations started/]),
      leads: findCol(h, [/^leads$/, /^on-facebook leads$/]),
      results: findCol(h, [/^results$/]),
      indicator: findCol(h, [/^result (indicator|type)$/]),
      start: findCol(h, [/^reporting starts$/, /^day$/]),
      end: findCol(h, [/^reporting ends$/, /^day$/])
    };
    if (col.spend < 0) throw new Error('Lajur "Amount spent" tiada. Export dari Meta Ads Manager (bahasa English).');
    if (col.campaign < 0 && col.adset < 0 && col.ad < 0) throw new Error('Lajur nama campaign / ad set / ad tiada.');

    var warnings = [], byKey = {}, order = [], start = '', end = '', usedResults = false, skippedResults = false;
    var currency = (h[col.spend].match(/\(([a-z]{3})\)/) || [])[1];
    if (currency && currency !== 'myr') warnings.push('Matawang dalam CSV ialah ' + currency.toUpperCase() + ', bukan MYR.');
    var hasLeadCols = col.chats >= 0 || col.leads >= 0;

    rows.slice(1).forEach(function (r) {
      var get = function (i) { return i < 0 ? '' : String(r[i] || '').trim(); };
      var campaign = get(col.campaign), adset = get(col.adset), ad = get(col.ad);
      if (!campaign && !adset && !ad) return; /* baris jumlah */
      var leads = 0;
      if (hasLeadCols) leads = num(get(col.chats)) + num(get(col.leads));
      else if (col.results >= 0) {
        var ind = get(col.indicator).toLowerCase();
        if (!ind || /messag|lead/.test(ind)) { leads = num(get(col.results)); usedResults = !ind && leads > 0 ? true : usedResults; }
        else if (num(get(col.results)) > 0) skippedResults = true;
      }
      var key = [campaign, adset, ad].join(' | ');
      if (!byKey[key]) {
        byKey[key] = { key: key, campaign: campaign, adset: adset, ad: ad, spend: 0, impr: 0, clicks: 0, leads: 0 };
        order.push(key);
      }
      var a = byKey[key];
      a.spend += num(get(col.spend));
      a.impr += num(get(col.impr));
      a.clicks += num(get(col.clicks));
      a.leads += leads;
      var s = get(col.start), e = get(col.end);
      if (s && (!start || s < start)) start = s;
      if (e && (!end || e > end)) end = e;
    });

    if (!order.length) throw new Error('Tiada baris iklan dalam CSV.');
    if (!hasLeadCols && col.results < 0) warnings.push('Tiada lajur lead. Tambah "Messaging conversations started" atau "Results" semasa export.');
    if (usedResults) warnings.push('Lajur "Results" dikira sebagai lead. Pastikan objektif kempen ialah mesej atau lead, bukan klik.');
    if (skippedResults) warnings.push('Sesetengah "Results" bukan lead (contoh klik), jadi tidak dikira.');
    return {
      ads: order.map(function (k) { return byKey[k]; }),
      period: start ? start + (end && end !== start ? ' hingga ' + end : '') : '',
      warnings: warnings
    };
  }

  function rm(n) { return 'RM' + (Math.round(n * 100) / 100).toFixed(2); }

  function judge(item, s, booking, screened, serious) {
    var cpl = item.leads ? item.spend / item.leads : null;
    var v, why;
    if (!item.leads) {
      if (item.spend >= s.stopMult * s.target) { v = 'stop'; why = 'Dah belanja ' + rm(item.spend) + ', belum ada lead.'; }
      else if (item.spend >= s.target) { v = 'watch'; why = 'Belanja melebihi sasaran satu lead, masih kosong.'; }
      else { v = 'wait'; why = 'Belanja masih kecil untuk dinilai.'; }
    } else if (cpl <= s.target * 0.8 && item.leads >= s.minLeads) {
      v = 'scale'; why = 'Kos per lead ' + rm(cpl) + ', jauh bawah sasaran. Naikkan bajet ad set ' + s.scaleStep + '%.';
    } else if (cpl <= s.target) {
      v = 'keep'; why = 'Kos per lead ' + rm(cpl) + ', dalam sasaran.';
    } else if (cpl > s.target * 1.5 && item.spend >= s.target * 3) {
      v = 'stop'; why = 'Kos per lead ' + rm(cpl) + ', lebih 1.5 kali sasaran.';
    } else {
      v = 'watch'; why = 'Kos per lead ' + rm(cpl) + ', atas sasaran. Cuba hook atau gambar baharu.';
    }
    if (booking > 0 && (v === 'stop' || v === 'watch')) {
      v = 'keep'; why = 'Ada booking (' + rm(item.spend / booking) + ' setiap satu). Jangan stop ikut kos lead sahaja.';
    }
    /* Lead murah tak berguna kalau tak berkualiti */
    if (!booking && screened >= 5 && serious / screened < 0.2 && (v === 'scale' || v === 'keep')) {
      v = 'watch'; why = 'Cuma ' + serious + ' daripada ' + screened + ' lead disaring yang panas. Jangan tambah bajet; tapis lebih awal dalam teks iklan.';
    }
    var ctr = item.impr ? item.clicks / item.impr : null;
    if (ctr !== null && item.impr >= 1000 && item.clicks > 0 && ctr < 0.01)
      why += ' CTR ' + (ctr * 100).toFixed(2) + '% rendah.';
    return { verdict: v, why: why, cpl: cpl, ctr: ctr };
  }

  function analyse(ads, settings, funnel) {
    var s = {}; Object.keys(DEFAULTS).forEach(function (k) {
      var x = settings && Number(settings[k]); s[k] = x > 0 ? x : DEFAULTS[k];
    });
    funnel = funnel || {};
    var total = { spend: 0, leads: 0, impr: 0, clicks: 0, serious: 0, booking: 0 };
    var sets = {}, setOrder = [];
    var list = ads.map(function (a) {
      var f = funnel[a.key] || {}, booking = Number(f.booking) || 0, serious = Number(f.serious) || 0;
      total.spend += a.spend; total.leads += a.leads; total.impr += a.impr; total.clicks += a.clicks;
      total.serious += serious; total.booking += booking;
      var k = a.campaign + ' | ' + a.adset;
      if (!sets[k]) { sets[k] = { key: k, name: a.adset || a.campaign || a.ad, campaign: a.campaign, spend: 0, leads: 0, impr: 0, clicks: 0, booking: 0, screened: 0, serious: 0 }; setOrder.push(k); }
      var g = sets[k]; g.spend += a.spend; g.leads += a.leads; g.impr += a.impr; g.clicks += a.clicks; g.booking += booking;
      var screened = Number(f.screened) || 0;
      g.screened += screened; g.serious += f.auto ? serious : 0;
      var out = Object.assign({}, a, judge(a, s, booking, screened, serious));
      out.screened = screened; out.auto = !!f.auto;
      out.serious = serious; out.booking = booking;
      return out;
    });

    var adsets = setOrder.map(function (k) { return Object.assign({}, sets[k], judge(sets[k], s, sets[k].booking, sets[k].screened, sets[k].serious)); });
    var winners = adsets.filter(function (g) { return (g.verdict === 'scale' || g.verdict === 'keep') && g.leads > 0; });
    var reserve = winners.length ? s.daily * Math.min(s.testShare, 100) / 100 : s.daily;
    var weight = winners.reduce(function (t, g) { return t + g.leads / g.spend; }, 0);
    var plan = winners.map(function (g) {
      var amount = (s.daily - reserve) * (g.leads / g.spend) / weight;
      return { name: g.name, amount: amount, leads: amount * g.leads / g.spend };
    }).sort(function (a, b) { return b.amount - a.amount; });

    var rank = { stop: 0, scale: 1, watch: 2, keep: 3, wait: 4 };
    list.sort(function (a, b) { return rank[a.verdict] - rank[b.verdict] || b.spend - a.spend; });

    return {
      settings: s, ads: list, adsets: adsets, plan: plan, reserve: reserve,
      total: total,
      cpl: total.leads ? total.spend / total.leads : null,
      cpb: total.booking ? total.spend / total.booking : null,
      wasted: list.filter(function (a) { return a.verdict === 'stop'; }).reduce(function (t, a) { return t + a.spend; }, 0)
    };
  }

  /* Kod iklan: "Yaris Cross", 3 -> "YC-3"; "Vios", 4 -> "VIO-4" */
  function makeCode(model, n) {
    var words = String(model).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
    var prefix = words.length > 1 ? words.map(function (w) { return w[0]; }).join('') : (words[0] || 'AD').slice(0, 3);
    return prefix + '-' + n;
  }

  function waText(model, code) { return 'Hi Wan, saya nak tanya pasal ' + String(model).trim() + ' [' + code + ']'; }

  /* Terima 012-345 6789, +60..., 60...; pulangkan '' jika tidak sah */
  function waLink(phone, text) {
    var d = String(phone || '').replace(/\D/g, '');
    if (d.charAt(0) === '0') d = '6' + d;
    else if (d.charAt(0) === '1') d = '60' + d;
    return /^601\d{7,9}$/.test(d) ? 'https://wa.me/' + d + '?text=' + encodeURIComponent(text) : '';
  }

  /* Gabung rekod dua peranti. Setiap lead, kod dan baris funnel ada masa ubah (u): yang terbaharu menang.
     Yang dibuang disimpan dalam gone, supaya peranti lain tak hidupkan semula. */
  function newer(x, y, tx, ty) {
    if (x === undefined) return y;
    if (y === undefined) return x;
    if (tx !== ty) return tx > ty ? x : y;
    return JSON.stringify(x) >= JSON.stringify(y) ? x : y;
  }
  function keysOf(a, b) { return Object.keys(Object.assign({}, a, b)).sort(); }
  function goneMap(a, b) {
    var out = {};
    keysOf(a, b).forEach(function (k) { out[k] = Math.max((a || {})[k] || 0, (b || {})[k] || 0); });
    return out;
  }
  function records(a, b, key, gone) {
    var map = {};
    (a || []).concat(b || []).forEach(function (r) { var k = r[key]; map[k] = newer(map[k], r, map[k] && map[k].u || 0, r.u || 0); });
    return Object.keys(map).map(function (k) { return map[k]; }).filter(function (r) { return !(gone[r[key]] >= (r.u || 0) && gone[r[key]]); });
  }
  function codeNo(c) { return Number(String(c.code).split('-').pop()) || 0; }
  function mergeData(a, b) {
    a = a || {}; b = b || {};
    var out = {};
    ['settings', 'phone'].forEach(function (k) {
      var at = k + 'At';
      var v = newer(a[k], b[k], a[at] || 0, b[at] || 0);
      if (v !== undefined) { out[k] = v; out[at] = Math.max(a[at] || 0, b[at] || 0); }
    });
    var report = newer(a.report, b.report, a.report && a.report.at || 0, b.report && b.report.at || 0);
    if (report) out.report = report;
    var next = Math.max(a.next || 0, b.next || 0);
    if (next) out.next = next;
    var ga = a.gone || {}, gb = b.gone || {};
    out.gone = { codes: goneMap(ga.codes, gb.codes), leads: goneMap(ga.leads, gb.leads) };
    out.codes = records(a.codes, b.codes, 'code', out.gone.codes).sort(function (x, y) { return codeNo(x) - codeNo(y) || (x.code < y.code ? -1 : 1); });
    out.leads = records(a.leads, b.leads, 'id', out.gone.leads).sort(function (x, y) { return x.id - y.id; });
    out.funnel = {};
    keysOf(a.funnel, b.funnel).forEach(function (period) {
      var pa = (a.funnel || {})[period] || {}, pb = (b.funnel || {})[period] || {};
      var rows = out.funnel[period] = {};
      keysOf(pa, pb).forEach(function (k) { rows[k] = newer(pa[k], pb[k], pa[k] && pa[k].u || 0, pb[k] && pb[k].u || 0); });
    });
    return out;
  }

  var api = { mergeData: mergeData, DEFAULTS: DEFAULTS, parseCSV: parseCSV, readReport: readReport, analyse: analyse, rm: rm,
    makeCode: makeCode, waText: waText, waLink: waLink,
    scoreLead: scoreLead, adCode: adCode, leadStats: leadStats, withLeads: withLeads };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(this);
