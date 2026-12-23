// Årstiderna: snö och granar i december (till trettondagen), blommor i april. Prova med ?arstid=vinter, var eller ingen.
const val = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('arstid');
export const arstidFor = (d) => { const m = d.getMonth(), n = d.getDate(); return m === 11 || (m === 0 && n <= 6) ? 'vinter' : m === 3 ? 'var' : ''; };
export const ARSTID = val ? (val === 'ingen' ? '' : val) : arstidFor(new Date());
// vilken mark som visas just nu: gräs hemma, sand på stranden (där är det alltid sommar)
export const PLATS = { strand: false }; export const tid = () => (PLATS.strand ? '' : ARSTID);
export const MANAD = { vinter: 11, var: 3 };
