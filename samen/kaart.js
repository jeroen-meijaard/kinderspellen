// Maakt van grenslijnen een kaart met tekenbare paden. Lijnen in een ring mogen in beide richtingen
// staan: ze worden vanzelf aan elkaar gelegd.
function maakKaart(k) {
  const ring = lijnen => {
    if (lijnen.length === 1) return lijnen[0];
    const zelfde = (a,b) => Math.abs(a[0]-b[0]) < 1e-6 && Math.abs(a[1]-b[1]) < 1e-6;
    const over = lijnen.slice(1), r = [...lijnen[0]];
    while (over.length) {
      const i = over.findIndex(l => zelfde(l[0], r.at(-1)) || zelfde(l.at(-1), r.at(-1)));
      if (i < 0) { console.error('Grens sluit niet aan', r.at(-1)); break; }
      const l = over.splice(i,1)[0]; r.push(...(zelfde(l[0], r.at(-1)) ? l : [...l].reverse()).slice(1));
    }
    return r;
  };
  const pad = punten => 'M' + punten.map(p => k.punt(p).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
  for (const g of k.gebieden) { g.d = g.ringen.map(r => pad(ring(r))).join(''); g.label ??= g.naam; }
  k.achterD = k.achter.map(pad).join('');
  return k;
}
