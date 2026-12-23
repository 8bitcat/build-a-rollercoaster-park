// Krockdockorna: egna fjäderdockor som sitter i tåget när banan provas. Blir kraften för stor flyger de ut just där,
// studsar, tappar en arm och sätter sig yra i gräset. Reprisen spelas in och går att dela.
import { APP_STORE_ID } from './config.js';
import { T, F, Form, mattMat } from './former.js';
import { lagePa } from './bana.js';
const TYNGD = 3.92, MAXD = 8, m4 = new T.Matrix4(), bm = new T.Matrix4(), q = new T.Quaternion(), p1 = new T.Vector3(), s1 = new T.Vector3(1, 1, 1), e1 = new T.Euler(), col = new T.Color(), YRA = 0xfff1d6;
const slump = (a, b) => a + Math.random() * (b - a);
// staketet runt parken studsar tillbaka det som flyger
export function staket(park, d) { const Y = park.yta; for (const [i, a, b] of [[0, Y.x0 + .5, Y.x1 - .5], [2, Y.z0 + .5, Y.z1 - .5]]) if ((d.p[i] < a && d.v[i] < 0) || (d.p[i] > b && d.v[i] > 0)) { d.p[i] = Math.max(a, Math.min(b, d.p[i])); d.v[i] *= -.35; } }
function delar() {
  const G = 0xffb52e, M = 0x2f6f73, mal = (f, x, y, z, r, rx = 0, rz = 0) => { f.cyl(x, y, z, r, r, .012, F.gradde, 14, rx, rz); f.cyl(x, y, z, r * .62, r * .62, .02, M, 12, rx, rz); f.cyl(x, y, z, r * .26, r * .26, .028, F.gradde, 8, rx, rz); };
  const kropp = new Form(); kropp.lada(0, .34, 0, .27, .3, .2, G, .09); kropp.lada(0, .235, 0, .285, .07, .215, M, .03); mal(kropp, 0, .37, -.1, .062, Math.PI / 2); for (const x of [-.14, .14]) kropp.klot(x, .44, 0, .045, M, 1, 1, 1, 8);
  const huvud = (yr) => { const f = new Form(); f.lada(0, .65, 0, .29, .27, .27, G, .12); for (const x of [-.146, .146]) mal(f, x, .65, .01, .075, 0, Math.PI / 2); f.lada(0, .79, 0, .1, .03, .16, M, .014); if (yr) for (const x of [-.066, .066]) for (const r of [.78, -.78]) f.lada(x, .675, -.137, .078, .02, .012, F.natt, .004, 0, 0, r, 1); else for (const x of [-.066, .066]) { f.klot(x, .675, -.13, .042, 0xffffff, 1, 1, .4, 10); f.klot(x, .672, -.144, .022, F.natt, 1, 1, .5, 8); } if (yr) { f.ring(0, .59, -.133, .028, .01, F.natt, 0, 0, 12); f.lada(.075, .745, -.128, .11, .038, .016, 0xf7cfa8, .012, 0, 0, .5, 1); } else f.lada(0, .588, -.134, .1, .018, .012, F.natt, .006, 0, 0, 0, 1); return f; };
  const fjader = new Form(); for (let i = 0; i < 5; i++) fjader.ring(0, i * .2, 0, .05, .013, F.stal, Math.PI / 2, 0, 10);
  const arm = new Form(); arm.klot(0, -.01, 0, .042, M, 1, 1, 1, 8); arm.lada(0, -.1, 0, .075, .17, .08, G, .03, 0, 0, 0, 1); arm.klot(0, -.21, 0, .05, M, 1, 1, 1, 8); const ben = new Form(); ben.lada(0, -.09, 0, .09, .2, .1, G, .035, 0, 0, 0, 1); ben.lada(0, -.19, -.025, .1, .06, .16, M, .025, 0, 0, 0, 1);
  const stj = new Form(), P = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + 1.571, r = i & 1 ? .05 : .11; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }); for (let i = 0; i < 10; i++) stj.yta([0, 0, .02], P[i], P[(i + 1) % 10], [0, 0, .02], F.senap, 0, .4, 1);
  return { kropp, huvud: huvud(0), yr: huvud(1), fjader, arm, ben, stj };
}
export class Krock {
  constructor(scen) { this.s = scen; const D = delar(), ny = (k, n) => { const m = new T.InstancedMesh(D[k].geo(), k === 'stj' ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }) : mattMat, n); m.castShadow = k !== 'stj'; m.frustumCulled = false; m.count = 0; scen.s.add(m); return m; }; this.m = { kropp: ny('kropp', MAXD), huvud: ny('huvud', MAXD), yr: ny('yr', MAXD), fjader: ny('fjader', MAXD * 3), arm: ny('arm', MAXD * 2), ben: ny('ben', MAXD * 2), stj: ny('stj', 40) }; this.d = []; }
  // en docka per säte
  sitt(b) { this.b = b; this.d = Array.from({ length: Math.min(MAXD, b.R.bilar * 2) }, (_, i) => ({ i, bil: i >> 1, sid: i & 1 ? .16 : -.16, lage: 'sitter', arm: [0, 0], hals: 0, halsV: 0, t: 0 })); }
  bort() { this.d = []; this.b = null; }
  // dockan lossnar: fart framåt längs rälsen, plus en knuff dit kraften pekar
  kast(d, z, s) {
    const R = this.b.R, l = lagePa(R, s), h = [l.t[1] * l.u[2] - l.t[2] * l.u[1], 0, l.t[0] * l.u[1] - l.t[1] * l.u[0]], v = l.v * slump(.55, .9), k = 1.8 + z.e * 2.4, gs = R.gs[l.i] > 0 ? -1 : 1, bort = d.sid > 0 ? .5 : -.5, S = z.typ === 'sid' ? gs * k : (d.i % 4 < 2 ? 1 : -1) * slump(1.2, 2.6), U = z.typ === 'plus' ? slump(3, 4) + z.e * 1.2 : z.typ === 'minus' ? k * 1.1 : slump(1.8, 2.6);
    d.lage = 'flyger'; d.z = z; d.t = 0; d.p = [l.p[0] + l.u[0] * .5, Math.max(.4, l.p[1] + l.u[1] * .5), l.p[2] + l.u[2] * .5]; d.v = [l.t[0] * v + h[0] * S, Math.max(l.t[1] * v, -1) * .6 + U, l.t[2] * v + h[2] * S]; d.yaw = Math.atan2(-l.t[0], -l.t[2]); d.rx = 0; d.rz = 0; d.wx = -slump(4, 7); d.wz = slump(-3, 3); d.studs = 0; d.fran = [d.p[0], d.p[2]]; this.nya = d; return d;
  }
  steg(dt, tid) {
    for (const d of this.d) {
      d.t += dt; d.halsV += (-d.hals * 190 - d.halsV * 5) * dt; d.hals += d.halsV * dt; if (d.lage === 'sitter') continue;
      for (const a of d.los || []) { if (a.stilla) continue; a.v[1] -= TYNGD * dt; for (let i = 0; i < 3; i++) a.p[i] += a.v[i] * dt; a.r += a.w * dt; if (a.p[1] < .07) { a.p[1] = .07; a.v[1] *= -.45; a.v[0] *= .6; a.v[2] *= .6; a.w *= .5; if (Math.abs(a.v[1]) < .3) a.stilla = 1; } }
      if (d.lage !== 'flyger') continue; d.v[1] -= TYNGD * dt; for (let i = 0; i < 3; i++) d.p[i] += d.v[i] * dt; d.rx += d.wx * dt; d.rz += d.wz * dt; staket(this.s.park, d);
      if (d.p[1] < .12 && d.v[1] < 0) {
        const hart = -d.v[1]; d.p[1] = .12; d.studs++; d.v[1] = hart * (d.studs === 1 ? .52 : .4); d.v[0] *= .62; d.v[2] *= .62; d.wx *= .6; d.wz *= .5; d.halsV = 2.2 + hart * .5; this.s.damm(d.p[0], d.p[2], .5, 14); this.vidStuds?.(d);
        if (d.studs === 1) { d.los = [this.arm(d, 0)]; for (let i = 0; i < 7; i++) this.stjarna(d.p); } else if (d.studs === 2 && d.z.e > .35) d.los.push(this.arm(d, 1));
        if (d.studs > 3 || d.v[1] < .55) { d.lage = 'landat'; d.t = 0; d.p[1] = 0; d.r0 = [((d.rx % 6.283) + 9.425) % 6.283 - 3.1416, ((d.rz % 6.283) + 9.425) % 6.283 - 3.1416]; d.langd = Math.hypot(d.p[0] - d.fran[0], d.p[2] - d.fran[1]); }
      }
    }
    for (const s of this.stj || []) { s.t -= dt; s.v[1] -= 3 * dt; for (let i = 0; i < 3; i++) s.p[i] += s.v[i] * dt; } if (this.stj) this.stj = this.stj.filter((s) => s.t > 0); void tid;
  }
  arm(d, k) { d.arm[k] = 1; return { p: [d.p[0], .4, d.p[2]], v: [d.v[0] * .5 + slump(-1.6, 1.6), slump(2.2, 3.4), d.v[2] * .5 + slump(-1.6, 1.6)], r: 0, w: slump(7, 13), yaw: Math.random() * 6 }; }
  stjarna(p) { const a = Math.random() * 6.28; (this.stj ||= []).push({ p: [p[0], .5, p[2]], v: [Math.cos(a) * slump(1, 2.4), slump(1.5, 3), Math.sin(a) * slump(1, 2.4)], t: slump(.6, 1.1) }); }
  rita(t) {
    const M = this.m, n = { kropp: 0, huvud: 0, yr: 0, fjader: 0, arm: 0, ben: 0, stj: 0 }, satt = (k, m) => { if (n[k] < M[k].instanceMatrix.count) M[k].setMatrixAt(n[k]++, m); }, R = this.b?.R, tag = this.b && this.s.nat.get(this.b.id)?.g.tag?.[0];
    for (const d of this.d) {
      let ben = 1.4, arm = 0, slang = 0, ner = 0; if (d.lage === 'sitter') { const bil = tag?.[d.bil]; if (!bil) continue; const s = this.b.vagnar[0].s - .55 - d.bil * .95, l = lagePa(R, s), g = R.gv[l.i], sid = R.gs[l.i], tak = R.tak, nara = Math.max(0, Math.min(1, Math.max((g - tak.plus * .6) / tak.plus, (tak.minus * .4 - g) / 2, (Math.abs(sid) - tak.sid * .6) / 2) * 2.5)), sk = Math.sin(t * 60 + d.i * 2) * .02 * nara; const y = .24 + (g < 0 ? Math.min(.14, -g * .045) : 0); ner = Math.max(-.06, Math.min(.11, (g - 1) * .02)); p1.set(d.sid + sk, y, .13).applyMatrix4(bil.matrix); bm.copy(bil.matrix).setPosition(p1); bm.multiply(m4.makeRotationFromEuler(e1.set(Math.max(-.2, Math.min(.35, (g - 1) * .05)), 0, Math.max(-.5, Math.min(.5, -sid * .16)))).scale(s1.set(1, 1 - ner, 1))); arm = l.t[1] < -.22 || g < 0 ? 2.8 + Math.sin(t * 13 + d.i) * .25 : .5; }
      else if (d.lage === 'flyger') { q.setFromEuler(e1.set(d.rx, d.yaw, d.rz, 'YXZ')); bm.compose(p1.set(d.p[0], d.p[1] + .1, d.p[2]), q, s1.set(1.12, 1.12, 1.12)).multiply(m4.makeTranslation(0, -.36, 0)); arm = 2.4; slang = Math.sin(t * 17 + d.i) * .7; ben = .3 + Math.sin(t * 15 + d.i) * .7; }
      else { const u = Math.min(1, d.t * 2.4), f = 1 - (1 - u) ** 3; q.setFromEuler(e1.set(d.r0[0] * (1 - f), d.yaw, d.r0[1] * (1 - f) + Math.sin(t * 2.6 + d.i) * .1 * f, 'YXZ')); bm.compose(p1.set(d.p[0], .32 - .44 * f + .02, d.p[2]), q, s1.set(1.12, 1.12, 1.12)).multiply(m4.makeTranslation(0, -.36 * (1 - f), 0)); arm = .35; ben = 1.35 * f + .3; for (let i = 0; i < 3; i++) { const a = t * 3.4 + i * 2.094; satt('stj', m4.makeRotationY(-a).setPosition(d.p[0] + Math.cos(a) * .3, 1.02 + Math.sin(t * 5 + i) * .03, d.p[2] + Math.sin(a) * .3)); } }
      satt('kropp', bm); const hy = Math.max(-.07, Math.min(.3, d.hals)), vag = d.lage === 'sitter' ? 0 : Math.sin(t * (d.lage === 'landat' ? 4 : 12) + d.i) * (.12 + Math.abs(hy)); m4.makeTranslation(0, .5 + hy, 0).multiply(new T.Matrix4().makeRotationZ(vag)).multiply(new T.Matrix4().makeTranslation(0, -.5, 0)).premultiply(bm); satt(d.lage === 'sitter' ? 'huvud' : 'yr', m4); satt('fjader', m4.makeScale(1, Math.max(.05, .06 + hy) / .8, 1).setPosition(0, .48, 0).premultiply(bm));
      for (const k of [0, 1]) { const x = k ? 1 : -1; satt('ben', m4.makeRotationX(ben + (k ? .16 : -.16) * (d.lage === 'landat' ? 1 : slang)).setPosition(x * .07, .215, 0).premultiply(bm)); if (!d.arm[k]) satt('arm', m4.makeRotationFromEuler(e1.set(arm + slang * x, 0, x * .25)).setPosition(x * .16, .44, 0).premultiply(bm)); else satt('fjader', m4.makeRotationZ(-x * (1.2 + Math.sin(t * 9) * .25)).multiply(new T.Matrix4().makeScale(.7, .16, .7)).setPosition(x * .15, .44, 0).premultiply(bm)); }
      for (const a of d.los || []) satt('arm', m4.makeRotationFromEuler(e1.set(a.stilla ? 1.5 : a.r, a.yaw, 0, 'YXZ')).setPosition(...a.p));
    }
    for (const s of this.stj || []) satt('stj', m4.makeRotationY(t * 5).scale(s1.setScalar(Math.min(1.5, s.t * 3))).setPosition(...s.p)); s1.set(1, 1, 1); for (const k in M) { M[k].count = n[k]; M[k].instanceMatrix.needsUpdate = true; } void col; void YRA;
  }
}
// Reprisen: ritytan kopieras till en liten stående film medan det händer.
export class Film {
  constructor(scen) { this.s = scen; }
  get kan() { return typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream; }
  borja(text) {
    if (!this.kan || this.r) return; const c = this.c = document.createElement('canvas'); c.width = 540; c.height = 960; this.text = text; this.x = c.getContext('2d'); this.bitar = []; const typ = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((k) => MediaRecorder.isTypeSupported?.(k));
    try { this.r = new MediaRecorder(c.captureStream(30), { mimeType: typ, videoBitsPerSecond: 5e6 }); } catch { this.r = null; return; } this.r.ondataavailable = (e) => e.data.size && this.bitar.push(e.data); this.klar = new Promise((k) => (this.r.onstop = () => k(new Blob(this.bitar, { type: typ.split(';')[0] })))); this.s.efter = () => this.bild(); this.bild(); this.r.start();
  }
  bild() { const { x, c } = this, d = this.s.duk, pr = this.s.r.getPixelRatio(), w = innerWidth * pr, h = innerHeight * pr, k = Math.max(c.width / w, c.height / h), bw = c.width / k, bh = c.height / k; x.drawImage(d, (w - bw) / 2, d.height - h + (h - bh) / 2, bw, bh, 0, 0, c.width, c.height); x.textAlign = 'center'; x.lineJoin = 'round'; for (const [t, y, s] of [[this.text?.() || '', 130, 74], ['Build a Rollercoaster Park Sim', 915, 27]]) { x.font = `400 ${s}px Paytone`; x.lineWidth = s * .22; x.strokeStyle = '#5a2a4d'; x.fillStyle = '#fff4dc'; x.strokeText(t, 270, y); x.fillText(t, 270, y); } }
  async slut() { this.s.efter = null; const r = this.r; this.r = null; if (!r) return null; if (r.state !== 'inactive') r.stop(); const b = await this.klar; return b.size > 2000 ? b : null; }
}
export async function delaFilm(blob) { const f = new File([blob], 'crash-test.' + (blob.type.includes('mp4') ? 'mp4' : 'webm'), { type: blob.type }); const q = { files: [f], text: `Build a Rollercoaster Park Sim https://apps.apple.com/app/id${APP_STORE_ID}` }; if (navigator.canShare?.({ files: [f] })) { try { await navigator.share(navigator.canShare(q) ? q : { files: [f] }); } catch { /* avbröt */ } return; } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
// Dockan i skadekartan: delar som fått för mycket blir röda och får plåster.
export function skadebild(delar) {
  const P = '#5a2a4d', f = (k) => (delar[k] ? '#e2432f' : '#ffb52e'), s = `stroke="${P}" stroke-width="2.6" stroke-linejoin="round"`, pl = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-10" y="-4" width="20" height="8" rx="4" fill="#f7cfa8" stroke="${P}" stroke-width="1.6"/><path d="M-3-1h6M-3 1.500h6" stroke="${P}" stroke-width="1"/></g>`;
  return `<svg class="docka" viewBox="0 0 100 128" aria-hidden="true"><g class="skhuv"><rect x="27" y="4" width="46" height="38" rx="17" fill="#ffb52e" ${s}/>${delar.nacke ? `<path d="M37 17l8 8m0-8l-8 8M55 17l8 8m0-8l-8 8" stroke="${P}" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="33" rx="4" ry="3" fill="${P}"/>` : `<circle cx="41" cy="21" r="3.600" fill="${P}"/><circle cx="59" cy="21" r="3.600" fill="${P}"/><path d="M43 32h14" stroke="${P}" stroke-width="3" stroke-linecap="round"/>`}</g><path d="M44 42l12 4-12 3 12 4" fill="none" stroke="${delar.nacke ? '#e2432f' : '#8b93a6'}" stroke-width="3.400" stroke-linecap="round"/><path d="M27 60L10 84" stroke="${P}" stroke-width="15" stroke-linecap="round"/><path d="M27 60L10 84" stroke="${f('armar')}" stroke-width="10" stroke-linecap="round"/><path d="M73 60L90 84" stroke="${P}" stroke-width="15" stroke-linecap="round"/><path d="M73 60L90 84" stroke="${f('armar')}" stroke-width="10" stroke-linecap="round"/><path d="M40 96V118M60 96V118" stroke="${P}" stroke-width="17" stroke-linecap="round"/><path d="M40 96V118M60 96V118" stroke="#ffb52e" stroke-width="12" stroke-linecap="round"/><rect x="27" y="52" width="46" height="48" rx="13" fill="${f('rygg')}" ${s}/><circle cx="50" cy="73" r="11" fill="#fff1d6" ${s}/><circle cx="50" cy="73" r="5" fill="#2f6f73"/>${delar.nacke ? pl(64, 10, 30) : ''}${delar.rygg ? pl(37, 92, -24) : ''}${delar.armar ? pl(82, 72, 52) : ''}</svg>`;
}
