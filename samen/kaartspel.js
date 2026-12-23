// Zoeken, vlaggen en puzzelen op een kaart. De pagina zet KAART klaar.
const {punt} = KAART, SPEELBAAR = KAART.gebieden.filter(g => g.weetje);
const tekst = (plek, t, k) => { const [x,y] = punt(plek); return `<text class="${k}" y="${y}">${t.split('|').map((w,i) => `<tspan x="${x}" dy="${i ? 21 : 0}">${w}</tspan>`).join('')}</text>`; };

let soort, aantal, lijst, nu, fouten, bezig = false, ronde = 0, laatste;
const vlak = p => $('kaart').querySelector(`[data-id="${p.id}"]`);

function begin(s, n, basis) {
  ronde++; soort = s; aantal = n; lijst = hussel(SPEELBAAR.filter(g => s === 'puzzel' ? KAART.naam === 'Nederland' || g.puzzel : !basis || g.basis)).slice(0,n);
  aantal = lijst.length; laatste = [s,n,basis];
  $('start').hidden = true; $('spel').hidden = false; $('spel').className = `scherm ${s === 'puzzel' ? s : 'zoek'}`;
  $('kaart').setAttribute('viewBox', `0 0 ${KAART.vak.join(' ')}`);
  $('kaart').innerHTML = `<path class="land" d="${KAART.achterD}"/>` +
    KAART.gebieden.map(p => `<path class="prov ${p.weetje ? '' : 'rustig'}" data-id="${p.id}" style="--k:${p.kleur}" d="${p.d}"/>`).join('') +
    KAART.namen.map(n => tekst(...n)).join('') + '<g id="namen"></g>';
  uitleg(s === 'puzzel' ? 'Sleep het stuk naar de goede plek.' : s === 'vlag' ? 'Tik op het land van deze vlag.' : 'Tik op de goede plek op de kaart.');
  volgende();
}
function volgende() {
  bezig = false; fouten = 0; nu = lijst.shift();
  $('teller').textContent = `${aantal-lijst.length} / ${aantal}`;
  if (!nu) return;
  $('weetje').textContent = '';
  $('vraag').textContent = soort === 'puzzel' ? Naam(nu) : soort === 'vlag' ? 'Waar hoort deze vlag?' : `Waar is ${nu.naam}?`;
  if ($('vlag')) { $('vlag').hidden = soort !== 'vlag'; $('vlag').textContent = nu.vlag; }
  $('stuk').toggleAttribute('hidden', soort !== 'puzzel');
  if (soort === 'puzzel') maakStuk();
  leesVoor();
}
const Naam = p => p.naam[0].toUpperCase() + p.naam.slice(1);
const leesVoor = () => { if (nu) zeg(bezig ? nu.weetje : soort === 'puzzel' ? `Waar past ${nu.naam}?` : soort === 'vlag' ? 'Waar hoort deze vlag?' : `Waar is ${nu.naam}?`); };
function goed() {
  bezig = true; const r = ronde;
  const v = vlak(nu); v.classList.remove('wijs'); v.classList.add('vol');
  if (KAART.alleenLaatste) $('namen').innerHTML = ''; // anders staan de namen door elkaar
  $('namen').insertAdjacentHTML('beforeend', tekst(nu.tekst, nu.label, ''));
  $('stuk').setAttribute('hidden','');
  $('vraag').textContent = Naam(nu); $('weetje').textContent = nu.weetje;
  goedGeluid(); setTimeout(() => { if (r === ronde) zeg(soort === 'vlag' ? `${nu.naam}. ${nu.weetje}` : nu.weetje); }, 350);
  setTimeout(() => { if (r !== ronde) return; lijst.length ? volgende() : klaar(); }, 5200);
}
function klaar() {
  feest('🏆', soort === 'puzzel' ? `${KAART.naam} is klaar!` : `Je hebt er ${aantal} gevonden!`, '', [['Nog een keer', () => begin(...laatste)], ['Stoppen', naarStart]]);
}
function wijs() {
  if (bezig || !nu) return;
  const v = vlak(nu); v.classList.remove('wijs'); void v.getBoundingClientRect(); v.classList.add('wijs');
}
function mis() { foutGeluid(); if (++fouten >= 2) wijs(); }

// ---- Zoeken ----
// Kleine landen mag je ook net ernaast aantikken.
function raakt(e) {
  const r = vlak(nu).getBoundingClientRect(); if (e.target.dataset?.id === nu.id) return true;
  if (Math.min(r.width,r.height) > 44) return false;
  for (let h = 0; h < 12; h++) for (const d of [7,14]) if (document.elementFromPoint(e.clientX+d*Math.cos(h*Math.PI/6), e.clientY+d*Math.sin(h*Math.PI/6))?.dataset?.id === nu.id) return true;
  return false;
}
$('kaart').addEventListener('click', e => {
  if (soort === 'puzzel' || bezig || !nu) return;
  if (raakt(e)) return goed();
  const p = KAART.gebieden.find(q => q.id === e.target.dataset?.id); if (!p) return;
  $('weetje').textContent = `Dat is ${p.naam}. Probeer het nog eens.`; mis(); zeg(`Dat is ${p.naam}.`);
});

// ---- Puzzel: het stuk is precies zo groot als op de kaart ----
const schaal = () => $('kaart').getScreenCTM().a;
function maakStuk() {
  const b = vlak(nu).getBBox(), s = $('stuk');
  s.setAttribute('viewBox', `${b.x} ${b.y} ${b.width} ${b.height}`);
  s.innerHTML = `<rect x="${b.x-20}" y="${b.y-20}" width="${b.width+40}" height="${b.height+40}" fill="transparent"/><path d="${nu.d}" fill="${nu.kleur}"/>`;
  s.style.width = b.width*schaal() + 'px'; s.style.height = b.height*schaal() + 'px';
  s.style.transform = ''; s.classList.remove('terug');
}
new ResizeObserver(() => { if (soort === 'puzzel' && nu && !bezig && !$('spel').hidden) maakStuk(); }).observe($('kaart'));
let greep = null;
$('stuk').addEventListener('pointerdown', e => {
  if (bezig) return;
  e.preventDefault(); $('stuk').setPointerCapture(e.pointerId); $('stuk').classList.remove('terug');
  greep = {x:e.clientX, y:e.clientY, op: e.pointerType === 'mouse' ? 0 : 35}; schuif(e); tikGeluid();
});
const schuif = e => $('stuk').style.transform = `translate(${e.clientX-greep.x}px,${e.clientY-greep.y-greep.op}px)`; // iets boven de vinger
$('stuk').addEventListener('pointermove', e => { if (greep) schuif(e); });
$('stuk').addEventListener('pointerup', () => {
  if (!greep) return; greep = null;
  const s = $('stuk').getBoundingClientRect(), d = vlak(nu).getBoundingClientRect(), k = $('kaart').getBoundingClientRect();
  const dx = s.x+s.width/2-d.x-d.width/2, dy = s.y+s.height/2-d.y-d.height/2;
  if (Math.hypot(dx,dy) < 65*schaal()) return goed();
  $('stuk').classList.add('terug'); $('stuk').style.transform = '';
  if (s.y+s.height/2 < k.bottom && s.x+s.width/2 < k.right) mis(); // alleen als hij echt op de kaart lag
});
$('stuk').addEventListener('pointercancel', () => { greep = null; $('stuk').style.transform = ''; });

function naarStart() { ronde++; nu = null; window.speechSynthesis?.cancel(); $('spel').hidden = true; $('start').hidden = false; }
document.querySelectorAll('[data-soort]').forEach(k => k.onclick = () => begin(k.dataset.soort, +k.dataset.aantal, 'basis' in k.dataset));
$('terug').onclick = naarStart; $('hulp').onclick = wijs; $('lees').onclick = leesVoor;
