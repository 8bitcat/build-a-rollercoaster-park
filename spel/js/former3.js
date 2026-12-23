// Fler modeller: matvagnar och spelstånd, gungbåten och fritt fall, tågens utseenden och prydnaden som visar uppgraderingarna.
import { T, F, Form, mattMat, lackMat, dubbel, gorVagn } from './former.js';
const P2 = Math.PI * 2, LAMPA = 0xfff0b8, LILA = 0x8b6fc0, HJ = [F.rod, F.himmel, F.senap, F.rosa, F.gron, F.gradde, LILA, F.koppar];
const delad = new Map(), geo = (k, fn) => { if (!delad.has(k)) { const f = new Form(); fn(f); delad.set(k, f.geo()); } return delad.get(k); };
const nat = (g, mat = mattMat) => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.delad = 1; return m; };
const hjul = (f, x, z, r = .15) => { f.cyl(x, r, z, r, r, .05, F.gradde, 16, Math.PI / 2); f.cyl(x, r, z + .03, r * .34, r * .34, .04, F.massing, 8, Math.PI / 2); };
// randig markis som lutar framåt, med vågig kant
const markis = (f, x0, x1, y, z0, z1, c1, c2, n = 6) => { for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, c = i & 1 ? c1 : c2; f.lada((a + b) / 2, y, (z0 + z1) / 2, b - a, .05, z1 - z0, c, .02, 0, .26, 0, 1); f.klot((a + b) / 2, y - (z1 - z0) * .15, z1 - .01, (b - a) * .5, c, 1, .75, .3, 8); } };
const nalle = (f, x, y, z, s, c) => { f.klot(x, y, z, .1 * s, c, 1, 1.05, .9, 9); f.klot(x, y + .15 * s, z, .08 * s, c, 1, .95, .9, 9); for (const q of [-1, 1]) { f.klot(x + q * .06 * s, y + .22 * s, z, .032 * s, c, 1, 1, .7, 7); f.klot(x + q * .09 * s, y - .06 * s, z + .05 * s, .042 * s, c, 1, 1, 1.1, 7); f.klot(x + q * .026 * s, y + .165 * s, z + .072 * s, .012 * s, F.natt, 1, 1, 1, 5); } f.klot(x, y + .13 * s, z + .07 * s, .034 * s, F.gradde, 1, .8, .7, 7); };

// ---------- stånden ----------
export const STAND = {
  // en läsktunna med tappkranar och en stor mugg på taket
  lask(f) {
    f.cyl(.5, .42, .5, .4, .36, .8, F.gron, 20); for (const y of [.16, .42, .68]) f.ring(.5, y, .5, .395, .022, F.massing, Math.PI / 2, 0, 22); f.cyl(.5, .84, .5, .46, .46, .06, F.gradde, 22);
    f.lada(.5, .6, .86, .3, .2, .08, F.senap, .03); for (const x of [.42, .58]) { f.balk([x, .62, .88], [x, .62, .98], .035, F.massing, 7); f.balk([x, .62, .98], [x, .55, .98], .035, F.massing, 7); f.klot(x, .67, .93, .03, x < .5 ? F.rod : F.himmel, 1, 1, 1, 7); }
    for (const [x, z] of [[.18, .28], [.82, .28]]) f.cyl(x, 1.12, z, .022, .022, .6, F.gradde, 7); f.cyl(.5, 1.44, .5, .54, .5, .07, F.gron, 22); f.cyl(.5, 1.74, .5, .23, .17, .5, F.rod, 20); f.cyl(.5, 1.74, .5, .225, .19, .16, F.gradde, 20); f.cyl(.5, 2.01, .5, .25, .25, .05, F.gradde, 20); f.balk([.54, 2, .5], [.68, 2.36, .46], .045, F.senap, 8); f.cyl(.28, .93, .6, .06, .045, .13, F.himmel, 10); f.cyl(.7, .93, .62, .06, .045, .13, F.rosa, 10);
  },
  // korvvagnen: två rutor bred, med en jättekorv i bröd på taket
  korv(f) {
    f.lada(1, .5, .46, 1.72, .62, .72, F.senap, .12); f.lada(1, .3, .46, 1.75, .14, .75, F.rod, .05); f.lada(1, .83, .46, 1.8, .06, .8, F.gradde, .03); for (const x of [.42, 1.58]) hjul(f, x, .83, .18); f.lada(1, .92, .5, .7, .12, .4, F.stal, .04); for (let i = 0; i < 4; i++) f.lada(.76 + i * .16, 1, .5, .05, .05, .32, 0xb5452c, .025);
    for (const x of [.2, 1.8]) for (const z of [.16, .78]) f.cyl(x, 1.12, z, .022, .022, .6, F.gradde, 7); f.lada(1, 1.42, .46, 1.84, .07, .86, F.gradde, .03); for (let i = 0; i < 8; i++) f.klot(.2 + i * .228, 1.38, .9, .1, i & 1 ? F.gradde : F.rod, 1, .8, .3, 8);
    f.lada(1, 1.6, .33, 1.24, .26, .2, 0xe0a35c, .12); f.lada(1, 1.6, .59, 1.24, .26, .2, 0xe0a35c, .12); f.lada(1, 1.7, .46, 1.5, .24, .22, 0xc24a30, .115); for (let i = 0; i < 9; i++) f.klot(.46 + i * .135, 1.83, .46 + (i & 1 ? .05 : -.05), .045, F.senap, 1.3, .7, 1, 7); f.cyl(1.5, .95, .66, .035, .045, .16, F.rod, 8); f.cyl(1.62, .95, .66, .035, .045, .16, F.senap, 8);
  },
  // sockervadd: ett rosa moln på taket och pinnar i ställ
  socker(f) {
    f.lada(.5, .4, .5, .78, .58, .62, F.himmel, .1); f.lada(.5, .4, .81, .5, .3, .03, F.gradde, .04); f.klot(.5, .42, .825, .1, F.rosa, 1.2, .9, .3, 10); f.lada(.5, .72, .5, .86, .06, .7, F.gradde, .03); for (const x of [.24, .76]) hjul(f, x, .8, .13); f.cyl(.5, .82, .46, .27, .22, .16, F.stal, 18); f.cyl(.5, .89, .46, .2, .2, .03, 0xffd3e4, 16);
    for (const x of [.16, .84]) f.cyl(x, 1.08, .3, .02, .02, .72, F.gradde, 7); f.lada(.5, 1.42, .42, .92, .06, .7, F.gradde, .03); for (const [x, y, z, r, c] of [[.32, 1.6, .42, .2, 0xffb3cf], [.66, 1.62, .4, .22, 0xffc4da], [.5, 1.8, .44, .23, 0xffa6c6], [.44, 1.58, .56, .18, 0xffd3e4], [.72, 1.82, .44, .14, 0xffd3e4]]) f.klot(x, y, z, r, c, 1, .85, 1, 11);
    for (const [x, c] of [[.22, 0xffb3cf], [.78, 0xa9dcf0]]) { f.balk([x, .72, .7], [x, .94, .74], .02, F.gradde, 5); f.klot(x, 1.02, .75, .1, c, 1, 1.15, 1, 9); }
  },
  // ringkastning: flaskor i trappa och nallar på hyllan
  ringkast(f) {
    f.lada(1, .3, .8, 1.84, .54, .2, F.rod, .05); for (let i = 0; i < 5; i++) f.lada(.32 + i * .34, .3, .905, .16, .4, .02, F.gradde, .02); f.lada(1, .59, .8, 1.92, .06, .3, F.gradde, .03); f.lada(1, .8, .12, 1.84, 1.56, .08, LILA, .03);
    for (let r = 0; r < 3; r++) { f.lada(1, .34 + r * .14, .56 - r * .15, 1.5, .06, .14, 0xd99a55, .02); for (let i = 0; i < 6; i++) { const x = .4 + i * .24, y = .37 + r * .14, z = .56 - r * .15; f.cyl(x, y + .07, z, .035, .045, .14, HJ[(i + r) % 5], 8); f.cyl(x, y + .17, z, .016, .026, .07, HJ[(i + r) % 5], 7); } } f.ring(.88, .74, .41, .06, .014, F.senap, Math.PI / 2, 0, 14); f.ring(1.5, .6, .56, .06, .014, F.himmel, Math.PI / 2, 0, 14);
    f.lada(1, 1.12, .2, 1.7, .04, .2, 0xd99a55, .02); [F.rosa, F.senap, 0xc98a5a, F.himmel].forEach((c, i) => nalle(f, .4 + i * .4, 1.24, .22, 1.05, c)); for (const x of [.1, 1.9]) f.cyl(x, .86, .88, .03, .03, 1.7, F.gradde, 8); markis(f, .02, 1.98, 1.76, .08, .98, F.gradde, F.rod, 8);
  },
  // styrkeprovet: tornet med klockan och släggan
  styrka(f) {
    f.lada(.5, .06, .5, .86, .12, .86, F.plommon, .04); f.lada(.5, 1.45, .3, .34, 2.7, .12, F.gradde, .05); f.lada(.5, 1.45, .37, .1, 2.5, .03, F.natt, .01); for (let i = 0; i < 7; i++) { const y = .5 + i * .32; f.lada(.39, y, .37, .07, .2, .03, HJ[[3, 1, 4, 2, 7, 0, 6][i]], .01); f.lada(.61, y, .37, .07, .2, .03, HJ[[3, 1, 4, 2, 7, 0, 6][i]], .01); } f.lada(.5, 1.3, .4, .12, .08, .05, F.rod, .02);
    f.klot(.5, 2.95, .34, .19, F.massing, 1, .85, 1, 16); f.cyl(.5, 2.82, .34, .22, .24, .05, F.massing, 18); f.klot(.5, 3.14, .34, .05, F.rod); for (const [x, y] of [[.32, 2.72], [.68, 2.72], [.32, 2.2], [.68, 2.2], [.32, 1.68], [.68, 1.68], [.32, 1.16], [.68, 1.16]]) f.klot(x, y, .38, .035, LAMPA, 1, 1, 1, 6); f.cyl(.5, .17, .66, .15, .17, .1, F.rod, 16); f.cyl(.5, .23, .66, .13, .13, .03, F.natt, 16); f.balk([.86, .12, .5], [.74, .66, .3], .04, 0xd99a55, 7); f.cyl(.88, .12, .54, .1, .1, .22, F.brun, 12, 0, Math.PI / 2, .5);
  },
  // fotokiosken: en stor kamera med lins och blixt
  foto(f) {
    f.lada(1, .52, .5, 1.7, .92, .76, F.natt, .1); f.lada(1, .16, .5, 1.76, .2, .82, F.massing, .05); f.lada(1, 1.02, .5, 1.76, .1, .82, F.stal, .05); f.lada(.52, 1.16, .5, .44, .22, .44, F.stal, .06); f.lada(.52, 1.17, .73, .3, .14, .04, LAMPA, .03); f.cyl(1.5, 1.13, .5, .12, .12, .12, F.rod, 16);
    f.cyl(1.16, .58, .9, .33, .36, .14, F.stal, 26, Math.PI / 2); f.cyl(1.16, .58, .98, .27, .27, .06, F.plommon, 24, Math.PI / 2); f.klot(1.16, .58, .98, .2, 0x8fd0e6, 1, 1, .35, 18); f.klot(1.08, .66, 1.03, .05, 0xffffff, 1, 1, .4, 8); f.lada(.46, .56, .89, .5, .56, .05, 0xffffff, .02); f.lada(.46, .6, .92, .4, .36, .02, 0x9fd3e8, .01); f.klot(.4, .56, .925, .07, F.senap, 1, 1, .2, 8); f.klot(.54, .54, .925, .06, F.rod, 1, 1, .2, 8);
  },
  // hattmakaren: en jättehatt som tak
  hattar(f) {
    f.lada(.5, .34, .56, .84, .56, .5, LILA, .07); f.lada(.5, .64, .56, .92, .06, .6, F.gradde, .03); for (const x of [.12, .88]) f.cyl(x, .84, .3, .026, .026, 1.2, F.gradde, 7); f.cyl(.5, 1.46, .46, .62, .62, .07, F.plommon, 26); f.cyl(.5, 1.82, .46, .4, .33, .72, F.plommon, 24); f.cyl(.5, 1.6, .46, .365, .355, .16, F.senap, 24); f.cyl(.5, 2.18, .46, .41, .4, .04, F.plommon, 24); f.balk([.78, 1.62, .6], [.96, 2.1, .56], .05, F.rosa, 6); f.klot(.95, 2.1, .56, .07, F.rosa, 1, 1.5, .6, 8);
    f.cyl(.26, .76, .6, .02, .12, .22, F.rosa, 12); f.klot(.26, .88, .6, .03, F.gradde); f.cyl(.5, .7, .62, .16, .16, .025, F.rod, 14); f.cyl(.5, .77, .62, .09, .1, .13, F.rod, 14); f.cyl(.76, .73, .6, .11, .11, .1, F.senap, 14); for (let i = 0; i < 5; i++) { const a = i / 5 * P2; f.cyl(.76 + Math.cos(a) * .09, .81, .6 + Math.sin(a) * .09, .001, .028, .08, F.senap, 5); }
  },
};
// kunden står framför; det som syns i handen efteråt
export const MATHOJD = { styrka: 3.4, hattar: 2.4, lask: 2.5, korv: 2, socker: 2.1, ringkast: 2, foto: 1.5 };

// ---------- gungbåten och fritt fall ----------
export function gorAktur2(typ) {
  const g = new T.Group(), ror = new T.Group(); g.add(ror);
  if (typ === 'skepp') {
    const Y = 2.75; g.add(nat(geo('sk0', (f) => { f.lada(0, .08, 0, 3.8, .16, 1.8, 0xe9c793, .05); f.lada(0, .17, 0, 3.6, .03, 1.6, F.himmel, .01); for (const z of [-.76, .76]) { for (const x of [-1.15, 1.15]) { f.balk([x, .1, z], [0, Y, z], .14, F.gradde, 9); f.klot(x, .2, z, .13, F.massing); } f.balk([-.6, 1.4, z], [.6, 1.4, z], .09, F.gradde, 7); f.cyl(0, Y, z, .2, .2, .12, F.massing, 18, Math.PI / 2); for (let i = 1; i < 6; i++) for (const q of [-1, 1]) f.klot(q * 1.15 * (1 - i / 6), .1 + (Y - .1) * i / 6, z + (z > 0 ? .09 : -.09), .045, LAMPA, 1, 1, 1, 6); } })));
    ror.position.y = Y; ror.add(nat(geo('sk1', (f) => {
      f.cyl(0, 0, 0, .09, .09, 1.5, F.massing, 12, Math.PI / 2); for (const z of [-.5, .5]) for (const x of [-.95, .95]) f.balk([0, 0, z], [x, -1.72, z * .8], .06, F.massing, 7);
      // skrovet: plankor som böjer upp i för och akter
      const by = (x) => -2.16 + Math.abs(x / 1.5) ** 2.6 * .62; for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const a = -1.5 + i * .25, b = a + .25, c = r === 3 ? F.massing : [F.rod, 0xc93a28, F.rod][r]; for (const s of [-1, 1]) { const w = (x) => s * (.2 + r * .1) * (1 - (Math.abs(x) / 1.62) ** 3 * .8); f.balk([a, by(a) + r * .13, w(a)], [b, by(b) + r * .13, w(b)], .13, c, 6, .1); } } for (let i = 0; i < 11; i++) { const x = -1.25 + i * .25; f.lada(x, by(x) + .06, 0, .27, .05, .6 * (1 - (Math.abs(x) / 1.7) ** 3), 0xd99a55, .02); }
      for (const x of [-.9, -.3, .3, .9]) { f.lada(x, by(x) + .28, 0, .09, .3, .66, F.plommon, .04); } // bänkar
      // drakhuvudet i fören och svansen i aktern
      f.balk([1.45, -1.62, 0], [1.66, -1.12, 0], .16, F.gron, 9); f.klot(1.72, -1, 0, .17, F.gron, 1.35, .9, .85, 12); f.klot(1.92, -1.04, 0, .1, F.gron, 1.2, .75, .9, 10); for (const z of [-.09, .09]) { f.klot(1.74, -.88, z, .05, F.gradde); f.klot(1.77, -.875, z * 1.25, .024, F.natt, 1, 1, 1, 6); f.cyl(1.62, -.8, z, .004, .035, .18, F.senap, 7, 0, .5); } for (let i = 0; i < 4; i++) f.cyl(1.5 + i * .05, -1.5 + i * .13, 0, .004, .05, .12, F.senap, 6, 0, 1); f.balk([-1.45, -1.62, 0], [-1.68, -1.2, 0], .13, F.gron, 8); f.klot(-1.74, -1.08, 0, .12, F.senap, .7, 1.3, .5, 9);
    }), lackMat));
    g.stall = (v, fart = 0) => { ror.rotation.z = Math.sin(v * 1.55) * fart * 1.12; };
    g.plats = (i, ut) => { const rad = i >> 1 & 3, x = [-.72, -.12, .48, 1.02][rad]; ror.updateMatrix(); return ut.makeRotationY(-Math.PI / 2).setPosition(x - .1, -2.02 + Math.abs(x / 1.5) ** 2.6 * .62, i & 1 ? .15 : -.15).premultiply(ror.matrix); };
  }
  if (typ === 'fritt') {
    const TOPP = 7.2; g.add(nat(geo('fr0', (f) => {
      f.cyl(0, .1, 0, 1.38, 1.44, .2, F.plommon, 32); f.cyl(0, .21, 0, 1.3, 1.3, .03, F.massing, 32); for (const [x, z] of [[-.26, -.26], [.26, -.26], [.26, .26], [-.26, .26]]) f.lada(x, 4.1, z, .13, 7.8, .13, F.rod, .03, 0, 0, 0, 1); for (let i = 0; i < 10; i++) { const y = .5 + i * .74; for (const [a, b] of [[[-.26, -.26], [.26, -.26]], [[.26, -.26], [.26, .26]], [[.26, .26], [-.26, .26]], [[-.26, .26], [-.26, -.26]]]) { f.balk([a[0], y, a[1]], [b[0], y + .74, b[1]], .055, F.gradde, 5); f.balk([a[0], y, a[1]], [b[0], y, b[1]], .06, F.gradde, 5); } for (const [x, z] of [[-.34, .34], [.34, .34]]) f.klot(x, y + .3, z, .05, LAMPA, 1, 1, 1, 6); }
      f.cyl(0, 8.05, 0, .62, .46, .22, F.senap, 24); f.cyl(0, 8.5, 0, .02, .62, .72, F.rod, 24); f.klot(0, 8.92, 0, .11, F.massing); f.balk([0, 8.9, 0], [0, 9.4, 0], .04, F.gradde, 6); f.lada(.17, 9.28, 0, .34, .2, .03, F.senap, .01);
    })));
    ror.add(nat(geo('fr1', (f) => { f.ring(0, .3, 0, .62, .11, F.himmel, Math.PI / 2, 0, 28); f.ring(0, .5, 0, .6, .05, F.massing, Math.PI / 2, 0, 28); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * P2, c = Math.cos(a), s = Math.sin(a); f.lada(c * .72, .56, s * .72, .3, .52, .08, i & 1 ? F.himmel : F.gradde, .035, -a + Math.PI / 2); f.lada(c * .86, .3, s * .86, .3, .08, .28, F.plommon, .03, -a + Math.PI / 2); for (const q of [-.1, .1]) f.balk([c * .76 - s * q, .84, s * .76 + c * q], [c * .98 - s * q, .52, s * .98 + c * q], .04, F.senap, 6); } }), lackMat));
    // upp sakta, vänta däruppe, släpp
    g.stall = (v, fart = 0) => { const u = (v / 11) % 1; let y = 0; if (fart > 0) y = u < .5 ? TOPP * (u / .5) ** .9 * Math.min(1, u * 20) : u < .62 ? TOPP : u < .72 ? TOPP * (1 - ((u - .62) / .1) ** 2 * .9) : TOPP * .1 * (1 - (u - .72) / .28); ror.position.y = (g.y0 = y * Math.min(1, fart * 3)) + .02; ror.rotation.y = v * .25; };
    g.plats = (i, ut) => { const a = ((i % 8) + .5) / 8 * P2; ror.updateMatrix(); return ut.makeRotationY(-a - Math.PI / 2).setPosition(Math.cos(a) * .88, .16, Math.sin(a) * .88).premultiply(ror.matrix); };
  }
  g.stall(0, 0); return g;
}

// ---------- tågens utseenden ----------
export const TEMAN = ['larv', 'anka', 'mus', 'drake', 'raket', 'katt', 'guld'];
export function gorTema(tema, nos, farg, sele) {
  if (!tema) return gorVagn(nos, farg, sele); const f = new Form(), b = gorVagn(tema === 'raket' || tema === 'drake' ? false : nos && tema !== 'larv' && tema !== 'anka' && tema !== 'mus' && tema !== 'katt', tema === 'guld' ? 0xf0b63a : farg, sele); f.lagg(b, new T.Matrix4(), 0xffffff); for (let i = 0; i < b.attributes.color.count * 3; i++) f.c[i] = b.attributes.color.array[i];
  const oga = (x, y, z, r = .07) => { f.klot(x, y, z, r, 0xffffff, 1, 1.15, .7, 10); f.klot(x, y - .005, z - r * .55, r * .5, F.natt, 1, 1.15, .6, 8); };
  if (tema === 'larv') { if (nos) { f.klot(0, .4, -.6, .36, farg, 1, .95, .9, 18); for (const x of [-.14, .14]) { oga(x, .5, -.9, .085); f.balk([x, .7, -.62], [x * 1.7, .98, -.7], .035, F.plommon, 6); f.klot(x * 1.7, 1, -.7, .055, F.rod); f.klot(x * 1.6, .36, -.89, .05, F.rosa, 1, .7, .5, 7); } f.ring(0, .38, -.92, .08, .016, F.plommon, 0, Math.PI, 12, Math.PI); } for (const x of [-.37, .37]) for (const z of [-.2, .2]) { f.klot(x, .24, z, .1, z < 0 ? 0x9ddb72 : 0x5da548, .5, 1, 1, 8); f.klot(x * 1.03, .1, z, .06, F.senap, .9, .8, 1.2, 7); } }
  if (tema === 'anka' && nos) { f.klot(0, .56, -.5, .25, farg, 1, .98, .95, 16); f.klot(0, .52, -.78, .12, F.senap, 1.2, .5, 1.1, 10); for (const x of [-.11, .11]) oga(x, .65, -.69, .055); f.klot(0, .84, -.44, .06, farg, .6, 1.3, 1, 8); }
  if (tema === 'anka' && !nos) for (const x of [-.38, .38]) f.klot(x, .32, .02, .17, 0xffffff, .35, .7, 1.4, 10);
  if (tema === 'mus') { if (nos) { f.klot(0, .34, -.56, .27, farg, 1, .85, 1.25, 16); f.klot(0, .32, -.9, .055, F.rosa); for (const x of [-.2, .2]) { f.cyl(x, .64, -.42, .16, .16, .05, farg, 18, Math.PI / 2); f.cyl(x, .64, -.45, .11, .11, .04, F.rosa, 18, Math.PI / 2); oga(x * .55, .46, -.78, .055); for (const q of [-.03, .04]) f.balk([x * .4, .3 + q, -.86], [x * 1.7, .3 + q * 2.2, -.88], .012, F.gradde, 4); } } else { let o = [0, .3, .46]; for (let i = 1; i < 7; i++) { const n = [Math.sin(i * .9) * .08, .3 + i * .045, .46 + i * .05]; f.balk(o, n, .045, F.rosa, 6); o = n; } } }
  if (tema === 'katt') { if (nos) { f.klot(0, .42, -.56, .29, farg, 1.05, .9, .95, 16); for (const x of [-.17, .17]) { f.cyl(x, .72, -.52, .005, .1, .2, farg, 4); f.cyl(x, .71, -.55, .005, .06, .13, F.rosa, 4); oga(x * .68, .48, -.81, .06); } f.klot(0, .38, -.84, .035, F.rosa, 1.2, .8, 1); f.klot(0, .34, -.8, .1, F.gradde, 1.3, .7, .6, 9); } else f.balk([.1, .4, .46], [.2, .8, .5], .06, farg, 7); }
  if (tema === 'drake') { if (nos) { f.klot(0, .38, -.6, .24, F.gron, 1, .85, 1.35, 14); f.klot(0, .34, -.94, .15, F.gron, 1.05, .75, 1, 12); for (const x of [-.12, .12]) { oga(x, .55, -.72, .065); f.cyl(x, .68, -.46, .004, .045, .24, F.senap, 7, .5); f.klot(x * .5, .4, -1.07, .022, F.natt, 1, 1, 1, 6); f.cyl(x * .7, .24, -.98, .03, .002, .08, F.gradde, 5); } } for (let i = 0; i < 3; i++) for (const x of [-.36, .36]) f.cyl(x, .54, -.24 + i * .26, .003, .055, .14, F.senap, 5); }
  if (tema === 'raket') { if (nos) { f.cyl(0, .3, -.62, .02, .3, .62, F.rod, 20, -Math.PI / 2); f.ring(0, .3, -.32, .3, .035, F.stal, 0, 0, 22); f.klot(0, .3, -.94, .04, F.massing); } for (const x of [-.42, .42]) { f.lada(x, .22, .26, .1, .1, .34, F.stal, .04); f.cyl(x, .22, .46, .07, .05, .08, F.natt, 10, Math.PI / 2); f.cyl(x, .22, .54, .045, .004, .12, F.senap, 8, Math.PI / 2); f.lada(x * 1.08, .4, .3, .03, .24, .2, F.rod, .012, 0, .4); } }
  if (tema === 'guld') { for (const x of [-.36, .36]) for (let i = 0; i < 3; i++) f.klot(x * 1.03, .3, -.22 + i * .24, .042, [F.rod, F.himmel, F.gron][i], .6, 1, 1, 8); if (nos) { f.cyl(0, .56, -.5, .13, .13, .06, 0xf7cf5a, 14); for (let i = 0; i < 6; i++) { const a = i / 6 * P2; f.cyl(Math.cos(a) * .11, .65, -.5 + Math.sin(a) * .11, .003, .035, .13, 0xf7cf5a, 5); f.klot(Math.cos(a) * .11, .72, -.5 + Math.sin(a) * .11, .02, F.rod, 1, 1, 1, 6); } } }
  return f.geo();
}

// ---------- uppgraderingen syns: lampor vid nivå 2, girlang vid 3, guldkant vid 4 och en stjärna vid 5 ----------
export function gorPryd(niva, b, h, hojd) {
  const g = new T.Group(); if (niva < 2) return g; const f = new Form(), s = new Form(), x = b / 2 - .06, z = h / 2 - .06, y = Math.min(1.35, hojd * .62 + .3), horn = [[-x, z], [x, z], [x, -z], [-x, -z]];
  for (const [a, c] of horn) { f.cyl(a, y / 2, c, .022, .03, y, F.natt, 7); f.klot(a, y + .06, c, .085, LAMPA, 1, 1, 1, 9); f.cyl(a, .03, c, .07, .085, .06, F.natt, 8); }
  if (niva > 2) for (const [p, q] of [[horn[0], horn[1]], [horn[1], horn[2]], [horn[3], horn[0]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(3, Math.round(l / .24)); let o = null; for (let i = 0; i <= n; i++) { const u = i / n, d = [p[0] + (q[0] - p[0]) * u, y - Math.sin(u * Math.PI) * .16, p[1] + (q[1] - p[1]) * u]; if (o) { f.balk(o, d, .012, F.plommon, 4); const ex = (d[0] - o[0]) * .4, ez = (d[2] - o[2]) * .4, mx = (o[0] + d[0]) / 2, my = (o[1] + d[1]) / 2, mz = (o[2] + d[2]) / 2; s.yta([mx - ex, my, mz - ez], [mx + ex, my, mz + ez], [mx + ex * .1, my - .16, mz + ez * .1], [mx - ex * .1, my - .16, mz - ez * .1], HJ[i % 5], 0, .6, .8); } o = d; } }
  if (niva > 3) { for (const [p, q] of [[horn[0], horn[1]], [horn[1], horn[2]], [horn[2], horn[3]], [horn[3], horn[0]]]) f.balk([p[0], .05, p[1]], [q[0], .05, q[1]], .09, 0xf0b63a, 6); }
  if (niva > 4) { const st = new Form(); for (let i = 0; i < 5; i++) { const a = i / 5 * P2 + Math.PI / 2, a1 = a - P2 / 10, a2 = a + P2 / 10, R = .26, r = .11; for (const e of [-1, 1]) st.yta([0, 0, .06 * e], [Math.cos(a1) * r, Math.sin(a1) * r, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(a2) * r, Math.sin(a2) * r, 0], i & 1 ? 0xffd45e : 0xf7c23c, 0, .4, e); } const m = st.nat(dubbel); m.position.y = hojd + .42; g.add(m); g.stjarna = m; }
  g.add(f.nat()); if (s.p.length) g.add(s.nat(dubbel)); return g;
}
export { nalle, markis };
