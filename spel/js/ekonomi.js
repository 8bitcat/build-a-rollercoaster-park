// Ekonomin: vad allt kostar, när det låses upp, uppdragen och bortalönen. Inget här känner till skärmen.
// Balansagenten kör den här filen tillsammans med park.js. Alla siffror som går att trimma står här.

import { FARDIGA } from './fardiga.js';
export { FARDIGA };
export const START = 4200;
// b×h = rutor. tar = vad gästen betalar. behov = vad den stillar. plats = antal gäster per varv. mat = lämnar skräp efter sig.
export const SAKER = {
  glass: { b: 1, h: 1, pris: 180, tar: 4, behov: 'hunger', tid: 3, mat: 1, grupp: 'stand' },
  lask: { b: 1, h: 1, pris: 240, tar: 4, behov: 'torst', tid: 2, mat: 1, grupp: 'stand' },
  popcorn: { b: 1, h: 1, pris: 260, tar: 5, behov: 'hunger', tid: 3, mat: 1, grupp: 'stand' },
  ringkast: { b: 2, h: 1, pris: 1300, tar: 6, behov: 'lust', tid: 6, plats: 3, grupp: 'stand' },
  korv: { b: 2, h: 1, pris: 4200, tar: 9, behov: 'hunger', tid: 4, mat: 1, plats: 3, grupp: 'stand' },
  styrka: { b: 1, h: 1, pris: 9000, tar: 9, behov: 'lust', tid: 4, plats: 1, grupp: 'stand' },
  socker: { b: 1, h: 1, pris: 26000, tar: 11, behov: 'hunger', tid: 3, mat: 1, grupp: 'stand' },
  foto: { b: 2, h: 1, pris: 48000, tar: 15, behov: 'lust', tid: 4, plats: 2, grupp: 'stand' },
  hattar: { b: 1, h: 1, pris: 110000, tar: 19, behov: 'lust', tid: 4, grupp: 'stand' },
  ballong: { b: 1, h: 1, pris: 9000, tar: 7, behov: 'lust', tid: 2, grupp: 'stand' },
  toalett: { b: 2, h: 2, pris: 1800, tar: 1, behov: 'nodig', tid: 5, plats: 4, grupp: 'stand' },
  karusell: { b: 3, h: 3, pris: 1600, tar: 5, behov: 'lek', tid: 14, plats: 8, skrack: 1.5, grupp: 'aktur' },
  koppar: { b: 3, h: 3, pris: 7000, tar: 7, behov: 'lek', tid: 13, plats: 8, skrack: 3, grupp: 'aktur' },
  skepp: { b: 4, h: 2, pris: 19000, tar: 9, behov: 'lek', tid: 16, plats: 8, skrack: 5, grupp: 'aktur' },
  hjul: { b: 4, h: 2, pris: 34000, tar: 10, behov: 'lek', tid: 22, plats: 12, skrack: 4, grupp: 'aktur' },
  gungor: { b: 3, h: 3, pris: 70000, tar: 12, behov: 'lek', tid: 15, plats: 10, skrack: 6, grupp: 'aktur' },
  fritt: { b: 3, h: 3, pris: 150000, tar: 18, behov: 'lek', tid: 13, plats: 8, skrack: 8.5, grupp: 'aktur' },
  bank: { b: 1, h: 1, pris: 40, behov: 'trott', tid: 6, plats: 2, grupp: 'pynt' },
  korg: { b: 1, h: 1, pris: 35, fint: .5, grupp: 'pynt' },
  lykta: { b: 1, h: 1, pris: 30, fint: 2, grupp: 'pynt' },
  rabatt: { b: 1, h: 1, pris: 25, fint: 3, grupp: 'pynt' },
  trad: { b: 1, h: 1, pris: 20, fint: 2, grupp: 'pynt' },
  buske: { b: 1, h: 1, pris: 60, fint: 4, grupp: 'pynt' },
  flagga: { b: 1, h: 1, pris: 120, fint: 5, grupp: 'pynt' },
  fontan: { b: 2, h: 2, pris: 2400, fint: 12, grupp: 'pynt' },
  klocka: { b: 2, h: 2, pris: 30000, fint: 40, grupp: 'pynt' },
  staty: { b: 2, h: 2, pris: 90000, fint: 90, grupp: 'pynt' },
};
// Rummen ritar spelaren själv, ruta för ruta. disk = möbeln som måste finnas, plats = möbeln gästen använder.
export const RUM = {
  kafe: { ruta: 45, disk: 'disk', plats: 'bord', tar: 11, behov: 'hunger', tid: 9, mobler: ['disk', 'bord', 'vaxt'] },
  butik: { ruta: 70, disk: 'kassa', plats: 'hylla', tar: 16, behov: 'lust', tid: 5, mobler: ['kassa', 'hylla', 'vaxt'] },
  picknick: { ruta: 12, plats: 'filt', tar: 0, behov: 'trott', tid: 12, oppet: 1, mobler: ['filt', 'parasoll'] },
};
export const MOBLER = { disk: { pris: 150, max: 1 }, bord: { pris: 90, platser: 2 }, vaxt: { pris: 30, fint: 2 }, kassa: { pris: 220, max: 1 }, hylla: { pris: 160, platser: 2 }, filt: { pris: 40, platser: 2 }, parasoll: { pris: 70, fint: 3 } };
export const PERSONAL = { stadare: { pris: 600, okar: 1.9, max: 5 }, mekaniker: { pris: 1400, okar: 2, max: 4 } };
export const MARK = { norr: { pris: 16000, rutor: 16 }, vast: { pris: 90000, rutor: 8 }, ost: { pris: 220000, rutor: 8 } };
export const TAG = [0, 5000, 60000];   // andra och tredje tåget på en bana
// Forskningen: säkerhetsbyglarna. plus/minus/sid = kraften gästerna tål, hojd = högsta backen som går att rita (rutor).
export const SELE = [
  { k: 'kna', plus: 4, minus: -1.2, sid: 1.8, hojd: 13, pris: 0, niva: 1 }, { k: 'axel', plus: 5, minus: -1.8, sid: 2.4, hojd: 15, pris: 1500, niva: 4 }, { k: 'balte', plus: 6.2, minus: -2.5, sid: 3.2, hojd: 18, pris: 14000, niva: 9 },
  { k: 'drakt', plus: 7.6, minus: -3.4, sid: 4.2, hojd: 21, pris: 60000, niva: 15 }, { k: 'astro', plus: 9.5, minus: -4.5, sid: 5.5, hojd: 25, pris: 160000, niva: 21 },
];
// Belöningen när spelaren själv klarar en bana som är för vild för gästerna. Störst första gången.
export const overlevnad = (R, forst) => { const e = Math.max(...R.over.map((z) => z.e)), n = R.over.length; return Math.round((forst ? 250 + e * 700 + n * 40 : 40 + e * 90) / 10) * 10; };
export const FARGER = [['rod', 0xe2432f], ['himmel', 0x4aa3c9], ['senap', 0xf5b72e], ['gron', 0x3f8f5b], ['plommon', 0x5a2a4d], ['rosa', 0xf08a9b]];

// Nivå → det som låses upp. Något nytt på varje nivå.
export const UPPLAS = {
  2: ['stal', 'loop'], 3: ['larv', 'lask'], 4: ['axel', 'karusell', 'korg'], 5: ['popcorn', 'stadare'], 6: ['kafe', 'skruv'], 7: ['ringkast', 'tag'], 8: ['barn', 'buske'], 9: ['balte', 'mekaniker', 'vatten'], 10: ['koppar', 'tunnel'], 11: ['norr', 'korv'],
  12: ['toalett'], 13: ['butik', 'styrka'], 14: ['raket', 'skepp'], 15: ['drakt', 'farg'], 16: ['fontan', 'picknick', 'kobra'], 17: ['mus', 'socker'], 18: ['hjul', 'flagga'], 19: ['vast'], 20: ['strand', 'ballong', 'foto'], 21: ['astro', 'tag3'], 22: ['gungor'], 23: ['lilltra', 'klocka'], 24: ['ost'], 25: ['hattar'], 26: ['fritt'], 27: ['staty'],
};
export const NIVAER = 27, KRAV = {}; for (const n in UPPLAS) for (const k of UPPLAS[n]) KRAV[k] = +n;
export const kravFor = (k) => KRAV[k] || 1;
export const upplast = (L, k) => (L.niva || 1) >= kravFor(k);
// poäng till nästa nivå
export const troskel = (n) => Math.round(26 * n ** 1.76 / 2) * 2;
export const personalPris = (L, k) => Math.round(PERSONAL[k].pris * PERSONAL[k].okar ** L.personal[k] / 50) * 50;
// Uppgraderingar: allt som tar betalt går att göra finare i tio nivåer. Varje nivå ger mer per gäst och lockar fler.
export const UPPG = { max: 10, mer: .15, drag: .07 };
export const nivaF = (o) => 1 + ((o.ng || 1) - 1) * UPPG.mer, dragF = (o) => 1 + ((o.ng || 1) - 1) * UPPG.drag;
export const vardet = (o) => (o.st ? (o.fardig ? FARDIGA[o.fardig].pris : 500 + (o.betalt || 0) * .8) : o.rutor ? o.rutor.length * RUM[o.typ].ruta + o.mobler.reduce((s, m) => s + MOBLER[m.typ].pris, 0) : SAKER[o.typ].pris);
export const uppgPris = (o) => Math.round(Math.max(120, vardet(o) * .55) * 1.6 ** ((o.ng || 1) - 1) / 10) * 10;
export const banornasTak = (L) => 2 + Math.floor((L.niva || 1) / 4);

// Uppdragen: tre åt gången. De första lär ut spelet, sedan fylls det på med större och större mål.
// mat(p) = hur långt spelaren har kommit, n = målet.
const max = (p, f) => p.L.banor.reduce((m, b) => (b.provad && !b.fardig && !b.R.over.length ? Math.max(m, f(b)) : m), 0), antal = (p, typ) => p.L.saker.filter((s) => s.typ === typ).length, har = (p, d) => p.L.banor.filter((b) => b.provad && !b.fardig && !b.R.over.length && b.delar.some((q) => q.typ === d)).length;
const rumKlara = (p, typ) => p.L.rum.filter((r) => r.typ === typ && r.klart).length;
export const MATT = {
  fardig: (p) => p.L.banor.filter((b) => b.fardig).length, uppgr: (p) => [...p.L.banor, ...p.L.saker, ...p.L.rum].reduce((n, o) => n + (o.ng || 1) - 1, 0), oppna: (p) => p.L.banor.filter((b) => !b.fardig && b.oppen && b.ansluten).length, gaster: (p) => p.gaster.length, akt: (p) => p.L.akt, egna: (p) => p.L.egna, tjanat: (p) => p.L.tjanat,
  fart: (p) => max(p, (b) => Math.round(b.R.kmh)), hojd: (p) => max(p, (b) => Math.round(b.R.hojdM)), luft: (p) => max(p, (b) => b.R.luft), spanning: (p) => max(p, (b) => b.R.spanning), langd: (p) => max(p, (b) => Math.round(b.R.langdM)),
  loop: (p) => har(p, 'loop'), skruv: (p) => har(p, 'skruv'), tunnel: (p) => har(p, 'tunnel'), raket: (p) => har(p, 'raket'), pynt: (p) => p.L.saker.filter((s) => SAKER[s.typ].grupp === 'pynt').length - 24, mat: (p) => ['glass', 'lask', 'popcorn', 'korv', 'socker'].reduce((n, k) => n + antal(p, k), 0), spel: (p) => antal(p, 'ringkast') + antal(p, 'styrka'), aktur: (p) => p.L.saker.filter((s) => SAKER[s.typ].grupp === 'aktur').length,
  kafe: (p) => rumKlara(p, 'kafe'), butik: (p) => rumKlara(p, 'butik'), picknick: (p) => rumKlara(p, 'picknick'), stadare: (p) => p.L.personal.stadare, mekaniker: (p) => p.L.personal.mekaniker, stad: (p) => p.L.stadat, lagat: (p) => p.L.lagat, krock: (p) => p.L.krock || 0, overlevt: (p) => p.L.overlevt || 0, sele: (p) => p.L.sele || 0, betyg: (p) => Math.round(p.betyg * 10) / 10, tag: (p) => p.L.banor.reduce((m, b) => Math.max(m, b.tag || 1), 0), sma: (p) => p.L.smaakt,
};
// [mått, mål, mynt, poäng, kräver]
export const UPPDRAG = [
  ['oppna', 1, 250, 14], ['egna', 1, 200, 10], ['mat', 1, 150, 8], ['uppgr', 1, 200, 12], ['fardig', 1, 500, 24, 'larv'], ['akt', 40, 300, 12], ['krock', 1, 250, 12], ['pynt', 5, 150, 8], ['loop', 1, 500, 20, 'loop'], ['gaster', 25, 300, 14], ['aktur', 1, 400, 20, 'karusell'],
  ['fart', 65, 400, 20], ['sele', 1, 500, 24, 'axel'], ['overlevt', 1, 600, 26], ['stad', 10, 250, 14], ['uppgr', 4, 700, 28], ['spel', 1, 700, 30, 'ringkast'], ['stadare', 1, 400, 20, 'stadare'], ['oppna', 2, 800, 30], ['kafe', 1, 700, 34, 'kafe'], ['akt', 250, 700, 30], ['luft', 3, 600, 30], ['skruv', 1, 900, 40, 'skruv'], ['tag', 2, 900, 40, 'tag'], ['spanning', 6, 900, 40],
  ['aktur', 2, 1000, 46, 'koppar'], ['mekaniker', 1, 900, 46, 'mekaniker'], ['betyg', 4, 1000, 50], ['sele', 2, 1500, 60, 'balte'], ['tunnel', 1, 1100, 54, 'tunnel'], ['fardig', 2, 1600, 64, 'barn'], ['uppgr', 10, 2000, 70], ['mat', 4, 1500, 60, 'korv'], ['gaster', 60, 1200, 60], ['hojd', 25, 1400, 60], ['butik', 1, 1800, 80, 'butik'], ['oppna', 3, 2200, 90], ['raket', 1, 2000, 90, 'raket'],
  ['akt', 1200, 2400, 100], ['picknick', 1, 1500, 90, 'picknick'], ['fart', 85, 2600, 110], ['aktur', 3, 3200, 130, 'hjul'], ['langd', 500, 3000, 120], ['spanning', 8, 3600, 140], ['oppna', 4, 4500, 160], ['uppgr', 25, 5000, 170], ['fardig', 3, 6000, 170, 'mus'], ['gaster', 100, 4500, 170], ['betyg', 4.5, 5000, 180],
];
const VIDARE = [['akt', 900], ['tjanat', 22000], ['sma', 350], ['stad', 90], ['egna', 6]];
export function uppdrag(L, i) { if (i < UPPDRAG.length) { const [m, n, mynt, xp, krav] = UPPDRAG[i]; return { i, m, n, mynt, xp, krav }; } const k = i - UPPDRAG.length, [m, n] = VIDARE[k % VIDARE.length], v = 1 + Math.floor(k / VIDARE.length); return { i, m, n, mynt: 3500 + v * 900, xp: 120 + v * 30, fran: 1 }; }
// tre aktiva: de tidigaste som går att göra
export function aktiva(p) {
  const L = p.L; L.uppdrag ||= []; for (let i = 0, varv = 0; L.uppdrag.length < 3 && varv < 400; i++, varv++) { if (L.gjorda.includes(i) || L.uppdrag.some((u) => u.i === i)) continue; const u = uppdrag(L, i); if (u.krav && !upplast(L, u.krav)) continue; if (L.uppdrag.some((q) => uppdrag(L, q.i).m === u.m)) continue; L.uppdrag.push({ i, bas: u.fran ? MATT[u.m](p) : 0 }); }
  return L.uppdrag.map((q) => { const u = uppdrag(L, q.i), nu = Math.max(0, MATT[u.m](p) - q.bas); return { ...u, nu: Math.min(u.n, nu), klar: nu >= u.n }; });
}
export function hamta(p, i) { const u = aktiva(p).find((q) => q.i === i); if (!u?.klar) return null; const L = p.L; L.uppdrag = L.uppdrag.filter((q) => q.i !== i); L.gjorda.push(i); p.L.mynt += u.mynt; p.L.tjanat += u.mynt; p.poang(u.xp); aktiva(p); return u; }

// Bortalönen: en tiondel av parkens takt, högst två timmar.
export const BORTA = { max: 7200, andel: .1, minst: 120 };
export const borta = (L, sek) => (sek < BORTA.minst ? 0 : Math.round((L.takt || 0) / 60 * Math.min(BORTA.max, sek) * BORTA.andel * (L.agt?.nattvakt ? 2 : 1)));
