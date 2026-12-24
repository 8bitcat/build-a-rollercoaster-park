// Kvällen: himlen blir mörkblå, lamporna tänds och rälsen får en slinga med kulörta ljus.
// Lamporna är redan byggda i modellerna (färgen LAMPA). Här får de lysa, och varje lampa får en gloria som följer med när åkturen snurrar.
import { T, F, mattMat, lackMat, mala } from './former.js';
import { lagePa, statPunkt } from './bana.js';
import { SAKER, mal } from './park.js'; import { ARSTID } from './arstid.js';
// snön lägger sig på allt som pekar uppåt, men inte på vägarna, gästerna eller tågen
const SNO = ARSTID !== 'vinter' ? '' : `
  if (vGast < .5) { vec3 upp = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float wy = cameraPosition.y - dot(vViewPosition, upp); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, 1.), smoothstep(.5, .72, dot(normal, upp)) * smoothstep(.14, .2, wy) * .94 * uSno); }`;
export const SNOR = { value: 1 };
const u = { value: 0 }, LAMPA = new T.Color(0xfff0b8), SLINGA = [0xffd27a, 0xff7f9c, 0x7fd8ff, 0xffb24a].map((c) => new T.Color(c));
for (const m of [mattMat, lackMat]) m.onBeforeCompile = (s) => {
  mala(s); s.uniforms.uKvall = u; s.uniforms.uSno = SNOR;
  if (SNO && m === mattMat) s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vGast;\nvoid main() {\n#ifdef USE_INSTANCING_COLOR\nvGast = 1.;\n#else\nvGast = 0.;\n#endif\n');
  s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float uKvall;${SNO && m === mattMat ? '\nvarying float vGast;\nuniform float uSno;' : ''}\nvoid main() {`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>${m === mattMat ? SNO : ''}
  { vec3 q = abs(vColor.rgb - vec3(${LAMPA.r.toFixed(5)}, ${LAMPA.g.toFixed(5)}, ${LAMPA.b.toFixed(5)})); totalEmissiveRadiance += vec3(1.5, .82, .2) * uKvall * step(q.r + q.g + q.b, .012); }`);
};
const flack = (mjuk) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, o] of mjuk ? [[0, 1], [.3, .62], [.65, .2], [1, 0]] : [[0, 1], [.08, 1], [.15, .6], [.34, .3], [.62, .1], [1, 0]]) g.addColorStop(a, `rgba(255,255,255,${o})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const lager = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false, opacity: 0 };
// lampornas mitt i en modell, sparad per modell
const FUNNA = new WeakMap(); function lampor(g) {
  if (FUNNA.has(g)) return FUNNA.get(g); const c = g.attributes.color, p = g.attributes.position, grupper = []; if (c && p) for (let i = 0; i < c.count; i++) { if (Math.abs(c.getX(i) - LAMPA.r) + Math.abs(c.getY(i) - LAMPA.g) + Math.abs(c.getZ(i) - LAMPA.b) > .012) continue; const q = [p.getX(i), p.getY(i), p.getZ(i)]; let h = null; for (let k = grupper.length - 1; k >= 0 && !h; k--) { const G = grupper[k]; for (let j = 0; j < 3; j++) if (q[j] < G.a[j] - .1 || q[j] > G.b[j] + .1) { j = 9; break; } else if (j === 2) h = G; } if (!h) grupper.push(h = { a: [...q], b: [...q] }); for (let j = 0; j < 3; j++) { h.a[j] = Math.min(h.a[j], q[j]); h.b[j] = Math.max(h.b[j], q[j]); } }
  const l = grupper.map((G) => [(G.a[0] + G.b[0]) / 2, (G.a[1] + G.b[1]) / 2, (G.a[2] + G.b[2]) / 2, Math.max(.05, (G.b[1] - G.a[1]) / 2)]); FUNNA.set(g, l); return l;
}
export class Kvall {
  constructor(scen) {
    this.s = scen; this.k = 0; this.pa = false; const v = flack(false); this.liten = new T.PointsMaterial({ ...lager, map: v, size: 1.7, vertexColors: true }); this.stor = new T.PointsMaterial({ ...lager, map: v, size: 4.4, vertexColors: true });
    this.pol = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...lager, map: flack(true), color: 0xffa64d }), 260); this.pol.count = 0; this.pol.frustumCulled = false; this.pol.visible = false; this.pol.renderOrder = 2; scen.s.add(this.pol);
    this.dag = { hemi: scen.hemi.color.clone(), mark: scen.hemi.groundColor.clone(), hs: scen.hemi.intensity, sol: scen.sol.color.clone(), ss: scen.sol.intensity, dis: scen.s.fog.color.clone(), moln: scen.moln.material.color.clone() };
    this.natt = { hemi: new T.Color(0x7f8ff0), mark: new T.Color(0x8a4f86), hs: 1.2, sol: new T.Color(0x9db4ff), ss: .75, dis: new T.Color(0x3c3a68), moln: new T.Color(0x5a5688) };
  }
  punkter(p, f, mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(f, 3)); const m = new T.Points(g, mat); m.kvall = 1; m.visible = this.k > .01; m.renderOrder = 3; return m; }
  // en ny modell i parken får sina glorior
  klad(g, o) {
    const l = []; g.traverse((m) => m.isMesh && !m.isInstancedMesh && m.material.vertexColors && l.push(m)); for (const m of l) for (const stor of [0, 1]) { const q = lampor(m.geometry).filter((a) => (a[3] > .1) === !!stor); if (q.length) m.add(this.punkter(q.flatMap((a) => a.slice(0, 3)), q.flatMap(() => [1, .66, .26]), stor ? this.stor : this.liten)); }
    if (o.R) { const p = [], f = []; let n = 0; for (let s = .5; s < o.R.L - .3; s += .85, n++) { const a = lagePa(o.R, s), t = a.t, h = a.u, x = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]]; for (const w of [-.4, .4]) { p.push(...[0, 1, 2].map((j) => a.p[j] + x[j] * w + h[j] * .06)); f.push(...SLINGA[n % 4].toArray()); } } g.add(this.punkter(p, f, this.liten)); }
  }
  // ljuset på marken under lyktor, stånd och åkturer
  synka() {
    const l = [], L = this.s.park.L; for (const o of L.saker) { const S = SAKER[o.typ], { b, h } = mal(o), r = o.typ === 'lykta' ? 6 : S.grupp === 'aktur' ? 9 : S.grupp === 'stand' ? 5 : 0; if (r) l.push([o.x + b / 2, o.z + h / 2, r]); } for (const b of L.banor) { const [x, z] = statPunkt(b.st, 0, .4); l.push([x, z, 8]); } for (const r of L.rum) { let x = 0, z = 0; for (const k of r.rutor) { x += k % this.s.B + .5; z += (k / this.s.B | 0) + .5; } l.push([x / r.rutor.length, z / r.rutor.length, 3 + Math.sqrt(r.rutor.length) * 1.5]); }
    const m = new T.Matrix4(); this.pol.count = Math.min(260, l.length); l.slice(0, 260).forEach(([x, z, r], i) => this.pol.setMatrixAt(i, m.makeScale(r, 1, r).setPosition(x, .085 + i * .0001, z))); this.pol.instanceMatrix.needsUpdate = true;
  }
  steg(dt) {
    this.liten.size = this.s.akKam ? .62 : 1.7; this.stor.size = this.s.akKam ? 2.2 : 4.4;
    const vill = this.pa ? 1 : 0; if (this.k === vill && !this.forst) return; this.forst = 0; const fore = this.k > .01; this.k += Math.sign(vill - this.k) * Math.min(Math.abs(vill - this.k), dt / 1.4); const k = this.k * this.k * (3 - 2 * this.k), S = this.s, D = this.dag, N = this.natt;
    u.value = k; S.hemi.color.lerpColors(D.hemi, N.hemi, k); S.hemi.groundColor.lerpColors(D.mark, N.mark, k); S.hemi.intensity = D.hs + (N.hs - D.hs) * k; S.sol.color.lerpColors(D.sol, N.sol, k); S.sol.intensity = D.ss + (N.ss - D.ss) * k; S.s.fog.color.lerpColors(D.dis, N.dis, k); S.moln.material.color.lerpColors(D.moln, N.moln, k); S.hv.material.uniforms.k.value = k;
    this.liten.opacity = this.stor.opacity = k * .9; this.pol.material.opacity = k * .62; this.pol.visible = k > .01; if ((this.k > .01) !== fore) S.s.traverse((q) => { if (q.kvall) q.visible = this.k > .01; });
  }
  // korten fotograferas alltid i dagsljus
  utan(fn) { const a = u.value; u.value = 0; try { return fn(); } finally { u.value = a; } }
}
void F;
