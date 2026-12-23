// Ljudet: effekter från min lokala AI (audio/sfx) och små toner gjorda i webbläsaren. Saknas en fil spelas tonen i stället.
let A, ut, vind, kedjeT = 0;
export let pa = localStorage.getItem('coasterpark.ljud') !== '0';
export function vack() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  ut = A.createGain(); ut.gain.value = pa ? .7 : 0; ut.connect(A.destination);
  const b = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; A.brus = b;
  hamta(); document.addEventListener('visibilitychange', () => (document.hidden ? A.suspend() : A.resume()));
  const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .6; g.gain.value = 0; s.connect(f).connect(g).connect(ut); s.start(); vind = { f, g };
}
const BUF = {}, SLING = {}, FILER = ['kedja', 'rull', 'skrik', 'jubel', 'broms', 'boing', 'duns', 'bygg', 'foto', 'mynt', 'klick', 'pling', 'nej', 'gava', 'fanfar'];
// iPhone-appens filserver svarar utan status (0) på ljudfiler, därför räcker inte r.ok
async function hamta() {
  for (const n of FILER) try { const r = await fetch(`audio/sfx/${n}.m4a`); if (!r.ok && r.status !== 0) continue; const d = await r.arrayBuffer(); if (!d.byteLength) continue; BUF[n] = await new Promise((ok, nej) => A.decodeAudioData(d, ok, nej)); } catch { /* tonen spelas i stället */ }
}
function spela(n, v = 1, takt = 1) { const b = BUF[n]; if (!b) return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = takt; g.gain.value = v; s.connect(g).connect(ut); s.start(); return true; }
// en slinga som tonas upp och ner: kedjan i backen och hjulen mot spåret. Fogen göms genom att två lager går om varandra.
function slinga(n, v, takt = 1) {
  const b = BUF[n]; if (!b) return false; let q = SLING[n]; if (!q) { const g = A.createGain(); g.gain.value = 0; g.connect(ut); q = SLING[n] = { g, s: [0, .5].map((d) => { const s = A.createBufferSource(), h = A.createGain(); s.buffer = b; s.loop = true; h.gain.value = .7; s.connect(h).connect(g); s.start(0, b.duration * d); return s; }) }; }
  q.g.gain.setTargetAtTime(v, A.currentTime, .08); for (const s of q.s) s.playbackRate.setTargetAtTime(takt, A.currentTime, .1); return true;
}
export function satt(v) { pa = v; localStorage.setItem('coasterpark.ljud', v ? '1' : '0'); if (ut) ut.gain.value = v ? .7 : 0; }
function ton(f, l, typ = 'triangle', v = .12, till = f, vanta = 0) {
  if (!A) return; const t = A.currentTime + vanta, o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(till, t + l);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(ut); o.start(t); o.stop(t + l + .02);
}
function brus(fr, l, v, q = 1, vanta = 0) {
  if (!A) return; const t = A.currentTime + vanta, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = A.brus; f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + l * .2); g.gain.linearRampToValueAtTime(0, t + l); s.connect(f).connect(g).connect(ut); s.start(t, Math.random()); s.stop(t + l);
}
const TON = {
  klick: () => ton(620, .06, 'triangle', .1, 480),
  mynt: () => { ton(1180, .09, 'square', .035); ton(1760, .16, 'square', .035, 1760, .06); },
  pling: () => ton(1320 + Math.random() * 160, .09, 'triangle', .06, 1760),
  bygg: () => { brus(300, .18, .5); ton(150, .14, 'sine', .3, 80); },
  nej: () => ton(210, .2, 'sawtooth', .06, 150),
  rita: () => ton(900 + Math.random() * 200, .025, 'triangle', .03),
  klar: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, .28, 'triangle', .1, f, i * .09)),
  jubel: () => { for (let i = 0; i < 7; i++) brus(900 + Math.random() * 1500, .7 + Math.random() * .5, .16, 3, Math.random() * .3); },
  foto: () => { brus(3500, .08, .5); brus(2500, .1, .4, 1, .11); },
  kedja: () => { const n = performance.now(); if (n - kedjeT > 105) { kedjeT = n; brus(2100, .04, .34, 5); ton(190, .03, 'square', .03); } },
  boing: () => { ton(190, .5, 'sine', .3, 720); ton(260, .42, 'triangle', .14, 900, .03); },
  duns: () => { brus(140, .2, .9, .8); ton(110, .2, 'sine', .4, 48); ton(520, .3, 'triangle', .06, 240, .05); },
  plask: () => { brus(700, .5, .8, .6); brus(2600, .9, .45, .7, .05); brus(5200, .6, .2, .8, .12); },
  larm: () => { ton(740, .09, 'square', .05); },
  pipa: () => { ton(2300, .22, 'sine', .07, 2500); ton(2350, .3, 'sine', .07, 2300, .25); },
};
// [fil, styrka, spridning i tonhöjd]
const FIL = { klick: ['klick', .5, .04], mynt: ['mynt', .45, .08], pling: ['pling', .35, .1], bygg: ['bygg', .7, .06], nej: ['nej', .5, 0], jubel: ['jubel', .7, .05], foto: ['foto', .7, 0], boing: ['boing', .7, .1], duns: ['duns', .8, .1], skrik: ['skrik', .6, .05], broms: ['broms', .6, .03], fanfar: ['fanfar', .7, 0], gava: ['gava', .7, 0] };
TON.skrik = TON.jubel; TON.fanfar = TON.gava = TON.klar; TON.broms = () => brus(1800, .5, .3);
let kedjeStopp = 0; const kedjan = TON.kedja; TON.kedja = () => { if (!A) return; if (!slinga('kedja', .5)) { kedjan(); return; } clearTimeout(kedjeStopp); kedjeStopp = setTimeout(() => slinga('kedja', 0), 140); };
export const L = {}; for (const k in TON) { const q = FIL[k]; L[k] = q ? () => { if (A && !spela(q[0], q[1], 1 + (Math.random() - .5) * 2 * q[2])) TON[k](); } : TON[k]; }
export function fart(v) { if (!vind) return; const h = slinga('rull', v * .7, .7 + v * .5) ? .3 : .55; vind.g.gain.setTargetAtTime(v * h, A.currentTime, .12); vind.f.frequency.setTargetAtTime(300 + v * 1300, A.currentTime, .12); }
