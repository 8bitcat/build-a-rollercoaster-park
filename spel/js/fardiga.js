// Färdiga små bergbanor: ställs ut i ett stycke. Formen är sparad relativt stationen (framåt, åt höger),
// så att de går att vrida. Egna banor ger mer, men de här kostar lite och fyller parken från början.
import * as Bana from './bana.js';
const oval = (b, l0, l1, n = 44) => { const ut = [], r = b / 2, k = 4.4; for (let i = 0; i <= n; i++) { const u = i / n; if (u < .32) { const a = u / .32 * Math.PI; ut.push([l1 + Math.sin(a) * r, -r + Math.cos(a) * r]); } else if (u < .68) ut.push([l1 + (l0 - l1) * (u - .32) / .36, -b]); else { const a = (u - .68) / .32 * Math.PI; ut.push([l0 - Math.sin(a) * r, -r - Math.cos(a) * r]); } } void k; return ut; };
const slinga = (P) => { const ut = []; for (let i = 0; i < P.length - 1; i++) { const q = (j) => P[Math.max(0, Math.min(P.length - 1, j))], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, f = (n) => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3); ut.push([f(0), f(1)]); } } ut.push(P[P.length - 1]); return ut; };
// form = streck, topp = första backen, tar = biljetten
export const FARDIGA = {
  larv: { typ: 'stal', form: oval(7.6, -4.6, 4.6), topp: 2.6, pris: 1400, tar: 5, bilar: 5, farg: 0x3f8f5b, vagnfarg: 0x7cc25a, tema: 'larv' },
  barn: { typ: 'stal', form: slinga([[4.6, 0], [9, -1], [11, -5], [8.5, -9], [3, -8.4], [-1, -11.4], [-6, -12.6], [-10, -9.6], [-10.4, -4], [-8, -.8], [-4.6, 0]]), topp: 3.6, pris: 9000, tar: 8, bilar: 4, farg: 0xf5b72e, vagnfarg: 0x4aa3c9, tema: 'anka' },
  mus: { typ: 'stal', form: slinga([[4.6, 0], [9, -1], [11, -5.4], [7.5, -9], [1, -8.6], [-4, -5.4], [-9, -6], [-11.6, -10.4], [-9, -14.4], [-3, -14.6], [3, -12.4], [6.6, -15.4], [5, -19], [-1, -19.6], [-9, -19.2], [-14.4, -15], [-15, -7], [-12.4, -1.8], [-8, -.2], [-4.6, 0]]), topp: 5.4, pris: 55000, tar: 13, bilar: 2, farg: 0xf08a9b, vagnfarg: 0x8b93a6, tema: 'mus' },
  lilltra: { typ: 'tra', form: slinga([[4.6, 0], [13, -.6], [19, -3.4], [20.4, -8], [16, -11.6], [8, -11], [0, -11.6], [-8, -11], [-13, -9], [-13.4, -4], [-9.6, -.8], [-4.6, 0]]), topp: 6.4, pris: 130000, tar: 18, bilar: 5, farg: 0xe2432f, vagnfarg: 0xf5b72e, tema: '' },
};
const minne = new Map();
// banan på plats: höjderna räknas en gång per vridning och sparas
export function fardig(typ, st) {
  const D = FARDIGA[typ], k = typ + (st.r & 3), b = { st, streck: D.form.map(([f, h]) => Bana.statPunkt(st, f, h)), typ: D.typ, h: [], delar: [], bilar: D.bilar, tak: Bana.TAK0 }; Bana.satPlan(b);
  if (minne.has(k)) { const q = minne.get(k); b.h = q.h.slice(); b.streck = q.lok.map(([f, h]) => Bana.statPunkt(st, f, h)); Bana.satPlan(b); }
  else { const n = Bana.nyBana(st, b.streck, D.typ, D.topp, Bana.TAK0); Object.assign(b, { h: n.h, streck: n.streck, delar: n.delar }); b.bilar = D.bilar; Bana.satPlan(b); const { dx, dz, hx, hz } = Bana.statRikt(st); minne.set(k, { h: b.h.slice(), lok: b.streck.map(([x, z]) => [(x - st.x) * dx + (z - st.z) * dz, (x - st.x) * hx + (z - st.z) * hz]) }); }
  return Object.assign(b, { fardig: typ, farg: D.farg, vagnfarg: D.vagnfarg, tema: D.tema, biljett: D.tar, bilar: D.bilar });
}
// hur mycket mark banan tar, i rutor runt stationen
export function matt(typ) { const p = FARDIGA[typ].form, f = p.map((q) => q[0]), h = p.map((q) => q[1]); return { f0: Math.min(...f), f1: Math.max(...f), h0: Math.min(...h), h1: 2 }; }
