// Mats, Finn, oma Miek en hun fietsen (three.js). Kijken naar +z, voeten op y = 0, kinderen ongeveer 2,8 hoog.
// ---- Makkelijk aan te passen ----
const MENSEN = {
  mats:{naam:'Mats', shirt:'#f2b632', broek:'#3d6fb5', schoen:'#d9483b', haar:'#f4d27a', stijl:'pony', breed:1.04, lang:.93, fiets:'#1f3a75', helm:'#1b1c20', soort:'stads'},
  finn:{naam:'Finn', shirt:'#2f86d6', broek:'#28345c', schoen:'#f3f3f3', haar:'#eec765', stijl:'sport', breed:.9, lang:1.06, streep:true, fiets:'#1b1c20', helm:'#1b1c20', soort:'mtb'},
  miek:{naam:'oma Miek', shirt:'#fbf7ef', broek:'#2c3f66', schoen:'#7a4526', haar:'#f3cf78', stijl:'oma', breed:.98, lang:1.12, jas:'#24262d', sjaal:'#c8374a', fiets:'#7c62c9', helm:'#1b1c20', soort:'stads'}
};
const FIETSKLEUREN = ['#1f3a75','#1b1c20','#e2483d','#f08a2c','#f2c23e','#3fae6a','#2b9c8f','#2f86d6','#7c62c9','#ec6fa4','#30343f'];
// ---------------------------------
const HUID = '#f8d2b4';
const fietsKleur = wie => lees('fiets-'+wie,MENSEN[wie].fiets);
function buis(a, b, r, k) { // buis van punt a naar punt b
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), m = cil(r,r,p.distanceTo(q),k,[0,0,0],14);
  m.position.copy(p).lerp(q,.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.sub(p).normalize()); return m;
}
function lid(p, a, b, r, k1, k2, eind) { // arm of been met een knie of elleboog
  const o = groep(staaf(r*.9,b,k2,[0,-b/2,0]),eind), g = groep(staaf(r,a,k1,[0,-a/2,0]),o); o.position.y = -a; eind.position.y -= b; g.position.set(...p); g.userData = {a,b,o}; return g;
}
function reik(l, y, z, r = 1) { // buig het lid zo dat het eind op (y,z) komt, gemeten vanaf het gewricht
  const {a,b,o} = l.userData, d = Math.min(a+b-.002,Math.max(.1,Math.hypot(y,z))), f = Math.atan2(z,-y)+r*Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));
  const ky = -a*Math.cos(f), kz = a*Math.sin(f), s = Math.atan2(z-kz,-(y-ky)); l.rotation.set(-f,0,0); o.rotation.set(-(s-f),0,0);
}
function haar(stijl, k) {
  const g = groep(), m = mat(k,.6), kap = vorm(new THREE.SphereGeometry(.585,36,20,0,Math.PI*2,0,Math.PI*.52),m,[0,.05,-.02]); kap.rotation.x = -.42; g.add(kap);
  const lok = (x,y,z,s,rz = 0,rx = 0) => { const b = bol(1,m,[x,y,z],s); b.rotation.set(rx,0,rz); g.add(b); };
  if (stijl === 'pony') { for (let i = -2; i < 3; i++) lok(i*.16,.31-Math.abs(i)*.035,.44-Math.abs(i)*.055,[.13,.17,.09],i*.18,-.25); for (const x of [-1,1]) lok(x*.5,.05,.02,[.1,.25,.24]); lok(0,.0,-.38,[.46,.42,.25]); }
  if (stijl === 'sport') { for (let i = -2; i < 3; i++) lok(i*.15-.03,.47-Math.abs(i)*.04,.36-Math.abs(i)*.05,[.11,.2,.13],i*.12+.3,.35); for (let i = -1; i < 2; i++) lok(i*.2,.6,.1,[.13,.13,.2],.25); lok(0,.05,-.36,[.44,.38,.24]); }
  if (stijl === 'oma') { for (const x of [-1,1]) { lok(x*.5,-.02,.02,[.17,.46,.32],x*.08); lok(x*.47,-.36,.08,[.19,.2,.25]); lok(x*.27,.39,.36,[.3,.15,.14],x*-.5); } lok(0,-.05,-.36,[.5,.55,.3]); lok(0,.55,-.02,[.42,.16,.4]); }
  return g;
}
function mens({shirt = '#7fb3d5', broek = '#444c66', schoen = '#333', haar:hk = '#6a4630', stijl = 'pony', breed = 1, lang = 1, jas = null, sjaal = null, streep = false, huid = HUID} = {}) {
  const g = groep(), romp = groep(), hoofd = groep(), been = [], arm = [], bl = .5*lang, heup = bl*2+.1, sch = .72*lang;
  romp.position.y = heup; romp.add(vorm(new THREE.CapsuleGeometry(.33,.42*lang,8,24),shirt,[0,.36*lang,0],[breed,1,.8]));
  g.add(bol(.33,broek,[0,heup+.02,0],[breed*.98,.62,.8]));
  if (jas) { // stoer leren jack, open met een rits
    const m = mat(jas,.42), v = new THREE.CapsuleGeometry(.365,.36*lang,8,32); romp.add(vorm(new THREE.CylinderGeometry(.362,.385,.62*lang,40,1,true,.42,Math.PI*2-.84),mat(jas,.42,{side:THREE.DoubleSide}),[0,.33*lang,0],[breed,1,.84]), vorm(new THREE.SphereGeometry(.368,36,14,.42+Math.PI/2,Math.PI*2-.84,0,Math.PI/2),mat(jas,.42,{side:THREE.DoubleSide}),[0,.62*lang,0],[breed,.75,.84])); v.dispose();
    for (const x of [-1,1]) { const r = blok(.13,.3,.04,.03,m,[x*.17,.64*lang,.29]); r.rotation.set(-.25,0,x*-.35); romp.add(r, buis([x*.15,.06,.31],[x*.15,.55*lang,.32],.012,'#d5d9de')); } romp.add(blok(.6,.09,.5,.04,'#8a5a30',[0,.03,0]), blok(.13,.1,.05,.02,mat('#e2c15a',.3),[0,.03,.27]));
  }
  if (sjaal) { const r = ring(.19,.075,sjaal,[0,.84*lang,.02]); r.rotation.x = Math.PI/2; romp.add(r, bol(.09,sjaal,[.07,.77*lang,.27])); }
  if (streep) romp.add(vorm(new THREE.CylinderGeometry(.337,.337,.1,32),'#ffffff',[0,.42*lang,0],[breed,1,.8]));
  for (const x of [1,-1]) { // 0 = links, 1 = rechts (van het figuur zelf)
    const b = lid([x*.17*breed,heup,0],bl,bl,.125,broek,broek,bol(.15,schoen,[0,-.02,.07],[.85,.6,1.45])); been.push(b); g.add(b);
    const a = lid([x*.37*breed,sch,0],.36*lang,.36*lang,.095,jas ? mat(jas,.42) : shirt,jas ? mat(jas,.42) : huid,bol(.105,huid,[0,-.02,0])); a.rotation.z = x*.22; arm.push(a); romp.add(a);
  }
  hoofd.position.y = sch+.62; hoofd.add(cil(.13,.15,.2,huid,[0,-.52,0],18), bol(.54,huid,[0,0,0],[1,.98,.96]), ogen(.19,.02,.475,.068), bol(.065,'#f0b596',[0,-.1,.53],[1,.85,.8]), Object.assign(haar(stijl,hk),{name:'haar'}));
  const lach = vorm(new THREE.TorusGeometry(.13,.022,8,24,Math.PI),'#a3453f',[0,-.2,.475]); lach.rotation.z = Math.PI; hoofd.add(lach);
  for (const x of [-1,1]) hoofd.add(bol(.1,mat('#f58f8f',.9,{transparent:true,opacity:.5}),[x*.31,-.15,.39],[1,.7,.4]), stijl === 'oma' ? bol(.05,mat('#fff6e0',.2),[x*.52,-.2,.16]) : bol(.1,huid,[x*.53,-.03,.02],[.6,1,.8]));
  romp.add(hoofd); g.add(romp); g.userData = {hoofd, ogen:hoofd.getObjectByName('ogen'), romp, been, arm, heup, sch}; return g;
}
const mats = () => mens(MENSEN.mats), finn = () => mens(MENSEN.finn), oma = () => mens(MENSEN.miek), persoon = wie => mens(MENSEN[wie]);
function helm(k) {
  const g = groep(), m = mat(k,.35), d = vorm(new THREE.SphereGeometry(.65,36,18,0,Math.PI*2,0,Math.PI*.5),m,[0,.1,-.03],[1,.92,1.08]); d.rotation.x = -.16; g.add(d);
  for (const x of [-.22,.22]) { const s = vorm(new THREE.TorusGeometry(.66,.035,8,30,Math.PI*.8),'#3a3c44',[x,.1,-.03],[1.05,.88,1]); s.rotation.set(-.16,Math.PI/2,0); s.rotateZ(Math.PI*.1); s.scale.set(1.04,.9,1); g.add(s); } for (const x of [-1,1]) g.add(buis([x*.56,.1,.05],[x*.2,-.5,.16],.022,'#333')); return g;
}
function zwaai(m, t, aan = true) { const a = m.userData.arm[1]; a.rotation.set(0,0,aan ? -2.5+Math.sin(t*9)*.35 : -.22); a.userData.o.rotation.set(0,0,0); }
function loop(m, f, uitslag = .5) { const {been,arm} = m.userData; been.forEach((b,i) => { const s = Math.sin(f+i*Math.PI)*uitslag; b.rotation.x = s; b.userData.o.rotation.x = Math.max(0,Math.sin(f+i*Math.PI+1.2))*uitslag*1.3; }); arm.forEach((a,i) => { a.rotation.x = -Math.sin(f+i*Math.PI)*uitslag*.8; a.userData.o.rotation.x = -.3; }); }
// ---- Fietsen: 'stads' is een stevige kinderfiets met kettingkast en drager, 'mtb' een mountainbike met oranje ----
function fiets(k, soort = 'stads') {
  const g = groep(), m = mat(k,.3), w = [], mtb = soort === 'mtb', R = .68, O = '#f47b20', grijs = '#c9ced4', zw = '#26282e', as = [0,.66,-.05], zad = [0,1.32,-.42], stuur = [0,1.42,.62], b = (p,q,r = .05,c = m) => g.add(buis(p,q,r,c));
  for (const z of [.95,-.95]) {
    const d = mtb ? .105 : .07, v = groep(ring(R-d,d,zw,[0,0,0]), ring(R-d*2,.026,mtb ? O : '#d5d9de',[0,0,0]), cil(.07,.07,.14,'#aab0b8',[0,0,0],16).rotateX(Math.PI/2)); for (let i = 0; i < 8; i++) { const s = cil(.011,.011,1.06,'#dfe3e8',[0,0,0],6); s.rotation.z = i*Math.PI/8; s.castShadow = false; v.add(s); }
    if (mtb) { v.add(vorm(new THREE.CylinderGeometry(.2,.2,.02,24).rotateX(Math.PI/2),grijs,[0,0,.09])); for (let i = 0; i < 22; i++) { const a = i/22*Math.PI*2, n = blok(.07,.05,.17,.015,zw,[Math.cos(a)*(R-.005),Math.sin(a)*(R-.005),0]); n.rotation.z = a+Math.PI/2; n.castShadow = false; v.add(n); } }
    const h = groep(v); h.rotation.y = Math.PI/2; h.position.set(0,R,z); g.add(h); w.push(v);
  }
  if (mtb) { b(as,zad,.055); b([0,1.17,-.35],[0,1.3,.64],.07); b(as,[0,1.16,.69],.085); b([0,.8,.1],[0,1.05,.5],.09,O); b(as,[0,R,-.95],.045); b([0,1.15,-.34],[0,R,-.95],.04);
    for (const x of [-.13,.13]) { b([x,1.2,.68],[x,.98,.79],.05,O); b([x,1,.78],[x,R,.95],.04,grijs); } b([-.13,1.22,.67],[.13,1.22,.67],.05); b([-.5,1.68,.46],[.5,1.68,.46],.035,zw); b([0,1.3,.64],[0,1.68,.47],.045,zw); g.add(bol(.19,zw,[0,1.42,-.47],[.62,.32,1.5]), buis([0,1.5,-.32],[0,1.5,-.62],.025,O)); }
  else { b(as,zad); b([0,.86,-.12],[0,.98,.35],.06); b([0,.98,.35],[0,1.28,.65],.06); b(as,[0,.8,.4],.05); b([0,.8,.4],[0,1.1,.7],.05); b(as,[0,R,-.95],.04); b(zad,[0,R,-.95],.035); b(stuur,[0,R,.95],.045); b([-.42,1.68,.46],[.42,1.68,.46],.035,grijs); b([0,1.4,.62],[0,1.68,.48],.04,grijs); g.add(bol(.2,'#6b4326',[0,1.42,-.47],[.85,.42,1.3]));
    const kk = blok(1.12,.27,.09,.13,'#eef1f5',[-.13,.67,-.48]); kk.rotation.y = Math.PI/2; g.add(kk); g.add(blok(.36,.045,.72,.02,grijs,[0,1.46,-1.02]), blok(.42,.05,.36,.02,grijs,[0,1.42,1.12])); b([-.15,1.45,-1.3],[-.05,R,-.95],.02,grijs); b([.15,1.45,-1.3],[.05,R,-.95],.02,grijs); g.add(blok(.46,.3,.36,.05,'#a9743f',[0,1.58,1.12])); // drager achter, mandje voor
    for (const z of [.95,-.95]) { const s = vorm(new THREE.TorusGeometry(R+.08,.05,8,24,Math.PI*.7),m,[0,R,z],[1,1,1.6]); s.rotation.set(0,Math.PI/2,0); s.rotateZ(Math.PI*.15); g.add(s); } }
  for (const x of [-1,1]) g.add(buis([x*(mtb ? .36 : .3),1.68,.46],[x*(mtb ? .54 : .47),1.68,mtb ? .46 : .42],.055,mtb ? O : '#33363f'));
  g.add(bol(.075,mat('#f4d35e',.2),[-.2,1.76,.48],[1,.8,1]), bol(.1,mat('#fff7cf',.2,{emissive:'#ffe58a',emissiveIntensity:.8}),mtb ? [0,1.62,.62] : [0,1.27,.86]), bol(.07,mat('#ff4b3e',.3,{emissive:'#ff2a1a',emissiveIntensity:.7}),[0,mtb ? 1.3 : 1.3,mtb ? -.55 : -1.42]));
  const tr = groep(cil(.15,.15,.05,'#8b929b',[0,0,0],20).rotateZ(Math.PI/2)); tr.position.set(...as); for (const x of [1,-1]) tr.add(buis([x*.1,0,0],[x*.1,x*.2,0],.03,'#8b929b'), blok(.16,.05,.18,.02,'#33363f',[x*.18,x*.2,0])); g.add(tr); g.userData = {w, tr}; return g;
}
function fietser(wie, kleur = fietsKleur(wie)) { // iemand op zijn eigen fiets
  const g = groep(), f = fiets(kleur,MENSEN[wie].soort), m = persoon(wie), u = m.userData, kap = helm(MENSEN[wie].helm), kant = .24; const zit = 1.47-u.heup; m.position.set(0,zit,-.44); u.romp.rotation.x = kant; u.hoofd.rotation.x = -kant; u.hoofd.add(kap); g.add(f,m);
  const zetHelm = aan => { kap.visible = aan; u.hoofd.getObjectByName('haar').children.forEach(h => h.visible = !aan || h.position.y < .3); }; zetHelm(true);
  let hoek = 0; const stuur = () => u.arm.forEach(a => { const y = 1.7-(zit+u.heup), z = .43+.44, c = Math.cos(-kant), s = Math.sin(-kant); a.rotation.z = 0; reik(a,y*c-z*s-a.position.y,y*s+z*c-a.position.z,-1); });
  const been = () => u.been.forEach((b,i) => { const h = hoek+(i ? Math.PI : 0); reik(b,.66+Math.cos(h)*.2+.09-(zit+u.heup),-.05+Math.sin(h)*.2+.44,1); });
  stuur(); been(); Object.assign(g.userData,{mens:m, fiets:f, zetHelm, hoofd:u.hoofd, ogen:u.ogen,
    trap(d) { hoek += d; f.userData.tr.rotation.x = hoek; f.userData.w.forEach(w => w.rotation.z -= d*1.7); been(); },
    hand(k) { stuur(); if (k) { const i = k === 'links' ? 0 : 1, a = u.arm[i]; a.rotation.set(0,0,i ? -1.55 : 1.55); a.userData.o.rotation.set(0,0,0); } }}); return g;
}
