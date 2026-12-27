/* ---------- KOBIs Lektionen ----------
   Kurze Bildergeschichten an den wichtigen Stellen: Regeln, Nachmachen, Vererbung, Training, Belohnung.
   Jede Seite: Überschrift, zwei, drei Sätze und eine kleine animierte Zeichnung. Im Logbuch jederzeit wieder abrufbar. */
const LESSONS={
 regeln:{t:'Wie eine Regel-KI denkt',pages:[
  {h:'1. Sehen',p:'Jedes Schiff hat Sensorstrahlen. Fliegt ein Meteor genau auf das Schiff zu, leuchtet der Strahl in seiner Richtung auf. Je eher er einschlägt, desto heller. Fliegt er vorbei, bleibt der Strahl dunkel.',d:'rays'},
  {h:'2. Wenn … dann …',p:'Eine Regel sagt: WENN es in weniger als 0,8 Sekunden kracht, DANN weiche aus. Sonst: Fliege zum Erz. Mehr kann eine Regel-KI nicht. Sie tut genau, was du ihr sagst.',d:'rule'},
  {h:'3. Du stellst die Regeln ein',p:'Mit dem ersten Regler stellst du diese Zeit ein. Viel Zeit: Das Schiff weicht früh aus, lässt aber oft Erz liegen. Wenig Zeit: mutig, aber gefährlich. Probier es aus und schau im Einsatz zu.',d:'tune'}]},
 lernen:{t:'Lernen durch Nachmachen',pages:[
  {h:'1. Beispiele sammeln',p:'Während du fliegst, schreibe ich mit: Was sahen die Strahlen, und welche Taste hast du gedrückt? Viele Male pro Sekunde entsteht so ein Beispiel. Das sind die Trainingsdaten.',d:'examples'},
  {h:'2. Ein Netz aus Gewichten',p:'Ein neuronales Netz verrechnet die Strahlen mit Gewichten zu einer Steuerung. Beim Training vergleicht es seine Antwort mit deiner und dreht die Gewichte ein Stück in die richtige Richtung. Immer wieder.',d:'net'},
  {h:'3. Die Lernrate',p:'Wie groß ist jeder Schritt? Zu kleine Schritte: Es dauert ewig. Zu große Schritte: Das Netz springt über die beste Stelle hinweg und findet sie nie. Die Kunst liegt dazwischen.',d:'lr'},
  {h:'4. Der Klon',p:'Am Ende fliegt das Netz wie du. Mit deinen Stärken, aber auch mit deinen Fehlern. Viel besser als sein Vorbild wird es so kaum. Dafür braucht es etwas anderes.',d:'clone'}]},
 vererbung:{t:'Evolution: Wie der Schwarm selbst lernt',pages:[
  {h:'1. Bewerten',p:'Nach jedem Einsatz bekommt jedes Schiff Punkte: für Überleben, Erz und Abschüsse. Das nennt man Fitness.',d:'fitness'},
  {h:'2. Auswählen',p:'Die Besten dürfen Kinder bekommen. Die Schwächsten werden recycelt. Niemand sagt den Schiffen, was richtig ist. Es zählt nur, wer besser abschneidet.',d:'select'},
  {h:'3. Vererben und Mutieren',p:'Ein Kind bekommt den Bauplan der Eltern: Körper und Gehirn. Dazu kommen kleine Zufallsänderungen, die Mutationen. Meist schaden sie, manchmal helfen sie.',d:'inherit'},
  {h:'4. Wiederholen',p:'Bewerten, auswählen, vererben, mutieren. Immer wieder. Jede Runde ist eine Generation. Einzelne Runden sind oft Zufall, aber über viele Generationen wird der Schwarm besser.',d:'gens'}]},
 training:{t:'Training im Holodeck',pages:[
  {h:'Üben in der Simulation',p:'Im Holodeck fliegt der Schwarm in einer simulierten Welle. Das geht in Sekunden, und kein Schiff geht verloren. So schaffst du viele Generationen auf einmal.',d:'holo'}]},
 pruefen:{t:'Ehrlich prüfen',pages:[
  {h:'1. Die Falle: Auswendiglernen',p:'Wer immer dieselbe Welle übt, lernt sie auswendig: hier links, dort rechts. In einer neuen Welle klappt das nicht mehr. Das nennt man Overfitting.',d:'overfit'},
  {h:'2. Neue Wellen',p:'Darum prüft man mit Testwellen, die der Schwarm nie gesehen hat. Erst sie zeigen, ob er wirklich ausweichen kann oder nur auswendig gelernt hat.',d:'test'}]},
 belohnung:{t:'Belohnung: Man bekommt, was man belohnt',pages:[
  {h:'1. Die Belohnung entscheidet',p:'Mit den Reglern legst du fest, wofür es Punkte gibt. Die Evolution sucht nicht das, was du meinst, sondern das, was Punkte bringt.',d:'reward'},
  {h:'2. Schlupflöcher',p:'Im Laborversuch gab es nur Punkte fürs Überleben. Also blieb der Schwarm unter dem Schild und holte kaum Erz. Das passiert auch echten KI-Systemen und heißt Reward Hacking.',d:'hack'}]},
 zucht:{t:'Zuchtwahl: Natur oder Mensch?',pages:[
  {h:'1. Natürliche Auslese',p:'Bisher hat nur die Bewertung entschieden, wer Kinder bekommt. Niemand greift ein. So funktioniert die Evolution in der Natur.',d:'select'},
  {h:'2. Künstliche Auslese',p:'Jetzt darfst du eingreifen. ♥ macht ein Schiff zu Wunsch-Eltern: Es bekommt sicher Kinder. ✕ sortiert ein Schiff aus. So haben Menschen aus Wölfen Dackel und aus Wildgras Weizen gezüchtet.',d:'pick'},
  {h:'3. Wer wählt besser?',p:'Die Bewertung kennt den ganzen Einsatz, du siehst nur das Ergebnis. Nach dem nächsten Einsatz vergleiche ich: Waren die Kinder deiner Wunsch-Eltern besser als der Rest?',d:'fitness'}]}};

let LES=null;
function showLesson(id,force){const L=LESSONS[id];if(!L)return;if(!force&&S.seen['L_'+id])return;S.seen['L_'+id]=1;save();
 const old=$('#lesson');if(old)old.remove();const o=document.createElement('div');o.className='center';o.id='lesson';o.style.zIndex=8;LAY.appendChild(o);LES={id,i:0,t0:performance.now(),tok:Math.random()};lessonRender()}
function lessonRender(){const o=$('#lesson');if(!o||!LES)return;const L=LESSONS[LES.id],pg=L.pages[LES.i],last=LES.i===L.pages.length-1;
 o.innerHTML=`<div class="pane box lesson" role="dialog" aria-label="${esc(L.t)}"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">KOBI ERKLÄRT · ${esc(L.t.toUpperCase())}</div>
 <div class="big" style="font-size:22px;margin:4px 0 8px">${esc(pg.h)}</div><canvas id="lcv" style="width:100%;height:210px;display:block;border-radius:10px;background:#0b0617"></canvas>
 <p style="font-size:15px;line-height:1.5;margin:10px 0">${esc(pg.p)}</p>
 <div class="row" style="gap:8px;align-items:center"><button id="lprev" ${LES.i?'':'disabled'}>Zurück</button><span style="flex:1;text-align:center">${L.pages.map((_,i)=>`<span class="ldot ${i===LES.i?'on':''}"></span>`).join('')}</span><button class="go" id="lnext">${last?'Verstanden':'Weiter'}</button></div></div>`;
 $('#lprev').onclick=()=>{LES.i--;LES.t0=performance.now();lessonRender()};$('#lnext').onclick=()=>{if(last){o.remove();LES=null;return}LES.i++;LES.t0=performance.now();lessonRender()};$('#lnext').focus();
 const tok=LES.tok,c=$('#lcv'),k=c.getContext('2d'),dr=LDRAW[pg.d];
 const loop=()=>{if(!LES||LES.tok!==tok||!c.isConnected)return;const w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*DPR)){c.width=Math.round(w*DPR);c.height=Math.round(h*DPR)}
  k.setTransform(DPR,0,0,DPR,0,0);k.clearRect(0,0,w,h);k.fillStyle='#0b0617';k.fillRect(0,0,w,h);k.font='13px "IBM Plex Sans",sans-serif';k.textBaseline='middle';
  try{dr&&dr(k,w,h,(performance.now()-LES.t0)/1000)}catch(e){console.error(e)}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function lessonList(){return Object.entries(LESSONS).map(([k,L])=>S.seen['L_'+k]?`<div class="kn"><h4>${esc(L.t)}</h4><p class="ex">${L.pages.map(p=>esc(p.h.replace(/^\d+\.\s*/,''))).join(' · ')}</p><button class="sm" data-les="${k}">Nochmal ansehen</button></div>`:`<div class="kn lock"><h4>???</h4><p class="ex">Kommt später.</p></div>`).join('')}

/* ---------- Zeichnungen ---------- */
const lc={cyan:'#3fe0cf',gold:'#f2c14e',coral:'#ff6b7f',ink:'#f3ecf7',mute:'#8e7fa3',met:'#8a7a90'};
function lShip(k,x,y,s=1,col=lc.cyan){k.fillStyle=col;k.beginPath();k.moveTo(x,y-11*s);k.lineTo(x+8*s,y+7*s);k.lineTo(x,y+3*s);k.lineTo(x-8*s,y+7*s);k.closePath();k.fill()}
function lMet(k,x,y,r){if(r>3&&typeof drawRock==='function'){const o=cx;swapCtx(k);try{drawRock(x,y,r,performance.now()/1400+r*3,Math.round(r*7),'guertel')}finally{swapCtx(o)}return}k.fillStyle=lc.met;k.beginPath();k.arc(x,y,r,0,7);k.fill();k.fillStyle='rgba(0,0,0,.25)';k.beginPath();k.arc(x-r*.3,y-r*.2,r*.3,0,7);k.fill()}
function lTxt(k,t,x,y,col=lc.mute,al='left',f='13px'){k.fillStyle=col;k.textAlign=al;k.font=f+' "IBM Plex Sans",sans-serif';k.fillText(t,x,y);k.textAlign='left'}
function lRays(k,sx,sy,R,mx,my,n=7){let hit=-1,val=0;for(let i=0;i<n;i++){const a=-Math.PI/2-1+2*i/(n-1),ex=Math.cos(a),ey=Math.sin(a);
  const dx=mx-sx,dy=my-sy,d=Math.hypot(dx,dy),pa=Math.atan2(dy,dx);let v=0;if(d<R&&Math.abs(((pa-a+Math.PI*3)%(Math.PI*2))-Math.PI)<.2)v=1-d/R;if(v>val){val=v;hit=i}
  k.strokeStyle=v>0?`rgba(242,193,78,${.35+.65*v})`:'rgba(185,168,201,.22)';k.lineWidth=v>0?3:1;k.beginPath();k.moveTo(sx,sy);k.lineTo(sx+ex*R,sy+ey*R);k.stroke()}return{hit,val}}
/* Ein Meteor kommt von oben; ab T Sekunden vor dem Einschlag weicht das Schiff aus */
function lDodge(k,w,h,t,T,ty,tune){const p=(t%3)/2.4,sy=h-34,tc=1.9*(1-p),y=sy-(sy+10)*(1-p),on=tc<T,off=on?Math.min(56,(T-tc)*95):0,sx=w/2-off,bad=T<.4&&p>.9&&off<30;
 const yT=sy-(sy+10)*T/1.9;k.setLineDash([6,5]);k.strokeStyle=on?lc.coral:'rgba(185,168,201,.45)';k.lineWidth=2;k.beginPath();k.moveTo(w*.28,yT);k.lineTo(w*.72,yT);k.stroke();k.setLineDash([]);lTxt(k,`noch ${T.toFixed(1).replace('.',',')} s`,w*.72+8,yT,on?lc.coral:lc.mute);
 if(p<1.35)lMet(k,w/2,y,13);lShip(k,sx,sy,1.3,bad?lc.coral:lc.cyan);if(bad&&tune)lTxt(k,'Knapp!',sx-20,sy,lc.coral,'right','700 14px');
 lTxt(k,on&&p<1.2?`${Math.max(0,tc).toFixed(1).replace('.',',')} s < ${T.toFixed(1).replace('.',',')} s → ausweichen!`:'Noch Zeit: zum Erz fliegen',12,ty,on&&p<1.2?lc.coral:lc.cyan,'left','600 14px')}
const LDRAW={
 // Zeit bis zum Einschlag: Der Strahl zeigt nur Meteore, die wirklich treffen würden
 rays(k,w,h,t){const n=Math.floor(t/3),p=(t%3)/2.6,hit=n%3!==2,a=[-.62,.55,-.2,.1][n%4],sx=w/2,sy=h-24,L=h*1.05,q=Math.max(0,1-p),mx=sx+Math.sin(a)*L*q+(hit?0:70),my=sy-Math.cos(a)*L*q+(hit?0:-10*q),tc=q*1.6,v=hit&&p<.94?Math.max(0,1-tc/1.6):0,R=h-46;
  for(let i=0;i<7;i++){const g=-1+i/3,on=v>.02&&Math.abs(g-a)<.17;k.strokeStyle=on?`rgba(242,193,78,${.25+.75*v})`:'rgba(185,168,201,.22)';k.lineWidth=on?4:1;k.beginPath();k.moveTo(sx,sy);k.lineTo(sx+Math.sin(g)*R,sy-Math.cos(g)*R);k.stroke()}
  lMet(k,mx,my,12);lShip(k,sx,sy,1.3);lTxt(k,!hit?'Fliegt vorbei: kein Alarm':v>.02?`Einschlag in ${tc.toFixed(1).replace('.',',')} s`:'Kein Alarm',12,16,v>.02?lc.gold:lc.mute,'left','600 14px')},
 rule(k,w,h,t){lDodge(k,w,h,t,.8,16)},
 tune(k,w,h,t){const n=Math.floor(t/3)%2,T=n?.3:1.1,v=T/1.6;lDodge(k,w,h,t,T,h-10,true);const bx=w*.08,bw=w*.84;k.fillStyle='rgba(255,255,255,.1)';k.fillRect(bx,20,bw,6);k.fillStyle=lc.cyan;k.fillRect(bx,20,bw*v,6);k.beginPath();k.arc(bx+bw*v,23,8,0,7);k.fill();
  lTxt(k,'mutig, aber gefährlich',bx,42,n?lc.ink:lc.mute);lTxt(k,'weicht früh aus, wenig Erz',bx+bw,42,n?lc.mute:lc.ink,'right')},
 examples(k,w,h,t){const L=w*.38,sy=h-26,mx=L/2+Math.sin(t*1.3)*L*.3,my=30+((t*.4)%1)*(h-60);const r=lRays(k,L/2,sy,h-50,mx,my,5);lMet(k,mx,my,10);lShip(k,L/2,sy,1.1);
  const n=Math.floor(t*3);lTxt(k,'Strahlen sehen',L+20,16,lc.gold);lTxt(k,'du drückst',w-14,16,lc.cyan,'right');
  for(let i=0;i<6;i++){const j=n-i,y=40+i*26,rnd=Math.abs(Math.sin(j*12.9898)*43758.5)%1,side=rnd<.5?'links':'rechts',vv=Math.round(rnd*90+10);k.globalAlpha=1-i*.15;
   k.fillStyle='rgba(255,255,255,.05)';k.fillRect(L+14,y-11,w-L-24,22);lTxt(k,`Gefahr ${side}: ${vv} %`,L+20,y,lc.ink);lTxt(k,side==='links'?'→ rechts':'← links',w-14,y,lc.cyan,'right')}k.globalAlpha=1},
 net(k,w,h,t){const cols=[[.15,4],[.5,4],[.85,2]],P=cols.map(([x,n])=>Array.from({length:n},(_,i)=>({x:x*w,y:h*(i+1)/(n+1)})));
  for(let c=0;c<2;c++)for(const a of P[c])for(const b of P[c+1]){const wv=Math.sin(t*1.5+a.y*.05+b.y*.03+c);k.strokeStyle=wv>0?`rgba(63,224,207,${.2+.6*Math.abs(wv)})`:`rgba(255,107,127,${.2+.6*Math.abs(wv)})`;k.lineWidth=1+3*Math.abs(wv);k.beginPath();k.moveTo(a.x,a.y);k.lineTo(b.x,b.y);k.stroke()}
  P.forEach((col,c)=>col.forEach(p=>{k.fillStyle=c===0?lc.gold:c===2?lc.cyan:lc.ink;k.beginPath();k.arc(p.x,p.y,9,0,7);k.fill()}));
  lTxt(k,'Strahlen',w*.15,h-10,lc.gold,'center');lTxt(k,'Neuronen',w*.5,h-10,lc.ink,'center');lTxt(k,'Steuerung',w*.85,h-10,lc.cyan,'center');lTxt(k,'Gewichte werden beim Training verschoben',w/2,12,lc.mute,'center')},
 lr(k,w,h,t){const X=x=>w*.08+x*w*.84,Y=x=>h*.2+(h*.65)*Math.pow((x-.5)*2,2);k.strokeStyle='rgba(185,168,201,.5)';k.lineWidth=2;k.beginPath();for(let i=0;i<=60;i++){const x=i/60;k[i?'lineTo':'moveTo'](X(x),Y(x))}k.stroke();
  lTxt(k,'beste Stelle',X(.5),Y(.5)+16,lc.green||'#7be07b','center');const st=Math.floor(t*2)%14;
  let a=.05;for(let i=0;i<st;i++)a+= (.5-a)*.12;let b=.05;for(let i=0;i<st;i++)b=.5-(b-.5)*1.9;b=Math.max(0,Math.min(1,b));
  k.fillStyle=lc.cyan;k.beginPath();k.arc(X(a),Y(a)-7,7,0,7);k.fill();k.fillStyle=lc.coral;k.beginPath();k.arc(X(b),Y(b)-7,7,0,7);k.fill();
  lTxt(k,'● kleine Schritte: langsam',12,14,lc.cyan);lTxt(k,'● zu große Schritte: springt hin und her',w-12,14,lc.coral,'right')},
 clone(k,w,h,t){const path=x=>Math.sin(x*1.7)*w*.12+(Math.abs((x%6)-3.2)<.25?w*.06:0);const y1=h*.5;lTxt(k,'Du',w*.27,16,lc.gold,'center');lTxt(k,'Dein Klon',w*.73,16,lc.cyan,'center');
  for(const [cx0,col,dl]of[[w*.27,lc.gold,0],[w*.73,lc.cyan,.35]]){k.strokeStyle=col+'55';k.lineWidth=2;k.beginPath();for(let i=0;i<40;i++){const tt=t-dl-i*.05;k[i?'lineTo':'moveTo'](cx0+path(tt),y1+i*3)}k.stroke();lShip(k,cx0+path(t-dl),y1,1.2,col)}
  lTxt(k,'Er macht alles nach, auch den Schlenker.',w/2,h-14,lc.mute,'center')},
 fitness(k,w,h,t){const f=[.9,.35,.7,.15,.55,.8],gr=Math.min(1,t*.8),bw=w/f.length;f.forEach((v,i)=>{const x=i*bw+bw/2,bh=(h-70)*v*gr;k.fillStyle=lc.gold;k.fillRect(x-14,h-30-bh,28,bh);lShip(k,x,h-14,.8,`hsl(${i*55},70%,62%)`);lTxt(k,Math.round(v*gr*100)+'',x,h-40-bh,lc.ink,'center')});lTxt(k,'Fitness = Punkte für Überleben, Erz und Abschüsse',w/2,14,lc.mute,'center')},
 pick(k,w,h,t){const f=[.9,.75,.7,.5,.4,.2],bw=w/f.length,P=[1,4],X=[0],ph=Math.min(1,Math.max(0,t-.6)*.8),kd=Math.min(1,Math.max(0,t-2)*.6);
  f.forEach((v,i)=>{const x=i*bw+bw/2,bh=(h*.45)*v,y0=h*.62,pk=P.includes(i)&&ph>0,xx=X.includes(i)&&ph>0;k.globalAlpha=xx?1-.6*ph:1;k.fillStyle=pk?lc.gold:lc.cyan;k.fillRect(x-12,y0-bh,24,bh);lShip(k,x,y0+18,.8,pk?lc.gold:lc.cyan);k.globalAlpha=1;
   if(pk)lTxt(k,'♥',x,y0-bh-8,lc.gold,'center','600 18px');if(xx)lTxt(k,'✕',x,y0-bh-8,lc.coral,'center','600 18px')});
  if(kd>0){lTxt(k,'Kinder',8,h-8,lc.mute,'left','11px');for(let j=0;j<6;j++){const x=w*.2+j*w*.11,pk=j<3;k.globalAlpha=Math.min(1,kd*2-j*.2);lShip(k,x,h-14,.6,pk?lc.gold:lc.cyan)}k.globalAlpha=1}
  lTxt(k,'Sortiert nach Bewertung · ♥ Wunsch-Eltern · ✕ aussortiert',w/2,14,lc.mute,'center')},
 select(k,w,h,t){const f=[.9,.8,.7,.55,.35,.15],bw=w/f.length,ph=Math.min(1,t*.6);f.forEach((v,i)=>{const x=i*bw+bw/2,good=i<3,bh=(h-80)*v;k.globalAlpha=good?1:1-.75*ph;k.fillStyle=good?lc.cyan:lc.coral;k.fillRect(x-14,h-34-bh,28,bh);lShip(k,x,h-16,.8,good?lc.cyan:lc.coral);k.globalAlpha=1;
  lTxt(k,good?'Eltern':'recycelt',x,h-44-bh,good?lc.cyan:lc.coral,'center')});lTxt(k,'Sortiert nach Fitness',w/2,14,lc.mute,'center')},
 inherit(k,w,h,t){const g=[.7,.3,.55,.8,.4],m=2,ph=Math.min(1,Math.max(0,t-1)*.7),bx=[w*.12,w*.6],bw=w*.3;lTxt(k,'Elternteil',bx[0],16,lc.cyan);lTxt(k,'Kind',bx[1],16,lc.gold);
  const names=['Größe','Schub','Sicht','Gehirn','Waffe'];g.forEach((v,i)=>{const y=42+i*30;lTxt(k,names[i],bx[0],y-12,lc.mute,'left','11px');k.fillStyle='rgba(255,255,255,.08)';k.fillRect(bx[0],y-5,bw,10);k.fillRect(bx[1],y-5,bw,10);k.fillStyle=lc.cyan;k.fillRect(bx[0],y-5,bw*v,10);
   const cv=i===m?v+.3*ph:v;k.fillStyle=i===m&&ph>.1?lc.gold:lc.cyan;k.fillRect(bx[1],y-5,bw*Math.min(1,cv)*Math.min(1,t*.8),10);if(i===m&&ph>.3)lTxt(k,'Mutation!',bx[1]+bw+6,y,lc.gold,'left','600 12px')});
  k.strokeStyle=lc.mute;k.lineWidth=2;k.beginPath();k.moveTo(w*.45,h/2);k.lineTo(w*.55,h/2);k.lineTo(w*.53,h/2-5);k.moveTo(w*.55,h/2);k.lineTo(w*.53,h/2+5);k.stroke()},
 gens(k,w,h,t){const n=Math.min(40,Math.floor(t*10)),X=i=>w*.08+i/40*w*.84,Y=v=>h-30-(h-60)*v,v=i=>Math.min(.95,.15+.6*(1-Math.exp(-i/14))+.12*Math.sin(i*2.3)*Math.exp(-i/30));
  k.strokeStyle='rgba(255,255,255,.12)';k.beginPath();k.moveTo(X(0),Y(0));k.lineTo(X(40),Y(0));k.stroke();k.strokeStyle=lc.cyan;k.lineWidth=2.5;k.beginPath();for(let i=0;i<=n;i++)k[i?'lineTo':'moveTo'](X(i),Y(v(i)));k.stroke();
  lTxt(k,'Generation '+n,w-12,16,lc.gold,'right');lTxt(k,'Überleben im Schwarm',12,16,lc.cyan);lTxt(k,'Zacken = Zufall, Trend = Lernen',w/2,h-12,lc.mute,'center')},
 holo(k,w,h,t){k.strokeStyle='rgba(63,224,207,.15)';for(let x=0;x<w;x+=24){k.beginPath();k.moveTo(x,0);k.lineTo(x,h);k.stroke()}for(let y=0;y<h;y+=24){k.beginPath();k.moveTo(0,y);k.lineTo(w,y);k.stroke()}
  for(let i=0;i<8;i++){const x=w*(.1+.8*((i*.37+t*.9)%1)),y=h*.3+Math.sin(t*3+i)*h*.2;lMet(k,x,(y+t*80*(1+i%3))%h,6+i%3*3)}for(let i=0;i<6;i++)lShip(k,w*(.15+.14*i)+Math.sin(t*4+i)*8,h-24,.8);
  lTxt(k,'Generation '+Math.floor(t*12),w-12,16,lc.gold,'right','600 14px');lTxt(k,'Simulation: schnell und ohne Verluste',12,16,lc.cyan)},
 overfit(k,w,h,t){const half=w/2;lTxt(k,'geübte Welle',half/2,14,lc.cyan,'center');lTxt(k,'neue Welle',half+half/2,14,lc.coral,'center');k.strokeStyle='rgba(255,255,255,.1)';k.beginPath();k.moveTo(half,0);k.lineTo(half,h);k.stroke();
  const ph=(t*.35)%1,path=p=>Math.sin(p*9)*half*.25;for(const[ox,metx]of[[0,[.3,.7,.45]],[half,[.62,.38,.5]]]){metx.forEach((mx,i)=>lMet(k,ox+half*mx,((ph+i*.33)%1)*(h-20),11))}
  const sx=half/2+path(ph);lShip(k,sx,h-26,1.1);const sx2=half+half/2+path(ph);const crash=ph>.55&&ph<.75;lShip(k,sx2,h-26,1.1,crash?lc.coral:lc.cyan);if(crash)lTxt(k,'Bumm!',sx2,h-50,lc.coral,'center','700 14px');
  lTxt(k,'gleiche Bewegung',w/2,h-8,lc.mute,'center','11px')},
 test(k,w,h,t){const a=Math.min(1,t*.7),bars=[['Trainingswellen',.95,lc.cyan],['Testwellen (nie gesehen)',.42,lc.gold]];bars.forEach(([n,v,col],i)=>{const y=60+i*70;lTxt(k,n,24,y-18,lc.ink);k.fillStyle='rgba(255,255,255,.08)';k.fillRect(24,y-8,w-48,18);k.fillStyle=col;k.fillRect(24,y-8,(w-48)*v*a,18);lTxt(k,Math.round(v*a*100)+' %',w-28,y-18,col,'right','600 14px')});
  if(t>1.6)lTxt(k,'Großer Unterschied = auswendig gelernt',w/2,h-14,lc.coral,'center','600 13px')},
 reward(k,w,h,t){const vals=[['Überleben',.5+.4*Math.sin(t*.7),lc.cyan],['Erz',.5+.4*Math.sin(t*.7+2),lc.gold],['Abschüsse',.5+.4*Math.sin(t*.7+4),lc.coral]];vals.forEach(([n,v,col],i)=>{const y=40+i*42;lTxt(k,n,20,y,lc.ink);k.fillStyle='rgba(255,255,255,.08)';k.fillRect(w*.32,y-4,w*.3,8);k.fillStyle=col;k.beginPath();k.arc(w*.32+w*.3*v,y,8,0,7);k.fill()});
  const best=vals.reduce((a,b)=>b[1]>a[1]?b:a);lTxt(k,'Die Schiffe lernen:',w*.7,50,lc.mute);lTxt(k,best[0]==='Überleben'?'vorsichtig fliegen':best[0]==='Erz'?'Erz jagen':'Gegner jagen',w*.7,76,best[2],'left','600 15px')},
 hack(k,w,h,t){const ph=Math.min(1,t*.35),zy=h*.68;k.fillStyle='rgba(63,224,207,.12)';k.fillRect(0,zy,w,h-zy);k.setLineDash([7,5]);k.strokeStyle=lc.cyan;k.lineWidth=2;k.beginPath();k.moveTo(0,zy);k.lineTo(w,zy);k.stroke();k.setLineDash([]);lTxt(k,'Schild',10,zy+12,lc.cyan);
  for(let i=0;i<5;i++){const x=w*(.18+.16*i);lMet(k,x+18,(t*30*(1+i%3*.4)+i*50)%(zy-14),9);const y=h*.32+Math.sin(t*2+i)*8;k.fillStyle=lc.cyan;k.beginPath();k.moveTo(x,y-6);k.lineTo(x+5,y);k.lineTo(x,y+6);k.lineTo(x-5,y);k.fill()}
  for(let i=0;i<6;i++)lShip(k,w*(.14+.14*i),h*(.3+.06*(i%3))*(1-ph)+(h-22)*ph,.9,lc.gold);lTxt(k,'Punkte: nur Überleben',12,16,lc.gold,'left','600 14px');if(ph>.9)lTxt(k,'Alle heil. Erz: 0',w-12,16,lc.coral,'right','600 14px')}};
