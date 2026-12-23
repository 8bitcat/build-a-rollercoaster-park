// Åk karusellen, kopparna, skeppet, pariserhjulet, gungorna och det fria fallet själv. Kameran sitter i ögonhöjd på plats 0.
import { T } from './former.js';
import { SAKER } from './park.js';
import { nivaF } from './ekonomi.js';
import { METER } from './bana.js';
import { t, tal } from './ord.js';
import { L as Lj, fart } from './ljud.js';
import { ikon } from './ikoner.js';
import { stat } from './telefon.js';
const $ = (s) => document.querySelector(s), m = new T.Matrix4(), p = new T.Vector3(), d = new T.Vector3(), s1 = new T.Vector3(), q = new T.Quaternion(), qa = new T.Quaternion(), e = new T.Euler();
// blicken: hur mycket man ser snett inåt (y) och hur högt ögonen sitter, per åktur
const SYN = { karusell: { hog: .78, y: .25, ner: -.05 }, koppar: { hog: .8, y: 0, ner: -.12 }, skepp: { hog: .78, y: 0, ner: -.06 }, hjul: { hog: .66, y: 1.57, ner: -.1 }, gungor: { hog: .8, y: 0, ner: -.1 }, fritt: { hog: .76, y: 0, ner: -.16 } };
export class SmaTur {
  constructor(sp, tur) { this.sp = sp; this.tur = tur; this.pa = false; }
  start(s) {
    const P = this.sp.park, D = SAKER[s.typ], T0 = this.tur; if (s.trasig || !this.sp.scen.nat.get(s.id)?.g.akt) { Lj.nej(); return this.sp.hud.besked(t('b.trasigt')); }
    if (s.lage === 'snurr') for (let i = 0; i < 40 && s.lage === 'snurr'; i++) P.stegSak(s, 1);   // den som pågår får bli klar först
    s.folk = s.kon.splice(0, D.plats - 1); s.folk.forEach((g, i) => { g.lage = 'smak'; g.plats = i + 1; P.tjana(Math.round(D.tar * nivaF(s)), s.x + 1.5, 2, s.z + 1.5); }); s.lage = 'snurr'; s.t = 0; s.varv = 0; s.jag = 1;
    this.s = s; this.D = D; this.pa = T0.pa = true; this.hander = 0; T0.uppe = false; this.poang = 0; this.mt = 0; this.kul = 0; this.kulUpp = 0; this.titt = [0, 0]; this.fran = null; this.v = 0; this.vy = 0; this.jub = 0; this.max = 0;
    const S = this.sp.scen; S.akKam = (dt, tid) => this.kamera(dt, tid); S.pa.titta = (dx, dy) => { this.titt[0] = Math.max(-2, Math.min(2, this.titt[0] - dx * .005)); this.titt[1] = Math.max(-.9, Math.min(.7, this.titt[1] - dy * .004)); this.tt = 1.6; }; T0.armar.visible = true; document.body.dataset.lage = 'tur'; Lj.pipa(); T0.knappar();
  }
  kamera(dt, tid) {
    const S = this.sp.scen, N = S.nat.get(this.s.id)?.g, k = S.kam, B = SYN[this.s.typ]; if (!N?.akt) return this.slut(); N.updateMatrixWorld(true); N.akt.plats(0, m); m.premultiply(N.matrixWorld); m.decompose(p, qa, s1); d.set(0, B.hog, .02).applyQuaternion(qa); p.add(d);
    if (this.fran && dt > 0) { const f = p.distanceTo(this.fran) / dt; if (f < 40) { this.v += (f - this.v) * Math.min(1, dt * 9); this.vy += ((p.y - this.fran.y) / dt - this.vy) * Math.min(1, dt * 9); } } (this.fran ||= new T.Vector3()).copy(p); this.max = Math.max(this.max, this.v);
    this.tt = (this.tt || 0) - dt; if (this.tt < 0) { this.titt[0] *= Math.exp(-dt * 2.5); this.titt[1] *= Math.exp(-dt * 2.5); } k.position.copy(p); q.setFromEuler(e.set(this.titt[1] + B.ner, this.titt[0] + B.y, 0, 'YXZ')); k.quaternion.copy(qa).multiply(q); const fov = (innerWidth < innerHeight ? 80 : 62) + Math.min(1, this.v / 9) * 12; if (Math.abs(k.fov - fov) > .1) { k.fov += (fov - k.fov) * Math.min(1, dt * 5); k.updateProjectionMatrix(); }
    this.hander += ((this.tur.uppe ? 1 : 0) - this.hander) * Math.min(1, dt * 11); this.tur.stallArmar(this.hander, tid, k.aspect); this.tur.armar.position.copy(k.position); this.tur.armar.quaternion.copy(qa); if (B.y) this.tur.armar.quaternion.multiply(q.setFromEuler(e.set(0, B.y, 0)));
  }
  steg(dt) {
    const s = this.s; if (s.lage !== 'snurr') return this.klar(); const kul = this.vy < -1.1 || this.v > this.max * .72 && this.v > .7;
    if (kul) { this.kul += dt; if (this.hander > .6) { this.kulUpp += dt; this.mt += dt * (1.2 + this.D.skrack * .45); while (this.mt > 1) { this.mt--; this.poang++; } if (!this.jub) { this.jub = 1; if (this.D.skrack > 4) Lj.skrik(); else Lj.jubel(); this.tur.sag(t('a.appl')); } } } if (this.vy > .4) this.jub = this.D.skrack > 5 ? 0 : this.jub;
    fart(Math.min(.8, this.v / 11)); const x = $('.mat b'); if (x) x.textContent = Math.round(this.v * METER * 3.6); const y = $('.tmynt b'); if (y && y.textContent !== String(this.poang)) y.textContent = this.poang;
  }
  slut() { this.pa = false; if (this.s) this.s.jag = 0; const S = this.sp.scen, s = this.s; S.mal.set(s.x + this.D.b / 2, 0, s.z + this.D.h / 2 + 1); S.avst = 22; S.lut = .8; }
  klar() {
    const s = this.s, D = this.D, del = this.kulUpp / Math.max(.3, this.kul), st = del > .7 ? 3 : del > .35 ? 2 : 1, sum = this.poang + Math.round(4 + D.skrack * 2), L = this.sp.hemL; this.tur.slut(); L.egna++; if (this.sp.park !== this.sp.hemma) this.sp.park.L.egna++; stat('egen_smatur', { v: st, typ: s.typ }); Lj.klar(); this.sp.scen.konfetti(s.x + D.b / 2, 2.5, s.z + D.h / 2, 60);
    this.sp.hud.ruta(`<h2>${t('a.rub')}</h2><div class="stj">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'pa' : ''}" style="--i:${i}">★</i>`).join('')}</div><p>${t('x.' + s.typ)}</p><div class="lon">${ikon('mynt')}<b>+${tal(sum)}</b></div><div class="rad"><button class="kn papper" data-r="igen">${t('a.igen')}</button><button class="kn stor" data-r="ok">${t('a.klar')}</button></div>`, (r, _, el) => { L.mynt += sum; L.tjanat += sum; this.sp.hud.flyg('mynt', el, 6); Lj.mynt(); this.sp.spara(); if (r === 'igen') setTimeout(() => this.start(s), 220); else this.sp.menyer.glad('tur'); });
  }
}
