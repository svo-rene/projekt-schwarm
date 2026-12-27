'use strict';
/* ========= Minispiele: Kalibrierung, Erz-Sortierung, Pilotentraining ========= */
const MINI={};
function miniShell(title,tag,left,right){LAY.innerHTML=`<div class="room"><div class="rhead"><button id="mback">← Mutterschiff</button><h2>${title}</h2><span class="mute hsub">${tag}</span></div>
 <div class="rbody"><div class="mini"><div class="pane">${left}</div><div class="pane" id="mside">${right}</div></div></div></div>`;
 $('#mback').onclick=()=>go('hub')}
function canvasFit(c){const w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*DPR)||c.height!==Math.round(h*DPR)){c.width=Math.round(w*DPR);c.height=Math.round(h*DPR)}const k=c.getContext('2d');k.setTransform(DPR,0,0,DPR,0,0);return{k,w,h}}
function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];
  const d=A[i][i]||1e-9;for(let r=i+1;r<n;r++){const f=A[r][i]/d;for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}
 const x=new Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/(A[i][i]||1e-9)}return x}

/* ---------- 1. Kalibrierung: Kurvenanpassung ---------- */
(function(){const F={K:4,h:[],tr:[],te:[],shown:false,drag:-1,round:0};
 const truth=x=>.2+.45*x+.22*Math.sin(6*x+.5);
 function newData(){F.round++;const r=mulberry(Date.now()%100000);F.tr=[];F.te=[];for(let i=0;i<10;i++){const x=(i+.2+r()*.6)/10;F.tr.push({x,y:clamp(truth(x)+gauss(r)*.055,0,1)})}
  for(let i=0;i<36;i++){const x=r();F.te.push({x,y:clamp(truth(x)+gauss(r)*.055,0,1)})}F.shown=false;setK(F.K)}
 function setK(K){F.K=K;F.h=Array.from({length:K},()=>.5);F.shown=false;side()}
 function curve(h,x){const K=h.length;if(K===2)return h[0]+(h[1]-h[0])*x;const s=x*(K-1),i=Math.min(K-2,Math.floor(s)),t=s-i;
  const p0=h[Math.max(0,i-1)],p1=h[i],p2=h[i+1],p3=h[Math.min(K-1,i+2)];
  return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)}
 const rmse=(h,d)=>Math.sqrt(d.reduce((a,p)=>a+(curve(h,p.x)-p.y)**2,0)/d.length);
 function autoFit(){const K=F.K,B=F.tr.map(p=>Array.from({length:K},(_,j)=>{const u=new Array(K).fill(0);u[j]=1;return curve(u,p.x)}));
  const lam=1e-4,A=Array.from({length:K},(_,i)=>Array.from({length:K},(_,j)=>B.reduce((a,row)=>a+row[i]*row[j],0))),b=Array.from({length:K},(_,i)=>B.reduce((a,row,n)=>a+row[i]*F.tr[n].y,0));
  for(let i=0;i<K-1;i++){A[i][i]+=lam;A[i+1][i+1]+=lam;A[i][i+1]-=lam;A[i+1][i]-=lam}
  F.h=solve(A,b).map(v=>clamp(v,-.3,1.3));side()}
 function side(){const s=$('#mside');if(!s)return;const tr=rmse(F.h,F.tr),te=F.shown?rmse(F.h,F.te):null;
  let verdict='';if(F.shown){if(te<.08)verdict=`<p class="green"><b>Gut kalibriert!</b> Die Kurve passt auch zu neuen Messungen.</p>`;else if(tr<.05&&te>=.08)verdict=`<p class="coral"><b>Overfitting:</b> Die Kurve trifft die Trainingspunkte fast perfekt, auch deren Messrauschen. Bei neuen Messungen liegt sie daneben.</p>`;else verdict=`<p class="coral"><b>Underfitting</b> oder schlecht angepasst: Die Kurve folgt dem Verlauf nicht. Mehr Stützpunkte oder genauer ziehen.</p>`}
  s.innerHTML=`<h3>Sensor kalibrieren</h3><p style="margin-top:0">Jeder Punkt ist eine Messung: Was der Sensor anzeigt (x) und wie weit der Meteorit wirklich weg war (y). Leg eine Kurve durch die <b class="cyan">Trainingspunkte</b>. Danach prüfen wir mit <b class="gold">neuen Messungen</b>.</p>
  <div class="mute" style="font-size:13px">Stützpunkte (Modellkomplexität)</div><div class="row" style="margin:4px 0 8px">${[2,4,7,12,20].map(k=>`<button class="sm" data-k="${k}" style="${F.K===k?'border-color:var(--cyan);color:var(--cyan)':''}">${k}</button>`).join('')}</div>
  <div class="row"><button class="sm" id="fauto">Automatisch anpassen</button><button class="sm" id="fnew">Neue Messreihe</button></div>
  <p style="margin:10px 0 4px">Fehler Training: <b class="cyan">${tr.toFixed(3)}</b></p><div class="bar"><i style="width:${Math.min(100,tr/.25*100)}%"></i></div>
  ${F.shown?`<p style="margin:8px 0 4px">Fehler neue Messungen: <b class="gold">${te.toFixed(3)}</b></p><div class="bar"><i style="width:${Math.min(100,te/.25*100)}%;background:var(--gold)"></i></div>`:''}
  ${verdict}<button class="go" id="ftest" style="margin-top:10px">${F.shown?'Nochmal prüfen':'Mit neuen Messungen prüfen'}</button>
  <p class="mute" style="font-size:12.5px">Ziehe die runden Griffe nach oben und unten. Tipp: Probier 20 Stützpunkte mit „Automatisch“.</p>`;
  s.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>setK(+b.dataset.k));$('#fauto').onclick=autoFit;$('#fnew').onclick=newData;$('#ftest').onclick=test}
 function test(){F.shown=true;const te=rmse(F.h,F.te),tr=rmse(F.h,F.tr);unlock('fit');
  if(te<.08){const bonus=te<.068?.15:.1;if(bonus>S.calib){S.calib=bonus;toast('Sensoren kalibriert: +'+Math.round(bonus*100)+' % Sichtweite');say('Kalibriert! Unsere Sensoren sehen jetzt '+Math.round(bonus*100)+' % weiter. Die Kurve war so einfach wie möglich und so genau wie nötig.',1)}}
  else if(tr<.05)sayOnce('fitover','Siehst du das? Im Training fast null Fehler, bei neuen Messungen viel mehr. Die Kurve hat das Rauschen auswendig gelernt. Overfitting im Kleinen.');
  else sayOnce('fitunder','Die Kurve ist zu steif oder liegt daneben. Mit 2 Stützpunkten geht nur eine Gerade, das ist Underfitting.');
  save();checkMis();side()}
 const view=(w,h)=>({X:x=>40+x*(w-60),Y:y=>h-30-y*(h-50),IX:px=>(px-40)/(w-60),IY:py=>(h-30-py)/(h-50)});
 MINI.fit={open(){miniShell('Kalibrierung','Kurvenanpassung',`<canvas id="mcv" style="height:min(58vh,440px)"></canvas>`,'');if(!F.tr.length)newData();else side();
   const c=$('#mcv');c.onpointerdown=e=>{const r=c.getBoundingClientRect(),v=view(c.clientWidth,c.clientHeight),x=v.IX(e.clientX-r.left);let b=0,bd=9;F.h.forEach((_,i)=>{const d=Math.abs(i/(F.K-1)-x);if(d<bd){bd=d;b=i}});if(bd<.6/(F.K-1)+.03){F.drag=b;c.setPointerCapture(e.pointerId);move(e)}};
   const move=e=>{if(F.drag<0)return;const r=c.getBoundingClientRect(),v=view(c.clientWidth,c.clientHeight);F.h[F.drag]=clamp(v.IY(e.clientY-r.top),-.2,1.2);F.shown=false;sideThrottle()};
   c.onpointermove=move;c.onpointerup=()=>{F.drag=-1;side()};
   sayOnce('fit0','Unsere Sensoren messen nicht ganz genau. Wir brauchen eine Kurve, die aus dem Messwert die echte Entfernung macht. Aber Achtung: Die Messpunkte enthalten Rauschen.')},
  frame(dt,t){roomBg('lab',t);const c=$('#mcv');if(!c)return;const{k,w,h}=canvasFit(c),v=view(w,h);k.clearRect(0,0,w,h);
   k.strokeStyle='rgba(255,255,255,.1)';for(let i=0;i<=4;i++){k.beginPath();k.moveTo(40,v.Y(i/4));k.lineTo(w-20,v.Y(i/4));k.stroke()}
   k.fillStyle='#b9a8c9';k.font='12px "IBM Plex Sans"';k.fillText('Sensorwert →',w-110,h-8);k.save();k.translate(12,60);k.rotate(-Math.PI/2);k.fillText('echte Entfernung →',-80,0);k.restore();
   if(F.shown)for(const p of F.te){k.fillStyle='rgba(242,193,78,.85)';k.beginPath();k.arc(v.X(p.x),v.Y(p.y),4,0,7);k.fill()}
   for(const p of F.tr){k.fillStyle='#3fe0cf';k.beginPath();k.arc(v.X(p.x),v.Y(p.y),6,0,7);k.fill();k.strokeStyle='#04140f';k.stroke()}
   k.strokeStyle='#ff9a5c';k.lineWidth=3;k.beginPath();for(let i=0;i<=200;i++){const x=i/200;k[i?'lineTo':'moveTo'](v.X(x),v.Y(curve(F.h,x)))}k.stroke();
   F.h.forEach((y,i)=>{const x=i/(F.K-1);k.fillStyle=F.drag===i?'#fff':'#ffcf9a';k.beginPath();k.arc(v.X(x),v.Y(y),7,0,7);k.fill();k.strokeStyle='#e8743f';k.lineWidth=2;k.stroke()})}};
 let st=0;function sideThrottle(){const n=performance.now();if(n-st>120){st=n;side()}}})();

/* ---------- 2. Erz-Sortierung: k-Means und kNN ---------- */
var KMR={q:.9,f:1.15,min:7};
(function(){const M={};const TYPES=[{n:'Eisenerz',c:'#a9a4b8'},{n:'Gestein (Meteor)',c:'#c0714f'},{n:'Golderz',c:'#f2c14e'}];
 const CC=['#ff6b7f','#7be07b','#a57cff','#ff9a5c','#5ab0ff','#ff6bd6','#e8e86b'];
 const isOre=t=>t!==1;
 // Eisenerz und Meteorgestein liegen dicht beieinander, Golderz glänzt weit weg
 const DIST=[[0,.3,.4,.075,22],[1,.5,.2,.065,22],[2,.68,.72,.08,18]];
 const gen=(r,mul)=>{const out=[];for(const[t,x,y,sd,n]of DIST)for(let i=0;i<Math.round(n*mul);i++)out.push({x:clamp(x+gauss(r)*sd,.03,.97),y:clamp(y+gauss(r)*sd,.03,.97),t,a:-1});return out};
 function reset(){const r=mulberry(Math.floor(Math.random()*1e6));M.pts=gen(r,1);
  M.pts.push({x:.64,y:.66,t:0,a:-1}); // Ausreißer: Eisen mitten im Gold
  M.test=gen(r,1.4);M.hist={};
  M.k=2;M.c=[];M.phase='place';M.done=false;M.steps=0;M.reveal=false;
  M.nw=[[.36,.36,0],[.645,.67,2],[.53,.18,1],[.6,.8,2],[.22,.45,0],[.44,.24,1]].map(([x,y,t])=>({x,y,t}));M.kk=1;M.checked=false;side()}
 /* Jeder Cluster bekommt einen Kreis, der fast alle seine Proben umfasst. Mehrheit Erz → der Erzmagnet zieht alles im Kreis an. */
 function clusters(){return M.c.map((c,i)=>{const m=M.pts.filter(p=>p.a===i),cnt=[0,0,0];m.forEach(p=>cnt[p.t]++);
  const ds=m.map(p=>Math.hypot(p.x-c.tx,p.y-c.ty)).sort((a,b)=>a-b),rad=ds.length?Math.max(.03,ds[Math.min(ds.length-1,Math.floor(ds.length*KMR.q))]*KMR.f):0;
  const maj=cnt.indexOf(Math.max(...cnt));return{c,i,n:m.length,cnt,maj,ore:m.length>=KMR.min&&isOre(maj),small:m.length<KMR.min,rad}})}
 function filterTest(){const cl=clusters().filter(c=>c.ore);let oT=0,oC=0,rT=0,rC=0;
  for(const q of M.test){const ins=cl.some(c=>Math.hypot(q.x-c.c.tx,q.y-c.c.ty)<=c.rad);q.in=ins;if(isOre(q.t)){oT++;if(ins)oC++}else{rT++;if(ins)rC++}}
  return{ore:oC/oT,rock:rC/rT}}
 const passed=f=>f.ore>=.85&&f.rock<=.1;
 function assign(){for(const p of M.pts){let b=0,bd=1e9;M.c.forEach((c,i)=>{const d=(c.tx-p.x)**2+(c.ty-p.y)**2;if(d<bd){bd=d;b=i}});p.a=b}}
 function stepKM(){if(M.c.length<M.k)randomC();assign();let moved=0;M.c.forEach((c,i)=>{const m=M.pts.filter(p=>p.a===i);if(m.length){const nx=m.reduce((a,p)=>a+p.x,0)/m.length,ny=m.reduce((a,p)=>a+p.y,0)/m.length;moved+=Math.abs(nx-c.tx)+Math.abs(ny-c.ty);c.tx=nx;c.ty=ny}});M.steps++;M.phase='run';if(moved<.002)M.done=true;side()}
 function randomC(){while(M.c.length<M.k){const p=pick(M.pts);M.c.push({x:p.x,y:p.y,tx:p.x,ty:p.y})}}
 const inertia=()=>M.pts.reduce((a,p)=>p.a<0?a:a+(M.c[p.a].tx-p.x)**2+(M.c[p.a].ty-p.y)**2,0);
 function knn(q,k){const d=M.pts.map(p=>({p,d:(p.x-q.x)**2+(p.y-q.y)**2})).sort((a,b)=>a.d-b.d).slice(0,k);const cnt=[0,0,0];d.forEach(o=>cnt[o.p.t]++);return{nb:d.map(o=>o.p),cls:cnt.indexOf(Math.max(...cnt))}}
 function side(){const s=$('#mside');if(!s)return;let h='';
  if(M.phase!=='knn'){const f=M.reveal?filterTest():null,cl=M.reveal?clusters():[];
   h=`<h3>Schritt 1: Erz von Gestein trennen (k-Means)</h3><p style="margin-top:0">Der Erzmagnet saugt bisher alles ein, auch wertloses Meteorgestein. Hier sind ${M.pts.length} gescannte Brocken ohne Etikett. Finde Gruppen ähnlicher Brocken.</p>
   <div class="mute" style="font-size:13px">Wie viele Gruppen? (k)</div><div class="row" style="margin:4px 0 8px">${[2,3,4,5,6,7].map(k=>`<button class="sm" data-k="${k}" style="${M.k===k?'border-color:var(--cyan);color:var(--cyan)':''}">${k}</button>`).join('')}</div>
   <p style="font-size:13.5px">1. Klicke ${M.k} Startpunkte ins Feld (${M.c.length}/${M.k}) oder <button class="sm" id="krand">Zufällig</button></p>
   <p style="font-size:13.5px">2. <button class="sm" id="kstep">Ein Schritt</button> <button class="sm" id="kall">Bis fertig</button></p>
   <p class="mute" style="font-size:12.5px">Jeder Schritt: Jeder Brocken geht zum nächsten Mittelpunkt. Dann rückt jeder Mittelpunkt in die Mitte seiner Gruppe. Am Ende bekommt jede Gruppe einen Kreis um fast alle ihre Brocken.</p>
   <p>Schritte: <b>${M.steps}</b> · Streuung: <b>${M.steps?inertia().toFixed(2):'–'}</b>${M.done?' · <span class="green">stabil</span>':''}</p>
   <button class="go" id="kcheck" ${M.done&&!M.reveal?'':'disabled'}>Schmelzprobe und Magnet-Test</button>
   ${f?`<p style="margin:10px 0 4px;font-size:13.5px">Die Schmelzprobe zeigt, was in jeder Gruppe steckt. Gruppen mit mehr Erz als Gestein werden <b class="cyan">Erz-Kreise</b>. Für eine Schmelzprobe braucht eine Gruppe aber mindestens ${KMR.min} Brocken, kleinere bleiben ungeprüft. Dann fliegen ${M.test.length} neue Brocken vorbei: Der Magnet zieht nur an, was in einem Erz-Kreis landet.</p>
    <div class="stat"><div><b class="${f.ore>=.85?'green':'coral'}">${pct(f.ore)}</b><span>neues Erz eingesammelt (Ziel ≥ 85 %)</span></div><div><b class="${f.rock<=.1?'green':'coral'}">${pct(f.rock)}</b><span>Gestein eingesammelt (Ziel ≤ 10 %)</span></div></div>
    <p style="font-size:13.5px">${passed(f)?'<span class="green">Der Magnet arbeitet sauber!</span> Fast alles Erz landet in einem Kreis, fast kein Gestein.':f.rock>.1&&cl.some(c=>c.ore&&c.cnt[1]>=3)?'Zu viel Gestein im Laderaum. Mindestens eine Gruppe mischt Erz und Gestein, weil beides ähnlich aussieht. Mehr Gruppen (größeres k) könnten sie trennen.':f.ore<.85&&(M.k>=5||cl.some(c=>c.small&&c.n>0))?'Zu viele kleine Gruppen. Manche sind zu klein für eine Schmelzprobe, und die Kreise schmiegen sich eng um die alten Brocken. Neues Erz fällt durch die Lücken. Das ist wie Overfitting: zu genau an die Beispiele angepasst.':f.ore<.85?'Zu viel Erz verpasst. Vielleicht wurde eine Erzgruppe als Gestein gewertet, oder die Startpunkte lagen ungünstig. Probier neue Startpunkte oder ein anderes k.':'Die Startpunkte lagen ungünstig. k-Means findet nicht immer die beste Lösung. Probier es noch einmal.'}</p>`:''}
   ${Object.keys(M.hist).length?`<div class="mute" style="font-size:12.5px;margin-top:6px">Bisher probiert: ${Object.entries(M.hist).map(([k,v])=>`k = ${k}: Erz ${pct(v.ore)}, Gestein ${pct(v.rock)}`).join(' · ')}</div>`:''}
   ${f&&passed(f)?'<button class="cy" id="knext" style="margin-top:8px">Weiter zu Schritt 2</button>':''}<button class="sm" id="kreset" style="margin-top:8px">Neue Brocken scannen</button>`}
  else{const res=M.nw.map(q=>knn(q,M.kk)),ok=res.filter((r,i)=>r.cls===M.nw[i].t).length;
   h=`<h3>Schritt 2: Neue Proben einsortieren (kNN)</h3><p style="margin-top:0">Jetzt kennen wir die Sorten: Eisenerz, Gestein und Golderz. Sechs neue Proben (Fragezeichen) kommen rein. Jede bekommt die Sorte der meisten ihrer <b>k nächsten Nachbarn</b>.</p>
   <div class="row" style="margin:6px 0">${[1,3,7].map(k=>`<button class="sm" data-kk="${k}" style="${M.kk===k?'border-color:var(--cyan);color:var(--cyan)':''}">k = ${k}</button>`).join('')}</div>
   <p style="font-size:13px" class="mute">Tipp: Eine Eisenprobe liegt mitten im Golderz. Was passiert mit k = 1?</p>
   <button class="go" id="kchk">Prüfen</button>${M.checked?`<p>Richtig einsortiert: <b class="${ok>=6?"green":"coral"}">${ok} von 6</b> mit k = ${M.kk}.</p>${ok>=6?'<p class="green">Die Raffinerie läuft! Erz bringt jetzt 50 % mehr, Golderz zählt fünffach, und die Erz-Sensoren erkennen Gold.</p><button id="kdone">Zurück zum Mutterschiff</button>':'<p class="mute">Ein einziger falscher Nachbar kann täuschen. Probier ein anderes k.</p>'}`:''}`}
  s.innerHTML=h;
  s.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{M.k=+b.dataset.k;M.c=[];M.pts.forEach(p=>p.a=-1);M.steps=0;M.done=false;M.reveal=false;M.phase='place';side()});
  const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
  on('krand',()=>{M.c=[];randomC();side()});on('kstep',stepKM);on('kall',()=>{let n=0;const it=()=>{stepKM();if(!M.done&&++n<20)setTimeout(it,260)};it()});
  on('kreset',reset);on('kcheck',()=>{M.reveal=true;unlock('unsup');const f=filterTest();M.hist[M.k]=f;
   if(passed(f))say('Erz und Gestein getrennt, ohne ein einziges Etikett! Das ist unüberwachtes Lernen. Und k hast du selbst gewählt: zu klein mischt, zu groß wird zu eng.',1);
   else if(M.k===2)sayOnce('km2','Zwei Gruppen reichen nicht: Eisenerz und Gestein sehen sich so ähnlich, dass sie in einem Topf landen.');side()});
  on('knext',()=>{M.phase='knn';side()});s.querySelectorAll('[data-kk]').forEach(b=>b.onclick=()=>{M.kk=+b.dataset.kk;M.checked=false;side()});
  on('kchk',()=>{M.checked=true;unlock('knn');const ok=M.nw.filter(q=>knn(q,M.kk).cls===q.t).length;if(ok>=6&&!has("raff")){S.own.raff=1;S.ore+=40;toast('Raffinerie gebaut! +40 Erz');say('Die Raffinerie läuft. Mit k = 1 hätte uns der eine Ausreißer reingelegt. Mehr Nachbarn, ruhigeres Urteil.',1);save();hud();checkMis()}side()});
  on('kdone',()=>go('hub'))}
 const view=(w,h)=>({X:x=>20+x*(w-40),Y:y=>h-20-y*(h-40),IX:px=>(px-20)/(w-40),IY:py=>(h-20-py)/(h-40)});
 MINI.km={_t:{M,clusters,filterTest,stepKM,randomC,reset},open(){miniShell('Erz-Sortierung','k-Means und k-nächste Nachbarn',`<canvas id="mcv" style="height:min(58vh,440px)"></canvas>`,'');if(!M.pts)reset();else side();
   const c=$('#mcv');c.onclick=e=>{if(M.phase==='knn')return;const r=c.getBoundingClientRect(),v=view(c.clientWidth,c.clientHeight);if(M.c.length<M.k){const x=v.IX(e.clientX-r.left),y=v.IY(e.clientY-r.top);M.c.push({x,y,tx:x,ty:y});side()}};
   sayOnce('km0','Unser Erzmagnet saugt alles ein, auch Meteorgestein. Ich habe Brocken gescannt: Eisengehalt und Glanz. Welche Sorten es gibt, weiß niemand. Kannst du Gruppen finden?')},
  frame(dt,t){roomBg('lab',t);const c=$('#mcv');if(!c||!M.pts)return;const{k,w,h}=canvasFit(c),v=view(w,h);k.clearRect(0,0,w,h);
   k.fillStyle='#b9a8c9';k.font='12px "IBM Plex Sans"';k.fillText('Eisengehalt →',w-100,h-5);k.save();k.translate(12,90);k.rotate(-Math.PI/2);k.fillText('Glanz →',-40,0);k.restore();
   for(const c0 of M.c){c0.x+=(c0.tx-c0.x)*Math.min(1,dt*6);c0.y+=(c0.ty-c0.y)*Math.min(1,dt*6)}
   const known=M.phase==='knn';
   if(known){const kk=M.kk;M.nw.forEach(q=>{const r=knn(q,kk);k.strokeStyle='rgba(255,255,255,.35)';k.lineWidth=1;r.nb.forEach(p=>{k.beginPath();k.moveTo(v.X(q.x),v.Y(q.y));k.lineTo(v.X(p.x),v.Y(p.y));k.stroke()})})}
   for(const p of M.pts){k.fillStyle=known||M.reveal?TYPES[p.t].c:p.a>=0?CC[p.a]:'#e8e0f0';k.globalAlpha=known?.75:1;k.beginPath();k.arc(v.X(p.x),v.Y(p.y),5,0,7);k.fill();
    if(M.reveal&&!known&&p.a>=0){k.strokeStyle=CC[p.a];k.lineWidth=2;k.beginPath();k.arc(v.X(p.x),v.Y(p.y),8,0,7);k.stroke()}}k.globalAlpha=1;
   if(!known&&M.done){const cl=clusters();for(const c of cl){if(!c.n)continue;k.save();k.strokeStyle=M.reveal?(c.ore?'#3fe0cf':c.small?'rgba(185,168,201,.6)':'rgba(255,107,127,.8)'):'rgba(255,255,255,.45)';k.fillStyle=M.reveal&&c.ore?'rgba(63,224,207,.08)':'transparent';k.lineWidth=2;if(!M.reveal||!c.ore)k.setLineDash([5,5]);
     k.beginPath();k.ellipse(v.X(c.c.x),v.Y(c.c.y),c.rad*(w-40),c.rad*(h-40),0,0,7);k.fill();k.stroke();k.restore()}}
   if(!known&&M.reveal){for(const q of M.test){const ok=q.in===isOre(q.t);k.fillStyle=TYPES[q.t].c;k.globalAlpha=.85;k.beginPath();k.rect(v.X(q.x)-3,v.Y(q.y)-3,6,6);k.fill();k.globalAlpha=1;if(!ok){k.strokeStyle='#ff4060';k.lineWidth=1.5;k.beginPath();k.arc(v.X(q.x),v.Y(q.y),6,0,7);k.stroke()}}}
   if(!known)M.c.forEach((c0,i)=>{k.fillStyle=CC[i];k.strokeStyle='#fff';k.lineWidth=2;k.beginPath();k.moveTo(v.X(c0.x),v.Y(c0.y)-11);k.lineTo(v.X(c0.x)+10,v.Y(c0.y)+7);k.lineTo(v.X(c0.x)-10,v.Y(c0.y)+7);k.closePath();k.fill();k.stroke()});
   if(known)M.nw.forEach(q=>{const r=knn(q,M.kk);k.fillStyle=TYPES[r.cls].c;k.strokeStyle='#fff';k.lineWidth=2;k.beginPath();k.rect(v.X(q.x)-9,v.Y(q.y)-9,18,18);k.fill();k.stroke();
    k.fillStyle='#120a20';k.font='700 13px "IBM Plex Sans"';k.fillText(M.checked?(r.cls===q.t?'✓':'✗'):'?',v.X(q.x)-4,v.Y(q.y)+5)});
   if(known||M.reveal){TYPES.forEach((tp,i)=>{k.fillStyle=tp.c;k.fillRect(w-140,12+i*18,10,10);k.fillStyle='#f3ecf7';k.font='12px "IBM Plex Sans"';k.fillText(tp.n,w-124,21+i*18)});if(M.reveal&&!known){k.fillStyle='#b9a8c9';k.fillText('■ neue Brocken · rot umkreist = falsch entschieden',30,h-6)}}}};})();

/* ---------- 3. Pilotentraining: überwachtes Lernen ---------- */
(function(){const P={phase:'intro',keys:{},mouse:null,data:[],w:null,loss:[],vloss:[],net:null,ep:0,you:0,clone:0,lr:.02,maxEp:120,tr:[],va:[]};
 const LRS=[[.002,'winzig'],[.02,'normal'],[.1,'groß'],[.6,'riesig']],EPS=[30,120,400];
 const pil={ox:0,oy:0,fire:0};
 document.addEventListener('keydown',e=>{if(SCN==='mini:pilot'){P.keys[e.key.toLowerCase()]=1;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault()}});
 document.addEventListener('keyup',e=>{P.keys[e.key.toLowerCase()]=0});
 cv.addEventListener('pointermove',e=>{if(SCN!=='mini:pilot')return;const r=cv.getBoundingClientRect();P.mouse={x:(e.clientX-r.left-VIEW.ox)/VIEW.sc,y:(e.clientY-r.top-VIEW.oy)/VIEW.sc}});
 cv.addEventListener('pointerleave',()=>{P.mouse=null});
 function panel(html){LAY.innerHTML=`<div class="room"><div class="rhead"><button id="mback">← Labor</button><h2>Pilotentraining</h2><span class="mute hsub">Überwachtes Lernen</span></div></div><div class="pane" id="pp" style="position:absolute;right:12px;top:130px;width:min(360px,calc(100vw - 24px));z-index:6">${html}</div>`;
  $('#mback').onclick=()=>{P.w=null;P.phase='intro';go('room:lab')}}
 function baseG(){const g=cloneG(S.pop[0]||newGenome());g.fam='Klon';g.n=1;return g}
 function intro(){P.phase='intro';panel(`<h3>So geht’s</h3><p style="margin-top:0">Du fliegst 25 Sekunden lang ein Schiff durch eine Holodeck-Welle. Ich zeichne auf, was die Sensoren sehen und wie du steuerst.</p>
  <p>${TOUCH()?'Steuerung: Leg den <b>Finger</b> aufs Spielfeld. Das Schiff folgt ihm.':'Steuerung: <b>Pfeiltasten</b> oder <b>WASD</b>. Oder die <b>Maus</b>: Das Schiff fliegt zum Mauszeiger.'}</p><p class="mute" style="font-size:13px">Danach lernt ein neuronales Netz aus deinen Beispielen, dich nachzuahmen.</p>${REC.length>=150?`<p>Oder: Das Netz lernt aus den <b>${REC.length}</b> Beispielen, die ich bei deinen echten Einsätzen aufgezeichnet habe.</p>`:''}<div class="row">${REC.length>=150?'<button class="go" id="prec">Mit Einsatz-Daten lernen</button>':''}<button class="${REC.length>=150?'sm':'go'}" id="pgo">Neue Aufnahme fliegen</button></div>`);
  $('#pgo').onclick=fly;const pr=$('#prec');if(pr)pr.onclick=()=>{P.data=REC.slice();P.g=baseG();P.w=null;P.you=null;startTrain()}}
 function fly(){P.data=[];P.phase='fly';const g=baseG();P.g=g;P.w=makeWorld(Math.floor(Math.random()*1e6),0,[g],{brain:'pilot',render:true,T:25,mode:'holo',noBoss:true,heat:0});P.w.ships[0].hp=3;P.acc=0;
  panel(`<h3>Aufnahme läuft</h3><p style="margin:0">Weiche aus, sammle Kristalle. Jede Zehntelsekunde wird ein Beispiel gespeichert.</p><p>Beispiele: <b id="pn">0</b></p><button class="sm" id="pstop">Aufnahme beenden</button>`);$('#pstop').onclick=()=>{P.w.done=true}}
 function control(s){const k=P.keys;let ox=(k['arrowright']||k['d']?1:0)-(k['arrowleft']||k['a']?1:0),oy=(k['arrowdown']||k['s']?1:0)-(k['arrowup']||k['w']?1:0);
  if(!ox&&!oy&&P.mouse){ox=clamp((P.mouse.x-s.x)/45,-1,1);oy=clamp((P.mouse.y-s.y)/45,-1,1)}pil.ox=ox;pil.oy=oy;pil.fire=k[' ']?1:0}
 function startTrain(){P.phase='train';if(P.w){P.you=P.w.ships[0].alive?25:P.w.ships[0].tAlive;P.youOre=P.w.ships[0].ore}P.w=null;
  // 80 % der Beispiele zum Lernen, 20 % hält das Netz nie in der Hand: daran prüfen wir ehrlich
  const sh=P.data.slice().sort(()=>Math.random()-.5),nv=Math.max(1,Math.round(sh.length*.2));P.va=sh.slice(0,nv);P.tr=sh.slice(nv);resetNet()}
 function resetNet(){P.net=newGenome();for(let i=0;i<WLEN;i++)P.net.w[i]*=.3;Object.assign(P.net,{m:P.g.m,d:P.g.d});P.loss=[];P.vloss=[];P.ep=0;P.said=0;
  panel(`<h3>Netz lernt von dir</h3><p style="margin-top:0">${P.tr.length} Beispiele zum Lernen, ${P.va.length} zum Prüfen. Jede Runde (Epoche) vergleicht das Netz seine Antwort mit deiner und verschiebt die Gewichte ein Stück in die richtige Richtung.</p>
   <div class="mute" style="font-size:13px">Lernrate: wie groß ist jeder Schritt?</div><div class="row" style="margin:3px 0 6px">${LRS.map(([v,n])=>`<button class="sm" data-lr="${v}" style="${P.lr===v?'border-color:var(--cyan);color:var(--cyan)':''}">${n} (${String(v).replace('.',',')})</button>`).join('')}</div>
   <div class="mute" style="font-size:13px">Epochen: wie oft geht es durch alle Beispiele?</div><div class="row" style="margin:3px 0 8px">${EPS.map(v=>`<button class="sm" data-ep="${v}" style="${P.maxEp===v?'border-color:var(--cyan);color:var(--cyan)':''}">${v}</button>`).join('')}</div>
   <canvas id="pl" style="width:100%;height:130px;background:#0a0614;border-radius:8px"></canvas>
   <div class="row" style="font-size:12.5px;gap:12px"><span class="cyan">■ Fehler beim Lernen</span><span class="gold">■ Fehler bei Prüfbeispielen</span></div>
   <p style="margin:6px 0">Epoche <b id="pe">0</b> / ${P.maxEp} · Fehler beim Lernen <b id="pf" class="cyan">–</b> · beim Prüfen <b id="pv" class="gold">–</b> <span class="mute">(0 = perfekt)</span></p><p id="pmsg" class="mute" style="font-size:13px;margin:4px 0"></p><div id="pbtn"></div>`);
  $('#pp').querySelectorAll('[data-lr]').forEach(b=>b.onclick=()=>{P.lr=+b.dataset.lr;resetNet()});$('#pp').querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>{P.maxEp=+b.dataset.ep;resetNet()})}
 function lossOn(set){const nh=nHid(),out=new Float32Array(NOUT),hid=new Float32Array(MAXH);let L=0,n=0;for(const{x,t}of set){netFwd(P.net.w,x,nh,out,hid);for(let k=0;k<t.length;k++){L+=(out[k]-t[k])**2;n++}}return L/Math.max(1,n)}
 function trainEpochs(n){const nh=nHid(),act=new Set(activeIdx()),w=P.net.w,lr=P.lr,hid=new Float32Array(MAXH),out=new Float32Array(NOUT);let L=0;
  for(let e=0;e<n&&P.ep<P.maxEp;e++){L=0;const ord=P.tr.map((_,i)=>i).sort(()=>Math.random()-.5);
   for(const i of ord){const{x,t}=P.tr[i],NT=t.length;netFwd(w,x,nh,out,hid);const dO=[];for(let k=0;k<NT;k++){const err=out[k]-t[k];L+=err*err;dO[k]=err*(1-out[k]*out[k])}
    for(let j=0;j<nh;j++){let dh=0;for(let k=0;k<NT;k++){dh+=dO[k]*w[OFF_W2+k*MAXH+j];w[OFF_W2+k*MAXH+j]-=lr*dO[k]*hid[j]}dh*=1-hid[j]*hid[j];
     for(let q=0;q<NIN;q++){const xv=x[q];if(xv!==0&&act.has(j*NIN+q))w[j*NIN+q]=clamp(w[j*NIN+q]-lr*dh*xv,-8,8)}w[OFF_B1+j]-=lr*dh}
    for(let k=0;k<NT;k++)w[OFF_B2+k]-=lr*dO[k]}
   P.ep++;P.loss.push(L/(P.tr.length*P.tr[0].t.length));P.vloss.push(lossOn(P.va))}}
 function test(){P.phase='test';P.cw=makeWorld(Math.floor(Math.random()*1e6),0,[P.net],{brain:'netz',render:true,T:25,mode:'holo',noBoss:true,heat:0});P.acc=0;
  panel(`<h3>Dein Klon fliegt</h3><p style="margin-top:0">Gleiche Art Welle, neue Meteoriten. Der Klon hat nur deine Beispiele gesehen.</p><p id="pres" class="mute">…</p>`)}
 function finish(){const c=P.cw.ships[0];P.clone=c.alive?25:c.tAlive;
  panel(`<h3>Ergebnis</h3><div class="stat">${P.you!=null?`<div><b>${Math.round(P.you)} s</b><span>Du (überlebt)</span></div>`:''}<div><b>${Math.round(P.clone)} s</b><span>Dein Klon</span></div><div><b>${c.ore}</b><span>Kristalle (Klon)</span></div></div>
   <p>${P.you==null?(c.alive?'Der Klon hat die ganze Welle überlebt! Er hat aus deinen Beispielen gelernt: Gefahr im Strahl → ausweichen, Erz im Kompass → hinfliegen.':'Der Klon wurde getroffen. Vielleicht gab es in deinen Flugdaten zu wenige Beispiele für solche Situationen. Probier es noch einmal oder flieg selbst mehr.'):P.clone>=P.you*.8?'Der Klon fliegt fast wie du! Er hat dein Muster gelernt: Gefahr im Strahl → Richtung wählen.':'Der Klon kommt nicht ganz an dich heran. Oft fehlen Beispiele für seltene Situationen. Oder das Netz ist zu klein.'}</p>
   <p class="mute" style="font-size:13px">Das Netz konnte nur nachmachen, was du ihm gezeigt hast. Auch deine Fehler.</p>
   <div class="row"><button class="go" id="padopt">${has('brut')?'In den Schwarm übernehmen':'Den Schiffen geben'}</button><button id="pagain">Nochmal fliegen</button></div>`);
  $('#pagain').onclick=intro;$('#padopt').onclick=()=>{S.netW=Array.from(P.net.w);if(!has('brut')){let n=0;S.pop.forEach((g,i)=>{if(i===0&&S.pilotOn&&S.pop.length>1)return;g.br='netz';g.w=Float32Array.from(S.netW);n++});
   S.flag.pilot=1;unlock('super');logb('Lernnetz in '+n+' Schiffen');save();checkMis();say('Dein Lernnetz fliegt jetzt '+n+(n===1?' Schiff':' Schiffe')+'. Im Hangar kannst du für jedes Schiff wählen: Regeln oder Lernnetz. Je mehr du selbst fliegst, desto mehr Beispiele hat es beim nächsten Training.',1);LABTAB='gehirn';go('room:hangar');return}
   ensurePop();const n=Math.ceil(S.pop.length/2);S.brain='netz';for(let i=0;i<n;i++){const c2=cloneG(P.net);c2.fam='Klon';c2.n=1;if(i)mutateG(c2,.04);S.pop[S.pop.length-1-i]=c2}
   S.flag.pilot=1;unlock('super');logb('Pilotentraining: '+n+' Klone im Schwarm');save();checkMis();say('Die Hälfte des Schwarms fliegt jetzt mit deinem Gehirn-Klon. Die Evolution kann darauf aufbauen. Überwachtes Lernen als Startpunkt, Evolution zum Feinschliff.',1);LABTAB='exp';go('room:lab')}}
 MINI.pilot={open(){intro();sayOnce('p0','Hier lernst nicht du, sondern ich von dir. Flieg einfach so gut du kannst.')},
  frame(dt,t){fitView(54,10);
   if(P.phase==='fly'&&P.w){const w=P.w;P.acc+=dt;while(P.acc>=DT&&!w.done){const s=w.ships[0];control(s);sense(w,s);P.data.push({x:Float32Array.from(s.inp),t:[pil.ox,pil.oy]});stepWorld(w,pil);P.acc-=DT}
    const n=$('#pn');if(n)n.textContent=P.data.length;drawWorld(w,t,w.ships[0],true);if(w.done)startTrain();return}
   if(P.phase==='train'){roomBg('lab',t);if(P.ep<P.maxEp){trainEpochs(Math.max(1,Math.round(P.maxEp/40)))}const c=$('#pl');if(c){const{k,w,h}=canvasFit(c);k.clearRect(0,0,w,h);const mx=Math.max(...P.loss,...P.vloss,.01);
     const line=(arr,col)=>{k.strokeStyle=col;k.lineWidth=2;k.beginPath();arr.forEach((v,i)=>k[i?'lineTo':'moveTo'](6+(w-12)*i/Math.max(1,P.maxEp-1),h-6-(h-12)*v/mx));k.stroke()};line(P.loss,'#3fe0cf');line(P.vloss,'#f2c14e');
     $('#pe').textContent=P.ep;$('#pf').textContent=(P.loss[P.loss.length-1]||0).toFixed(3).replace('.',',');$('#pv').textContent=(P.vloss[P.vloss.length-1]||0).toFixed(3).replace('.',',')}
    if(P.ep>=P.maxEp&&!$('#ptest')){const L=P.loss,V=P.vloss,n=L.length,minV=Math.min(...V),vEnd=V[n-1],lEnd=L[n-1],jump=L.slice(1).some((v,i)=>v>L[i]*1.15);let msg;
     if(P.lr>=.6||(jump&&P.lr>=.1))msg='Die Kurve springt hin und her: Die Schritte sind so groß, dass das Netz über das Ziel hinausschießt. Kleinere Lernrate probieren.';
     else if(P.lr<=.002)msg='Der Fehler sinkt kaum: Die Schritte sind winzig. Mit so kleiner Lernrate bräuchte es sehr viele Epochen.';
     else if(vEnd>minV*1.12&&lEnd<vEnd)msg='Beim Lernen wird der Fehler immer kleiner, bei den Prüfbeispielen steigt er wieder. Das Netz lernt deine Beispiele auswendig: Overfitting. Weniger Epochen wären besser gewesen.';
     else msg='Beide Kurven sinken zusammen. So soll es sein: Das Netz hat ein Muster gelernt, nicht nur die Beispiele.';
     $('#pmsg').textContent=msg;$('#pbtn').innerHTML='<button class="go" id="ptest">Klon testen</button>';$('#ptest').onclick=test}return}
   if(P.phase==='test'&&P.cw){const w=P.cw;P.acc+=dt;while(P.acc>=DT&&!w.done){stepWorld(w);P.acc-=DT}drawWorld(w,t,w.ships[0],true);const r=$('#pres');if(r)r.textContent=`${Math.round(w.t)} s · ${w.ships[0].alive?'fliegt noch':'getroffen'}`;
    if(w.done&&!w.fin){w.fin=1;setTimeout(finish,400)}return}
   roomBg('lab',t)}};})();

/* ---------- 4. Scanner-Training: Daten etikettieren, Klassifikator trainieren, Datendrift ---------- */
(function(){const L={phase:'intro',data:[],ddata:[],cur:null,tLeft:0,round:0,drift:false,wt:null,wtT:null,wA:null,wN:null,loss:[],ep:0,res:null,d0:null,dres:null,show:'N'};
 const pp=a=>Math.round(a*100),CN=['Meteor','Erz','Gegner'],CC=['#c08a5c','#3fe0cf','#ff6b7f'],DUR=40;
 const CEN=[[.28,.68],[.66,.5],[.42,.26]];  // Trümmergürtel: [Leuchten, Kantigkeit]
 const CEND=[[.68,.66],[.3,.48],[.5,.22]];  // Seitensturm: Eis lässt Meteore glänzen, Ruß macht Erz dunkel
 function mkObj(r,drift){const C=drift?CEND:CEN,c=Math.floor(r()*3),hard=r()<.14;let[g0,e0]=C[c];
  if(hard){const o=(c+1+Math.floor(r()*2))%3;g0=g0*.45+C[o][0]*.55;e0=e0*.45+C[o][1]*.55}
  const g=clamp(g0+gauss(r)*.1,0,1),e=clamp(e0+gauss(r)*.1,0,1);
  const hue=drift?(c===0?195+r()*15:c===1?[175,48,285][Math.floor(r()*3)]:[355,10][Math.floor(r()*2)]):c===0?(hard?200:[25,30,15][Math.floor(r()*3)]):c===1?(hard?30:[175,48,285][Math.floor(r()*3)]):(hard?50:[355,10,0][Math.floor(r()*3)]);
  return{c,g,e,hard,hue,dr:!!drift,sd:Math.floor(r()*1e6),rot:r()*6}}
 const feat=(g,e)=>[g,e,g*g,e*e,g*e,1];
 function softmax(z){const m=Math.max(...z),ex=z.map(v=>Math.exp(v-m)),s=ex.reduce((a,b)=>a+b,0);return ex.map(v=>v/s)}
 const predP=(W,g,e)=>{const f=feat(g,e);return softmax(W.map(row=>row.reduce((a,w,i)=>a+w*f[i],0)))};
 const pred=(W,g,e)=>{const p=predP(W,g,e);return p.indexOf(Math.max(...p))};
 function epoch(W,data,key){const G=W.map(r=>r.map(()=>0));let loss=0;
  for(const d of data){const f=feat(d.g,d.e),p=predP(W,d.g,d.e),y=d[key];loss-=Math.log(Math.max(1e-6,p[y]));for(let k=0;k<3;k++){const gk=p[k]-(k===y?1:0);for(let i=0;i<6;i++)G[k][i]+=gk*f[i]}}
  const n=Math.max(1,data.length);for(let k=0;k<3;k++)for(let i=0;i<6;i++)W[k][i]-=1.6*G[k][i]/n;return loss/n}
 const newW=()=>[0,1,2].map(()=>Array(6).fill(0));
 const testSet=(drift,seed)=>{const r=mulberry(seed);return Array.from({length:120},()=>mkObj(r,drift))};
 const TEST=testSet(false,4242),TESTD=testSet(true,5353);
 function score(W,set){const cm=[0,1,2].map(()=>[0,0,0]);let ok=0;for(const o of set){const p=pred(W,o.g,o.e);cm[o.c][p]++;if(p===o.c)ok++}return{acc:ok/set.length,cm}}
 // Objekt zeichnen: Form folgt den Merkmalen, Details (Lichter, Facetten, Krater) sieht nur der Mensch
 function drawObj(k,o,x,y,R,t){const r=mulberry(o.sd),n=6+Math.round(o.e*8),amp=o.e*.42;k.save();k.translate(x,y);
  k.shadowBlur=6+34*o.g;k.shadowColor=`hsl(${o.hue},95%,${50+20*o.g}%)`;
  const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+o.rot,rr=R*(1-amp*.5+amp*r());pts.push([Math.cos(a)*rr,Math.sin(a)*rr])}
  if(o.c===2&&o.e<.35){pts.length=0;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+o.rot*.1,rr=R*(i%2?.78:1);pts.push([Math.cos(a)*rr,Math.sin(a)*rr*.8])}}
  const gr=k.createRadialGradient(-R*.3,-R*.3,R*.1,0,0,R);gr.addColorStop(0,`hsl(${o.hue},${o.c===0&&!o.dr?25:70}%,${30+45*o.g}%)`);gr.addColorStop(1,`hsl(${o.hue},${o.c===0&&!o.dr?20:60}%,${12+25*o.g}%)`);
  k.fillStyle=gr;k.beginPath();pts.forEach((p,i)=>k[i?'lineTo':'moveTo'](p[0],p[1]));k.closePath();k.fill();k.shadowBlur=0;
  k.strokeStyle=`hsla(${o.hue},80%,${60+30*o.g}%,.7)`;k.lineWidth=2;k.stroke();
  if(o.c===0){k.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<3;i++){k.beginPath();k.arc((r()-.5)*R,(r()-.5)*R,R*(.08+r()*.12),0,7);k.fill()}}
  else if(o.c===1){k.strokeStyle=`hsla(${o.hue},100%,${o.dr?70:90}%,.55)`;k.lineWidth=1.5;for(let i=0;i<n;i+=2){k.beginPath();k.moveTo(0,0);k.lineTo(pts[i][0]*.9,pts[i][1]*.9);k.stroke()}}
  else{const bl=(Math.sin(t*8)+1)/2;k.fillStyle=`rgba(255,${60+60*bl},60,${.5+.5*bl})`;for(const s of[-1,1]){k.beginPath();k.arc(s*R*.45,R*.1,R*.09,0,7);k.fill()}
   k.fillStyle='#1a0c14';k.beginPath();k.arc(0,-R*.1,R*.2,0,7);k.fill();k.fillStyle='#ff4060';k.beginPath();k.arc(0,-R*.1,R*.09,0,7);k.fill()}
  if(o.dr){k.fillStyle='rgba(235,248,255,.75)';for(let i=0;i<6;i++){k.beginPath();k.arc((r()-.5)*R*1.3,(r()-.5)*R*1.3,R*.04+r()*R*.03,0,7);k.fill()}} // Eiskristalle
  k.restore()}
 const cmHTML=cm=>`<table style="border-collapse:collapse;font-size:12.5px;margin:4px 0 6px"><tr><td class="mute" style="padding:2px 6px">wirklich ↓ / erkannt →</td>${CN.map((n,i)=>`<td style="padding:2px 6px;color:${CC[i]}">${n}</td>`).join('')}</tr>
   ${cm.map((row,i)=>`<tr><td style="padding:2px 6px;color:${CC[i]}">${CN[i]}</td>${row.map((v,j)=>`<td style="padding:2px 6px;text-align:center;${i===j?'background:rgba(63,224,207,.15)':v?'background:rgba(255,107,127,.18)':''}">${v}</td>`).join('')}</tr>`).join('')}</table>`;
 const bar=(v,col)=>`<div class="bar" style="margin:2px 0 6px"><i style="width:${Math.round(v*100)}%;background:${col}"></i></div>`;
 function panel(){const s=$('#mside');if(!s)return;let h='';const P=L.phase;
  if(P==='intro')h=`<h3>Scanner-Training</h3><p style="margin-top:0">Der neue Bordscanner soll erkennen, was da draußen fliegt: <b style="color:${CC[0]}">Meteor</b>, <b style="color:${CC[1]}">Erz</b> oder <b style="color:${CC[2]}">Gegner</b>. Dafür braucht er Beispiele mit der richtigen Antwort, also <b>Etiketten</b>.</p>
   <p>Du hast <b>${DUR} Sekunden</b>. Etikettiere so viele Objekte wie möglich. Klicke die Knöpfe oder drücke <b>1</b>, <b>2</b>, <b>3</b>.</p>
   <p class="mute" style="font-size:13px">Aber Vorsicht: Der Scanner misst nur zwei Dinge, Leuchten und Kantigkeit. Und er lernt alles, was du ihm zeigst, auch deine Fehler.</p>${L.data.length?`<p>Bisher gesammelt: <b>${L.data.length}</b> Etiketten</p>`:''}<button class="go" id="lgo">Start</button>`;
  else if(P==='label'||P==='dlabel')h=`<h3>${P==='dlabel'?'Sturm-Daten etikettieren!':'Etikettieren!'}</h3><p style="margin-top:0">Was ist das?</p><div style="display:grid;gap:8px">${CN.map((n,i)=>`<button class="go" data-lab="${i}" style="background:${CC[i]};color:#120a20">${i+1} · ${n}</button>`).join('')}</div>
   <p>Etiketten: <b id="lcnt">${(P==='dlabel'?L.ddata:L.data).length}</b></p><button class="sm" id="lskip">Überspringen (unsicher)</button>`;
  else if(P==='train'||P==='dtrain')h=`<h3>Training läuft</h3><p style="margin-top:0">Das Modell sucht Grenzen im Merkmalsraum, die deine Etiketten möglichst gut trennen. Jede Farbe ist ein Bereich: „Hier sage ich Meteor, hier Erz, hier Gegner.“</p><p>Durchgang <b id="lep">0</b> · Fehler (Loss) <b id="lloss">–</b></p>`;
  else if(P==='result'){const R=L.res;
   h=`<h3>Test mit ${TEST.length} neuen Objekten</h3><p style="margin:0 0 6px">Trefferquote: <b class="${pp(R.acc)>=87?'green':'coral'}" style="font-size:20px">${pct(R.acc)}</b></p>${cmHTML(R.cm)}
   <p class="mute" style="font-size:12.5px;margin-top:0">Verwechslungstabelle: Die Diagonale ist richtig, alles daneben sind Verwechslungen.</p>
   <p style="font-size:13.5px">Deine Etiketten: <b>${R.nOk} von ${R.nLab}</b> richtig.${R.nLab-R.nOk?` <span class="coral">${R.nLab-R.nOk===1?"1 falsches Etikett":(R.nLab-R.nOk)+" falsche Etiketten"}</span> hat das Modell mitgelernt (rote Ringe).`:' Perfekt!'}</p>
   <p style="font-size:13.5px">Mit fehlerfreien Etiketten hätte dasselbe Modell <b class="gold">${pct(R.accTrue)}</b> geschafft.</p>
   ${R.minC<4?`<p class="coral" style="font-size:13px">Von „${CN[R.minI]}“ gab es nur ${R.minC} Beispiele. Zu wenige Daten für eine Klasse, und das Modell kennt sie kaum.</p>`:''}
   ${R.tip}${pp(R.acc)>=87||has('scan')?`<button class="go" id="ldrift" style="margin-top:8px;background:#9fd8ff;color:#120a20">❄ Einsatz im Seitensturm: Scanner testen</button>`:''}
   <div class="row" style="margin-top:8px"><button class="${pp(R.acc)>=87?'sm':'go'}" id="lmore">Weitere ${DUR} s etikettieren</button><button class="sm" id="lnew">Alles neu</button></div>`}
  else if(P==='drift0'){const D=L.d0;
   h=`<h3>❄ Seitensturm: Scanner-Test</h3><p style="margin-top:0">Gleicher Scanner, neuer Ort. Im Sturm sind die Meteore vereist und glänzen, das Erz ist voller Ruß und dunkel.</p>
   <p style="margin:0">Trümmergürtel: <b class="green">${pct(L.res.acc)}</b></p>${bar(L.res.acc,'var(--cyan)')}
   <p style="margin:0">Seitensturm: <b class="coral" style="font-size:20px">${pct(D.acc)}</b></p>${bar(D.acc,'var(--coral)')}${cmHTML(D.cm)}
   <p style="font-size:13.5px">Die Quadrate im Diagramm sind Sturm-Objekte in ihrer echten Farbe. Viele liegen im falschen Bereich: Die Daten haben sich verschoben, das Modell nicht. Das nennt man <b>Datendrift</b>.</p>
   <p class="mute" style="font-size:13px">Du erkennst die Objekte trotzdem an Kratern, Facetten und Lichtern. Der Scanner braucht dafür neue Beispiele.</p>
   <button class="go" id="ldgo">Sturm-Daten etikettieren (${DUR} s)</button>`}
  else if(P==='dresult'){const R=L.dres;const row=(n,a,b,col)=>`<tr><td style="padding:3px 6px">${n}</td><td style="padding:3px 6px;text-align:right;color:${col}"><b>${pct(a)}</b></td><td style="padding:3px 6px;text-align:right">${pct(b)}</td></tr>`;
   h=`<h3>❄ Nachtraining: Ergebnis</h3><p style="margin-top:0">Wir haben zwei neue Modelle trainiert, eins mit <b>allen</b> Daten und eins nur mit den <b>neuen</b> Sturm-Daten.</p>
   <table style="border-collapse:collapse;font-size:13px;margin:4px 0 8px"><tr class="mute"><td style="padding:3px 6px">Modell</td><td style="padding:3px 6px">Seitensturm</td><td style="padding:3px 6px">Trümmergürtel</td></tr>
   ${row('Altes Modell',R.old.d,R.old.g,'var(--coral)')}${row('Alle Daten ('+(L.data.length+L.ddata.length)+')',R.A.d,R.A.g,pp(R.A.d)>=80?'var(--green)':'var(--gold)')}${row('Nur neue Daten ('+L.ddata.length+')',R.N.d,R.N.g,pp(R.N.d)>=80?'var(--green)':'var(--gold)')}</table>
   <div class="row" style="margin-bottom:6px"><button class="sm" id="lshN" style="${L.show==='N'?'border-color:var(--cyan);color:var(--cyan)':''}">Grenzen: nur neue</button><button class="sm" id="lshA" style="${L.show==='A'?'border-color:var(--cyan);color:var(--cyan)':''}">Grenzen: alle Daten</button></div>
   <p style="font-size:13.5px">${R.N.d>R.A.d+.03?'Die alten Daten stören: Im Gürtel sah Erz so aus wie im Sturm die Meteore. Wer beides mischt, bekommt widersprüchliche Beispiele.':R.A.d>R.N.d+.03?'Hier helfen die alten Daten noch mit, zum Beispiel bei den Gegnern, die sich kaum verändert haben.':'Beide Modelle sind im Sturm ähnlich gut.'} Aber: Das Modell nur mit Sturm-Daten ${R.N.g<R.A.g-.05?'hat den Trümmergürtel <b>vergessen</b>':'kommt im Gürtel noch zurecht'}. In der echten Welt behält man deshalb oft mehrere Modelle oder trainiert regelmäßig mit aktuellen Daten nach.</p>
   ${pp(Math.max(R.A.d,R.N.d))>=80?`<p class="green" style="font-size:13.5px">Scanner angepasst! Er funktioniert jetzt auch im Seitensturm.</p>`:`<p class="coral" style="font-size:13px">Unter 80 % im Sturm: Mehr Sturm-Daten helfen.</p>`}
   <div class="row" style="margin-top:6px"><button class="go" id="ldmore">Mehr Sturm-Daten (${DUR} s)</button><button class="sm" id="lback">Zurück zum Gürtel</button></div>`}
  s.innerHTML=h;const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
  on('lgo',()=>start(false));on('lmore',()=>start(false));on('lnew',()=>{L.data=[];L.ddata=[];L.round=0;start(false)});on('lskip',()=>next());
  on('ldrift',driftTest);on('ldgo',()=>start(true));on('ldmore',()=>start(true));on('lback',()=>{L.phase='result';panel()});
  on('lshN',()=>{L.show='N';panel()});on('lshA',()=>{L.show='A';panel()});
  s.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>label(+b.dataset.lab))}
 let R0=null;function start(drift){L.drift=drift;L.phase=drift?'dlabel':'label';L.tLeft=DUR;L.round++;R0=mulberry(Math.floor(Math.random()*1e6));next();panel()}
 function next(){L.cur=mkObj(R0,L.drift);L.cur.t0=tNow}
 function label(c){if((L.phase!=='label'&&L.phase!=='dlabel')||!L.cur)return;const o=L.cur;o.lab=c;(L.drift?L.ddata:L.data).push(o);next();const e=$('#lcnt');if(e)e.textContent=(L.drift?L.ddata:L.data).length}
 function toTrain(){L.loss=[];L.ep=0;if(L.drift){L.phase='dtrain';L.wA=newW();L.wN=newW()}else{L.phase='train';L.wt=newW();L.wtT=newW()}panel()}
 function evaluate(){const sc=score(L.wt,TEST),okT=score(L.wtT,TEST).acc;
  const cnt=[0,0,0];L.data.forEach(d=>cnt[d.lab]++);const minC=Math.min(...cnt),nOk=L.data.filter(d=>d.lab===d.c).length,acc=sc.acc;
  let tip='';const wrong=L.data.length-nOk;
  if(L.data.length<15)tip='<p style="font-size:13px">Wenig Daten: Mit mehr Beispielen werden die Grenzen sicherer.</p>';
  else if(wrong>=3)tip='<p style="font-size:13px">Schnell, aber ungenau: Falsche Etiketten verschieben die Grenzen. Garbage in, garbage out.</p>';
  else if(acc<.9)tip='<p style="font-size:13px">Manche Objekte sehen für den Scanner gleich aus, zum Beispiel ein glühender Meteor und ein Erzbrocken. Du erkennst sie an Kratern, Facetten oder Lichtern, der Scanner misst diese Merkmale aber nicht.</p>';
  L.res={acc,accTrue:okT,cm:sc.cm,nOk,nLab:L.data.length,minC,minI:cnt.indexOf(minC),tip};L.phase='result';unlock('label');unlock('confuse');
  if(pp(acc)>=87&&!has('scan')){S.own.scan=1;S.ore+=60;toast('Bordscanner aktiviert! +60 Erz');say('Der Scanner erkennt jetzt '+pct(acc)+' aller Objekte. Ab sofort erkennen unsere Schiffe, welche Brocken Erz enthalten: Größere Meteore lassen beim Abschuss mehr Erz fallen.',1);save();hud()}
  else if(pp(acc)<87)sayOnce('lab1','Unter 87 % ist der Scanner zu unzuverlässig. Mehr Daten oder genauere Etiketten helfen. Probier es nochmal!');
  if(pp(acc)>=87)sayOnce('lab2','Funktioniert! Aber ich habe gehört, im Seitensturm sieht alles ganz anders aus. Teste den Scanner dort, bevor wir uns darauf verlassen.');
  S.flag.m_label=Math.max(S.flag.m_label||0,acc);save();panel()}
 function driftTest(){L.d0=score(L.wt,TESTD);L.phase='drift0';unlock('drift');say('Oh nein. Im Sturm erkennt der Scanner nur noch '+pct(L.d0.acc)+'. Die Welt hat sich verändert, das Modell nicht. Wir brauchen neue Beispiele!',1);panel()}
 function dEvaluate(){const R={old:{d:L.d0?L.d0.acc:score(L.wt,TESTD).acc,g:L.res.acc},A:{d:score(L.wA,TESTD).acc,g:score(L.wA,TEST).acc},N:{d:score(L.wN,TESTD).acc,g:score(L.wN,TEST).acc}};L.dres=R;L.phase='dresult';
  if(pp(Math.max(R.A.d,R.N.d))>=80&&!S.flag.drift){S.flag.drift=1;S.ore+=80;toast('Scanner sturmfest! +80 Erz');say('Nachtrainiert! Jetzt funktioniert der Scanner auch im Seitensturm. Merke: Ein Modell ist nur so aktuell wie seine Daten.',1);hud()}
  S.flag.m_drift=Math.max(S.flag.m_drift||0,R.A.d,R.N.d);save();panel()}
 const view=(w,h)=>({X:x=>40+x*(w-60),Y:y=>h-30-y*(h-50)});
 document.addEventListener('keydown',e=>{if(SCN!=='mini:label'||(L.phase!=='label'&&L.phase!=='dlabel'))return;const n=+e.key;if(n>=1&&n<=3){label(n-1);e.preventDefault()}});
 MINI.label={L,_t:{mkObj,epoch,pred,newW,score,TEST,TESTD},open(){miniShell('Scanner-Training','Daten etikettieren, klassifizieren, Datendrift',`<canvas id="mcv" style="height:min(58vh,440px)"></canvas>`,'');
   if(['label','train','dlabel','dtrain'].includes(L.phase))L.phase=L.res?'result':'intro';panel();
   sayOnce('label0','Unser Schwarm braucht einen Scanner, der Meteor, Erz und Gegner auseinanderhält. Dafür braucht er beschriftete Beispiele. Und die musst du liefern!')},
  frame(dt,t){roomBg('lab',t);const c=$('#mcv');if(!c)return;const{k,w,h}=canvasFit(c);k.clearRect(0,0,w,h);const P=L.phase;
   if(P==='intro'){const r=mulberry(77);for(let i=0;i<9;i++){const o=mkObj(r);o.hard=false;drawObj(k,o,w*(.15+.35*(i%3)),h*(.2+.3*Math.floor(i/3)),26,t)}return}
   if(P==='label'||P==='dlabel'){L.tLeft-=dt;if(L.tLeft<=0){toTrain();return}const D=P==='dlabel'?L.ddata:L.data;
    if(P==='dlabel'){k.fillStyle='rgba(159,216,255,.05)';k.fillRect(0,0,w,h)}
    k.fillStyle='rgba(63,224,207,.06)';k.fillRect(w/2-130,h/2-130,260,260);k.strokeStyle=P==='dlabel'?'rgba(159,216,255,.7)':'rgba(63,224,207,.6)';k.lineWidth=2;k.strokeRect(w/2-130,h/2-130,260,260);
    const sy=h/2-130+((t*120)%260);k.strokeStyle='rgba(63,224,207,.35)';k.beginPath();k.moveTo(w/2-130,sy);k.lineTo(w/2+130,sy);k.stroke();
    if(L.cur)drawObj(k,L.cur,w/2,h/2,70,t);
    k.fillStyle='#f3ecf7';k.font='600 16px "IBM Plex Sans",sans-serif';k.fillText(`${Math.ceil(L.tLeft)} s${P==='dlabel'?' · Seitensturm':''}`,20,28);k.fillText(`Etiketten: ${D.length}`,w-140,28);
    k.fillStyle='rgba(255,255,255,.12)';k.fillRect(20,38,w-40,6);k.fillStyle='#f2c14e';k.fillRect(20,38,(w-40)*L.tLeft/DUR,6);
    if(D.length){D.slice(-8).forEach((o,i,a)=>{const x=w-30-(a.length-1-i)*44,y=h-34;drawObj(k,o,x,y,14,t);k.fillStyle=CC[o.lab];k.fillRect(x-14,y+18,28,4)});
     k.fillStyle='#b9a8c9';k.font='12px "IBM Plex Sans"';k.fillText('zuletzt etikettiert',w-30-Math.min(7,D.length-1)*44-14,h-62)}return}
   const v=view(w,h);
   if(P==='train'){for(let i=0;i<6&&L.ep<240;i++){L.loss.push(epoch(L.wt,L.data,'lab'));epoch(L.wtT,L.data,'c');L.ep++}if(L.ep>=240)evaluate()}
   if(P==='dtrain'){const all=L.data.concat(L.ddata);for(let i=0;i<6&&L.ep<240;i++){L.loss.push(epoch(L.wN,L.ddata,'lab'));epoch(L.wA,all,'lab');L.ep++}if(L.ep>=240)dEvaluate()}
   if(P==='train'||P==='dtrain'){const e1=$('#lep'),e2=$('#lloss');if(e1)e1.textContent=L.ep;if(e2)e2.textContent=(L.loss[L.loss.length-1]||0).toFixed(3)}
   const W=P==='drift0'||P==='train'||P==='result'?L.wt:L.show==='A'&&P==='dresult'?L.wA:L.wN;if(!W)return;
   // Entscheidungsbereiche
   const N=36;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const g=(i+.5)/N,e=(j+.5)/N,p=predP(W,g,e),m=p.indexOf(Math.max(...p));k.globalAlpha=.1+.25*(p[m]-.33)*1.5;k.fillStyle=CC[m];
     k.fillRect(v.X(i/N),v.Y((j+1)/N),v.X((i+1)/N)-v.X(i/N)+1,v.Y(j/N)-v.Y((j+1)/N)+1)}k.globalAlpha=1;
   k.strokeStyle='rgba(255,255,255,.25)';k.strokeRect(v.X(0),v.Y(1),v.X(1)-v.X(0),v.Y(0)-v.Y(1));
   k.fillStyle='#b9a8c9';k.font='12px "IBM Plex Sans"';k.fillText('Leuchten →',w-90,h-8);k.save();k.translate(14,110);k.rotate(-Math.PI/2);k.fillText('Kantigkeit →',-70,0);k.restore();
   const dot=(d,col,ring,sq,a)=>{const x=v.X(d.g),y=v.Y(d.e);k.globalAlpha=a;k.fillStyle=col;k.beginPath();if(sq)k.rect(x-5,y-5,10,10);else k.arc(x,y,5,0,7);k.fill();k.strokeStyle=sq?'#e8f6ff':'#120a20';k.lineWidth=sq?1.5:1;k.stroke();
    if(ring){k.strokeStyle='#ff4060';k.lineWidth=2;k.beginPath();k.arc(x,y,9,0,7);k.stroke()}k.globalAlpha=1};
   if(P==='train'||P==='result')for(const d of L.data)dot(d,CC[d.lab],P==='result'&&d.lab!==d.c,false,1);
   else if(P==='drift0'){for(const d of L.data)dot(d,CC[d.lab],false,false,.25);for(const d of TESTD.slice(0,60))dot(d,CC[d.c],false,true,1)}
   else{for(const d of L.data)dot(d,CC[d.lab],false,false,L.show==='A'?.6:.15);for(const d of L.ddata)dot(d,CC[d.lab],P==='dresult'&&d.lab!==d.c,true,1)}
   if((P==='train'||P==='dtrain')&&L.loss.length>1){const mx=Math.max(...L.loss);k.strokeStyle='#f2c14e';k.lineWidth=2;k.beginPath();L.loss.forEach((l,i)=>k[i?'lineTo':'moveTo'](w-200+180*i/240,60-40*l/mx));k.stroke();k.fillStyle='#f2c14e';k.fillText('Loss',w-200,72)}
   CN.forEach((n,i)=>{k.fillStyle=CC[i];k.fillRect(52,14+i*17,10,10);k.fillStyle='#f3ecf7';k.fillText(n,68,23+i*17)});
   if(P==='drift0'||P==='dtrain'||P==='dresult'){k.fillStyle='#e8f6ff';k.fillText('● Gürtel   ■ Seitensturm',52,23+3*17)}}};})();

/* ---------- 5. Netz-Werkstatt: Gewichte von Hand einstellen ---------- */
(function(){const N={g:null,w:null,sel:0,seed:7,heat:1,acc:0,speed:1,res:null,best:null,test:null,drag:null,pend:0};
 const XIN=['Position links/rechts','Position oben/unten','Tempo links/rechts','Tempo oben/unten','Erz-Kompass links/rechts','Erz-Kompass oben/unten','Ziel links/rechts','Ziel oben/unten'];
 const OUTN=['links/rechts','hoch/runter','Feuer','Sprung'],TESTS=[501,502,503,504,505],SZ=170;
 const hid=new Float32Array(MAXH),out=new Float32Array(NOUT),sum=new Float32Array(MAXH);
 function fresh0(){const g=newGenome(Math.random,true);g.fam='Werk';g.n=1;g.d=[0,0,has('laser')?1:0];g.w.fill(0);return g}
 function restart(){N.w=makeWorld(N.seed,0,[N.g],{brain:'netz',render:true,T:30,mode:'holo',noBoss:true,heat:N.heat});N.acc=0;N.res=null}
 const wi=(j,i)=>j*NIN+i,wo=(k,j)=>OFF_W2+k*MAXH+j;
 function sums(s){const w=N.g.w,nh=nHid();for(let j=0;j<nh;j++){let v=w[OFF_B1+j];for(let i=0;i<NIN;i++)v+=w[wi(j,i)]*s.inp[i];sum[j]=v;hid[j]=Math.tanh(v)}
  for(let k=0;k<NOUT;k++){let v=w[OFF_B2+k];for(let j=0;j<nh;j++)v+=w[wo(k,j)]*hid[j];out[k]=Math.tanh(v)}}
 const sl=(id,label,v,hint)=>`<div class="sl" style="grid-template-columns:minmax(0,1.3fr) 1.4fr 2.6em" title="${esc(hint||'')}"><label for="${id}" style="font-size:12.5px">${label}</label><input type="range" id="${id}" min="-4" max="4" step=".1" value="${v.toFixed(1)}"><output>${v.toFixed(1)}</output></div>`;
 function side(){const p=$('#nw');if(!p)return;const nh=nHid(),j=N.sel,w=N.g.w,outs=[0,1].concat(body(N.g).wpn?[2]:[]).concat(has('sprung')&&body(N.g).drive===2?[3]:[]);
  p.innerHTML=`<h3>Neuron wählen</h3><div class="row" style="gap:4px">${Array.from({length:nh},(_,k)=>`<button class="sm" data-n="${k}" style="${k===j?'border-color:var(--cyan);color:var(--cyan)':''}">N${k+1}</button>`).join('')}</div>
  <p class="mute" style="font-size:12.5px;margin:6px 0">Ein Neuron rechnet: Summe aus <b>Eingang × Gewicht</b>, plus Grundwert. Daraus wird seine Aktivierung zwischen −1 und +1.</p>
  <canvas id="nact" style="width:100%;height:64px;display:block"></canvas>
  <h3 style="margin-top:10px">Worauf achtet N${j+1}?</h3>
  <div class="row" style="gap:8px;justify-content:space-around"><div style="text-align:center"><canvas id="dial0" class="dial" style="width:${SZ}px;height:${SZ}px"></canvas><div class="mute" style="font-size:12px">Gefahr-Strahlen</div></div>
  <div style="text-align:center"><canvas id="dial1" class="dial" style="width:${SZ}px;height:${SZ}px"></canvas><div class="mute" style="font-size:12px">Erz-Strahlen</div></div></div>
  <p class="mute" style="font-size:12px;margin:4px 0">Griff nach außen ziehen: positives Gewicht (türkis). Über die Mitte nach hinten: negativ (rot). Gelb leuchtet, was der Strahl gerade sieht.</p>
  <details><summary style="cursor:pointer;font-size:13px">Weitere Eingänge</summary>${XIN.map((n,i)=>sl('x'+i,n,w[wi(j,2*MAXR+i)])).join('')}</details>
  ${sl('bias','Grundwert (Bias)',w[OFF_B1+j],'Wird immer dazugezählt')}
  <h3 style="margin-top:10px">Was bewirkt N${j+1}?</h3>${outs.map(k=>sl('o'+k,OUTN[k],w[wo(k,j)],'Positiv: rechts, runter, feuern, springen')).join('')}
  <p class="mute" style="font-size:12px;margin:2px 0 8px">links/rechts positiv heißt: Ist N${j+1} aktiv, fliegt das Schiff nach rechts. hoch/runter positiv heißt: nach unten.</p>
  <h3 style="margin-top:10px">Entscheidungskarte · ganzes Netz</h3><div class="row" style="gap:6px"><button class="sm" data-mm="0" style="${!N.mm?'border-color:var(--cyan);color:var(--cyan)':''}">Meteor fällt</button><button class="sm" data-mm="1" style="${N.mm?'border-color:var(--cyan);color:var(--cyan)':''}">Erz liegt</button></div>
  <canvas id="nmap" style="width:100%;height:190px;display:block;margin-top:6px;border-radius:8px;background:rgba(0,0,0,.25)"></canvas>
  <p class="mute" style="font-size:12px;margin:4px 0 8px">Jeder Pfeil zeigt, wohin das Schiff (unten in der Mitte) fliegt, wenn genau an dieser Stelle ${N.mm?'ein Kristall liegt':'ein Meteor herabfällt'}. <span class="green">Grün</span>: sinnvoll. <span class="coral">Rot</span>: falsch herum. ${N.mm?'Punkte: Kein Strahl sieht den Kristall.':'Punkte: Kein Strahl meldet Gefahr, weil der Meteor vorbeifallen würde.'}</p>
  <div class="row" style="gap:6px"><button class="sm" id="n0">Alles auf 0</button><button class="sm" id="nrnd">Zufällig</button><button class="sm" id="nrule">Aus meinen Regeln</button>${has('brut')&&S.pop.length?'<button class="sm" id="nch">Champion laden</button>':''}</div>
  <h3 style="margin-top:10px">Testflug</h3><div class="row" style="gap:6px"><span style="font-size:13px">Gefahr</span>${[0,1,2,3].map(h=>`<button class="sm" data-h="${h}" style="${N.heat===h?'border-color:var(--cyan);color:var(--cyan)':''}">${h}</button>`).join('')}<button class="sm" id="nsp">${N.speed}×</button><button class="sm" id="nnew">Neue Welle</button></div>
  <p id="nres" style="font-size:13px;margin:6px 0"></p>
  <button class="go" id="ntest">Prüfen mit 5 Testwellen</button><div id="ntr" style="font-size:13px;margin-top:6px">${testHTML()}</div>
  <button class="cy" id="nadopt" style="margin-top:8px">${has('brut')?'In den Schwarm übernehmen':'Als Lernnetz speichern'}</button>`;
  p.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{N.sel=+b.dataset.n;side()});
  const bind=(id,idx)=>{const e=$('#'+id);if(!e)return;e.oninput=()=>{w[idx]=+e.value;e.nextElementSibling.textContent=(+e.value).toFixed(1);drawMap()};e.onchange=changed};
  XIN.forEach((_,i)=>bind('x'+i,wi(j,2*MAXR+i)));bind('bias',OFF_B1+j);outs.forEach(k=>bind('o'+k,wo(k,j)));
  const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
  on('n0',()=>{N.g.w.fill(0);changed();side()});on('nrnd',()=>{for(const i of activeIdx())N.g.w[i]=gauss()*1.2;changed();side()});
  on('nrule',()=>{rulePrior(N.g,has('brut')?S.rules:(S.pop[1]&&S.pop[1].rl)||S.rules);for(const i of activeIdx())N.g.w[i]=Math.round(N.g.w[i]*10)/10;changed();side();sayOnce('nw_rule','Das sind deine Regeln, übersetzt in Gewichte. Schau dir N1 und N2 an: Sie achten auf Gefahr und schieben das Schiff weg.')});
  on('nch',()=>{const c=S.pop[0];N.g=cloneG(c);N.g.fam='Werk';N.g.n=1;N.sel=0;changed();side()});
  p.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{N.heat=+b.dataset.h;N.test=null;restart();side()});
  on('nsp',()=>{N.speed=N.speed===1?3:1;side()});on('nnew',()=>{N.seed=Math.floor(Math.random()*1e6);N.best=null;restart();side()});
  p.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{N.mm=+b.dataset.mm;side()});
  on('ntest',runTest);on('nadopt',adopt);bindDials();drawMap();if(S.seen.nw0)sayOnce('nwmap','Ganz unten im Feld ist die Entscheidungskarte. Jeder Pfeil zeigt, wohin das ganze Netz das Schiff lenkt, wenn genau dort ein Meteor fällt. Grün ist gut, rot fliegt hinein. Zieh an einem Regler und schau, wie sich die Pfeile drehen.')}
 /* Entscheidungskarte: Für jede Stelle rechnen wir aus, was die Strahlen melden würden, und lassen das ganze Netz entscheiden.
    Gleiche Formel wie im Spiel: Ein Meteor zählt nur, wenn er auf Kollisionskurs ist. */
 const MI=new Float32Array(NIN),MO=new Float32Array(NOUT);
 function drawMap(){const c=$('#nmap');if(!c||!N.g)return;const{k,w,h}=canvasFit(c);k.clearRect(0,0,w,h);const b=body(N.g),nh=nHid(),R=b.range,ore=!!N.mm;
  const sx=w/2,sy=h-16,p=Math.min((w/2-8)/R,(h-24)/R),st=17;
  k.strokeStyle='rgba(255,255,255,.1)';k.beginPath();k.arc(sx,sy,R*p,Math.PI,0);k.stroke();
  for(let j=0;j<b.nr;j++){k.strokeStyle='rgba(185,168,201,.12)';k.beginPath();k.moveTo(sx,sy);k.lineTo(sx+b.cx[j]*R*p,sy+b.cy[j]*R*p);k.stroke()}
  for(let py=sy-st;py>8;py-=st)for(let px=sx-Math.floor((w/2)/st)*st;px<w-4;px+=st){if(px<4)continue;const dx=(px-sx)/p,dy=(py-sy)/p,d=Math.hypot(dx,dy);if(d>R||d<12)continue;
   MI.fill(0);MI[2*MAXR]=0;MI[2*MAXR+1]=.6;let seen=false;const a=Math.atan2(dy,dx);
   if(!ore){const rr=14+b.hit,vy=150,tc=Math.max(0,-dy/vy);if(!(tc>1.6||Math.abs(dx)>rr+14)){const v=1-tc/1.6,hw=Math.asin(Math.min(1,rr/Math.max(d,1)));for(let i=0;i<b.nr;i++)if(Math.abs(angDiff(a,b.ang[i]))<b.half+hw&&v>MI[i]){MI[i]=v;seen=true}}}
   else{const v=1-d/R,hw=Math.asin(Math.min(1,10/Math.max(d,1)));for(let i=0;i<b.nr;i++)if(Math.abs(angDiff(a,b.ang[i]))<b.half+hw&&v>MI[MAXR+i]){MI[MAXR+i]=v;seen=true}}
   if(!seen){k.fillStyle='rgba(185,168,201,.25)';k.fillRect(px-1,py-1,2,2);continue}
   netFwd(N.g.w,MI,nh,MO);const ox=MO[0],oy=MO[1],m=Math.hypot(ox,oy);
   const good=ore?ox*dx+oy*dy>0:(Math.abs(dx)<6?Math.abs(ox)>.25:ox*dx<0);
   if(m<.08){k.fillStyle=good?'#7be07b':'#ff6b7f';k.beginPath();k.arc(px,py,1.8,0,7);k.fill();continue}
   const L=Math.min(1,m)*(st*.5),ux=ox/m,uy=oy/m,ex=px+ux*L,ey=py+uy*L;k.strokeStyle=good?'#7be07b':'#ff6b7f';k.globalAlpha=.35+.65*Math.min(1,m);k.lineWidth=1.6;
   k.beginPath();k.moveTo(px-ux*L*.6,py-uy*L*.6);k.lineTo(ex,ey);k.moveTo(ex,ey);k.lineTo(ex-ux*4-uy*3,ey-uy*4+ux*3);k.moveTo(ex,ey);k.lineTo(ex-ux*4+uy*3,ey-uy*4-ux*3);k.stroke();k.globalAlpha=1}
  k.fillStyle='#f3ecf7';k.beginPath();k.moveTo(sx,sy-8);k.lineTo(sx+6,sy+5);k.lineTo(sx-6,sy+5);k.closePath();k.fill()}
 function testHTML(){const t=N.test;if(!t)return'<span class="mute">Testwellen hat das Netz nie gesehen. Erst sie zeigen ehrlich, ob es taugt.</span>';
  return`Überlebt: <b class="${t.surv>=4?'green':'coral'}">${t.surv} von 5</b> · Ø ${t.ore.toFixed(1)} Kristalle · Gefahr ${t.heat}`}
 function runTest(){let surv=0,ore=0;for(const sd of TESTS){const w=simulate(sd,0,[N.g],{brain:'netz',T:30,mode:'holo',noBoss:true,heat:N.heat});if(w.ships[0].alive)surv++;ore+=w.ships[0].ore}
  N.test={surv,ore:ore/5,heat:N.heat};const e=$('#ntr');if(e)e.innerHTML=testHTML();unlock('weights');
  if(surv>=4&&N.heat>=2&&!S.flag.handnet){S.flag.handnet=1;S.ore+=60;hud();toast('Handgebautes Netz besteht die Testwellen! +60 Erz');say('Das Netz hast du selbst verdrahtet, Gewicht für Gewicht! Genau das macht Training sonst automatisch: Es dreht an diesen Reglern, bis der Fehler klein ist. Nur eben bei Millionen Gewichten.',1)}
  else if(surv<=1)sayOnce('nw_bad','Kaum überlebt. Tipp: Ein Neuron pro Seite. Gefahr links → Neuron aktiv → nach rechts schieben. Dann das Gleiche gespiegelt.');save()}
 function adopt(){const g=N.g;if(has('brut')){ensurePop();const n=Math.max(1,Math.ceil(S.pop.length/4)),f=S.lastFit||[],idx=[...S.pop.keys()].sort((a,b)=>(f[a]||0)-(f[b]||0));
   for(let i=0;i<n;i++){const c=cloneG(g);c.fam='Werk';c.n=1;c.m=Float32Array.from(S.pop[idx[i]].m);c.d=S.pop[idx[i]].d.slice();c.role=S.pop[idx[i]].role||0;if(i)mutateG(c,.03);S.pop[idx[i]]=c}
   if(S.brain!=='netz')S.brain='netz';logb('Netz-Werkstatt: '+n+' Schiffe mit deinem Netz');say(n+' der schwächsten Schiffe fliegen jetzt mit deinem handgebauten Netz. Die Evolution kann es weiter verbessern, oder aussortieren.',1)}
  else{S.netW=Array.from(g.w);logb('Netz-Werkstatt: Lernnetz gespeichert');say('Gespeichert. Im Hangar kannst du jedem Schiff dieses Netz geben: Knopf „Lernnetz“.',1)}
  save();toast('Netz übernommen')}
 function changed(){N.test=null;N.best=null;restart();drawMap();const e=$('#ntr');if(e)e.innerHTML=testHTML();save()}
 /* Strahlen-Rad: jeder Strahl hat einen Griff. Abstand von der Mitte = Gewicht. */
 function dialGeo(c){const b=body(N.g),R=SZ/2-14;return{b,R,cx:SZ/2,cy:SZ/2}}
 function bindDials(){[0,1].forEach(d=>{const c=$('#dial'+d);if(!c)return;
  const pos=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  c.onpointerdown=e=>{const{b,R,cx:x0,cy:y0}=dialGeo(c),p=pos(e),w=N.g.w,j=N.sel;let best=-1,bd=18;
   for(let i=0;i<b.nr;i++){const v=w[wi(j,d*MAXR+i)]/4*R,hx=x0+b.cx[i]*v,hy=y0+b.cy[i]*v,dd=Math.hypot(p.x-hx,p.y-hy);if(dd<bd){bd=dd;best=i}}
   if(best<0){const a=Math.atan2(p.y-y0,p.x-x0);let ba=9;for(let i=0;i<b.nr;i++){const da=Math.abs(angDiff(a,b.ang[i]));if(da<ba){ba=da;best=i}}}
   N.drag={d,i:best};c.setPointerCapture(e.pointerId);move(e)};
  const move=e=>{if(!N.drag||N.drag.d!==d)return;const{b,R,cx:x0,cy:y0}=dialGeo(c),p=pos(e),i=N.drag.i,v=((p.x-x0)*b.cx[i]+(p.y-y0)*b.cy[i])/R*4;N.g.w[wi(N.sel,d*MAXR+i)]=Math.round(clamp(v,-4,4)*10)/10;drawMap()};
  c.onpointermove=move;c.onpointerup=()=>{if(N.drag){N.drag=null;changed()}}})}
 function drawDial(d,s){const c=$('#dial'+d);if(!c)return;const{k}=canvasFit(c),{b,R,cx:x0,cy:y0}=dialGeo(c),w=N.g.w,j=N.sel;k.clearRect(0,0,SZ,SZ);
  k.strokeStyle='rgba(255,255,255,.12)';k.beginPath();k.arc(x0,y0,R,0,7);k.stroke();k.beginPath();k.arc(x0,y0,R/2,0,7);k.stroke();
  for(let i=0;i<b.nr;i++){const ux=b.cx[i],uy=b.cy[i],see=s?s.inp[d*MAXR+i]:0;
   k.strokeStyle=see>0?`rgba(255,210,90,${.3+.7*see})`:'rgba(185,168,201,.25)';k.lineWidth=see>0?3:1;k.beginPath();k.moveTo(x0,y0);k.lineTo(x0+ux*R,y0+uy*R);k.stroke();
   const v=w[wi(j,d*MAXR+i)],L=v/4*R,col=v>=0?'#3fe0cf':'#ff6b7f';k.strokeStyle=col;k.lineWidth=4;k.beginPath();k.moveTo(x0,y0);k.lineTo(x0+ux*L,y0+uy*L);k.stroke();
   k.fillStyle=col;k.beginPath();k.arc(x0+ux*L,y0+uy*L,N.drag&&N.drag.d===d&&N.drag.i===i?7:5,0,7);k.fill()}
  // Schiff in der Mitte, Nase nach oben
  k.fillStyle='#f3ecf7';k.beginPath();k.moveTo(x0,y0-7);k.lineTo(x0+5,y0+5);k.lineTo(x0-5,y0+5);k.closePath();k.fill()}
 function drawAct(s){const c=$('#nact');if(!c)return;const{k,w,h}=canvasFit(c);k.clearRect(0,0,w,h);const X=v=>6+(w-12)*(v+4)/8,Y=v=>h/2-v*(h/2-8);
  k.strokeStyle='rgba(255,255,255,.15)';k.beginPath();k.moveTo(6,h/2);k.lineTo(w-6,h/2);k.moveTo(X(0),2);k.lineTo(X(0),h-2);k.stroke();
  k.strokeStyle='#a57cff';k.lineWidth=2;k.beginPath();for(let i=0;i<=80;i++){const v=-4+i/10;k[i?'lineTo':'moveTo'](X(v),Y(Math.tanh(v)))}k.stroke();
  const v=clamp(sum[N.sel]||0,-4,4);k.fillStyle='#f2c14e';k.beginPath();k.arc(X(v),Y(Math.tanh(v)),5,0,7);k.fill();
  k.fillStyle='#b9a8c9';k.font='11px "IBM Plex Sans"';k.fillText('Summe '+(sum[N.sel]||0).toFixed(2)+' → Aktivierung '+(hid[N.sel]||0).toFixed(2),8,12)}
 function overlay(s){const v=VIEW,nh=nHid(),x0=v.ox+10,y0=v.oy+52;cx.save();cx.font='600 11px "IBM Plex Sans",sans-serif';
  cx.fillStyle='rgba(10,6,20,.75)';cx.fillRect(x0-6,y0-14,150,nh*15+70);
  for(let j=0;j<nh;j++){const a=hid[j],y=y0+j*15;cx.fillStyle=j===N.sel?'#f2c14e':'#b9a8c9';cx.fillText('N'+(j+1),x0,y+4);cx.fillStyle='rgba(255,255,255,.08)';cx.fillRect(x0+28,y-4,110,8);
   cx.fillStyle=a>=0?'#3fe0cf':'#ff6b7f';cx.fillRect(x0+83,y-4,55*a,8)}
  const yo=y0+nh*15+10;['links/rechts','hoch/runter','Feuer'].forEach((n,k)=>{const y=yo+k*15;cx.fillStyle='#b9a8c9';cx.fillText(n,x0,y+4);cx.fillStyle='rgba(255,255,255,.08)';cx.fillRect(x0+75,y-4,63,8);cx.fillStyle='#f2c14e';cx.fillRect(x0+106,y-4,31*out[k],8)});cx.restore()}
 function resText(){const r=N.res,e=$('#nres');if(!e)return;const live=N.w&&!N.w.done?`Welle läuft: ${Math.floor(N.w.t)} s`:'';
  e.innerHTML=(r?`Letzter Flug: ${r.alive?'<b class="green">überlebt</b>':`getroffen nach <b class="coral">${r.t} s</b>`} · ${r.ore} Kristalle`:'')+(N.best?` · <span class="mute">Bestwert ${N.best.t} s</span>`:'')+(live?`<br><span class="mute">${live}</span>`:'')}
 MINI.weights={open(){if(!N.g)N.g=fresh0();if(N.sel>=nHid())N.sel=0;restart();
   LAY.innerHTML=`<div class="room"><div class="rhead"><button id="mback">← Mutterschiff</button><h2>Netz-Werkstatt</h2><span class="mute hsub">Gewichte selbst einstellen</span></div></div><div class="pane" id="nw" style="position:absolute;right:12px;top:118px;bottom:12px;width:min(400px,calc(100vw - 24px));overflow:auto;z-index:6"></div>`;
   $('#mback').onclick=()=>go('hub');side();if(!S.seen.nw0){KQ.length=0;KCUR=null}
   sayOnce('nw0','Hier verdrahtest du das Netz selbst. Ein leeres Netz tut gar nichts. Erste Aufgabe: Wähle N1, zieh bei den Gefahr-Strahlen die linken Griffe nach außen und gib N1 bei „links/rechts“ ein positives Gewicht. Dann weicht das Schiff nach rechts aus, wenn links Gefahr kommt.',1)},
  frame(dt,t){const pw=Math.min(412,CW-24);fitView(118,88,pw);if(!N.w)return;const w=N.w;N.acc+=dt*N.speed;let n=0;
   while(N.acc>=DT&&!w.done&&n<20){stepWorld(w);N.acc-=DT;n++}
   const s=w.ships[0];if(s)sums(s);
   if(w.done&&!w.counted){w.counted=1;N.res={alive:s.alive,t:s.alive?Math.round(w.T):Math.round(s.tAlive),ore:s.ore};if(!N.best||N.res.t>N.best.t||(N.res.t===N.best.t&&N.res.ore>N.best.ore))N.best=N.res;N.pend=1.2}
   if(w.counted){N.pend-=dt;if(N.pend<=0){const keep=N.res;restart();N.res=keep}}
   drawWorld(w,t,s&&s.alive?s:null,true);if(s)overlay(s);drawDial(0,s&&s.alive?s:null);drawDial(1,s&&s.alive?s:null);drawAct(s);if(Math.floor(t*4)!==N.tk){N.tk=Math.floor(t*4);resText()}}};
})();
