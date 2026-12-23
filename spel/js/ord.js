// Orden på spelarens språk. En fil per språk i sprak/.
export const ALLA = { en: 'English', sv: 'Svenska', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', nl: 'Nederlands', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', pl: 'Polski', tr: 'Türkçe', id: 'Indonesia', ms: 'Melayu' };
const fraga = new URLSearchParams(location.search), sparat = localStorage.getItem('coasterpark.sprak');
export const SPR = [fraga.get('lang'), sparat, ...(navigator.languages || [])].filter(Boolean).map((l) => l.toLowerCase().split('-')[0]).map((l) => ({ no: 'nb', nn: 'nb', in: 'id' })[l] || l).find((l) => ALLA[l]) || 'en';
document.documentElement.lang = SPR;
const reserv = (await import('./sprak/en.js')).default, egna = SPR === 'en' ? reserv : (await import(`./sprak/${SPR}.js`)).default;
const form = new Intl.PluralRules(SPR), hela = new Intl.NumberFormat(SPR, { maximumFractionDigits: 0 }), tiondel = new Intl.NumberFormat(SPR, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const tal = (n) => hela.format(Math.floor(n)).replace(/\s/g, '\u00a0');
export const dec = (n) => tiondel.format(n);
export function t(k, ...a) {
  let s = egna[k] ?? reserv[k] ?? k;
  if (s.includes('|')) { const d = s.split('|'), f = form.select(+a[0]); s = f === 'one' ? d[0] : f === 'few' && d[2] ? d[1] : d[d.length - 1]; }
  return s.replace(/\{(\d)\}/g, (_, i) => (typeof a[i] === 'number' ? tal(a[i]) : a[i] ?? ''));
}
