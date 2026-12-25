// Rondlopen op de camping en een klus kiezen. De klussen zelf staan in klussen.js.
const KINDEREN = ['mats','finn','noud','james','manu'];
const KLUS = {}; // wordt gevuld in klussen.js
const T = toneel($('vak'),{lucht:'#bfe6f5',grond:'#a9cf86',oog:[-4,12,4],kijk:[-4,1,-12],breed:13,hoog:11}), W = T && bouw(T);
let wie = 'mats', lastig = lees('camping-lastig',0), af = [], J = null, ronde = 0, kl = null, wolken = [], zegT = 0, doel = null, wijsE = null, toets = new Set(), pos = {x:-4,z:-9}, hoek = 0, naar = null, stap = 0, nacht = 0, nachtDoel = 0;
const P = {}, V3 = (x,y,z) => new THREE.Vector3(x,y,z), cam = {oog:V3(-4,12,4),kijk:V3(-4,1,-12),breed:13,hoog:11,v:2.5};
if (T) for (const w of [...KINDEREN,'jonne','fenne']) { P[w] = persoon(w); P[w].scale.setScalar(S); P[w].userData.wie = w; T.scene.add(P[w]); }
const vrienden = () => KINDEREN.filter(w => w !== wie), na = (ms,f) => { const r = ronde; setTimeout(() => r === ronde && f(),ms); };

// ---- Hulpjes ----
function spreek(t, w = null) { const z = $('zegt'); z.textContent = ''; if (w) { const b = document.createElement('b'); b.textContent = MENSEN[w].naam+': '; z.append(b); } const kaal = t.replaceAll('|',''); z.append(kaal); z.classList.add('aan'); zegT = Math.max(3.4,kaal.length*.075); zeg(t); }
let frT = 0; function zegFr(t) { clearTimeout(frT); if (!geluid || !window.speechSynthesis) return; const st = speechSynthesis.getVoices().find(s => /^fr/i.test(s.lang)); if (!st) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.voice = st; u.rate = .8; const nu = () => { const r = Stem.rest(); if (r > 0) frT = setTimeout(nu,Math.min(300,r*1000+40)); else speechSynthesis.speak(u); }; nu(); } // komt na de Nederlandse zin
function stand(f, t = '') { $('stand').hidden = f === null; $('stand').firstChild.style.setProperty('--v',f*100+'%'); $('stand').lastChild.textContent = t; }
function paneel(html, klik) { const p = $('paneel'); $('spel').classList.toggle('smal',!html.includes('tegels')); p.innerHTML = html; p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => klik(b.dataset.k,b)); }
const uitlegPaneel = t => paneel(`<div class="uitlegtekst">${t}</div>`);
const tegels = l => `<div class="tegels">${l.map(([k,i,n]) => `<button data-k="${k}"><b aria-hidden="true">${i}</b>${n}</button>`).join('')}</div>`;
function wolk(ding, y, html, soort = '') { const e = document.createElement('div'); e.className = 'wolk '+soort; e.innerHTML = html; $('vak').append(e); const w = {ding,y,e,weg() { e.remove(); wolken = wolken.filter(q => q !== w); }}; wolken.push(w); return w; }
const op2 = new THREE.Vector3();
function opScherm(o, y = 0) { o.getWorldPosition(op2); op2.y += y; op2.project(T.camera); return {x:(op2.x+1)/2*$('vak').clientWidth, y:(1-op2.y)/2*$('vak').clientHeight, voor:op2.z < 1}; }
const muis = e => { const q = $('vak').getBoundingClientRect(); return {x:e.clientX-q.left,y:e.clientY-q.top}; };
function dichtst(e, l, y = .5, max = 95) { const m = muis(e); let b = null, d = max; for (const x of l) { const p = opScherm(x.g ?? x,y), a = Math.hypot(p.x-m.x,p.y-m.y); if (p.voor && a < d) { d = a; b = x; } } return b; } // ruim tikgebied voor kleine vingers
function grond(e, y = 0) { const s = T.straal(e), k = (y-s.origin.y)/s.direction.y; return {x:s.origin.x+s.direction.x*k, z:s.origin.z+s.direction.z*k}; }
function kijkNaar(x, z, {oog = [0,7,9], kijk = [0,.8,0], breed = 9, hoog = 7, v = 2.5} = {}) { cam.oog.set(x+oog[0],oog[1],z+oog[2]); cam.kijk.set(x+kijk[0],kijk[1],z+kijk[2]); Object.assign(cam,{breed,hoog,v}); }
function rust(m) { const u = m.userData; u.arm.forEach((a,i) => { a.rotation.set(0,0,i ? -.22 : .22); a.userData.o.rotation.set(0,0,0); }); u.been.forEach(b => { b.rotation.set(0,0,0); b.userData.o.rotation.set(0,0,0); }); u.romp.rotation.set(0,0,0); u.hoofd.rotation.set(0,0,0); }
function zet(w, x, z, h = 0, doe = '') { const m = P[w]; rust(m); m.visible = true; m.position.set(x,0,z); m.rotation.set(0,h,0); m.userData.doe = doe; return m; }
const draag = (m,y = -.35,z = .6) => m.userData.arm.forEach(a => { a.rotation.z = 0; reik(a,y,z,-1); });
const zit = m => m.userData.been.forEach(b => reik(b,-.42,.8,1));
function loopNaar(w, x, z, duur, klaar, h = null) { const m = P[w], a = m.position.clone(), d = Math.hypot(x-a.x,z-a.z); m.rotation.y = Math.atan2(x-a.x,z-a.z); m.userData.doe = ''; return T.tween(duur,t => { m.position.set(a.x+(x-a.x)*t,0,a.z+(z-a.z)*t); loop(m,t*d*4.5,.5); },() => { rust(m); if (h !== null) m.rotation.y = h; klaar?.(); },'recht'); }
function vlieg(g, a, b, duur, klaar, hoogte = 1.2) { kl.add(g); return T.tween(duur,t => g.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+Math.sin(t*Math.PI)*hoogte,a[2]+(b[2]-a[2])*t),klaar,'recht'); }
function plaatje3(t, x, y, z, duur = 1.1) { const w = wolk(punt(x,y,z),0,t,'los'); w.e.style.background = 'none'; w.e.style.boxShadow = 'none'; T.tween(duur,q => { w.y = q*1.1; w.e.style.opacity = 1-q*q; },() => w.weg(),'recht'); }
function punt(x, y, z) { const o = new THREE.Object3D(); o.position.set(x,y,z); (kl ?? T.scene).add(o); return o; }
function spetters(x, y, z, k, n = 8, kracht = 1) { for (let i = 0; i < n; i++) { const b = vorm(KLOD,k,[x,y,z],.05+Math.random()*.07), a = Math.random()*6.28, v = (1+Math.random())*kracht; b.castShadow = false; kl.add(b); T.tween(.7,t => { b.position.set(x+Math.cos(a)*v*t,Math.max(.03,y+(2.6*t-4*t*t)*kracht),z+Math.sin(a)*v*t); b.scale.setScalar(.08*(1-t*.8)); },() => kl?.remove(b),'recht'); } }
const juich = () => { for (const w of vrienden().concat(wie,'jonne','fenne')) if (P[w].visible) P[w].userData.juich = 2.2; };

// ---- De camping zelf ----
function vastePlekken() { // iedereen staat ergens op de camping
  const v = vrienden(), q = [[23.8,-5.2,-1],[9.6,6.5,.7],[-8,-6.6,.9],[31.8,12.6,2.8]]; v.forEach((w,i) => zet(w,...q[i],i%2 ? 'zwaai' : '')); zet('jonne',-26.5,-4.5,.6,''); zet('fenne',-12,-15.6,.1,'zwaai'); W.dier.forEach(d => { op(d.g,d.x,d.z,d.g.rotation.y); }); parkeer();
}
function parkeer() { op(W.trekker,-8.4,-1.2,1.9); op(W.kar,-11.7,-.1,1.9); }
function opruimen() { ronde++; J?.einde?.(); J?.opruim?.(); W.bakTafel.visible = true; for (const w in P) { P[w].userData.vast = false; P[w].userData.doe = ''; } wolken.slice().forEach(w => w.weg()); if (kl) T.scene.remove(kl); kl = groep(); T.scene.add(kl); J = null; W.water.material.color.set('#3fc0e0'); W.tramp.position.y = 0; for (const w in P) { P[w].userData.juich = 0; P[w].userData.kap && (P[w].userData.kap.visible = false); P[w].userData.hoofd.getObjectByName('haar').children.forEach(h => h.visible = true); } }
function hub(eerste = false) {
  opruimen(); vastePlekken(); nachtDoel = 0; const m = zet(wie,pos.x,pos.z,hoek); m.visible = true; naar = null; stand(af.length/9,`${af.length} van de 9 klussen klaar`);
  for (const k in KLUS) if (KLUS[k].plek) { const w = wolk(punt(KLUS[k].plek[0],0,KLUS[k].plek[1]),2.6,KLUS[k].icoon,'klus'+(af.includes(k) ? ' af' : '')); w.klus = k; }
  paneel(`<div class="tegels" id="hub">${Object.entries(KLUS).map(([k,q]) => `<button data-k="${k}" class="${af.includes(k) ? 'af' : ''}" ${k === 'vuur' && af.length < 9 ? 'disabled' : ''}><b aria-hidden="true">${q.icoon}</b>${q.naam}</button>`).join('')}</div>`,ga);
  uitleg('Kies een klus, of sleep om te lopen.'); if (eerste) spreek(af.length ? `Hoi ${MENSEN[wie].naam}! Fijn dat je er weer bent. Wat gaan we doen?` : `Bonjour ${MENSEN[wie].naam}! Welkom op La Bûcherie. Welke klus doen we eerst?`,'fenne');
}
function ga(k) { // loop erheen en begin
  if (J || naar) return; const q = KLUS[k], d = Math.hypot(q.plek[0]-pos.x,q.plek[1]-pos.z); doel = wijsE = null; naar = {k,x:q.plek[0],z:q.plek[1],v:Math.max(6.5,d/2.2),t:0}; tikGeluid(); zeg(q.naam); $('paneel').querySelectorAll('button').forEach(b => b.disabled = b.dataset.k !== k);
}
function beginKlus(k) { opruimen(); naar = doel = wijsE = null; toets.clear(); J = {id:k,...KLUS[k]}; for (const w in P) P[w].visible = false; stand(0,''); J.start(); }
function klaarKlus(plaat, titel, tekst) {
  if (!J || J.klaar) return; J.klaar = true; const eerst = !af.includes(J.id); if (eerst) { af.push(J.id); bewaar('camping-'+wie,af); } juich(); goedGeluid(); const alles = af.length >= 9;
  na(1900,() => feest(plaat,titel,tekst,alles && eerst ? [['Naar het kampvuur',() => beginKlus('vuur')],['Rondlopen',() => hub()]] : [['Volgende klus',() => hub()],['Nog een keer',() => beginKlus(k)]])); const k = J.id; pos = {x:J.plek[0],z:J.plek[1]};
}
function begin(w) { wie = w; af = lees('camping-'+w,[]).filter(k => KLUS[k]); $('start').hidden = true; $('spel').hidden = false; if (!T) return; pos = {x:-4,z:-9}; hoek = 0; hub(true); T.oog.set(-4,26,18); T.pas(); }

// ---- Elke tel ----
function lens() { const c = T.camera; c.fov = 2*Math.atan(Math.max(T.hoog/2,T.breed/2/c.aspect)/T.oog.distanceTo(T.kijk))*180/Math.PI; c.updateProjectionMatrix(); }
function botsVrij(p, r) { for (const [x,z,q] of HINDER) { const a = p.x-x, b = p.z-z, d = Math.hypot(a,b) || .01; if (d < q+r) { p.x = x+a/d*(q+r); p.z = z+b/d*(q+r); } } p.x = Math.max(-40,Math.min(45.6,p.x)); p.z = Math.max(-26,Math.min(29,p.z)); }
const DAG = {lucht:new THREE.Color('#bfe6f5'),mist:new THREE.Color('#cfe9f3')}, NACHT = {lucht:new THREE.Color('#1d2750'),mist:new THREE.Color('#26315c')};
if (T) T.elke = (t,dt) => {
  if ((zegT -= dt) < 0) $('zegt').classList.remove('aan');
  if (Math.abs(nacht-nachtDoel) > .002 || nacht !== nachtDoel) { nacht += Math.sign(nachtDoel-nacht)*Math.min(Math.abs(nachtDoel-nacht),dt*.5); T.scene.background.copy(DAG.lucht).lerp(NACHT.lucht,nacht); T.scene.fog.color.copy(DAG.mist).lerp(NACHT.mist,nacht); W.zon.intensity = 2.3-nacht*1.95; W.hemel.intensity = 2.1-nacht*1.55; mat('#ffe58a',.4,{emissive:'#ffd25a',emissiveIntensity:.8}).emissiveIntensity = .8+nacht*1.5; }
  const vl = W.vuur.getObjectByName('vlam'); if (vl.visible) { vl.children.forEach((c,i) => c.scale.set(1+Math.sin(t*9+i)*.08,1+Math.sin(t*11+i*2)*.13,1+Math.cos(t*8+i)*.08)); W.vuurlicht.intensity = 60+Math.sin(t*13)*7+Math.sin(t*23)*4; } else W.vuurlicht.intensity = 0;
  let i = 0; for (const w in P) { const m = P[w], u = m.userData; i++; if (!m.visible) continue; leef(m,t,i); if (u.juich > 0) { u.juich -= dt; if (!u.vast) m.position.y = Math.abs(Math.sin(t*8+i))*.3; zwaai(m,t+i); if (u.juich <= 0) { if (!u.vast) m.position.y = 0; zwaai(m,t,false); } } else if (u.doe === 'zwaai') zwaai(m,t+i,Math.sin(t*.45+i) > .1); }
  W.schommels.forEach((q,n) => q.rotation.x = Math.sin(t*1.7+n)*.22); W.lampjes.position.y = Math.sin(t)*.02;
  W.koe.forEach((k,n) => { leef(k.g,t*.6,n); k.g.userData.hoofd.rotation.x = Math.sin(t*.5+n*2) > .2 ? .5 : 0; });
  W.dier.forEach((d,n) => { leef(d.g,t,n); if (d.eet > 0) { d.eet -= dt; d.g.userData.hoofd.rotation.x = .5+Math.sin(t*16)*.2; } else { d.g.userData.hoofd.rotation.x = d.g.userData.kip && Math.sin(t*1.3+n*3) > .75 ? .9+Math.sin(t*14)*.35 : 0; if (d.soort === 'konijn') { const h = (t*.5+d.hop)%3; d.g.position.y = h < .3 ? Math.sin(h/.3*Math.PI)*.25 : 0; } } });
  const wp = W.water.geometry.attributes.position; for (let n = 0; n < wp.count; n++) wp.setY(n,Math.sin(wp.getX(n)*1.6+t*1.8)*.03+Math.sin(wp.getZ(n)*2.1+t*1.4)*.03); wp.needsUpdate = true;
  if (J) J.elke?.(t,dt); else if (!$('spel').hidden) wandel(t,dt);
  // camera
  const f = Math.min(1,dt*cam.v); T.oog.lerp(cam.oog,f); T.kijk.lerp(cam.kijk,f); T.breed += (cam.breed-T.breed)*f; T.hoog += (cam.hoog-T.hoog)*f; lens(); const a = Math.round(T.kijk.x), b = Math.round(T.kijk.z); W.zon.position.set(a-6,16,b+7); W.zon.target.position.set(a,0,b);
  T.camera.position.copy(T.oog); T.camera.lookAt(T.kijk); T.camera.updateMatrixWorld(); const vw = $('vak').clientWidth, vh = $('vak').clientHeight;
  for (const w of wolken) { const p = opScherm(w.ding,w.y); const uit = !p.voor || p.x < -60 || p.x > vw+60 || p.y < -40 || p.y > vh+60; w.e.style.visibility = uit ? 'hidden' : ''; if (!uit) { const hb = w.e.offsetWidth/2, x = w.klus ? p.x : Math.max(hb+4,Math.min(vw-hb-4,p.x)); w.e.style.transform = `translate(${x}px,${Math.max(w.klus ? -999 : 66,p.y)}px) translate(-50%,-100%)`; } }
};
function wandel(t, dt) {
  const m = P[wie]; let dx = 0, dz = 0, v = 5; if (naar) { naar.t += dt; dx = naar.x-pos.x; dz = naar.z-pos.z; v = naar.v; const d = Math.hypot(dx,dz); if (d < 5.4 && naar.t > .5 || naar.t > 4) { beginKlus(naar.k); return; } }
  else if (toets.size) { dx = toets.has('ArrowRight')-toets.has('ArrowLeft'); dz = toets.has('ArrowDown')-toets.has('ArrowUp'); } else if (wijsE) { doel = grond(wijsE); dx = doel.x-pos.x; dz = doel.z-pos.z; if (Math.hypot(dx,dz) < .3) dx = dz = 0; }
  const d = Math.hypot(dx,dz); if (d) { const h = Math.atan2(dx,dz)-hoek; hoek += Math.atan2(Math.sin(h),Math.cos(h))*Math.min(1,dt*9); pos.x += dx/d*v*dt; pos.z += dz/d*v*dt; if (!naar) botsVrij(pos,.45); stap += dt*Math.min(16,v*2.1); loop(m,stap,.6); if (!naar && Math.random() < dt*5) toon(180+Math.random()*60,0,.04,'sine',.04); m.userData.liep = true; } else if (m.userData.liep) { m.userData.liep = false; rust(m); }
  m.position.x = pos.x; m.position.z = pos.z; m.rotation.y = hoek; kijkNaar(pos.x,pos.z,{oog:[0,8.5,11],kijk:[0,1,-1.5],breed:12.5,hoog:10.5,v:naar ? 5 : 4});
}
const vak = $('vak'); vak.addEventListener('contextmenu',e => e.preventDefault());
vak.addEventListener('pointerdown', e => { if (!T || wijsE && wijsE.id !== e.pointerId) return; try { vak.setPointerCapture(e.pointerId); } catch {} wijsE = {clientX:e.clientX,clientY:e.clientY,id:e.pointerId};
  if (J) { if (!J.klaar) J.neer?.(e); return; } if (naar) return; const wk = wolken.filter(w => w.klus).map(w => { const p = opScherm(w.ding,w.y+.3), m = muis(e); return {w,d:Math.hypot(p.x-m.x,p.y-m.y)}; }).sort((a,b) => a.d-b.d)[0]; if (wk && wk.d < 44) { wijsE = null; ga(wk.w.klus); return; }
  const k = dichtst(e,W.koe,1.2,60); if (k) { wijsE = null; toon(150,0,.9,'sawtooth',.09,105); plaatje3('Boeoe!',k.g.position.x,2.6,k.g.position.z,1.6); return; } const v = vrienden().concat('jonne','fenne').map(w => P[w]), p = dichtst(e,v,1.1,48); if (p) { wijsE = null; p.userData.juich = 1.6; spreek(kies1(GROET[p.userData.wie] ?? ['Hoi!','Zullen we straks zwemmen?','Ik help ook mee!','Leuk hè, op de camping!']),p.userData.wie); } });
vak.addEventListener('pointermove', e => { if (!wijsE || wijsE.id !== e.pointerId) return; const o = wijsE; wijsE = {clientX:e.clientX,clientY:e.clientY,id:e.pointerId}; if (J && !J.klaar) J.sleep?.(e,Math.hypot(e.clientX-o.clientX,e.clientY-o.clientY)); });
for (const n of ['pointerup','pointercancel']) vak.addEventListener(n, e => { if (wijsE && wijsE.id !== e.pointerId) return; wijsE = null; doel = null; if (J && !J.klaar) J.los?.(e); });
const GROET = {jonne:['Bonjour! Ga je mee op de trekker?','Er moet nog hout gehakt worden!','Alles goed op de camping?'],fenne:['Lekker weer hè, vandaag?','Het brood ruikt heerlijk!','Fijn dat jullie helpen!']};
addEventListener('keydown', e => { if (e.key.startsWith('Arrow') && !$('spel').hidden) { toets.add(e.key); e.preventDefault(); } }); addEventListener('keyup', e => toets.delete(e.key));

// ---- Beginscherm ----
$('terug').onclick = () => { zwijg(); if (T && (J || naar)) { if (J) pos = {x:J.plek[0],z:J.plek[1]}; hub(); return; } ronde++; $('spel').hidden = true; $('start').hidden = false; kiesScherm(); };
let koppen = null;
function kiesScherm() { koppen ??= plaatjes(KINDEREN.map(w => persoon(w)),{oog:[0,2.55,4],kijk:[0,2.28,0],fov:33,maat:220}); $('wie').innerHTML = KINDEREN.map((w,i) => { const n = lees('camping-'+w,[]).length; return `<button data-w="${w}"><img src="${koppen[i]}" alt="">${MENSEN[w].naam}<i>${n ? '⭐ '+n : ''}</i></button>`; }).join(''); $('wie').querySelectorAll('button').forEach(b => b.onclick = () => begin(b.dataset.w));
  $('hoe').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed',+b.dataset.hoe === lastig); b.onclick = () => { lastig = +b.dataset.hoe; bewaar('camping-lastig',lastig); kiesScherm(); }; }); }
kiesScherm();
