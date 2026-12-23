// Gedeelde 3D-hulpjes (three.js): een toneel met zacht licht, ronde vormen, dieren en Boefje en Liefje.
const matten = new Map();
function mat(kleur, ruw = .75, extra = {}) {
  const s = kleur + ruw + JSON.stringify(extra);
  if (!matten.has(s)) matten.set(s, new THREE.MeshStandardMaterial({color:kleur, roughness:ruw, ...extra}));
  return matten.get(s);
}
function vorm(geo, m, p = [0,0,0], s = 1) {
  const x = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); x.position.set(...p);
  Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s); x.castShadow = x.receiveShadow = true; return x;
}
const BOL = new THREE.SphereGeometry(1,36,26);
const bol = (r, k, p, s = [1,1,1]) => vorm(BOL, k, p, s.map(v => v*r));
const staaf = (r, l, k, p) => vorm(new THREE.CapsuleGeometry(r,l,6,18), k, p);
const cil = (r1, r2, h, k, p, n = 48) => vorm(new THREE.CylinderGeometry(r1,r2,h,n), k, p);
const kegel = (r, h, k, p, n = 24) => vorm(new THREE.ConeGeometry(r,h,n), k, p);
const ring = (r, d, k, p) => vorm(new THREE.TorusGeometry(r,d,16,48), k, p);
const groep = (...k) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; };
function blok(b, h, d, r, k, p) { // blok met ronde hoeken
  const x = b/2-r, y = h/2-r, s = new THREE.Shape(); s.absarc(x,y,r,0,Math.PI/2); s.absarc(-x,y,r,Math.PI/2,Math.PI); s.absarc(-x,-y,r,Math.PI,Math.PI*1.5); s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);
  const q = Math.min(r,d/2)*.7, geo = new THREE.ExtrudeGeometry(s,{depth:d-2*q,bevelSize:q,bevelThickness:q,bevelOffset:-q,bevelSegments:4,curveSegments:8}); geo.translate(0,0,-d/2+q); geo.computeVertexNormals();
  return vorm(geo, k, p);
}
// Bol met vlakken in verschillende kleuren: kies(x,y,z) geeft de kleur op dat punt.
function vlekBol(r, p, s, kies) {
  const geo = new THREE.SphereGeometry(1,170,120), q = geo.attributes.position, c = new Float32Array(q.count*3), k = new THREE.Color();
  for (let i = 0; i < q.count; i++) { k.set(kies(q.getX(i),q.getY(i),q.getZ(i))); c.set([k.r,k.g,k.b],i*3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c,3));
  return vorm(geo, new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}), p, s.map(v => v*r));
}
function licht(scene, grond) {
  scene.add(new THREE.HemisphereLight('#ffffff', grond, 2.1));
  const z = new THREE.DirectionalLight('#fff3dd', 2.3); z.position.set(-4,8,7); z.castShadow = true; z.shadow.mapSize.set(1024,1024); z.shadow.radius = 6; z.shadow.bias = -.0006; z.shadow.normalBias = .03;
  Object.assign(z.shadow.camera,{left:-6,right:6,top:7,bottom:-5,near:1,far:26}); scene.add(z);
}
// Toneel in een vak. breed/hoog: wat er minstens in beeld moet passen, gemeten bij 'kijk'.
function toneel(vak, {lucht = null, grond = '#c9b6a4', oog = [0,2,9], kijk = [0,1,0], breed = 5, hoog = 5} = {}) {
  let r; try { r = new THREE.WebGLRenderer({antialias:true, alpha:lucht === null}); } catch { vak.insertAdjacentHTML('beforeend','<div class="geen3d">Dit apparaat kan geen 3D laten zien.</div>'); return null; }
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.domElement.className = 'drie'; vak.prepend(r.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40,1,.1,80), tweens = new Set(); let scherp = 2; if (lucht) scene.background = new THREE.Color(lucht); licht(scene, grond);
  const t = {scene, camera, r, vak, oog:new THREE.Vector3(...oog), kijk:new THREE.Vector3(...kijk), breed, hoog, elke:null,
    pas() {
      const w = vak.clientWidth, h = vak.clientHeight; if (!w || !h) return;
      r.setPixelRatio(Math.min(devicePixelRatio || 1,scherp)); r.setSize(w,h,false); camera.aspect = w/h;
      camera.fov = 2*Math.atan(Math.max(t.hoog/2,t.breed/2/camera.aspect)/t.oog.distanceTo(t.kijk))*180/Math.PI; camera.updateProjectionMatrix();
    },
    tween(duur, stap, klaar, vorm = 'uit') { const w = {duur, stap, klaar, vorm, t:0}; tweens.add(w); stap(0); return w; },
    straal(e, dingen) { // wat raakt je vinger?
      const q = r.domElement.getBoundingClientRect(), s = new THREE.Raycaster(); s.setFromCamera(new THREE.Vector2((e.clientX-q.left)/q.width*2-1, 1-(e.clientY-q.top)/q.height*2), camera);
      return dingen ? s.intersectObjects(dingen,true)[0] : s.ray;
    },
    teken() { camera.position.copy(t.oog); camera.lookAt(t.kijk); r.render(scene,camera); }
  };
  const EASE = {uit:x => 1-(1-x)**3, inuit:x => x*x*(3-2*x), veer:x => 1+2.7*(x-1)**3+1.7*(x-1)**2, recht:x => x, stuiter:x => { const n = 7.5625, d = 2.75; return x < 1/d ? n*x*x : x < 2/d ? n*(x -= 1.5/d)*x+.75 : x < 2.5/d ? n*(x -= 2.25/d)*x+.9375 : n*(x -= 2.625/d)*x+.984375; }};
  let vorig = 0, traag = 0, sinds = 0;
  const lus = nu => {
    requestAnimationFrame(lus); const dt = Math.min((nu-vorig)/1000,.05); const ms = nu-vorig; vorig = nu; if (!vak.clientWidth) { sinds = nu; return; }
    if (nu-sinds > 2500) { traag = ms > 30 && ms < 400 ? traag+1 : Math.max(0,traag-1); if (traag > 60 && scherp > 1) { scherp = scherp > 1.5 ? 1.5 : 1; traag = 0; sinds = nu; t.pas(); } } // traag apparaat: iets minder scherp, wel vloeiend
    for (const w of [...tweens]) { w.t = Math.min(1,w.t+dt/w.duur); w.stap(EASE[w.vorm](w.t)); if (w.t >= 1) { tweens.delete(w); w.klaar?.(); } }
    t.elke?.(nu/1000,dt); t.teken();
  };
  new ResizeObserver(t.pas).observe(vak); t.pas(); requestAnimationFrame(lus); return t;
}
// Kleine plaatjes van 3D-dingen, voor op de knoppen.
function plaatjes(dingen, {oog = [0,1.6,5], kijk = [0,.6,0], fov = 32, maat = 150} = {}) {
  let r; try { r = new THREE.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); } catch { return dingen.map(() => ''); }
  r.setSize(maat,maat); const camera = new THREE.PerspectiveCamera(fov,1,.1,50); camera.position.set(...oog); camera.lookAt(...kijk);
  const uit = dingen.map(d => { const s = new THREE.Scene(); licht(s,'#d8c8b8'); s.add(d); r.render(s,camera); const u = r.domElement.toDataURL(); s.remove(d); return u; });
  r.dispose(); r.forceContextLoss(); return uit;
}
function ogen(x, y, z, r, wit = false) {
  const g = groep(); for (const k of [-1,1]) { if (wit) g.add(bol(r*1.3,wit,[k*x,y,z-r*.35])); g.add(bol(r,mat('#17110f',.15),[k*x,y,z]), bol(r*.34,mat('#ffffff',.2,{emissive:'#ffffff',emissiveIntensity:.5}),[k*x-r*.3,y+r*.38,z+r*.82])); }
  g.name = 'ogen'; g.userData.y = y; return g;
}
// ---- Boefje en Liefje: kijken naar +z, voeten op y = 0, ongeveer 2,3 hoog ----
const ZWART = '#2d272a';
function cavia3d(wie) {
  const boef = wie === 'boefje', g = groep(), hoofd = groep(), roze = '#e9a59b';
  g.add(boef ? bol(1,ZWART,[0,.98,-.55],[1.02,.92,1.3])
    : vlekBol(1,[0,.98,-.55],[1.02,.92,1.3],(x,y,z) => x < -.12+.22*Math.sin(z*3) && z < .55 && y > -.45 ? '#b5703a' : x > .3 && z > -.35+.2*Math.sin(y*4) && y > -.5 ? ZWART : '#fff8ec'));
  for (const x of [-.52,.52]) { g.add(bol(.23,boef ? '#231d20' : roze,[x,.14,.42],[1,.6,1.35]), bol(.25,boef ? '#231d20' : roze,[x*1.25,.14,-1.15],[1,.6,1.35])); }
  hoofd.position.set(0,1.42,.55);
  hoofd.add(bol(.8,ZWART,[0,0,0],[1,.93,1]), bol(.43,'#3b3437',[0,-.22,.58],[1.12,.78,.8]), bol(.1,mat('#e58f8a',.4),[0,-.05,.96],[1.3,.85,.8]), ogen(.4,.13,.66,.135,'#6a5f64'));
  for (const x of [-1,1]) { const o = groep(bol(.27,'#231d20',[0,0,0],[1,.8,.35]), bol(.18,'#c98078',[0,-.01,.07],[1,.75,.25])); o.position.set(x*.77,.38,.02); o.rotation.set(0,x*.5,x*-.55); o.name = 'oor'; hoofd.add(o); hoofd.add(bol(.12,'#3b3437',[x*.13,-.2,.86],[1.1,.85,.7])); }
  hoofd.add(blok(.17,.15,.06,.03,mat('#fffdf5',.3),[0,-.4,.86]));
  g.add(hoofd); g.userData = {hoofd, ogen:hoofd.getObjectByName('ogen'), wie}; return g;
}
// ---- Dierenklanten: zelfde bouwplan, andere oren, snuit en kleur ----
const DIEREN = {
  konijn:{naam:'het konijn',k:'#efe6da',oor:'lang',trui:'#8fc7e8'}, beer:{naam:'de beer',k:'#a56b3f',oor:'rond',snuit:'#dcb58a',trui:'#e2574c'}, kat:{naam:'de kat',k:'#f2a04d',oor:'punt',snuit:'#fff1dd',snor:true,trui:'#5a7fd6'},
  hond:{naam:'de hond',k:'#dcb98a',oor:'hang',oorK:'#8a5a35',snuit:'#fff1dd',trui:'#62b36e'}, varken:{naam:'het varken',k:'#f5a8b5',oor:'punt',schijf:true,trui:'#7c62c9'}, kikker:{naam:'de kikker',k:'#7fca5e',oor:'geen',kikker:true,trui:'#f2c23e'},
  olifant:{naam:'de olifant',k:'#a3b3c5',oor:'flap',slurf:true,trui:'#f08a4b'}, leeuw:{naam:'de leeuw',k:'#f1b84f',oor:'rond',snuit:'#ffe9bf',manen:'#b9692b',trui:'#3fa59a'}, panda:{naam:'de panda',k:'#fbf8f2',oor:'rond',oorK:'#2b2729',vlek:'#2b2729',trui:'#e86f9e'}, muis:{naam:'de muis',k:'#b9b3bf',oor:'groot',trui:'#ffd25a'}
};
function dier(soort) {
  const d = DIEREN[soort], g = groep(), hf = groep(), ok = d.oorK ?? d.k, roze = '#f2b3b0';
  g.add(bol(1,d.k,[0,.95,0],[1,1.12,.86]), bol(1.03,d.trui,[0,.72,0],[1,.95,.87])); // lijf met trui
  for (const x of [-1,1]) { const a = staaf(.2,.55,d.trui,[x*.98,1.02,.3]); a.rotation.set(-.7,0,x*.5); g.add(a, bol(.23,d.k,[x*.98,.86,.72])); }
  hf.position.y = 2.45; hf.add(bol(.92,d.k,[0,0,0],[1.04,.94,.95]));
  const oogY = d.kikker ? .86 : .16;
  if (d.kikker) for (const x of [-1,1]) hf.add(bol(.3,d.k,[x*.48,.78,.3]));
  if (d.vlek) for (const x of [-1,1]) { const v = bol(.27,d.vlek,[x*.37,.13,.7],[1,1.25,.5]); v.rotation.z = x*.45; hf.add(v); }
  hf.add(ogen(d.kikker ? .48 : .36,oogY,d.kikker ? .52 : .82,.13,d.vlek ? '#fffaf2' : d.kikker ? '#ffffff' : false));
  if (d.schijf) hf.add(vorm(new THREE.CylinderGeometry(.3,.32,.24,30).rotateX(Math.PI/2),'#ee8fa1',[0,-.16,.95],[1.15,.9,1]), bol(.06,'#a8495d',[-.12,-.16,1.08],[1,1.4,.5]), bol(.06,'#a8495d',[.12,-.16,1.08],[1,1.4,.5]));
  else if (d.slurf) for (let i = 0; i < 9; i++) hf.add(bol(.25-i*.012,d.k,[0,-.12-i*.13,.88+Math.sin(i*.42)*.24]));
  else if (!d.kikker) hf.add(bol(.38,d.snuit ?? '#fffaf2',[0,-.24,.68],[1.12,.78,.8]), bol(.11,mat(d.soort === 'konijn' || soort === 'konijn' || soort === 'muis' ? '#e58f8a' : '#2b2022',.3),[0,-.07,1],[1.3,.9,.8]));
  if (!d.slurf) { const m = vorm(new THREE.TorusGeometry(d.kikker ? .42 : .15,.028,8,24,Math.PI),'#5a3331',[0,d.kikker ? -.08 : -.27,d.kikker ? .8 : .97]); m.rotation.z = Math.PI; if (d.kikker) m.scale.y = .6; hf.add(m); }
  for (const x of [-1,1]) {
    hf.add(bol(.13,mat('#f58f8f',.9,{transparent:true,opacity:.55}),[x*.62,-.14,.66],[1,.7,.4]));
    if (d.snor) for (const y of [0,1]) { const s = staaf(.012,.42,'#fffaf0',[x*.58,-.2-y*.11,.84]); s.rotation.z = Math.PI/2+x*(y ? .15 : -.12); hf.add(s); }
    const o = groep();
    if (d.oor === 'lang') { o.add(bol(.24,ok,[0,.62,0],[1,2.9,.55]), bol(.15,roze,[0,.6,.09],[1,3.1,.4])); o.position.set(x*.36,.68,0); o.rotation.z = x*-.16; }
    if (d.oor === 'rond') { o.add(bol(.32,ok,[0,0,0],[1,1,.55]), bol(.19,d.oorK ? '#4a4446' : d.snuit ?? roze,[0,0,.13],[1,1,.4])); o.position.set(x*.68,.68,.05); }
    if (d.oor === 'groot') { o.add(bol(.5,ok,[0,0,0],[1,1,.3]), bol(.34,roze,[0,0,.1],[1,1,.25])); o.position.set(x*.8,.68,0); o.rotation.y = x*-.2; }
    if (d.oor === 'punt') { o.add(kegel(.34,.6,ok,[0,0,0]), kegel(.2,.4,roze,[0,-.04,.13])); o.position.set(x*.56,.86,.05); o.rotation.z = x*-.36; }
    if (d.oor === 'hang') { o.add(bol(.3,ok,[0,-.32,0],[.75,1.7,.5])); o.position.set(x*.92,.36,.05); o.rotation.z = x*.22; }
    if (d.oor === 'flap') { o.add(bol(.72,ok,[0,0,0],[1,1.12,.16]), bol(.52,'#e6b9bd',[0,0,.07],[1,1.12,.12])); o.position.set(x*1.32,.08,-.1); o.rotation.y = x*-.35; }
    o.name = 'oor'; hf.add(o);
  }
  if (d.manen) for (let i = 0; i < 16; i++) { const a = i/16*Math.PI*2; hf.add(bol(.36,d.manen,[Math.cos(a)*.95,Math.sin(a)*.9,-.12],[1,1,.8])); }
  g.add(hf); g.userData = {hoofd:hf, ogen:hf.getObjectByName('ogen')}; return g;
}
// Ademen, knipperen en een beetje rondkijken.
function leef(d, t, nr = 0) {
  const {hoofd, ogen} = d.userData, k = (t*.9+nr*1.7)%3.4; ogen.scale.y = k < .13 ? .12 : 1; ogen.position.y = ogen.userData.y*(1-ogen.scale.y);
  hoofd.rotation.z = Math.sin(t*1.1+nr)*.05; hoofd.rotation.y = Math.sin(t*.7+nr*2)*.13; d.scale.y = d.scale.x*(1+Math.sin(t*2.2+nr)*.012);
}
function koksmuts(s = 1) { const g = groep(cil(.5,.46,.42,'#ffffff',[0,.2,0]), bol(.36,'#ffffff',[-.3,.6,.05]), bol(.36,'#ffffff',[.3,.6,.05]), bol(.4,'#ffffff',[0,.68,-.12]), bol(.34,'#ffffff',[0,.58,.28])); g.scale.setScalar(s); return g; }
