// Gedeeld door Penalty's en Vrije trap. De pagina zet VRIJ op true of false.
// ---- Makkelijk aan te passen: [naam, vlag, shirt, tweede kleur, patroon, broek] ----
const LANDEN = [
  ['Nederland','🇳🇱','#f36c21','#ffffff','effen','#ffffff'], ['België','🇧🇪','#d4202a','#ffd23c','effen','#1d1d1d'],
  ['Duitsland','🇩🇪','#ffffff','#1d1d1d','effen','#1d1d1d'], ['Frankrijk','🇫🇷','#22408f','#ffffff','effen','#ffffff'],
  ['Spanje','🇪🇸','#c8102e','#ffcf33','effen','#1d2f6f'], ['Italië','🇮🇹','#2a66c8','#ffffff','effen','#ffffff'],
  ['Engeland','🏴󠁧󠁢󠁥󠁮󠁧󠁿','#ffffff','#1b2a5b','effen','#1b2a5b'], ['Portugal','🇵🇹','#b5121b','#1d7a40','effen','#1d6b3a'],
  ['Argentinië','🇦🇷','#ffffff','#7fc0ec','strepen','#1d1d1d'], ['Brazilië','🇧🇷','#ffdc2e','#1c8a43','effen','#2a56b8'],
  ['Kroatië','🇭🇷','#ffffff','#e0222b','blokken','#ffffff'], ['Marokko','🇲🇦','#c1272d','#0f7a3d','effen','#0f7a3d']
].map(([naam,vlag,k1,k2,patroon,broek]) => ({naam,vlag,k1,k2,patroon,broek}));
const SCHOTEN = 5; // penalty's per land
const NIVEAU = { // kans dat de computer de goede kant kiest, reikwijdte van je eigen keeper, vluchttijd van de bal
  makkelijk:{goedeHoek:.3, reik:.2, vlucht:1.25, wijst:true}, moeilijk:{goedeHoek:.62, reik:.15, vlucht:.8, wijst:false}, samen:{reik:.15, vlucht:.75}
};
const RONDES = [ // het toernooi wordt elke ronde iets moeilijker; tempo: seconden per zwaai van de pijl
  {naam:'Kwartfinale', goedeHoek:.3, reik:.19, vlucht:1.3, wijst:true, tempo:3.2}, {naam:'Halve finale', goedeHoek:.42, reik:.175, vlucht:1.1, wijst:false, tempo:2.7}, {naam:'Finale', goedeHoek:.52, reik:.165, vlucht:.95, wijst:false, tempo:2.3}
];
// -------------------------------------------------------------------------------------
const doek = $('veld'), g = doek.getContext('2d');
let wijze, teams = [], score, stip, beurt, fase = 'uit', sinds = 0, bal, keeper, doelwit, uitslag, W = 1, H = 1, M = {}, beeld, laatste = 0, ronde = 0, juich = 0, veeg = null, publiek = [], zij = 0, mik = null, cup = null;
const vingers = new Map(), toetsen = new Set();
const MUIS = matchMedia('(hover:hover) and (pointer:fine)').matches, TIK = MUIS ? 'Klik' : 'Tik'; // laptop: muis en pijltjes
const SHIRT = new Path2D('M-15-21-6-25Q0-19 6-25L15-21 25-5 16 0 13-6V21H-13V-6L-16 0-25-5Z');

// ---- Tekenen ----
function shirt(c, t) {
  c.save(); c.fillStyle = t.k1; c.fill(SHIRT); c.clip(SHIRT); c.fillStyle = t.k2;
  if (t.patroon === 'strepen') for (let x = -11; x < 14; x += 9) c.fillRect(x-2.2,-26,4.5,50);
  if (t.patroon === 'blokken') for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) if ((x+y)%2) c.fillRect(-28+x*8,-26+y*8,8,8);
  c.beginPath(); c.arc(0,-26,7.5,0,7); c.fill(); // kraag
  c.restore(); c.strokeStyle = '#0003'; c.lineWidth = 1; c.stroke(SHIRT);
}
function mens(c, t, o = {}) { // midden van het lijf op 0,0; ongeveer 100 hoog
  const huid = o.huid ?? '#e3a77c', lijn = (x1,y1,x2,y2,b,k) => { c.strokeStyle = k; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); };
  const s = o.schop ?? 0;
  lijn(-6,20,-8,38,7,huid); lijn(6,20,8+s*6,38-s*10,7,huid);
  lijn(-8,34,-9,45,7.5,t.k1); lijn(8+s*5,34-s*8,9+s*12,45-s*16,7.5,t.k1);
  lijn(-11,48,-7,48,6,'#22263a'); lijn(8+s*14,48-s*19,13+s*14,48-s*21,6,'#22263a');
  c.fillStyle = t.broek; c.strokeStyle = '#0002'; c.lineWidth = 1; c.beginPath(); c.moveTo(-13,6); c.lineTo(13,6); c.lineTo(15,25); c.lineTo(2,25); c.lineTo(0,16); c.lineTo(-2,25); c.lineTo(-15,25); c.closePath(); c.fill(); c.stroke();
  if (o.keeper) { const a = o.armen; lijn(-17,-14,-24-4*a,-20-20*a,6.5,huid); lijn(17,-14,24+4*a,-20-20*a,6.5,huid); c.fillStyle = '#ffe14a'; c.strokeStyle = '#22263a'; c.lineWidth = 1.5; for (const z of [-1,1]) { c.beginPath(); c.arc(z*(25+4*a),-24-22*a,6.5,0,7); c.fill(); c.stroke(); } }
  else if (o.voor && !o.los) { lijn(-18,-12,-19,6,6.5,huid); lijn(-19,6,-4,14,6.5,huid); lijn(18,-12,19,6,6.5,huid); lijn(19,6,4,14,6.5,huid); }
  else { lijn(-18,-12,-23,8,6.5,huid); lijn(18,-12,23,6,6.5,huid); }
  c.save(); c.translate(0,-9); shirt(c,t); c.restore();
  if (!o.keeper && !o.voor) { c.fillStyle = t.patroon !== 'effen' ? '#1b2350' : t.k2; c.font = '800 17px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10',0,-4); }
  c.fillStyle = huid; c.fillRect(-4,-36,8,6); c.beginPath(); c.arc(0,-43,10.5,0,7); c.fill();
  c.fillStyle = o.haar ?? '#4a2c1a';
  if (o.keeper || o.voor) { c.beginPath(); c.arc(0,-45.500,10.5,Math.PI,0); c.quadraticCurveTo(0,-51,-10.5,-45.5); c.fill(); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(-4,-42,1.5,0,7); c.arc(4,-42,1.5,0,7); c.fill(); c.strokeStyle = '#7a3b2a'; c.lineWidth = 1.4; c.beginPath(); c.arc(0,-40,4,.4,2.7); c.stroke(); }
  else { c.beginPath(); c.arc(0,-44,10.8,0,7); c.fill(); }
}
function balTeken(x, y, r, draai) {
  g.save(); g.translate(x,y); g.rotate(draai); g.fillStyle = '#fff'; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.save(); g.clip(); g.fillStyle = '#22263a';
  const vijf = (a,b,s) => { g.beginPath(); for (let i = 0; i < 5; i++) { const h = i*1.2566-1.571; g.lineTo(a+s*Math.cos(h),b+s*Math.sin(h)); } g.fill(); };
  vijf(0,0,r*.36); for (let i = 0; i < 5; i++) { const h = i*1.2566-1.571; vijf(r*.93*Math.cos(h),r*.93*Math.sin(h),r*.32); } g.restore();
  g.strokeStyle = '#22263a'; g.lineWidth = Math.max(1,r*.07); g.beginPath(); g.arc(0,0,r,0,7); g.stroke(); g.restore();
}
function pasMaat() {
  const d = Math.min(devicePixelRatio || 1, 2); W = doek.clientWidth; H = doek.clientHeight; if (!W) return;
  doek.width = W*d; doek.height = H*d; doek.d = d;
  const oud = M, ligt = W > H, b = Math.min(W*(ligt ? .62 : .88), H*(ligt ? 1.05 : .8)), h = b*(ligt ? .38 : .42);
  const y = H*(ligt ? (VRIJ ? .5 : .6) : .47), by = H*(ligt ? (VRIJ ? .83 : .8) : .78);
  M = {b, h, x:W/2, y, bx:W/2+(VRIJ ? zij*b*(ligt ? .25 : .13) : 0), by, r:b*(VRIJ ? .048 : .055)}; // doel en stip
  if (VRIJ) { M.my = (y+by)/2; M.ms = Math.min(h*.0088, (M.my-y+h*.42)/100); M.mx = (M.bx+M.x)/2+zij*b*.04; } // muurtje halverwege
  if (keeper && oud.b) { // scherm gedraaid: alles schuift mee
    const f = M.b/oud.b, k = M.h/oud.h; keeper.x *= f; keeper.wx *= f; keeper.y *= k; keeper.wy *= k; if (doelwit) { doelwit.x *= f; doelwit.y *= k; doelwit.bocht *= f; }
    if (fase === 'klaar' || fase === 'aanloop') { bal.x = M.bx; bal.y = M.by; } else { bal.x = M.x+(bal.x-oud.x)*f; bal.y = M.y+(bal.y-oud.y)*k; }
    bal.r *= f;
  }
  publiek = []; const st = Math.max(13, W/46); for (let y = 0, rijNr = 0; y < M.y-M.h*.3; y += st*.95, rijNr++) for (let x = rijNr%2*st/2; x < W+st; x += st) publiek.push([x,y,st*.36,rnd(0,5),Math.random()*6]);
}
new ResizeObserver(pasMaat).observe(doek);

function achtergrond(nu) {
  const d = doek.d, {y,h} = M; g.setTransform(d,0,0,d,0,0);
  g.fillStyle = '#27324f'; g.fillRect(0,0,W,H);
  const kl = teams.flatMap(t => [t.k1,t.k2]).concat('#e3a77c','#8a5a3c'), blij = nu < juich;
  for (const [px,py,r,k,f] of publiek) { const o = blij ? Math.abs(Math.sin(nu/130+f))*r*.9 : Math.sin(nu/900+f)*1.2; g.fillStyle = kl[k]; g.beginPath(); g.arc(px,py-o+r,r,0,7); g.fill(); g.fillStyle = ['#e3a77c','#8a5a3c','#f0c7a0'][k%3]; g.beginPath(); g.arc(px,py-o,r*.62,0,7); g.fill(); }
  const ry = y-h*.28; g.fillStyle = '#f2f2ea'; g.fillRect(0,ry,W,h*.2); g.fillStyle = teams[0].k1; for (let i = 0; i*60 < W; i++) { g.fillStyle = [teams[0].k1,teams[1].k1][i%2]; g.fillRect(i*60+6,ry+4,48,h*.2-8); }
  for (let i = 0, gy = y-h*.08, s = h*.13; gy < H; i++, gy += s, s *= 1.28) { g.fillStyle = i%2 ? '#3da352' : '#48b35e'; g.fillRect(0,gy,W,s+1); }
}
const handschoenen = () => wijze === 'toernooi' && !VRIJ && !mensSchiet(); // je staat zelf in het doel
function goalZicht() { const ligt = W > H, b = Math.min(W*.9,H*(ligt ? 1.6 : .8)), h = Math.min(H*(ligt ? .62 : .4),b*.75); return {b, h, x:W/2, y:H*(ligt ? .87 : .8)}; }
function tekenKeeperzicht(nu) {
  achtergrond(nu); const z = goalZicht(), sx = M.x, sy = M.y+M.h*.3, st = teams[schutter()], hs = M.h*.0075;
  g.strokeStyle = '#fffc'; g.lineWidth = 2.5; g.strokeRect(W*.18,M.y-M.h*.02,W*.64,M.h*.12);
  const loop = fase === 'aanloop' ? Math.min(1,(nu-sinds)/380) : fase === 'klaar' ? 0 : 1;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(sx+M.h*(.45-.28*loop),sy+3,M.h*.16,M.h*.03,0,0,7); g.fill();
  g.save(); g.translate(sx+M.h*(.45-.28*loop),sy-50*hs); g.scale(-hs,hs); mens(g,st,{voor:true,los:true,schop:fase === 'vlucht' ? Math.max(0,1-(nu-sinds)/500) : 0,huid:'#c98d63',haar:'#2a1c14'}); g.restore();
  const hx = z.x+keeper.x/M.b*z.b, hy = z.y-keeper.y/M.h*z.h, vast = fase === 'na' && uitslag === 'gered';
  let bx = sx, by = sy-M.h*.03, br = z.b*.017;
  if (doelwit && (fase === 'vlucht' || fase === 'na')) { const t = fase === 'na' ? 1 : bal.t ?? 0, e = t**1.5; bx += (z.x+doelwit.x/M.b*z.b-bx)*e; by += (z.y-doelwit.y/M.h*z.h-by)*e-Math.sin(t*Math.PI)*z.h*.08; br += z.b*.058*t*t; if (vast) { bx = hx; by = hy; } }
  if (fase === 'vlucht' && NIVEAU.toernooi.wijst) { g.strokeStyle = '#ffc83d'; g.lineWidth = 5; g.beginPath(); g.arc(z.x+doelwit.x/M.b*z.b,z.y-doelwit.y/M.h*z.h,z.b*.075*(1+.12*Math.sin(nu/90)),0,7); g.stroke(); }
  const erin = fase === 'na' && uitslag === 'goal', hr = NIVEAU.toernooi.reik*z.b*.6, bol = () => balTeken(bx,by,br,bal.draai);
  if (!erin) bol();
  for (const k of [-1,1]) { // twee grote handschoenen
    g.save(); g.translate(hx+k*hr*(vast ? .95 : .85),hy); g.rotate(k*.12); g.scale(k*hr/30,hr/30); g.strokeStyle = '#22263a'; g.lineWidth = 2.5; g.lineJoin = 'round';
    g.fillStyle = teams[0].k1; g.beginPath(); g.roundRect(-13,20,26,24,5); g.fill(); g.stroke();
    g.fillStyle = '#ffe14a'; for (const [vx,vy,l] of [[-14,-18,20],[-5,-25,26],[5,-24,25],[14,-17,20]]) { g.beginPath(); g.roundRect(vx-5,vy,10,l+8,5); g.fill(); g.stroke(); }
    g.save(); g.translate(-17,6); g.rotate(-.7); g.beginPath(); g.roundRect(-5,-15,11,24,5.5); g.fill(); g.stroke(); g.restore();
    g.beginPath(); g.roundRect(-19,-4,38,27,10); g.fill(); g.stroke(); g.fillStyle = '#ffb52e'; g.beginPath(); g.roundRect(-11,3,22,13,6); g.fill(); g.restore();
  }
  if (erin) bol();
  g.strokeStyle = '#fff'; g.lineWidth = Math.max(8,z.b*.025); g.lineJoin = 'round'; g.beginPath(); g.moveTo(z.x-z.b/2,z.y); g.lineTo(z.x-z.b/2,z.y-z.h); g.lineTo(z.x+z.b/2,z.y-z.h); g.lineTo(z.x+z.b/2,z.y); g.stroke();
}
// Richten door te tikken: eerst opzij, dan de hoogte.
const tikMikken = () => wijze === 'toernooi' && mensSchiet() && fase === 'klaar';
function mikpunt(nu) {
  const f = Math.sin((nu-mik.t)/1000/NIVEAU.toernooi.tempo*Math.PI*2);
  return {x:mik.x ?? f*M.b*.47, y:mik.x === null ? M.h*.42 : M.h*(.55+.47*f)};
}
function mikTik() {
  if (!tikMikken() || !mik || performance.now()-sinds < 250) return;
  const p = mikpunt(performance.now());
  if (mik.x === null) { mik = {x:p.x, t:performance.now()}; tikGeluid(); uitleg(`${TIK} nog een keer voor de hoogte.`); return; }
  mik = null; schiet(p.x, p.y);
}
function teken(nu) {
  if (handschoenen()) return tekenKeeperzicht(nu);
  achtergrond(nu); const {x,y,b,h} = M;
  g.strokeStyle = '#fffc'; g.lineWidth = 3; g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.moveTo(x-b*.62,y); g.lineTo(x-b*.8,y+h*.62); g.lineTo(x+b*.8,y+h*.62); g.lineTo(x+b*.62,y); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(M.bx,M.by+M.r*.8,M.r*.7,M.r*.24,0,0,7); g.fill();
  // doel met net
  g.fillStyle = '#0b1c12b8'; g.fillRect(x-b/2,y-h,b,h); g.strokeStyle = '#ffffff70'; g.lineWidth = 1; g.beginPath();
  for (let i = 1; i < 18; i++) { g.moveTo(x-b/2+i*b/18,y-h); g.lineTo(x-b/2+i*b/18,y); } for (let i = 1; i < 8; i++) { g.moveTo(x-b/2,y-h+i*h/8); g.lineTo(x+b/2,y-h+i*h/8); } g.stroke();
  const achterNet = uitslag === 'goal' && fase === 'na'; if (achterNet) balLaag(nu);
  g.strokeStyle = '#fff'; g.lineWidth = Math.max(5,b*.018); g.lineJoin = 'round'; g.beginPath(); g.moveTo(x-b/2,y); g.lineTo(x-b/2,y-h); g.lineTo(x+b/2,y-h); g.lineTo(x+b/2,y); g.stroke();
  // op makkelijk zie je waar de bal heen gaat
  if (fase === 'vlucht' && doelwit && !mensSchiet() && NIVEAU[wijze].wijst) { g.strokeStyle = '#ffc83d'; g.lineWidth = 4; g.beginPath(); g.arc(x+doelwit.x,y-doelwit.y,M.r*(1+.25*Math.sin(nu/90)),0,7); g.stroke(); }
  // keeper
  const kt = teams[1-schutter()], duik = fase === 'vlucht' || fase === 'na' ? 1 : 0;
  keeper.duik += (duik-keeper.duik)*.15;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x+keeper.x,y+2,h*.2,h*.035,0,0,7); g.fill();
  g.save(); g.translate(x+keeper.x,y-keeper.y); g.rotate(keeper.x/(b/2)*1.15*keeper.duik); g.scale(h*.0074,h*.0074); mens(g,kt,{keeper:true,armen:.25+.75*keeper.duik,haar:schutter() ? '#4a2c1a' : '#d9a441',huid:schutter() ? '#e3a77c' : '#c98d63'}); g.restore();
  const ver = VRIJ && (bal.e ?? 0) > .5 && uitslag !== 'muur'; // voorbij het muurtje
  if (!achterNet && (!VRIJ || ver)) balLaag(nu);
  if (VRIJ) {
    const n = MUUR(), hop = fase === 'vlucht' || fase === 'na' ? Math.max(0,Math.sin(Math.min(1,(nu-sinds)/700)*Math.PI))*(fase === 'vlucht' ? h*.05 : 0) : 0;
    for (let i = 0; i < n; i++) { const mx = M.mx+(i-(n-1)/2)*44*M.ms; g.fillStyle = '#0003'; g.beginPath(); g.ellipse(mx,M.my,20*M.ms,4*M.ms,0,0,7); g.fill(); g.save(); g.translate(mx,M.my-50*M.ms-hop); g.scale(M.ms,M.ms); mens(g,kt,{voor:true,haar:['#4a2c1a','#1f1714','#d9a441','#7a3b1e'][i],huid:['#e3a77c','#8a5a3c','#f0c7a0','#c98d63'][i]}); g.restore(); }
    if (!achterNet && !ver) balLaag(nu);
  }
  // schutter, van achteren
  const st = teams[schutter()], loop = fase === 'aanloop' ? Math.min(1,(nu-sinds)/380) : fase === 'vlucht' || fase === 'na' ? 1 : 0, hs = h*.0115;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(M.bx-b*(.3-.13*loop),M.by+M.r,h*.24,h*.05,0,0,7); g.fill();
  g.save(); g.translate(M.bx-b*(.3-.13*loop),M.by+M.r-50*hs-(fase === 'na' && uitslag === 'goal' ? Math.abs(Math.sin(nu/140))*h*.12 : 0)); g.scale(hs,hs); mens(g,st,{schop:fase === 'vlucht' ? Math.max(0,1-(nu-sinds)/500) : 0,huid:schutter() ? '#c98d63' : '#e3a77c',haar:schutter() ? '#2a1c14' : '#8a5a2c'}); g.restore();
  if (tikMikken() && mik) {
    const q = mikpunt(nu), tx = x+q.x, ty = y-q.y;
    g.lineCap = 'round'; for (const [k,w] of [['#1b2350',11],['#ffc83d',6]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(M.bx+(tx-M.bx)*.12,M.by+(ty-M.by)*.12); g.lineTo(M.bx+(tx-M.bx)*.4,M.by+(ty-M.by)*.4); g.stroke(); }
    const a = Math.atan2(ty-M.by,tx-M.bx); g.save(); g.translate(M.bx+(tx-M.bx)*.45,M.by+(ty-M.by)*.45); g.rotate(a); g.fillStyle = '#ffc83d'; g.strokeStyle = '#1b2350'; g.lineWidth = 3; g.beginPath(); g.moveTo(16,0); g.lineTo(-10,-14); g.lineTo(-10,14); g.closePath(); g.fill(); g.stroke(); g.restore();
    for (const [k,w] of [['#1b2350',8],['#ffc83d',4]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.arc(tx,ty,M.r*1.1,0,7); g.moveTo(tx-M.r*.4,ty); g.lineTo(tx+M.r*.4,ty); g.moveTo(tx,ty-M.r*.4); g.lineTo(tx,ty+M.r*.4); g.stroke(); }
  }
  if (veeg && fase === 'klaar') { g.strokeStyle = '#ffc83d'; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([2,14]); g.beginPath(); g.moveTo(M.bx,M.by); g.lineTo(veeg.x,veeg.y); g.stroke(); g.setLineDash([]); }
}
function balLaag(nu) {
  if (fase === 'klaar' || fase === 'aanloop') { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(M.bx,M.by+M.r*.9,M.r,M.r*.3,0,0,7); g.fill(); }
  balTeken(bal.x,bal.y,bal.r,bal.draai);
}

// ---- Spelverloop ----
const schutter = () => beurt%2;
const mensSchiet = () => wijze === 'samen' || schutter() === 0;
const mensKeept = () => wijze === 'samen' || schutter() === 1;
const naar = f => { fase = f; sinds = performance.now(); };
function begin() {
  ronde++; score = [0,0]; stip = [[],[]]; beurt = 0; juich = 0; toonScherm('spel'); pasMaat(); nieuweBeurt();
  laatste = performance.now(); cancelAnimationFrame(beeld); beeld = requestAnimationFrame(tik);
}
function beslist() { // toernooi: klaar zodra de ander het niet meer kan halen, en bij gelijkspel gaan we door
  const over = i => Math.max(0,SCHOTEN-stip[i].length), [a,b] = score;
  if (beurt < SCHOTEN*2) return a > b+over(1) || b > a+over(0);
  return beurt%2 === 0 && a !== b;
}
function nieuweBeurt() {
  if (wijze === 'toernooi' ? beslist() : beurt >= SCHOTEN*2) return einde();
  zij = VRIJ ? [-1,1,0,1,-1,0][(beurt >> 1)%6] : 0; pasMaat(); // elke ronde een andere plek
  uitslag = null; doelwit = null; veeg = null; vingers.clear(); $('roep').textContent = '';
  bal = {x:M.bx,y:M.by,r:M.r,draai:0}; bal.e = bal.t = 0; keeper = {x:0,y:M.h*.37,wx:0,wy:M.h*.37,duik:0}; naar('klaar'); toonStand(); fluit();
  const t = teams[schutter()].naam;
  mik = {x:null, t:performance.now()};
  const keept = teams[1-schutter()].naam;
  uitleg(wijze === 'toernooi' && mensSchiet() ? `${TIK} als de pijl goed staat.` : handschoenen() ? (MUIS ? 'Beweeg de handschoenen met de muis voor de bal.' : 'Sleep de handschoenen voor de bal.') : wijze === 'samen' ? (MUIS ? `${t} schiet met de muis. ${keept} duikt met de pijltjes.` : `${t} schiet${VRIJ ? ' over de muur' : ': veeg de bal'}. ${keept} keept: sleep de keeper.`)
    : schutter() ? (MUIS ? 'Jij bent keeper. Duik met de pijltjes ← → ↑ of de muis.' : 'Jij bent keeper. Sleep de keeper naar de bal.')
    : VRIJ ? 'Veeg over de muur, of met een bocht.' : MUIS ? 'Jij schiet. Sleep de bal met de muis naar het doel.' : 'Jij schiet. Veeg de bal naar het doel.');
  zeg(wijze === 'samen' ? `${t} mag schieten.` : schutter() ? 'Jij bent keeper.' : 'Jij mag schieten.');
}
function toonStand() {
  const af = Math.max(0,Math.floor(beurt/2)+1-SCHOTEN), s = i => Array.from({length:SCHOTEN},(_,m) => m+af).map(n => stip[i][n] === undefined ? '⚪' : stip[i][n] ? '🟢' : '🔴').join('');
  $('stand').innerHTML = `${teams[0].vlag} ${score[0]} – ${score[1]} ${teams[1].vlag}<small><span>${s(0)}</span><span>${s(1)}</span></small>`;
}
// Hoe krom was de veeg? Zo krom vliegt de bal ook.
function buiging(pad, eind) {
  const a = pad[0], dy = eind.y-a.y || 1; let m = 0;
  for (const p of pad) { const d = p.x-(a.x+(eind.x-a.x)*(p.y-a.y)/dy); if (Math.abs(d) > Math.abs(m)) m = d; }
  return Math.abs(m) < 12 ? 0 : Math.max(-M.b*.5, Math.min(M.b*.5, m*1.25));
}
const MUUR = () => wijze === 'makkelijk' ? 3 : 4; // spelers in het muurtje
function inDeMuur() { // raakt de bal het muurtje halverwege?
  const x = (M.bx+M.x+doelwit.x)/2+doelwit.bocht, y = (M.by+M.y-doelwit.y)/2-doelwit.boog, breed = MUUR()*44*M.ms/2;
  return Math.abs(x-M.mx) < breed+M.r*.3 && y > M.my-100*M.ms;
}
function schiet(x, y, bocht = 0) { // x vanaf het midden, y vanaf de grond
  if (fase !== 'klaar') return;
  const hb = M.b/2, ruim = wijze === 'makkelijk' ? -.09 : .07; // op makkelijk gaat hij nooit naast
  doelwit = {x:Math.max(-hb*(1+ruim), Math.min(hb*(1+ruim), x)), y:Math.max(M.r*.6, Math.min(M.h*(1+ruim), y)), bocht};
  doelwit.boog = VRIJ ? M.h*(doelwit.y > M.h*.48 ? .74 : .06) : M.h*.12; // hoog mikken gaat over het muurtje heen
  doelwit.muur = VRIJ && inDeMuur();
  naar('aanloop');
}
function kiesHoek() { // de computerkeeper
  const p = Math.random() < NIVEAU[wijze].goedeHoek;
  keeper.wx = p ? doelwit.x+M.b*(Math.random()-.5)*.12 : kies1([-1,0,1])*M.b*.34; keeper.wy = p ? doelwit.y : M.h*rnd(3,6)/10;
}
function klaarMetVlucht() {
  const inMuur = doelwit.muur, hb = M.b/2, binnen = Math.abs(doelwit.x) < hb-M.r*.2 && doelwit.y < M.h-M.r*.2;
  const reik = M.b*(mensKeept() ? NIVEAU[wijze].reik : .13), vast = Math.hypot(doelwit.x-keeper.x,(doelwit.y-keeper.y)*.8) < reik;
  uitslag = inMuur ? 'muur' : !binnen ? 'naast' : vast ? 'gered' : 'goal';
  stip[schutter()].push(uitslag === 'goal'); if (uitslag === 'goal') score[schutter()]++;
  const t = {goal:'GOAL!',gered:'Gered!',naast:'Net naast!',muur:'In de muur!'}[uitslag];
  $('roep').textContent = t; $('roep').classList.remove('pop'); void $('roep').offsetWidth; $('roep').classList.add('pop'); zeg(t);
  if (uitslag === 'goal' || uitslag === 'gered') { juich = performance.now()+1900; gejuich(); } else foutGeluid();
  bal.vx = uitslag === 'gered' ? (doelwit.x >= keeper.x ? 1 : -1)*M.b*.5 : 0; bal.vy = uitslag === 'gered' ? -M.h*.6 : 0;
  if (inMuur) { bal.vx = (bal.x >= M.mx ? 1 : -1)*M.b*.35; bal.vy = -M.h*.5; }
  naar('na'); toonStand(); const r = ronde;
  setTimeout(() => { if (r === ronde) { beurt++; nieuweBeurt(); } }, 2300);
}
function einde() {
  fase = 'uit'; $('roep').textContent = ''; const [a,b] = score, r = ronde;
  if (wijze === 'toernooi') { setTimeout(() => { if (r === ronde) naWedstrijd(a > b); }, 200); return; }
  setTimeout(() => { if (r === ronde) feest(a === b ? '🤝' : '🏆', a === b ? 'Gelijkspel!' : `${teams[a > b ? 0 : 1].naam} wint!`, `${teams[0].naam} ${a} – ${b} ${teams[1].naam}`, [['Nog een keer', begin], ['Ander land', () => kiesLand(wijze)], ['Stoppen', naarStart]]); }, 200);
}
function tik(nu) {
  beeld = requestAnimationFrame(tik); const dt = Math.min((nu-laatste)/1000,.05); laatste = nu; if (!keeper) return;
  if (fase === 'klaar' && !mensSchiet() && nu-sinds > 1900) VRIJ ? schiet((Math.random()*1.6-.8)*M.b/2, M.h*(Math.random() < .8 ? .52+Math.random()*.3 : .2)) : schiet((Math.random()*1.7-.85)*M.b/2, M.h*(.12+Math.random()*.7));
  if (fase === 'aanloop' && nu-sinds > 380) { naar('vlucht'); schop(); if (!mensKeept()) kiesHoek(); }
  if (toetsen.size && mensKeept() && fase !== 'na') { // duiken met de pijltjes
    const kant = toetsen.has('ArrowRight')-toetsen.has('ArrowLeft'), hb = M.b*.46;
    keeper.wx = Math.max(-hb,Math.min(hb,keeper.x+kant*M.b)); keeper.wy = M.h*(toetsen.has('ArrowUp') ? .78 : toetsen.has('ArrowDown') ? .22 : .42);
  }
  const wil = mensKeept() || fase !== 'klaar', v = M.b*(mensKeept() ? 1.5 : .95)*dt, dx = keeper.wx-keeper.x, dy = keeper.wy-keeper.y, l = Math.hypot(dx,dy);
  if (wil && l && fase !== 'na') { const s = Math.min(1,v/l); keeper.x += dx*s; keeper.y += dy*s; }
  if (fase === 'vlucht') {
    const duur = (mensSchiet() ? .75 : NIVEAU[wijze].vlucht)*(VRIJ ? 1.3 : 1), t = Math.min(1,(nu-sinds)/1000/duur), e = VRIJ ? 1-(1-t)**1.25 : 1-(1-t)**1.6, golf = Math.sin(e*Math.PI);
    bal.x = M.bx+(M.x+doelwit.x-M.bx)*e+doelwit.bocht*golf; bal.e = e; bal.t = t; bal.y = M.by+(M.y-doelwit.y-M.by)*e-golf*doelwit.boog; bal.r = M.r*(1-.42*e); bal.draai += dt*14;
    if (t >= 1 || (doelwit.muur && e >= .48)) klaarMetVlucht();
  } else if (fase === 'na') {
    if (uitslag === 'goal') { const op = M.y-bal.r; if (bal.y < op) { bal.vy += M.h*5*dt; bal.y = Math.min(op,bal.y+bal.vy*dt); } }
    else if (uitslag === 'muur') { bal.vy += M.h*4*dt; bal.x += bal.vx*dt; bal.y = Math.min(M.my+M.h*.3,bal.y+bal.vy*dt); bal.draai += dt*8; }
    else if (uitslag === 'gered') { bal.vy += M.h*4*dt; bal.x += bal.vx*dt; bal.y = Math.min(M.y+M.h*.25,bal.y+bal.vy*dt); bal.draai += dt*8; }
    else { bal.r *= 1-dt*.8; bal.y -= M.h*.3*dt; }
  }
  if (fase !== 'uit') teken(nu);
}

// ---- Vingers: schieten onderin, keepen bij het doel ----
const plek = e => { const r = doek.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; };
function stuurKeeper({x, y}) {
  if (handschoenen()) { const z = goalZicht(); x = M.x+(x-z.x)/z.b*M.b; y = M.y-Math.max(.12,(z.y-y)/z.h)*M.h; }
  const hb = M.b*.46; keeper.wx = Math.max(-hb,Math.min(hb,x-M.x));
  keeper.wy = y > M.y+M.h*.1 ? M.h*.37 : Math.max(M.h*(handschoenen() ? .12 : .22),Math.min(M.h*(handschoenen() ? .92 : .82),M.y-y));
}
doek.addEventListener('pointerdown', e => {
  if (fase === 'uit' || fase === 'na') return;
  if (tikMikken()) return mikTik();
  const w = plek(e), rol = !mensKeept() ? 'schiet' : !mensSchiet() ? 'keep' : w.y > M.y+M.h*.3 ? 'schiet' : 'keep';
  if ([...vingers.values()].some(v => v.rol === rol)) return; // elke rol volgt een eigen vinger
  try { doek.setPointerCapture(e.pointerId); } catch {}
  vingers.set(e.pointerId,{rol,...w,pad:[w]}); if (rol === 'keep') stuurKeeper(w);
});
doek.addEventListener('pointermove', e => {
  if (handschoenen() && e.pointerType === 'mouse' && fase !== 'na') return stuurKeeper(plek(e)); // de muis hoeft niet ingedrukt
  const v = vingers.get(e.pointerId); if (!v) return;
  if (v.rol === 'keep') { if (fase !== 'na') stuurKeeper(plek(e)); } else { veeg = plek(e); v.pad.push(veeg); }
});
for (const n of ['pointerup','pointercancel']) doek.addEventListener(n, e => {
  const v = vingers.get(e.pointerId); vingers.delete(e.pointerId); if (v?.rol !== 'schiet') return; veeg = null;
  const w = plek(e), dx = w.x-v.x, dy = v.y-w.y; if (n === 'pointercancel' || fase !== 'klaar') return;
  const bocht = VRIJ ? buiging(v.pad, w) : 0;
  if (w.y < M.y+M.h*.1) return schiet(w.x-M.x, M.y-w.y, bocht); // vinger tot in het doel: precies daarheen
  if (dy < 20) return; // geen veeg omhoog
  schiet(M.bx-M.x+dx/dy*(M.by-M.y+M.h*.4), M.h*(VRIJ ? .66 : .42), bocht);
});

document.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat && tikMikken() && !$('spel').hidden) { e.preventDefault(); mikTik(); } });
document.addEventListener('keydown', e => { if (!$('spel').hidden && /^Arrow/.test(e.key)) { e.preventDefault(); toetsen.add(e.key); } });
document.addEventListener('keyup', e => { if (toetsen.delete(e.key) && !toetsen.size && keeper && mensKeept()) { keeper.wx = keeper.x; if (fase === 'klaar') keeper.wy = M.h*.37; } });
window.addEventListener('blur', () => toetsen.clear());

// ---- Geluid ----
const fluit = () => { toon(2100,0,.12,'square',.05); toon(2100,.16,.25,'square',.05); };
const schop = () => toon(150,0,.16,'sine',.6,50);
function gejuich() {
  if (!geluid || !ctx || ctx.state !== 'running') return;
  try {
    const t = ctx.currentTime, n = ctx.sampleRate*2, b = ctx.createBuffer(1,n,ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random()*2-1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(700,t); f.frequency.linearRampToValueAtTime(1100,t+.5); f.Q.value = .7;
    v.gain.setValueAtTime(.001,t); v.gain.exponentialRampToValueAtTime(.35,t+.25); v.gain.exponentialRampToValueAtTime(.001,t+1.9); s.connect(f).connect(v).connect(ctx.destination); s.start(t);
  } catch {}
}

// ---- Schermen ----
const anders = (a, b) => [1,3,5].reduce((s,i) => s+Math.abs(parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16)),0) > 170; // shirts moeten goed te onderscheiden zijn
function toonScherm(s) { for (const n of ['start','kies','schema','spel']) $(n).hidden = n !== s; }
function naarStart() { ronde++; fase = 'uit'; cancelAnimationFrame(beeld); window.speechSynthesis?.cancel(); toonScherm('start'); toonBekers(); }
const toonBekers = () => { const n = lees(BEKERS,0); $('bekers').textContent = n ? '🏆'.repeat(Math.min(n,8)) + (n > 8 ? ` ${n}` : '') : ''; };
const BEKERS = VRIJ ? 'vrijetrap-bekers' : 'voetbal-bekers';
function plaatje(l, m) { const c = document.createElement('canvas'); c.width = c.height = m; const x = c.getContext('2d'); x.translate(m/2,m*.54); x.scale(m/56,m/56); shirt(x,l); return c; }

// ---- Toernooi: kwartfinale, halve finale, finale ----
function nieuwToernooi(land) {
  const mee = hussel(LANDEN.filter(l => l !== land)).slice(0,7); cup = {land, ronde:0, duels:[]};
  const alle = [land,...mee]; for (let i = 0; i < 8; i += 2) cup.duels.push([alle[i],alle[i+1]]); toonSchema();
}
function toonSchema() {
  toonScherm('schema'); const n = RONDES[cup.ronde].naam; $('schemaTitel').textContent = n;
  $('duels').replaceChildren(...cup.duels.map(([a,b],i) => { const d = document.createElement('div'); d.className = i ? 'duel' : 'duel mij'; const t = l => { const s = document.createElement('span'); s.append(plaatje(l,120), `${l.vlag} ${l.naam}`); return s; }; const m = document.createElement('b'); m.textContent = '–'; d.append(t(a),m,t(b)); return d; }));
  zeg(`${n}. ${cup.land.naam} tegen ${cup.duels[0][1].naam}.`);
}
function speelRonde() {
  const [a,b] = cup.duels[0], wit = anders('#ffffff',a.k1) ? '#ffffff' : '#2b3150';
  NIVEAU.toernooi = RONDES[cup.ronde]; teams = [a, anders(b.k1,a.k1) ? b : {...b, k1:wit, k2:b.k1 === wit ? b.k2 : b.k1, patroon:'effen'}]; begin(); // lijken de shirts op elkaar, dan speelt de ander in uitshirt
}
function naWedstrijd(gewonnen) {
  const [a,b] = score, stand = `${teams[0].naam} ${a} – ${b} ${teams[1].naam}`;
  if (!gewonnen) return feest('💪', 'Goed gespeeld!', `${stand}. Probeer het nog een keer!`, [['Opnieuw', speelRonde], ['Nieuw toernooi', () => kiesLand('toernooi')], ['Stoppen', naarStart]]);
  if (cup.ronde === 2) { bewaar(BEKERS, lees(BEKERS,0)+1); return feest('🏆', `${cup.land.naam} is kampioen!`, stand, [['Nieuw toernooi', () => kiesLand('toernooi')], ['Stoppen', naarStart]]); }
  const door = [cup.land, ...cup.duels.slice(1).map(d => kies1(d))]; cup.duels = []; for (let i = 0; i < door.length; i += 2) cup.duels.push([door[i],door[i+1]]);
  cup.ronde++; feest('⚽', 'Gewonnen!', `${stand}. Door naar de ${RONDES[cup.ronde].naam.toLowerCase()}!`, [['Verder', toonSchema]]);
}
function kiesLand(w) {
  ronde++; fase = 'uit'; wijze = w; teams = []; toonScherm('kies');
  const titel = t => { $('kiesTitel').textContent = t; zeg(t); }; titel(w === 'samen' ? 'Speler 1: kies je land' : 'Kies je land');
  $('landen').replaceChildren(...LANDEN.map(l => {
    const k = document.createElement('button');
    k.append(plaatje(l,152), `${l.vlag} ${l.naam}`);
    k.onclick = () => {
      teams.push(l); goedGeluid(); k.disabled = true;
      if (w === 'toernooi') return nieuwToernooi(l);
      if (w === 'samen' && teams.length === 1) return titel('Speler 2: kies je land');
      if (teams.length === 1) teams.push(kies1(LANDEN.filter(o => anders(o.k1,l.k1))));
      begin();
    };
    return k;
  }));
}
document.querySelectorAll('[data-wijze]').forEach(k => k.onclick = () => kiesLand(k.dataset.wijze));
$('terug').onclick = $('terugKies').onclick = $('terugSchema').onclick = naarStart; $('speelRonde').onclick = speelRonde; toonBekers();
