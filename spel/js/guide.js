// Guiden: pekar på de riktiga knapparna och går vidare först när spelaren har gjort det. Steget räknas ut ur spelets läge,
// så att den hittar rätt även efter en omstart. Körs den igen från pausen byggs banan i en tom övningspark.
import { statPunkt } from './bana.js';
import { t } from './ord.js';
import { ikon } from './ikoner.js';
import { L as Lj } from './ljud.js';
import { stat } from './telefon.js';
import { aktiva } from './ekonomi.js';
const $ = (s) => document.querySelector(s), synlig = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < innerHeight ? r : null; };
const RUNDA = [[4, 0], [10, 0], [15, -3], [16, -9], [11, -14], [4, -13], [-1, -16], [-7, -14], [-12, -9], [-12, -3], [-8, 0], [-5, 0]];
export class Guide {
  constructor(sp) { this.sp = sp; this.pa = false; this.e = $('#guide'); this.n = ''; this.ut = 0; this.sedda = new Set(); this.e.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.hoppa')) return; ev.preventDefault(); this.skaka(); }); this.e.addEventListener('click', (ev) => { if (ev.target.closest('.hoppa')) this.klar(true); }); }
  borja() { if (this.sp.hemL.guide) return; this.pa = true; this.steg0 = performance.now(); }
  om() { this.sedda.clear(); this.pa = true; this.ovar = true; this.sp.ovning(); }
  skaka() { Lj.nej(); const r = this.e.querySelector('.ringen'); if (!r) return; r.classList.remove('skak'); void r.offsetWidth; r.classList.add('skak'); }
  klar(hoppat) { if (!this.pa) return; this.pa = false; this.sp.hemL.guide = 1; this.e.replaceChildren(); this.n = ''; stat(hoppat ? 'guide_hoppad' : 'intro_klar'); if (this.ovar) { this.ovar = false; this.sp.hem(); } this.sp.sparaNu(); if (!hoppat) { this.sp.hud.besked(t('gu.klart')); $('#uppdr').classList.add('puls'); } }
  // en liten belöning så fort banan är ritad: första mynten kommer inom 30 sekunder
  ritad() { const L = this.sp.park.L; if (L.ritad) return; L.ritad = 1; L.mynt += 150; stat('bana_ritad'); this.sp.hud.flyg('mynt', [innerWidth / 2, innerHeight * .4], 7); Lj.mynt(); this.sp.hud.besked(t('gu.ritad', 150)); }
  // vilket steg spelaren är på: [namn, det som ska tryckas, handens väg]
  nu() {
    const sp = this.sp, R = sp.rita, P = sp.park, ark = $('#ark'), b = P.L.banor.find((q) => !q.fardig), q = (s) => synlig($(s));
    if (sp.tur.pa) return null; if (R.pa === 'station') return ['station', '[data-g=har]'];
    if (R.pa === 'plan') return R.streck.length > 24 ? ['rita', null] : ['rita', null, () => RUNDA.map(([a, c]) => statPunkt(R.st, a, c)).map(([x, z]) => sp.scen.skarm(x, .1, z)).filter(Boolean)];
    if (R.pa === 'hojd') { if (R.raknar) return ['', null]; if (R.fore) return ['ghja', '[data-g=ghja]']; if (R.R?.fel.some((f) => f.typ !== 'kort') || R.R?.over.length) return $('[data-g=ratta]') ? ['ratta', '[data-g=ratta]'] : ['ratta', '[data-g=ghjalp]']; if (!R.undo.length) return ['backe', null, () => { const r = q('.remsa'); if (!r) return []; const x = r.left + r.width * .55, l = []; for (let i = 0; i <= 10; i++) l.push([x + i * r.width * .022, r.bottom - 26 - Math.sin(i / 10 * 3.14) * r.height * .32]); return l; }]; return ['prov', '[data-g=prov]']; }
    if (R.pa === 'prov') return $('.verktyg [data-g=oppna]') ? ['oppna', '.verktyg [data-g=oppna]'] : null;
    if (R.pa === 'vag') { if (b && !b.ansluten && R.slag === 'sudd') return ['vagval', '.val [data-v=vag]']; if (b && !b.ansluten) return ['vag', null, () => R.vagForslag(b).map(([x, z]) => sp.scen.skarm(x + .5, .05, z + .5)).filter(Boolean)]; return ['vagklar', '[data-g=vagklar]']; } if (R.pa) return null;
    const oppet = !ark.hidden; if (oppet && $('.kort2.tra')) return ['typ', '.kort2.tra']; if (oppet && $('.uppd.klar [data-r=hamta]')) return ['hamta', '.uppd.klar [data-r=hamta]']; if (oppet && $('.rutan')) return ['', null]; if (oppet && $('[data-r=oppna]')) return ['oppna', '[data-r=oppna]'];
    if (!b) return oppet ? ['', null] : ['bana', 'nav [data-h=bana]']; if (!b.provad || !b.oppen) return oppet ? ['', null] : ['stationen', null, () => { const s = sp.scen.skarm(b.st.x, 1, b.st.z); return s ? [s, s] : []; }];
    if (!b.ansluten) return ['vagar', 'nav [data-h=vag]']; const u = aktiva(P).find((x) => x.m === 'oppna' && x.klar); if (u && !oppet) return ['uppdrag', '#uppdr']; if (oppet) return ['', null]; if (!P.L.egna) return ['ak', 'nav [data-h=ak]']; return ['klar', null];
  }
  // kameran åker till stationen, annars kan den ligga utanför skärmen efter en omstart
  tillStationen() { const b = this.sp.park.L.banor.find((q) => !q.fardig); if (b) this.sp.scen.akTill(b.st.x, b.st.z + 3, 26); }
  tom() { if (this.n) { this.n = ''; this.e.replaceChildren(); } }   // aldrig en gammal ring kvar när skärmen har bytts
  steg() {
    const nu = performance.now(); if (!this.pa || nu - this.ut < 90) return; this.ut = nu; const s = this.nu(); if (s?.[0] === 'klar') return this.klar(); const mal = s?.[1] && $(s[1]), r = mal && synlig(mal), hand = s?.[2], n = s?.[0] || '';
    if (!n || (s[1] && !r)) return this.tom();
    if (r) { const k = [r.left, r.top, r.width].map(Math.round).join(); if (k !== this.lage) { this.lage = k; if (this.namn !== n) this.tom(); return; } }
    if (!this.sedda.has(n)) { this.sedda.add(n); stat('guide_steg_' + this.sedda.size, { v: n }); }
    const nyckel = n + (r ? this.lage : ['backe', 'rita', 'vag'].includes(n) ? (hand ? 'h' : 'x') + Math.round(($('.verktyg')?.getBoundingClientRect().top || 0) / 6) : hand ? 'h' : ''); if (nyckel !== this.n) { this.n = nyckel; this.namn = n; this.rita(n, r, hand); if (n === 'stationen') this.tillStationen(); }
    if (hand) this.fingret(hand());
  }
  rita(n, r, hand) {
    const nere = r ? r.top > innerHeight * .5 : !['rita', 'vag', 'stationen'].includes(n), txt = `<div class="bubbla ${r && !nere ? '' : 'uppe'}" style="${r ? (nere ? `bottom:${innerHeight - r.top + 22}px` : `top:${r.bottom + 22}px`) : ['backe', 'rita', 'vag'].includes(n) ? `bottom:${innerHeight - ($('.verktyg')?.getBoundingClientRect().top || 500) + 14}px` : n === 'stationen' ? `bottom:${innerHeight - ($('nav')?.getBoundingClientRect().top || innerHeight - 90) + 18}px` : 'top:calc(var(--ut) + 120px)'}"><p>${t('gu.' + (n === 'vagval' ? 'vag' : n))}</p><button class="hoppa">${t('gu.hoppa')}</button></div>`, m = 6;
    const hal = r ? [[0, 0, innerWidth, r.top - m], [0, r.bottom + m, innerWidth, innerHeight - r.bottom - m], [0, r.top - m, r.left - m, r.height + m * 2], [r.right + m, r.top - m, innerWidth - r.right - m, r.height + m * 2]].filter(([, , w, h]) => w > 0 && h > 0).map(([x, y, w, h]) => `<div class="morker" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`).join('') + `<div class="ringen" style="left:${r.left - m}px;top:${r.top - m}px;width:${r.width + m * 2}px;height:${r.height + m * 2}px"></div>` : '';
    this.e.innerHTML = hal + txt + (hand ? `<div class="handen">${ikon('hand')}</div>` : r ? `<div class="handen still" style="transform:translate(${Math.min(innerWidth - 60, r.left + r.width / 2)}px,${r.top + r.height * .55}px)">${ikon('hand')}</div>` : '');
  }
  fingret(l) { const h = this.e.querySelector('.handen'); if (!h || !l?.length) return; if (h.anim && h.antal === l.length && Math.hypot(h.p0[0] - l[0][0], h.p0[1] - l[0][1]) < 6) return; h.p0 = l[0]; h.antal = l.length; h.anim?.cancel(); h.anim = h.animate(l.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: Math.max(900, Math.min(3400, l.length * 260)), iterations: Infinity, easing: 'linear' }); }
}
