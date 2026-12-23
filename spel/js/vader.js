// Snön och blombladen som faller runt kameran. Färgen på marken, träden och taken sätts i former.js, scen.js och kvall.js.
import { T } from './former.js'; import { ARSTID, PLATS } from './arstid.js';
const BOX = [44, 24, 44];
export class Vader {
  constructor(scen) {
    this.s = scen; if (!ARSTID) return; const sno = ARSTID === 'vinter', n = this.n = sno ? 420 : 70, c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = sno ? '#fff' : '#ffc4da'; x.beginPath(); if (sno) { const g = x.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.arc(16, 16, 15, 0, 7); } else x.ellipse(16, 16, 13, 7.5, .7, 0, 7); x.fill();
    this.o = Array.from({ length: n }, () => [Math.random() * BOX[0], Math.random() * BOX[1], Math.random() * BOX[2], .7 + Math.random() * .6, Math.random() * 6.28]); const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    this.m = new T.Points(g, new T.PointsMaterial({ map: t, size: sno ? .38 : .42, transparent: true, depthWrite: false, fog: false, opacity: .92 })); this.m.frustumCulled = false; scen.s.add(this.m); this.fall = sno ? 1.5 : .8; this.t = 0;
  }
  steg(dt) {
    if (!this.m) return; this.m.visible = !PLATS.strand; if (PLATS.strand) return; this.t += dt; const k = this.s.kam.position, m = this.s.akKam ? k : this.s.mal, y0 = this.s.akKam ? k.y - 8 : 0, p = this.g.attributes.position.array, W = (v, c, b) => c + ((v - c) % b + b * 1.5) % b - b / 2;
    this.o.forEach((q, i) => { q[1] -= this.fall * q[3] * dt; p[i * 3] = W(q[0] + Math.sin(this.t * .7 + q[4]) * .7 + this.t * .35, m.x, BOX[0]); p[i * 3 + 1] = y0 + ((q[1] - y0) % BOX[1] + BOX[1]) % BOX[1]; p[i * 3 + 2] = W(q[2] + Math.cos(this.t * .5 + q[4]) * .5, m.z, BOX[2]); }); this.g.attributes.position.needsUpdate = true;
  }
}
