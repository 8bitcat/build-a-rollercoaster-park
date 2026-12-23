// Broar till telefonen: Capacitor-tillägg och statistiken. På webben finns inga tillägg och allt nedan blir tomt.
export const FRAGA = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const iApp = () => !!window.Capacitor?.isNativePlatform?.();
export const tillagg = (namn) => (iApp() && window.Capacitor.Plugins?.[namn]) || null;
export const stat = (namn, falt) => { try { window.stats8?.h(namn, falt); } catch { /* mätningen får aldrig störa */ } };
export const stat8 = (metod, ...a) => { try { const s = window.stats8; if (typeof s?.[metod] === 'function') s[metod](...a); } catch { /* som ovan */ } };
export const minne = { las(k, f = null) { try { return JSON.parse(localStorage.getItem('coasterpark.' + k)) ?? f; } catch { return f; } }, spara(k, v) { try { localStorage.setItem('coasterpark.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
export const oppna = (url) => { try { window.open(url, '_blank'); } catch { /* spärrat */ } };
export function skaka(styrka = 8) { try { navigator.vibrate?.(styrka); } catch { /* finns inte på iPhone */ } }

// en flik får aldrig bryta mitt i ett ord: texten minskar tills det längsta ordet får plats
const passaOrd = (rot) => { for (const b of rot.querySelectorAll('.flikar button, .delar span, nav span')) for (let f = parseFloat(getComputedStyle(b).fontSize); f >= 9 && b.scrollWidth > b.clientWidth + 1; f -= .5) b.style.fontSize = f + 'px'; };
if (typeof document !== 'undefined') for (const id of ['ark', 'lage', 'hud']) { const e = document.getElementById(id); if (e) new MutationObserver(() => passaOrd(e)).observe(e, { childList: true }); }
