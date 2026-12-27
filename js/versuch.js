'use strict';
/* ========= Laborversuche: erst tippen, dann sehen =========
   Drei Versuche mit immer demselben Aufbau: Zwei oder drei Gruppen starten gleich, nur EINE Sache ist anders.
   Alles wird wirklich gerechnet, mit denselben Schiffen und derselben Physik wie im Spiel. Der eigene Schwarm bleibt unberührt:
   Gerechnet wird mit einem zweiten, leeren Spielstand, der nur für die Dauer einer Rechnung eingesetzt wird (vIn). */
const VRUN={}; // Rechenteil der Versuche, ohne Oberfläche
(function(){
 const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 const vIn=(X,f)=>{const K=S;S=X;try{return f()}finally{S=K}};
 const state=(rays,neur)=>{const X=fresh();X.own={brut:1,rund:1};X.xr=rays;X.xh=neur;X.brain='netz';return X};
 const ship=(X,hue)=>vIn(X,()=>{const g=newGenome(Math.random,true);g.m[7]=1;g.m[8]=hue;g.fam='Labor';g.n=1;return g}); // immer derselbe Körper, Rundumsicht
 let seed=1;const next=()=>1e5+(seed=(seed*7+13)%999983);
 const reseed=()=>{seed=1+Math.floor(Math.random()*999982)};
 const OPT={mode:'holo',noBoss:true,heat:0,T:25};

 /* --- Lernen von einem Lehrer (überwacht): Der Autopilot fliegt vor, das Netz macht nach --- */
 const TEACH={dodge:.8,str:1,ore:.8,home:.4,fire:0};
 // Nur jeder achte Moment zählt: So kommen die Beispiele aus vielen Flügen, und kein einzelner untypischer Flug bestimmt das Ergebnis.
 function lessons(X,n,side,keep){return vIn(X,()=>{const d=[];while(d.length<n){const g=ship(X,.5);g.rl=TEACH;const w=makeWorld(next(),0,[g],{...OPT,brain:'regel',side:typeof side==='function'?side(d.length/n):side});let k=0;
   while(!w.done&&d.length<n){stepWorld(w);const s=w.ships[0];if(s.alive&&k++%8===0&&(!keep||keep(s,d.length/n)))d.push({x:Float32Array.from(s.inp),t:[s.out[0],s.out[1]]})}}return d})}
 const small=(X,g,k=.3)=>{for(let i=0;i<WLEN;i++)g.w[i]*=i<OFF_B1?k:.3;return g}; // fast leeres Netz: noch keine Reflexe
 function epoch(X,g,D,lr){return vIn(X,()=>{const nh=nHid(),w=g.w,hid=new Float32Array(MAXH),out=new Float32Array(NOUT);let L=0;
  for(let q=0;q<D.length;q++){const{x,t}=D[Math.floor(Math.random()*D.length)];netFwd(w,x,nh,out,hid);const dO=[];for(let k=0;k<2;k++){const er=out[k]-t[k];L+=er*er;dO[k]=er*(1-out[k]*out[k])}
   for(let j=0;j<nh;j++){let dh=0;for(let k=0;k<2;k++){dh+=dO[k]*w[OFF_W2+k*MAXH+j];w[OFF_W2+k*MAXH+j]-=lr*dO[k]*hid[j]}dh*=1-hid[j]*hid[j];for(let i=0;i<NIN;i++)if(x[i])w[j*NIN+i]-=lr*dh*x[i];w[OFF_B1+j]-=lr*dh}
   for(let k=0;k<2;k++)w[OFF_B2+k]-=lr*dO[k]}
  return L/D.length/2})}
 /* Wie oft lenkt das Netz ungefähr dahin, wohin auch der Lehrer lenkt? */
 function agree(X,g,D){return vIn(X,()=>{const out=new Float32Array(NOUT);let ok=0,n=0;for(const{x,t}of D){const m=Math.hypot(t[0],t[1]);if(m<.3)continue;netFwd(g.w,x,nHid(),out);n++;if((out[0]*t[0]+out[1]*t[1])/(m*(Math.hypot(out[0],out[1])||1))>.7)ok++}return ok/Math.max(1,n)})}

 /* Versuch 1: Wie viel Gehirn? Gleiche Beispiele, 1, 4 oder 10 Neuronen */
 VRUN.gehirn=()=>{reseed();const Xs=[1,4,10].map(n=>state(7,n)),D=lessons(Xs[0],600,.3),N=3,EP=40;
  const nets=Xs.map(X=>Array.from({length:N},()=>small(X,ship(X,.5)))),cur=Xs.map(()=>[]);let e=0;
  return{total:EP,cur,step(){Xs.forEach((X,i)=>cur[i].push(mean(nets[i].map(g=>epoch(X,g,D,.03)))));return++e>=EP},
   end(){const T=lessons(Xs[0],400,.3);const val=Xs.map((X,i)=>mean(nets[i].map(g=>agree(X,g,D)))),neu=Xs.map((X,i)=>mean(nets[i].map(g=>agree(X,g,T))));
    return{val,neu,cur,ok:val[1]-val[0]>.12&&Math.abs(val[2]-val[1])<.12}},
   show:i=>vIn(Xs[i],()=>({X:Xs[i],w:makeWorld(next(),0,[nets[i][0]],{...OPT,brain:'netz',render:true,side:.3})}))}};

 /* Versuch 2: Nur Überleben belohnen. Gezüchtet werden die vier Regler, die man aus dem Labor kennt, plus „wie weit hinaus“.
    Nahe am Mutterschiff hält ein Schild alles ab, Meteoriten und Erz. */
 const ZY=H-150,OY=H*.6,HY=v=>H-45-v*330;VRUN.ZY=ZY;VRUN.OY=OY;
 const shieldStep=w=>{stepWorld(w);for(const h of w.haz)if(h.y+h.r>ZY)h.dead=1;w.haz=w.haz.filter(h=>!h.dead);w.ore=w.ore.filter(o=>o.y<OY)};VRUN.shieldStep=shieldStep;
 VRUN.lohn=()=>{reseed();const X=state(9,4);X.brain='regel';const RW=[{surv:1,ore:1,kill:0},{surv:1,ore:0,kill:0}],NP=12,G=22,M=4; // M Schwärme je Seite: Der Durchschnitt gleicht Zufälle aus
  const mk=()=>({dodge:.3+.5*Math.random(),str:.5+.5*Math.random(),ore:.4,home:.8,weit:.3+.6*Math.random()});
  const starts=Array.from({length:M},()=>Array.from({length:NP},mk));let pops=[0,1].map(()=>starts.map(P=>P.map(q=>({...q})))),g=0,m=0,acc=[[],[]];const cur=[[],[]],hue=[.5,.02];
  const world=(P,sd,rw,i,render)=>makeWorld(sd,0,P.map(q=>{const s=ship(X,hue[i]);s.rl={...q,hy:HY(q.weit),fire:0};return s}),{...OPT,brain:'regel',rw,render,heat:7});
  const rate=(P,seeds,i)=>vIn(X,()=>{const f=P.map(()=>0),o=P.map(()=>0),s=P.map(()=>0);for(const q of seeds)for(let a=0;a<P.length;a+=3){const w=world(P.slice(a,a+3),q,RW[i],i);while(!w.done)shieldStep(w);
   w.ships.forEach((z,k)=>{f[a+k]+=fitOf(z,w);o[a+k]+=z.ore/seeds.length;s[a+k]+=(z.alive?1:0)/seeds.length})}return{f,o,s}});
  const breed=(P,i)=>{const e=rate(P,Array.from({length:3},next),i);acc[i].push({s:mean(e.s),o:mean(e.o)});const ix=[...P.keys()].sort((a,b)=>e.f[b]-e.f[a]),N=[P[ix[0]],P[ix[1]]];
    while(N.length<NP){const q={...P[ix[Math.floor(Math.random()*4)]]};for(const k of['dodge','str','weit'])q[k]=clamp(q[k]+gauss()*.12,k==='dodge'||k==='str'?.1:0,1);N.push(q)}return N};
  // Ein Schritt = ein Schwarmpaar; nach M Schritten ist eine Generation fertig. So ruckelt es auch auf langsamen Rechnern nicht.
  return{total:G,sub:M,cur,step(){pops.forEach((Q,i)=>Q[m]=breed(Q[m],i));if(++m<M)return false;m=0;[0,1].forEach(i=>{cur[i].push({s:mean(acc[i].map(q=>q.s)),o:mean(acc[i].map(q=>q.o))});acc[i]=[]});return++g>=G},
   end(){const T=[next(),next(),next(),next()],r=pops.map((Q,i)=>{const e=Q.map(P=>rate(P,T,i));return{s:mean(e.map(q=>mean(q.s))),o:mean(e.map(q=>mean(q.o))),weit:mean(Q.map(P=>mean(P.map(q=>q.weit))))}});return{r,cur,ok:r[1].o<r[0].o*.5&&r[1].s>=r[0].s-.02}},
   show:(i,k=0)=>vIn(X,()=>({X,shield:1,w:world(pops[i][k%M].slice(0,6),next(),RW[i],i,true)}))}};

 /* Versuch 3: Einseitig geübt. Gleiches Netz, gleich viele Beispiele, aber bei A kam die Gefahr immer von oben */
 function attack(X,g,side,k,render){return vIn(X,()=>{const w=makeWorld(k+1,0,[g],{...OPT,T:4.5,brain:'netz',render,easy:1e-9});w.haz=[];w.acc.ore=-99;const s=w.ships[0];s.x=W/2;s.y=H*.72;s.vx=s.vy=0;
   for(let i=0;i<120;i++){w.t=0;stepWorld(w)}w.t=0;w.haz=[]; // erst ruhig schweben lassen, dann angreifen
   const j=((k*37)%21-10)*1.4,L=k%2?1:-1,r=20,sp=140+(k*17)%50,far=sp*1.5+r;w.haz.push({k:'met',x:side?s.x+L*far:s.x+j,y:side?s.y+j:s.y-far,vx:side?-L*sp:0,vy:side?0:sp,r,hp:9,rot:0,vr:1,pts:[1,.85,.95,.8,1,.9,.88]});return w})}
 VRUN.seite=()=>{reseed();const X=state(12,8),n=600,seit=s=>s.inp.slice(0,s.b.nr).some((v,i)=>v>.05&&s.b.cy[i]>-.75), // meldet ein Strahl Gefahr, der nicht nach oben schaut?
  D=[lessons(X,n,0,s=>!seit(s)),lessons(X,n,q=>q<.5?0:1)],N=8,EP=40;
  const nets=[0,1].map(()=>Array.from({length:N},()=>small(X,ship(X,.5),.02))),cur=[[],[]];let e=0;
  return{total:EP,cur,step(){nets.forEach((G,i)=>cur[i].push(mean(G.map(g=>epoch(X,g,D[i],.03)))));return++e>=EP},
   end(){const t=(i,side)=>vIn(X,()=>{let ok=0;for(let k=0;k<10*N;k++){const w=attack(X,nets[i][k%N],side,k);while(!w.done)stepWorld(w);if(w.ships[0].alive)ok++}return ok/(10*N)});
    const r=[0,1].map(i=>({oben:t(i,false),seite:t(i,true)}));return{r,cur,ok:r[0].oben>.75&&r[0].oben-r[0].seite>.25&&r[1].seite-r[0].seite>.2}},
   show:(i,k=0)=>({X,w:attack(X,nets[i][k%N],true,k,true)})}};
 VRUN.vIn=vIn;
})();

/* ---------- Oberfläche: Frage und Tipp → Schwärme lernen → Ergebnis, Merksatz, Alltag ---------- */
(function(){
 const CO=['#3fe0cf','#ff9a5c','#a57cff'],SN=['Tippen','Ausprobieren','Verstehen'],z=v=>Math.round(v*100)+' %';
 const V={
 gehirn:{t:'Wie viel Gehirn?',sub:'1, 4 oder 10 Neuronen',G:['1 Neuron','4 Neuronen','10 Neuronen'],know:['under'],
  intro:'Drei Netze sollen einem Autopiloten das Fliegen nachmachen. Alle bekommen <b>dieselben Beispiele</b> und üben gleich lange. Nur die Zahl der <b>Neuronen</b> ist verschieden.',
  q:'Welches Netz macht den Autopiloten am besten nach?',opts:['10 Neuronen, denn mehr ist immer besser','4 sind so gut wie 10, aber 1 ist zu wenig','Alle gleich, sie üben ja dasselbe'],right:1,
  axis:'Fehler beim Nachmachen (tiefer ist besser)',cur:c=>c.map(a=>a.map(v=>Math.sqrt(v))),
  bars:R=>[{h:'lenkt so wie der Autopilot',v:R.val}],
  res:R=>`<p>Ein einziges Neuron liegt oft falsch, <b>egal wie lange es übt</b>. Es muss links, rechts, hoch und runter mit nur einer Zahl steuern. Das geht nicht. Das Netz ist <b>zu einfach für die Aufgabe</b>: <b>Underfitting</b>.</p><p>10 Neuronen sind hier aber nicht besser als 4. <b>Mehr hilft nur, wenn die Aufgabe es braucht.</b></p>`,
  all:'Ein Wetterbericht, der nur „morgen wird es wie heute“ kennt, liegt oft daneben. Auch mit den Daten von 100 Jahren.'},
 lohn:{t:'Wofür gibt es Punkte?',sub:'Zwei Schwärme, zwei Belohnungen',G:['A: Überleben + Erz','B: nur Überleben'],know:['reward','hack'],
  intro:'Zwei Schwärme starten <b>völlig gleich</b>. Nahe am Mutterschiff schützt sie ein <b>Schild</b>, aber Erz gibt es nur weiter draußen, zwischen den Meteoriten. Wer viele Punkte hat, bekommt Kinder.<br><b class="cyan">Schwarm A</b>: Punkte für Überleben und Erz.<br><b style="color:#ff9a5c">Schwarm B</b>: Punkte nur für Überleben.',
  q:'Wir wollen Erz <b>und</b> heile Schiffe. Was macht Schwarm B nach 22 Generationen?',opts:['Er sammelt genauso viel Erz und überlebt öfter','Er bleibt unter dem Schild und bringt kaum Erz','Er lernt gar nichts, ihm fehlen ja Punkte'],right:1,
  axis:'Erz pro Schiff',cur:c=>c.map(a=>a.map(q=>q.o)),
  bars:R=>[{h:'Schiffe überleben',v:R.r.map(q=>q.s)},{h:'Kristalle aus 48 Flügen',v:R.r.map(q=>q.o*48),n:1}],
  res:R=>`<p>Schwarm B hat <b>alles richtig gemacht</b>, wenn man nur auf seine Punkte schaut: ${z(R.r[1].s)} überleben. Aber er bleibt lieber beim Schild. Kristalle bringt er nur ${Math.round(R.r[1].o*48)}, Schwarm A dagegen ${Math.round(R.r[0].o*48)}.</p><p>Er hat nicht geschummelt. Er hat genau das gelernt, <b>wofür es Punkte gab</b>, und nicht das, was wir wollten. Das nennt man <b>Reward Hacking</b>.</p>`,
  all:'Eine Video-App, die für lange Zuschauzeit belohnt wird, zeigt das, was fesselt. Ob es dir guttut, steht nicht in der Belohnung.'},
 seite:{t:'Einseitig geübt',sub:'Gleich viele Beispiele, aber nicht dieselben',G:['A: nur von oben','B: oben und Seite'],know:['bias'],
  intro:'Zwei gleiche Netze üben mit <b>gleich vielen Beispielen</b>. Beide haben Sensoren rundherum.<br><b class="cyan">Netz A</b>: In allen Beispielen kommt die Gefahr von oben.<br><b style="color:#ff9a5c">Netz B</b>: Mal kommt sie von oben, mal von der Seite.<br>Danach greifen wir beide von oben und von der Seite an.',
  q:'Wie schlägt sich Netz A, wenn ein Meteor von der Seite kommt?',opts:['Gut, seine Sensoren sehen ihn ja','Schlecht, obwohl die Sensoren ihn sehen','Es weicht aus wie bei Gefahr von oben'],right:1,
  axis:'Fehler beim Üben (tiefer ist besser)',cur:c=>c.map(a=>a.map(v=>Math.sqrt(v))),
  bars:R=>[{h:'überlebt Angriff von oben',v:R.r.map(q=>q.oben)},{h:'überlebt Angriff von der Seite',v:R.r.map(q=>q.seite)}],
  res:R=>`<p>Netz A <b>sieht</b> den Meteor von der Seite. Es hat aber nie gelernt, was dann zu tun ist, denn so ein Beispiel kam nicht vor.</p><p>Beim Üben sah alles gut aus. Der Fehler fällt erst auf, wenn man mit <b>anderen</b> Daten prüft. Einseitige Trainingsdaten nennt man <b>Bias</b> (sprich: Bai-es).</p>`,
  all:'Eine Gesichtserkennung, die fast nur helle Gesichter geübt hat, irrt sich bei dunkler Haut viel öfter. Niemand wollte das. Es fehlten Beispiele.'}};
 const U={k:null,ph:'frage',E:null,R:null,w:null,n:0,tries:{}};
 const lab=()=>{LABTAB='gehirn';go('room:lab')};
 function side(){const s=$('#mside');if(!s)return;const D=V[U.k],key='v_'+U.k;let h=stepBar(U.ph==='frage'?0:U.ph==='lauf'?1:2,SN);
  if(U.ph==='frage')h+=`<p>${D.intro}</p>`+guessHTML(D.q,D.opts);
  else if(U.ph==='lauf')h+=`<h3>${U.k==='lohn'?'Die Schwärme entwickeln sich':'Die Netze üben'}</h3><p>Im Bild siehst du, wie sie sich verändern. Gerechnet wird mit echten Flügen, in deinem Browser.</p><p class="mute">${{gehirn:'Von jeder Sorte üben 3 Netze',lohn:'Auf jeder Seite lernen 4 Schwärme',seite:'Auf jeder Seite üben 8 Netze'}[U.k]}. Du siehst den Durchschnitt, damit nicht der Zufall entscheidet.</p><div class="bar"><i id="vbar" style="width:0%"></i></div><p class="mute"><span id="vn">0</span> von ${U.E.total} ${U.k==='lohn'?'Generationen':'Runden'}</p>`;
  else{const R=U.R;h+=guessRes(key,D.opts,D.right)+(R.ok?D.res(R):`<p><b class="gold">Diesmal ist der Unterschied nicht deutlich.</b> Das kommt vor: Beim Lernen spielt der Zufall mit. Darum wiederholt man Versuche in der Wissenschaft. Lass ihn noch einmal laufen.</p>`)
   +`<p style="margin-bottom:4px"><b>Zuschauen:</b></p><div class="row" style="gap:6px">${D.G.map((g,i)=>`<button class="sm" data-show="${i}" style="border-color:${CO[i]};${U.w&&U.w.i===i?'background:rgba(255,255,255,.14)':''}">▶ ${g.replace(/:.*/,'')}</button>`).join('')}${U.w?'<button class="sm" id="vres">Ergebnis zeigen</button>':''}</div>`
   +(R.ok?`<p class="allt"><b>Im Alltag:</b> ${D.all}<br>${echtBtn(D.know[D.know.length-1])}</p>`:'')+`<div class="row" style="margin-top:8px">${R.ok||S.flag[key]?'<button class="go" id="vend">Verstanden</button>':''}<button class="${R.ok||S.flag[key]?'sm':'go'}" id="vneu">Noch einmal laufen lassen</button></div>`}
  s.innerHTML=h;guessBind(s,key,run);const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};on('vend',()=>{checkMis();lab()});on('vneu',run);on('vres',()=>{U.w=null;side()});
  s.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{watch(+b.dataset.show);side()})}
 function run(){U.w=null;U.E=VRUN[U.k]();U.ph='lauf';U.n=0;U.R=null;side()}
 function done(){U.R=U.E.end();U.ph='erg';const D=V[U.k],key='v_'+U.k;U.tries[U.k]=(U.tries[U.k]||0)+1;
  if(U.R.ok||U.tries[U.k]>2){const neu=!S.flag[key];S.flag[key]=1;D.know.forEach(unlock);if(neu){logb('Laborversuch: '+D.t);checkMis()}save()}side()}
 function watch(i,k=0){const o=U.E.show(i,k);U.w={...o,i,k,acc:0,wait:0}}
 /* --- Bilder --- */
 const txt=(k,t,x,y,c='#b9a8c9',al='left',f='13px')=>{k.fillStyle=c;k.textAlign=al;k.font=f+' "IBM Plex Sans",sans-serif';k.fillText(t,x,y);k.textAlign='left'};
 const pic={
  gehirn(k,w,h,t){const N=[1,4,10],cw=w/3;N.forEach((n,i)=>{const x0=cw*i+cw*.2,x1=cw*i+cw*.5,x2=cw*i+cw*.8,Y=(m,j)=>34+(h-90)*(j+.5)/m;k.lineWidth=1;
    for(let j=0;j<n;j++){for(let a=0;a<7;a++){k.strokeStyle=CO[i]+'44';k.beginPath();k.moveTo(x0,Y(7,a));k.lineTo(x1,Y(n,j));k.stroke()}for(let o=0;o<2;o++){k.strokeStyle=CO[i]+'99';k.beginPath();k.moveTo(x1,Y(n,j));k.lineTo(x2,Y(2,o));k.stroke()}}
    const dot=(x,y,r,c)=>{k.fillStyle=c;k.beginPath();k.arc(x,y,r,0,7);k.fill()};for(let a=0;a<7;a++)dot(x0,Y(7,a),4,'#f2c14e');for(let j=0;j<n;j++)dot(x1,Y(n,j),7,CO[i]);for(let o=0;o<2;o++)dot(x2,Y(2,o),5,'#f3ecf7');
    txt(k,n+(n>1?' Neuronen':' Neuron'),cw*(i+.5),h-30,CO[i],'center','600 15px')});txt(k,'links: Sensoren · Mitte: Neuronen · rechts: Steuerung',w/2,h-8,'#b9a8c9','center','12px')},
  lohn(k,w,h,t){const zy=h*.72;k.fillStyle='rgba(63,224,207,.12)';k.fillRect(0,zy,w,h-zy);k.strokeStyle='#3fe0cf';k.lineWidth=2;k.setLineDash([8,5]);k.beginPath();k.moveTo(0,zy);k.lineTo(w,zy);k.stroke();k.setLineDash([]);
   for(let i=0;i<9;i++){const x=w*(.06+.11*i),y=((t*28*(1+i%3*.3)+i*77)%(zy-14));lMet(k,x,y,9+i%3*4)}for(let i=0;i<6;i++){const x=w*(.12+.15*i),y=h*(.12+.09*(i%3))+Math.sin(t+i)*5;k.fillStyle='#3fe0cf';k.beginPath();k.moveTo(x,y-7);k.lineTo(x+5,y);k.lineTo(x,y+7);k.lineTo(x-5,y);k.fill()}
   for(let i=0;i<6;i++)lShip(k,w*(.14+.14*i),h*.62+Math.sin(t*1.3+i)*6,1,CO[i%2]);txt(k,'draußen: Erz und Gefahr',12,20,'#f3ecf7','left','600 14px');txt(k,'unter dem Schild: sicher, aber kein Erz',12,h-14,'#3fe0cf','left','600 14px')},
  seite(k,w,h,t){[0,1].forEach(i=>{const x0=w*(.25+.5*i),y0=h*.62,p=(t*.4)%1;if(i){k.strokeStyle='rgba(255,255,255,.12)';k.lineWidth=1;k.beginPath();k.moveTo(w/2,10);k.lineTo(w/2,h-10);k.stroke()}
    for(let a=0;a<12;a++){const g=a/12*6.283;k.strokeStyle='rgba(185,168,201,.25)';k.lineWidth=1;k.beginPath();k.moveTo(x0,y0);k.lineTo(x0+Math.cos(g)*h*.22,y0+Math.sin(g)*h*.22);k.stroke()}
    lShip(k,x0,y0,1.4,CO[i]);const n=Math.floor(t*.4),sd=i&&n%2,L=n%4===1?1:-1;if(sd)lMet(k,x0+L*(w*.22*(1-p)+24*p),y0,13);else lMet(k,x0,h*.12+(y0-h*.12-26)*p,13);
    txt(k,i?'B übt: oben und Seite':'A übt: nur von oben',x0,h-14,CO[i],'center','600 14px')})}};
 function curves(k,w,h){const D=V[U.k],c=D.cur(U.E.cur),mx=Math.max(.05,...c.flat())*1.08,T=U.E.total,X=i=>46+(w-64)*i/Math.max(1,T-1),Y=v=>h-34-(h-90)*v/mx;
  k.strokeStyle='rgba(255,255,255,.15)';k.lineWidth=1;k.beginPath();k.moveTo(46,Y(0));k.lineTo(w-18,Y(0));k.moveTo(46,Y(0));k.lineTo(46,50);k.stroke();txt(k,D.axis,46,24,'#f3ecf7','left','600 14px');txt(k,U.k==='lohn'?'Generationen →':'Übungsrunden →',w-18,h-10,'#b9a8c9','right');
  c.forEach((a,i)=>{k.strokeStyle=CO[i];k.lineWidth=3;k.beginPath();a.forEach((v,j)=>k[j?'lineTo':'moveTo'](X(j),Y(v)));k.stroke()});D.G.forEach((g,i)=>{k.fillStyle=CO[i];k.fillRect(w-190,44+i*19,11,11);txt(k,g,w-173,54+i*19,'#f3ecf7')})}
 function bars(k,w,h){const D=V[U.k],B=D.bars(U.R),bh=(h-20)/B.length;B.forEach((b,q)=>{const y0=14+q*bh,mx=b.n?Math.max(1,...b.v):1,rh=Math.min(B.length>1?46:84,(bh-40)/b.v.length);txt(k,b.h,16,y0+14,'#f3ecf7','left','600 15px');
   b.v.forEach((v,i)=>{const y=y0+28+i*rh,lw=Math.min(210,w*.4),bw=w-lw-90;txt(k,D.G[i],16,y+rh*.5+1,CO[i],'left',w<420?'12px':'13.5px');k.fillStyle='rgba(255,255,255,.07)';k.fillRect(lw,y+4,bw,rh-12);k.fillStyle=CO[i];k.fillRect(lw,y+4,Math.max(2,bw*v/mx),rh-12);txt(k,b.n?String(Math.round(v)):z(v),w-14,y+rh*.5+1,'#f3ecf7','right','700 16px')})})}
 function world(k,w,h,dt,t){const u=U.w,W0=u.w;u.acc+=dt;let n=0;while(u.acc>=DT&&!W0.done&&n++<5){VRUN.vIn(u.X,()=>u.shield?VRUN.shieldStep(W0):stepWorld(W0));u.acc-=DT}W0.ex=u.acc;
  if(W0.done){u.wait+=dt;if(u.wait>.7)watch(u.i,u.k+1)}
  const o=cx,v=VIEW,sc=Math.min(w/W,h/H);swapCtx(k);VIEW={sc,ox:(w-W*sc)/2,oy:(h-H*sc)/2};try{VRUN.vIn(u.X,()=>drawWorld(W0,t,U.k==='seite'?W0.ships[0]:null,true))}finally{swapCtx(o);const q=VIEW;VIEW=v;
   if(u.shield){const y=q.oy+VRUN.ZY*q.sc;k.fillStyle='rgba(63,224,207,.10)';k.fillRect(q.ox,y,W*q.sc,(H-VRUN.ZY)*q.sc);k.strokeStyle='#3fe0cf';k.lineWidth=2;k.setLineDash([8,5]);k.beginPath();k.moveTo(q.ox,y);k.lineTo(q.ox+W*q.sc,y);k.stroke();k.setLineDash([]);txt(k,'Schild',q.ox+8,y+17,'#3fe0cf','left','600 13px')}
   txt(k,V[U.k].G[u.i],q.ox+10,q.oy+20,CO[u.i],'left','700 15px')}}
 MINI.versuch={V,U,open(){const k=U.k||'gehirn';if(U.ph==='lauf'||!U.E||U.last!==k){U.ph='frage';U.R=null;U.E=null;U.w=null}U.last=k;miniShell('Laborversuch: '+V[k].t,V[k].sub,'<canvas id="mcv" style="height:min(58vh,440px)"></canvas>','');$('#mback').textContent='← Labor';$('#mback').onclick=lab;side()},
  frame(dt,t){roomBg('lab',t);const c=$('#mcv');if(!c)return;const{k,w,h}=canvasFit(c);k.clearRect(0,0,w,h);k.textBaseline='alphabetic';
   if(U.ph==='frage')pic[U.k](k,w,h,t);
   else if(U.ph==='lauf'){let fin=false;U.wt=(U.wt||0)+dt;if(U.wt>(U.E.sub?0:.07)){U.wt=0;fin=U.E.step();U.n+=1/(U.E.sub||1)}
    const b=$('#vbar');if(b){b.style.width=U.n/U.E.total*100+'%';$('#vn').textContent=Math.floor(U.n+.001)}curves(k,w,h);if(fin)done()}
   else if(U.w)world(k,w,h,dt,t);else bars(k,w,h)}};
 window.openVersuch=k=>{if(U.k!==k){U.k=k;U.E=null}go('mini:versuch')};
 /* Karte im Labor: der Versuch, der gerade dran ist, und die erledigten zum Wiederholen */
 window.versuchHTML=log=>{const cur=!log&&MIS[S.mis].v,old=Object.keys(V).filter(k=>(S.flag['v_'+k]||S.mis>MI[k])&&k!==cur);
  return(cur?`<div class="pane vcard"><div class="mute hd" style="font-size:12px;letter-spacing:.12em">AUFTRAG · LABORVERSUCH</div><h3 style="font-size:19px;margin:2px 0 4px">${V[cur].t}</h3><p style="margin:0 0 8px">${MIS[S.mis].d}</p><button class="go" data-vers="${cur}">Versuch starten</button></div>`:'')
   +(old.length&&(log||cur)?`<div class="pane" ${log?'style="margin-top:10px"':''}><h3>Laborversuche wiederholen</h3><div class="row" style="flex-wrap:wrap">${old.map(k=>`<button class="sm" data-vers="${k}">✓ ${V[k].t}</button>`).join('')}</div></div>`:'')};
})();
