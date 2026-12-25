// Mats, Finn, oma Miek, hun vrienden, Jonne en Fenne van de camping, en de fietsen (three.js). Kijken naar +z, voeten op y = 0, kinderen ongeveer 2,8 hoog.
// ---- Makkelijk aan te passen ----
const MENSEN = {
  mats:{naam:'Mats', shirt:'#f2b632', broek:'#3d6fb5', schoen:'#d9483b', haar:'#f4d27a', stijl:'pony', breed:1.04, lang:.93, oog:'#4a8fc4', print:'ster', kort:true, sproet:true, fiets:'#1f3a75', helm:'#1b1c20', soort:'stads'},
  finn:{naam:'Finn', shirt:'#2f86d6', broek:'#28345c', schoen:'#f3f3f3', haar:'#eec765', stijl:'sport', breed:.9, lang:1.06, oog:'#4a8fc4', print:'bliksem', kort:true, fiets:'#1b1c20', helm:'#1b1c20', soort:'mtb'},
  miek:{naam:'oma Miek', shirt:'#fbf7ef', broek:'#2c3f66', schoen:'#7a4526', haar:'#f3cf78', stijl:'oma', breed:.98, lang:1.12, jas:'#24262d', sjaal:'#c8374a', oog:'#5a93b5', fiets:'#7c62c9', helm:'#1b1c20', soort:'stads'},
  noud:{naam:'Noud', shirt:'#3fae6a', broek:'#8a6a48', schoen:'#2f5fa8', haar:'#2f211b', stijl:'pony', huid:'#e0b088', breed:.95, lang:1, oog:'#5a3520', print:'vis', kort:true, helm:'#3fae6a'},
  james:{naam:'James', shirt:'#e2563d', broek:'#3a3f4d', schoen:'#f3f3f3', haar:'#f6da86', stijl:'kort', breed:.94, lang:1.04, streep:true, oog:'#5b9a8a', kort:true, sproet:true, helm:'#e2563d'},
  manu:{naam:'Manu', shirt:'#8d6bc4', broek:'#2f7f86', schoen:'#f2c23e', haar:'#2a1d18', stijl:'krul', huid:'#d6a279', breed:.96, lang:.98, oog:'#4a2c1c', print:'zon', kort:true, helm:'#8d6bc4'},
  jonne:{naam:'Jonne', shirt:'#3e6b4f', broek:'#4a4338', schoen:'#5a3a22', haar:'#e9c063', stijl:'viking', breed:1.3, lang:1.46, sterk:1.65, vvorm:true, oog:'#4f94c9', helm:'#f08a2c'},
  fenne:{naam:'Fenne', shirt:'#e9a23b', broek:'#35507d', schoen:'#7a4526', haar:'#6b4426', stijl:'staart', breed:1.04, lang:1.4, sterk:1.22, oog:'#6a7a3a', helm:'#f08a2c'}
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
  if (stijl === 'krul') for (let i = 0; i < 34; i++) { const a = i*2.4, y = 1-i/33*1.15, q = Math.sqrt(Math.max(0,1-y*y)); if (y < .35 && Math.sin(a)*q > .3) continue; lok(Math.cos(a)*q*.53,.1+y*.5,Math.sin(a)*q*.5-.06,[.17,.17,.17]); }
  if (stijl === 'kort') { for (let i = -2; i < 3; i++) lok(i*.17,.42-Math.abs(i)*.045,.36-Math.abs(i)*.05,[.13,.11,.12],i*.1,.2); lok(0,.04,-.34,[.45,.38,.24]); }
  if (stijl === 'viking') { // blond haar strak naar achteren in een knotje, geen baard
    for (const x of [-1,1]) { lok(x*.23,.41,.27,[.26,.12,.22],x*-.3,.35); lok(x*.09,.5,.2,[.13,.1,.28],x*-.1,.2); lok(x*.49,.1,-.08,[.1,.27,.3]); }
    lok(0,.02,-.36,[.45,.4,.24]); lok(0,.4,-.3,[.34,.22,.22]); const e = ring(.13,.045,'#5a3a22',[0,.65,-.14]); e.rotation.x = Math.PI/2-.25; g.add(e); lok(0,.79,-.17,[.23,.19,.23]); lok(.09,.83,-.1,[.14,.12,.14],.5); lok(-.1,.77,-.24,[.14,.13,.13],-.4); lok(.03,.92,-.2,[.12,.08,.12],.2);
  }
  if (stijl === 'staart') { // lange vlecht over haar schouder, met een elastiekje
    for (const x of [-1,1]) { lok(x*.2,.38,.34,[.25,.13,.15],x*-.4); lok(x*.5,.1,-.02,[.1,.24,.24]); } lok(0,.02,-.36,[.45,.42,.25]); lok(.45,-.24,-.06,[.17,.24,.24]); lok(-.45,-.18,-.12,[.13,.22,.2]); for (let i = 0; i < 6; i++) lok(.44-i*.022,-.42-i*.13,.1+Math.min(i,2)*.12,[.14-i*.008,.1,.12],i%2 ? .5 : -.5); g.add(bol(.085,'#d9483b',[.32,-1.17,.34])); lok(.31,-1.29,.34,[.08,.12,.08]);
  }
  return g;
}
// Voeg vaste onderdelen samen tot één vorm met kleuren per punt: dat tekent veel sneller op een iPad.
const SMELT = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68});
function smelt(...delen) {
  const g = groep(...delen), P = [], N = [], C = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(); g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; const q = o.geometry, a = q.attributes.position, n = q.attributes.normal, k = o.material.color, ix = q.index; nm.getNormalMatrix(o.matrixWorld); for (let i = 0, t = ix ? ix.count : a.count; i < t; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld); P.push(v.x,v.y,v.z); v.fromBufferAttribute(n,j).applyMatrix3(nm).normalize(); N.push(v.x,v.y,v.z); C.push(k.r,k.g,k.b); } });
  const q = new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); q.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); const m = new THREE.Mesh(q,SMELT); m.castShadow = m.receiveShadow = true; return m;
}
const BOLLETJE = new THREE.SphereGeometry(1,16,12), knik = (r, k, p, s = [1,1,1]) => vorm(BOLLETJE,k,p,s.map(v => v*r)); // kleine bol, voor details
const donker = (k, f) => '#'+new THREE.Color(k).multiplyScalar(f).getHexString();
const PRINT = { // plaatje op het shirt
  ster:['#fff6d8',s => { for (let i = 0; i < 10; i++) { const a = i*Math.PI/5+Math.PI/2, r = i%2 ? .07 : .155; s[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r,Math.sin(a)*r); } }],
  bliksem:['#ffd23c',s => [[.05,.17],[-.1,-.02],[-.01,-.02],[-.05,-.17],[.1,.03],[.01,.03]].forEach(([x,y],i) => s[i ? 'lineTo' : 'moveTo'](x,y))],
  vis:['#fff2c4',s => { s.moveTo(.16,0); s.quadraticCurveTo(.04,.14,-.08,.02); s.lineTo(-.17,.1); s.lineTo(-.17,-.1); s.lineTo(-.08,-.02); s.quadraticCurveTo(.04,-.14,.16,0); }],
  zon:['#ffcf4a',s => { for (let i = 0; i < 20; i++) { const a = i*Math.PI/10, r = i%2 ? .1 : .155; s[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r,Math.sin(a)*r); } }]
};
const draaivorm = (punten, k, s = [1,1,1]) => vorm(new THREE.LatheGeometry(new THREE.SplineCurve(punten.map(([x,y]) => new THREE.Vector2(x,y))).getPoints(26).map(v => v.setX(Math.max(0,v.x))),32),mat(k,.75,{side:THREE.DoubleSide}),[0,0,0],s);
function gezichtOgen(k) { // grote ogen met een gekleurde iris en een glimlichtje
  const g = groep(); for (const x of [-1,1]) { const o = groep(knik(.128,mat('#ffffff',.25),[0,0,0],[.88,1.12,.42]), knik(.088,mat(k,.25),[x*-.014,-.006,.034],[.92,1.06,.4]), knik(.05,mat('#17110f',.12),[x*-.016,-.006,.062],[1,1.1,.42]), knik(.024,mat('#ffffff',.2,{emissive:'#ffffff',emissiveIntensity:.6}),[-.034,.042,.082]), knik(.012,mat('#ffffff',.2,{emissive:'#ffffff',emissiveIntensity:.6}),[.022,-.042,.08])); o.position.set(x*.195,.035,.462); o.rotation.set(-.04,x*.34,0); o.traverse(q => q.castShadow = false); g.add(o); }
  g.name = 'ogen'; g.userData.y = .035; return g;
}
function mens({shirt = '#7fb3d5', broek = '#444c66', schoen = '#333', haar:hk = '#6a4630', stijl = 'pony', breed = 1, lang = 1, jas = null, sjaal = null, streep = false, huid = HUID, sterk = 1, vvorm = false, oog = '#6b4a2c', print = null, kort = false, sproet = false} = {}) {
  const g = groep(), romp = groep(), hoofd = groep(), been = [], arm = [], bl = .5*lang, heup = bl*2+.1, sch = .72*lang, st = Math.sqrt(sterk), blos = '#'+new THREE.Color(huid).lerp(new THREE.Color('#f0756a'),.42).getHexString(), lijf = [];
  romp.position.y = heup;
  if (vvorm) { // smalle taille, brede borst en schouders
    lijf.push(draaivorm([[0,-.1],[.24,-.08],[.27,.05],[.285,.25],[.34,.48],[.415,.68],[.43,.8],[.39,.91],[.26,1],[.12,1.03],[0,1.04]].map(([x,y]) => [x,y*.75*lang]),shirt,[breed,1,.76])); for (const x of [-1,1]) lijf.push(knik(.2,shirt,[x*.17*breed,.555*lang,.135],[1.15,.8,.75])); lijf.push(vorm(new THREE.CylinderGeometry(.3,.3,.1,32),'#7a4e2a',[0,.07,0],[breed,1,.95]), blok(.14,.12,.05,.02,'#e2c15a',[0,.07,.285]));
  } else if (jas) lijf.push(vorm(new THREE.CapsuleGeometry(.33,.42*lang,8,24),shirt,[0,.36*lang,0],[breed,1,.8]));
  else if (sterk > 1) lijf.push(draaivorm([[0,-.08],[.31,-.08],[.33,-.02],[.275,.2],[.3,.4],[.345,.56],[.325,.68],[.25,.77],[.14,.82],[0,.84]].map(([x,y]) => [x,y*lang]),shirt,[breed,1,.8]), vorm(new THREE.CylinderGeometry(.3,.315,.09,32),'#7a4e2a',[0,.07*lang,0],[breed*1.02,1,.82]), blok(.12,.11,.05,.02,'#e2c15a',[0,.07*lang,.26])); // atletisch, met een riem
  else lijf.push(draaivorm([[0,-.1],[.3,-.1],[.385,-.06],[.39,.04],[.37,.25],[.335,.45],[.31,.6],[.25,.74],[.14,.81],[0,.83]].map(([x,y]) => [x,y*lang]),shirt,[breed,1,.82]), ring(.372,.024,donker(shirt,.82),[0,-.065*lang,0]).rotateX(Math.PI/2)), lijf.at(-1).scale.set(breed,.82,1);
  const taille = vorm(BOLLETJE,broek,[0,heup+.02,0],[.33*breed*(vvorm ? .86 : 1.02),.21,.27]);
  if (jas) { // stoer leren jack, open met een rits
    const m = mat(jas,.42); romp.add(vorm(new THREE.CylinderGeometry(.362,.385,.62*lang,40,1,true,.42,Math.PI*2-.84),mat(jas,.42,{side:THREE.DoubleSide}),[0,.33*lang,0],[breed,1,.84]), vorm(new THREE.SphereGeometry(.368,36,14,.42+Math.PI/2,Math.PI*2-.84,0,Math.PI/2),mat(jas,.42,{side:THREE.DoubleSide}),[0,.62*lang,0],[breed,.75,.84]));
    for (const x of [-1,1]) { const r = blok(.13,.3,.04,.03,m,[x*.17,.64*lang,.29]); r.rotation.set(-.25,0,x*-.35); lijf.push(r, buis([x*.15,.06,.31],[x*.15,.55*lang,.32],.012,'#d5d9de')); } lijf.push(vorm(new THREE.CylinderGeometry(.345,.345,.09,32),'#8a5a30',[0,.03,0],[breed,1,.8]), blok(.13,.1,.05,.02,'#e2c15a',[0,.03,.27]));
  }
  if (sjaal) { const r = ring(.19,.075,sjaal,[0,.84*lang,.02]); r.rotation.x = Math.PI/2; lijf.push(r, knik(.09,sjaal,[.07,.77*lang,.27])); }
  else { const r = ring(.165,.038,donker(shirt,.82),[0,.775*lang,.015]); r.rotation.x = Math.PI/2; lijf.push(r); } // boordje
  if (streep) lijf.push(vorm(new THREE.CylinderGeometry(.343,.362,.1,32),'#ffffff',[0,.38*lang,0],[breed*1.01,1,.83]), vorm(new THREE.CylinderGeometry(.377,.386,.07,32),'#ffffff',[0,.17*lang,0],[breed*1.01,1,.83]));
  if (print) { const [k,f] = PRINT[print], v = new THREE.Shape(); f(v); const m = vorm(new THREE.ExtrudeGeometry(v,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),k,[0,.4*lang,.262]); m.rotation.x = -.13; lijf.push(m); }
  for (const x of [1,-1]) { // 0 = links, 1 = rechts (van het figuur zelf)
    const R = .125*st, voet = smelt(knik(.15,schoen,[0,.0,.075],[.92,.68,1.5]), knik(.152,'#ffffff',[0,-.052,.075],[.98,.34,1.56]), knik(.1,'#ffffff',[0,.012,.225],[.98,.55,.8]), ...[0,1].map(i => blok(.14,.022,.03,.008,'#ffffff',[0,.092-i*.024,.09+i*.055])), ...(kort ? [cil(.108,.112,.13,'#ffffff',[0,.13,-.015],18)] : [])); voet.position.y = -.02;
    const b = lid([x*.17*breed,heup,0],bl,bl,kort ? R*.88 : R,broek,kort ? huid : broek,voet); if (kort) b.add(cil(R*1.02,R*1.32,bl*.82,broek,[0,-bl*.42,0],22), cil(R*1.34,R*1.34,.035,donker(broek,.8),[0,-bl*.82,0],22)); else b.userData.o.add(cil(R*.98,R*1.12,.12,donker(broek,.86),[0,-bl+.1,0],20)); been.push(b); g.add(b);
    const am = jas ? mat(jas,.42) : null, rr = .095*sterk, hand = smelt(knik(.112*st,huid,[0,-.03,0],[.86,1.05,.72]), knik(.05*st,huid,[0,.012,.088*st],[.8,1.25,.9]), ...[-1,0,1].map(i => knik(.042*st,huid,[0,-.118*st,i*.05],[.95,1.25,.95])));
    const a = lid([x*(vvorm ? .42 : .37)*breed,sch-(vvorm ? .03 : 0),0],.36*lang,.36*lang,rr,am ?? huid,am ?? huid,hand); a.rotation.z = x*.22;
    if (!jas) a.add(smelt(cil(rr*1.12,rr*1.42,.24*lang,shirt,[0,-.13*lang,0],22), knik(rr*1.14,shirt,[0,-.015,0]), cil(rr*1.44,rr*1.44,.03,donker(shirt,.82),[0,-.25*lang,0],22), ...(sterk > 1 ? [knik(.125*sterk,shirt,[0,-.02,0],[1,1.05,1]), knik(.09*sterk,huid,[0,-.31*lang,.02],[1,1.25,1])] : [])));
    if (x > 0 && !jas) a.userData.o.add(cil(rr*1.02,rr*1.02,.05,sterk > 1 ? '#5a3a22' : '#ffd23c',[0,-.27*lang,0],18)); arm.push(a); romp.add(a); // armbandje
  }
  // gezicht: ronde wangen, wipneus, wenkbrauwen en een brede lach
  const kop = [cil(.13,.15,.2,huid,[0,-.52,0],18), bol(.54,huid,[0,.02,0],[.98,.97,.95]), bol(.4,huid,[0,-.2,.075],[1.12,.72,1]), knik(.068,donker(huid,.93),[0,-.115,.52],[1,.85,.85])], lx = .15;
  for (const x of [-1,1]) { kop.push(knik(.095,blos,[x*.315,-.165,.385],[1,.66,.34])); if (stijl !== 'oma') kop.push(knik(.105,huid,[x*.52,-.03,.0],[.55,1,.8]), knik(.06,blos,[x*.555,-.03,.03],[.5,1,.8])); else kop.push(knik(.05,'#fff6e0',[x*.52,-.2,.16])); const w = vorm(new THREE.CapsuleGeometry(.021*(sterk > 1.4 ? 1.5 : 1),.13,4,10).rotateZ(Math.PI/2),donker(hk,.68),[x*.2,.225,.49]); w.rotation.set(-.35,x*.36,x*(sterk > 1.4 ? .08 : -.04)); kop.push(w); if (sproet) for (const [a,b] of [[0,0],[.06,.03],[.035,-.05]]) kop.push(knik(.013,donker(huid,.72),[x*(.25+a),-.1+b,.482-a*.7])); if (stijl === 'oma' || stijl === 'staart') for (const [a,b] of [[.085,.1],[.12,.06]]) { const q = buis([x*(.2+a*.7),.035+b,.5],[x*(.2+a*1.35),.055+b*1.25,.505],.012,'#3a2a24'); kop.push(q); } }
  const mond = new THREE.Shape(); mond.moveTo(-lx,.035); mond.quadraticCurveTo(0,-.01,lx,.035); mond.quadraticCurveTo(lx*.75,-.115,0,-.12); mond.quadraticCurveTo(-lx*.75,-.115,-lx,.035); const tand = new THREE.Shape(); tand.moveTo(-lx*.78,.018); tand.quadraticCurveTo(0,-.018,lx*.78,.018); tand.lineTo(lx*.66,-.018); tand.quadraticCurveTo(0,-.052,-lx*.66,-.018); // open lach met tanden en een tong
  const buig = (v, d, k) => { const q = new THREE.ExtrudeGeometry(v,{depth:.012,bevelEnabled:false,curveSegments:14}), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i,a.getZ(i)-a.getX(i)**2*1.15); q.computeVertexNormals(); const m = vorm(q,k,[0,-.245,d]); m.rotation.x = .12; return m; };
  kop.push(buig(mond,.472,'#8a2f35'), buig(tand,.484,'#ffffff'), knik(.055,'#f07f86',[0,-.332,.468],[1.05,.42,.35]));
  hoofd.position.y = sch+.62; hoofd.scale.setScalar(1.06); hoofd.add(smelt(...kop), gezichtOgen(oog), Object.assign(haar(stijl,hk),{name:'haar'}));
  romp.add(smelt(...lijf), hoofd); g.add(taille, romp); g.userData = {hoofd, ogen:hoofd.getObjectByName('ogen'), romp, been, arm, heup, sch}; return g;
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
