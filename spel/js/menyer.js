// Allt runt parken: butik, gåva, album, dagens mål, paus, vänner och fler spel. Ritar biljetter och säger till spelet vad spelaren valde.
import { MANAD } from './arstid.js';
import { gorKandis } from './former4.js';
import { t, tal, dec, ALLA, SPR } from './ord.js';
import { ikon } from './ikoner.js';
import { L as Lj, satt, pa as ljudPa } from './ljud.js';
import * as M from './meta.js';
import * as Kop from './shop.js';
import * as Notis from './notify.js';
import { gladStund, satteBetyg } from './rate.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, BUNDLE, STATS_APP, APP_STORE_ID } from './config.js';
import { stat, stat8, oppna, minne, tillagg } from './telefon.js';
const $ = (s) => document.querySelector(s), guld = (n) => `${ikon('guld')}${tal(n)}`, mynt = (n) => `${ikon('mynt')}${tal(n)}`, rad = (kl, h) => `<div class="rad ${kl}">${h}</div>`, kn = (r, h, kl = '', v = '') => `<button class="kn ${kl}" data-r="${r}" data-v="${v}">${h}</button>`;
const TEMAN = Object.keys(M.TEMAPRIS), hex = (c) => '#' + c.toString(16).padStart(6, '0');
const lon = (g) => [g.guld && `<span>${ikon('guld')}<b>${tal(g.guld)}</b></span>`, g.mynt && `<span>${ikon('mynt')}<b>${tal(g.mynt)}</b></span>`].filter(Boolean).join('');
export class Menyer {
  constructor(sp) {
    this.sp = sp; this.kort = {}; Kop.koppla({ ge: (k) => { M.ge(this.L, k); sp.sparaNu(); }, har: (nr) => this.L.kvitton.includes(nr), bokford: (nr) => this.L.kvitton.push(nr), ager: (k) => !!this.L.agt[k] });
    Kop.oppnaButiken((k) => { sp.sparaNu(); if (k) this.tack(k); if ($('.butik')) this.butik('uppdatering', this.bflik); });
    const url = tillagg('App'); url?.addListener?.('appUrlOpen', (e) => { const k = vanner.kodUrLank(e?.url); if (k) sp.hud.sedan(() => this.vanner(k)); });
  }
  get L() { return this.sp.hemL; } get hud() { return this.sp.hud; }
  butikPa() { return this.L.pass > 1 || this.L.niva > 2; }
  prickar() { const L = this.L; return { gava: M.gavaKlar(L), butik: this.butikPa() && L.agt.visat && !L.agt.startpaket && !L.agt.sett, album: !!L.agt.nyKandis }; }
  // ett tryck som ger något: biljetterna flyger från knappen till räknaren
  ge(g, fran) { if (g?.guld) this.hud.flyg('guld', fran, g.guld); if (g?.mynt) this.hud.flyg('mynt', fran, Math.min(12, 4 + g.mynt / 200)); Lj.mynt(); this.sp.sparaNu(); }

  // ---------- butiken ----------
  butik(plats = 'hud', flik = 'biljetter') {
    if (plats !== 'uppdatering') stat8('butik', plats); const L = this.L, A = L.agt; this.plats = plats === 'uppdatering' ? this.plats : plats; this.bflik = flik; A.sett = 1; const B = this.sp.bilder;
    const varor = `${A.startpaket ? '' : `<div class="vara hem"><img src="${B['t-katt']}" alt=""><div><b>${t('bu.startpaket')}</b><p>${mynt(4000)} ${guld(60)}<br>${t('bu.katt')}</p></div>${kn('kop', Kop.prisFor('startpaket'), 'liten gron', 'startpaket')}</div>`}${A.grundare ? '' : `<div class="vara stort"><div class="tagrad">${['guld', 'raket', 'drake', 'anka'].map((k) => `<img src="${B['t-' + k]}" alt="">`).join('')}</div><div><b>${t('bu.grundare')}</b><p>${t('bu.grundaret', M.VAXLA * 50)}</p></div>${kn('kop', Kop.prisFor('grundare'), 'liten gron', 'grundare')}</div>`}
      ${A.nattvakt ? '' : `<div class="vara">${ikon('mane')}<div><b>${t('bu.nattvakt')}</b><p>${t('bu.nattvaktt')}</p></div>${kn('kop', Kop.prisFor('nattvakt'), 'liten gron', 'nattvakt')}</div>`}
      <div class="tre-varor">${['liten', 'mellan', 'stor'].map((k) => `<button data-r="kop" data-v="${k}">${ikon('guld')}<b>${tal(Kop.VAROR[k].guld)}</b>${Kop.merAn(k) > 0 ? `<em>${t('bu.mer', Kop.merAn(k))}</em>` : '<em></em>'}<span>${Kop.prisFor(k)}</span></button>`).join('')}</div>
      <div class="vara">${ikon('mynt')}<div><b>${t('bu.vaxla', M.vaxlat(L))}</b><p>${t('bu.vaxlat')}</p></div>${kn('vaxla', guld(M.VAXLA), 'liten senap' + (L.guld < M.VAXLA ? ' gra' : ''))}</div>
      <div class="lankar"><button class="lank" data-r="aterst">${t('ba.aterst')}</button></div>`;
    const tag = `<h3>${t('bu.tag')}</h3><div class="saker bild fyra">${TEMAN.map((k) => { const h = L.teman.includes(k); return `<button data-r="tema" data-v="${k}" class="${h ? 'har' : ''}"><img src="${B['t-' + k]}" alt=""><b>${t('te.' + k)}</b><span>${h ? '✓' : guld(M.TEMAPRIS[k])}</span></button>`; }).join('')}</div><h3>${t('bu.rals')}</h3><div class="ralfarg">${Object.entries(M.RALFARG).map(([k, [c, p]]) => `<button data-r="ralf" data-v="${k}" class="${A['r-' + k] ? 'har' : ''}"><i style="background:${hex(c)}"></i><span>${A['r-' + k] ? '✓' : guld(p)}</span></button>`).join('')}</div>`;
    this.hud.ark(`<div class="butik"><h2>${t('n2.butik')} <small>${guld(L.guld)}</small></h2>${this.sp.flikar(['biljetter', 'tag'], flik, 'bf.')}${flik === 'tag' ? tag : varor}</div>`, async (r, v, e) => {
      if (r === 'flik') { this.butik('uppdatering', v); return false; }
      if (r === 'kop') { this.kop(v); return false; }
      if (r === 'vaxla') { const n = M.vaxla(L); if (!n) { this.slutGuld(M.VAXLA); return false; } this.ge({ mynt: n }, e); setTimeout(() => $('.butik') && this.butik('uppdatering', flik), 650); return false; }
      if (r === 'aterst') { this.aterst(); return false; }
      if (r === 'tema') { if (!L.teman.includes(v)) { if (this.sp.prova('tag', v, null, () => this.butik('prova', 'tag'))) return false; if (!M.kopTema(L, v)) { this.slutGuld(M.TEMAPRIS[v]); return false; } Lj.klar(); stat('utseende', { sku: v }); this.sp.sparaNu(); } this.valjBana((b) => { b.tema = v; }); return false; }
      if (r === 'ralf') { if (!A['r-' + v]) { if (this.sp.prova('rals', v, null, () => this.butik('prova', 'tag'))) return false; if (!M.kopFarg(L, v)) { this.slutGuld(M.RALFARG[v][1]); return false; } Lj.klar(); stat('utseende', { sku: 'r_' + v }); this.sp.sparaNu(); } this.valjBana((b) => { b.farg = M.RALFARG[v][0]; }); return false; }
    });
  }
  slutGuld(n) { Lj.nej(); window.balans8?.valutaSlut(); stat('pengar_racker_inte'); this.hud.besked(t('bu.saknar', n - this.L.guld)); if (this.bflik !== 'biljetter') this.butik('guld', 'biljetter'); }
  // utseendet sätts på en bana direkt när det är köpt
  valjBana(gor) {
    const P = this.sp.park, l = P.L.banor, klar = (b) => { gor(b); this.sp.scen.synka(); this.sp.sparaNu(); Lj.klar(); const n = this.sp.scen.nat.get(b.id); void n; this.sp.scen.akTill(b.st.x, b.st.z + 3, 26); setTimeout(() => this.sp.scen.konfetti(b.st.x, 2.4, b.st.z, 60), 450); };
    if (!l.length) return this.hud.besked(t('bu.senare')); if (l.length === 1) { klar(l[0]); return this.hud.stang(); }
    this.hud.ark(`<h2>${t('bu.vilken')}</h2>${l.map((b) => this.sp.banrad(b)).join('')}`, (r, v) => { if (r === 'bana') klar(l.find((b) => b.id === +v)); });
  }
  async kop(k) {
    if (this.vantar) return; this.vantar = 1; $('.arket')?.classList.add('kopvantar'); const r = await Kop.kop(k, this.plats || 'butik'); this.vantar = 0; $('.arket')?.classList.remove('kopvantar');
    if (r === 'ok') return this.tack(k); if (r === 'webb') this.hud.besked(t('bu.webb')); if (r === 'vantar') this.hud.besked(t('bu.vantar')); if (r === 'fel') { Lj.nej(); this.hud.besked(t('bu.fel')); } if (r === 'agt') this.hud.besked(t('bu.agt'));
  }
  tack(k) {
    Lj.klar(); Lj.jubel(); const g = { startpaket: { mynt: 4000, guld: 60 }, grundare: { guld: 500 }, liten: { guld: 50 }, mellan: { guld: 300 }, stor: { guld: 700 } }[k] || {};
    this.hud.ruta(`<h2>${t('bu.tack')}</h2>${k === 'startpaket' || k === 'grundare' ? `<img class="selb stor" src="${this.sp.bilder[k === 'grundare' ? 't-guld' : 't-katt']}" alt="">` : k === 'nattvakt' ? `<div class="medalj">${ikon('mane')}</div>` : ''}<p>${t('bu.' + (VARUTEXT[k] || 'guldt'), M.VAXLA * 50)}</p><div class="lon">${lon(g)}</div>${rad('', k === 'startpaket' || k === 'grundare' ? kn('tag', t('bu.satt'), 'stor') : kn('ok', t('l.toppen'), 'stor'))}`, (r, v, e) => { if (g.guld) this.hud.flyg('guld', e, 10); if (g.mynt) this.hud.flyg('mynt', e, 10); if (r === 'tag') setTimeout(() => this.butik('tack', 'tag'), 220); });
  }
  async aterst() { const n = await Kop.aterstall(); this.hud.besked(n === 'webb' ? t('bu.webb') : n === 'fel' ? t('bu.fel') : n > 0 ? t('ba.klart') : t('ba.inget')); }
  // startpaketet visas en gång, från tredje passet, efter en vinst
  erbjud() { const A = this.L.agt; if (A.visat || A.startpaket || this.L.pass < 3 || !Kop.kopFinns()) return false; A.visat = 1; this.sp.sparaNu(); stat('erbjudande_visat', { sku: 'startpaket' }); this.hud.sedan(() => this.hud.ruta(`<h2>${t('bu.startpaket')}</h2><img class="selb stor" src="${this.sp.bilder['t-katt']}" alt=""><p>${t('bu.katt')}</p><div class="lon">${lon({ mynt: 4000, guld: 60 })}</div>${rad('', kn('nej', t('bu.nejtack'), 'papper') + kn('ja', Kop.prisFor('startpaket'), 'gron stor'))}`, (r) => { if (r === 'ja') { this.plats = 'erbjudande'; this.kop('startpaket'); } })); return true; }
  // när mynten tar slut: hur långt det är kvar, gratisvägen och bytet. Högst en gång per pass.
  brist(n) {
    const L = this.L, takt = Math.round(this.sp.park.takt || L.takt || 0), v = M.vaxlat(L); stat('pengar_racker_inte'); if (this.bristVisad || !this.butikPa() || this.sp.guide?.pa) return false; this.bristVisad = 1;
    this.hud.ruta(`<h2>${t('r.mynt', n)}</h2>${takt > 20 ? `<p>${t('br.takt', takt, Math.max(1, Math.ceil(n / takt)))}</p>` : `<p>${t('br.tips')}</p>`}<div class="rad hog">${L.guld >= M.VAXLA ? kn('vaxla', `${guld(M.VAXLA)} → ${mynt(v)}`, 'senap') : ''}${kn('butik', t('n2.butik'), 'gron')}${kn('ok', t('br.vanta'), 'papper')}</div>`, (r, _, e) => { if (r === 'vaxla') this.ge({ mynt: M.vaxla(L) }, e); if (r === 'butik') setTimeout(() => this.butik('brist'), 220); }); return true;
  }

  // ---------- stämpelkortet ----------
  gava() {
    const L = this.L, S = L.stampel, klar = M.gavaKlar(L), n = S.n % M.STAMPEL, fyllda = klar ? n : n || M.STAMPEL, val = M.gavaVal(L);
    this.hud.ark(`<h2>${t('n2.gava')}</h2><p>${klar ? t('ga.valj') : t('ga.imorgon')}</p><div class="stampelkort">${Array.from({ length: M.STAMPEL }, (_, i) => `<i class="${i < fyllda ? 'pa' : i === fyllda && klar ? 'nu' : ''}" style="--v:${(i * 47 % 31) - 15}deg">${i < fyllda ? ikon('bana') : i === M.STAMPEL - 1 ? ikon('gava') : i + 1}</i>`).join('')}</div>${S.svit > 1 ? `<p class="marke">${t('ga.svit', S.svit)}</p>` : ''}${klar ? `<div class="gavor">${val.map((g, i) => `<button data-r="ta" data-v="${i}">${lon(g)}<u>${t('ga.ta')}</u></button>`).join('')}</div>` : rad('', kn('x', t('l.toppen'), 'stor'))}`, (r, v, e) => {
      if (r !== 'ta') return; const g = M.taGava(L, +v); if (!g) return; e.classList.add('riven'); this.ge(g, e); Lj.gava(); stat('gava', { v: S.n }); setTimeout(() => { if (S.n % M.STAMPEL === 0) { this.glad('stampel'); } this.gava(); }, 900); return false;
    });
  }

  // ---------- albumet ----------
  alla() { const saknas = Object.keys(M.KANDISAR).filter((k) => !this.kort[k]); if (saknas.length) Object.assign(this.kort, this.sp.scen.bilder(saknas.map((k) => [k, () => gorKandis(k)]), 1)); }
  album() {
    this.alla(); const L = this.L, n = M.fotade(L), kort = (k, D) => `<button data-r="k" data-v="${k}" class="s${D.sall} ${L.kandis[k] ? '' : 'okand'}"><span><img src="${this.kort[L.kandis[k] ? k : k + '-s']}" alt=""></span><b>${L.kandis[k] ? t('kn.' + k) : '?'}</b></button>`, alla = Object.entries(M.KANDISAR), nar = (k) => new Intl.DateTimeFormat(document.documentElement.lang || 'en', { month: 'long' }).format(new Date(2026, MANAD[M.KANDISAR[k].arstid], 15)); delete L.agt.nyKandis; this.hud.ark(`<h2>${t('n2.album')} <small>${n}/${M.KVAR}</small></h2><p>${t('al.text')}</p><div class="album">${alla.filter(([, D]) => !D.arstid && !D.plats).map((q) => kort(...q)).join('')}</div><p class="smatt">${t('al.alla', 100)}</p><h3>${t('al.arstid')}</h3><div class="album">${alla.filter(([, D]) => D.arstid).map((q) => kort(...q)).join('')}</div><h3>${t('st.namn')}</h3><div class="album">${alla.filter(([, D]) => D.plats).map((q) => kort(...q)).join('')}</div>`, (r, k) => { if (r === 'k') { const har = L.kandis[k]; Lj.klick(); this.hud.ark(`<div class="kvisning ${har ? '' : 'okand'} s${M.KANDISAR[k].sall}"><span><img src="${this.kort[har ? k : k + '-s']}" alt=""></span></div><h2>${har ? t('kn.' + k) : t('al.okand')}</h2><p>${har ? t('al.foton', har) : M.KANDISAR[k].arstid ? t('al.manad') : t('al.kommer')} <b>${M.KANDISAR[k].arstid ? nar(k) : M.KANDISAR[k].plats ? t('st.namn') : t('kl.' + k)}</b></p>${har ? '' : `<p>${t('al.ger', 1 + M.KANDISAR[k].sall * 2)}</p>`}${rad('', kn('till', t('al.till'), 'stor'))}`, (q) => { if (q === 'till') { this.album(); return false; } }); return false; } });
  }
  fota(g) {
    const r = M.fota(this.sp.park, g); if (!r) return; const s = this.sp.scen.skarm(g.x, 1.3, g.z) || [innerWidth / 2, innerHeight / 2]; Lj.foto(); const b = document.createElement('div'); b.className = 'blixt'; document.body.append(b); setTimeout(() => b.remove(), 500); this.sp.scen.konfetti(g.x, 1.6, g.z, r.ny ? 70 : 24); stat('kand_gast', { v: r.k });
    if (!r.ny) { this.hud.besked(t('al.igen', t('kn.' + r.k))); return this.ge({ mynt: r.mynt }, s); } this.L.agt.nyKandis = 1; this.sp.sparaNu(); this.alla();
    setTimeout(() => this.hud.sedan(() => { Lj.klar(); this.hud.ruta(`<h2>${t('al.ny')}</h2><figure class="s${M.KANDISAR[r.k].sall}"><img src="${this.kort[r.k]}" alt=""><figcaption>${t('kn.' + r.k)}</figcaption></figure><div class="lon">${lon({ guld: r.guld })}</div>${rad('', kn('album', t('n2.album'), 'papper') + kn('ok', t('u.hamta'), 'stor'))}`, (q, _, e) => { this.hud.flyg('guld', e, r.guld); Lj.mynt(); if (q === 'album') setTimeout(() => this.album(), 220); }); }), 700);
  }

  // ---------- dagens mål ----------
  krav(m) { return ['fart', 'hojd0', 'hojd1', 'langd0', 'langd1', 'luft', 'loop', 'skrack1'].filter((k) => m[k] != null).map((k) => t('dm.' + k, k === 'luft' ? dec(m[k]) : m[k])); }
  idag() {
    const L = this.L, m = M.dagensBana(undefined, L.niva), klar = M.dagensBanKlar(L), tagen = L.dagens.bana, l = M.dagensUppdrag(this.sp.park), p = l.filter((u) => u.tagen).length;
    return `<div class="dagbana ${tagen ? 'tagen' : klar ? 'klar' : ''}"><small>${t('dm.rub')}</small><b>${t('db.' + m.id)}</b><ul>${this.krav(m).map((s) => `<li>${s}</li>`).join('')}</ul><em>${tagen ? '✓' : guld(8)}</em>${tagen ? `<p>${t('dm.imorgon')}</p>` : klar ? kn('dagb', t('u.hamta'), 'liten gron') : kn('bygg', t('dm.bygg'), 'liten')}</div>${l.map((u) => `<div class="uppd ${u.klar ? 'klar' : ''} ${u.tagen ? 'tagen' : ''}"><b>${t('u.' + u.m, u.n)}</b><i style="--v:${u.nu / u.n * 100}%"></i><span>${tal(u.nu)} / ${tal(u.n)}</span><em>${u.tagen ? '✓' : guld(u.guld)}</em>${u.klar && !u.tagen ? kn('dagt', t('u.hamta'), 'liten', u.i) : ''}</div>`).join('')}<p class="smatt">${p < 3 ? t('dm.alla', 3) : t('dm.klart')}</p>`;
  }
  idagKlar() { return (!this.L.dagens.bana && !!M.dagensBanKlar(this.L)) || M.dagensUppdrag(this.sp.park).some((u) => u.klar && !u.tagen); }
  idagTa(r, v, e) { const g = r === 'dagb' ? M.taDagensBana(this.sp.park) : M.taDagens(this.sp.park, +v); if (!g) return; stat(r === 'dagb' ? 'dagens_bana' : 'dagens_uppdrag'); this.ge(g, e); if (r === 'dagb') { Lj.jubel(); this.glad('dagens'); } }

  // ---------- paus och inställningar ----------
  paus() {
    const L = this.L; this.sp.paus = true; const V = (k, ik, h) => `<button data-r="${k}">${ikon(ik)}<span>${h}</span></button>`; this.hud.ark(`<h2>${t('pa.rub')}</h2>${rad('', kn('x', t('pa.fort'), 'stor gron'))}<div class="val2">${V('ljud', ljudPa ? 'ljud' : 'tyst', t(ljudPa ? 'pa.ljudpa' : 'pa.ljudav'))}${V('notis', 'klocka', t(Notis.notiserPa() ? 'pa.notispa' : 'pa.notisav'))}${V('butik', 'butik', t('n2.butik'))}${V('guide', 'hand', t('pa.guide'))}${V('sprak', 'jord', ALLA[SPR])}${V('vanner', 'vanner', t('va.rub'))}${V('fler', 'stj', t('pa.fler'))}${APP_STORE_ID ? V('betyg', 'medalj', t('pa.betyg')) : ''}${V('aterst', 'angra', t('ba.aterst'))}</div><div class="lankar"><button class="lank" data-r="priv">${t('pa.priv')}</button><button class="lank" data-r="supp">${t('pa.supp')}</button></div><p class="smatt mitt">Build a Rollercoaster Park Sim ${VERSION}</p>`, (r, v) => {
      if (r === 'ljud') { satt(!ljudPa); Lj.klick(); this.paus(); return false; }
      if (r === 'notis') { Notis.vaxla(!Notis.notiserPa()); setTimeout(() => $('.val2') && this.paus(), 250); return false; }
      if (r === 'aterst') { this.aterst(); return false; } if (r === 'priv') { oppna(WEB + 'spel/privacy.html'); return false; } if (r === 'supp') { oppna(WEB + 'spel/support.html'); return false; } if (r === 'betyg') { satteBetyg(); return false; }
      this.sp.paus = false; if (r === 'sprak') { this.sprak(); return false; } if (r === 'butik') { this.butik('paus'); return false; } if (r === 'vanner') { this.vanner(); return false; } if (r === 'fler') { this.fler(); return false; } if (r === 'guide') setTimeout(() => this.sp.guide.om(), 220);
    });
  }
  sprak() { this.hud.ark(`<h2>${t('pa.sprak')}</h2><div class="sprak">${Object.entries(ALLA).map(([k, n]) => `<button data-r="s" data-v="${k}" class="${k === SPR ? 'vald' : ''}">${n}</button>`).join('')}</div>`, (r, v) => { if (r === 's' && v !== SPR) { localStorage.setItem('coasterpark.sprak', v); this.sp.spara(); location.reload(); } }); }
  async fler() {
    this.hud.ark(`<h2>${t('pa.fler')}</h2><p>${t('pa.flert')}</p><div class="fler"></div>`, (r, v) => { if (r === 'app') { const a = this.appar[v]; stat8('flerSpel', a.bundle?.split('.').pop() || a.id); oppna(a.url); return false; } });
    this.appar = await window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv: [] }) || []; const e = $('.fler'); if (e) e.innerHTML = this.appar.map((a, i) => `<button data-r="app" data-v="${i}">${a.ikon ? `<img src="${a.ikon}" alt="">` : ikon('stj')}<b></b></button>`).join('') || `<p>${t('va.nat')}</p>`; e?.querySelectorAll('b').forEach((q, i) => { q.textContent = this.appar[i].namn; });
  }

  // ---------- vänner: byt kod, dela en bana och åk varandras ----------
  namn(kod) { return minne.las('namn', {})[kod] || t('va.van', kod.slice(0, 3) + ' ' + kod.slice(3)); }
  vanner(ny) {
    const rita = () => { const l = vanner.cachad()?.vanner || [], kod = vanner.kod(), egna = this.sp.park.L.banor.filter((b) => b.provad && !b.fardig), e = $('.vannerna'); if (!e) return; e.innerHTML = `<div class="kodrad"><small>${t('va.din')}</small><b>${kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '··· ···'}</b>${kn('delakod', t('va.bjud'), 'liten gron')}</div><div class="kodrad in"><input inputmode="numeric" maxlength="7" placeholder="${t('va.skriv')}" value="${ny || ''}">${kn('lagg', t('va.lagg'), 'liten')}</div>${egna.length ? kn('delab', t('va.delab'), 'senap bred') : `<p class="smatt">${t('va.ingen')}</p>`}${this.rekordrader(vanner.cachad()?.rekord)}<div class="lista">${l.map((v) => `<div class="anst">${ikon('gast')}<div><b class="vn" data-r="namn" data-v="${v.kod}">${''}</b><span>${v.inne ? t('va.inne') : t('l.niva', Math.max(1, v.rang))}</span></div>${v.bana ? kn('akv', t('n.ak'), 'liten', v.kod) : ''}<button class="kryss2" data-r="bort" data-v="${v.kod}" aria-label="✕">${ikon('kryss')}</button></div>`).join('') || `<p class="smatt">${t('va.tomt')}</p>`}</div>`; this.rekordnamn(e, vanner.cachad()?.rekord || []); e.querySelectorAll('.vn').forEach((q) => { q.textContent = this.namn(q.dataset.v); }); };
    this.hud.ark(`<h2>${t('va.rub')}</h2><div class="vannerna"></div>`, (r, v) => {
      if (r === 'delakod') { this.dela(t('va.text', vanner.kod() || ''), vanner.delaLank()); return false; }
      if (r === 'lagg') { const k = String($('.vannerna input').value).replace(/\D/g, ''); vanner.laggTill(k).then((s) => { this.hud.besked(t(s.ok ? 'va.klar' : s.fel === 'nat' ? 'va.nat' : s.fel === 'egen' ? 'va.egen' : 'va.fel')); if (s.ok) { ny = ''; Lj.klar(); stat('van_tillagd'); rita(); } else Lj.nej(); }); return false; }
      if (r === 'namn') { this.bytNamn(v); return false; } if (r === 'bort') { vanner.taBort(v).then(rita); return false; }
      if (r === 'delab') { const l = this.sp.park.L.banor.filter((b) => b.provad && !b.fardig); this.hud.ark(`<h2>${t('va.vilken')}</h2>${l.map((b) => this.sp.banrad(b)).join('')}`, async (q, i) => { if (q !== 'bana') return; const s = await vanner.delaBana(this.sp.park.delbar(l.find((b) => b.id === +i))); this.hud.besked(t(s?.ok ? 'va.delad' : 'va.nat')); if (s?.ok) { this.L.delad = +i; this.sp.spara(); stat('bana_delad'); Lj.klar(); } }); return false; }
      if (r === 'akv') { vanner.bana(v).then((s) => { if (!s?.ok) return this.hud.besked(t('va.nat')); this.hud.stang(); stat('van_bana'); setTimeout(() => this.sp.besok(s.bana, v), 220); }); return false; }
    }); rita(); (vanner.kod() ? Promise.resolve() : vanner.reg()).then(() => vanner.lista()).then(rita);
  }
  // rekordlistan på en delad bana
  rekordrader(l) { const min = vanner.kod(); return l?.length ? `<div class="rekord"><small>${t('va.rekord')}</small>${l.slice(0, 5).map((r, i) => `<div class="${r.kod === min ? 'jag' : ''}"><b>${i + 1}</b><span></span><i>${ikon('mynt')}${tal(r.poang)}</i></div>`).join('')}</div>` : ''; }
  rekordnamn(e, l) { e.querySelectorAll('.rekord span').forEach((q, i) => { q.textContent = l[i].kod === vanner.kod() ? t('va.du') : this.namn(l[i].kod); }); }
  // efter en åktur på en väns bana, eller på min egen som jag har delat
  async visaRekord(b, poang) { const kod = this.sp.besokt ? this.sp.besoktKod : this.L.delad === b.id ? vanner.kod() : null; if (!kod) return; const s = await vanner.rekord(kod, poang), e = $('.rekordplats'); if (!e || !s?.rekord?.length) return; e.innerHTML = this.rekordrader(s.rekord); this.rekordnamn(e, s.rekord); if (s.rekord[0].kod === vanner.kod() && s.rekord.length > 1) Lj.jubel(); }
  bytNamn(kod) { this.hud.ark(`<h2>${t('va.namn')}</h2><div class="kodrad in"><input class="vnamn" maxlength="18">${kn('ok', t('w.klar'), 'liten gron')}</div>`, (r) => { if (r === 'ok') { const N = minne.las('namn', {}); N[kod] = $('.vnamn').value.trim(); minne.spara('namn', N); this.vanner(); return false; } }); $('.vnamn').value = minne.las('namn', {})[kod] || ''; }
  async dela(text, url) { try { const S = tillagg('Share'); if (S) await S.share({ text, url }); else if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url || ''}`); this.hud.besked(t('va.kopierad')); } stat('delat'); } catch { /* avbröt */ } }

  // ---------- glada stunder: notisfrågan, betyget och startpaketet ----------
  glad(varfor) { if (this.sp.guide?.pa) return; if (Notis.kanFraga() && this.L.egna > 0) return this.fragaNotis(); if (this.erbjud()) return; gladStund(varfor, this.L.dagar); }
  fragaNotis() { this.hud.sedan(() => this.hud.ruta(`<div class="medalj">${ikon('klocka')}</div><h2>${t('no.rub')}</h2><p>${t('no.text')}</p>${rad('', kn('nej', t('bu.nejtack'), 'papper') + kn('ja', t('no.ja'), 'gron stor'))}`, (r) => { if (r === 'ja') Notis.fragaApple(); else Notis.nejTack(); })); }
}
const VARUTEXT = { startpaket: 'katt', grundare: 'grundaret', nattvakt: 'nattvaktt' };
