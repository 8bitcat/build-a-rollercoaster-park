// Byggverktygen för allt som inte är räls: saker och åkturer på plats, rum i egen form, möbler och dörrar.
import { T } from './former.js';
import { gorAktur, EGNA } from './former2.js';
import { gorSak } from './former.js';
import { B, H, MITT, SAKER, RUM, MOBLER, mal, sakRutor, rutNr } from './park.js';
import { upplast } from './ekonomi.js';
import { t, tal } from './ord.js';
import { L as Lj } from './ljud.js';
import { ikon } from './ikoner.js';
const $ = (s) => document.querySelector(s), klam = (v, a, b) => Math.max(a, Math.min(b, v)), GR = 0x5fd07e, RO = 0xe2432f, pris = (n) => `<b class="pris">${ikon('mynt')}${tal(n)}</b>`;
const kn = (g, h, kl = '', v = '') => `<button class="kn ${kl}" data-g="y-${g}" data-v="${v}">${h}</button>`;
export class Bygg {
  constructor(rita) { this.r = rita; this.lagen = ['satt', 'rum', 'mobel']; }
  get park() { return this.r.park; } get s() { return this.r.s; } get sp() { return this.r.sp; }
  get aktiv() { return this.lagen.includes(this.r.pa); }
  rad(p) { if (this.park.dra(p)) { if (p) this.sp.rackna(); return true; } this.sp.saknas(p); return false; }

  // ---------- en sak: dra den på plats, vrid och ställ ut ----------
  satt(typ, gammal) {
    const D = SAKER[typ]; this.r.borja('satt'); this.typ = typ; this.gammal = gammal || null; this.vr = gammal?.r || 0; if (gammal) { const n = this.s.nat.get(gammal.id); if (n) n.g.visible = false; }
    const m0 = gammal ? [gammal.x, gammal.z] : [Math.round(this.s.mal.x), Math.round(this.s.mal.z - 2)]; let bast = null, bd = 1e9; const Y = this.park.yta; for (let x = Y.x0; x < Y.x1; x++) for (let z = Y.z0; z < H - 1; z++) { let d = Math.hypot(x - m0[0], z - m0[1]); if (d >= bd) continue; if (!this.park.provaSak(typ, x, z, this.vr, gammal)) continue; if (!gammal && this.park.vidVag(sakRutor({ typ, x, z, r: this.vr })) < 0) d += 14; if (d < bd) { bd = d; bast = [x, z]; } }
    [this.x, this.z] = bast || m0; const g = this.sken = new T.Group(), m = D.grupp === 'aktur' ? gorAktur(typ) : gorSak(typ, EGNA); if (D.grupp !== 'aktur') m.position.set(-D.b / 2, 0, -D.h / 2); g.add(m); this.s.spoke.add(g);
    this.r.panel(t('x.' + typ), t('y.dra'), `<div class="rad">${kn('vrid', ikon('vrid') + `<span>${t('s.vrid')}</span>`, 'senap')}${kn('stall', gammal ? t('y.hit') : `${t('y.stall')} ${pris(D.pris)}`, 'stor')}</div>`, 'lag'); this.s.akTill(this.x + D.b / 2, this.z + D.h / 2 + 2, Math.min(this.s.avst, 34)); this.visa();
  }
  visa() { const q = { typ: this.typ, x: this.x, z: this.z, r: this.vr }, M = mal(q), ok = this.ok = this.park.provaSak(this.typ, this.x, this.z, this.vr, this.gammal), vag = this.park.vidVag(sakRutor(q)) >= 0, D = SAKER[this.typ]; this.sken.position.set(this.x + M.b / 2, .02, this.z + M.h / 2); this.sken.rotation.y = -this.vr * Math.PI / 2; this.s.rutor(sakRutor(q).map(([x, z]) => [x, z, ok ? GR : RO])); this.r.tips(ok ? (D.behov && !vag ? t('y.vag') : t('y.dra')) : t('s.upptaget'), !ok); }

  // ---------- rummet: dra ut rutor, dra igen för att bygga ut ----------
  rum(typ, r) { this.r.borja('rum'); this.typ = typ; this.rm = r || null; this.nya = new Set(); this.sudda = 0; this.drag = null; const p = r ? r.rutor[0] : null; this.s.akTill(r ? p % B + 2 : klam(this.s.mal.x, 6, B - 6), r ? (p / B | 0) + 3 : this.s.mal.z, 30, 1.12, 0); this.rumPanel(); }
  rumPanel() { const n = this.nya.size, p = this.park.rumPris(this.typ, n); this.r.panel(t('m.' + this.typ), t(this.rm ? 'y.rumut' : 'y.rum'), `<div class="rad">${this.rm ? kn('suddrum', ikon('w-sudd') + `<span>${t('w.sudd')}</span>`, 'papper' + (this.sudda ? ' vald' : '')) : ''}${n && !this.rm ? kn('rumom', t('p.om'), 'papper') : ''}${n ? kn('rumbygg', `${t('y.bygg', n)} ${pris(p)}`, 'stor') : this.rm ? kn('mobl', t('y.mobler'), 'stor') : ''}</div>`, 'lag'); this.rumRutor(); }
  rumRutor(fel) { const l = []; for (const k of this.rm?.rutor || []) l.push([k % B, k / B | 0, 0xf5b72e]); for (const k of this.nya) l.push([k % B, k / B | 0, GR]); for (const k of this.drag || []) l.push([k % B, k / B | 0, fel || this.sudda ? RO : 0xbdf0c8]); this.s.rutor(l); }
  dragRutor(a, b) { const l = []; for (let x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) for (let z = Math.min(a[1], b[1]); z <= Math.max(a[1], b[1]); z++) if (x >= 0 && x < B) l.push(rutNr(x, z)); return l; }
  provaDrag() { const nya = this.drag.filter((k) => !this.nya.has(k) && !this.rm?.rutor.includes(k)); if (!nya.length) return 'inget'; return this.park.provaRum([...this.nya, ...nya], this.rm); }

  // ---------- möblerna ----------
  mobel(r) { this.r.borja('mobel'); this.rm = r; this.val = null; this.s.nats.visible = true; let x = 0, z = 0; for (const k of r.rutor) { x += k % B + .5; z += (k / B | 0) + .5; } const n = r.rutor.length; this.mitt = [x / n, z / n]; this.s.skift = innerHeight * .1; this.s.akTill(x / n, z / n + 1, klam(11 + Math.sqrt(n) * 2.2, 14, 34), .98, 0); this.mobelPanel(); }
  mobelPanel() {
    const r = this.rm, D = RUM[r.typ], bil = this.sp.bilder, auto = this.auto = this.park.moblera(r), sum = auto.reduce((s, m) => s + m.pris, 0), knp = (v, i, n, p) => `<button data-g="y-val" data-v="${v}" class="${this.val === v ? 'vald' : ''}">${i}<b>${n}</b>${p ? `<span>${ikon('mynt')}${tal(p)}</span>` : '<span></span>'}</button>`;
    this.r.panel(t('m.' + r.typ), r.fel ? t('rf.' + r.fel, t('i.' + (r.fel === 'disk' ? D.disk : D.plats))) : t('y.klart', r.platser), `<div class="saker fem">${D.mobler.map((m) => knp(m, `<img src="${bil['i-' + m]}" alt="">`, t('i.' + m), MOBLER[m].pris)).join('')}${knp('dorr', ikon('y-dorr'), t('i.dorr'))}${knp('bort', ikon('w-sudd'), t('g.riv'))}</div><div class="rad">${auto.length ? kn('auto', `${t('y.auto')} ${pris(sum)}`, 'senap') : ''}${kn('klar', t('w.klar'), auto.length ? '' : 'stor')}</div>`, 'lag'); $('#tips').classList.toggle('fel', !!r.fel);
    const l = []; if (this.val === 'dorr') for (const e of this.park.kanter(r)) l.push([e.k % B, e.k / B | 0, 0xf5b72e]); this.s.rutor(l);
  }
  klickMobel(m) {
    const r = this.rm, k = rutNr(Math.floor(m[0]), Math.floor(m[1])), v = this.val, p = this.park; if (!v) { Lj.nej(); return this.r.tips(t('y.valj')); }
    if (v === 'dorr') { const e = p.kanter(r).map((q) => ({ ...q, d: Math.hypot((q.k % B) + .5 + q.dx * .5 - m[0], (q.k / B | 0) + .5 + q.dz * .5 - m[1]) })).sort((a, b) => a.d - b.d)[0]; if (e.d > 1.6 || r.mobler.some((q) => q.k === e.k)) return Lj.nej(); p.slappRum(r); r.dorr = { k: e.k, dx: e.dx, dz: e.dz, egen: 1 }; p.kartlagg(); Lj.bygg(); }
    else if (v === 'bort') { const q = r.mobler.find((a) => a.k === k); if (!q) return Lj.nej(); p.taMobel(r, q); this.sp.rackna(); Lj.bygg(); }
    else { const fel = p.provaMobel(r, v, k); if (fel) { Lj.nej(); return this.r.tips(t('yf.' + fel), 1); } if (!this.rad(MOBLER[v].pris)) return; p.sattMobel(r, v, k); Lj.bygg(); this.s.damm((k % B) + .5, (k / B | 0) + .5, .7, 10); }
    this.s.synka(); this.mobelPanel(); this.sp.spara();
  }

  // ---------- fingrarna ----------
  ner(m) { const c = [Math.floor(m[0]), Math.floor(m[1])]; if (this.r.pa === 'satt') { const M = mal({ typ: this.typ, r: this.vr }); if (m[0] < this.x - 1.2 || m[1] < this.z - 1.2 || m[0] > this.x + M.b + 1.2 || m[1] > this.z + M.h + 1.2) return false; this.gr = [this.x - m[0], this.z - m[1]]; return true; } if (this.r.pa === 'rum') { if (!this.park.inne(...c)) return false; this.st = c; this.drag = [rutNr(...c)]; this.rumRutor(); return true; } return false; }
  dra(m) { if (this.r.pa === 'satt') { const x = Math.round(m[0] + this.gr[0]), z = Math.round(m[1] + this.gr[1]); if (x !== this.x || z !== this.z) { this.x = x; this.z = z; this.visa(); } } if (this.r.pa === 'rum' && this.drag) { const Y = this.park.yta, c = [klam(Math.floor(m[0]), Y.x0, Y.x1 - 1), klam(Math.floor(m[1]), Y.z0, H - 1)], n = c.join(); if (n === this.dn) return; this.dn = n; this.drag = this.dragRutor(this.st, c); const f = this.sudda ? '' : this.provaDrag(); this.rumRutor(f && f !== 'inget' && f !== 'delat'); } }
  slapp() {
    if (this.r.pa === 'satt') return Lj.klick(); if (this.r.pa !== 'rum' || !this.drag) return; this.dn = '';
    if (this.sudda) { const ut = this.park.krympRum(this.rm, this.drag); this.drag = null; if (ut) { Lj.bygg(); this.sp.rackna(); this.s.synka(); this.sp.spara(); } else Lj.nej(); return this.rumPanel(); }
    const f = this.provaDrag(), d = this.drag; this.drag = null; if (f && f !== 'inget') { Lj.nej(); this.rumPanel(); return this.r.tips(t('yf.' + f), 1); } for (const k of d) if (!this.rm?.rutor.includes(k)) this.nya.add(k); Lj.rita(); this.rumPanel();
  }
  tryck(m) { if (this.r.pa === 'mobel') this.klickMobel(m); }
  avbrot() { this.drag = null; if (this.r.pa === 'rum') this.rumRutor(); }
  gor(g, v) {
    if (g === 'vrid') { this.vr = (this.vr + 1) & 3; this.visa(); }
    if (g === 'stall') { if (!this.ok) return Lj.nej(); const G = this.gammal; if (G) this.park.flytta(G, this.x, this.z, this.vr); else { if (!this.rad(SAKER[this.typ].pris)) return; this.park.sattSak(this.typ, this.x, this.z, this.vr); } const M = mal({ typ: this.typ, r: this.vr }), s = this.park.upp.get(rutNr(this.x, this.z)); this.gammal = null; this.r.slut(); this.s.synka(); Lj.bygg(); this.s.damm(this.x + M.b / 2, this.z + M.h / 2, Math.max(M.b, M.h) * .8); this.sp.spara(); if (s.svans < 0 && SAKER[s.typ].behov) this.r.vagar('vag'); }
    if (g === 'rumom') { this.nya.clear(); this.rumPanel(); } if (g === 'suddrum') { this.sudda ^= 1; this.rumPanel(); if (this.sudda) this.r.tips(t('y.sudda')); }
    if (g === 'rumbygg') { if (!this.rad(this.park.rumPris(this.typ, this.nya.size))) return; const r = this.park.byggRum(this.typ, [...this.nya], this.rm); this.r.slut(); this.s.synka(); Lj.bygg(); this.mobel(r); this.s.damm(...this.mitt, 2, 30); this.sp.spara(); }
    if (g === 'mobl') { const r = this.rm; this.r.slut(); this.mobel(r); } if (g === 'val') { this.val = this.val === v ? null : v; this.mobelPanel(); if (this.val) this.r.tips(t(v === 'dorr' ? 'y.dorr' : v === 'bort' ? 'y.bort' : 'y.satt')); }
    if (g === 'auto') { if (!this.rad(this.auto.reduce((s, m) => s + m.pris, 0))) return; for (const m of this.auto) this.park.sattMobel(this.rm, m.typ, m.k); Lj.klar(); this.s.synka(); this.mobelPanel(); this.s.damm(...this.mitt, 2, 26); this.sp.spara(); }
    if (g === 'klar') { const r = this.rm; this.r.slut(); if (r.fel === 'vag') this.r.vagar('vag'); else if (r.klart) this.sp.hud.besked(t('y.oppet', t('m.' + r.typ))); }
  }
  stada() { if (this.gammal) { const n = this.s.nat.get(this.gammal.id); if (n) n.g.visible = true; this.gammal = null; } this.sken = null; this.drag = null; }
}
void MITT; void upplast;
