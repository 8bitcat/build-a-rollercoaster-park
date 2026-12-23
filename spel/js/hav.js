// Havet bakom stranden: vågor som rullar in, skum i strandkanten, segelbåtar och ett fyrtorn.
import { T, F, Form, mattMat } from './former.js'; import { PLATS } from './arstid.js';
export class Hav {
  constructor(scen) { this.s = scen; this.t = 0; this.visa(); }
  bygg() {
    const g = this.g = new T.Group(), v = this.u = { t: { value: 0 }, k: { value: 0 } };
    // z = 3 är strandkanten i mitten; vattnet når längre upp vid sidorna
    const m = new T.Mesh(new T.PlaneGeometry(260, 118).rotateX(-Math.PI / 2).translate(26, .02, -53), new T.ShaderMaterial({ uniforms: v, transparent: true, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `uniform float t,k;varying vec3 p;
      float vag(float x,float s){return sin(x*.21+t*.5*s)*.9+sin(x*.53-t*.36+s)*.45;}
      void main(){float d=-(p.z+1.5)+vag(p.x,1.)*.5+sin(t*.55)*.55;vec3 a=vec3(.50,.86,.84),b=vec3(.20,.66,.80),c=vec3(.12,.42,.68);vec3 q=mix(a,b,smoothstep(0.,7.,d));q=mix(q,c,smoothstep(5.,34.,d));
      float s=0.;for(int i=0;i<4;i++){float f=float(i),y=mod(f*7.5+26.-t*.9,30.);s+=smoothstep(.34,.1,abs(d-y-vag(p.x+f*17.,1.+f)*.8))*smoothstep(30.,14.,y)*step(.15,sin(p.x*.33+f*2.1+vag(p.x,2.)))*.75;}
      s+=smoothstep(.75,.1,abs(d-.35))*.95;q=mix(q,vec3(1.,1.,.98),clamp(s,0.,1.));q=mix(q,mix(q,vec3(1.,.82,.62),.5),smoothstep(34.,95.,d)*.8);q=mix(q,q*vec3(.24,.27,.5)+vec3(.0,.0,.04),k);q=mix(q,vec3(.045,.042,.14),k*smoothstep(8.,90.,d));gl_FragColor=vec4(q,smoothstep(-.15,.25,d)*mix(.82,1.,smoothstep(0.,5.,d)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); m.renderOrder = 1; g.add(m);
    const bat = (c) => { const f = new Form(); f.lada(0, .35, 0, 3.2, .7, 1.2, F.gradde, .3); f.lada(0, .62, 0, 3.3, .14, 1.25, c, .06); f.cyl(.2, 2.6, 0, .05, .06, 4, F.tramork, 8); for (const e of [1, -1]) { f.yta([.3, .95, .04 * e], [1.7, 1, .04 * e], [.3, 4.5, .04 * e], [.3, 4.5, .04 * e], c, 0, .2, e); f.yta([.3, 4.5, -.04 * e], [1.7, 1, -.04 * e], [.3, .95, -.04 * e], [.3, .95, -.04 * e], c, 0, .2, -e); f.yta([.1, 1, .04 * e], [.1, 4.1, .04 * e], [-1.3, 1.05, .04 * e], [-1.3, 1.05, .04 * e], F.gradde, 0, .2, e); f.yta([-1.3, 1.05, -.04 * e], [.1, 4.1, -.04 * e], [.1, 1, -.04 * e], [.1, 1, -.04 * e], F.gradde, 0, .2, -e); } const o = f.nat(mattMat); o.scale.setScalar(1.35); g.add(o); return o; };
    this.batar = [bat(F.rod), bat(F.senap), bat(F.himmel)];
    const f = new Form(), X = 62, Z = -16; for (let i = 0; i < 9; i++) f.klot(X + Math.cos(i * .7) * (3 + (i % 3)), .1, Z + Math.sin(i * .7) * 3.4, 2 + (i % 3) * .5, i & 1 ? 0xb09c8c : 0xc4b2a0, 1.3, .55, 1, 9); for (let i = 0; i < 5; i++) f.cyl(X, 2.2 + i * 1.7, Z, 1.25 - i * .12, 1.37 - i * .12, 1.7, i & 1 ? F.gradde : F.rod, 18); f.cyl(X, 10.1, Z, 1.15, 1.15, .22, F.plommon, 18); f.cyl(X, 10.8, Z, .58, .58, 1.2, 0xfff0b8, 14); f.cyl(X, 11.8, Z, .02, .85, .9, F.rod, 16); g.add(f.nat(mattMat)); this.s.s.add(g);
  }
  visa() { const p = PLATS.strand; if (p && !this.g) this.bygg(); if (this.g) this.g.visible = p; this.s.omg.kullar.visible = !p; }
  steg(dt) { if (!PLATS.strand) return; this.t += dt; this.u.t.value = this.t; this.u.k.value = this.s.kvall.k; this.batar.forEach((o, i) => { const x = ((this.t * (.5 + i * .16) + i * 47) % 130); o.position.set(-40 + (i & 1 ? 130 - x : x), -.12 + Math.sin(this.t * 1.1 + i * 2) * .1, -18 - i * 13); o.rotation.set(Math.sin(this.t * .8 + i) * .05, i & 1 ? Math.PI : 0, Math.sin(this.t + i) * .06); }); }
}
