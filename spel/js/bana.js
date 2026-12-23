// Banan: från fingrets streck och höjdremsan till en färdig räls med fart, g-krafter, lutning och tidtabell.
// 1 enhet = 1 ruta = 2,5 meter. Filen vet inget om grafik och går att prova i node.
export const METER = 2.5, G = 9.81 / METER, STN_L = 6, STN_H = .7, STEG = .2, KNUT = 2;
export const DELAR = {
  loop: { langd: 2.6, platt: 3.4, pris: 420, stal: 1 }, skruv: { langd: 11, platt: 6.4, pris: 380, stal: 1 },
  kobra: { langd: 5.2, platt: 4.9, pris: 780, stal: 1 }, vatten: { langd: 5, platt: 2.6, pris: 240 },
  tunnel: { langd: 6, platt: 0, pris: 160 }, raket: { langd: 3.4, platt: 0, pris: 300 },
  broms: { langd: 3, platt: 0, pris: 90 }, kedja: { langd: 0, platt: 0, pris: 60 },
};
// det säkerhetsbygeln klarar: tryck ner i sätet, lyft ur sätet och tryck åt sidan
export const TAK0 = { plus: 4, minus: -1.2, sid: 1.8 };
const KEDJEFART = 2.6, HJUL = .011, LUFT = .0035, SIDA = .6;
const riktn = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const statRikt = (st) => { const d = riktn[st.r & 3]; return { dx: d[0], dz: d[1], hx: -d[1], hz: d[0] }; };
export const statPunkt = (st, fram, hoger) => { const { dx, dz, hx, hz } = statRikt(st); return [st.x + dx * fram + hx * hoger, st.z + dz * fram + hz * hoger]; };
export const statRutor = (st) => { const ut = []; for (let i = -3; i < 3; i++) for (let j = 0; j < 2; j++) { const [x, z] = statPunkt(st, i + .5, j); ut.push([Math.floor(x), Math.floor(z)]); } return ut; };
export const statIn = (st) => statPunkt(st, -1.5, 2).map(Math.floor);
export const statUt = (st) => statPunkt(st, 1.5, 2).map(Math.floor);

const lerp = (a, b, t) => a + (b - a) * t, klam = (v, a, b) => Math.max(a, Math.min(b, v)), mjuk = (t) => t * t * (3 - 2 * t);
const bsp = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return ((1 - 3 * t + 3 * t2 - t3) * a + (4 - 6 * t2 + 3 * t3) * b + (1 + 3 * t + 3 * t2 - 3 * t3) * c + t3 * d) / 6; };

// jämna punkter längs ett streck
export function jamna(p, avst) {
  const ut = [p[0]]; let kvar = avst;
  for (let i = 1; i < p.length; i++) {
    let [x0, z0] = p[i - 1]; const [x1, z1] = p[i]; let l = Math.hypot(x1 - x0, z1 - z0);
    while (l >= kvar && l > 1e-6) { x0 += (x1 - x0) * kvar / l; z0 += (z1 - z0) * kvar / l; ut.push([x0, z0]); l -= kvar; kvar = avst; }
    kvar -= l;
  }
  return ut;
}

// strecket blir styrpunkter som aldrig svänger skarpare än ett tåg klarar
export function styrpunkter(st, streck) {
  const A = statPunkt(st, 4.5, 0), B = statPunkt(st, -4.5, 0);
  const ra = [A, ...streck.filter(([x, z]) => { const { dx, dz, hx, hz } = statRikt(st), f = (x - st.x) * dx + (z - st.z) * dz, h = (x - st.x) * hx + (z - st.z) * hz; return Math.abs(f) > 4.6 || Math.abs(h) > 1.4; }), B];
  let p = jamna(ra, 1.9); const sist = p[p.length - 1]; if (Math.hypot(sist[0] - B[0], sist[1] - B[1]) < 1) p.pop(); p.push(B);
  for (let v = 0; v < 90; v++) {
    let skarp = 0; const n = p.map((q) => q.slice());
    for (let i = 1; i < p.length - 1; i++) {
      const a = p[i - 1], b = p[i], c = p[i + 1], v1 = Math.atan2(b[1] - a[1], b[0] - a[0]), v2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
      let d = Math.abs(v2 - v1); if (d > Math.PI) d = 2 * Math.PI - d; const k = v < 3 ? .5 : d > .5 ? .5 : 0; if (d > .5) skarp++;
      n[i] = [lerp(b[0], (a[0] + c[0]) / 2, k), lerp(b[1], (a[1] + c[1]) / 2, k)];
    }
    p = n; if (!skarp && v > 3) break;
  }
  return p;
}

// planen: sluten kurva med jämna steg. s = 0 är stationens framkant, Ls är där tåget kommer tillbaka in.
export function plan(st, streck) {
  const c = [statPunkt(st, -1.5, 0), statPunkt(st, 0, 0), statPunkt(st, 1.5, 0), statPunkt(st, 3, 0), ...styrpunkter(st, streck), statPunkt(st, -3, 0)], n = c.length, tat = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) { const q = [0, 1, 2, 3].map((j) => c[(i + 2 + j) % n]), t = k / 12; tat.push([bsp(q[0][0], q[1][0], q[2][0], q[3][0], t), bsp(q[0][1], q[1][1], q[2][1], q[3][1], t)]); }
  tat.push(tat[0]); // börjar i styrpunkt 3 = stationens framkant
  let L = 0; for (let i = 1; i < tat.length; i++) L += Math.hypot(tat[i][0] - tat[i - 1][0], tat[i][1] - tat[i - 1][1]);
  const N = Math.round(L / STEG), p = jamna(tat, L / N); while (p.length > N) p.pop(); while (p.length < N) p.push(tat[tat.length - 1]);
  return { p, N, ds: L / N, L, Ls: L - STN_L };
}
const planPunkt = (P, s) => { const u = ((s / P.ds) % P.N + P.N) % P.N, i = u | 0, f = u - i, a = P.p[i], b = P.p[(i + 1) % P.N]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
const planTang = (P, s) => { const a = planPunkt(P, s - .3), b = planPunkt(P, s + .3), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

export const antalKnutar = (Ls) => Math.max(6, Math.round(Ls / KNUT));
export function hojdVid(h, Ls, s) {
  if (s <= 0 || s >= Ls) return STN_H; const n = h.length, u = s / Ls * (n - 1), i = Math.min(n - 2, u | 0), v = (j) => (j < 2 || j > n - 3 ? STN_H : h[j]);
  return bsp(v(i - 1), v(i), v(i + 1), v(i + 2), u - i);
}
export function mjukaHojder(h, Ls) { const n = h.length, max = Ls / (n - 1) * 1.55; for (let v = 0; v < 3; v++) { for (let i = 2; i < n; i++) h[i] = klam(h[i], h[i - 1] - max, h[i - 1] + max); for (let i = n - 3; i >= 0; i--) h[i] = klam(h[i], h[i + 1] - max, h[i + 1] + max); } return h; }

// ett bra första förslag, så att den första banan alltid blir rolig
export function forslag(Ls, topp) {
  const n = antalKnutar(Ls), H = klam(topp || Ls * .125, 3, 10), h = Array(n).fill(STN_H), uppS = 3 + H / .75, p = [[0, STN_H], [3, STN_H], [uppS, H], [uppS + 2, H], [uppS + 3 + H / 1.0, 1]];
  let s = p[4][0], k = .62; while (s + 16 < Ls - 6) { const b = Math.max(1.8, H * k); p.push([s + 2, 1], [s + 7, b], [s + 8, b], [s + 13, 1]); s += 13; k *= .78; } p.push([Ls - 6, STN_H], [Ls, STN_H]);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * Ls; let j = 1; while (j < p.length - 1 && p[j][0] < x) j++; const [a, b] = [p[j - 1], p[j]]; h[i] = Math.round(lerp(a[1], b[1], mjuk(klam((x - a[0]) / Math.max(.01, b[0] - a[0]), 0, 1))) * 20) / 20; }
  return mjukaHojder(h, Ls);
}

// loopens form: rundare upptill, vidare nertill, precis som på riktigt
const LOOP = (() => { const n = 44, ut = [[0, 0, 0]]; let x = 0, y = 0; for (let i = 0; i < n * 8; i++) { const a = (i + .5) / (n * 8) * 2 * Math.PI, r = 2.05 + .83 * Math.cos(a), d = 2 * Math.PI / (n * 8); x += Math.cos(a) * r * d; y += Math.sin(a) * r * d; if ((i + 1) % 8 === 0) ut.push([x, y, (i + 1) / (n * 8) * 2 * Math.PI]); } return ut; })();
export const LOOPH = LOOP[22][1], VATTENH = .55; const OPP = { loop: 1, skruv: 1, kobra: 2 }, LUTA = .38;

export function rakna(b) {
  const P = b._P || plan(b.st, b.streck), { Ls } = P, n = antalKnutar(Ls); if (b.h.length !== n) b.h = om(b.h, n);
  const delar = b.delar.map((d) => ({ ...d, D: DELAR[d.typ], s: d.f * Ls })).sort((a, c) => a.s - c.s), fel = [];
  // höjden, med platt mark under loopar och skruvar
  const N = P.N, y = new Float64Array(N + 1); for (let i = 0; i <= N; i++) y[i] = hojdVid(b.h, Ls, i * P.ds);
  for (const d of delar) if (d.D.platt) { const m = d.s + d.D.langd / 2, h0 = d.typ === 'vatten' ? VATTENH : Math.max(STN_H, hojdVid(b.h, Ls, m)), R = d.D.platt, mj = d.typ === 'vatten' ? 5.5 : 3; d.s = m - d.D.langd / 2; for (let i = 0; i <= N; i++) { const a = Math.abs(i * P.ds - m); if (a < R + mj) y[i] = lerp(h0, y[i], mjuk(klam((a - R) / mj, 0, 1))); } }
  const yv = (s) => { const u = klam(s / P.ds, 0, N), i = Math.min(N - 1, u | 0); return lerp(y[i], y[i + 1], u - i); };
  const sidled = (s) => { let v = 0; for (const d of delar) if (d.typ === 'loop' || d.typ === 'kobra') { const a = s - d.s, w = d.typ === 'loop' ? SIDA : 2 * SIDA, r = d.typ === 'loop' ? 3 : 6.5; if (a > -r && a <= 0) v -= w * mjuk(1 + a / r); else if (a >= d.D.langd && a < d.D.langd + r) v += w * mjuk(1 - (a - d.D.langd) / r); } return v; };
  const ra = []; // [x,y,z,s, ux,uy,uz | 0]
  for (let s = 0; s < P.L - 1e-6;) {
    const d = delar.find((q) => OPP[q.typ] && s >= q.s - 1e-6 && s < q.s + q.D.langd - 1e-6);
    if (d) {
      const n1 = LOOP.length - 1, m = d.typ === 'loop' ? n1 : d.typ === 'kobra' ? n1 * 2 : 40;
      for (let i = 0; i < m; i++) {
        const u = i / m, sb = d.s + d.D.langd * u, [px, pz] = planPunkt(P, sb), [tx, tz] = planTang(P, sb), hx = -tz, hz = tx, h = yv(sb);
        if (d.typ === 'loop') { const [lx, ly, a] = LOOP[i], fx = lx - d.D.langd * u, sd = -SIDA * Math.cos(Math.PI * u); ra.push([px + tx * fx + hx * sd, h + ly, pz + tz * fx + hz * sd, sb, -Math.sin(a) * tx, Math.cos(a), -Math.sin(a) * tz]); }
        else if (d.typ === 'kobra') { // två loopar som lutar åt var sitt håll, som en kobras huva
          const q = i < n1 ? 0 : 1, [lx, ly, a] = LOOP[i - q * n1], v = (i - q * n1) / n1, fx = lx + d.D.langd * (q / 2 - u), f = (q ? LUTA : -LUTA) * mjuk(ly / LOOPH), sf = Math.sin(f), cf = Math.cos(f), sd = (q ? SIDA : -SIDA) - SIDA * Math.cos(Math.PI * v) + sf * ly, c = Math.cos(a), e = -Math.sin(a);
          ra.push([px + tx * fx + hx * sd, h + ly * cf, pz + tz * fx + hz * sd, sb, e * tx + c * sf * hx, c * cf, e * tz + c * sf * hz]); }
        else { const a = 2 * Math.PI * u - .55 * Math.sin(2 * Math.PI * u), r = .58, sd = r * Math.sin(a); ra.push([px + hx * sd, h + r * (1 - Math.cos(a)), pz + hz * sd, sb, -Math.sin(a) * hx, Math.cos(a), -Math.sin(a) * hz]); }
      }
      s = d.s + d.D.langd; continue;
    }
    const [px, pz] = planPunkt(P, s), [tx, tz] = planTang(P, s), sd = sidled(s); ra.push([px - tz * sd, yv(s), pz + tx * sd, s, 0, 0, 0]); s += P.ds;
    const nasta = delar.find((q) => OPP[q.typ] && q.s > s - P.ds && q.s < s); if (nasta) s = nasta.s;
  }
  ra.push([...ra[0].slice(0, 3), P.L, 0, 0, 0]);
  // jämna steg längs den riktiga längden
  let L = 0; const acc = [0]; for (let i = 1; i < ra.length; i++) acc.push(L += Math.hypot(ra[i][0] - ra[i - 1][0], ra[i][1] - ra[i - 1][1], ra[i][2] - ra[i - 1][2]));
  const M = Math.max(20, Math.round(L / STEG)), ds = L / M, X = new Float64Array(M), Y = new Float64Array(M), Z = new Float64Array(M), S = new Float64Array(M), U = Array(M), fast = new Uint8Array(M);
  for (let i = 0, j = 1; i < M; i++) { const s = i * ds; while (acc[j] < s && j < acc.length - 1) j++; const f = klam((s - acc[j - 1]) / Math.max(1e-9, acc[j] - acc[j - 1]), 0, 1), a = ra[j - 1], c = ra[j]; X[i] = lerp(a[0], c[0], f); Y[i] = lerp(a[1], c[1], f); Z[i] = lerp(a[2], c[2], f); S[i] = lerp(a[3], c[3], f); if (a[5] || a[4] || a[6]) { fast[i] = 1; const e = c[5] || c[4] || c[6] ? c : a; U[i] = norm([lerp(a[4], e[4], f), lerp(a[5], e[5], f), lerp(a[6], e[6], f)]); } }
  for (let v = 0; v < 2; v++) for (const A of [X, Y, Z]) { const k = A.slice(); for (let i = 0; i < M; i++) if (S[i] < Ls && S[i] > .3) A[i] = (k[(i + M - 1) % M] + 2 * k[i] + k[(i + 1) % M]) / 4; }
  const T = Array(M); for (let i = 0; i < M; i++) { const a = (i + M - 1) % M, c = (i + 1) % M; T[i] = norm([X[c] - X[a], Y[c] - Y[a], Z[c] - Z[a]]); }
  // zoner: 1 kedja, 2 raket, 3 broms, 4 station, 5 bromsen före stationen, 6 vatten
  const zon = new Uint8Array(M), idx = (s) => { let lo = 0, hi = M - 1; while (lo < hi) { const m = (lo + hi) >> 1; S[m] < s ? lo = m + 1 : hi = m; } return lo; };
  const iLs = idx(Ls); let topp = 0; for (let i = 1; i < iLs - 5; i++) { if (Y[i] > Y[topp] + .001) topp = i; else if (Y[topp] > STN_H + .8 && Y[i] < Y[topp] - .25) break; }
  for (let i = 0; i <= topp + 1 && i < iLs; i++) zon[i] = 1;
  for (const d of delar) { const i0 = idx(d.s); if (d.typ === 'kedja') { let a = i0, c = i0; while (a > 0 && Y[a - 1] < Y[a]) a--; while (c < iLs - 1 && Y[c + 1] > Y[c]) c++; for (let i = a; i <= c + 1; i++) zon[i] = 1; } if (d.typ === 'raket' || d.typ === 'broms' || d.typ === 'vatten') for (let i = i0; i < iLs && S[i] < d.s + d.D.langd; i++) zon[i] = d.typ === 'raket' ? 2 : d.typ === 'broms' ? 3 : 6; }
  for (let i = iLs; i < M; i++) zon[i] = 4; for (let i = iLs - 1; i > 0 && S[i] > Ls - 4; i--) if (!fast[i]) zon[i] = 5;
  // farten: höjd blir fart, minus rullmotstånd och luft. Tågets tyngdpunkt är medelhöjden över vagnarna.
  const bilar = b.bilar || 4, tagL = Math.max(1, Math.round(bilar * .95 / ds)), V = new Float64Array(M), ym = new Float64Array(M); { let sum = 0; for (let i = -tagL; i < M; i++) { sum += Y[(i + M) % M]; if (i - tagL >= -tagL) sum -= Y[(i - tagL + M) % M]; if (i >= 0) ym[i] = sum / tagL; } }
  let v2 = 1.2, stopp = null; V[0] = Math.sqrt(v2);
  for (let i = 1; i < M; i++) {
    v2 += -2 * G * (ym[i] - ym[i - 1]) - 2 * ds * (HJUL * G + LUFT * v2); const z = zon[i];
    if (z === 1 && v2 < KEDJEFART ** 2) v2 = Math.min(KEDJEFART ** 2, Math.max(v2, V[i - 1] ** 2) + 2 * ds * 2.5);
    if (z === 2) v2 = Math.max(v2, V[i - 1] ** 2) + 2 * ds * 11; if (z === 3) v2 = Math.max(9, v2 - 2 * ds * 7); if (z === 6) v2 = Math.max(Math.min(v2, 9), v2 - 2 * ds * 2.2); if (z === 5) v2 = Math.max(5, Math.min(v2, Math.max(16, V[i - 1] ** 2 - 2 * ds * 9)));
    if (z === 4) v2 = Math.min(Math.max(v2, 1.6), 2 * 4.5 * (M - i) * ds + .12);
    if (v2 < .3) { if (!stopp) { let k = i; while (k < iLs && Y[k + 1] >= Y[k] - 1e-4) k++; stopp = { i, s: S[i], hojd: Y[k], max: ym[i] - .45, topp: k, loop: !!fast[i] }; } v2 = .3; }
    V[i] = Math.sqrt(v2);
  }
  // lutning: rälsen lutar så att man trycks ner i sätet
  const K = Array(M), hw = 3; for (let i = 0; i < M; i++) { const a = T[(i + M - hw) % M], c = T[(i + hw) % M], q = 2 * hw * ds; K[i] = [(c[0] - a[0]) / q, (c[1] - a[1]) / q, (c[2] - a[2]) / q]; }
  for (let i = 0; i < M; i++) if (!fast[i]) { let ax = K[i][0] * V[i] ** 2, az = K[i][2] * V[i] ** 2; const l = Math.hypot(ax, az), mx = G * 3.2; if (l > mx) { ax *= mx / l; az *= mx / l; } if (zon[i] === 4) ax = az = 0; U[i] = rat([ax, G, az], T[i]); }
  for (let v = 0; v < 14; v++) { const k = U.slice(); for (let i = 0; i < M; i++) if (!fast[i] && zon[i] !== 4) { const a = k[(i + M - 1) % M], c = k[(i + 1) % M]; U[i] = rat([a[0] + 2 * k[i][0] + c[0], a[1] + 2 * k[i][1] + c[1], a[2] + 2 * k[i][2] + c[2]], T[i]); } } for (let i = 0; i < M; i++) if (fast[i]) U[i] = rat(U[i], T[i]);
  // kobran lutar dit kraften drar, så att man sitter stadigt fast hela vägen genom båda looparna
  for (const d of delar) if (d.typ === 'kobra') { const il = []; for (let i = 0; i < M; i++) if (S[i] > d.s - 6.5 && S[i] < d.s + d.D.langd + 6.5 && zon[i] !== 4) il.push(i); for (const i of il) { const w = V[i] ** 2; U[i] = rat([K[i][0] * w, K[i][1] * w * (fast[i] ? 1 : .5) + G, K[i][2] * w], T[i]); } for (let v = 0; v < 5; v++) { const k = U.slice(); for (const i of il) { const a = k[(i + M - 1) % M], c = k[(i + 1) % M]; U[i] = rat([a[0] + 2 * k[i][0] + c[0], a[1] + 2 * k[i][1] + c[1], a[2] + 2 * k[i][2] + c[2]], T[i]); } } }
  // g-krafterna i sätet
  const gv = new Float64Array(M), gs = new Float64Array(M); for (let i = 0; i < M; i++) { const w = V[i] ** 2 / G, ax = K[i][0] * w, ay = K[i][1] * w + 1, az = K[i][2] * w, u = U[i], t = T[i], r = kryss(t, u); gv[i] = ax * u[0] + ay * u[1] + az * u[2]; gs[i] = ax * r[0] + ay * r[1] + az * r[2]; }
  for (const A of [gv, gs]) for (let v = 0; v < 4; v++) { const k = A.slice(); for (let i = 0; i < M; i++) A[i] = (k[(i + M - 1) % M] + k[i] + k[(i + 1) % M]) / 3; }
  const tid = new Float64Array(M + 1); for (let i = 1; i <= M; i++) tid[i] = tid[i - 1] + ds / Math.max(.35, (V[i - 1] + V[i % M]) / 2 * (i === M ? .5 : 1));
  // siffrorna
  let vm = 0, gm = 1, gn = 1, sm = 0, luft = 0, hm = 0, fall = 0, lag = 1e9, opp = 0, sx = 0; for (let i = M - 1; i >= 0; i--) { if (Y[i] < lag) lag = Y[i]; if (S[i] < Ls) fall = Math.max(fall, Y[i] - lag); if (zon[i] === 1) lag = Math.min(lag, Y[i]); }
  for (let i = 0; i < iLs; i++) { vm = Math.max(vm, V[i]); gm = Math.max(gm, gv[i]); gn = Math.min(gn, gv[i]); sm = Math.max(sm, Math.abs(gs[i])); hm = Math.max(hm, Y[i]); sx += Math.abs(gs[i]) * ds; if (gv[i] < .35 && !fast[i]) luft += tid[i + 1] - tid[i]; } for (const d of delar) opp += OPP[d.typ] || 0;
  // krockar med sig själv: rälsen behöver 3 meter fritt
  const rut = new Map(), krock = []; for (let i = 0; i < M; i += 2) { const k = (X[i] | 0) + ',' + (Z[i] | 0); (rut.get(k) || rut.set(k, []).get(k)).push(i); }
  for (let i = 0; i < M && krock.length < 12; i += 2) for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const j of rut.get(((X[i] | 0) + a) + ',' + ((Z[i] | 0) + c)) || []) { if (j <= i) continue; const nara = Math.min(j - i, M - j + i) * ds; if (nara < 3.5 || delar.some((d) => OPP[d.typ] && S[i] > d.s - 3.2 && S[j] < d.s + d.D.langd + 3.2)) continue; if (Math.hypot(X[i] - X[j], Z[i] - Z[j]) < .95 && Math.abs(Y[i] - Y[j]) < 1.25 && !krock.some((q) => Math.abs(q.i - i) * ds < 3)) krock.push({ i, j }); }
  const kmh = vm * METER * 3.6; if (stopp) fel.push({ typ: stopp.loop ? 'loopfart' : 'stopp', ...stopp }); for (const q of krock) fel.push({ typ: 'krock', ...q, s: S[q.i], s2: S[q.j] }); if (Ls < 24) fel.push({ typ: 'kort', i: iLs >> 1, s: Ls / 2 });
  const over = overZoner(b.tak || TAK0, { gv, gs, S, fast, iLs, delar, ds, M }), tal = b.tal || 0;
  const kansla = { spanning: klam(kmh / 14 + luft * .55 + opp * .9 + fall * .22, 0, 10), mysigt: klam(10.2 - Math.max(0, gm - 2.8 - tal * .7) * 1.25 - Math.max(0, sm - .8) * .7 - Math.max(0, -gn - .4) * 1.1, 0, 10), skrack: klam(fall * .62 + kmh / 26 + opp * 1.5, 0, 10) };
  return { P, Ls, L, M, ds, X, Y, Z, S, T, U, V, gv, gs, zon, fast, tid, tur: tid[M], delar, fel, over, tak: b.tak || TAK0, stopp, iLs, bilar, topp, kmh, hojdM: hm * METER, langdM: L * METER, fallM: fall * METER, gmax: gm, gmin: gn, luft, opp, ...kansla, pris: Math.round((L * 9 + hm * 45 + delar.reduce((a, d) => a + d.D.pris, 0) + 350) / 10) * 10 };
}
// alla ställen där krafterna är större än bygeln klarar. e = hur mycket över, 1 = fyra g för mycket.
export const overG = (tak, g, sid) => { const a = g - tak.plus, b = tak.minus - g, c = Math.abs(sid) - tak.sid, m = Math.max(a, b, c); return m <= 0 ? null : m === a ? { typ: 'plus', g, max: tak.plus, e: m / 4 } : m === b ? { typ: 'minus', g, max: tak.minus, e: m / 4 } : { typ: 'sid', g: Math.abs(sid), max: tak.sid, e: m / 4 }; };
function overZoner(tak, { gv, gs, S, fast, iLs, delar }) {
  const ut = []; let z = null; for (let i = 0; i < iLs; i++) {
    const vid = fast[i] || delar.some((d) => d.D.platt && S[i] > d.s - 3.6 && S[i] < d.s + d.D.langd + 3.6), o = overG(tak, gv[i], vid ? 0 : gs[i]); if (!o) continue;
    if (z && z.typ === o.typ && i - z.i1 < 9) { z.i1 = i; if (o.e > z.e) Object.assign(z, o, { i, s: S[i] }); } else ut.push(z = { ...o, i, i0: i, i1: i, s: S[i] });
  } return ut;
}
const norm = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rat = (u, t) => { const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; return norm([u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]); };
export function om(h, n) { return Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * (h.length - 1), k = Math.min(h.length - 2, u | 0); return lerp(h[k], h[k + 1], u - k); }); }

// läget på rälsen vid sträckan s (går runt), för tåg och kamera
export function lagePa(R, s) {
  const u = ((s / R.ds) % R.M + R.M) % R.M, i = u | 0, j = (i + 1) % R.M, f = u - i, m = (a, b) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  return { p: [lerp(R.X[i], R.X[j], f), lerp(R.Y[i], R.Y[j], f), lerp(R.Z[i], R.Z[j], f)], t: norm(m(R.T[i], R.T[j])), u: norm(m(R.U[i], R.U[j])), i, v: lerp(R.V[i], R.V[j], f) };
}
export function strackaVid(R, tid) { let lo = 0, hi = R.M; if (tid >= R.tur) return R.L; while (lo < hi - 1) { const m = (lo + hi) >> 1; R.tid[m] <= tid ? lo = m : hi = m; } return (lo + (tid - R.tid[lo]) / Math.max(1e-6, R.tid[hi] - R.tid[lo])) * R.ds; }

// «Rätta åt mig»: sänk backen som stoppar tåget, höj första backen före en loop, lyft den ena rälsen vid en krock
export function ratta(b, fel) {
  const n = b.h.length, P = b._P || plan(b.st, b.streck), Ls = P.Ls, k = (s) => klam(Math.round(s / Ls * (n - 1)), 2, n - 3), h = b.h;
  if (fel.typ === 'stopp') { let i = k(fel.s); const max = Math.max(STN_H, fel.max); const v = i; while (i < n - 2 && (h[i] > max || i <= v + 1)) { h[i] = Math.min(h[i], max); i++; } for (i = v - 1; i > 1 && h[i] > max; i--) h[i] = max; }
  else if (fel.typ === 'loopfart') { let t = 2; for (let i = 2; i < n * .6; i++) if (h[i] > h[t]) t = i; for (let i = 2; i < n - 2; i++) h[i] += 1.2 * Math.max(0, 1 - Math.abs(i - t) / 4); }
  else if (fel.typ === 'krock') { const r = rakna({ ...b, h: h.slice() }), upp = r.Y[fel.i] >= r.Y[fel.j] - .3 || fel.s > 4 ? fel.i : fel.j, c = k(r.S[upp]), lyft = 1.6 - Math.abs(r.Y[fel.i] - r.Y[fel.j]); for (let i = 2; i < n - 2; i++) h[i] += (lyft + .4) * Math.max(0, 1 - Math.max(0, Math.abs(i - c) - 1) / 3); }
  else if (fel.typ === 'lagt') { const c = k(fel.s); for (let i = 2; i < n - 2; i++) h[i] = Math.max(h[i], 2.5 - Math.max(0, Math.abs(i - c) - 1) * .7); }
  mjukaHojder(h, Ls); return b;
}
// förslaget efter att planen är ritad: höjder som håller, utan krockar
export function nyBana(st, streck, typ = 'tra', topp, tak) {
  const P = plan(st, streck), b = { st, streck, typ, h: forslag(P.Ls, topp), delar: [], bilar: 4, tak }; sattP(b, P);
  for (let v = 0; v < 40; v++) { const f = rakna(b).fel.find((q) => q.typ !== 'kort'); if (!f) break; ratta(b, f); }
  if (rakna(b).over.length) { const g = lugna(b, { varv: 14 }); let q; do q = g.next(); while (!q.done); taUpp(b, q.value.b); } return b;
}
export function taUpp(b, c) { b.h = c.h.slice(); b.streck = c.streck.map((q) => q.slice()); b.delar = c.delar.map((d) => ({ typ: d.typ, f: d.f })); satPlan(b); return b; }
// planen följer med banan men sparas aldrig. Finns den redan byts bara värdet, annars kastar webbläsaren fel.
export const sattP = (b, P) => { if (Object.hasOwn(b, '_P')) b._P = P; else Object.defineProperty(b, '_P', { value: P, enumerable: false, writable: true, configurable: true }); return b; };
export const satPlan = (b) => sattP(b, plan(b.st, b.streck));

// G-hjälpen: provar små ändringar där kraften är störst och behåller den bästa, tills bygeln klarar hela banan.
// En generator, så att skärmen kan rita medan den räknar. kolla(c, R) ger antalet krockar med annat i parken.
export function* lugna(b, { varv = 70, kolla = () => 0 } = {}) {
  const tak = b.tak || TAK0, mal = { plus: tak.plus - .06, minus: tak.minus + .05, sid: tak.sid - .05 }, kopia = (c) => { const n = { st: c.st, streck: c.streck.map((q) => q.slice()), typ: c.typ, h: c.h.slice(), delar: c.delar.map((d) => ({ typ: d.typ, f: d.f })), bilar: c.bilar, tak: mal, tal: c.tal }; sattP(n, c._P || plan(c.st, c.streck)); return n; };
  const dyr = (c, R) => R.over.reduce((s, z) => s + z.e * 4 + z.e * z.e * 16 + (z.i1 - z.i0) * R.ds * z.e, 0) + R.fel.filter((f) => f.typ !== 'kort').length * 60 + kolla(c, R) * 60;
  let nu = kopia(b), R = rakna(nu), k = dyr(nu, R), stilla = 0; const gjort = {}; for (let v = 0; v < varv && R.over.length; v++) {
    const Z = R.over.slice().sort((a, c) => c.e - a.e)[v % 4 === 3 && R.over.length > 1 ? 1 : 0], Ls = R.Ls, n = nu.h.length, m = klam(Math.round(Z.s / Ls * (n - 1)), 2, n - 3), prov = [];
    const hojd = (vad, fn) => prov.push([vad, (c) => { fn(c.h); for (let i = 2; i < n - 2; i++) c.h[i] = klam(c.h[i], STN_H, 40); mjukaHojder(c.h, Ls); }]), bula = (h, mitt, w, d) => { for (let i = 2; i < n - 2; i++) h[i] += d * Math.exp(-(((i - mitt) / w) ** 2)); };
    for (const w of [2, 4, 7]) hojd(Z.typ === 'minus' ? 'topp' : 'dal', (h) => { for (let q = 0; q < 3; q++) { const o = h.slice(); for (let i = Math.max(2, m - w); i <= Math.min(n - 3, m + w); i++) h[i] = (o[i - 1] + o[i] * 2 + o[i + 1]) / 4; } });
    for (const d of [.35, .9]) for (const w of [1.6, 3]) hojd(Z.typ === 'minus' ? 'topp' : 'dal', (h) => bula(h, m, w, Z.typ === 'minus' ? -d : d));
    let t = 2; for (let i = 2; i < m; i++) if (nu.h[i] >= nu.h[t]) t = i; for (const d of [.4, 1.2]) hojd('fart', (h) => bula(h, t, 2.6, -d)); hojd('fart', (h) => { for (let i = 2; i < n - 2; i++) h[i] = STN_H + (h[i] - STN_H) * .93; });
    if (!(Z.typ === 'minus') && nu.streck.length > 6) { let q = 0, bd = 1e9; nu.streck.forEach((p, i) => { const d = Math.hypot(p[0] - R.X[Z.i], p[1] - R.Z[Z.i]); if (d < bd) { bd = d; q = i; } }); const T0 = R.T[(Z.i + R.M - 6) % R.M], T1 = R.T[(Z.i + 6) % R.M], ux = T0[0] - T1[0], uz = T0[2] - T1[2], ul = Math.hypot(ux, uz) || 1; for (const [w, ut] of [[4, 0], [8, 0], [6, .5], [9, 1]]) prov.push(['svang', (c) => { const p = c.streck; for (let y = 0; y < 4; y++) { const o = p.map((e) => e.slice()); for (let i = Math.max(1, q - w); i <= Math.min(p.length - 2, q + w); i++) p[i] = [(o[i - 1][0] + o[i][0] * 2 + o[i + 1][0]) / 4, (o[i - 1][1] + o[i][1] * 2 + o[i + 1][1]) / 4]; } if (ut) for (let i = 1; i < p.length - 1; i++) { const f = ut * Math.exp(-(((i - q) / w) ** 2)); p[i][0] += ux / ul * f; p[i][1] += uz / ul * f; } c._P = plan(c.st, p); }]); }
    if (stilla > 0 && Z.s > 12) for (const back of [4, 7]) if (!nu.delar.some((d) => Math.abs(d.f * Ls - Z.s + back) < 4 || (DELAR[d.typ].platt && Math.abs(d.f * Ls + DELAR[d.typ].langd / 2 - Z.s + back) < DELAR[d.typ].platt))) prov.push(['broms', (c) => c.delar.push({ typ: 'broms', f: (Z.s - back) / Ls })]);
    let bast = null; for (const [vad, fn] of prov) { const c = kopia(nu); fn(c); const r = rakna(c), d = dyr(c, r); if (d < (bast?.d ?? k) - 1e-3) bast = { c, r, d, vad }; yield { v, b: nu, R }; }
    if (!bast || bast.d > k * .995) { if (++stilla > 2) break; if (!bast) continue; } else stilla = 0; nu = bast.c; R = bast.r; k = bast.d; gjort[bast.vad] = (gjort[bast.vad] || 0) + 1;
  }
  nu.tak = tak; R = rakna(nu); return { b: nu, R, klar: !R.over.length, gjort: Object.keys(gjort) };
}
// en ny del snäpper till bästa stället: loop och skruv i närmaste dal, raket före en backe, broms där fingret är
export function laggDel(b, typ, f) {
  const Ls = (b._P || plan(b.st, b.streck)).Ls, n = b.h.length, D = DELAR[typ], halv = D.langd / 2, h = b.h, ds = Ls / (n - 1); let s = klam(f * Ls, 5, Ls - 6 - D.langd);
  if (D.platt) {
    const fri = (q) => !b.delar.some((d) => DELAR[d.typ].platt && Math.abs(d.f * Ls + DELAR[d.typ].langd / 2 - q) < D.platt + DELAR[d.typ].platt + 1.5);
    let topp = 2; for (let i = 2; i < n - 2; i++) if (h[i] > h[topp]) topp = i; const P = b._P || plan(b.st, b.streck), krok = (q) => { let m = 0; const vid = D.platt + (typ === 'kobra' ? 3 : 0); for (let k = -vid; k < vid; k += 1.5) { const a = planTang(P, q + k), c = planTang(P, q + k + 1.5); m += Math.abs(a[0] * c[1] - a[1] * c[0]); } return m; }; let bast = null, bv = 1e9; const mitt = s + halv;
    for (let q = Math.max(D.platt + 3, topp * ds + h[topp] + 1); q < Ls - 5 - D.platt; q += .5) { if (!fri(q)) continue; const v = hojdVid(h, Ls, q) * 1.6 + Math.abs(q - mitt) * .5 + krok(q) * (typ === 'kobra' ? 22 : 9); if (v < bv) { bv = v; bast = q; } }
    if (bast === null) return null; s = bast - halv; const h0 = typ === 'vatten' ? STN_H : klam(hojdVid(h, Ls, bast), 1, 2.4);
    for (let i = 2; i < n - 2; i++) { const a = Math.abs(i * ds - bast) - D.platt, v = typ === 'vatten' ? .5 : .95; if (a < 1) h[i] = h0; else if (a < 6 * .95 / v) h[i] = Math.min(h[i], h0 + a * v); }
    mjukaHojder(h, Ls);
  }
  const d = { typ, f: s / Ls }; b.delar.push(d); return d;
}
