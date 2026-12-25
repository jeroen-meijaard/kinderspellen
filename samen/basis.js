// Gedeelde hulpjes van alle spellen: opslaan, geluid, voorlezen en feest.
const $ = id => document.getElementById(id);
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const kies1 = r => r[rnd(0,r.length-1)];
const hussel = r => { r = [...r]; for (let i = r.length-1; i > 0; i--) { const j = rnd(0,i); [r[i],r[j]] = [r[j],r[i]]; } return r; };
const lees = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const bewaar = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const wacht = ms => new Promise(k => setTimeout(k, ms));

const ICOON = {
  huis: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7M6 9.5V20h12V9.5"/></svg>',
  hulp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0v0h-7z"/></svg>',
  lees: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5"/></svg>',
  geluid: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="golf" d="M16 9q3 3 0 6M18.5 6.5q6 5.5 0 11"/><path class="kruis" d="m17 9.5 5 5m0-5-5 5"/></svg>'
};
document.querySelectorAll('[data-icoon]').forEach(e => e.innerHTML = ICOON[e.dataset.icoon]);

// Korte uitleg onderaan het spel.
function uitleg(t) {
  let u = $('uitleg');
  if (!u) { u = document.createElement('div'); u.id = 'uitleg'; $('spel').append(u); }
  if (u.textContent !== t) u.textContent = t;
}

// ---- Geluid ----
let geluid = lees('raket-geluid', true), ctx, stil;
// iPhone: een stille audiolus zorgt dat geluid ook klinkt met de stille stand aan.
function stilteLus() {
  const n = 4000, d = new DataView(new ArrayBuffer(44+n)), t = (p,x) => [...x].forEach((c,i) => d.setUint8(p+i, c.charCodeAt(0)));
  t(0,'RIFF'); d.setUint32(4,36+n,true); t(8,'WAVEfmt '); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true);
  d.setUint32(24,8000,true); d.setUint32(28,8000,true); d.setUint16(32,1,true); d.setUint16(34,8,true); t(36,'data'); d.setUint32(40,n,true);
  for (let i = 44; i < 44+n; i++) d.setUint8(i,128);
  const a = new Audio('data:audio/wav;base64,' + btoa(String.fromCharCode(...new Uint8Array(d.buffer))));
  a.loop = true; return a;
}
function wekGeluid() { // moet vanuit een tik komen
  if (!geluid) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  try { stil ??= stilteLus(); if (stil.paused) stil.play().catch(() => {}); } catch {}
  try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch {}
}
for (const e of ['touchend','click','keydown']) document.addEventListener(e, wekGeluid, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { stil?.pause(); zwijg(); } });
function toon(f, start, duur, soort='triangle', vol=.3, naar=f) {
  if (!geluid || !ctx || ctx.state !== 'running') return;
  try {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
    o.type = soort; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(naar,t+duur);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+duur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+duur);
  } catch {}
}
const goedGeluid = () => { toon(523,0,.15); toon(784,.12,.3); };
const foutGeluid = () => toon(260,0,.25,'sine',.15,190);
const tikGeluid = () => toon(620,0,.06,'sine',.12);

// ---- Voorlezen: liefst een natuurlijke stem, daarna Nederlands boven Vlaams ----
function besteStem(stemmen) {
  const punten = s => (/premium|enhanced|verbeterd|natural|neural|google/i.test(s.name + s.voiceURI) ? 2 : 0) + (/^nl[-_]NL/i.test(s.lang) ? 1 : 0);
  return stemmen.filter(s => /^nl/i.test(s.lang)).sort((a,b) => punten(b)-punten(a))[0];
}
function zeg(tekst) { // eerst de ingesproken stem, anders de stem van het apparaat
  if (!geluid) return;
  window.speechSynthesis?.cancel(); const kaal = tekst.replaceAll('|','');
  if (!Stem.zeg(tekst,ctx,() => zegApparaat(kaal))) zegApparaat(kaal);
}
function zegApparaat(tekst) {
  if (!geluid || !window.speechSynthesis) return;
  const stemmen = speechSynthesis.getVoices(), nl = besteStem(stemmen);
  if (stemmen.length && !nl) return; // geen Nederlandse stem: liever stil
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(tekst);
  u.lang = 'nl-NL'; if (nl) u.voice = nl; u.rate = .9;
  speechSynthesis.speak(u);
}
window.speechSynthesis?.getVoices();

const geluidKnop = $('geluid');
if (geluidKnop) {
  const zet = () => { geluidKnop.classList.toggle('uit', !geluid); geluidKnop.setAttribute('aria-pressed', geluid); };
  geluidKnop.onclick = () => {
    geluid = !geluid; bewaar('raket-geluid', geluid); zet();
    if (geluid) { wekGeluid(); goedGeluid(); zeg('Geluid aan'); } else { stil?.pause(); zwijg(); }
  };
  zet();
}

// ---- Klaar! Knoppen: [tekst, functie] ----
function feest(plaatje, titel, tekst, knoppen) {
  const k = document.createElement('div'); k.className = 'klaar';
  k.innerHTML = '<div class="plaatje"></div><h2></h2><p></p><div class="rij"></div>';
  k.children[0].innerHTML = plaatje; k.children[1].textContent = titel; k.children[2].textContent = tekst;
  if (!tekst) k.children[2].remove();
  const snippers = Array.from({length:40}, () => {
    const s = document.createElement('i'); s.className = 'snipper';
    s.style.cssText = `left:${rnd(0,100)}%;background:${kies1(['#ffc83d','#5fd0b5','#f4845f','#d93f3c','#8fdce0'])};animation-duration:${rnd(18,40)/10}s;animation-delay:${rnd(0,10)/10}s`;
    document.body.append(s); s.onanimationend = () => s.remove(); return s;
  });
  for (const [t,f] of knoppen) {
    const b = document.createElement('button'); b.className = 'groot'; b.textContent = t;
    b.onclick = () => { k.remove(); snippers.forEach(s => s.remove()); f(); };
    k.lastElementChild.append(b);
  }
  document.body.append(k);
  [523,659,784,1047].forEach((f,i) => toon(f,i*.14,.35));
  zeg(titel);
}
