'use strict';
/* ========= Weihnachts-Special „Frostberts Schneeballsturm“ =========
   Läuft nur mit ?weihnachten=1 in der Adresse. Nutzt die Simulation aus core.js,
   speichert nichts und lässt den normalen Spielstand unberührt. */
const XM=(()=>{
if(!/[?&]weihnachten=/.test(location.search))return null;

const NS=8,FT=30;                 // 8 Schlitten, 30 s pro Flug
const GOAL=17;                    // Ziel: im Schnitt so viele Geschenke heimbringen
const TEST=[11,12,13,14,15];      // feste Testflüge für die Messung
const SEC={id:'xmas',name:'Frostberts Schneefeld',met:1.15,side:0,drone:0,shoot:0,boss:0,mult:1,cost:0,T:FT,c1:'#13284d',c2:'#040814',neb:'#3a6ea0',desc:''};
SECTORS.push(SEC);const XI=SECTORS.length-1;
const XP={sig:.2,train:5,top:3};
const BODYG=[0,1,2,3,6,7];        // Bauplan-Gene, die nur die Werkstatt verändern kann

S=fresh();                        // eigener Spielstand nur im Speicher, wird nie gespeichert
SCN='xmas';
document.title='Frostberts Schneeballsturm';
$('#hud').style.display='none';$('#kobi').style.display='none';

const HAND={dodge:.25,str:.5,ore:1,home:0};
let POP=null,GEN=0,HIST=[],BEST=0,WON=false,BUSY=false,FLY=null,FLYKIND='',SPD=2,ACC=0,HANDBEST=null;

function sleigh(rl,r=Math.random){const g=newGenome(r,true);g.br='regel';g.rl={dodge:rl.dodge,str:rl.str,ore:rl.ore,home:rl.home,fire:0};g.m[8]=0;g.fam='Schlitten';return g}
const handSwarm=()=>Array.from({length:NS},(_,i)=>{const g=sleigh(HAND);g.n=i+1;return g});
function worldOf(seed,pop,render){return makeWorld(seed,XI,pop,{T:FT,heat:0,render:!!render,brain:'regel'})}
/* Ein Schritt der Spielsimulation plus zusätzliche Geschenke (eigene Rate, unabhängig von Änderungen am Hauptspiel) */
const XP0={ore:.45};
function xstep(w){stepWorld(w);if(w.done)return;w.xo=(w.xo||0)+XP0.ore*DT;while(w.xo>=1){w.xo--;spawnOre(w)}}
/* Messung: Geschenke, die heil zurückkommen (nur Schlitten, die am Ende noch fliegen) */
function measure(pop,seeds=TEST){let home=0;const fit=new Float32Array(pop.length);
 for(const sd of seeds){const w=worldOf(sd,pop);while(!w.done)xstep(w);
  w.ships.forEach((s,i)=>{if(s.alive)home+=s.ore;fit[i]+=(s.alive?s.ore+1:s.ore*.3)/seeds.length})}
 return{score:home/seeds.length,fit}}

/* Werkstatt: bewerten, die besten nachbauen, leicht verändern */
function mutate(g){const c=cloneG(g);c.br='regel';c.rl={...g.rl};const rl=c.rl;
 const q=XP.sig;rl.dodge=clamp(rl.dodge+gauss()*q,.1,1);rl.str=clamp(rl.str+gauss()*q,.1,1);rl.ore=clamp(rl.ore+gauss()*q,0,1);rl.home=clamp(rl.home+gauss()*q*.7,0,1);
 for(const i of BODYG)if(Math.random()<.6)c.m[i]=clamp(c.m[i]+gauss()*.1,0,1);c.m[8]=0;return c}
function startPop(){const base=sleigh(HAND);return Array.from({length:NS},(_,i)=>i===0?base:i<5?mutate(base):sleigh({dodge:.1+.9*Math.random(),str:.1+.9*Math.random(),ore:Math.random(),home:Math.random()*.5}))} // eure Regeln, Abwandlungen davon und ein paar ganz neue Ideen
function generation(){if(!POP)POP=startPop();
 const seeds=Array.from({length:XP.train},()=>0).map(()=>Math.floor(Math.random()*1e9)),{fit}=measure(POP,seeds);
 const idx=[...POP.keys()].sort((a,b)=>fit[b]-fit[a]),out=[POP[idx[0]],POP[idx[1]]];
 while(out.length<NS){const a=idx[Math.floor(Math.random()*XP.top)];out.push(mutate(POP[a]))}
 POP=out;GEN++;const sc=measure(POP).score;HIST.push(sc);if(sc>BEST)BEST=sc;return sc}

/* ---------- Bedienfeld ---------- */
const pw=()=>Math.min(360,Math.max(290,CW*.3));
const f1=v=>(Math.round(v*10)/10).toString().replace('.',',');
function panel(){const P=document.createElement('div');P.id='xpan';P.className='pane';
 P.style.cssText=`position:absolute;top:10px;right:10px;bottom:10px;width:${pw()}px;overflow:auto;display:flex;flex-direction:column;gap:10px;z-index:7`;
 const sl=(k,lab,sub)=>`<div class="sl" style="grid-template-columns:1fr 1fr 3em"><label for="x_${k}">${lab}<br><small class="mute">${sub}</small></label><input type="range" id="x_${k}" min="${k==='dodge'||k==='str'?.1:0}" max="1" step=".05" value="${HAND[k]}"><output>${pct(HAND[k])}</output></div>`;
 P.innerHTML=`<div><div class="mute hd" style="letter-spacing:.14em;font-size:11px">WEIHNACHTS-SPECIAL</div><div style="font:700 20px 'IBM Plex Sans'">Frostberts Schneeballsturm</div></div>
 <div><div class="row" style="justify-content:space-between;font-size:14px"><span>Ziel: im Schnitt <b class="gold">${GOAL}</b> Geschenke heim</span><span>Bestwert <b class="gold" id="xbest">–</b></span></div>
  <div class="bar" style="height:9px;margin-top:4px"><i id="xbar" style="width:0%;background:var(--gold)"></i></div></div>
 <div id="xzahl" hidden style="border:2px solid var(--gold);border-radius:10px;padding:8px 11px;text-align:center;background:rgba(242,193,78,.1)"><div style="font:700 14px 'IBM Plex Sans'">Ziel erreicht! Eure Zahl für die Zahlenwand:</div><div style="font:700 56px/1.1 'IBM Plex Sans';color:var(--gold)">7</div></div>
 <div id="xmsg" aria-live="polite" style="border:1px solid rgba(63,224,207,.5);border-radius:10px;padding:8px 11px;font-size:14px;background:rgba(63,224,207,.07)"></div>
 <div style="border-top:1px solid var(--line);padding-top:8px"><h3 style="margin:0 0 4px;font-size:13px;letter-spacing:.1em;color:var(--cyan)">1 · REGELN VON HAND</h3>
  ${sl('dodge','Ausweichen ab Gefahr','höher = früher')}${sl('str','Ausweichen so kräftig','höher = schneller weg')}${sl('ore','Geschenke holen im Umkreis','Anteil der Sichtweite')}${sl('home','Sonst zur Mitte zurück','0 = einfach weiterfliegen')}
  <button class="go" id="xtest" style="width:100%;margin-top:6px">▶ Testflug mit euren Regeln</button></div>
 <div style="border-top:1px solid var(--line);padding-top:8px"><h3 style="margin:0 0 4px;font-size:13px;letter-spacing:.1em;color:var(--cyan)">2 · SCHLITTEN SELBST LERNEN LASSEN</h3>
  <p style="margin:0 0 6px;font-size:13.5px">Jeder Schlitten bekommt leicht andere Regeln und Baupläne. Nach jedem Übungsflug zählt nur eins: Wie viele Geschenke hat er heil heimgebracht? Die Besten werden nachgebaut, mit kleinen Zufallsänderungen. Eine Runde heißt <b>Generation</b>.</p>
  <button class="go" id="xevo" style="width:100%">🎁 Üben lassen (bis zu 20 Generationen)</button>
  <div class="row" style="justify-content:space-between;margin-top:6px;font-size:13px"><span>Generation <b class="gold" id="xgen">0</b></span><button class="sm" id="xwatch" disabled>▶ Flug ansehen</button></div>
  <canvas id="xchart" style="width:100%;height:120px;margin-top:4px"></canvas>
  <div class="mute" style="font-size:12px">Balken: Geschenke im Schnitt je Generation · gelbe Linie: Ziel</div></div>
 <div class="row" style="font-size:12.5px;gap:6px"><span class="mute">Tempo im Flug:</span><button class="sm" data-xs="1">1×</button><button class="sm" data-xs="2">2×</button><button class="sm" data-xs="4">4×</button><button class="sm" id="xskip">⏭ Flug beenden</button></div>`;
 LAY.appendChild(P);
 for(const k of['dodge','str','ore','home']){const e=$('#x_'+k);e.oninput=()=>{HAND[k]=+e.value;e.nextElementSibling.textContent=pct(HAND[k])};e.onchange=()=>{if(!FLY&&!BUSY)say2('Regel geändert. Startet einen Testflug, dann seht ihr, was sie bewirkt.')}}
 $('#xtest').onclick=testFlight;$('#xevo').onclick=runEvo;$('#xwatch').onclick=()=>{if(POP&&!BUSY)fly(POP,'evo')};
 $('#xskip').onclick=()=>{if(FLY)while(!FLY.done)xstep(FLY)};
 P.querySelectorAll('[data-xs]').forEach(b=>b.onclick=()=>{SPD=+b.dataset.xs;markX()});markX();chart()}
function markX(){LAY.querySelectorAll('[data-xs]').forEach(b=>{b.style.borderColor=+b.dataset.xs===SPD?'var(--cyan)':'';b.setAttribute('aria-pressed',+b.dataset.xs===SPD)})}
function say2(t){const e=$('#xmsg');if(e)e.innerHTML='<b style="font:700 11px \'IBM Plex Sans\';letter-spacing:.12em;color:var(--cyan);display:block">NORDPOL-FUNK</b>'+esc(t)}
function lock(on){BUSY=on;['xtest','xevo','xwatch'].forEach(id=>{const b=$('#'+id);if(b)b.disabled=on||(id==='xwatch'&&!POP)})}
function showBest(){$('#xbest').textContent=BEST?f1(BEST):'–';$('#xbar').style.width=Math.min(100,BEST/GOAL*100)+'%'}
function chart(){const c=$('#xchart');if(!c)return;const k=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;c.width=w*DPR;c.height=h*DPR;k.scale(DPR,DPR);
 const mx=Math.max(GOAL*1.3,...HIST,1),n=Math.max(20,HIST.length),bw=w/n,y=v=>h-4-(h-8)*v/mx;
 k.fillStyle='rgba(255,255,255,.05)';k.fillRect(0,0,w,h);
 HIST.forEach((v,i)=>{k.fillStyle=v>=GOAL?'#7be07b':'#3fe0cf';k.fillRect(i*bw+1,y(v),Math.max(1,bw-2),h-4-y(v))});
 k.strokeStyle='#f2c14e';k.setLineDash([5,4]);k.lineWidth=1.5;k.beginPath();k.moveTo(0,y(GOAL));k.lineTo(w,y(GOAL));k.stroke();k.setLineDash([]);
 if(HANDBEST!=null){k.fillStyle='rgba(255,107,127,.9)';k.fillRect(0,y(HANDBEST)-1,w,2);k.font='11px "IBM Plex Sans"';k.fillText('von Hand '+f1(HANDBEST),4,y(HANDBEST)-4)}}

/* ---------- Aktionen ---------- */
function fly(pop,kind){FLY=worldOf(Math.floor(Math.random()*1e9),pop,true);FLYKIND=kind;ACC=0;lock(true)}
function testFlight(){if(BUSY)return;fly(handSwarm(),'hand');say2('Testflug läuft: Alle 8 Schlitten fliegen nach euren Regeln. Ihr steuert nicht selbst, ihr schaut zu.')}
function flightDone(){const w=FLY,alive=w.ships.filter(s=>s.alive),home=alive.reduce((a,s)=>a+s.ore,0);w.home=home;
 if(FLYKIND==='hand'){const sc=measure(handSwarm()).score;HANDBEST=Math.max(HANDBEST??0,sc);if(sc>BEST)BEST=sc;showBest();chart();
  say2(`Flug vorbei: ${home} Geschenke heil zurück, ${NS-alive.length} von ${NS} Schlitten von Schneebällen getroffen. Gemessen über 5 Testflüge bringen eure Regeln im Schnitt ${f1(sc)} Geschenke heim. Ziel: ${GOAL}. `+
   (sc>=GOAL?'':TRIES>=1?'Von Hand wird es schwer. Lasst die Schlitten selbst lernen (Schritt 2), sie starten mit euren Reglern.':'Verändert die Regler und testet noch einmal, oder lasst die Schlitten selbst lernen (Schritt 2).'));
  TRIES++;if(sc>=GOAL)win(true)}
 else say2(`Flug vorbei: ${home} Geschenke heil zurück, ${NS-alive.length} von ${NS} Schlitten getroffen. ${WON?'':'Im Schnitt schafft dieser Schwarm '+f1(HIST[HIST.length-1]||0)+'. Lasst sie weiter üben.'}`);
 lock(false)}
let TRIES=0;
function runEvo(){if(BUSY)return;lock(true);FLY=null;
 if(!POP)say2('Die Werkstatt startet mit euren Reglern. Die Schlitten üben jetzt im Schnelldurchlauf, ihr seht rechts, wie gut jede Generation ist.');
 else say2('Weiter geht’s: bis zu 20 weitere Generationen.');
 let n=0;const step=()=>{const sc=generation();n++;$('#xgen').textContent=GEN;showBest();chart();
  if(sc>=GOAL){lock(false);win();return}
  if(n<20)setTimeout(step,400);else{lock(false);say2(`20 Generationen geübt. Im Schnitt jetzt ${f1(sc)} Geschenke, Ziel ${GOAL}. Schaut euch einen Flug an oder lasst sie weiter üben.`)}};
 setTimeout(step,150)}
function win(hand){if(WON)return;WON=true;const zb=$('#xzahl');if(zb)zb.hidden=false;
 say2('Geschafft! Die Schlitten bringen genug Geschenke heil zurück. Frostberts Plan ist geplatzt.');
 const o=document.createElement('div');o.className='center';o.style.zIndex=9;
 o.innerHTML=`<div class="pane box" role="dialog" aria-label="Ziel erreicht" style="text-align:center;width:min(560px,100%)">
  <div class="mute hd" style="letter-spacing:.14em;font-size:12px">ZIEL ERREICHT · ${hand?'VON HAND':'GENERATION '+GEN}</div>
  <div class="big" style="margin:8px 0">Die Geschenke sind gerettet!</div>
  <p>Eure Schlitten bringen im Schnitt <b class="gold">${f1(BEST)}</b> Geschenke heil zurück.</p>
  <div style="font:700 22px 'IBM Plex Sans';margin:14px 0 4px">Eure Zahl für die Zahlenwand:</div>
  <div style="font:700 96px/1 'IBM Plex Sans';color:var(--gold);text-shadow:0 0 30px rgba(242,193,78,.6)">7</div>
  <p style="margin-top:14px">${!hand?'Niemand hat die Regeln programmiert. Die Schlitten wurden nur nach ihrem Ergebnis <b>bewertet</b>, die Besten nachgebaut und leicht verändert. Das ist <b>Evolution</b> (ein genetischer Algorithmus): Lernen aus Bewertung, ganz ohne vorgegebene richtige Antworten.':'Ihr habt die Regeln selbst gefunden: Das war <b>regelbasierte KI</b>, Menschen schreiben die Regeln. In Schritt 2 hätten die Schlitten ihre Regeln durch <b>Evolution</b> selbst gefunden, nur aus der Bewertung ihrer Flüge.'}</p>
  <div class="row" style="justify-content:center;margin-top:10px"><button id="xok">Schließen (die Zahl bleibt rechts stehen)</button>${!hand&&POP?'<button class="go" id="xflyw">▶ Flug des Gewinner-Schwarms ansehen</button>':''}</div></div>`;
 LAY.appendChild(o);$('#xok').onclick=()=>o.remove();const fb=$('#xflyw');if(fb)fb.onclick=()=>{o.remove();fly(POP,'evo')}}

/* ---------- Zeichnen ---------- */
const FLAKES=Array.from({length:160},()=>({x:Math.random(),y:Math.random(),v:.02+Math.random()*.05,r:.6+Math.random()*2,a:.25+Math.random()*.6,p:Math.random()*6}));
const PCOL=[['#e2384d','#f6d36b'],['#2f9e5b','#f3ecf7'],['#3a6fd8','#f2c14e'],['#f2c14e','#e2384d']];
function drawPresent(px,py,s,o,t){const c=PCOL[Math.floor(o.ph*10)%4],q=7*s;cx.save();cx.translate(px,py);cx.rotate(Math.sin(t*2+o.ph)*.25);
 cx.shadowColor='rgba(255,240,180,.7)';cx.shadowBlur=8*s;cx.fillStyle=c[0];cx.fillRect(-q,-q,2*q,2*q);cx.shadowBlur=0;cx.fillStyle=c[1];cx.fillRect(-q*.22,-q,q*.44,2*q);cx.fillRect(-q,-q*.22,2*q,q*.44);
 cx.beginPath();cx.ellipse(-q*.45,-q*1.15,q*.45,q*.28,-.5,0,7);cx.ellipse(q*.45,-q*1.15,q*.45,q*.28,.5,0,7);cx.fill();cx.restore()}
function drawSnowball(px,py,rr){const g=cx.createRadialGradient(px-rr*.35,py-rr*.35,rr*.1,px,py,rr);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#dbe9fb');g.addColorStop(1,'#9fb9dc');
 cx.fillStyle=g;cx.beginPath();cx.arc(px,py,rr,0,7);cx.fill()}
function drawSleigh(s,px,py,sc,t){const r=s.b.r*sc;cx.save();cx.translate(px,py);
 if(s.inv>0&&Math.floor(t*20)%2)cx.globalAlpha=.4;
 cx.strokeStyle='#f2c14e';cx.lineWidth=Math.max(1.5,r*.16);cx.lineCap='round';           // Kufen
 for(const sx of[-.55,.55]){cx.beginPath();cx.moveTo(sx*r,r*.9);cx.lineTo(sx*r,-r*.9);cx.quadraticCurveTo(sx*r,-r*1.35,sx*r*.4,-r*1.25);cx.stroke()}
 cx.fillStyle='#d62839';cx.beginPath();cx.roundRect(-r*.7,-r*.75,r*1.4,r*1.5,r*.35);cx.fill();      // Kasten
 cx.fillStyle='#8f1424';cx.fillRect(-r*.7,r*.2,r*1.4,r*.25);
 if(s.ore>0){cx.fillStyle='#7a4a24';cx.beginPath();cx.arc(0,-r*.05,r*.42,0,7);cx.fill();cx.fillStyle='#f2c14e';cx.font=`700 ${Math.max(9,r*.75)}px "IBM Plex Sans"`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s.ore,0,0);cx.textAlign='left';cx.textBaseline='alphabetic'}
 cx.restore()}
function drawFrostbert(x,y,sc,t){cx.save();cx.translate(x,y);const k=sc;
 cx.fillStyle='#eef5ff';for(const[cy,r]of[[22,22],[-6,16],[-30,12]]){cx.beginPath();cx.arc(0,cy*k,r*k,0,7);cx.fill()}
 cx.fillStyle='#1a1a24';cx.fillRect(-12*k,-52*k,24*k,14*k);cx.fillRect(-17*k,-40*k,34*k,4*k);
 cx.fillStyle='#1a1a24';for(const ex of[-4.5,4.5]){cx.beginPath();cx.arc(ex*k,-33*k,1.8*k,0,7);cx.fill()}
 cx.strokeStyle='#1a1a24';cx.lineWidth=1.6*k;cx.beginPath();cx.moveTo(-6*k,-24*k);cx.lineTo(-2*k,-27*k);cx.lineTo(2*k,-27*k);cx.lineTo(6*k,-24*k);cx.stroke(); // böser Mund
 cx.beginPath();cx.moveTo(-8*k,-38*k);cx.lineTo(-2*k,-35.5*k);cx.moveTo(8*k,-38*k);cx.lineTo(2*k,-35.5*k);cx.stroke();
 cx.fillStyle='#ff8a3d';cx.beginPath();cx.moveTo(0,-31*k);cx.lineTo(11*k,-29.5*k);cx.lineTo(0,-28*k);cx.fill();
 cx.strokeStyle='#6b4a2e';cx.lineWidth=2*k;const wv=Math.sin(t*6)*6;cx.beginPath();cx.moveTo(14*k,-8*k);cx.lineTo(30*k,(-22+wv)*k);cx.moveTo(-14*k,-8*k);cx.lineTo(-30*k,-16*k);cx.stroke();
 cx.font=`700 ${Math.round(12*k)}px "IBM Plex Sans"`;cx.fillStyle='#bfe0ff';cx.textAlign='center';cx.fillText('FROSTBERT',0,58*k);cx.textAlign='left';cx.restore()}
function drawField(w,t){const pr=pw()+20;fitView(10,10,pr);const v=VIEW,s=v.sc,X=x=>v.ox+x*s,Y=y=>v.oy+y*s;
 const g=cx.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#13284d');g.addColorStop(1,'#040814');cx.fillStyle=g;cx.fillRect(0,0,CW,CH);
 for(const f of FLAKES){const y=((f.y+t*f.v)%1+1)%1,x=((f.x+Math.sin(t*.6+f.p)*.012)%1+1)%1;cx.globalAlpha=f.a;cx.fillStyle='#fff';cx.beginPath();cx.arc(x*CW,y*CH,f.r,0,7);cx.fill()}cx.globalAlpha=1;
 cx.save();cx.beginPath();cx.rect(v.ox,v.oy,W*s,H*s);cx.clip();
 cx.fillStyle='rgba(10,20,45,.45)';cx.fillRect(v.ox,v.oy,W*s,H*s);
 // Schneedecke und Werkstatt unten
 cx.fillStyle='#e8f1ff';cx.beginPath();cx.moveTo(X(0),Y(H));for(let x=0;x<=W;x+=30)cx.lineTo(X(x),Y(H-8-4*Math.sin(x*.05)));cx.lineTo(X(W),Y(H));cx.fill();
 cx.fillStyle='#7a2a1c';cx.fillRect(X(W/2-70),Y(H-30),140*s,26*s);cx.fillStyle='#e8f1ff';cx.fillRect(X(W/2-78),Y(H-36),156*s,8*s);
 cx.fillStyle='#ffd27a';cx.fillRect(X(W/2-50),Y(H-22),18*s,12*s);cx.fillRect(X(W/2+32),Y(H-22),18*s,12*s);
 // Eisbart, Frostberts Schneemann-Gehilfe (wirft die Schneebälle)
 const fx=W/2+Math.sin(t*.45)*320;drawFrostbert(X(fx),Y(62),s,t);
 if(w){for(const o of w.ore)drawPresent(X(o.x),Y(o.y),s,o,t);
  for(const h of w.haz)if(h.k==='met')drawSnowball(X(h.x),Y(h.y),h.r*s*.85);
  for(const sh of w.ships)if(sh.alive)drawSleigh(sh,X(sh.x),Y(sh.y),s,t);
  for(const f of w.fx){const px=X(f.x),py=Y(f.y),k=f.t/.7;
   if(f.k==='boom'||f.k==='hit'){cx.fillStyle=`rgba(235,245,255,${.85*(1-k)})`;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cx.beginPath();cx.arc(px+Math.cos(a)*14*k*s,py+Math.sin(a)*14*k*s,(5-3*k)*s,0,7);cx.fill()}}
   else if(f.k==='pick'){cx.fillStyle=`rgba(242,193,78,${1-k})`;cx.font=`700 ${Math.round(13*s+4)}px "IBM Plex Sans"`;cx.fillText('+1',px,py-20*k*s)}}}
 cx.restore();cx.strokeStyle='rgba(200,225,255,.3)';cx.lineWidth=1.5;cx.strokeRect(v.ox,v.oy,W*s,H*s);
 if(w){const alive=w.ships.filter(q=>q.alive).length,load=w.ships.reduce((a,q)=>a+(q.alive?q.ore:0),0);
  cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(v.ox,v.oy,W*s,4);cx.fillStyle='#f2c14e';cx.fillRect(v.ox,v.oy,W*s*Math.min(1,w.t/w.T),4);
  cx.font='600 14px "IBM Plex Sans",sans-serif';cx.fillStyle='#f3ecf7';
  cx.fillText(`${FLYKIND==='hand'?'Testflug: eure Regeln':'Flug: Generation '+GEN}  |  Schlitten ${alive}/${NS}  |  Geschenke an Bord ${load}  |  ${Math.max(0,Math.ceil(w.T-w.t))} s`,v.ox+10,v.oy+24)}
 else if(BUSY){cx.font='600 18px "IBM Plex Sans",sans-serif';cx.fillStyle='#f3ecf7';cx.textAlign='center';cx.fillText('Die Schlitten üben im Schnelldurchlauf … Generation '+GEN,X(W/2),Y(H/2));cx.textAlign='left'}}

/* ---------- Start ---------- */
function intro(){const o=document.createElement('div');o.className='center';o.style.zIndex=9;
 o.innerHTML=`<div class="pane box" role="dialog" aria-label="Worum es geht" style="width:min(640px,100%)">
  <div class="mute hd" style="letter-spacing:.14em;font-size:12px">WEIHNACHTS-SPECIAL</div><div class="big" style="margin:4px 0 10px">Frostberts Schneeballsturm</div>
  <h3>Worum es geht</h3>
  <p style="margin:0 0 8px">Eiskobold Frostbert hat den Weihnachtsmann eingesperrt. Jetzt müssen 8 Rentierschlitten die Geschenke allein einsammeln, und oben wirft Frostberts Gehilfe, der Schneemann Eisbart, einen Schneeball nach dem anderen. Ihr steuert die Schlitten nicht selbst: Sie fliegen nach Regeln.</p>
  <p style="margin:0 0 10px"><b>Euer Ziel:</b> Die Schlitten bringen im Schnitt mindestens <b class="gold">${GOAL} Geschenke</b> heil zurück. Wer von einem Schneeball getroffen wird, verliert seine Ladung.</p>
  <h3>So geht’s</h3>
  <ol style="margin:0 0 12px;padding-left:20px"><li>Stellt rechts die Regeln ein und startet einen <b>Testflug</b>. Danach seht ihr, wie viele Geschenke heimkommen.</li>
  <li>Reicht es nicht? Lasst die Schlitten <b>selbst lernen</b>: Sie üben Generation für Generation, ihr schaut zu.</li>
  <li>Ist das Ziel erreicht, erscheint eure Zahl.</li></ol>
  <button class="go" id="xgo">Los geht’s</button></div>`;
 LAY.appendChild(o);$('#xgo').onclick=()=>{o.remove();say2('Schritt 1: Stellt die vier Regler ein und klickt auf „Testflug mit euren Regeln“.');$('#xtest').focus()}}

let last=performance.now(),T0=0;
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;T0+=dt;cx.setTransform(DPR,0,0,DPR,0,0);
 try{if(FLY&&!FLY.done){ACC+=dt*SPD;let n=0;while(ACC>=DT&&n<16&&!FLY.done){xstep(FLY);ACC-=DT;n++}}
  drawField(FLY,T0);
  if(FLY&&FLY.done&&!FLY.ended){FLY.ended=true;setTimeout(()=>{flightDone()},400)}}catch(e){console.error(e)}
 requestAnimationFrame(loop)}
window.onResized=()=>{const p=$('#xpan');if(p)p.style.width=pw()+'px';chart()};
panel();intro();requestAnimationFrame(loop);
return{XP,XP0,measure,handSwarm,startPop,generation,mutate,sleigh,HAND,get POP(){return POP},set POP(p){POP=p},GOAL,NS,SEC};
})();
