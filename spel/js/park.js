// Parken: rutor, vägar, repköer, gäster, tåg och pengar. Vet inget om grafik.
import * as Bana from './bana.js';
import { SAKER, RUM, MOBLER, MARK, TAG, PERSONAL, SELE, START, NIVAER, troskel, upplast, personalPris, aktiva, nivaF, dragF, uppgPris, UPPG } from './ekonomi.js';
import { fyll, nastaKandis } from './meta.js';
export { SAKER, RUM, MOBLER, MARK, SELE };
export const B = 52, H = 60, GX = 25, GRIND = [GX, GX + 1], MITT = GX + 1;
const nr = (x, z) => z * B + x, GRANN = [[1, 0], [-1, 0], [0, 1], [0, -1]], slump = (a, b) => a + Math.random() * (b - a), klam = (v, a, b) => Math.max(a, Math.min(b, v));
export const mal = (s) => { const D = SAKER[s.typ]; return s.r & 1 ? { b: D.h, h: D.b } : { b: D.b, h: D.h }; };   // sakens mått när den är vriden
export const sakRutor = (s) => { const m = mal(s), l = []; for (let i = 0; i < m.b; i++) for (let j = 0; j < m.h; j++) l.push([s.x + i, s.z + j]); return l; };
const start = () => { const l = [], s = (typ, x, z) => l.push({ id: l.length + 1, typ, x: x + 8, z: z + 16, r: 0 }); for (const [x, z] of [[1, 41], [3, 42], [1, 38], [34, 41], [32, 42], [34, 38], [1, 1], [3, 0], [0, 4], [34, 1], [32, 0], [35, 5], [8, 42], [27, 42], [0, 22], [35, 24]]) s('trad', x, z); for (const [x, z] of [[15, 42], [20, 42], [14, 42], [21, 42]]) s('rabatt', x, z); s('lykta', 16, 40); s('lykta', 19, 40); s('bank', 16, 41); s('bank', 19, 41); return l; };
export const nyttLage = () => ({ v: 2, mynt: START, vag: [59, 58, 57].flatMap((z) => GRIND.map((x) => nr(x, z))), ko: [], banor: [], saker: start(), rum: [], nid: 60, tjanat: 0, akt: 0, smaakt: 0, egna: 0, stadat: 0, lagat: 0, niva: 1, xp: 0, mark: {}, personal: { stadare: 0, mekaniker: 0 }, uppdrag: [], gjorda: [], takt: 0, betyg: 3, sele: 0, krock: 0, overlevt: 0, flog: 0, borta: 0, guide: 0 });

// ---------- den andra parken: Stranden. Mynt, nivå och album är gemensamma, resten hör till platsen. ----------
const PLATSFALT = ['vag', 'ko', 'banor', 'saker', 'rum', 'mark', 'personal', 'takt', 'betyg', 'borta'];
const strandstart = (nid) => { const l = [], s = (typ, x, z) => l.push({ id: nid++, typ, x, z, r: 0 }); for (const [x, z] of [[9, 57], [12, 58], [10, 53], [42, 57], [40, 58], [43, 53], [9, 24], [12, 18], [42, 22], [39, 17], [8, 38], [43, 40]]) s('trad', x, z); for (const x of [22, 29]) s('rabatt', x, 58); s('lykta', 24, 56); s('lykta', 27, 56); s('bank', 24, 57); s('bank', 27, 57); return l; };
// byter plats i sparfilen: den park man lämnar läggs undan med klockan igång, så att den tjänar medan man är borta
export function bytPlats(L, nu = Date.now()) {
  const undan = { plats: L.plats || 'hem' }, n = L.andra; for (const k of PLATSFALT) undan[k] = L[k]; undan.borta = nu; const T = nyttLage();
  if (n) for (const k of PLATSFALT) L[k] = n[k] ?? T[k]; else { for (const k of PLATSFALT) L[k] = T[k]; L.saker = strandstart(L.nid); L.nid += L.saker.length; L.borta = nu; }
  L.plats = undan.plats === 'hem' ? 'strand' : 'hem'; L.andra = undan; return L;
}

export class Park {
  constructor(L, sag = () => {}) { this.L = fyll(L); this.sag = sag; this.kandisT = 70; this.vag = new Set(L.vag); this.ko = new Set(L.ko); this.gaster = []; this.arb = []; this.skrap = []; this.gid = 1; this.tid = 0; this.nasta = 1; this.takt = L.takt || 0; this.falt = new Map(); if (L.sele == null) { L.sele = 0; L.uppdrag = []; L.gjorda = []; while (L.sele < SELE.length - 1 && L.banor.some((b) => b.oppen && (b.tak = this.tak) && Bana.rakna(b).over.length)) L.sele++; } for (const b of L.banor) this.starta(b); for (const s of L.saker) this.startaSak(s); this.kartlagg(); this.bemanna(); aktiva(this); }
  get betyg() { return this.L.betyg; }
  // det säkerhetsbygeln klarar just nu
  get tak() { const { plus, minus, sid } = SELE[this.L.sele]; return { plus, minus, sid }; }
  get hmax() { return SELE[this.L.sele].hojd; }
  rakna(b) { b.tak = this.tak; b.tal = this.L.sele; return Bana.rakna(b); }
  forska() { const n = SELE[this.L.sele + 1]; if (!n || this.L.niva < n.niva || !this.dra(n.pris)) return false; this.L.sele++; for (const b of this.L.banor) b.R = this.rakna(b); return true; }
  // parkens mark: en rektangel som växer när spelaren köper mer
  get yta() { const m = this.L.mark; return { x0: m.vast ? 0 : 8, x1: m.ost ? B : 44, z0: m.norr ? 0 : 16, z1: H }; }
  kopMark(k) { if (this.L.mark[k] || !this.dra(MARK[k].pris)) return false; this.L.mark[k] = 1; this.kartlagg(); return true; }
  spar() { const L = this.L; L.takt = Math.round(this.takt); return { ...L, banor: L.banor.map(({ id, st, streck, typ, h, delar, bilar, tag, namn, biljett, oppen, provad, akt, tjanat, farg, vagnfarg, betalt, slit, trasig, overlevt, fardig, tema, ng, satsat }) => ({ id, st, streck, typ, h, delar, bilar, tag, namn, biljett, oppen, provad, akt, tjanat, farg, vagnfarg, betalt, slit, trasig, overlevt, fardig, tema, ng, satsat })), saker: L.saker.map(({ id, typ, x, z, r, slit, trasig, salt, ng, satsat }) => ({ id, typ, x, z, r, slit, trasig, salt, ng, satsat })), rum: L.rum.map(({ id, typ, rutor, dorr, mobler, salt, ng, satsat }) => ({ id, typ, rutor, dorr, ng, satsat, mobler: mobler.map(({ typ, k }) => ({ typ, k })), salt })) }; }
  // det en vän behöver för att åka banan
  delbar({ st, streck, typ, h, delar, bilar, farg, vagnfarg, tema }) { const r = (l) => JSON.parse(JSON.stringify(l, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v))); return r({ st, streck, typ, h, delar: delar.map(({ typ, f }) => ({ typ, f })), bilar, farg, vagnfarg, tema }); }
  // låter parken fyllas när spelet öppnas, utan att det ger pengar eller poäng
  varmUpp(sek = 45) { const L = this.L, S = ['mynt', 'tjanat', 'akt', 'smaakt', 'niva', 'xp', 'stadat', 'lagat', 'betyg'].map((k) => [k, L[k]]), T = this.takt, sag = this.sag, sl = [...L.banor, ...L.saker].map((o) => [o, o.slit, o.trasig]); this.sag = () => {}; for (let i = 0; i < sek * 5; i++) this.steg(.2); this.sag = sag; for (const [k, v] of S) L[k] = v; for (const [o, a, c] of sl) { o.slit = a; o.trasig = c; } this.takt = T; }
  poang(n) { const L = this.L; L.xp += n; while (L.niva < 99 && L.xp >= troskel(L.niva)) { L.xp -= troskel(L.niva); L.niva++; this.sag('niva', L.niva); } }
  // ---------- rutorna ----------
  kartlagg() {
    this.upp = new Map(); for (const b of this.L.banor) for (const [x, z] of Bana.statRutor(b.st)) this.upp.set(nr(x, z), b);
    for (const s of this.L.saker) for (const [x, z] of sakRutor(s)) this.upp.set(nr(x, z), s);
    for (const r of this.L.rum) for (const k of r.rutor) this.upp.set(k, r);
    this.lagt = new Map(); for (const b of this.L.banor) for (let i = 0; i < b.R.M; i++) if (b.R.Y[i] < 1.7) this.lagt.set(nr(Math.floor(b.R.X[i]), Math.floor(b.R.Z[i])), b);
    this.L.vag = [...this.vag]; this.L.ko = [...this.ko]; this.falt.clear(); this.hem = this.flode(GRIND.map((x) => nr(x, H - 1))); for (const b of this.L.banor) this.koa(b); for (const r of this.L.rum) this.kollaRum(r);
    for (const s of this.L.saker) s.svans = SAKER[s.typ].tar || SAKER[s.typ].behov ? this.vidVag(sakRutor(s)) : -1;
    this.fint = new Float32Array(B * H); for (const s of this.L.saker) { const f = SAKER[s.typ].fint; if (f) for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (s.x + a >= 0 && s.x + a < B && s.z + c >= 0 && s.z + c < H) this.fint[nr(s.x + a, s.z + c)] += f; }
    this.korgar = this.L.saker.filter((s) => s.typ === 'korg');
  }
  // vägrutan bredvid en sak: helst framför den, annars den närmast entrén
  vidVag(rutor) { let bast = -1, bd = 1e9; for (const [x, z] of rutor) for (const [a, c] of GRANN) { const u = nr(x + a, z + c); if (x + a < 0 || x + a >= B || !this.vag.has(u) || this.hem[u] < 0) continue; const d = this.hem[u] - c * 3; if (d < bd) { bd = d; bast = u; } } return bast; }
  inne(x, z) { const y = this.yta; return x >= y.x0 && z >= y.z0 && x < y.x1 && z < y.z1; }
  fritt(x, z, vagOk) { const k = nr(x, z); return this.inne(x, z) && !this.upp.has(k) && !this.lagt.has(k) && (vagOk || (!this.vag.has(k) && !this.ko.has(k))); }
  pynt(o) { return o && !o.st && !o.rutor && SAKER[o.typ].grupp === 'pynt'; }
  rita(x, z, slag) { const k = nr(x, z), grind = z >= H - 3 && GRIND.includes(x); if (slag === 'sudd') { if (grind) return false; const h = this.vag.delete(k) | this.ko.delete(k); if (h) this.kartlagg(); return !!h; } const o = this.upp.get(k); if (this.pynt(o) && !this.lagt.has(k)) { this.L.mynt += SAKER[o.typ].pris; this.riv(o); } if (!this.fritt(x, z, true) || this[slag].has(k)) return false; if (slag === 'ko' && grind) return false; (slag === 'vag' ? this.ko : this.vag).delete(k); this[slag].add(k); this.kartlagg(); return true; }
  // ---------- rummen ----------
  // spelaren drar ut rutor: ett nytt rum, eller en utbyggnad av rummet draget börjar i. Allt måste sitta ihop.
  provaRum(rutor, r) { if (!rutor.length) return 'litet'; for (const k of rutor) if (!this.fritt(k % B, k / B | 0) && !(r && this.upp.get(k) === r)) return 'upptaget'; const alla = new Set([...(r?.rutor || []), ...rutor]), q = [[...alla][0]], sett = new Set(q); for (let i = 0; i < q.length; i++) for (const [a, c] of GRANN) { const u = nr(q[i] % B + a, (q[i] / B | 0) + c); if (alla.has(u) && !sett.has(u)) { sett.add(u); q.push(u); } } return sett.size !== alla.size ? 'delat' : alla.size > 90 ? 'stort' : ''; }
  rumPris(typ, n) { return RUM[typ].ruta * n; }
  byggRum(typ, rutor, r) { if (r) this.slappRum(r); else { r = { id: this.L.nid++, typ, rutor: [], dorr: null, mobler: [], salt: 0 }; this.L.rum.push(r); } r.rutor = [...new Set([...r.rutor, ...rutor])]; this.kartlagg(); return r; }
  krympRum(r, rutor) { const kvar = r.rutor.filter((k) => !rutor.includes(k)); if (!kvar.length || kvar.length === r.rutor.length) return 0; const gamla = r.rutor; r.rutor = kvar; if (this.provaRum(kvar, r)) { r.rutor = gamla; return 0; } this.slappRum(r); let ater = Math.round((gamla.length - kvar.length) * RUM[r.typ].ruta * .8); for (const m of r.mobler) if (!kvar.includes(m.k)) ater += MOBLER[m.typ].pris; r.mobler = r.mobler.filter((m) => kvar.includes(m.k)); this.L.mynt += ater; this.kartlagg(); return ater; }
  kanter(r) { const s = new Set(r.rutor), l = []; for (const k of r.rutor) for (const [dx, dz] of GRANN) { const x = k % B + dx, z = (k / B | 0) + dz; if (!s.has(nr(x, z))) l.push({ k, dx, dz, ut: x >= 0 && x < B && z >= 0 && z < H ? nr(x, z) : -1 }); } return l; }
  kollaRum(r) {
    const D = RUM[r.typ], K = this.kanter(r), mob = new Set(r.mobler.map((m) => m.k)), vagen = (e) => this.vag.has(e.ut) && this.hem[e.ut] >= 0, lika = (a, b) => a && b && a.k === b.k && a.dx === b.dx && a.dz === b.dz;
    let d = K.find((e) => lika(e, r.dorr)); if (!d || (!r.dorr.egen && !vagen(d)) || mob.has(d.k)) { const egen = d && r.dorr.egen && !mob.has(d.k); d = egen ? d : K.filter((e) => vagen(e) && !mob.has(e.k)).sort((a, b) => this.hem[a.ut] - this.hem[b.ut])[0] || (d && !mob.has(d.k) ? d : K.filter((e) => !mob.has(e.k)).sort((a, b) => b.dz - a.dz || (b.k / B | 0) - (a.k / B | 0))[0]); }
    if (d) r.dorr = { k: d.k, dx: d.dx, dz: d.dz, ut: d.ut, egen: r.dorr?.egen && lika(d, r.dorr) ? 1 : 0 };
    r.fria = new Set(r.rutor.filter((k) => !mob.has(k))); r.svans = d && vagen(d) ? d.ut : -1; const F = r.falt = this.inre(r, [r.dorr?.k]); r.sitt = []; r.disk = null;
    for (const m of r.mobler) { const nara = GRANN.map(([a, c]) => nr(m.k % B + a, (m.k / B | 0) + c)).filter((u) => F.has(u)).sort((a, b) => F.get(a) - F.get(b)); m.nas = nara.length > 0; m.vid = nara; m.n = 0; if (!m.nas) continue; if (m.typ === D.disk) r.disk = m; if (m.typ === D.plats) r.sitt.push(m); }
    r.platser = r.sitt.length * 2; r.fel = r.svans < 0 ? 'vag' : D.disk && !r.disk ? 'disk' : !r.sitt.length ? 'plats' : ''; r.klart = !r.fel; r.trivsel = Math.min(1, r.mobler.reduce((s, m) => s + (MOBLER[m.typ].fint || 0), 0) / Math.max(4, r.rutor.length * .35));
  }
  inre(r, start) { const F = new Map(), q = []; for (const k of start) if (r.fria.has(k)) { F.set(k, 0); q.push(k); } for (let i = 0; i < q.length; i++) for (const [a, c] of GRANN) { const u = nr(q[i] % B + a, (q[i] / B | 0) + c); if (r.fria.has(u) && !F.has(u)) { F.set(u, F.get(q[i]) + 1); q.push(u); } } return F; }
  gangvag(r, fran, till) { const F = this.inre(r, [till]), l = []; let k = fran; if (!F.has(k)) return l; while (F.get(k) > 0) { k = GRANN.map(([a, c]) => nr(k % B + a, (k / B | 0) + c)).find((u) => F.get(u) === F.get(k) - 1 && F.has(u)); l.push([k % B + .5 + slump(-.16, .16), (k / B | 0) + .5 + slump(-.16, .16)]); } return l; }
  provaMobel(r, typ, k) { if (!r.rutor.includes(k) || r.mobler.some((m) => m.k === k)) return 'upptaget'; if (r.dorr?.k === k && r.rutor.length > 1 && RUM[r.typ].disk) return 'dorr'; if (MOBLER[typ].max && r.mobler.some((m) => m.typ === typ)) return 'enda'; return ''; }
  sattMobel(r, typ, k) { this.slappRum(r); r.mobler.push({ typ, k }); this.kartlagg(); }
  taMobel(r, m) { this.slappRum(r); r.mobler.splice(r.mobler.indexOf(m), 1); this.L.mynt += Math.round(MOBLER[m.typ].pris * .8); this.kartlagg(); }
  // möblerar rummet: disken längst in, platserna varannan ruta med gång emellan. Ger listan utan att bygga den.
  moblera(r) {
    const D = RUM[r.typ], upptagna = new Set(r.mobler.map((m) => m.k)), F = this.inre(r, [r.dorr.k]), l = [], egna = new Set(r.rutor), fri = r.rutor.filter((k) => !upptagna.has(k) && k !== r.dorr.k && F.has(k)), kant = (k) => GRANN.filter(([a, c]) => !egna.has(nr(k % B + a, (k / B | 0) + c))).length, y0 = Math.min(...r.rutor.map((k) => k % B)), z0 = Math.min(...r.rutor.map((k) => k / B | 0));
    const ta = (typ, k) => { l.push({ typ, k, pris: MOBLER[typ].pris }); upptagna.add(k); }, ok = (k) => { const test = { fria: new Set(r.rutor.filter((q) => !upptagna.has(q) && q !== k)) }, G = this.inre(test, [r.dorr.k]); return [...upptagna, k].every((q) => GRANN.some(([a, c]) => G.has(nr(q % B + a, (q / B | 0) + c)))) && G.size === test.fria.size; };
    if (D.disk && !r.mobler.some((m) => m.typ === D.disk)) { const k = fri.filter((q) => kant(q) && ok(q)).sort((a, b) => F.get(b) - F.get(a))[0]; if (k !== undefined) ta(D.disk, k); }
    for (const k of fri) { const x = k % B - y0, z = (k / B | 0) - z0; if (!upptagna.has(k) && (D.plats === 'hylla' ? z % 2 === 0 : x % 2 === 0 && z % 2 === 0) && ok(k)) ta(D.plats, k); }
    const fint = D.oppet ? 'parasoll' : 'vaxt'; let n = Math.ceil(r.rutor.length / 9) - r.mobler.filter((m) => m.typ === fint).length; for (const k of fri) { if (n <= 0) break; if (!upptagna.has(k) && kant(k) >= (D.oppet ? 0 : 2) && ok(k)) { ta(fint, k); n--; } } return l;
  }
  narmsta(x, z) { let b = nr(GX, H - 1), bd = 1e9; for (const u of this.vag) { const d = Math.hypot(u % B + .5 - x, (u / B | 0) + .5 - z); if (d < bd) { bd = d; b = u; } } return b; }
  stallUt(g, k = this.narmsta(g.x, g.z)) { g.lage = 'ga'; g.mal = null; g.cell = k; g.led = null; g.dold = 0; g.satt = 0; g.sak = null; g.rum = null; g.b = null; g.tag = null; }
  slappRum(r) { for (const g of this.gaster) if (g.rum === r) { this.stallUt(g); g.x = g.cell % B + .5; g.z = (g.cell / B | 0) + .5; } for (const m of r.mobler) m.n = 0; }
  // avstånd längs vägarna från ett mål
  flode(start, extra) { const D = new Int16Array(B * H).fill(-1), q = []; for (const k of start) { D[k] = 0; q.push(k); } for (let i = 0; i < q.length; i++) { const k = q[i], x = k % B, z = k / B | 0; for (const [a, b] of GRANN) { const u = nr(x + a, z + b); if (x + a < 0 || x + a >= B || z + b < 0 || z + b >= H || D[u] >= 0 || !(this.vag.has(u) || extra?.has(u))) continue; D[u] = D[k] + 1; q.push(u); } } return D; }
  till(k) { let f = this.falt.get(k); if (!f) { f = this.flode([k]); this.falt.set(k, f); } return f; }
  // repkön: från stationens ingång genom köplattorna ut till vägen
  koa(b) {
    const [x, z] = Bana.statIn(b.st), c = [Bana.statPunkt(b.st, -1.5, 1.45)]; let k = nr(x, z), sett = new Set(); b.svans = -1; b.koVag = c; b.repKo = false;
    if (!this.inne(x, z)) return;
    if (this.ko.has(k)) { b.repKo = true; for (;;) { sett.add(k); c.push([k % B + .5, (k / B | 0) + .5]); const g = GRANN.map(([a, d]) => nr(k % B + a, (k / B | 0) + d)).filter((u) => !sett.has(u)); const n = g.find((u) => this.ko.has(u)); if (n !== undefined) { k = n; continue; } const v = g.find((u) => this.vag.has(u)); if (v !== undefined) b.svans = v; break; } }
    else if (this.vag.has(k)) { b.svans = k; let i = 0; while (this.hem[k] > 0 && i++ < 7) { c.push([k % B + .72, (k / B | 0) + .5]); k = GRANN.map(([a, d]) => nr(k % B + a, (k / B | 0) + d)).find((u) => this.hem[u] === this.hem[k] - 1); if (k === undefined) break; } }
    if (b.svans >= 0 && this.hem[b.svans] < 0) b.svans = -1; let l = 0; for (let i = 1; i < c.length; i++) l += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); b.koMax = Math.max(4, Math.floor(l / .42)); b.ansluten = b.svans >= 0;
  }
  koPlats(b, i) { let s = .25 + i * .42; const c = b.koVag; for (let j = 1; j < c.length; j++) { const dx = c[j][0] - c[j - 1][0], dz = c[j][1] - c[j - 1][1], l = Math.hypot(dx, dz); if (s <= l || j === c.length - 1) { const f = Math.min(1.4, s / l), sid = b.repKo ? (i % 2 ? .13 : -.13) : 0; return [c[j - 1][0] + dx * f - dz / l * sid, c[j - 1][1] + dz * f + dx / l * sid]; } s -= l; } return c[0]; }
  // ---------- banorna ----------
  startaSak(s) { s.r ||= 0; s.n = 0; s.kon = []; s.folk = []; s.lage = 'inne'; s.t = 0; s.slit ||= 0; return s; }
  starta(b) { b.slit ||= 0; b.R = this.rakna(b); if (b.R.over.length) b.oppen = false; b.kon = []; b.vagnar = Array.from({ length: b.tag || 1 }, (_, i) => ({ lage: 'inne', t: -i * 4, folk: [], s: 0 })); b.akt ||= 0; return b; }
  provaStation(st, hoppa) { for (const [x, z] of [...Bana.statRutor(st), Bana.statIn(st), Bana.statUt(st)]) { const k = nr(x, z), a = this.upp.get(k); if (!this.inne(x, z) || (a && a !== hoppa && !this.pynt(a)) || (this.lagt.get(k) && this.lagt.get(k) !== hoppa)) return 'upptaget'; } for (const [x, z] of Bana.statRutor(st)) if (this.vag.has(nr(x, z)) || this.ko.has(nr(x, z))) return 'upptaget'; const [fx, fz] = Bana.statPunkt(st, 8, 0), [bx, bz] = Bana.statPunkt(st, -8, 0); return this.inne(fx | 0, fz | 0) && this.inne(bx | 0, bz | 0) && fx > 0 && fz > 0 && bx > 0 && bz > 0 ? '' : 'kant'; }
  // rälsen mot allt annat i parken
  provaRals(b, R) {
    const fel = [], Y = this.yta; for (let i = 0; i < R.M; i += 2) { const x = R.X[i], z = R.Z[i], y = R.Y[i], k = nr(Math.floor(x), Math.floor(z)); if (R.zon[i] === 4) continue; if (x < Y.x0 + .6 || z < Y.z0 + .6 || x > Y.x1 - .6 || z > Y.z1 - 1.6) { fel.push({ typ: 'ute', i, s: R.S[i] }); break; } const a = this.upp.get(k); if (y < 1.7 && (this.vag.has(k) || this.ko.has(k) || (a && a.id !== b.id && !a.st && !this.pynt(a)))) { fel.push({ typ: 'lagt', i, s: R.S[i] }); break; } if (a && a.id !== b.id && ((a.st && y < 3.6) || (a.rutor && y < 3.2) || (SAKER[a.typ]?.grupp === 'aktur' && y < ({ hjul: 6, skepp: 5, fritt: 10 }[a.typ] || 5)))) { fel.push({ typ: 'lagt', i, s: R.S[i] }); break; } }
    for (const o of this.L.banor) if (o.id !== b.id) for (let i = 0; i < R.M && !fel.some((f) => f.typ === 'krock2'); i += 3) for (let j = 0; j < o.R.M; j += 3) if (Math.abs(R.X[i] - o.R.X[j]) < .9 && Math.abs(R.Z[i] - o.R.Z[j]) < .9 && Math.abs(R.Y[i] - o.R.Y[j]) < 1.25) { fel.push({ typ: 'krock2', i, s: R.S[i] }); break; }
    return fel;
  }
  bygg(b) { b.id ||= this.L.nid++; b.namn ||= ''; b.biljett ||= 0; if (!this.L.banor.includes(b)) this.L.banor.push(b); this.slappKo(b); this.starta(b); b.oppen = false; const tom = new Set(Bana.statRutor(b.st).map(([x, z]) => nr(x, z))); for (let i = 0; i < b.R.M; i++) if (b.R.Y[i] < 1.9) tom.add(nr(Math.floor(b.R.X[i]), Math.floor(b.R.Z[i]))); this.L.saker = this.L.saker.filter((s) => { if (!sakRutor(s).some(([x, z]) => tom.has(nr(x, z)))) return true; this.L.mynt += SAKER[s.typ].pris; return false; }); this.kartlagg(); return b; }
  oppna(b) { if (b.R.over.length) return false; b.oppen = true; b.biljett ||= Math.max(4, Math.round(3 + b.R.spanning * 1.1 + b.R.mysigt * .25)); this.kartlagg(); this.sag('oppen', b); return true; }
  slappKo(b) { for (const g of this.gaster) if (g.b === b || g.b?.id === b.id) { g.b = null; g.lage = 'ga'; g.mal = null; } b.kon = []; }
  riv(o) { if (o.st) { this.slappKo(o); for (const v of o.vagnar) for (const g of v.folk) this.stallUt(g); this.L.banor.splice(this.L.banor.indexOf(o), 1); } else if (o.rutor) { this.slappRum(o); this.L.rum.splice(this.L.rum.indexOf(o), 1); } else { this.slappSak(o); this.L.saker.splice(this.L.saker.indexOf(o), 1); } this.kartlagg(); }
  slappSak(s) { for (const g of this.gaster) if (g.sak === s || g.mal?.sak === s) this.stallUt(g); s.kon = []; s.folk = []; s.n = 0; s.lage = 'inne'; }
  provaSak(typ, x, z, r = 0, hoppa) { return sakRutor({ typ, x, z, r }).every(([a, c]) => this.fritt(a, c) || (hoppa && this.upp.get(nr(a, c)) === hoppa)); }
  sattSak(typ, x, z, r = 0) { const s = this.startaSak({ id: this.L.nid++, typ, x, z, r }); this.L.saker.push(s); this.kartlagg(); return s; }
  flytta(s, x, z, r) { this.slappSak(s); s.x = x; s.z = z; s.r = r; this.kartlagg(); }
  kopTag(b) { const n = b.tag || 1; if (n >= 3 || !upplast(this.L, n === 1 ? 'tag' : 'tag3') || !this.dra(TAG[n])) return false; for (const v of b.vagnar) for (const g of v.folk) this.stallUt(g); b.tag = n + 1; const kon = b.kon; this.starta(b); b.kon = kon; this.kartlagg(); return true; }
  // en nivå finare: mer per gäst, större dragning
  uppgradera(o) { const n = o.ng || 1, p = uppgPris(o); if (n >= UPPG.max || !this.dra(p)) return false; o.ng = n + 1; o.satsat = (o.satsat || 0) + p; this.poang(4 + n * 2); this.kartlagg(); return true; }
  laga(o, egen) { o.trasig = 0; o.slit = 0; this.L.lagat++; this.poang(egen ? 2 : 1); this.sag('lagad', o); }
  slita(o, n) { if (this.L.niva < 5) return; o.slit += n; if (o.slit >= 1 && !o.trasig) { o.trasig = 1; this.sag('trasig', o); } }
  dra(p) { if (this.L.mynt < p) return false; this.L.mynt -= p; return true; }
  tjana(n, x, y, z) { this.L.mynt += n; this.L.tjanat += n; this.takt += n; this.sag('mynt', { n, x, y, z }); }
  // ---------- gästerna ----------
  get dragning() { let v = 0; for (const b of this.L.banor) if (b.oppen && b.ansluten) v += (b.fardig ? 3 : 5 + b.R.spanning * 1.6) * dragF(b); if (!v) return 0; const sett = {}; let pynt = 0; for (const s of this.L.saker) { const D = SAKER[s.typ]; if (D.grupp === 'pynt') pynt += D.fint || 1; else if (s.svans >= 0) { sett[s.typ] = (sett[s.typ] || 0) + 1; v += (D.grupp === 'aktur' ? 3 + D.skrack * .5 : 1.2) * dragF(s) / sett[s.typ]; } } for (const r of this.L.rum) if (r.klart) v += (2 + r.trivsel) * dragF(r); return v + Math.min(14, pynt * .05); }
  nyGast() {
    const r = Math.random(), slag = r < .3 ? 'barn' : r < .68 ? 'familj' : 'ung', g = { id: this.gid++, slag, x: slump(GX + .2, GX + 1.8), z: H + 1.5, vx: 0, vz: -1, sid: slump(-.28, .28), sid2: slump(-.28, .28), fart: slump(1.15, 1.6) * (slag === 'barn' ? 1.08 : 1), stl: slag === 'barn' ? .78 : slump(.95, 1.08), f: Math.random() * 1e6 | 0, lage: 'ga', mal: null, akt: 0, kvar: 2 + (Math.random() * 4 | 0), hunger: slump(0, .5), torst: slump(-.1, .5), trott: 0, lust: slump(-.4, .5), nodig: slump(-.5, .3), lek: 1, glad: .55, t: 0, steg: Math.random() * 6 };
    // då och då kommer en känd gäst. En i taget, och oftast någon spelaren inte har på foto.
    if (this.kandisT <= 0 && !this.gaster.some((q) => q.kandis)) { const k = nastaKandis(this); this.kandisT = 150 + Math.random() * 90; if (k) { g.kandis = k; g.kvar = 6; g.stl = 1.12; g.slag = 'ung'; this.sag('kandis', g); } }
    this.gaster.push(g); this.tjana(5, MITT, 1.5, H - 1.5); return g;
  }
  smakV(g, s) { const v = { barn: 3, familj: 5, ung: 8.5 }[g.slag]; return Math.max(.12, 1 - Math.abs(s - v) / 6.5); }
  smak(g, b) { const s = b.R.skrack, v = { barn: 3, familj: 5, ung: 8.5 }[g.slag]; return Math.max(.12, 1 - Math.max(0, Math.abs(s - v) - this.L.sele * .5) / 6.5) + b.R.spanning * .03; }
  valj(g) {
    const k = nr(Math.floor(g.x), Math.min(H - 1, Math.floor(g.z))); if (g.kvar <= 0) { g.mal = { hem: 1 }; return; } let bast = null, bv = 0; const nas = (q) => { const d = this.till(q)[k]; return d < 0 ? 0 : 1 / (1 + d * .03); };
    for (const b of this.L.banor) if (b.oppen && b.ansluten && !b.trasig && b.kon.length < b.koMax) { const v = this.smak(g, b) * nas(b.svans) * (g.sist === b.id ? .55 : 1) * (1 - b.kon.length / b.koMax * .5) * slump(.6, 1.2); if (v > bv) { bv = v; bast = { bana: b, k: b.svans }; } }
    for (const s of this.L.saker) { const D = SAKER[s.typ]; if (!D.behov || s.svans < 0 || s.trasig) continue; let v; if (D.grupp === 'aktur') { if (s.kon.length >= D.plats) continue; v = this.smakV(g, D.skrack) * .8 * (g.sists === s.id ? .4 : 1) * nas(s.svans) * slump(.5, 1.2); } else { if (g[D.behov] < .55 || (D.plats && s.n >= D.plats)) continue; v = g[D.behov] * 1.5 * nas(s.svans) * slump(.7, 1.1); } if (v > bv) { bv = v; bast = { sak: s, k: s.svans }; } }
    for (const r of this.L.rum) { const D = RUM[r.typ]; if (!r.klart || g[D.behov] < .5 || r.sitt.every((m) => m.n >= 2)) continue; const v = g[D.behov] * (1.8 + r.trivsel * .5) * nas(r.svans) * slump(.7, 1.1); if (v > bv) { bv = v; bast = { rum: r, k: r.svans }; } }
    if (!bast) { const v = this.L.vag; for (let i = 0; i < 6; i++) { const u = v[Math.random() * v.length | 0]; if (this.till(u)[k] > 0) { bast = { strosa: 1, k: u }; break; } } g.vill = (g.vill || 0) + 1; if (g.vill > 5) { g.kvar = 0; g.glad -= .2; } } g.mal = bast || { hem: 1 };
  }
  gaMot(g, tx, tz, dt, f = 1) { const dx = tx - g.x, dz = tz - g.z, l = Math.hypot(dx, dz), s = g.fart * f * dt; if (l <= s || l < .02) { g.x = tx; g.z = tz; return true; } g.vx += (dx / l - g.vx) * Math.min(1, dt * 9); g.vz += (dz / l - g.vz) * Math.min(1, dt * 9); g.x += dx / l * s; g.z += dz / l * s; g.steg += s * 5.2; g.gar = 1; return false; }
  stegGast(g, dt) {
    g.gar = 0; g.t -= dt; g.hunger = Math.min(1, g.hunger + dt * .006); g.torst = Math.min(1, (g.torst || 0) + dt * .007); g.trott = Math.min(1, g.trott + dt * .005); g.lust = Math.min(1, g.lust + dt * .004); g.nodig = Math.min(1, g.nodig + dt * .0035); if (g.nodig >= 1 && this.L.niva >= 12) g.glad = Math.max(0, g.glad - dt * .004); if (g.skrap && (g.skrap -= dt) <= 0) this.kasta(g);
    if (g.lage === 'ko') { const b = g.b, i = b.kon.indexOf(g); if (i < 0) { g.lage = 'ga'; return; } const [x, z] = this.koPlats(b, i); if (this.gaMot(g, x, z, dt, 1.05)) { const [ax, az] = this.koPlats(b, Math.max(0, i - 1)), l = Math.hypot(ax - g.x, az - g.z); if (i && l > .05) { g.vx = (ax - g.x) / l; g.vz = (az - g.z) / l; } else { const { hx, hz } = Bana.statRikt(b.st); g.vx = -hx; g.vz = -hz; } } return; }
    if (g.lage === 'aker' || g.lage === 'smak') return; if (g.lage === 'gor') { if (g.t <= 0) { g.lage = 'ga'; g.dold = 0; if (g.mal?.sak) g.mal.sak.n = Math.max(0, (g.mal.sak.n || 1) - 1); g.mal = null; } return; }
    if (g.lage === 'vantar') { const i = g.sak.kon.indexOf(g); if (i < 0) return this.stallUt(g); const k = g.sak.svans; this.gaMot(g, k % B + .5 + ((i % 3) - 1) * .29, (k / B | 0) + .5 + (((i / 3 | 0) % 3) - 1) * .29, dt); return; }
    if (g.lage === 'rum') { const q = g.led[0]; if (!q) return this.stallUt(g, g.rum.svans); if (typeof q === 'function') { g.led.shift(); q(); return; } if (typeof q === 'number') { if ((g.led[0] -= dt) <= 0) { g.led.shift(); g.satt = 0; } return; } if (this.gaMot(g, q[0], q[1], dt, .9)) g.led.shift(); return; }
    if (g.lage === 'ut') { const c = g.ut[0]; if (!c) { g.lage = 'ga'; g.mal = null; g.cell = null; return; } if (this.gaMot(g, c[0], c[1], dt)) g.ut.shift(); return; }
    if (g.z >= H - .8 && !g.cell) { if (g.lamnar) { if (this.gaMot(g, g.x, H + 2.4, dt)) g.bort = true; return; } if (this.gaMot(g, GX + .5 + (g.id & 1) + g.sid, H - .9, dt)) g.cell = nr(GX + (g.id & 1), H - 1); return; }
    if (!g.mal) { this.valj(g); g.cell ??= nr(Math.floor(g.x), Math.floor(g.z)); }
    const F = g.mal.hem ? this.hem : this.till(g.mal.k), k = g.cell; if (g.mal.bana && (!g.mal.bana.oppen || g.mal.bana.trasig || g.mal.bana.svans !== g.mal.k)) { g.mal = null; return; }
    const tx = k % B + .5 + g.sid, tz = (k / B | 0) + .5 + g.sid2; if (!this.gaMot(g, tx, tz, dt)) return;
    if (F[k] === 0) return this.framme(g); if (F[k] < 0) { g.mal = null; g.vilse = (g.vilse || 0) + 1; if (g.vilse > 20 || !this.vag.has(k)) { // vägen försvann under fötterna: ställ gästen på närmaste väg
        let b = null, bd = 1e9; for (const u of this.vag) { const d = Math.hypot(u % B - g.x, (u / B | 0) - g.z); if (d < bd) { bd = d; b = u; } } g.cell = b; g.vilse = 0; } return; }
    const n = []; for (const [a, b] of GRANN) { const u = nr(k % B + a, (k / B | 0) + b); if (this.inne(k % B + a, (k / B | 0) + b) && F[u] === F[k] - 1) n.push(u); } g.cell = n[(g.id + (k % 3)) % n.length] ?? k; const f = this.fint[k]; g.glad = klam(g.glad + (f ? .0035 * Math.min(1, f / 14) : 0) - (this.skrapPa?.has(k) ? .02 : 0), 0, 1); if (Math.random() < .3) { g.sid = slump(-.3, .3); g.sid2 = slump(-.3, .3); }
  }
  framme(g) {
    const m = g.mal; if (m.hem) { g.lamnar = true; g.cell = null; g.z = Math.max(g.z, H - .75); this.L.betyg = klam(this.L.betyg + (1 + g.glad * 4 - this.L.betyg) * .03, 1, 5); return; }
    if (m.bana) { const b = m.bana; if (b.kon.length >= b.koMax) { g.mal = null; g.glad = Math.max(0, g.glad - .04); this.onska('ko'); return; } b.kon.push(g); g.b = b; g.lage = 'ko'; g.vill = 0; return; }
    if (m.rum) return this.gaIn(g, m.rum);
    if (m.sak) { const s = m.sak, D = SAKER[s.typ]; if (D.grupp === 'aktur') { if (s.trasig || s.kon.length >= D.plats) { g.mal = null; return; } s.kon.push(g); g.sak = s; g.lage = 'vantar'; g.vill = 0; return; } if (D.plats && s.n >= D.plats) { g.mal = null; return; } const M = mal(s), cx = s.x + M.b / 2, cz = s.z + M.h / 2; if (D.tar) { this.tjana(Math.round(D.tar * nivaF(s)), cx, 1.8, cz); s.salt = (s.salt || 0) + 1; this.poang(.25); } g[D.behov] = 0; if (D.mat) { g.skrap = slump(7, 18); g.nodig += .2; } g.glad = Math.min(1, g.glad + .08); s.n++; g.lage = 'gor'; g.t = D.tid; const dx = cx - g.x, dz = cz - g.z, l = Math.hypot(dx, dz) || 1; g.vx = dx / l; g.vz = dz / l; if (s.typ === 'toalett') g.dold = 1; if (s.typ === 'ballong') g.ballong = 1; if (s.typ === 'hattar') g.hatt = 1 + (g.f & 1); if (s.typ === 'socker') g.vadd = 1; if (D.behov === 'trott') { const o = s.n % 2 ? .22 : -.22, v = [[0, 1], [1, 0], [0, -1], [-1, 0]][s.r & 3]; g.x = cx + v[1] * o; g.z = cz + v[0] * o; g.vx = v[0]; g.vz = v[1]; g.satt = 1; } return; }
    g.mal = null; g.t = 0;
  }
  onska(k) { const o = this.onskan ||= {}; o[k] = (o[k] || 0) + 1; }
  gaIn(g, r) {
    const D = RUM[r.typ], m = r.sitt.filter((q) => q.n < 2).sort((a, b) => a.n - b.n || Math.random() - .5)[0]; if (!r.klart || !m) { g.mal = null; return; } const i = m.n++, P = (k) => [k % B + .5, (k / B | 0) + .5], d = r.dorr, vid = m.vid[0], led = g.led = [P(d.k)]; g.lage = 'rum'; g.rum = r; g.vill = 0; let k = d.k;
    const vand = (q) => () => { const [x, z] = P(q.k), dx = x - g.x, dz = z - g.z, l = Math.hypot(dx, dz) || 1; g.vx = dx / l; g.vz = dz / l; }, betala = () => { const n = Math.round(D.tar * nivaF(r) * (1 + r.trivsel * .25)); this.tjana(n, g.x, 1.6, g.z); r.salt = (r.salt || 0) + 1; this.poang(.4); };
    if (r.disk && r.typ === 'kafe') { const u = r.disk.vid[0]; led.push(...this.gangvag(r, k, u), vand(r.disk), 1.4, betala); k = u; }
    led.push(...this.gangvag(r, k, vid)); k = vid; const [mx, mz] = P(m.k); led.push(vand(m), () => { if (m.typ !== 'hylla') { const s = i ? .3 : -.3; g.x = mx + (m.typ === 'filt' ? s * .7 : s); g.z = mz; g.vx = -Math.sign(s); g.vz = 0; g.satt = 1; } }, D.tid * slump(.8, 1.2), () => { m.n = Math.max(0, m.n - 1); g[D.behov] = 0; g.trott = Math.max(0, g.trott - .5); g.glad = Math.min(1, g.glad + .1 + r.trivsel * .08); });
    if (r.disk && r.typ === 'butik') { const u = r.disk.vid[0]; led.push(...this.gangvag(r, k, u), vand(r.disk), 1.4, betala, () => { g.pase = 1; }); k = u; } led.push(P(k), ...this.gangvag(r, k, d.k), P(d.ut));
  }
  // ---------- skräpet och personalen ----------
  kasta(g) { g.skrap = 0; if (g.lage !== 'ga' || g.cell == null || !this.vag.has(g.cell)) return; if (this.korgar.some((s) => Math.abs(s.x + .5 - g.x) + Math.abs(s.z + .5 - g.z) < 5)) return; if (this.skrap.length < 40) this.skrap.push({ id: this.gid++, x: g.x + slump(-.2, .2), z: g.z + slump(-.2, .2), k: g.cell, f: Math.random() * 3 | 0 }); this.skrapPa = new Set(this.skrap.map((s) => s.k)); }
  stada(s, egen) { const i = this.skrap.indexOf(s); if (i < 0) return false; this.skrap.splice(i, 1); this.skrapPa = new Set(this.skrap.map((q) => q.k)); this.L.stadat++; if (egen) this.tjana(2, s.x, .5, s.z); this.poang(.3); return true; }
  anstall(k) { if (this.L.personal[k] >= PERSONAL[k].max || !this.dra(personalPris(this.L, k))) return false; this.L.personal[k]++; this.bemanna(); return true; }
  bemanna() { for (const k in PERSONAL) while (this.arb.filter((a) => a.slag === k).length < this.L.personal[k]) { const id = 5000 + this.arb.length; this.arb.push({ id, slag: k, x: GX + 1, z: H - 2.5, vx: 0, vz: -1, fart: 1.5, stl: 1.02, f: id * 7919, lage: 'ga', cell: nr(GX, H - 2), steg: 0, t: 0, sid: slump(-.25, .25), sid2: slump(-.25, .25), glad: .5 }); } }
  stegArb(a, dt) {
    a.gar = 0; if (a.t > 0) { a.t -= dt; a.gor = 1; if (a.t <= 0) { a.gor = 0; if (a.jobb?.st || a.jobb?.typ) { if (a.jobb.trasig || a.jobb.slit > .3) this.laga(a.jobb); a.jobb.lagas = 0; } else if (a.jobb) this.stada(a.jobb); a.jobb = null; } return; }
    if (!this.vag.has(a.cell)) a.cell = this.narmsta(a.x, a.z); const k = a.cell;
    if (!this.gaMot(a, k % B + .5 + a.sid, (k / B | 0) + .5 + a.sid2, dt)) return;
    if (a.jobb && a.slag === 'stadare' && !this.skrap.includes(a.jobb)) a.jobb = null;
    if (!a.jobb) { let bd = 1e9; const F = this.till(k), kolla = (o, u) => { if (u < 0 || F[u] < 0 || this.arb.some((q) => q !== a && q.jobb === o)) return; if (F[u] < bd) { bd = F[u]; a.jobb = o; a.till = u; } }; if (a.slag === 'stadare') for (const s of this.skrap) kolla(s, s.k); else for (const o of [...this.L.banor, ...this.L.saker]) if (o.trasig || o.slit > .65) kolla(o, o.svans); if (!a.jobb) { if (a.till == null || a.till === k || this.till(a.till)[k] < 0) a.till = this.L.vag[Math.random() * this.L.vag.length | 0]; } }
    const F = this.till(a.till); if (F[k] <= 0) { if (a.jobb && F[k] === 0) { a.t = a.slag === 'stadare' ? 1.3 : 5; const o = a.jobb, tx = o.st ? o.st.x : o.x + .5, tz = o.st ? o.st.z : o.z + .5, l = Math.hypot(tx - a.x, tz - a.z); if (l > .1) { a.vx = (tx - a.x) / l; a.vz = (tz - a.z) / l; } } else { a.jobb = null; a.till = null; } return; }
    a.cell = GRANN.map(([x, z]) => nr(k % B + x, (k / B | 0) + z)).find((u) => F[u] === F[k] - 1 && this.vag.has(u)) ?? k;
  }
  // ---------- smååkturerna ----------
  stegSak(s, dt) {
    const D = SAKER[s.typ]; if (D.grupp !== 'aktur') return; s.t += dt; if (s.lage === 'snurr') { s.varv = (s.varv || 0) + dt * Math.min(1, s.t / 2, (D.tid - s.t) / 2 + .02); if (s.t < D.tid) return; s.lage = 'inne'; s.t = 0; const k = s.svans >= 0 ? s.svans : null; for (const g of s.folk) { const v = this.smakV(g, D.skrack); g.glad = Math.min(1, g.glad + .04 + v * .16); g.kvar -= .5; g.sists = s.id; this.L.smaakt++; this.poang(.5); const u = k ?? this.narmsta(g.x, g.z); this.stallUt(g, u); g.x = u % B + .5 + g.sid; g.z = (u / B | 0) + .5 + g.sid2; if (v > .8) this.sag('hjarta', { x: g.x, z: g.z, i: 0 }); } s.folk = []; this.slita(s, 1 / 60); return; }
    if (s.trasig) { if (s.kon.length) { for (const g of s.kon) { g.lage = 'ga'; g.mal = null; g.sak = null; } s.kon = []; } return; } if (s.t > 1.5 && s.kon.length && (s.kon.length >= D.plats || s.t > 6)) { s.folk = s.kon.splice(0, D.plats); s.folk.forEach((g, i) => { g.lage = 'smak'; g.plats = i; this.tjana(Math.round(D.tar * nivaF(s)), s.x + 1.5, 2, s.z + 1.5); s.salt = (s.salt || 0) + 1; }); s.lage = 'snurr'; s.t = 0; } else if (!s.kon.length) s.t = Math.min(s.t, 2);
  }
  // ---------- tågen ----------
  biljett(b) { return Math.round(b.biljett * nivaF(b)); }
  platser(b) { return b.R.bilar * 2; }
  kliv(b, v, g) { v.folk.push(g); g.lage = 'aker'; g.tag = v; g.plats = v.folk.length - 1; g.in = 0; const n = this.biljett(b); this.tjana(n, g.x, 2, g.z); b.tjanat = (b.tjanat || 0) + n; }
  stegBana(b, dt) {
    const R = b.R; b.vagnar.forEach((v, n) => {
      v.t += dt; if (v.lage === 'ute') { v.s = Bana.strackaVid(R, v.t); if (v.t >= R.tur) { if (v.folk.length) this.slita(b, 1 / 45); v.lage = 'inne'; v.t = 0; v.s = 0; v.tomT = 0; if (v.prov) { v.prov = false; b.provad = true; this.sag('provad', b); } const ut = Bana.statUt(b.st), uk = nr(...ut); v.folk.forEach((g, i) => { g.lage = 'ut'; g.akt++; g.kvar--; g.sist = b.id; g.b = null; g.tag = null; b.akt++; this.L.akt++; this.poang(1); const s = this.smak(g, b); g.glad = Math.min(1, g.glad + s * .3); const [px, pz] = Bana.statPunkt(b.st, 1.5 - (i >> 1) * .4, 1); g.x = px; g.z = pz; g.ut = [Bana.statPunkt(b.st, 1.5, 1.2 + (i % 2) * .2)]; let u = this.vag.has(uk) ? uk : b.svans, m = 1e9; if (!this.vag.has(uk)) for (const q of this.vag) { const d = Math.hypot(q % B - ut[0], (q / B | 0) - ut[1]); if (d < m) { m = d; u = q; } } g.ut.push([ut[0] + .5, ut[1] + .5], [u % B + .5, (u / B | 0) + .5]); if (s > .75) this.sag('hjarta', { x: g.x, z: g.z, i }); }); v.folk = []; } return; }
      const ute = b.vagnar.filter((o) => o.lage === 'ute'), inne = b.vagnar.find((o) => o.lage === 'inne'); if (inne !== v || v.lage !== 'inne') { return; }
      if (b.oppen && !b.trasig && v.t > 1) { v.bt = (v.bt || 0) - dt; if (v.bt <= 0 && v.folk.length < this.platser(b)) { const g = b.kon[0]; if (g) { const [x, z] = this.koPlats(b, 0); if (Math.hypot(g.x - x, g.z - z) < .5) { b.kon.shift(); this.kliv(b, v, g); v.bt = .22; v.vant = 0; } } } }
      for (const g of v.folk) g.in = Math.min(1, g.in + dt * 1.6); if (!v.folk.length && !v.prov) return; v.vant = (v.vant || 0) + dt; const full = v.folk.length >= this.platser(b), brad = ute.some((o) => o.t > R.tur - 4), klar = v.folk.every((g) => g.in >= 1);
      if (klar && !ute.some((o) => o.t < R.tur * .4) && (full || v.vant > 5 || v.prov || brad)) { v.lage = 'ute'; v.t = 0; v.vant = 0; this.sag('avgang', { b, v }); }
    });
  }
  prov(b) { const v = b.vagnar[0]; v.prov = true; v.lage = 'ute'; v.t = 0; v.s = 0; v.folk = []; }
  steg(dt) {
    this.tid += dt; this.kandisT -= dt; for (const b of this.L.banor) this.stegBana(b, dt); for (const s of this.L.saker) this.stegSak(s, dt); for (const g of this.gaster) this.stegGast(g, dt); for (const a of this.arb) this.stegArb(a, dt); for (const s of this.skrap) s.t = (s.t || 0) + dt; if (this.gaster.some((g) => g.bort)) this.gaster = this.gaster.filter((g) => !g.bort);
    const d = this.dragning, tryck = .55 + this.L.betyg * .15, max = Math.min(150, d ? (6 + d * 1.75) * tryck : 0); if ((this.nasta -= dt) <= 0) { this.nasta = d ? Math.max(.55, 9 / (2 + d * .25) / tryck) * slump(.6, 1.4) : 2; if (this.gaster.length < max) this.nyGast(); } this.takt *= Math.exp(-dt / 60);
  }
}
export const rutNr = nr;
