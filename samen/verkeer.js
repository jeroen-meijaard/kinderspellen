// Verkeersspel van Mats en Finn. De pagina zet WERELD: straten, huizen, route en de situaties onderweg.
// ---- Makkelijk aan te passen ----
const SNEL = {mats:6.5, finn:8}; // meter per seconde
const BORDEN = {
  stoplicht:['Verkeerslicht','Rood is stoppen. Oranje is ook stoppen als dat nog kan. Groen is fietsen, maar kijk goed uit.'],
  zebra:['Zebrapad','Hier steken mensen over. Wie loopt, mag eerst.'],
  gelijk:['Gewone kruising','Geen borden op de weg? Dan gaat rechts voor.'],
  haaien:['Haaientanden','De punten wijzen naar jou. Jij laat iedereen voorgaan.'],
  voorrang:['Voorrangsweg','Een geel vierkant op zijn punt. Jij mag eerst.'],
  stop:['Stopbord','Altijd stoppen, ook als er niemand aankomt.'],
  fietspad:['Fietspad','Een blauw rondje met een fiets. Hier hoor jij te fietsen.'],
  verboden:['Niet inrijden','Een rood rondje met een witte streep. Hier mag je niet in.'],
  eenrichting:['Eenrichtingsweg','Een witte pijl op blauw. Iedereen rijdt dezelfde kant op.'],
  spoor:['Spoorwegovergang','Knippert het rode licht? Dan komt er een trein. Stoppen!'],
  school:['Pas op, kinderen','Een driehoek met een rode rand. Hier steken vaak kinderen over.']
};
// ---------------------------------
// ---- Borden tekenen, voor op straat en op de knoppen ----
const bordPlaat = {};
function bordCanvas(s) {
  if (bordPlaat[s]) return bordPlaat[s];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = '#d3232f', B = '#1c5fb0'; g.lineJoin = g.lineCap = 'round';
  const pad = (p,k,l,lk) => { g.beginPath(); p.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); if (k) { g.fillStyle = k; g.fill(); } if (l) { g.lineWidth = l; g.strokeStyle = lk; g.stroke(); } };
  const rond = (x,y,r,k,l,lk) => { g.beginPath(); g.arc(x,y,r,0,7); if (k) { g.fillStyle = k; g.fill(); } if (l) { g.lineWidth = l; g.strokeStyle = lk; g.stroke(); } };
  const lijn = (p,l,k) => { g.beginPath(); p.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.lineWidth = l; g.strokeStyle = k; g.stroke(); };
  const pop = (x,y,m,k) => { rond(x,y-38*m,11*m,k); lijn([[x,y-24*m],[x,y+8*m]],14*m,k); lijn([[x-2*m,y+8*m],[x-16*m,y+38*m]],9*m,k); lijn([[x+2*m,y+8*m],[x+15*m,y+38*m]],9*m,k); lijn([[x-18*m,y+2*m],[x,y-18*m],[x+19*m,y-2*m]],7*m,k); };
  const drie = (om) => om ? [[22,38],[234,38],[128,226]] : [[128,28],[236,218],[20,218]];
  if (s === 'haaien') pad(drie(true),'#fff',26,R);
  if (s === 'voorrang') { pad([[128,12],[244,128],[128,244],[12,128]],'#fff',6,'#ccc'); pad([[128,48],[208,128],[128,208],[48,128]],'#f7c325'); }
  if (s === 'stop') { const p = Array.from({length:8},(_,i) => [128+118*Math.cos((i+.5)*Math.PI/4),128+118*Math.sin((i+.5)*Math.PI/4)]); pad(p,R,8,'#fff'); g.fillStyle = '#fff'; g.font = '900 78px Arial'; g.textAlign = 'center'; g.fillText('STOP',128,156,196); }
  if (s === 'gelijk') { pad(drie(),'#fff',24,R); lijn([[98,120],[158,186]],20,'#1b1b1b'); lijn([[158,120],[98,186]],20,'#1b1b1b'); }
  if (s === 'school') { pad(drie(),'#fff',24,R); pop(108,158,.95,'#1b1b1b'); pop(152,166,.78,'#1b1b1b'); }
  if (s === 'fietspad') { rond(128,128,116,B,8,'#fff'); rond(78,154,34,null,11,'#fff'); rond(180,154,34,null,11,'#fff'); lijn([[78,154],[104,104],[160,104],[130,154],[78,154]],10,'#fff'); lijn([[130,154],[98,90]],10,'#fff'); lijn([[180,154],[154,84],[176,80]],10,'#fff'); lijn([[84,88],[112,88]],12,'#fff'); }
  if (s === 'verboden') { rond(128,128,116,R,8,'#fff'); lijn([[62,128],[194,128]],40,'#fff'); }
  if (s === 'eenrichting') { g.fillStyle = B; g.beginPath(); g.roundRect(14,14,228,228,22); g.fill(); lijn([[128,206],[128,70]],32,'#fff'); pad([[128,30],[186,104],[70,104]],'#fff'); }
  if (s === 'zebra') { g.fillStyle = B; g.beginPath(); g.roundRect(14,14,228,228,22); g.fill(); pad([[128,38],[222,212],[34,212]],'#fff'); pop(128,146,1,'#1b1b1b'); for (let i = 0; i < 5; i++) lijn([[72+i*28,202],[80+i*24,188]],9,'#1b1b1b'); }
  if (s === 'spoor') { lijn([[34,70],[222,186]],38,R); lijn([[222,70],[34,186]],38,R); lijn([[34,70],[222,186]],24,'#fff'); lijn([[222,70],[34,186]],24,'#fff'); }
  if (s === 'stoplicht') { g.fillStyle = '#23262e'; g.beginPath(); g.roundRect(74,10,108,236,34); g.fill(); rond(128,54,30,'#ff3b30'); rond(128,128,30,'#6b4a12'); rond(128,202,30,'#0f5130'); }
  return bordPlaat[s] = c;
}
const bordBeeld = s => bordCanvas(s).toDataURL();
function bord3d(s) { const g = groep(cil(.05,.05,2.5,'#b9bec6',[0,1.25,0],12)), t = new THREE.CanvasTexture(bordCanvas(s)); t.colorSpace = THREE.SRGBColorSpace; const v = vorm(new THREE.PlaneGeometry(1.35,1.35),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.5,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.25}),[0,2.55,.07]); v.receiveShadow = false; g.add(v); return g; }

// ---- Route: straten aan elkaar, rechts van het midden, met ronde bochten ----
function maakRoute(p, opzij) {
  const n = p.length, q = p.map((a,i) => { const u = i ? richt(p[i-1],a) : richt(a,p[1]), v = i < n-1 ? richt(a,p[i+1]) : u, x = -(u[1]+v[1]), z = u[0]+v[0], l = Math.hypot(x,z), c = Math.max(.45,l/2); return [a[0]+x/l*opzij/c, a[1]+z/l*opzij/c]; }), uit = [q[0]];
  for (let i = 1; i < n-1; i++) { const a = q[i-1], b = q[i], c = q[i+1], r = Math.min(7,dist(a,b)*.45,dist(b,c)*.45), u = richt(b,a), v = richt(b,c), s = [b[0]+u[0]*r,b[1]+u[1]*r], e = [b[0]+v[0]*r,b[1]+v[1]*r]; for (let k = 0; k <= 8; k++) { const t = k/8; uit.push([0,1].map(j => (1-t)**2*s[j]+2*t*(1-t)*b[j]+t*t*e[j])); } }
  uit.push(q[n-1]); const lengte = [0]; for (let i = 1; i < uit.length; i++) lengte.push(lengte[i-1]+dist(uit[i-1],uit[i]));
  const plek = s => { s = Math.max(0,Math.min(lengte.at(-1)-.01,s)); let i = 1; while (i < uit.length-1 && lengte[i] < s) i++; const a = uit[i-1], b = uit[i], t = (s-lengte[i-1])/((lengte[i]-lengte[i-1])||1), d = richt(a,b); return {x:a[0]+(b[0]-a[0])*t, z:a[1]+(b[1]-a[1])*t, dx:d[0], dz:d[1]}; };
  const zoek = ([x,z]) => { let m = 1e9, g = 0; for (let s = 0; s < lengte.at(-1); s += .5) { const k = plek(s), d = Math.hypot(k.x-x,k.z-z); if (d < m) { m = d; g = s; } } return g; };
  return {plek, zoek, lang:lengte.at(-1)};
}
const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]), richt = (a,b) => { const l = dist(a,b)||1; return [(b[0]-a[0])/l,(b[1]-a[1])/l]; };

// ---- Wereld bouwen: alles in een paar grote vormen, zodat een tablet het aankan ----
function lint(lijnen, y, k, ruw = .95) { // stroken: [breedte, punten, opzij]
  const pos = [], ix = []; for (const [b,p,o = 0] of lijnen) { const n = pos.length/3; p.forEach((a,i) => { const u = i ? richt(p[i-1],a) : richt(a,p[1]), v = i < p.length-1 ? richt(a,p[i+1]) : u, x = -(u[1]+v[1]), z = u[0]+v[0], l = Math.hypot(x,z)||1, c = Math.max(.5,l/2); for (const s of [o-b/2,o+b/2]) pos.push(a[0]+x/l*s/c,y,a[1]+z/l*s/c); if (i) { const j = n+i*2; ix.push(j-2,j,j-1,j-1,j,j+1); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g,mat(k,ruw,{side:THREE.DoubleSide})); m.receiveShadow = true; return m;
}
function streepjes(p, lang, gat, o = 0) { const uit = []; let s = 0; for (let i = 1; i < p.length; i++) { const d = dist(p[i-1],p[i]), r = richt(p[i-1],p[i]); for (let t = s; t < d; t += lang+gat) { const e = Math.min(d,t+lang); uit.push([.14,[[p[i-1][0]+r[0]*t,p[i-1][1]+r[1]*t],[p[i-1][0]+r[0]*e,p[i-1][1]+r[1]*e]],o]); } } return uit; }
function maakHuizen(lijst, stijl) { // [hoogte, kleur, nummer van de voorgevel, hoekpunten, soort]
  const pos = [], col = [], K = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  const drie = (k,...p) => { K.set(k); for (const q of p) { pos.push(...q); col.push(K.r,K.g,K.b); } }, vier = (k,a,b,c,d) => drie(k,a,b,c,a,c,d);
  for (const [h,kl,voor,pp,soort] of lijst) {
    let p = pp, v = voor; const op = p.reduce((s,a,i) => { const b = p[(i+1)%p.length]; return s+a[0]*b[1]-b[0]*a[1]; },0); if (op < 0) { p = [...p].reverse(); v = (p.length-2-voor+p.length)%p.length; } // rechtsom, buitenkant klopt
    const muur = soort === 'kerk' ? stijl.kerk : stijl.muur[kl%stijl.muur.length], dak = stijl.dak[kl%stijl.dak.length], n = p.length, hoog = soort === 'kerk' ? 9 : h;
    p.forEach((a,i) => { const b = p[(i+1)%n], L = dist(a,b), r = richt(a,b), u = [r[1],-r[0]], P = (t,y,o) => [a[0]+r[0]*t+u[0]*o,y,a[1]+r[1]*t+u[1]*o];
      vier(muur,P(0,0,0),P(L,0,0),P(L,hoog,0),P(0,hoog,0)); if (L < 2.4 || h < 3) return;
      const raam = (m,y,b2,h2,k = '#a9d3e8') => { vier('#ffffff',P(m-b2/2-.1,y-.1,.03),P(m+b2/2+.1,y-.1,.03),P(m+b2/2+.1,y+h2+.1,.03),P(m-b2/2-.1,y+h2+.1,.03)); vier(k,P(m-b2/2,y,.06),P(m+b2/2,y,.06),P(m+b2/2,y+h2,.06),P(m-b2/2,y+h2,.06)); };
      const m = Math.min(9,Math.max(1,Math.floor(L/2.7))); for (let f = 0; f < Math.max(1,Math.floor(hoog/3)); f++) for (let j = 0; j < m; j++) { const x = (j+.5)*L/m; if (soort === 'kerk') { if (!f) raam(x,2,1,4.6,'#f0b65a'); } else if (f === 0 && i === v && j === (m > 1 ? kl%m : 0)) raam(x,.05,1,2.2,stijl.deur[(kl+n)%stijl.deur.length]); else raam(x,.9+f*2.9,1.25,1.35); } });
    // omhullende rechthoek, met de nok langs de straat
    let beste = null; for (let i = 0; i < n; i++) { const r = richt(p[i],p[(i+1)%n]); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of p) { const s = q[0]*r[0]+q[1]*r[1], t = -q[0]*r[1]+q[1]*r[0]; a = Math.min(a,s); b = Math.max(b,s); c = Math.min(c,t); d = Math.max(d,t); } const o = (b-a)*(d-c); if (!beste || o < beste.o-.01) beste = {o,r,a,b,c,d}; }
    const vr = richt(p[v],p[(v+1)%n]); let {r,a,b,c,d,o} = beste; if (soort === 'kerk' ? b-a < d-c : Math.abs(vr[0]*r[0]+vr[1]*r[1]) < .7) { r = [-r[1],r[0]]; [a,b,c,d] = [c,d,-b,-a]; }
    const Q = (s,t,y) => [s*r[0]-t*r[1],y,s*r[1]+t*r[0]], half = (d-c)/2, vol = Math.abs(op)/2/o;
    if (vol < .72 || half > 9 || h < 3) { const vlak = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(...q)),[]); for (const f of vlak) drie(h < 3 ? dak : '#8d8f94',...f.map(i => [p[i][0],hoog+.02,p[i][1]])); }
    else { const t = Math.min(soort === 'kerk' ? 7 : 4.2,half*(soort === 'kerk' ? 1.1 : .85)), m = (c+d)/2, e = .3; vier(dak,Q(a-e,c-e,hoog-.15),Q(b+e,c-e,hoog-.15),Q(b+e,m,hoog+t),Q(a-e,m,hoog+t)); vier(dak,Q(b+e,d+e,hoog-.15),Q(a-e,d+e,hoog-.15),Q(a-e,m,hoog+t),Q(b+e,m,hoog+t)); for (const s of [a,b]) drie(muur,Q(s,c,hoog),Q(s,d,hoog),Q(s,m,hoog+t)); if (!soort && kl%3 === 0) { const S = Q((a*3+b)/4,m+half*.3,0), y = hoog+t+.5, w = .35; for (const [i,j,k,l] of [[-w,-w,w,-w],[w,-w,w,w],[w,w,-w,w],[-w,w,-w,-w]]) vier('#a4543f',[S[0]+i,hoog,S[2]+j],[S[0]+k,hoog,S[2]+l],[S[0]+k,y,S[2]+l],[S[0]+i,y,S[2]+j]); } }
  }
  const nor = []; for (let i = 0; i < pos.length; i += 9) { A.fromArray(pos,i); B.fromArray(pos,i+3); C.fromArray(pos,i+6); B.sub(A); C.sub(A); B.cross(C).normalize(); for (let j = 0; j < 3; j++) nor.push(B.x,B.y,B.z); }
  const g = new THREE.BufferGeometry(); for (const [s,w] of [['position',pos],['color',col],['normal',nor]]) g.setAttribute(s,new THREE.Float32BufferAttribute(w,3)); const m = new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide})); m.castShadow = m.receiveShadow = true; return m;
}
function veel(geo, k, plekken, schaduw = true) { const m = new THREE.InstancedMesh(geo,mat(k,.9),plekken.length), o = new THREE.Object3D(); plekken.forEach(([x,y,z,s],i) => { o.position.set(x,y,z); o.scale.set(...(Array.isArray(s) ? s : [s,s,s])); o.updateMatrix(); m.setMatrixAt(i,o.matrix); }); m.castShadow = schaduw; m.receiveShadow = true; m.frustumCulled = false; return m; }
function maakWereld(W) {
  const s = T.scene, st = W.stijl; s.background = new THREE.Color(st.lucht); s.fog = new THREE.Fog(st.lucht,70,190); T.camera.near = .5; T.camera.far = 240;
  const gr = vorm(new THREE.PlaneGeometry(1400,1400).rotateX(-Math.PI/2),st.gras); gr.castShadow = false; s.add(gr);
  if (W.vaart) { s.add(lint(W.vaart.map(([b,p]) => [b+2.4,p]),.02,st.oever)); s.add(lint(W.vaart.map(([b,p]) => [b,p]),.04,st.water,.15)); }
  const weg = W.straten.filter(q => q[1] === 'weg' || q[1] === 'bus'), rust = W.straten.filter(q => q[1] === 'plein'), fp = W.straten.filter(q => q[1] === 'fiets');
  s.add(lint([...weg.map(([b,,p]) => [b+4.4,p]),...rust.map(([b,,p]) => [b,p])],.06,st.stoep)); if (fp.length) s.add(lint(fp.map(([b,,p]) => [b,p]),.09,st.fiets)); s.add(lint(weg.map(([b,,p]) => [b,p]),.12,st.weg));
  const breed = weg.filter(q => q[0] >= 7.5); if (breed.length) { s.add(lint(breed.flatMap(([b,,p]) => [[1.5,p,b/2-.75],[1.5,p,-b/2+.75]]),.135,st.fiets)); s.add(lint(breed.flatMap(([b,,p]) => streepjes(p,2,2.4)),.15,'#f6f3ea')); s.add(lint(breed.flatMap(([b,,p]) => [...streepjes(p,1,1,b/2-1.55),...streepjes(p,1,1,-b/2+1.55)]),.15,'#f6f3ea')); }
  s.add(maakHuizen(W.huizen,st));
  const kerk = W.huizen.find(h => h[4] === 'kerk'); if (kerk) { const c = kerk[3].reduce((a,b) => [a[0]+b[0]/kerk[3].length,a[1]+b[1]/kerk[3].length],[0,0]), v = kerk[3][kerk[2]], x = c[0]+(v[0]-c[0])*.55, z = c[1]+(v[1]-c[1])*.55, t = groep(blok(5,17,5,.1,st.kerk,[0,8.5,0]), kegel(3.9,9,st.dak[1],[0,21.5,0],4)); t.children[1].rotation.y = Math.PI/4; for (const a of [0,1,2,3]) { const k = cil(1.2,1.2,.15,'#ffffff',[0,14,2.55],30); k.geometry = k.geometry.clone().rotateX(Math.PI/2); const w = groep(k,blok(.14,.9,.06,.03,'#222',[0,14.35,2.68])); w.rotation.y = a*Math.PI/2; t.add(w); } t.position.set(x,0,z); s.add(t); }
  const B = W.bomen.map(([x,z],i) => [x,z,.85+(i*37%10)/22]); s.add(veel(new THREE.CylinderGeometry(.2,.3,3,10),'#8a6243',B.map(([x,z,m]) => [x,1.5*m,z,m])), veel(new THREE.SphereGeometry(1.9,18,14),st.blad[0],B.map(([x,z,m]) => [x,4.2*m,z,[m,m*1.1,m]])), veel(new THREE.SphereGeometry(1.35,16,12),st.blad[1],B.map(([x,z,m],i) => [x+(i%2 ? .9 : -.9)*m,5.2*m,z+.5,m])));
  W.extra?.(s);
}

// ---- Weggebruikers ----
function auto(k = '#e2574c', wie = null) {
  const g = groep(blok(1.75,.75,3.8,.3,mat(k,.35),[0,.72,0]), blok(1.5,.7,1.9,.28,mat('#cfe8f2',.2),[0,1.3,-.2]), blok(1.45,.14,1.75,.07,mat(k,.35),[0,1.66,-.2])), w = [];
  for (const x of [-1,1]) for (const z of [-1.15,1.15]) { const c = groep(cil(.36,.36,.24,'#2b2d33',[0,0,0],24).rotateZ(Math.PI/2), cil(.18,.18,.26,'#dfe3e8',[0,0,0],16).rotateZ(Math.PI/2)); c.position.set(x*.8,.36,z); g.add(c); w.push(c); }
  for (const x of [-1,1]) g.add(bol(.15,mat('#fff7cf',.2,{emissive:'#ffe58a',emissiveIntensity:.8}),[x*.58,.78,1.88],[1,1,.4]), bol(.12,mat('#ff4b3e',.3),[x*.62,.8,-1.88],[1,1,.4]));
  if (wie) { const d = wie; d.scale.setScalar(.33); d.position.set(0,.75,.1); g.add(d); g.children[1].material = mat('#cfe8f2',.1,{transparent:true,opacity:.35}); } g.userData.w = w; return g;
}
function eend() { const g = groep(bol(.3,'#fff6dc',[0,.34,0],[.85,.8,1.25]), bol(.19,'#fff6dc',[0,.72,.24]), kegel(.08,.2,'#f08a2c',[0,.7,.47],12).rotateX(Math.PI/2), bol(.03,'#111',[-.1,.77,.38]), bol(.03,'#111',[.1,.77,.38])); g.children[2].geometry = new THREE.ConeGeometry(.08,.2,12); return g; }
function voetganger() { const g = W.dieren ? dier(kies1(['beer','kat','hond','varken','panda','leeuw'])) : mens({shirt:kies1(['#c95b4a','#5b8fc9','#57a36b','#8d6bc4']), broek:kies1(['#39425e','#5a4a3a']), haar:kies1(['#5b3a26','#2f2622','#a5a5a8','#c77a3a']), huid:kies1(['#f8d2b4','#c98f66','#8a5a3c','#f0c4a0']), stijl:kies1(['pony','sport','oma']), lang:1.15}); g.scale.setScalar(W.dieren ? .5 : .6); return g; }
const bestuurder = () => W.dieren ? dier(kies1(['konijn','beer','kat','hond','varken','kikker','leeuw','panda'])) : mens({shirt:'#4f7fb0',haar:kies1(['#5b3a26','#a5a5a8']),stijl:'pony'});
function lampen() { const g = groep(cil(.07,.07,2.9,'#3a3d45',[0,1.45,0],14), blok(.62,1.6,.4,.14,'#23262e',[0,3.2,0])), l = {}; for (const [n,y,k] of [['rood',3.7,'#ff3b30'],['oranje',3.2,'#ffb020'],['groen',2.7,'#35d06a']]) { l[n] = [bol(.19,mat(k,.3,{emissive:k,emissiveIntensity:1.3}),[0,y,.2],[1,1,.5]), bol(.19,mat('#3b3f47',.5),[0,y,.19],[1,1,.5])]; g.add(...l[n]); } g.userData.zet = aan => { for (const n in l) { l[n][0].visible = n === aan; l[n][1].visible = n !== aan; } }; return g; }

const W = WERELD, T = toneel($('vak'),{lucht:W.stijl.lucht, grond:'#b9c99a', oog:[0,4,-8], kijk:[0,1,0], breed:8.6, hoog:7.6});
let wie, R, ik, zon, s = 0, v = 0, doel = null, doelKlaar = null, fase = '', punten = [], nr = 0, ronde = 0, sterren = 0, geleerd = [], spul, bezig = [], camZij = 0, naam = '', volger = null;
if (T) { maakWereld(W); R = maakRoute(W.route,W.opzij); zon = T.scene.children.find(c => c.isDirectionalLight); zon.shadow.mapSize.set(2048,2048); Object.assign(zon.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:5,far:130}); zon.shadow.normalBias = .08; T.scene.add(zon.target); }
const vuur = t => new Promise(k => setTimeout(k,t));
const nooit = new Promise(() => {}), hier = async p => { const r = ronde; await p; if (r !== ronde) await nooit; };
const rij = naar => hier(new Promise(k => { doel = naar; doelKlaar = k; }));
const beweeg = (duur, f, e = 'recht') => hier(new Promise(k => T.tween(duur,f,k,e)));
// Punt ten opzichte van de fietser op afstand 'q' op de route: vooruit en naar rechts
const bij = (q,vo,re) => { const p = R.plek(q); return [p.x+p.dx*vo-p.dz*re, p.z+p.dz*vo+p.dx*re]; };
function zet(o, [x,z], naar) { o.position.set(x,.12,z); if (naar) o.rotation.y = Math.atan2(naar[0]-x,naar[1]-z); spul.add(o); return o; }
const kijkNaar = (o, q, om = false) => { const p = R.plek(q); o.rotation.y = Math.atan2(p.dx,p.dz)+(om ? 0 : Math.PI); return o; }; // standaard kijkt het naar de fietser toe
function langs(o, p, duur, e = 'recht') { // rijd of loop langs een lijn
  const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i-1]+dist(p[i-1],p[i])); return beweeg(duur,t => { const d = t*l.at(-1); let i = 1; while (i < p.length-1 && l[i] < d) i++; const a = p[i-1], b = p[i], f = (d-l[i-1])/(l[i]-l[i-1]||1); o.position.x = a[0]+(b[0]-a[0])*f; o.position.z = a[1]+(b[1]-a[1])*f; o.rotation.y = Math.atan2(b[0]-a[0],b[1]-a[1]); o.userData.w?.forEach(w => w.rotation.x = d*2.6); if (o.userData.been) loop(o,d*4); else if (!o.userData.w) o.position.y = .12+Math.abs(Math.sin(d*3))*.12; },e);
}
const toet = () => { toon(392,0,.3,'square',.09); toon(494,0,.3,'square',.09); }, bel = () => { for (const t of [0,.13,.32,.45]) toon(2350,t,.22,'triangle',.16); }, kwaak = () => { for (const t of [0,.2]) toon(480,t,.12,'sawtooth',.07,300); };
const rem = () => toon(1300,0,.35,'sawtooth',.05,700), schrik = () => T.tween(.7,t => { ik.rotation.z = Math.sin(t*Math.PI*5)*.16*(1-t); ik.position.y = .12+Math.sin(Math.min(1,t*2)*Math.PI)*.35; });
const knip = (p, f) => { const l = p.slice(1).map((b,i) => dist(p[i],b)), t = l.reduce((a,b) => a+b,0)*f; let d = t, i = 0; while (i < l.length-1 && d > l[i]) d -= l[i++]; const r = richt(p[i],p[i+1]); return [[p[i][0]+r[0]*d,p[i][1]+r[1]*d],...p.slice(i+1)]; };
function dwars(q) { const k = q.kruis ?? {}; return {l:k.l && knip(k.l,q.knipje ?? .3), r:k.r && knip(k.r,q.knipje ?? .3)}; }
const remt = (q, a, p, m) => langs(a,[p[0],[p[0][0]+(p[1][0]-p[0][0])*m,p[0][1]+(p[1][1]-p[0][1])*m]],.9,'uit'); // rijdt een stukje door en staat dan stil
function strepenOver(q, vo, soort) { // haaientanden, stopstreep of zebra op de weg
  const m = [], p = R.plek(q.s), as = [p.dx,p.dz], halve = q.breed ?? W.halve;
  if (soort === 'zebra') { for (let i = 0; i < 7; i++) { const r = -W.opzij-halve+.6+i*(halve*2-1.2)/6; m.push([.5,[bij(q.s,vo-1.3,r),bij(q.s,vo+1.3,r)]]); } spul.add(lint(m,.17,'#ffffff')); }
  if (soort === 'stop') spul.add(lint([[.4,[bij(q.s,vo,-W.opzij),bij(q.s,vo,halve-W.opzij)]]],.17,'#ffffff'));
  if (soort === 'haaien') { const g = new THREE.BufferGeometry(), pos = []; for (let i = 0; i < 6; i++) { const r = -W.opzij+.35+i*halve/6; for (const [a,b] of [[vo+.9,r-.22],[vo+.9,r+.22],[vo,r]]) { const [x,z] = bij(q.s,a,b); pos.push(x,.17,z); } } g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); spul.add(new THREE.Mesh(g,mat('#ffffff',.8,{side:THREE.DoubleSide}))); }
}

// ---- Situaties: wat zie je, wat kies je, en wat gebeurt er dan? q.s = de plek waar je moet stoppen ----
const STOP = ['✋','Stoppen'], WACHT = ['✋','Wachten'], DOOR = ['🚲','Doorfietsen'];
const SOORT = {
  helm:{bord:null, vraag:() => 'Klaar om te gaan! Wat doe je eerst?', keuzes:[['⛑️','Helm op'],['💨','Meteen weg']], uitleg:'Een helm beschermt je hoofd als je valt. Zet hem dus altijd op.', bouw() { ik.userData.zetHelm(false); },
    async goed() { ik.userData.zetHelm(true); toon(700,0,.08); toon(980,.1,.14); await hier(vuur(700)); }, grap:'Plok! Er valt een appel op je hoofd.',
    async fout(q) { await rij(q.s+2); const a = groep(bol(.24,mat('#d8322f',.3)), buis([0,.2,0],[.05,.36,0],.025,'#6b4a2b')); spul.add(a); const [x,z] = bij(s,0,0); a.position.set(x,6,z); await beweeg(.5,t => a.position.y = 6-4.1*t*t); toon(180,0,.12,'sine',.4,90); schrik(); await beweeg(.6,t => { a.position.y = 1.9+Math.sin(t*2.6)*.8-t*1.9; a.position.x = x+t*1.3; }); }},
  licht:{bord:'stoplicht', vraag:() => 'Het licht is rood. Wat doe je?', keuzes:[STOP,DOOR], uitleg:'Rood is stoppen. Wacht tot het licht groen wordt.', grap:'Toet toet! De auto moet heel hard remmen.',
    bouw(q) { q.l = lampen(); q.l.userData.zet('rood'); kijkNaar(zet(q.l,bij(q.s,1.2,q.paal ?? W.paal)),q.s); strepenOver(q,.9,'stop'); q.a = auto('#3f8fd0',bestuurder()); zet(q.a,dwars(q).l[0],dwars(q).l[1]); },
    async goed(q) { await rij(q.s-.4); const d = dwars(q).l; await langs(q.a,d,3.4); q.l.userData.zet('groen'); toon(880,0,.2); zeg('Groen! Fietsen maar.'); await hier(vuur(700)); },
    async fout(q) { const d = dwars(q).l; remt(q,q.a,d,.16); await rij(q.s+1.5); rem(); toet(); schrik(); await hier(vuur(900)); return () => zet(q.a,d[0],d[1]); }},
  rechts:{bord:'gelijk', vraag:() => 'Een kruising zonder borden. Van rechts komt een auto. Wat doe je?', keuzes:[WACHT,DOOR], uitleg:'Op een gewone kruising gaat rechts voor. De auto komt van rechts, dus die mag eerst.', grap:'Toet! De auto stond al bijna op je teen.',
    bouw(q) { q.a = auto('#f0a63a',bestuurder()); const d = dwars(q).r; zet(q.a,d[0],d[1]); },
    async goed(q) { await rij(q.s-.4); await langs(q.a,dwars(q).r,3.6); q.a.visible = false; },
    async fout(q) { const d = dwars(q).r; remt(q,q.a,d,q.rem ?? .1); await rij(q.s+1.5); rem(); toet(); schrik(); await hier(vuur(900)); return () => zet(q.a,d[0],d[1]); }},
  haaien:{bord:'haaien', vraag:() => 'Kijk, haaientanden op de weg! Er komt een auto aan. Wat doe je?', keuzes:[WACHT,DOOR], uitleg:'De haaientanden wijzen naar jou. Jij laat iedereen op de andere weg eerst gaan.', grap:'Hap! De haaientanden bijten bijna in je band.',
    bouw(q) { kijkNaar(zet(bord3d('haaien'),bij(q.s,.6,q.paal ?? W.paal)),q.s); strepenOver(q,.5,'haaien'); q.a = auto('#57a36b',bestuurder()); q.b = auto('#e2574c',bestuurder()); const d = dwars(q); zet(q.a,d.l[0],d.l[1]); zet(q.b,d.r[0],d.r[1]); },
    async goed(q) { await rij(q.s-.4); const d = dwars(q); await langs(q.a,d.l,3); await langs(q.b,d.r,3.2); q.a.visible = q.b.visible = false; },
    async fout(q) { const d = dwars(q).l; remt(q,q.a,d,q.rem ?? .16); await rij(q.s+1.2); rem(); toet(); schrik(); await hier(vuur(900)); return () => zet(q.a,d[0],d[1]); }},
  voorrang:{bord:'voorrang', vraag:() => 'Je ziet dit gele bord. Wie mag eerst?', keuzes:[['🚲','Ik mag eerst'],['🚗','De auto eerst']], uitleg:'Jij rijdt op een voorrangsweg. De auto heeft haaientanden en wacht op jou. Kijk wel altijd goed uit!', grap:'Iedereen wacht op iedereen. De bestuurder valt in slaap!',
    bouw(q) { kijkNaar(zet(bord3d('voorrang'),bij(q.s,.4,q.paal ?? W.paal)),q.s); q.a = auto('#8d6bc4',bestuurder()); const d = dwars(q).r; zet(q.a,d[0],d[1]);  },
    async goed(q) { bel(); await rij(q.s+3); }, async fout(q) { await rij(q.s); for (const t of [0,.9]) toon(110,t,.7,'sawtooth',.06,70); await beweeg(1.9,t => q.a.position.y = .12+Math.sin(t*Math.PI*4)*.07); }},
  zebra:{bord:'zebra', vraag:() => 'Een zebrapad. Er wil iemand oversteken. Wat doe je?', keuzes:[STOP,['🔔','Bellen en door']], uitleg:'Bij een zebrapad mag wie loopt altijd eerst. Jij stopt en wacht.', grap:'Hé! De voetganger springt van schrik terug op de stoep.',
    bouw(q) { kijkNaar(zet(bord3d('zebra'),bij(q.s,.2,q.paal ?? W.paal)),q.s); strepenOver(q,3,'zebra'); q.a = voetganger(); zet(q.a,bij(q.s,3,W.halve-W.opzij+1.3),bij(q.s,3,-8)); },
    async goed(q) { await rij(q.s-.2); await langs(q.a,[bij(q.s,3,W.halve-W.opzij+1.3),bij(q.s,3,-W.halve-W.opzij-1.5)],3.6); zeg('Dankjewel!'); },
    async fout(q) { bel(); await rij(q.s+.8); toon(500,0,.25,'triangle',.2,1000); schrik(); const p = bij(q.s,3,W.halve-W.opzij+1.3), n = bij(q.s,3,W.halve-W.opzij+2.4); await beweeg(.8,t => { q.a.position.set(p[0]+(n[0]-p[0])*t,.12+Math.sin(t*Math.PI)*1.1,p[1]+(n[1]-p[1])*t); q.a.rotation.y += .12; }); zet(q.a,p,bij(q.s,3,-8)); }},
  school:{bord:'school', vraag:() => 'Pas op, een school! Een kind rent achter een bal aan. Wat doe je?', keuzes:[['✋','Remmen'],DOOR], uitleg:'Bij een school steken vaak kinderen over. Fiets rustig en wees klaar om te remmen.', grap:'Boing! De bal stuitert precies op je stuur.',
    bouw(q) { kijkNaar(zet(bord3d('school'),bij(q.s,-3,q.paal ?? W.paal)),q.s); q.b = bol(.3,'#e2483d'); zet(q.b,bij(q.s,4,W.halve-W.opzij+.4)); q.b.position.y = .42; q.a = mens({shirt:'#57a36b',haar:'#5b3a26',stijl:'pony'}); q.a.scale.setScalar(.5); zet(q.a,bij(q.s,4,W.halve-W.opzij+2),bij(q.s,4,-8)); },
    async goed(q) { await rij(q.s); const p = [bij(q.s,4,W.halve-W.opzij+2),bij(q.s,4,-W.halve-W.opzij-1.5)], b = bij(q.s,4,W.halve-W.opzij+.4); beweeg(2.2,t => { q.b.position.set(b[0]+(p[1][0]-b[0])*t,.42+Math.abs(Math.sin(t*9))*.5,b[1]+(p[1][1]-b[1])*t); }); await langs(q.a,p,3); },
    async fout(q) { rij(q.s+1); const b = bij(q.s,4,W.halve-W.opzij+.4), n = bij(q.s,1.8,0); await beweeg(.9,t => q.b.position.set(b[0]+(n[0]-b[0])*t,.42+Math.sin(t*Math.PI)*1.6+t,b[1]+(n[1]-b[1])*t)); rem(); toon(220,0,.2,'sine',.4,420); schrik(); await beweeg(.6,t => q.b.position.set(n[0]+(b[0]-n[0])*t,1.4+Math.sin(t*Math.PI)-t,n[1]+(b[1]-n[1])*t)); }},
  bocht:{bord:null, vraag:q => `Je gaat zo ${q.kant}af. Achter je rijdt een auto. Wat doe je?`, keuzes:[['👈','Linkerhand uit'],['👉','Rechterhand uit']], vast:true, juist:q => q.kant === 'links' ? 0 : 1, uitleg:q => `Kijk eerst achterom. Ga je ${q.kant}af? Steek dan je ${q.kant === 'links' ? 'linker' : 'rechter'}hand uit. Dan weet iedereen wat je gaat doen.`, grap:'Oeps! De auto achter je denkt dat je de andere kant op gaat.',
    bouw(q) { q.a = auto('#ec6fa4',bestuurder()); zet(q.a,bij(q.s-12,-3,-.6),bij(q.s,0,-.6)); q.a.visible = false; const p = bord3d('eenrichting'), t = p.children[1]; t.rotation.z = q.kant === 'links' ? Math.PI/2 : -Math.PI/2; kijkNaar(zet(p,bij(q.s,2,q.paal ?? W.paal)),q.s); },
    async goed(q) { zeg('Kijk achterom.'); const h = ik.userData.hoofd; await beweeg(1.1,t => h.rotation.y = Math.sin(t*Math.PI)*(q.kant === 'links' ? 1.5 : -1.5)); ik.userData.hand(q.kant); q.hand = true; await rij(Math.min(R.lang,q.s+(q.ver ?? 7))); if (!q.vast) ik.userData.hand(null); },
    async fout(q) { q.a.visible = true; ik.userData.hand(q.kant === 'links' ? 'rechts' : 'links'); const b = bij(s,-9,-.4), c = bij(s,-5,-.4); await beweeg(1,t => { q.a.position.x = b[0]+(c[0]-b[0])*t; q.a.position.z = b[1]+(c[1]-b[1])*t; }); toet(); camZij = 1; await beweeg(1.2,t => q.a.rotation.y += Math.sin(t*20)*.05); schrik(); await hier(vuur(300)); return () => { ik.userData.hand(null); q.a.visible = false; camZij = 0; }; }},
  spoor:{bord:'spoor', vraag:() => 'Tingelingeling! Het rode licht knippert. Wat doe je?', keuzes:[STOP,['💨','Gauw erover']], uitleg:'Knippert het rode licht? Dan komt er een trein. Stop en wacht tot de bomen weer open zijn en het licht uit is.', grap:'Boem! De slagboom gaat dicht, vlak voor je neus.',
    bouw(q) { q.b = []; for (const x of [1,-1]) { const p = groep(cil(.12,.12,1.2,'#d8dbe0',[0,.6,0],14)), a = groep(); for (let i = 0; i < 8; i++) a.add(blok(.62,.16,.12,.05,i%2 ? '#ffffff' : '#d3232f',[(i+.5)*.6,0,0])); a.position.y = 1.15; a.rotation.z = 1.45; p.add(a); kijkNaar(zet(p,bij(q.s,1.4,x > 0 ? W.halve-W.opzij+.5 : -W.halve-W.opzij-.5)),q.s); if (x > 0) p.rotation.y += Math.PI; q.b.push(a); }
      const k = bord3d('spoor'), l = bol(.2,mat('#ff3b30',.3,{emissive:'#ff3b30',emissiveIntensity:1.6}),[0,1.7,.12],[1,1,.5]); k.add(cil(.28,.28,.08,'#23262e',[0,1.7,.02],24).rotateX(Math.PI/2),l); q.l = l; q.knip = true; kijkNaar(zet(k,bij(q.s,1,q.paal ?? W.paal)),q.s);
      q.t = groep(); for (let i = 0; i < 4; i++) { const w = groep(blok(2.6,2.7,9.4,.4,mat('#f7c72e',.35),[0,1.9,0]), blok(2.64,.8,8.6,.1,mat('#27407c',.3),[0,2.3,0]), blok(2.2,.5,8.4,.1,'#33363f',[0,.45,0])); w.position.z = -i*9.8; q.t.add(w); } spul.add(q.t); q.t.visible = false; },
    async dicht(q) { await beweeg(1,t => q.b.forEach(a => a.rotation.z = 1.45*(1-t)),'inuit'); },
    async goed(q) { rij(q.s-.8); await this.dicht(q); await rij(q.s-.8); const [a,b] = q.kruis.l; q.t.visible = true; q.t.rotation.y = Math.atan2(b[0]-a[0],b[1]-a[1]); for (let i = 0; i < 9; i++) toon(140,i*.35,.1,'square',.05,90); toon(330,0,.8,'sawtooth',.05); toon(415,0,.8,'sawtooth',.05); await beweeg(3.6,t => q.t.position.set(a[0]+(b[0]-a[0])*t,.1,a[1]+(b[1]-a[1])*t)); q.t.visible = false; q.knip = false; q.l.visible = false; await beweeg(.8,t => q.b.forEach(a => a.rotation.z = 1.45*t),'inuit'); zeg('Het licht is uit. Nu mag je.'); await hier(vuur(500)); },
    async fout(q) { rij(q.s); await beweeg(.45,t => q.b.forEach(a => a.rotation.z = 1.45*(1-t)),'uit'); toon(130,0,.3,'square',.15,70); schrik(); await hier(vuur(600)); return () => { T.tween(.5,t => q.b.forEach(a => a.rotation.z = 1.45*t)); }; }},
  strook:{bord:'fietspad', vraag:() => W.dieren ? 'Je ziet een blauw rond bord met een fiets. Waar fiets je?' : 'Er is een rode strook met een fiets erop. Waar fiets je?', keuzes:[['🟥','Op het rode stuk'],['🚶','Op de stoep']], uitleg:'Het rode stuk is voor fietsers. De stoep is voor mensen die lopen.', grap:'Ho! Op de stoep loopt net iemand met een ijsje. Plets!',
    bouw(q) { if (W.dieren) kijkNaar(zet(bord3d('fietspad'),bij(q.s,1,q.paal ?? W.paal)),q.s); q.a = voetganger(); const z = W.halve-W.opzij+1.2; zet(q.a,bij(q.s,7,z)); kijkNaar(q.a,q.s); q.i = groep(kegel(.1,.3,'#d59a55',[0,0,0]), bol(.15,'#ff9cc3',[0,.24,0])); q.i.children[0].rotation.x = Math.PI; const p = bij(q.s,6.4,z-.3); zet(q.i,p); q.i.position.y = 1.35; q.y = 1.35; },
    async goed(q) { await rij(q.s+4); }, async fout(q) { q.opzij = W.halve-W.opzij+1; volger = q; await rij(q.s+3.4); rem(); schrik(); toon(300,0,.3,'sine',.2,120); await beweeg(.6,t => { q.i.position.y = 1.35+Math.sin(t*Math.PI)*.9-t*1.2; q.i.rotation.z = t*3; }); await hier(vuur(500)); q.i.position.y = 1.35; q.i.rotation.z = 0; volger = null; }},
  verboden:{bord:'verboden', vraag:q => `${MENSEN[wie].naam} wil hier links in. Mag dat?`, keuzes:[['⬆️','Nee, rechtdoor'],['⬅️','Ja, links in']], uitleg:'Bij dit rode bord met de witte streep mag niemand inrijden. Van de andere kant komen auto’s.', grap:'Toet toet! Er komt een auto recht op je af.',
    bouw(q) { kijkNaar(zet(bord3d('verboden'),bij(q.s,10.6,-W.halve-W.opzij-.9)),q.s); q.a = auto('#f2c23e',bestuurder()); const d = dwars(q).l; zet(q.a,d[0],d[1]); },
    async goed(q) { await rij(q.s+6); }, async fout(q) { const d = dwars(q).l; remt(q,q.a,d,.72); await rij(q.s+2); toet(); rem(); schrik(); await hier(vuur(900)); return () => zet(q.a,d[0],d[1]); }},
  eenden:{bord:null, vraag:() => 'Er steken eendjes over. Wat doe je?', keuzes:[WACHT,['💨','Erdoorheen']], uitleg:'Dieren kennen de regels niet. Fiets rustig en wacht tot ze veilig over zijn.', grap:'Kwaak kwaak! De eendjes fladderen alle kanten op.',
    bouw(q) { q.e = [0,1,2,3].map(i => { const e = eend(); e.scale.setScalar(i ? .75 : 1.25); zet(e,bij(q.s,4+(i%2)*.3,3.4+i*1),bij(q.s,4,-20)); return e; }); },
    async goed(q) { await rij(q.s); kwaak(); await Promise.all(q.e.map((e,i) => langs(e,[bij(q.s,4+(i%2)*.3,3.4+i),bij(q.s,4,-8+i)],4.2))); },
    async fout(q) { rij(q.s+1); kwaak(); const o = q.e.map(e => e.position.clone()); schrik(); await beweeg(1.3,t => q.e.forEach((e,i) => { e.position.y = .12+Math.sin(t*Math.PI)*2.2; e.position.x = o[i].x+Math.sin(t*Math.PI)*(i-1.5)*1.2; e.rotation.z = Math.sin(t*25)*.4*(1-t); })); }}
};
const waarde = (x,q) => typeof x === 'function' ? x(q) : x;

// ---- Spelverloop ----
const paneel = $('paneel');
function toonRit(t) { paneel.innerHTML = `<div id="vraag">${t}</div><div class="rijtje3"><button class="groot" id="belKnop">🔔 Tring!</button></div><div id="weg"><i></i><span>🚲</span></div>`; $('belKnop').onclick = bel; }
async function start(w) {
  if (!T) return; const r = ++ronde; wie = w; s = 1; v = 0; doel = null; volger = null; camZij = 0; nr = 0; sterren = 0; geleerd = []; fase = 'rit'; $('start').hidden = $('borden').hidden = true; $('spel').hidden = false; window.speechSynthesis?.cancel();
  if (ik) T.scene.remove(ik); if (spul) T.scene.remove(spul); spul = groep(); T.scene.add(spul); ik = fietser(w); ik.scale.setScalar(w === 'mats' ? .58 : .62); T.scene.add(ik);
  punten = W.punten.filter(p => !p.voor || p.voor === w).map(p => ({...p, s:p.op === undefined ? 2 : R.zoek(p.op)-(p.terug ?? 0)})); punten.forEach(p => SOORT[p.soort].bouw(p)); T.elke(performance.now()/1000,.016,true); T.pas(); toonRit('Daar gaan we!'); uitleg('Kijk goed naar de borden en de weg.');
  for (const q of punten) {
    const S = SOORT[q.soort]; toonRit(nr ? kies1(['Lekker fietsen!','Goed om je heen kijken.','Daar gaat-ie!','Fiets rechts op de weg.']) : 'Daar gaan we!');
    if (q.op !== undefined) await rij(q.s-(q.eerder ?? 8)); await hier(situatie(q,S)); if (r !== ronde) return; nr++; $('teller').textContent = `⭐ ${sterren}`;
  }
  toonRit(W.eind[0]); await rij(R.lang-1); ik.userData.hand(null); W.klaar?.(); const best = Math.max(lees(`verkeer-${W.id}-${w}`,0),sterren); bewaar(`verkeer-${W.id}-${w}`,best); await hier(vuur(900));
  feest('🏅',`Fietsdiploma voor ${MENSEN[w].naam}!`,`${sterren} van de ${punten.length} in één keer goed. ${W.eind[1]}`,[['Nog een keer',() => start(w)],['Stoppen',naarStart]]);
}
async function situatie(q, S) {
  let eerste = true; const goedNr = S.juist ? S.juist(q) : 0, vraag = waarde(S.vraag,q);
  for (;;) {
    const k = await hier2(vraagKeuze(S,vraag,q)); window.speechSynthesis?.cancel();
    if (k === goedNr) { if (eerste) { sterren++; geleerd.push(q.soort); } goedGeluid(); paneel.innerHTML = `${kaartje(S)}<div id="vraag" class="goed">Goed zo!<small>${waarde(S.uitleg,q)}</small></div>`; uitleg('Zo hoort het!'); $('teller').textContent = `⭐ ${sterren}`; await S.goed(q); return; }
    eerste = false; const terug = s; paneel.innerHTML = '<div id="vraag">O jee…</div>'; const herstel = await S.fout(q); const g = waarde(S.grap,q), u = waarde(S.uitleg,q);
    paneel.innerHTML = `${kaartje(S)}<div id="vraag" class="mis">${g}<small>${u}</small></div><div class="rijtje3"><button class="groot" id="opnieuw">Probeer opnieuw</button></div>`; uitleg('Niemand heeft pijn. Nog een keer!'); zeg(`${g} ${u}`);
    await hier2(new Promise(k => $('opnieuw').onclick = k)); window.speechSynthesis?.cancel(); toon(900,0,.5,'sine',.12,300); herstel?.(); const van = s; doel = null; await beweeg(.7,t => s = van+(terug-van)*t,'inuit');
  }
}
const hier2 = async p => { const r = ronde, x = await p; if (r !== ronde) await nooit; return x; };
const kaartje = S => S.bord ? `<img class="bordje" src="${bordBeeld(S.bord)}" alt="${BORDEN[S.bord][0]}">` : '';
function vraagKeuze(S, vraag, q) {
  return new Promise(klaar => { const o = S.vast ? [0,1] : hussel([0,1]); paneel.innerHTML = `${kaartje(S)}<div id="vraag">${vraag}</div><div class="opties">${o.map(i => `<button data-o="${i}"><b>${S.keuzes[i][0]}</b>${S.keuzes[i][1]}</button>`).join('')}</div>`; uitleg('Tik op wat je zou doen.'); zeg(`${vraag} ${o.map(i => S.keuzes[i][1]).join(', of ')}?`); $('lees').onclick = () => zeg(vraag); paneel.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { tikGeluid(); klaar(+b.dataset.o); }); });
}
const O = new THREE.Vector3(), K = new THREE.Vector3(); let zij = 0, camS = 0;
if (T) T.elke = (t, dt, direct) => {
  if (!ik) { const a = t*.05; O.set(W.kijkje[0]+Math.sin(a)*46,30,W.kijkje[1]+Math.cos(a)*46); K.set(W.kijkje[0],0,W.kijkje[1]); T.oog.copy(O); T.kijk.copy(K); licht2(K.x,K.z); return; }
  const over = doel === null ? 0 : doel-s, wens = over > .02 ? Math.min(SNEL[wie],Math.sqrt(2*5*over)+.25) : 0; v += Math.max(-14*dt,Math.min(5*dt,wens-v)); if (doel === null || over <= .02) v = 0;
  const d = Math.min(v*dt,Math.max(0,over)); s += d; ik.userData.trap(d*1.7); if (doel !== null && doel-s <= .03) { const k = doelKlaar; doel = null; doelKlaar = null; k?.(); }
  zij += ((volger?.opzij ?? 0)-zij)*Math.min(1,dt*4); const p = R.plek(s), voor = R.plek(s+3); ik.position.x = p.x-p.dz*zij; ik.position.z = p.z+p.dx*zij; ik.position.y = Math.max(.12,ik.position.y-dt); let h = Math.atan2(p.dx+voor.dx,p.dz+voor.dz)-ik.rotation.y; h = Math.atan2(Math.sin(h),Math.cos(h)); ik.rotation.y += direct ? h : h*Math.min(1,dt*7);
  const kx = Math.sin(ik.rotation.y), kz = Math.cos(ik.rotation.y); camS += (camZij-camS)*Math.min(1,dt*3); const a = 6.4*(1-2.1*camS), hg = 4.1, opz = 1.1+2.4*camS;
  O.set(ik.position.x-kx*a+kz*opz,hg,ik.position.z-kz*a-kx*opz); K.set(ik.position.x+kx*3.4*(1-1.6*camS),1.35,ik.position.z+kz*3.4*(1-1.6*camS)); const e = direct ? 1 : Math.min(1,dt*5); T.oog.lerp(O,e); T.kijk.lerp(K,e); licht2(ik.position.x,ik.position.z);
  for (const q of punten) { if (q.knip) { q.l.visible = Math.floor(t*2.4)%2 === 0; if (fase === 'rit' && Math.abs(q.s-s) < 14 && Math.floor(t*2.4) !== q.tk) { q.tk = Math.floor(t*2.4); toon(1100,0,.15,'triangle',.06); } } if (q.a?.userData.ogen && Math.abs(q.s-s) < 40) leef2(q.a,t); }
  W.leef?.(t,dt); const w = $('weg'); if (w) w.style.setProperty('--v',s/R.lang*100+'%');
  let n = '', m = 1e9; if (W.namen) { for (const [x,z,b] of W.namen) { const q = R.zoekt?.get(b) ?? 0; if (s >= q-3) n = b; } if (n !== naam) { naam = n; $('straat').textContent = n; $('straat').hidden = !n; } }
};
const leef2 = (d,t) => { const o = d.userData.ogen, k = (t*.9)%3.4; o.scale.y = k < .13 ? .12 : 1; o.position.y = o.userData.y*(1-o.scale.y); };
function licht2(x, z) { x = Math.round(x/2)*2; z = Math.round(z/2)*2; zon.position.set(x-28,55,z+30); zon.target.position.set(x,0,z); }
if (T && W.namen) R.zoekt = new Map(W.namen.map(([x,z,n]) => [n,R.zoek([x,z])]));

// ---- Beginscherm ----
function naarStart() { ronde++; fase = ''; doel = null; window.speechSynthesis?.cancel(); if (ik && T) { T.scene.remove(ik); ik = null; } $('spel').hidden = $('borden').hidden = true; $('start').hidden = false; toonBest(); }
const toonBest = () => document.querySelectorAll('[data-best]').forEach(e => { const n = lees(`verkeer-${W.id}-${e.dataset.best}`,0); e.textContent = n ? `⭐ ${n}` : '🚲'; });
document.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => start(b.dataset.kind)); $('terug').onclick = naarStart; toonBest();
document.querySelectorAll('[data-kleur]').forEach(e => { const w = e.dataset.kleur, zetK = () => { e.style.background = fietsKleur(w); }; zetK(); e.onclick = () => { bewaar('fiets-'+w,FIETSKLEUREN[(FIETSKLEUREN.indexOf(fietsKleur(w))+1)%FIETSKLEUREN.length]); tikGeluid(); zetK(); }; });
$('naarBorden').onclick = () => { $('start').hidden = true; $('borden').hidden = false; $('bordlijst').innerHTML = Object.entries(BORDEN).map(([k,[n]]) => `<button data-b="${k}"><img src="${bordBeeld(k)}" alt="">${n}</button>`).join(''); document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const [n,u] = BORDEN[b.dataset.b]; document.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed',x === b)); $('bordtekst').textContent = u; tikGeluid(); zeg(`${n}. ${u}`); }); };
$('terugBorden').onclick = naarStart;
