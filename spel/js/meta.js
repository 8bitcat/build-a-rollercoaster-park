// Det som får spelaren att komma tillbaka: guldbiljetter, stämpelkortet, dagens uppdrag, dagens bana och albumet med kända gäster.
// Vet inget om skärmen. Balansagenten kör filen tillsammans med park.js.
import { ARSTID } from './arstid.js';
import { SAKER, upplast, MATT } from './ekonomi.js';
import { METER } from './bana.js';
export const dagNr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fro = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return (h ^ (h >>> 15)) >>> 0; }, rad = (s) => { let h = fro(s) || 1; return () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296); };
export function fyll(L) { L.guld ??= 10; L.kandis ||= {}; L.teman ||= []; L.agt ||= {}; L.kvitton ||= []; L.stampel ||= { dag: '', n: 0, svit: 0, sist: '' }; L.dagens ||= { dag: '', bas: {}, tagna: [], bana: 0 }; L.dagar ||= 0; return L; }

// ---------- stämpelkortet: en stämpel per speldag. Välj en av tre biljetter. En missad dag tar aldrig bort en stämpel. ----------
// biljetterna växer med parkens takt, så att de är värda lika mycket hela spelet
export const STAMPEL = 7;
export function gavaVal(L, dag = dagNr()) {
  const S = L.stampel, r = rad('gava' + dag + S.n), i = S.n % STAMPEL, takt = Math.max(140, L.takt || 0), m = (min) => Math.round(takt * min / 50) * 50;
  if (i === 6) return [{ guld: 25, mynt: m(6) }, { guld: 40 }, { mynt: m(16), guld: 10 }];
  const l = [{ mynt: m(4 + i * .5) }, { guld: 3 + (i >> 1) }, { mynt: m(2), guld: 2 }]; for (let k = 2; k > 0; k--) { const j = r() * (k + 1) | 0; [l[k], l[j]] = [l[j], l[k]]; } return l;
}
export const gavaKlar = (L, dag = dagNr()) => L.stampel.dag !== dag;
export function taGava(L, val, dag = dagNr()) {
  if (!gavaKlar(L, dag)) return null; const g = { ...gavaVal(L, dag)[val] }, S = L.stampel, igar = new Date(dag + 'T12:00'); igar.setDate(igar.getDate() - 1); S.svit = S.sist === dagNr(igar) ? S.svit + 1 : 1; S.sist = S.dag = dag; S.n++; const extra = Math.min(5, S.svit - 1) * .1; if (g.mynt) g.mynt = Math.round(g.mynt * (1 + extra) / 10) * 10; L.mynt += g.mynt || 0; L.tjanat += g.mynt || 0; L.guld += g.guld || 0; return g;
}

// ---------- dagens uppdrag: tre små, nya varje dag ----------
const DU = [['akt', (L) => 25 + L.niva * 6], ['sma', (L) => 15 + L.niva * 4, 'karusell'], ['stad', () => 8, 'stadare'], ['egna', () => 2], ['uppgr', () => 1], ['salt', (L) => 15 + L.niva * 4], ['kand', () => 1], ['tjanat', (L) => Math.round(Math.max(600, (L.takt || 0) * 7) / 100) * 100]];
const matt = (p, m) => (m === 'salt' ? p.L.saker.reduce((s, q) => s + (SAKER[q.typ].grupp === 'stand' ? q.salt || 0 : 0), 0) + p.L.rum.reduce((s, q) => s + (q.salt || 0), 0) : m === 'kand' ? p.L.foton || 0 : MATT[m](p));
export function dagensUppdrag(p, dag = dagNr()) {
  const L = p.L, D = L.dagens; if (D.dag !== dag) { L.dagar++; const r = rad('uppd' + dag), l = DU.filter(([, , k]) => !k || upplast(L, k)), v = []; while (v.length < 3) { const i = r() * l.length | 0; v.push(l.splice(i, 1)[0]); } Object.assign(D, { dag, tagna: [], bana: 0, lista: v.map(([m, f]) => ({ m, n: f(L), bas: matt(p, m) })) }); }
  return D.lista.map((u, i) => { const nu = Math.max(0, matt(p, u.m) - u.bas); return { ...u, i, nu: Math.min(u.n, nu), klar: nu >= u.n, tagen: D.tagna.includes(i), guld: 3 }; });
}
export function taDagens(p, i) { const u = dagensUppdrag(p)[i]; if (!u?.klar || u.tagen) return null; p.L.dagens.tagna.push(i); let guld = u.guld; if (p.L.dagens.tagna.length === 3) guld += 3; p.L.guld += guld; p.poang(6 + p.L.niva); return { guld }; }

// ---------- dagens bana: samma ritning för alla. En egen bana i parken som klarar alla tre måtten. ----------
export function dagensBana(dag = dagNr(), niva = 1) {
  const r = rad('bana' + dag), v = Math.min(3, Math.floor(niva / 5)), typ = r() * (niva < 2 ? 3 : 5) | 0, s = r() * 4 | 0;
  return [
    { id: 'pilen', fart: 52 + v * 6 + s, langd1: 260 }, { id: 'flyg', luft: 1.2 + v * .4 + s * .1, hojd1: 20 + v * 4 }, { id: 'mysig', langd0: 150 + v * 40 + s * 10, skrack1: 5 },
    { id: 'loopen', loop: 1, langd1: 320 + v * 40 }, { id: 'berget', hojd0: 16 + v * 4, fart: 50 + v * 6 + s },
  ][typ];
}
export function banKlarar(m, b) { const R = b.R, D = (t) => b.delar.filter((d) => d.typ === t).length; return !b.fardig && !R.over.length && !R.stopp && (!m.fart || R.kmh >= m.fart) && (!m.langd1 || R.langdM <= m.langd1) && (!m.langd0 || R.langdM >= m.langd0) && (!m.luft || R.luft >= m.luft) && (!m.hojd1 || R.hojdM <= m.hojd1) && (!m.hojd0 || R.hojdM >= m.hojd0) && (!m.skrack1 || R.skrack <= m.skrack1) && (!m.loop || D('loop') >= m.loop); }
export function dagensBanKlar(L, dag = dagNr()) { const m = dagensBana(dag, L.niva); return L.banor.find((b) => b.provad && banKlarar(m, b)); }
export function taDagensBana(p) { const L = p.L; if (L.dagens.bana || !dagensBanKlar(L)) return null; L.dagens.bana = 1; const mynt = Math.round(Math.max(500, (L.takt || 0) * 4) / 50) * 50; L.guld += 8; L.mynt += mynt; L.tjanat += mynt; p.poang(15 + L.niva * 2); return { guld: 8, mynt }; }

// ---------- kända gäster: var och en kommer när parken har det de gillar. Tryck på dem för att ta ett foto. ----------
const rals = (f) => (p) => p.L.banor.some((b) => b.oppen && b.ansluten && !b.fardig && f(b.R, b)), finns = (...t) => (p) => p.L.saker.some((s) => t.includes(s.typ)), del = (t) => rals((R, b) => b.delar.some((d) => d.typ === t));
export const KANDISAR = {
  clown: { sall: 1, vill: finns('glass') }, kock: { sall: 1, vill: finns('popcorn', 'korv') }, sjoman: { sall: 1, vill: rals((R) => R.luft >= .6) }, tant: { sall: 1, vill: finns('bank') }, cowboy: { sall: 1, vill: rals((R, b) => b.typ === 'tra') }, balett: { sall: 1, vill: finns('karusell') },
  brandman: { sall: 1, vill: finns('lask') }, professor: { sall: 1, vill: rals((R) => R.kmh >= 60) }, bonde: { sall: 1, vill: (p) => p.L.saker.filter((s) => s.typ === 'trad').length >= 18 }, detektiv: { sall: 2, vill: (p) => p.L.rum.some((r) => r.klart) }, racer: { sall: 2, vill: rals((R) => R.kmh >= 78) }, dykare: { sall: 2, vill: finns('fontan') },
  trollkarl: { sall: 2, vill: del('loop') }, viking: { sall: 2, vill: finns('skepp') }, robot: { sall: 2, vill: (p) => p.L.personal.mekaniker > 0 }, drottning: { sall: 2, vill: finns('klocka') }, rockstjarna: { sall: 2, vill: (p) => p.gaster.length >= 60 }, superhjalte: { sall: 2, vill: del('skruv') },
  spoke: { sall: 3, vill: del('tunnel') }, astronaut: { sall: 3, vill: rals((R, b) => b.delar.some((d) => d.typ === 'raket') && R.hojdM > 25) }, dino: { sall: 3, vill: rals((R) => R.langdM >= 450) }, enhorning: { sall: 3, vill: (p) => p.betyg >= 4.6 && p.gaster.length > 50 }, utomjording: { sall: 3, vill: finns('fritt') }, grundare: { sall: 3, vill: finns('staty') },
  tomte: { sall: 2, arstid: 'vinter' }, snogubbe: { sall: 1, arstid: 'vinter' }, paskhare: { sall: 2, arstid: 'var' },
  surfare: { sall: 1, plats: 'strand' }, badvakt: { sall: 2, plats: 'strand' }, pirat: { sall: 3, plats: 'strand' },
};
for (const k in KANDISAR) { const a = KANDISAR[k].arstid; if (a) KANDISAR[k].vill = (p) => ARSTID === a && p.L.plats !== 'strand'; if (KANDISAR[k].plats) KANDISAR[k].vill = (p) => p.L.plats === 'strand'; }
// årstidens och strandens gäster räknas för sig, så att albumet går att fylla vilken månad som helst
export const VANLIGA = Object.keys(KANDISAR).filter((k) => !KANDISAR[k].arstid && !KANDISAR[k].plats), KVAR = VANLIGA.length, fotade = (L) => VANLIGA.filter((k) => L.kandis[k]).length;
export function nastaKandis(p) { const l = Object.keys(KANDISAR).filter((k) => KANDISAR[k].vill(p)); if (!l.length) return null; const nya = l.filter((k) => !p.L.kandis[k]), q = nya.length && Math.random() < .8 ? nya : l, v = q.map((k) => 1 / KANDISAR[k].sall ** 2); let s = Math.random() * v.reduce((a, b) => a + b, 0); for (let i = 0; i < q.length; i++) if ((s -= v[i]) <= 0) return q[i]; return q[0]; }
export function fota(p, g) { const L = p.L, k = g.kandis; if (!k || g.fotad) return null; g.fotad = 1; const ny = !L.kandis[k]; L.kandis[k] = (L.kandis[k] || 0) + 1; L.foton = (L.foton || 0) + 1; const guld = ny ? 1 + KANDISAR[k].sall * 2 : 0, mynt = ny ? 0 : Math.round(20 + (L.takt || 0) * .15); L.guld += guld; L.mynt += mynt; L.tjanat += mynt; p.poang(ny ? 10 : 2); if (ny && VANLIGA.includes(k) && fotade(L) === KVAR) L.guld += 100; return { k, ny, guld, mynt }; }

// ---------- guldbiljetterna: tågens utseenden, dagens fynd och växlingen till mynt ----------
export const TEMAPRIS = { katt: 40, anka: 40, mus: 40, larv: 40, drake: 90, raket: 140, guld: 260 };
export const RALFARG = { himmel2: [0x7ad7f0, 25], lila: [0x9b6bff, 25], mint: [0x62d9a8, 25], svart: [0x3a3350, 35], vit: [0xfdf6e8, 35], guld: [0xf0b63a, 60] };
export function kopTema(L, k) { if (L.teman.includes(k) || L.guld < TEMAPRIS[k]) return false; L.guld -= TEMAPRIS[k]; L.teman.push(k); return true; }
export function kopFarg(L, k) { if (L.agt['r-' + k] || L.guld < RALFARG[k][1]) return false; L.guld -= RALFARG[k][1]; L.agt['r-' + k] = 1; return true; }
export const VAXLA = 10; export const vaxlat = (L) => Math.round(Math.max(300, (L.takt || 0) * 3.5) / 50) * 50;
export function vaxla(L) { if (L.guld < VAXLA) return 0; const n = vaxlat(L); L.guld -= VAXLA; L.mynt += n; return n; }

// ---------- det man köper för riktiga pengar ----------
export function ge(L, k) {
  const g = (mynt, guld) => { L.mynt += mynt; L.guld += guld; };
  if (k === 'liten') g(0, 50); if (k === 'mellan') g(0, 300); if (k === 'stor') g(0, 700); if (k === 'startpaket' && !L.agt.startpaket) { g(4000, 60); if (!L.teman.includes('katt')) L.teman.push('katt'); }
  if (k === 'nattvakt') L.agt.nattvakt = 1; if (k === 'grundare' && !L.agt.grundare) { g(0, 500); for (const t in TEMAPRIS) if (!L.teman.includes(t)) L.teman.push(t); for (const f in RALFARG) L.agt['r-' + f] = 1; L.agt.nattvakt = 1; } if (['startpaket', 'nattvakt', 'grundare'].includes(k)) L.agt[k] = 1;
}
export const spanningsmatt = (R) => ({ kmh: Math.round(R.kmh), m: Math.round(R.hojdM), g: Math.round(R.gmax * 10) / 10, langd: Math.round(R.L * METER) });
