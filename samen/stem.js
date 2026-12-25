// De stem van Pim: vooraf ingesproken zinnen, per spel in één bestandje (map stem/). Staat een zin er niet in, dan leest het apparaat hem voor.
// Een zin mag uit stukjes bestaan: "Hoeveel is 7| plus 5?" speelt twee opnames vlak achter elkaar.
const Stem = (() => {
  const map = location.pathname.split('/').at(-2), pak = {vrijetrap:'voetbal', demeern:'verkeer'}[map] ?? map, klank = new Map(), bronnen = new Set(), mist = new Set();
  let data = null, lijst = null, staat = 'laden', beurt = 0, eind = 0, wacht = null;
  const sleutel = t => t.replace(/[\u00ad\u200b]/g,'').trim().replace(/^[,;:]\s*/,'').replace(/[.,;:]+$/,'').trim();
  // Knip in zinnen en stukjes. [tekst, rust erna in seconden]
  const knip = t => t.split(/(?<=[.!?…])\s+|\|/).filter(s => sleutel(s)).map(s => [s.trim(), /[.!?…]$/.test(s.trim()) ? .22 : .02]);
  const klaar = goed => { staat = goed ? 'klaar' : 'weg'; const w = wacht; wacht = null; if (w && w.beurt === beurt) { if (!goed || !zeg2(w.tekst,w.ctx)) w.anders(); } };
  fetch(`../stem/${pak}.bin`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(0,true); lijst = JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))); data = b.slice(4+n); klaar(true); }).catch(() => klaar(false));
  setTimeout(() => { if (staat === 'laden' && wacht) { const w = wacht; wacht = null; if (w.beurt === beurt) w.anders(); } },6000);
  const rand = b => { const x = b.getChannelData(0); let i = 0, j = x.length-1; while (i < j && Math.abs(x[i]) < .015) i++; while (j > i && Math.abs(x[j]) < .01) j--; const van = Math.max(0,i/b.sampleRate-.02); return {b, van, duur:Math.min(b.duration,j/b.sampleRate+.04)-van}; }; // stilte eraf
  const haal = (k, ctx) => { if (!klank.has(k)) { const [van,lang] = lijst[k]; klank.set(k,new Promise((goed,fout) => { const p = ctx.decodeAudioData(data.slice(van,van+lang),goed,fout); p?.catch?.(fout); }).then(rand)); klank.get(k).catch(() => klank.delete(k)); } return klank.get(k); };
  function stop() { beurt++; eind = 0; wacht = null; for (const b of bronnen) try { b.stop(); } catch {} bronnen.clear(); }
  function zeg2(tekst, ctx, anders) {
    const s = knip(tekst); if (!s.length || s.some(([t]) => !lijst[sleutel(t)])) { mist.add(tekst); return false; }
    const mijn = beurt; eind = Infinity;
    Promise.all(s.map(([t]) => haal(sleutel(t),ctx))).then(k => { if (mijn !== beurt) return; let t = ctx.currentTime+.03; k.forEach((b,i) => { const q = ctx.createBufferSource(); q.buffer = b.b; q.connect(ctx.destination); q.start(t,b.van,b.duur); bronnen.add(q); q.onended = () => bronnen.delete(q); t += b.duur+s[i][1]; }); eind = t; Stem.ctx = ctx; }).catch(() => { if (mijn === beurt) { eind = 0; anders?.(); } });
    return true;
  }
  return {mist, knip, sleutel, stop, get staat() { return staat; },
    rest() { return eind === Infinity ? .8 : Math.max(0,eind-(Stem.ctx?.currentTime ?? 0)); }, // hoe lang praat hij nog?
    zeg(tekst, ctx, anders) { stop(); if (!ctx || staat === 'weg') return false; if (staat === 'laden') { wacht = {tekst,ctx,anders,beurt}; return true; } return zeg2(tekst,ctx,anders); }};
})();
function zwijg() { Stem.stop(); window.speechSynthesis?.cancel(); }
