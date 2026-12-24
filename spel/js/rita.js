// Verktygen: stationen, banans streck, höjdremsan, provåkningen, vägarna och kön.
import * as Bana from './bana.js';
import { T, F, Form, gorRals, gorStation, fartFarg } from './former.js';
import { B, H, MITT, SAKER, rutNr } from './park.js';
import { t, tal, dec } from './ord.js';
import { L as Lj, fart } from './ljud.js';
import { ikon } from './ikoner.js';
import { Bygg } from './bygg.js';
import { FARDIGA, fardig, matt } from './fardiga.js';
import { upplast, kravFor, SELE } from './ekonomi.js';
import { Film, delaFilm, skadebild } from './krock.js';
const $ = (s, r = document) => r.querySelector(s), LAGE = $('#lage');
const klam = (v, a, b) => Math.max(a, Math.min(b, v)), RATTBARA = ['stopp', 'loopfart', 'krock', 'lagt'], VMAX = 9.5;
const kn = (g, h, kl = '', v = '') => `<button class="kn ${kl}" data-g="${g}" data-v="${v}">${h}</button>`;
const platt = (f) => new T.Mesh(f.geo(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));

export class Rita {
  constructor(spel) {
    this.sp = spel; this.pa = null; this.bygg = new Bygg(this); const p = spel.scen.pa;
    p.ner = (x, y) => this.ner(x, y); p.dra = (x, y) => this.dra(x, y); p.slapp = () => this.slapp(); p.avbrot = () => { if (this.bygg.aktiv) this.bygg.avbrot(); if (this.pa === 'plan') { this.visaPlan(); this.planRad(); } };
  }
  get hmax() { return this.park.hmax; }
  get s() { return this.sp.scen; } get park() { return this.sp.park; }
  borja(l) { this.pa = l; this.s.skiftX = innerWidth >= 900 ? -190 : 0; $('#besked').replaceChildren(); document.body.dataset.lage = l; this.s.nats.visible = ['station', 'plan', 'vag', 'sak', 'satt', 'rum'].includes(l); }
  slut() { const b = this.b; this.film?.slut(); this.film = null; this.fore = null; this.raknar = null; this.s.krock.bort(); if (this.pa === 'prov') { this.s.akKam = null; const v = b?.vagnar?.[0]; if (v && v.lage === 'prov') { v.lage = 'inne'; v.t = 0; v.s = 0; } } this.bygg.stada(); this.pa = null; delete document.body.dataset.lage; this.rensa(); this.s.nats.visible = false; this.s.rutor([]); this.s.skift = this.s.skiftX = 0; LAGE.innerHTML = ''; if (b?.id) { const n = this.s.nat.get(b.id); if (n) n.g.visible = true; } if (b?.gammal?.varOppen) this.park.oppna(b.gammal); this.b = null; }
  rensa() { for (const o of this.s.spoke.children.slice()) { if (o !== this.pil && o !== this.felp) o.traverse((q) => q.geometry?.dispose()); this.s.spoke.remove(o); } this.ral = null; }
  panel(rub, txt, inne = '', kl = '') { LAGE.innerHTML = `<div class="verktyg biljett ${kl}"><button class="kryss" data-g="avbryt" aria-label="✕">${ikon('kryss')}</button><h3>${rub}</h3><p id="tips">${txt}</p>${inne}</div>`; }
  tips(txt, fel) { const e = $('#tips'); if (!e) return; e.textContent = txt; e.classList.toggle('fel', !!fel); }

  // ---------- stationen ----------
  nyBana(typ) {
    this.fk = null; this.borja('station'); this.typ = typ; this.b = null; let bast = null, bd = 1e9; const Y = this.park.yta;
    for (let r = 0; r < 4; r++) for (let x = Y.x0 + 7; x < Y.x1 - 6; x++) for (let z = Y.z0 + 12; z < H - 10; z++) { const q = this.snapp(x, z, r), d = Math.hypot(x - 33, z - 45) + Math.hypot(x - this.s.mal.x, z - this.s.mal.z) * .3 + r * 3; if (d < bd && !this.park.provaStation(q)) { bd = d; bast = q; } }
    this.st = bast || this.snapp(32, 44, 0); this.panel(t('s.rub'), t('s.text'), `<div class="rad">${kn('vrid', ikon('vrid') + `<span>${t('s.vrid')}</span>`, 'senap')}${kn('har', t('s.har'), 'stor')}</div>`);
    this.s.akTill(this.st.x, this.st.z + 4, 32, .92, 0); this.visaStation();
  }
  // en färdig liten bana: hela banan följer fingret och ställs ut i ett stycke
  nyFardig(k) {
    this.borja('station'); this.fk = k; this.typ = FARDIGA[k].typ; this.b = null; const Y = this.park.yta, m = matt(k); let bast = null, bd = 1e9;
    for (let r = 0; r < 4; r++) for (let x = Y.x0 + 2; x < Y.x1 - 2; x++) for (let z = Y.z0 + 2; z < H - 4; z++) { const q = this.snapp(x, z, r), d = Math.hypot(x - this.s.mal.x, z - this.s.mal.z) + r; if (d >= bd) continue; const P = [[m.f0 - 1, m.h0 - 1], [m.f1 + 1, m.h0 - 1], [m.f0 - 1, m.h1], [m.f1 + 1, m.h1]].map(([a, c]) => Bana.statPunkt(q, a, c)); if (P.some(([a, c]) => a < Y.x0 + .6 || c < Y.z0 + .6 || a > Y.x1 - .6 || c > H - 1.6) || this.park.provaStation(q)) continue; const b = fardig(k, q); if (this.park.provaRals(b, Bana.rakna(b)).length) { if ((this.provN = (this.provN || 0) + 1) > 160) break; continue; } bd = d; bast = q; }
    this.provN = 0; this.st = bast || this.snapp(26, 40, 0); this.panel(t('fb.' + k), t('fb.dra'), `<div class="rad">${kn('vrid', ikon('vrid') + `<span>${t('s.vrid')}</span>`, 'senap')}${kn('har', `${t('y.stall')} <b class="pris">${ikon('mynt')}${tal(FARDIGA[k].pris)}</b>`, 'stor gron')}</div>`, 'lag'); const [cx, cz] = Bana.statPunkt(this.st, (m.f0 + m.f1) / 2, (m.h0 + m.h1) / 2); this.s.skift = innerHeight * .06; this.s.akTill(cx, cz + 1, 34 + (m.f1 - m.f0) * 1.1, .95, 0); this.visaStation();
  }
  stallFardig() {
    const k = this.fk, D = FARDIGA[k]; if (!this.park.dra(D.pris)) { Lj.nej(); this.sp.saknas(D.pris); return; } const b = fardig(k, this.st); b.namn = t('fb.' + k); b.betalt = D.pris; this.park.bygg(b); b.provad = true; this.park.oppna(b); this.fk = null; this.slut(); this.s.synka(); this.sp.rackna(); this.sp.spara(); Lj.bygg(); const [x, z] = Bana.statPunkt(b.st, 0, 0); this.s.damm(x, z, 3.4, 40); this.sp.oppnad(b); if (!b.ansluten) this.vagar('vag', b);
  }
  snapp(x, z, r) { return r & 1 ? { r, x: Math.round(x), z: Math.floor(z) + .5 } : { r, x: Math.floor(x) + .5, z: Math.round(z) }; }
  pilform(f, st, y) { const P = (a, b) => { const [x, z] = Bana.statPunkt(st, a, b); return [x, y, z]; }; f.yta(P(3.3, -.22), P(3.3, .22), P(5.1, .22), P(5.1, -.22), F.senap); f.yta(P(5, -.7), P(5, .7), P(6.4, 0), P(6.4, 0), F.senap); const m = platt(f); m.material.depthTest = false; m.renderOrder = 8; return m; }
  visaStation() {
    this.rensa(); const st = this.st; let fel = this.park.provaStation(st), q = null; if (this.fk) { q = fardig(this.fk, st); q.R = Bana.rakna(q); fel ||= this.park.provaRals(q, q.R).length ? 'upptaget' : ''; } this.stFel = fel; const pil = this.pilform(new Form(), st, .13); this.s.spoke.add(gorStation(st, this.typ === 'tra'), q ? gorRals(q, q.R) : pil);
    this.s.rutor([...Bana.statRutor(st).map(([x, z]) => [x, z, fel ? 0xe2432f : 0x5fd07e]), [...Bana.statIn(st), 0x2fae63], [...Bana.statUt(st), 0xe2432f]]); this.tips(fel ? t('s.' + fel) : t(q ? 'fb.dra' : 's.text'), fel);
  }

  // ---------- strecket ----------
  ritaPlan() { this.borja('plan'); this.streck = []; this.panel(t('p.rub'), t('p.text'), '<div class="rad" id="plrad"></div>', 'lag'); this.s.skift = innerHeight * (this.sp.guide?.pa ? .145 : .04); this.s.akTill(this.st.x * .4 + MITT * .6, this.st.z - 3, innerWidth < innerHeight ? 82 : 58, 1.25, 0); this.visaPlan(); }
  get spets() { const p = this.streck; return p.length ? p[p.length - 1] : Bana.statPunkt(this.st, 3.6, 0); }
  visaPlan() {
    const g = this.s.spoke; for (const o of g.children.slice(2)) { o.geometry?.dispose(); g.remove(o); }
    const f = new Form(), p = [Bana.statPunkt(this.st, 3, 0), ...this.streck], v = .3;
    for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * v, z = (b[0] - a[0]) / l * v, c = i % 2 ? F.rod : F.gradde; f.yta([a[0] - x, .16, a[1] - z], [a[0] + x, .16, a[1] + z], [b[0] + x, .16, b[1] + z], [b[0] - x, .16, b[1] - z], c); f.cyl(b[0], .13, b[1], v, v, .01, c, 12); }
    g.children[1].visible = !this.streck.length; if (p.length > 1) g.add(platt(f));
    const r = new Form(); r.ring(0, 0, 0, 1.05, .16, 0x2fae63, Math.PI / 2, 0, 28); r.ring(0, 0, 0, .5, .1, 0x2fae63, Math.PI / 2, 0, 20); const [mx, mz] = Bana.statPunkt(this.st, -4.6, 0); this.ring = platt(r); this.ring.position.set(mx, .2, mz); g.add(this.ring);
  }
  planRad() { const e = $('#plrad'); if (e) e.innerHTML = this.streck.length ? kn('planom', t('p.om'), 'papper') + kn('planklar', t('p.klar')) : ''; }
  stang(auto) {
    const st = this.st, { dx, dz, hx, hz } = Bana.statRikt(st), s = this.streck, [ex, ez] = this.spets, f = (ex - st.x) * dx + (ez - st.z) * dz, h = (ex - st.x) * hx + (ez - st.z) * hz, W = (a, b) => Bana.statPunkt(st, a, b);
    if (auto) { const sid = Math.abs(h) < 5 ? (h > 0 ? 7 : -7) : h; if (f > -6) { if (s.length < 3 || Math.abs(h) < 3) s.push(W(Math.max(f, 8) + 2, sid * .6), W(4, sid)); s.push(W(-4, sid)); } s.push(W(-10, sid * .6), W(-10.5, sid * .2), W(-8, 0)); }
    const Y = this.park.yta; for (const q of s) { q[0] = klam(q[0], Y.x0 + 1.6, Y.x1 - 1.6); q[1] = klam(q[1], Y.z0 + 1.6, H - 3.4); }
    if (Bana.plan(st, s).Ls < 26) { Lj.nej(); this.streck = []; this.visaPlan(); this.planRad(); this.tips(t('p.kort'), 1); return; }
    const b = Bana.nyBana(st, s.map((q) => q.slice()), this.typ, undefined, this.park.tak); Lj.klar(); this.hojd(b); this.sp.guide.ritad();
  }

  // ---------- höjdremsan ----------
  hojd(b) {
    this.borja('hojd'); this.b = b; if (!b._P) Bana.satPlan(b);
    this.del = 'hojd'; this.undo = []; this.s.rutor([]); if (b.id) { const n = this.s.nat.get(b.id); if (n) n.g.visible = false; }
    const delar = ['hojd', 'loop', 'skruv', 'kobra', 'vatten', 'tunnel', 'raket', 'broms', 'kedja', 'sudd'].filter((d) => b.typ === 'stal' || !Bana.DELAR[d]?.stal);
    this.panel(t('h.rub'), t('h.text'), `<div class="matare"></div><div class="remsa"><canvas></canvas></div><div class="delar${delar.length > 8 ? ' tva' : ''}">${delar.map((d) => `<button data-g="del" data-v="${d}" class="${d === 'hojd' ? 'vald' : upplast(this.park.L, d) ? '' : 'last'}">${ikon('d-' + d)}<span>${upplast(this.park.L, d) ? t(Bana.DELAR[d] ? 'd.' + d : 'h.' + d) : t('l.niva', kravFor(d))}</span></button>`).join('')}</div><div class="felrad"></div><div class="rad">${kn('angra', ikon('angra') + `<span>${t('h.angra')}</span>`, 'papper')}${kn('prov', t('h.prov'), 'senap')}${kn('direkt', `${t('t.oppna')} <b class="pris"></b>`, 'gron')}</div>`, 'hog');
    const c = this.c = $('.remsa canvas'), p = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left - 12) / (r.width - 24), 1 - (e.clientY - r.top - 14) / (r.height - 30)]; };
    c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); const [u, v] = p(e); if (this.fore || this.raknar) return; this.pek = u; this.angraPunkt(); if (this.del !== 'hojd') return this.laggDel(u); this.drar = true; this.forra = null; this.hoj(u, v); };
    c.onpointermove = (e) => { const [u, v] = p(e); this.pek = u; if (this.drar) this.hoj(u, v); else this.smutsig ||= 1; };
    c.onpointerup = c.onpointercancel = () => { this.pek = null; if (!this.drar) return; this.drar = false; Bana.mjukaHojder(b.h, this.R.Ls); this.rakna(true); };
    c.onpointerleave = () => { if (!this.drar) { this.pek = null; this.smutsig ||= 1; } };
    if (!b.gammal) { this.matt(); this.rattaAlla(['lagt', 'krock', 'stopp']); } this.rakna(true); this.oversikt();
  }
  oversikt() {
    const R = this.R; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.M; i++) { a = Math.min(a, R.X[i]); b = Math.max(b, R.X[i]); c = Math.min(c, R.Z[i]); d = Math.max(d, R.Z[i]); }
    const smal = innerWidth < 700, pan = $('.verktyg')?.offsetHeight || 400; this.s.skift = smal ? pan * .42 : innerWidth < 900 ? pan * .3 : 0; this.s.akTill((a + b) / 2, (c + d) / 2, Math.min(100, Math.max((b - a + 4) * (smal ? 3.6 : 1.7), (d - c + 8) * (smal ? 2.75 : 2.6))), .8, 0);
  }
  hoj(u, v) {
    const h = this.b.h, n = h.length, y = klam(Bana.STN_H + v * (this.hmax - Bana.STN_H), Bana.STN_H, this.hmax), k = u * (n - 1), [k0, y0] = this.forra || [k, y], a = Math.min(k0, k), c = Math.max(k0, k);
    for (let i = 2; i < n - 2; i++) { const d = i < a ? a - i : i > c ? i - c : 0; if (d > 1.2) continue; const m = c - a < .01 ? y : y0 + (y - y0) * klam((i - k0) / (k - k0), 0, 1); h[i] += (m - h[i]) * (1 - d / 1.2 * .8); }
    this.forra = [k, y]; this.smutsig = 2;
  }
  laggDel(u) {
    const b = this.b, Ls = this.R.Ls;
    if (this.del === 'sudd') { let k = -1, m = .06; b.delar.forEach((d, i) => { const a = Math.abs(d.f + Bana.DELAR[d.typ].langd / 2 / Ls - u); if (a < m) { m = a; k = i; } }); if (k < 0) { this.undo.pop(); return; } b.delar.splice(k, 1); Lj.bygg(); return this.rakna(true); }
    if (!Bana.laggDel(b, this.del, klam(u, 0, 1))) { this.undo.pop(); Lj.nej(); this.tips(t('h.plats'), 1); return; }
    Lj.bygg(); this.valjDel('hojd'); this.matt(); this.rattaAlla(['krock', 'loopfart', 'lagt']); this.rakna(true);
  }
  rattaAlla(typer) { for (let i = 0; i < 24; i++) { const f = this.R.fel.find((q) => typer.includes(q.typ)); if (!f) break; Bana.ratta(this.b, f); this.matt(); } }
  matt() { this.R = this.park.rakna(this.b); this.R.fel.push(...this.park.provaRals(this.b, this.R)); }
  ratta() { this.angraPunkt(); this.rattaAlla(RATTBARA); Lj.klar(); this.rakna(true); }
  valjDel(d) { if (!upplast(this.park.L, d)) { Lj.nej(); return this.tips(t('l.last', t('d.' + d), kravFor(d)), 1); } this.del = d; document.querySelectorAll('.delar button').forEach((e) => e.classList.toggle('vald', e.dataset.v === d)); this.tips(t(d === 'hojd' ? 'h.text' : 'h.valj')); }
  angraPunkt() { this.undo.push(JSON.stringify([this.b.h, this.b.delar, this.b.streck])); if (this.undo.length > 40) this.undo.shift(); }
  rakna(hel) {
    this.matt(); const b = this.b, R = this.R; this.smutsig = 0; const g = this.s.spoke;
    if (this.ral) { this.ral.traverse((q) => q.geometry?.dispose()); g.remove(this.ral); } if (!g.children.some((o) => o.stn)) { this.rensa(); const s = gorStation(b.st); s.stn = 1; g.add(s); }
    this.ral = gorRals(b, R, { ritar: true, upptagen: hel ? (x, z) => this.park.vag.has(rutNr(x, z)) || this.park.ko.has(rutNr(x, z)) : () => true }); g.add(this.ral);
    if (!this.pil) { const mk = (r, c, o) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: o })); m.renderOrder = 9; return m; }; this.pil = mk(.34, F.senap, 1); this.felp = mk(.5, 0xe2432f, .8); }
    g.add(this.pil, this.felp); this.pris = Math.max(0, R.pris - (b.betalt || 0)); this.ritaRemsa(); this.siffror();
  }
  siffror() {
    const R = this.R, e = $('.matare'); if (!e) return; const m = (v, enh, n) => `<div><b>${v}<i>${enh}</i></b><span>${n}</span></div>`, st = (v, k, f) => `<div class="matt"><span>${t('v.' + k)}</span><i style="--v:${v * 10}%;--f:${f}"></i></div>`;
    e.innerHTML = `<div class="tre">${m(Math.round(R.kmh), t('v.kmh'), t('v.fart'))}${m(Math.round(R.hojdM), t('v.m'), t('v.hojd'))}${m(dec(R.gmax), t('v.g'), t('v.kraft'))}${m(dec(R.luft), t('v.s'), t('v.luft'))}</div><div class="tre2">${st(R.spanning, 'spanning', '#f5b72e')}${st(R.mysigt, 'mysigt', '#3f8f5b')}${st(R.skrack, 'skrack', '#e2432f')}</div>`;
    const di = $('[data-g=direkt]'); if (di) di.classList.toggle('gra', R.over.length > 0 || R.fel.some((f) => f.typ !== 'kort')); const pr = $('.pris'), q = $('.felrad'), f = R.fel[0] || this.varst(); if (pr) pr.innerHTML = this.pris ? ikon('mynt') + tal(this.pris) : ''; this.felp.visible = !!f; if (f) this.felp.position.set(R.X[f.i], R.Y[f.i], R.Z[f.i]); if (!q) return;
    const nyckel = f ? f.typ + Math.round(f.s) + (f.g ? dec(f.g) : '') : ''; if (q.dataset.n === nyckel) return; q.dataset.n = nyckel; q.innerHTML = f ? `<p>${this.felText(f)}</p>${f.g ? kn('ghjalp', t('gh.knapp'), 'liten senap') : RATTBARA.includes(f.typ) ? kn('ratta', t('f.ratta'), 'liten') : ''}` : '';
  }
  varst() { return this.R.over.slice().sort((a, b) => b.e - a.e)[0]; }
  gText(f) { return t('gz.' + f.typ, dec(f.g), dec(f.max)); }
  felText(f) { if (f.g) return this.gText(f); return t('f.' + f.typ, f.typ === 'stopp' ? Math.max(1, Math.ceil((f.hojd - f.max) * Bana.METER)) : dec(this.R.gmax)); }
  ritaRemsa() {
    const c = this.c, R = this.R; if (!c?.isConnected) return; const w = c.clientWidth, h = c.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const x = c.getContext('2d'), X = (s) => 12 + s / R.Ls * (w - 24), Y = (y) => h - 16 - (y - Bana.STN_H) / (this.hmax - Bana.STN_H) * (h - 30); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    x.font = '600 10px Rubik'; x.textAlign = 'left'; x.setLineDash([3, 4]); x.lineWidth = 1; for (let m = 10; m <= this.hmax * Bana.METER - 2; m += 10) { const y = Y(m / Bana.METER); x.strokeStyle = 'rgba(90,42,77,.18)'; x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke(); x.fillStyle = 'rgba(90,42,77,.7)'; x.fillText(m + ' ' + t('v.m'), 13, y - 3); } x.setLineDash([]);
    const P = []; for (let i = 0; i < R.iLs; i += 2) P.push([X(R.S[i]), Y(R.Y[i]), R.V[i]]); const linje = () => { x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); };
    linje(); x.lineTo(P[P.length - 1][0], h - 14); x.lineTo(P[0][0], h - 14); x.closePath(); x.fillStyle = 'rgba(240,190,120,.38)'; x.fill(); x.strokeStyle = '#7a4a2c'; x.lineWidth = 2; x.beginPath(); x.moveTo(6, h - 14); x.lineTo(w - 6, h - 14); x.stroke();
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#5a2a4d'; x.lineWidth = 8; linje(); x.stroke(); x.lineWidth = 4.6; for (let i = 1; i < P.length; i++) { x.strokeStyle = '#' + fartFarg(P[i][2] / VMAX).getHexString(); x.beginPath(); x.moveTo(P[i - 1][0], P[i - 1][1]); x.lineTo(P[i][0], P[i][1]); x.stroke(); }
    // där kraften är för stor: röd remsa med siffran
    for (const z of R.over) { const a = X(R.S[z.i0]) - 3, b = X(R.S[z.i1]) + 3; x.fillStyle = 'rgba(226,67,47,.2)'; x.fillRect(a, 4, b - a, h - 18); x.strokeStyle = '#e2432f'; x.lineWidth = 7; x.beginPath(); for (let i = z.i0; i <= z.i1; i++) x[i === z.i0 ? 'moveTo' : 'lineTo'](X(R.S[i]), Y(R.Y[i])); x.stroke(); }
    if (this.fore) { x.setLineDash([2, 5]); x.strokeStyle = 'rgba(90,42,77,.75)'; x.lineWidth = 2; x.beginPath(); const O = this.fore.R; for (let i = 0; i < O.iLs; i += 2) x[i ? 'lineTo' : 'moveTo'](12 + O.S[i] / O.Ls * (w - 24), Y(O.Y[i])); x.stroke(); x.setLineDash([]); }
    let sistX = -99; x.font = '900 12px Rubik'; x.textAlign = 'center'; for (const z of R.over) { const a = klam(X(z.s), 26, w - 26), b = Y(R.Y[z.i]); if (a - sistX < 40) continue; sistX = a; const txt = dec(z.g) + ' g', bw = x.measureText(txt).width + 10, by = b > 44 ? b - 26 : b + 12; x.fillStyle = '#e2432f'; x.beginPath(); x.roundRect(a - bw / 2, by, bw, 17, 6); x.fill(); x.fillStyle = '#fff4dc'; x.fillText(txt, a, by + 12.5); }
    for (const q of R.delar) this.marke(x, q.typ, X(q.s + q.D.langd / 2), h - 14);
    const f = R.fel[0]; if (f) { const a = X(Math.min(R.Ls, f.s)), b = Y(R.Y[f.i]); x.strokeStyle = x.fillStyle = '#e2432f'; x.lineWidth = 3; x.beginPath(); x.arc(a, b, 11, 0, 7); x.stroke(); x.font = '900 14px Rubik'; x.textAlign = 'center'; x.fillText('!', a, b - 15 < 10 ? b + 25 : b - 15); }
    if (this.pek != null) { const a = 12 + klam(this.pek, 0, 1) * (w - 24); x.strokeStyle = 'rgba(90,42,77,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a, 6); x.lineTo(a, h - 14); x.stroke(); }
  }
  marke(x, typ, m, y) {
    x.fillStyle = '#5a2a4d'; x.beginPath(); x.arc(m, y, 8.5, 0, 7); x.fill(); x.strokeStyle = '#fff1d6'; x.lineWidth = 1.8; x.stroke(); x.fillStyle = x.strokeStyle = '#f5b72e'; x.lineWidth = 2; x.beginPath();
    if (typ === 'loop') { x.arc(m, y, 3.6, 0, 7); x.stroke(); } else if (typ === 'skruv') { x.moveTo(m - 5, y); x.bezierCurveTo(m - 2, y - 7, m + 2, y + 7, m + 5, y); x.stroke(); } else if (typ === 'tunnel') { x.arc(m, y + 2.5, 4.5, Math.PI, 0); x.fill(); } else if (typ === 'kobra') { x.arc(m - 2.6, y, 2.6, 0, 7); x.moveTo(m + 5.2, y); x.arc(m + 2.6, y, 2.6, 0, 7); x.stroke(); } else if (typ === 'vatten') { x.moveTo(m, y - 5.5); x.quadraticCurveTo(m + 7, y + 4.5, m, y + 4.5); x.quadraticCurveTo(m - 7, y + 4.5, m, y - 5.5); x.fill(); } else if (typ === 'broms') x.fillRect(m - 3.5, y - 3.5, 7, 7);
    else if (typ === 'raket') { x.moveTo(m - 4, y - 4); x.lineTo(m + 5, y); x.lineTo(m - 4, y + 4); x.fill(); } else { x.moveTo(m - 4, y + 3); x.lineTo(m, y - 5); x.lineTo(m + 4, y + 3); x.fill(); }
  }

  // ---------- G-hjälpen: räknar fram en mjukare form, visar före och efter, och går att ångra ----------
  gHjalp() {
    this.matt(); if (!this.R.over.length || this.raknar) return; const b = this.b, fel0 = this.R.fel.length; this.fore = null; this.gr0 = { h: b.h.slice(), streck: b.streck.map((q) => q.slice()), delar: b.delar.map((d) => ({ ...d })), R: this.R };
    this.raknar = Bana.lugna(b, { kolla: (c, R) => Math.max(0, this.park.provaRals(b, R).length - fel0) }); $('.felrad').innerHTML = `<p class="raknar">${t('gh.raknar')}</p>`; $('.felrad').dataset.n = 'raknar';
  }
  gRakna() {
    const t0 = performance.now(); let q; do q = this.raknar.next(); while (!q.done && performance.now() - t0 < 13); if (!q.done) { if (q.value.R !== this.visad) { this.visad = q.value.R; const f = this.R; this.R = q.value.R; this.ritaRemsa(); this.R = f; } return; }
    this.raknar = null; const e = q.value; if (!e.gjort.length) { Lj.nej(); $('.felrad').dataset.n = ''; this.siffror(); return this.tips(t('gh.nej'), 1); }
    this.fore = this.gr0; Bana.taUpp(this.b, e.b); this.rakna(true); Lj.klar(); const O = this.fore.R, N = this.R, m = (k, a, c, bra) => `<div><span>${t(k)}</span><s>${a}</s><b class="${bra ? 'bra' : ''}">${c}</b></div>`, F0 = $('.felrad'); F0.dataset.n = 'fore';
    F0.innerHTML = `<div class="foref"><h4>${t(N.over.length ? 'gh.delvis' : 'gh.klar')}</h4><p>${e.gjort.map((k) => t('gh.' + k)).join(' · ')}</p><div class="fe">${m('gh.tryck', dec(O.gmax) + ' g', dec(N.gmax) + ' g', N.gmax <= N.tak.plus)}${m('gh.lyft', dec(O.gmin) + ' g', dec(N.gmin) + ' g', N.gmin >= N.tak.minus)}${m('v.fart', Math.round(O.kmh), Math.round(N.kmh) + ' ' + t('v.kmh'), 1)}</div></div>`;
    $('.verktyg').classList.add('valjer'); const r = $('.verktyg > .rad:last-child'); this.radHtml = r.innerHTML; r.innerHTML = kn('ghnej', t('gh.behall'), 'papper') + kn('ghja', t('gh.anvand'), 'stor'); this.ritaRemsa();
  }
  gVal(ja) { const o = this.fore; if (!o) return; this.fore = null; if (ja) { this.undo.push(JSON.stringify([o.h, o.delar.map(({ typ, f }) => ({ typ, f })), o.streck])); } else Bana.taUpp(this.b, o); $('.verktyg').classList.remove('valjer'); $('.verktyg > .rad:last-child').innerHTML = this.radHtml; $('.felrad').dataset.n = '-'; this.rakna(true); if (ja) this.tips(t('gh.angra')); }

  // ---------- när en docka flyger ut ----------
  kollaKast() {
    const R = this.b.R, v = this.v, K = this.s.krock; if (!this.kast && !this.film?.r) { const z = R.over[0]; if (R.tid[z.i] - this.pt < 1.1) this.film?.borja(() => (this.kast ? dec(this.kast.z.g) + ' g' : `${Math.round(Bana.lagePa(R, v.s).v * Bana.METER * 3.6)} ${t('v.kmh')}`)); }
    for (const z of R.over) for (let i = 0; i < R.bilar; i++) { const s = v.s - .55 - i * .95; if (z.kast[i] || s < z.i * R.ds || s > z.i * R.ds + 6) continue; z.kast[i] = 1; for (const d of K.d.filter((q) => q.bil === i && q.lage === 'sitter').slice(0, z.e > .5 ? 2 : 1)) { K.kast(d, z, s); Lj.boing(); if (!this.kast) this.borjaKast(z, d); } }
  }
  borjaKast(z, d) {
    this.kast = { z, d, t: 0 }; this.slo = .5; this.park.L.krock++; const S = this.s, kam = S.kam, R = this.b.R, l = Bana.lagePa(R, z.i * R.ds), p = kam.position.clone(), m = new T.Vector3(...l.p), v = new T.Vector3(), w = new T.Vector3(); S.krock.vidStuds = () => { Lj.duns(); this.skak = .16; }; this.skak = 0;
    // kameran kretsar runt dockan: var femte bild söks vinkeln där varken räls, stolpar eller träd skymmer
    const trad = [...S.kant.trad.map((q) => [q[0], q[1], q[2]]), ...this.park.L.saker.filter((q) => !['bank', 'rabatt', 'korg'].includes(q.typ)).map((q) => [q.x + .5, q.z + .5, 1])].filter((q) => Math.hypot(q[0] - d.p[0], q[1] - d.p[2]) < 24);
    const fri = (x, y, z) => { let q = 9; for (let i = 0; i < R.M; i += 2) { const h = Math.hypot(R.X[i] - x, R.Z[i] - z), u = R.Y[i] - y; q = Math.min(q, u > 0 ? h : Math.hypot(h, u)); } for (const [a, c, r] of trad) if (y < 3.4 * r) q = Math.min(q, Math.hypot(a - x, c - z) - r * .85); return q; };
    const O = { v: Math.atan2(p.x - d.p[0], p.z - d.p[2]), far: 5.4, hog: 1.6 }, M = { ...O }; let n = 0, forst = 1;
    const sok = () => { let b = -9; const v0 = M.v; for (let i = -4; i < 4; i++) for (const [far, hog, straff] of [[5.4, 1.4, 0], [6, 3.6, .25], [4.4, 5.6, .6]]) { const a = v0 + i * .785; let sum = 0; for (const tt of [0, .3, .6]) { const x = d.p[0] + d.v[0] * tt, z = d.p[2] + d.v[2] * tt, y = Math.max(.4, d.p[1] + d.v[1] * tt * .5), Y = Math.max(1.5, y * .7 + hog); let q = 1.6; for (const k of [1, .8, .6, .4]) q = Math.min(q, fri(x + Math.sin(a) * far * k, y + (Y - y) * k, z + Math.cos(a) * far * k)); sum += q; } const g = sum / 3 - straff - Math.abs(i) * (forst ? .06 : .16); if (g > b) { b = g; M.v = a; M.far = far; M.hog = hog; } } forst = 0; };
    S.akKam = (dt, tid) => { const a = d.p, e = 1 - Math.exp(-dt * 5), f = 1 - Math.exp(-dt * 9); if (n++ % 5 === 0 && d.lage !== 'landat') sok(); this.kast && (this.kast.kt = (this.kast.kt || 0) + dt); const inn = Math.min(1, (this.kast?.kt || 1) / .35); O.v += (M.v - O.v) * e; O.far += (M.far - O.far) * e; O.hog += (M.hog - O.hog) * e; v.set(a[0] + Math.sin(O.v) * O.far, Math.max(1.5, a[1] * .7 + O.hog), a[2] + Math.cos(O.v) * O.far); p.lerp(v, Math.min(1, f + inn * inn)); m.lerp(w.set(a[0], a[1] + .35, a[2]), Math.min(1, f + inn * .5)); this.skak = Math.max(0, this.skak - dt * .5); kam.position.copy(p); kam.position.y += Math.sin(tid * 70) * this.skak; kam.up.set(0, 1, 0); kam.lookAt(m); kam.fov += (48 - kam.fov) * e; kam.updateProjectionMatrix(); };
  }
  async kastSteg() {
    const k = this.kast; k.start ||= performance.now(); if (k.visad || ((k.d.lage !== 'landat' || k.d.t < 1.1) && performance.now() - k.start < 9000)) return; k.visad = 1; const b = this.b, film = this.film; if (!b.R.stopp) b.provad = true; this.sp.spara(); this.blob = null; this.visaSkada(); const bl = await film?.slut(); if (this.kast === k && bl) { this.blob = bl; const e = $('[data-g=dela]'); if (e) e.hidden = false; }
  }
  visaSkada() {
    const R = this.b.R, varst = (typ) => R.over.filter((z) => z.typ === typ).sort((a, b) => b.e - a.e)[0], P = varst('plus'), M = varst('minus'), S = varst('sid'), rad = (z, k) => `<div class="${z ? 'for' : 'ok'}"><b>${t('sk.' + k)}</b><span>${z ? `${dec(z.g)} g` : t('sk.hel')}</span>${z ? `<small>${t('sk.klarar', dec(z.max))}</small>` : ''}</div>`, n = SELE[this.park.L.sele + 1], till = n && n.niva <= this.park.L.niva;
    this.panel(t('sk.rub'), this.gText(R.over.slice().sort((a, b) => b.e - a.e)[0]), `<div class="skada">${skadebild({ rygg: P, nacke: S, armar: M })}<div class="skrad">${rad(P, 'rygg')}${rad(S, 'nacke')}${rad(M, 'armar')}</div></div><div class="rad tunn">${kn('igen', t('sk.igen'), 'papper liten')}<button class="kn papper liten" data-g="dela" hidden>${t('sk.dela')}</button>${till ? kn('forska', t('sk.forska'), 'papper liten') : ''}</div><div class="rad">${R.stopp ? kn('andra', t('t.andra'), 'papper') : kn('sjalv', t('sk.sjalv'), '')}${kn('provg', t('gh.knapp'), 'stor senap')}</div>`, 'skadep');
  }
  provIgen() { const b = this.b, R = b.R; this.film?.slut(); this.s.akKam = null; this.kast = null; const v = this.v; v.lage = 'prov'; for (const z of R.over) z.kast = {}; this.s.krock.sitt(b); this.film = new Film(this.s); this.pslut = false; this.pt = Math.max(0, R.tid[R.over[0].i] - 2.6); v.s = Bana.strackaVid(R, this.pt); const l = Bana.lagePa(R, v.s); this.s.mal.set(l.p[0], 0, l.p[2] + 1); this.s.malY = l.p[1]; this.s.avst = 22; this.panel(t('t.rub'), '', `<div class="provrad"><b>0</b><i></i>${this.b.R.over.length ? '' : kn('snabb', '▶▶', 'liten papper')}</div>`, 'lag'); this.snabb = 1; }

  // ---------- provåkningen ----------
  skakaFel() { Lj.nej(); const e = $('.felrad'); if (!e.textContent) this.tips(t('h.forst'), 1); e.classList.remove('skak'); void e.offsetWidth; e.classList.add('skak'); }
  // betala och ställ banan i parken
  stallBanan() {
    const b = this.b, hard = this.R.fel.find((f) => !['stopp', 'loopfart'].includes(f.typ)); if (hard) { this.skakaFel(); return false; }
    if (!this.park.dra(this.pris)) { Lj.nej(); this.sp.hud.besked(t('r.mynt', this.pris - this.park.L.mynt)); return false; } b.betalt = (b.betalt || 0) + this.pris; this.sp.rackna();
    if (b.gammal) { const o = b.gammal; for (const k of ['streck', 'st', 'h', 'delar', 'betalt']) o[k] = b[k]; Bana.sattP(o, b._P); this.b = o; o.provad = false; o.varOppen = 0; o.overlevt = 0; }
    this.park.bygg(this.b); this.rensa(); this.s.synka(); const n = this.s.nat.get(this.b.id); if (n) n.g.visible = true; return true;
  }
  // öppnar utan provåkning. Fastnar tåget eller är banan för vild säger spelet det i stället.
  oppnaDirekt() { if (this.raknar || this.fore) return; const R = this.R; if (R.fel.some((f) => f.typ !== 'kort') || R.over.length) return this.skakaFel(); if (!this.stallBanan()) return; this.b.provad = true; this.oppna(); }
  prov() {
    if (!this.stallBanan()) return; this.borja('prov'); Lj.pipa();
    this.v = this.b.vagnar[0]; this.v.lage = 'prov'; this.pt = 0; this.fortid = 0; this.pslut = false; this.rull = undefined; this.kast = null; this.film?.slut(); this.film = new Film(this.s); this.s.krock.sitt(this.b); this.s.krock.stj = []; for (const z of this.b.R.over) z.kast = {}; this.panel(t('t.rub'), '', `<div class="provrad"><b>0</b><i></i>${this.b.R.over.length ? '' : kn('snabb', '▶▶', 'liten papper')}</div>`, 'lag'); this.snabb = 1; this.s.skift = innerHeight * .08;
  }
  provSteg(dt, tid) {
    const b = this.b, R = b.R, v = this.v, s = this.s, K = s.krock; if (this.kast) { this.slo += ((this.kast.d.lage === 'flyger' ? .3 : 1) - this.slo) * Math.min(1, dt * 9); dt *= this.slo; this.kastSteg(dt); } K.steg(dt, tid); if (this.pslut) { if (!this.kast && this.rull !== undefined) { this.rull += dt; v.s = this.rs - Math.sin(Math.min(1.57, this.rull * 1.2)) * 1.1; } return; }
    const i0 = klam(Math.round(v.s / R.ds), 0, R.M - 1); this.pt += dt * (R.V[i0] < 2.7 ? 1.7 : 1) * this.snabb; v.s = Bana.strackaVid(R, this.pt); if (R.over.length) this.kollaKast(); const l = Bana.lagePa(R, v.s - 1.5), k = 1 - Math.exp(-dt * 3);
    if (!this.kast) { s.till = null; s.mal.x += (l.p[0] - s.mal.x) * k; s.mal.z += (l.p[2] + 1 - s.mal.z) * k; s.avst += (25 - s.avst) * k; s.malY = (s.malY || 0) + (l.p[1] - (s.malY || 0)) * k; s.lut += (.72 - s.lut) * k; } const e = $('.provrad'); if (e) { e.firstChild.textContent = `${Math.round(l.v * Bana.METER * 3.6)} ${t('v.kmh')}`; e.querySelector('i').style.setProperty('--v', v.s / R.L * 100 + '%'); } if (R.zon[l.i] === 1) Lj.kedja(); fart(Math.min(1, l.v / 9));
    if (this.kast) { if (this.pt >= R.tur || (R.stopp && v.s >= R.stopp.i * R.ds - .2)) { this.pslut = true; v.lage = 'inne'; v.t = 0; v.s = 0; fart(0); } return; }
    if (R.stopp && v.s >= R.stopp.i * R.ds - .2) { this.pslut = true; this.rull = 0; this.rs = v.s; fart(0); Lj.nej(); this.R = R; setTimeout(() => this.pa === 'prov' && this.panel(t('t.stopp'), this.felText({ ...R.stopp, typ: R.stopp.loop ? 'loopfart' : 'stopp' }), `<div class="rad">${kn('andra', t('t.andra'), 'papper')}${kn('provratta', t('f.ratta'), 'stor')}</div>`), 900); } else if (this.pt >= R.tur) this.provKlar();
  }
  provKlar() {
    const b = this.b, R = this.R = b.R, v = this.v; this.pslut = true; v.lage = 'inne'; v.t = 0; v.s = 0; b.provad = true; fart(0); Lj.klar(); const [x, z] = Bana.statPunkt(b.st, 0, .5); this.s.konfetti(x, 3.4, z, 90); const bast = R.skrack < 3.9 ? 'barn' : R.skrack < 6.6 ? 'familj' : 'ung';
    this.panel(t('t.klar'), t('t.passar', t('t.' + bast)), `<div class="matare"></div><div class="rad">${kn('andra', t('t.andra'), 'papper')}${kn('oppna', t('t.oppna'), 'stor gron')}</div>`); this.siffror(); this.s.akTill(x, z + 2, 30, .85);
  }
  andra(b) {
    b ||= this.b; this.film?.slut(); this.film = null; this.s.krock.bort(); this.s.akKam = null; this.kast = null; for (const v of b.vagnar || []) { v.lage = 'inne'; v.s = 0; v.t = 0; v.folk.forEach((g) => { g.lage = 'ga'; g.mal = null; g.tag = null; }); v.folk = []; } const n = this.s.nat.get(b.id); if (n) n.g.visible = false; this.park.slappKo(b); if (b.oppen) b.varOppen = 1; b.oppen = false; this.b = null; this.st = b.st; this.typ = b.typ; this.rensa();
    this.hojd({ st: b.st, streck: b.streck, typ: b.typ, h: b.h.slice(), delar: b.delar.map((d) => ({ typ: d.typ, f: d.f })), bilar: b.bilar, id: b.id, betalt: b.betalt, farg: b.farg, gammal: b });
  }
  oppna() { const b = this.b; if (!this.park.oppna(b)) return; this.sp.spara(); this.slut(); this.sp.oppnad(b); if (!b.ansluten) this.vagar('vag', b); }

  // ---------- vägar och kö ----------
  vagar(slag = 'vag', b) {
    this.borja('vag'); this.slag = slag; this.koppla = b || this.park.L.banor.find((q) => q.oppen && !q.ansluten);
    this.panel(t(this.koppla ? 'w.ingen' : 'n.vag'), t(this.koppla ? 'w.behov' : 'w.textvag'), `<div class="rad val">${['vag', 'ko', 'sudd'].map((k) => kn('slag', ikon('w-' + k) + `<span>${t('w.' + k)}</span>`, 'papper' + (k === slag ? ' vald' : ''), k)).join('')}${kn('vagklar', t('w.klar'))}</div>`, 'lag');
    if (this.koppla) { const [x, z] = Bana.statIn(this.koppla.st); this.s.skift = innerHeight * (this.sp.guide?.pa ? .17 : .1); this.s.akTill((x + MITT) / 2, (z + H - 2) / 2, Math.max(28, (Math.abs(H - 2 - z) + 8) * 2, (Math.abs(x - MITT) + 7) * (innerWidth < innerHeight ? 3.7 : 1.6)), 1.1, 0); } this.visaVag();
  }
  visaVag() { this.s.synka(); const l = []; for (const b of this.park.L.banor) if (!b.ansluten) l.push(...this.vagForslag(b).map(([x, z]) => [x, z, 0x5fd07e])); this.s.rutor(l); }
  vagForslag(b) {
    const [x, z] = Bana.statIn(b.st), p = this.park, fran = new Int32Array(B * H).fill(-1), q = [rutNr(x, z)]; if (!p.inne(x, z)) return []; fran[q[0]] = q[0];
    for (let i = 0; i < q.length; i++) { const k = q[i], X = k % B, Z = k / B | 0; if (p.vag.has(k) && p.hem[k] >= 0) { const ut = []; let u = k; while (fran[u] !== u) { u = fran[u]; ut.push([u % B, u / B | 0]); } return ut; } for (const [a, c] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const u = rutNr(X + a, Z + c); if (p.inne(X + a, Z + c) && fran[u] < 0 && p.fritt(X + a, Z + c, true)) { fran[u] = k; q.push(u); } } } return [];
  }
  valjSlag(v) { this.slag = v; document.querySelectorAll('.val [data-g=slag]').forEach((e) => e.classList.toggle('vald', e.dataset.v === v)); this.tips(t(v === 'ko' ? 'w.textko' : 'w.textvag')); }
  vagRuta(x, z) { if (this.park.inne(x, z) && this.park.rita(x, z, this.slag)) { Lj.rita(); this.vagNy = 1; } }
  sak(typ) { this.borja('sak'); this.typS = typ; this.panel(t('x.' + typ), t('x.satt'), `<div class="rad">${kn('vagklar', t('w.klar'))}</div>`, 'lag'); }
  sattSak(m) {
    const D = SAKER[this.typS], X = Math.floor(m[0] - (D.b - 1) / 2), Z = Math.floor(m[1] - (D.h - 1) / 2); if (!this.park.provaSak(this.typS, X, Z)) return Lj.nej(); if (!this.park.dra(D.pris)) { Lj.nej(); return this.sp.hud.besked(t('r.mynt', D.pris - this.park.L.mynt)); }
    this.park.sattSak(this.typS, X, Z); this.s.synka(); this.s.damm(X + D.b / 2, Z + D.h / 2); Lj.bygg(); this.sp.rackna();
  }

  // ---------- fingrarna ----------
  ner(x, y) {
    const m = this.s.marken(x, y); if (!m) return false; if (this.bygg.aktiv) return this.bygg.ner(m);
    if (this.pa === 'station') { if (Math.hypot(m[0] - this.st.x, m[1] - this.st.z) > 6 && !(this.fk && fardig(this.fk, this.st).streck.some(([x, z]) => Math.hypot(m[0] - x, m[1] - z) < 2.5))) return false; this.gr = [this.st.x - m[0], this.st.z - m[1]]; return true; }
    if (this.pa === 'plan') { const [ex, ez] = this.spets; if (Math.hypot(ex - m[0], ez - m[1]) > 7) return false; this.dra(x, y); return true; }
    if (this.pa === 'vag') { this.sist = [Math.floor(m[0]), Math.floor(m[1])]; this.vagRuta(...this.sist); return true; }
    return false;
  }
  tryck(x, y) { if (this.bygg.aktiv) { const m = this.s.marken(x, y); return m && this.bygg.tryck(m); } if (this.pa === 'sak') { const m = this.s.marken(x, y); if (m) this.sattSak(m); } }
  dra(x, y) {
    const m = this.s.marken(x, y); if (!m) return; if (this.bygg.aktiv) return this.bygg.dra(m);
    if (this.pa === 'station') { const n = this.snapp(m[0] + this.gr[0], m[1] + this.gr[1], this.st.r); if (n.x !== this.st.x || n.z !== this.st.z) { this.st = n; this.visaStation(); } }
    if (this.pa === 'plan') { const Y = this.park.yta, p = [klam(m[0], Y.x0 + 1.4, Y.x1 - 1.4), klam(m[1], Y.z0 + 1.4, H - 3.2)], [ex, ez] = this.spets; if (Math.hypot(p[0] - ex, p[1] - ez) < .55) return; this.streck.push(p); if (this.streck.length % 3 === 0) Lj.rita(); this.planNy = 1; }
    if (this.pa === 'vag') { const X = Math.floor(m[0]), Z = Math.floor(m[1]); let [a, b] = this.sist, n = 0; while ((a !== X || b !== Z) && n++ < 90) { if (Math.abs(X - a) >= Math.abs(Z - b)) a += Math.sign(X - a); else b += Math.sign(Z - b); this.vagRuta(a, b); } this.sist = [a, b]; }
  }
  slapp() {
    if (this.bygg.aktiv) return this.bygg.slapp();
    if (this.pa === 'plan') { const [mx, mz] = Bana.statPunkt(this.st, -4.6, 0), [ex, ez] = this.spets; if (this.streck.length > 12 && Math.hypot(ex - mx, ez - mz) < 3.4) return this.stang(false); this.visaPlan(); this.planRad(); this.tips(t(this.streck.length ? 'p.kvar' : 'p.text')); }
    if (this.pa === 'station') Lj.klick();
    if (this.pa === 'vag') { this.visaVag(); this.sp.spara(); const b = this.koppla; if (b?.ansluten) { this.koppla = null; $('.verktyg h3').textContent = t('n.vag'); Lj.klar(); this.tips(t('w.kopplad')); const [x, z] = Bana.statIn(b.st); this.s.konfetti(x, 1.5, z, 50); } }
  }
  steg(dt, tid) {
    if (this.pa === 'plan') { if (this.planNy) { this.planNy = 0; this.visaPlan(); } if (this.ring) this.ring.scale.setScalar(1 + Math.sin(tid * 4) * .09); }
    if (this.pa === 'vag' && this.vagNy) { this.vagNy = 0; this.visaVag(); }
    if (this.pa === 'hojd') { if (this.smutsig === 2) this.rakna(false); else if (this.smutsig) { this.smutsig = 0; this.ritaRemsa(); } const on = this.pek != null, R = this.R; this.pil.visible = on; if (on) { const s = klam(this.pek, 0, 1) * R.Ls; let i = 0; while (i < R.iLs && R.S[i] < s) i++; this.pil.position.set(R.X[i], R.Y[i], R.Z[i]); } this.felp.scale.setScalar(1 + Math.sin(tid * 7) * .2); }
    if (this.pa === 'prov') this.provSteg(dt, tid); if (this.raknar) this.gRakna(); if (this.ral?.over) for (const o of this.ral.over) o.material.opacity = .5 + Math.sin(tid * 6) * .22;
  }
  gor(g, v) {
    Lj.klick(); if (g.startsWith('y-')) return this.bygg.gor(g.slice(2), v);
    if (g === 'avbryt') { if (this.pa === 'prov' && this.v) { this.v.lage = 'inne'; this.v.s = 0; fart(0); } return this.slut(); }
    if (g === 'snabb') { this.snabb = this.snabb > 1 ? 1 : 3; $('[data-g=snabb]')?.classList.toggle('vald', this.snabb > 1); }
    if (g === 'vrid') { this.st = this.snapp(this.st.x, this.st.z, (this.st.r + 1) & 3); this.visaStation(); }
    if (g === 'har') { if (this.stFel) return Lj.nej(); if (this.fk) return this.stallFardig(); Lj.bygg(); this.s.rutor([]); this.ritaPlan(); }
    if (g === 'planom') { this.streck = []; this.visaPlan(); this.planRad(); this.tips(t('p.text')); } if (g === 'planklar') this.stang(true);
    if (this.raknar && ['prov', 'direkt', 'ratta', 'del', 'angra', 'ghjalp'].includes(g)) return; if (g === 'ghjalp') this.gHjalp(); if (g === 'ghja') this.gVal(true); if (g === 'ghnej') this.gVal(false); if (g === 'provg') { this.andra(); setTimeout(() => this.pa === 'hojd' && this.gHjalp(), 700); } if (g === 'sjalv') { const b = this.b; this.slut(); this.sp.akSjalv(b); } if (g === 'igen') this.provIgen(); if (g === 'dela' && this.blob) delaFilm(this.blob); if (g === 'forska') { this.slut(); this.sp.kontor('forska'); }
    if (g === 'del') this.valjDel(v); if (g === 'angra' && this.undo.length) { const [h, d, st] = JSON.parse(this.undo.pop()); this.b.h = h; this.b.delar = d; if (JSON.stringify(st) !== JSON.stringify(this.b.streck)) { this.b.streck = st; Bana.satPlan(this.b); } this.rakna(true); } if (g === 'ratta') this.ratta(); if (g === 'prov') this.prov(); if (g === 'direkt') this.oppnaDirekt();
    if (g === 'andra') this.andra(); if (g === 'provratta') { this.andra(); this.ratta(); setTimeout(() => this.pa === 'hojd' && this.prov(), 900); } if (g === 'oppna') this.oppna(); if (g === 'slag') this.valjSlag(v); if (g === 'vagklar') this.slut();
  }
}
