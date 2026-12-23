// Modellerna: rundade former med hörnfärger, byggda i kod. Byts detaljnivån räcker det att byta den här filen.
import { tid, PLATS } from './arstid.js';
import * as T from '../vendor/three.module.js';
import { statPunkt, statRikt, lagePa } from './bana.js';
export const F = { gradde: 0xfff1d6, rod: 0xe2432f, senap: 0xf5b72e, plommon: 0x5a2a4d, gron: 0x3f8f5b, himmel: 0x4aa3c9, rosa: 0xf08a9b, tra: 0xffe8bd, tramork: 0xb98452, brun: 0x7a4a2c, massing: 0xe0a83c, stal: 0x8b93a6, natt: 0x32223d, sten: 0xa89a90, koppar: 0xc8683a };
const c1 = new T.Color(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), Q = new T.Quaternion(), M4 = new T.Matrix4(), YU = new T.Vector3(0, 1, 0);
export const mattMat = new T.MeshLambertMaterial({ vertexColors: true });
export const lackMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .08 });
export const dubbel = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });

const cache = new Map();
function rundLada(n = 3) { // enhetslåda där hörnen rundas när den läggs ut
  if (!cache.has('r' + n)) cache.set('r' + n, new T.BoxGeometry(2, 2, 2, n, n, n)); return cache.get('r' + n);
}
const enhet = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export class Form {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  lagg(g, m, farg, fn) { const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, nm = new T.Matrix3().getNormalMatrix(m); c1.set(farg); for (let i = 0; i < P.count; i++) { v1.fromBufferAttribute(P, i); v2.fromBufferAttribute(N, i); if (fn) fn(v1, v2); v1.applyMatrix4(m); v2.applyMatrix3(nm).normalize(); this.p.push(v1.x, v1.y, v1.z); this.n.push(v2.x, v2.y, v2.z); this.c.push(c1.r, c1.g, c1.b); } const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.i.push(b + I.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(b + i); return this; }
  m(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) { return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(s, s, s)); }
  // rundad låda med mitten i (x,y,z)
  lada(x, y, z, b, h, d, farg, r = .06, rot = 0, rx = 0, rz = 0, n = 3) { const hb = b / 2, hh = h / 2, hd = d / 2; r = Math.min(r, hb, hh, hd); const k = 1 / n * 2; return this.lagg(rundLada(n), this.m(x, y, z, rot, rx, rz), farg, (p, q) => { const e = (v, H) => (v === 0 ? 0 : Math.abs(v) > 1 - k * .5 ? Math.sign(v) * H : (v / (1 - k)) * (H - r)); const X = e(p.x, hb), Y = e(p.y, hh), Z = e(p.z, hd), ix = Math.max(-(hb - r), Math.min(hb - r, X)), iy = Math.max(-(hh - r), Math.min(hh - r, Y)), iz = Math.max(-(hd - r), Math.min(hd - r, Z)); q.set(X - ix, Y - iy, Z - iz); if (q.lengthSq() < 1e-9) q.set(p.x, p.y, p.z); q.normalize(); p.set(ix + q.x * r, iy + q.y * r, iz + q.z * r); }); }
  cyl(x, y, z, r1, r2, h, farg, n = 14, rx = 0, rz = 0, ry = 0) { return this.lagg(enhet(`c${r1},${r2},${h},${n}`, () => new T.CylinderGeometry(r1, r2, h, n)), this.m(x, y, z, ry, rx, rz), farg); }
  klot(x, y, z, r, farg, sx = 1, sy = 1, sz = 1, n = 12) { return this.lagg(enhet('k' + n, () => new T.SphereGeometry(1, n, Math.max(6, n * .7 | 0))), new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(r * sx, r * sy, r * sz)), farg); }
  ring(x, y, z, r, t, farg, rx = 0, ry = 0, n = 20, bage = Math.PI * 2) { return this.lagg(enhet(`t${r},${t},${n},${bage}`, () => new T.TorusGeometry(r, t, 8, n, bage)), this.m(x, y, z, ry, rx), farg); }
  // balk mellan två punkter
  balk(a, b, tj, farg, n = 4, tj2 = tj) { v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v1.length(); if (l < .01) return this; Q.setFromUnitVectors(YU, v1.normalize()); M4.compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, new T.Vector3(tj, l, tj2)); return this.lagg(enhet('b' + n, () => (n === 4 ? new T.BoxGeometry(1, 1, 1) : new T.CylinderGeometry(.5, .5, 1, n, 1, true))), M4.clone(), farg); }
  yta(a, b, c, d, farg, nx = 0, ny = 1, nz = 0) { const i = this.p.length / 3; c1.set(farg); for (const q of [a, b, c, d]) { this.p.push(...q); this.n.push(nx, ny, nz); this.c.push(c1.r, c1.g, c1.b); } this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
  nat(mat = mattMat, skugga = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = skugga; m.receiveShadow = true; return m; }
}

// ---------- rälsen ----------
function slang(f, R, i0, i1, sidled, upp, rad, farg, k = 7, steg = 1, fargFn) {
  const bas = f.p.length / 3; let rader = 0; const c = new T.Color(farg);
  for (let i = i0; i <= i1; i += steg) {
    const j = ((i % R.M) + R.M) % R.M, t = R.T[j], u = R.U[j], hx = t[1] * u[2] - t[2] * u[1], hy = t[2] * u[0] - t[0] * u[2], hz = t[0] * u[1] - t[1] * u[0], X = R.X[j] + hx * sidled + u[0] * upp, Y = R.Y[j] + hy * sidled + u[1] * upp, Z = R.Z[j] + hz * sidled + u[2] * upp; if (fargFn) c.set(fargFn(j));
    for (let q = 0; q < k; q++) { const a = q / k * 6.2832, ca = Math.cos(a), sa = Math.sin(a), nx = hx * ca + u[0] * sa, ny = hy * ca + u[1] * sa, nz = hz * ca + u[2] * sa; f.p.push(X + nx * rad, Y + ny * rad, Z + nz * rad); f.n.push(nx, ny, nz); f.c.push(c.r, c.g, c.b); } rader++;
  }
  for (let r = 0; r < rader - 1; r++) for (let q = 0; q < k; q++) { const a = bas + r * k + q, b = bas + r * k + (q + 1) % k; f.i.push(a, b, a + k, b, b + k, a + k); }
}
const FART = [[0, 0x3f7fd0], [.35, 0x43b58a], [.65, 0xf5c13a], [1, 0xe2432f]];
export function fartFarg(v) { v = Math.max(0, Math.min(1, v)); for (let i = 1; i < FART.length; i++) if (v <= FART[i][0]) { const [a, x] = FART[i - 1], [b, y] = FART[i]; return new T.Color(x).lerp(new T.Color(y), (v - a) / (b - a)); } return new T.Color(FART[3][1]); }
const pkt = (R, i, s, u) => { const j = ((i % R.M) + R.M) % R.M, t = R.T[j], w = R.U[j]; return [R.X[j] + (t[1] * w[2] - t[2] * w[1]) * s + w[0] * u, R.Y[j] + (t[2] * w[0] - t[0] * w[2]) * s + w[1] * u, R.Z[j] + (t[0] * w[1] - t[1] * w[0]) * s + w[2] * u]; };
export function gorRals(b, R, { ritar = false, visaOver = false, upptagen = () => false } = {}) {
  const f = new Form(), g = new T.Group(), tra = b.typ === 'tra', ral = b.farg ?? (tra ? F.rod : F.himmel), M = R.M, vmax = 9.5;
  const bas = tra ? F.tra : b.farg2 ?? F.gradde;
  if (tra) { slang(f, R, 0, M, -.27, 0, .045, ral, 6); slang(f, R, 0, M, .27, 0, .045, ral, 6); slang(f, R, 0, M, -.3, -.12, .075, F.tramork, 4); slang(f, R, 0, M, .3, -.12, .075, F.tramork, 4); }
  else { slang(f, R, 0, M, -.27, 0, .055, ral, 8); slang(f, R, 0, M, .27, 0, .055, ral, 8); slang(f, R, 0, M, 0, -.3, .11, bas, 9); }
  const st = Math.max(1, Math.round((tra ? .4 : .6) / R.ds)); for (let i = 0; i < M; i += st) { if (tra) f.balk(pkt(R, i, -.46, -.1), pkt(R, i, .46, -.1), .1, bas, 4, .07); else { f.balk(pkt(R, i, -.27, 0), pkt(R, i, 0, -.28), .07, ral, 4); f.balk(pkt(R, i, .27, 0), pkt(R, i, 0, -.28), .07, ral, 4); } }
  // kedja, raket och broms mellan rälerna
  for (let i = 0; i < M; i += 2) { const z = R.zon[i]; if (z === 1 && i % 4 === 0) f.balk(pkt(R, i, 0, -.03), pkt(R, i + 3, 0, -.03), .09, F.natt, 4, .05); if (z === 2 && i % 4 === 0) { f.balk(pkt(R, i, -.2, -.02), pkt(R, i + 2, 0, -.02), .07, F.senap); f.balk(pkt(R, i, .2, -.02), pkt(R, i + 2, 0, -.02), .07, F.senap); } if ((z === 3 || z === 5) && i % 3 === 0) { f.balk(pkt(R, i, -.1, .02), pkt(R, i + 2, -.1, .02), .05, F.rod); f.balk(pkt(R, i, .1, .02), pkt(R, i + 2, .1, .02), .05, F.rod); } }
  // stöden växer upp från marken, men aldrig genom en annan räls eller en väg
  const under = (i, x, y, z) => { for (let j = 0; j < M; j += 3) if (R.Y[j] < y - .6 && Math.abs(R.X[j] - x) < .75 && Math.abs(R.Z[j] - z) < .75) return true; return upptagen(Math.floor(x), Math.floor(z)); };
  const dst = Math.round((tra ? 1.2 : 2.6) / R.ds); for (let i = 0; i < M; i += dst) {
    if (R.zon[i] === 4 || R.U[i][1] < .25) continue; const a = pkt(R, i, 0, tra ? -.18 : -.34); if (a[1] < .15) continue;
    if (!tra) { if (R.fast[i] && a[1] > 2.5) continue; if (under(i, ...a)) continue; f.balk([a[0], 0, a[2]], a, .19, bas, 9); f.cyl(a[0], .05, a[2], .24, .28, .1, F.sten, 10); if (a[1] > 4) { const t = R.T[i], h = Math.hypot(t[0], t[2]) || 1, sx = -t[2] / h, sz = t[0] / h, w = a[1] * .2; for (const q of [-1, 1]) if (!upptagen(Math.floor(a[0] + sx * w * q), Math.floor(a[2] + sz * w * q))) f.balk([a[0] + sx * w * q, 0, a[2] + sz * w * q], [a[0], a[1] * .72, a[2]], .13, bas, 7); } continue; }
    const t = R.T[i], h = Math.hypot(t[0], t[2]) || 1, sx = -t[2] / h, sz = t[0] / h, L = pkt(R, i, -.36, -.15), H = pkt(R, i, .36, -.15), n = Math.max(1, Math.round(a[1] / 1.5)), ben = [];
    for (const [q, top] of [[-1, L], [1, H]]) { const w = .36 + a[1] * .07, fx = a[0] + sx * w * q, fz = a[2] + sz * w * q; if (under(i, fx, a[1], fz)) { ben.push(null); continue; } f.balk([fx, 0, fz], top, .11, bas); ben.push([[fx, 0, fz], top]); }
    if (ben[0] && ben[1]) for (let k = 0; k < n; k++) { const P = (e, u) => [0, 1, 2].map((d) => e[0][d] + (e[1][d] - e[0][d]) * u), u0 = k / n, u1 = (k + 1) / n; f.balk(P(ben[0], u1), P(ben[1], u1), .07, F.gradde); f.balk(P(ben[k & 1], u0), P(ben[1 - (k & 1)], u1), .055, F.gradde); }
    const nx = (i + dst) % M; if (R.zon[nx] !== 4 && R.Y[nx] > 1.2 && a[1] > 1.2 && ben[1] && R.U[nx][1] > .25) { const a2 = pkt(R, nx, 0, -.18), t2 = R.T[nx], h2 = Math.hypot(t2[0], t2[2]) || 1; for (let y = 1.3; y < Math.min(a[1], a2[1]) - .4; y += 1.5) for (const q of [-1, 1]) { const w1 = .36 + (a[1] - y) * .07, w2 = .36 + (a2[1] - y) * .07, A = [a[0] + sx * w1 * q, y, a[2] + sz * w1 * q], C = [a2[0] - t2[2] / h2 * w2 * q, y, a2[2] + t2[0] / h2 * w2 * q]; if (!under(i, C[0], y + .6, C[2]) && !under(i, A[0], y + .6, A[2])) f.balk(A, C, .06, F.tramork); } }
  }
  // tunnlar: valv av rundsten
  for (const d of R.delar) if (d.typ === 'tunnel') { let i = 0; while (i < M && R.S[i] < d.s) i++; for (; i < M && R.S[i] < d.s + d.D.langd; i += 2) { const t = R.T[i], h = Math.hypot(t[0], t[2]) || 1, sx = -t[2] / h, sz = t[0] / h, kant = R.S[i] < d.s + .4 || R.S[i + 2] >= d.s + d.D.langd; for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI, rr = kant ? 1.02 : .95, x = Math.cos(a) * rr, y = Math.sin(a) * rr * 1.15 - .1; f.lada(R.X[i] + sx * x, R.Y[i] + y, R.Z[i] + sz * x, .34, .34, .46, kant ? F.senap : (k + (i >> 1)) & 1 ? 0x8c6f86 : 0x7a5f78, .1, Math.atan2(t[0], t[2]), 0, 0); } } }
  // vattnet: en grund damm under rälsen med stenkant
  for (const d of R.delar) if (d.typ === 'vatten') {
    const i0 = R.zon.indexOf(6, R.S.findIndex((s) => s >= d.s)); if (i0 < 0) continue; let i1 = i0; while (i1 < M && R.zon[i1] === 6) i1++; const n = i1 - i0, c = new T.Color(), bas = f.p.length / 3, sten = [], W = [-1, -.94, -.5, 0, .5, .94, 1];
    for (let i = i0; i <= i1; i++) { const t = R.T[i % M], h = Math.hypot(t[0], t[2]) || 1, u = Math.abs((i - i0) / n * 2 - 1), w = .78 * Math.sqrt(Math.max(.02, 1 - u ** 6)); W.forEach((q, k) => { f.p.push(R.X[i % M] - t[2] / h * w * q, .1, R.Z[i % M] + t[0] / h * w * q); f.n.push(0, 1, 0); c.set(k % 6 === 0 ? 0xd9f4fa : (i >> 2) % 3 === 0 && k % 2 ? 0x8fdcef : 0x4fb9dc); f.c.push(c.r, c.g, c.b); }); if (i < i1) for (let k = 0; k < 6; k++) { const a = bas + (i - i0) * 7 + k; f.i.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); } if (i % 2 === 0) sten.push(() => { for (const q of [-1, 1]) f.lada(R.X[i % M] - t[2] / h * (w + .06) * q, .08, R.Z[i % M] + t[0] / h * (w + .06) * q, .2, .2, .4, (i >> 1) & 1 ? F.gradde : F.sten, .07, Math.atan2(t[0], t[2])); }); } for (const q of sten) q();
    for (const i of [i0, i1]) { const t = R.T[i % M], h = Math.hypot(t[0], t[2]) || 1; for (const q of [-.1, .1]) f.lada(R.X[i % M] - t[2] / h * q, .08, R.Z[i % M] + t[0] / h * q, .24, .2, .2, F.sten, .07, Math.atan2(t[0], t[2])); }
  }
  const m = f.nat(tra ? mattMat : lackMat); g.add(m);
  if (ritar) { const q = new Form(), n = (i) => fartFarg(R.V[i] / vmax); slang(q, R, 0, M, 0, .06, .16, 0xffffff, 6, 1, n); const e = new T.Mesh(q.geo(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false })); e.renderOrder = 3; g.add(e); g.fart = e; }
  if (ritar || visaOver) for (const z of R.over) { const q = new Form(); slang(q, R, z.i0 - 2, z.i1 + 2, 0, .05, .3, 0xff3b24, 8); const e = new T.Mesh(q.geo(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .62, depthWrite: false })); e.renderOrder = 4; g.add(e); (g.over ||= []).push(e); }
  return g;
}

// ---------- tåget: en djupröd vagn med mässing och gräddvit rand, framåt är -Z ----------
export function gorVagn(nos, farg = F.rod, sele = 0) {
  const f = new Form(), L = .86; f.lada(0, .08, 0, .5, .1, L * .92, F.natt, .04);
  for (const x of [-.27, .27]) for (const z of [-.26, .26]) { f.cyl(x, .04, z, .085, .085, .07, F.stal, 12, 0, Math.PI / 2); f.cyl(x * 1.14, .04, z, .035, .035, .06, F.massing, 8, 0, Math.PI / 2); }
  f.lada(0, .19, .02, .7, .16, L * .94, farg, .07); for (const x of [-.32, .32]) { f.lada(x, .32, .05, .1, .26, L * .82, farg, .05); f.lada(x * 1.13, .27, .04, .03, .055, L * .78, F.gradde, .015); f.lada(x, .455, .05, .115, .035, L * .8, F.massing, .017); }
  f.lada(0, .38, .4, .68, .4, .1, farg, .05); f.lada(0, .3, .16, .56, .1, .34, F.plommon, .04); f.lada(0, .5, .3, .56, .36, .1, F.plommon, .05); f.lada(0, .5, .245, .03, .3, .04, F.massing, .01);
  if (nos) { f.lada(0, .27, -.42, .7, .3, .22, farg, .1); f.klot(0, .27, -.5, .3, farg, 1.12, .62, .85, 16); f.klot(0, .3, -.74, .07, F.massing, 1, 1, 1, 10); for (const x of [-.2, .2]) { f.klot(x, .36, -.68, .062, 0xfff6cf, 1, 1, .7, 10); f.ring(x, .36, -.68, .066, .018, F.massing); } f.lada(0, .19, -.66, .56, .05, .22, F.gradde, .02); }
  else { f.lada(0, .32, -.36, .68, .26, .1, farg, .05); f.cyl(0, .12, -.5, .035, .035, .16, F.natt, 8, Math.PI / 2); }
  f.balk([-.26, .44, -.12], [.26, .44, -.12], .055, F.massing, 8); f.balk([-.26, .44, -.12], [-.3, .3, -.02], .04, F.massing, 6); f.balk([.26, .44, -.12], [.3, .3, -.02], .04, F.massing, 6);
  // säkerhetsbyglarna: axelbygel, bälten, nackstöd och astronautstol
  for (const x of sele ? [-.16, .16] : []) {
    if (sele === 1 || sele === 3) for (const s of [-.085, .085]) { f.balk([x + s, .72, .3], [x + s, .74, .1], .05, F.senap, 7); f.balk([x + s, .74, .1], [x + s * .8, .46, -.05], .055, F.senap, 7); f.klot(x + s, .735, .1, .032, F.senap, 1, 1, 1, 7); }
    if (sele >= 2) { for (const s of [-.07, .07]) f.balk([x + s, .66, .235], [x + s * .3, .4, .06], .03, sele === 4 ? F.himmel : F.gron, 4, .012); f.klot(x, .4, .05, .035, F.massing, 1, 1, .6, 8); }
    if (sele >= 3) f.lada(x, .78, .3, .27, .22, .12, sele === 4 ? 0xf4f6fa : F.gradde, .05);
    if (sele === 4) for (const s of [-.13, .13]) f.lada(x + s, .6, .22, .045, .5, .22, 0xf4f6fa, .02);
  }
  return f.geo();
}

// ---------- stationen ----------
export function gorStation(st, tra = true) {
  const f = new Form(), g = new T.Group(), P = (a, b, y) => { const [x, z] = statPunkt(st, a, b); return [x, y, z]; }, d = statRikt(st), ry = Math.atan2(-d.dx, -d.dz), lada = (a, b, y, bb, hh, dd, farg, r) => { const [x, , z] = P(a, b, 0); f.lada(x, y, z, bb, hh, dd, farg, r, ry); };
  lada(0, 1.02, .3, .96, .5, 6, F.tramork, .05); for (let i = 0; i < 15; i++) lada(-2.8 + i * .4, 1.02, .565, .98, .06, .36, i & 1 ? 0xe9c793 : 0xdfb981, .02); lada(0, -.62, .3, .24, .5, 6, F.tramork, .05); lada(0, -.62, .57, .28, .06, 6, 0xe9c793, .02); lada(0, .555, .61, .06, .04, 6, F.senap, .01);
  for (const a of [-2.7, 0, 2.7]) for (const b of [-.72, 1.42]) { const p = P(a, b, .5), q = P(a, b, 2.55); f.balk(p, q, .1, F.gradde, 8); f.klot(q[0], 2.58, q[2], .09, F.massing); }
  // randigt tak som buktar
  const n = 12, tk = new Form(); for (let i = 0; i < n; i++) { const a0 = -3.15 + i * 6.3 / n, a1 = a0 + 6.3 / n, farg = i & 1 ? F.gradde : F.rod; for (let k = 0; k < 8; k++) { const y = (u) => 2.6 + Math.sin(u * Math.PI) * .62, b = (u) => -.98 + u * 2.7, u0 = k / 8, u1 = (k + 1) / 8, m = Math.cos((u0 + u1) / 2 * Math.PI); tk.yta(P(a0, b(u0), y(u0)), P(a0, b(u1), y(u1)), P(a1, b(u1), y(u1)), P(a1, b(u0), y(u0)), farg, d.hx * -m * .5, .85, d.hz * -m * .5); } for (const [b, s] of [[-.98, -1], [1.72, 1]]) { const m = (a0 + a1) / 2; tk.yta(P(a0, b, 2.6), P(a1, b, 2.6), P(m + .13, b, 2.36), P(m - .13, b, 2.36), farg, d.hx * s, 0, d.hz * s); } }
  for (const a of [-3.15, 3.15]) for (let k = 1; k < 8; k++) { const y = (u) => 2.6 + Math.sin(u * Math.PI) * .62, b = (u) => -.98 + u * 2.7, u0 = k / 9, u1 = (k + 1) / 9; if (k % 2) f.klot(...P(a, b(u0), y(u0) - .02), .055, 0xffe9a8); f.balk(P(a, b(u0), y(u0) - .06), P(a, b(u1), y(u1) - .06), .06, F.massing, 5); }
  // in- och utgång: trappor, grindar och skyltar i grönt och rött
  for (const [a, farg] of [[-1.5, F.gron], [1.5, F.rod]]) { for (let k = 0; k < 3; k++) lada(a, 1.6 + k * .16, .48 - k * .16 - .06, .18, .12, .8, 0xe9c793, .03); for (const s of [-.44, .44]) { f.balk(P(a + s, 1.46, .5), P(a + s, 1.46, 1.75), .07, F.massing, 8); } f.lada(...P(a, 1.46, 1.85), .1, .24, 1.02, farg, .06, ry); f.klot(...P(a, 1.52, 1.85), .06, F.gradde); }
  for (const [a, b] of [[-2.9, -2.05], [-.95, .95], [2.05, 2.9]]) { f.balk(P(a, 1.46, .98), P(b, 1.46, .98), .05, F.rod, 6); f.balk(P(a, 1.46, .75), P(b, 1.46, .75), .04, F.gradde, 6); for (let k = 0; k <= 2; k++) { const u = a + (b - a) * k / 2; f.balk(P(u, 1.46, .56), P(u, 1.46, 1), .05, F.gradde, 6); } }
  // vimplar på taket
  const fl = P(0, .37, 3.2); f.balk(fl, [fl[0], 4.1, fl[2]], .05, F.gradde, 6); f.klot(fl[0], 4.13, fl[2], .07, F.massing); tk.yta([fl[0], 4.05, fl[2]], [fl[0], 3.68, fl[2]], [fl[0] + .55, 3.86, fl[2] + .1], [fl[0] + .55, 3.88, fl[2] + .1], F.senap, 0, .5, 1);
  g.add(f.nat()); const tak = tk.nat(dubbel); g.add(tak); g.tak = tak; return g;
}

// ---------- saker ----------
// palmen: krokig stam i ringar och åtta blad som hänger
export const palm = (f, x, z, k, lut = .22) => { let o = [x, 0, z]; for (let i = 1; i <= 6; i++) { const u = i / 6, q = [x + lut * u * u * k, u * 1.75 * k, z]; f.balk(o, q, (.17 - u * .06) * k, i & 1 ? 0xb98a5a : 0xa87848, 8); o = q; } const [X, Y, Z] = o; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .3, c = Math.cos(a), s = Math.sin(a), g = i & 1 ? 0x3f9a55 : 0x57b061; let p = [X, Y, Z]; for (let j = 1; j <= 4; j++) { const u = j / 4, r = u * .85 * k, y = Y + (Math.sin(u * 2.2) * .26 - u * u * .42) * k, q = [X + c * r, y, Z + s * r], w = Math.sin(Math.min(1, u + .12) * 2.7) * .13 * k + .015, v = Math.sin(Math.min(1, u - .13) * 2.7) * .13 * k + .02; f.lada((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, .25 * k, .03 * k, (w + v), g, .012, -a, 0, Math.atan2(q[1] - p[1], .21 * k), 1); p = q; } } for (let i = 0; i < 3; i++) f.klot(X + Math.cos(i * 2.1) * .09 * k, Y - .09 * k, Z + Math.sin(i * 2.1) * .09 * k, .065 * k, 0x7a4a2c); };
const gran = (f, x, z, k) => { f.cyl(x, .2 * k, z, .07 * k, .1 * k, .4 * k, F.brun, 7); for (let i = 0; i < 4; i++) f.cyl(x, (.6 + i * .36) * k, z, .05 * k, (.52 - i * .1) * k, .56 * k, [0x2f7350, 0x357c56, 0x3c865b, 0x459262][i], 11); };
export function gorSak(typ, egna) {
  const f = new Form(), h = .5; egna?.[typ]?.(f);
  if (typ === 'trad' && PLATS.strand) palm(f, h, h, 1);
  else if (typ === 'trad' && tid() === 'vinter') { gran(f, h, h, 1); f.cyl(h, 2.02, h, .002, .05, .16, F.senap, 5); f.klot(h, 1.98, h, .06, F.senap); for (let i = 0; i < 15; i++) { const a = i * 2.4, y = .62 + i * .082; f.klot(h + Math.cos(a) * (.5 - i * .029), y, h + Math.sin(a) * (.5 - i * .029), .05, i % 3 ? 0xfff0b8 : i % 2 ? F.rod : F.senap, 1, 1, 1, 7); } }
  else if (typ === 'trad' && tid() === 'var') { f.cyl(h, .35, h, .07, .11, .7, F.brun, 8); f.klot(h, 1.05, h, .46, 0xf7a8c4, 1, .95, 1); f.klot(h + .22, .85, h + .1, .3, 0xffc3d6); f.klot(h - .2, .88, h - .12, .32, 0xf093b4); f.klot(h + .02, 1.38, h, .28, 0xffd6e3); }
  else if (typ === 'trad') { f.cyl(h, .35, h, .07, .11, .7, F.brun, 8); f.klot(h, 1.05, h, .46, 0x4e9a51, 1, .95, 1); f.klot(h + .22, .85, h + .1, .3, 0x5aa957); f.klot(h - .2, .88, h - .12, .32, 0x438a4a); f.klot(h + .02, 1.38, h, .28, 0x6bb560); }
  if (typ === 'rabatt') { f.lada(h, .09, h, .82, .18, .82, F.tramork, .06); f.lada(h, .17, h, .7, .08, .7, 0x5b3b2b, .03); const c = [F.rod, F.senap, F.rosa, F.gradde]; for (let i = 0; i < 9; i++) { const x = .26 + (i % 3) * .24, z = .26 + (i / 3 | 0) * .24; f.klot(x, .27, z, .1, 0x4e9a51, 1, .7, 1, 8); f.klot(x, .37, z, .075, c[(i * 3 + (i >> 1)) % 4], 1, .7, 1, 8); } }
  if (typ === 'bank') { for (const z of [.36, .48, .6]) f.lada(h, .3, z, .84, .045, .095, 0xd99a55, .02); for (const y of [.44, .55]) f.lada(h, y, .27, .84, .085, .04, 0xd99a55, .02); for (const x of [.18, .82]) { f.lada(x, .16, .48, .06, .3, .34, F.natt, .03); f.lada(x, .42, .26, .06, .36, .05, F.natt, .02); } }
  if (typ === 'lykta') { f.cyl(h, .06, h, .13, .17, .12, F.natt); f.cyl(h, .8, h, .035, .05, 1.5, F.natt, 10); f.klot(h, 1.68, h, .17, 0xfff0b8); f.cyl(h, 1.86, h, .03, .14, .1, F.natt, 10); f.ring(h, 1.55, h, .1, .025, F.massing, Math.PI / 2); }
  if (typ === 'glass') { f.lada(h, .42, h, .84, .56, .6, F.rosa, .1); f.lada(h, .72, h, .9, .06, .68, F.gradde, .03); for (const x of [.2, .8]) { f.cyl(x, .16, h + .3, .16, .16, .06, F.gradde, 16, Math.PI / 2); f.cyl(x, .16, h + .34, .05, .05, .06, F.massing, 8, Math.PI / 2); } f.balk([h, .7, h - .18], [h, 1.75, h - .18], .04, F.gradde, 6); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283, r = .72, q = (w) => [h + Math.cos(w) * r, 1.5, h - .18 + Math.sin(w) * r]; f.yta([h, 1.82, h - .18], q(b), q(a), [h, 1.82, h - .18], i & 1 ? F.gradde : F.rod); } f.cyl(.24, .86, .66, .07, .02, .2, 0xe0a35c, 10); f.klot(.24, 1.0, .66, .09, F.gradde); f.klot(.24, 1.11, .66, .07, F.rosa); }
  if (typ === 'popcorn') { f.lada(h, .4, h, .72, .5, .56, F.rod, .06); for (const x of [.24, .42, .6, .78]) f.lada(x - .01, .4, h + .285, .07, .44, .02, F.gradde, .01); f.lada(h, .92, h, .64, .5, .48, 0xfff7dd, .05); for (let i = 0; i < 12; i++) f.klot(.28 + (i % 4) * .15, .76 + (i % 3) * .05, .36 + (i % 3) * .14, .07, 0xffe08a, 1, 1, 1, 6); f.lada(h, 1.22, h, .8, .1, .62, F.rod, .05); f.klot(h, 1.36, h, .13, F.senap); for (const x of [.22, .78]) f.cyl(x, .14, h + .3, .14, .14, .05, F.massing, 14, Math.PI / 2); }
  if (typ === 'fontan') { f.cyl(1, .14, 1, .92, .97, .28, F.gradde, 24); f.cyl(1, .27, 1, .8, .8, .06, 0x6fc6df, 24); f.cyl(1, .5, 1, .1, .16, .6, F.gradde, 12); f.cyl(1, .8, 1, .42, .12, .14, F.gradde, 18); f.cyl(1, .87, 1, .36, .36, .03, 0x8fd9ec, 18); f.klot(1, 1.02, 1, .12, F.massing); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; f.klot(1 + Math.cos(a) * .55, .42, 1 + Math.sin(a) * .55, .06, 0xd6f4fb, 1, 1.6, 1, 6); } }
  return f.nat(typ === 'glass' || typ === 'flagga' ? dubbel : mattMat);
}

// ---------- marken: vägar, repkö, staket, grind och skogen runt om ----------
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return s - Math.floor(s); };
export function gorVagar(p, B) {
  const f = new Form(), r = new Form(), far = [0xf0cf9e, 0xeac48f, 0xf4d8ac, 0xe6bd88], kf = [0xa8506a, 0x9c4862, 0xb25a72];
  const ar = (x, z) => p.vag.has(z * B + x), ko = (x, z) => p.ko.has(z * B + x);
  for (const k of [...p.vag, ...p.ko]) { const x = k % B, z = k / B | 0, q = p.ko.has(k), y = .035; f.yta([x, y - .01, z + 1], [x + 1, y - .01, z + 1], [x + 1, y - .01, z], [x, y - .01, z], q ? 0x7c3a50 : 0xc79a66); if (q) for (let i = 0; i < 3; i++) f.yta([x + .03, y, z + i / 3 + .32], [x + .97, y, z + i / 3 + .32], [x + .97, y, z + i / 3 + .02], [x + .03, y, z + i / 3 + .02], kf[hash(x, z * 3 + i) * 3 | 0]); else for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const o = (z * 2 + j) & 1 ? .25 : 0, a = x + i * .5 + .03, b = z + j * .5 + .03; void o; f.yta([a, y, b + .44], [a + .44, y, b + .44], [a + .44, y, b], [a, y, b], far[hash(x * 2 + i, z * 2 + j) * 4 | 0]); }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (!q) { if (!ar(X, Z) && !ko(X, Z)) f.lada(x + .5 + dx * .5, .05, z + .5 + dz * .5, dx ? .09 : 1.06, .1, dz ? .09 : 1.06, F.gradde, .03, 0, 0, 0, 1); continue; } if (ko(X, Z) || ar(X, Z) || p.ingang?.has(k + ':' + dx + ',' + dz)) continue; const a = [x + .5 + dx * .46 - dz * .46, 0, z + .5 + dz * .46 - dx * .46], b = [x + .5 + dx * .46 + dz * .46, 0, z + .5 + dz * .46 + dx * .46]; for (const e of [a, b]) { r.cyl(e[0], .27, e[2], .028, .028, .54, F.massing, 8); r.cyl(e[0], .02, e[2], .08, .1, .04, F.massing, 10); r.klot(e[0], .56, e[2], .045, F.massing, 1, 1, 1, 8); } let o = a.slice(); o[1] = .5; for (let i = 1; i <= 5; i++) { const u = i / 5, n = [a[0] + (b[0] - a[0]) * u, .5 - Math.sin(u * Math.PI) * .13, a[2] + (b[2] - a[2]) * u]; r.balk(o, n, .035, F.rod, 5); o = n; } } }
  const g = new T.Group(), m = f.nat(); m.castShadow = false; g.add(m); if (r.p.length) g.add(r.nat()); return g;
}
export function gorOmgivning(B, H, M) {
  const g = new T.Group(), f = new Form();
  // grinden: två torn och en båge med lampor
  for (const x of [M - 1.7, M + 1.7]) { f.lada(x, 1.1, H + .1, .8, 2.2, .8, F.gradde, .1); f.lada(x, .5, H + .1, .86, .12, .86, F.senap, .04); f.lada(x, 2.2, H + .1, .94, .14, .94, F.rod, .05); f.cyl(x, 2.75, H + .1, .02, .56, 1, F.rod, 16); f.klot(x, 3.3, H + .1, .1, F.massing); f.lada(x, 1.35, H + .52, .42, .62, .04, F.plommon, .06); f.lada(x, 1.0, H + .56, .56, .07, .16, F.massing, .02); }
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI, x = M - Math.cos(a) * 1.62, y = 2.1 + Math.sin(a) * 1.05; if (i) { const b = (i - 1) / 16 * Math.PI; f.balk([M - Math.cos(b) * 1.62, 2.1 + Math.sin(b) * 1.05, H + .1], [x, y, H + .1], .34, i & 1 ? F.rod : F.senap, 4, .24); } f.klot(x, y + .02, H + .32, .06, 0xfff0b8, 1, 1, 1, 8); }
  // gatan, trottoaren och bussen
  f.lada(M, -.02, H + 2, 96, .1, 2.6, 0xdcc6a4, .02, 0, 0, 0, 1); f.lada(M, -.03, H + 5.3, 96, .08, 4, 0x6d6675, .02, 0, 0, 0, 1); for (let x = M - 46; x < M + 46; x += 2.4) f.lada(x, .02, H + 5.3, 1.1, .02, .12, F.gradde, .01, 0, 0, 0, 1);
  f.lada(M + 7, .85, H + 4.6, 4.2, 1.3, 1.5, F.senap, .25); f.lada(M + 7, 1.15, H + 4.6, 4.24, .5, 1.52, 0xbfe3ee, .1); f.lada(M + 7, 1.55, H + 4.6, 4, .14, 1.4, F.gradde, .07); for (const x of [M + 5.7, M + 8.3]) for (const z of [H + 3.9, H + 5.3]) f.cyl(x, .3, z, .3, .3, .2, F.natt, 14, Math.PI / 2);
  g.add(f.nat());
  // kullar långt bort
  const k = new Form(); for (const [x, z, r, h, c] of [[-16, -50, 26, 9, 0x7fae74], [26, -62, 34, 13, 0x8bb58a], [70, -46, 24, 8, 0x74a56c], [-52, -4, 22, 8, 0x86b27c], [104, 10, 26, 9, 0x86b27c], [-46, 52, 20, 6, 0x7fae74], [100, 58, 22, 6, 0x7fae74], [50, -82, 30, 17, 0xa3bfae]]) k.klot(x, -1.5, z, r, c, 1, h / r, .8, 24); const km = k.nat(); km.castShadow = false; g.add(km); g.kullar = km; return g;
}

// ---------- gästerna: delar som ritas i många exemplar ----------
export function folkDelar() {
  const kropp = new Form(); kropp.lada(0, .34, 0, .25, .3, .19, 0xffffff, .09); const huvud = new Form(); huvud.klot(0, .63, 0, .155, 0xffffff, 1, .98, .97, 14); for (const x of [-.055, .055]) { huvud.klot(x, .64, -.142, .021, 0x2a1c26, 1, 1.35, .6, 7); huvud.klot(x * 1.75, .595, -.128, .025, 0xff9d8a, 1, .6, .5, 6); } huvud.klot(0, .605, -.155, .017, 0xf0b090, 1, 1, 1, 6); huvud.ring(0, .59, -.143, .034, .007, 0x7a2f35, Math.PI + .25, 0, 5, Math.PI);
  const har = new Form(); har.klot(0, .685, .022, .162, 0xffffff, 1.03, .78, 1, 12); har.klot(0, .6, .07, .13, 0xffffff, 1.08, 1, .8, 10); const ben = new Form(); ben.lada(0, -.09, 0, .085, .2, .095, 0xffffff, .035, 0, 0, 0, 1); ben.lada(0, -.185, -.02, .09, .05, .14, 0x5b4a5a, .02, 0, 0, 0, 1);
  const arm = new Form(); arm.lada(0, -.09, 0, .07, .2, .075, 0xffffff, .03, 0, 0, 0, 1); arm.klot(0, -.2, 0, .04, 0xffe0c4, 1, 1, 1, 7); return { kropp: kropp.geo(), huvud: huvud.geo(), har: har.geo(), ben: ben.geo(), arm: arm.geo() };
}
export { T, lagePa };
