const assert = require('node:assert');
const E = require('./engine.js');

const csv = '﻿"Campaign name","Ad set name","Ad name","Amount spent (MYR)","Impressions","Link clicks","Messaging conversations started","Day"\r\n'
  + '"","","","180.00","15800","206","17",""\r\n' // baris jumlah: diabaikan
  + '"Vios, promo","Set A","Video","30.00","2000","40","5","2026-01-01"\r\n'
  + '"Vios, promo","Set A","Video","30.00","2000","40","5","2026-01-02"\r\n'
  + '"Vios, promo","Set A","Poster","25.00","2000","10","0","2026-01-01"\r\n';

const r = E.readReport(csv);
assert.strictEqual(r.ads.length, 2);
assert.strictEqual(r.ads[0].spend, 60);
assert.strictEqual(r.ads[0].leads, 10);
assert.strictEqual(r.period, '2026-01-01 hingga 2026-01-02');

const a = E.analyse(r.ads, { target: 10, daily: 30 });
const by = Object.fromEntries(a.ads.map(x => [x.ad, x]));
assert.strictEqual(by.Video.verdict, 'scale');
assert.strictEqual(by.Poster.verdict, 'stop');
assert.strictEqual(a.wasted, 25);
assert.ok(Math.abs(a.plan.reduce((t, p) => t + p.amount, 0) + a.reserve - 30) < 1e-9);

// booking menghalang cadangan "matikan"
const b = E.analyse(r.ads, { target: 10 }, { [r.ads[1].key]: { booking: 1 } });
assert.strictEqual(b.ads.find(x => x.ad === 'Poster').verdict, 'keep');
assert.strictEqual(b.cpb, 85);

// "Results" jenis klik bukan lead
const clicks = E.readReport('Ad name,Amount spent (MYR),Results,Result indicator\nX,20,300,actions:link_click\n');
assert.strictEqual(clicks.ads[0].leads, 0);
assert.ok(clicks.warnings.length);

assert.throws(() => E.readReport('Ad name,Impressions\nX,1\n'), /Amount spent/);
console.log('semua ujian lulus');

// kod iklan dan WhatsApp
assert.strictEqual(E.makeCode('Vios', 4), 'VIO-4');
assert.strictEqual(E.makeCode('Yaris Cross', 3), 'YC-3');
assert.strictEqual(E.waText('Vios', 'VIO-4'), 'Hi Wan, saya nak tanya pasal Vios [VIO-4]');
for (const p of ['012-345 6789', '+6012 345 6789', '60123456789', '123456789'])
  assert.strictEqual(E.waLink(p, 'a b'), 'https://wa.me/60123456789?text=a%20b', p);
assert.strictEqual(E.waLink('03-1234 5678', 'x'), '');
assert.strictEqual(E.waLink('', 'x'), '');
console.log('ujian kod iklan lulus');

// saringan lead
const hot = { code: 'VIO-1', when: 'month', job: 'tetap', salary: '3500', ctos: 'bersih', deposit: 'ada' };
assert.strictEqual(E.scoreLead(hot, 3000).grade, 'panas');
assert.strictEqual(E.scoreLead({ ...hot, salary: '2500' }, 3000).grade, 'suam');
assert.strictEqual(E.scoreLead({ ...hot, ctos: 'blacklist' }, 3000).grade, 'sejuk');
assert.strictEqual(E.scoreLead({ ...hot, ctos: '' }, 3000).grade, 'suam');
assert.strictEqual(E.scoreLead({ when: 'month' }, 3000).grade, 'belum');
assert.strictEqual(E.adCode('Vios video [vio-1]'), 'VIO-1');
const cold = { code: 'VIO-1', when: 'later', job: 'baru', salary: '1800' };
const stats = E.leadStats([hot, cold, cold, cold, cold, cold, { code: 'VIO-1', booking: false }], 3000);
assert.deepStrictEqual(stats['VIO-1'], { total: 7, screened: 6, serious: 1, booking: 0 });
const two = [{ key: 'a', campaign: 'c', adset: 's', ad: 'X [VIO-1]', spend: 30, leads: 10, impr: 0, clicks: 0 },
  { key: 'b', campaign: 'c', adset: 's2', ad: 'Y [VIO-1]', spend: 30, leads: 10, impr: 0, clicks: 0 }];
const funnel = E.withLeads(two, {}, stats);
assert.strictEqual(funnel.b.serious, 0); // kod sama tak dikira dua kali
const judged = E.analyse(two, { target: 10 }, funnel);
assert.strictEqual(judged.ads.find(x => x.key === 'a').verdict, 'watch'); // murah tapi tak berkualiti
assert.strictEqual(judged.ads.find(x => x.key === 'b').verdict, 'scale');
console.log('ujian saringan lulus');

/* Gabung phone + laptop */
const phone = { leads: [{ id: 1, u: 10, name: 'A' }, { id: 2, u: 10, name: 'B' }], codes: [{ code: 'VIO-1', u: 5 }], next: 2, settings: { target: 8 }, settingsAt: 20, funnel: { semua: { x: { serious: 1, u: 3 } } } };
const laptop = { leads: [{ id: 1, u: 30, name: 'A baru', booking: true }, { id: 3, u: 12, name: 'C' }], codes: [{ code: 'HIL-2', u: 9 }], next: 3, settings: { target: 12 }, settingsAt: 9, gone: { leads: { 2: 15 } } };
const both = E.mergeData(phone, laptop);
assert.deepStrictEqual(both.leads.map(l => l.name), ['A baru', 'C']); // ubahan terbaharu menang, yang dibuang kekal dibuang
assert.deepStrictEqual(both.codes.map(c => c.code), ['VIO-1', 'HIL-2']);
assert.strictEqual(both.next, 3);
assert.strictEqual(both.settings.target, 8);
assert.strictEqual(both.funnel.semua.x.serious, 1);
assert.strictEqual(JSON.stringify(E.mergeData(laptop, phone)), JSON.stringify(both)); // susunan peranti tak penting
assert.strictEqual(JSON.stringify(E.mergeData(both, both)), JSON.stringify(both));
assert.strictEqual(JSON.stringify(E.mergeData(both, phone)), JSON.stringify(both)); // salinan lama tak hidupkan semula
const revived = E.mergeData(both, { leads: [{ id: 2, u: 40, name: 'B diedit' }] });
assert.strictEqual(revived.leads.length, 3); // diedit selepas dibuang: kekal
console.log('ujian gabung dua peranti lulus');
