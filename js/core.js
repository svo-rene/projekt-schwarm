'use strict';
/* ========= Projekt Schwarm: Kern (Simulation, Gehirne, Evolution, Spielstand) ========= */
const W=900,H=600,DT=0.05;
const MAXR=12,NIN=MAXR*2+8,NIN0=MAXR*2+4,MAXH=10,NOUT=4;
const OFF_B1=NIN*MAXH,OFF_W2=OFF_B1+MAXH,OFF_B2=OFF_W2+MAXH*NOUT,WLEN=OFF_B2+NOUT;
const PSLOT=60,PLEN=PSLOT*3,NM=17; // Morphologie: Größe, Schub, Wendigkeit, Spannweite, Pfeilung, Nase, Reichweite, Sichtwinkel, Farbe, Rumpfform, Düsenzahl, Finnen, Muster, Düsenanordnung, Feuerrhythmus, Geschosstempo, Sonderform
const KEY='schwarm-v1';
let MM=1.4;
const POPS=[6,8,12,16,24,32,40],SENS=[5,7,9,12],NEUR=[4,6,8,10],WAVES=[1,2,3,5];
const HULLS=['Pfeil','Delta','Scheibe','Zange','Doppelrumpf','Nadel','Ring','Kreisel','Sichel','Manta','Igel','Libelle','Qualle'];
/* Was eine Bauform kann (+) und was sie kostet (−). Ab Nadel sind es Sonderformen: Sie entstehen nur durch Makromutation. */
const HULLD=[['etwas kleinere Trefferfläche, schnell nach vorn','träger zur Seite'],['ausgewogen','keine besondere Stärke'],['flink zur Seite','leichter zu treffen'],['greift Kristalle aus größerem Abstand','keine besondere Schwäche'],['sieht weiter','leichter zu treffen'],
 ['schmal und schwer zu treffen, sieht weiter','träge zur Seite'],['sieht rundum','leichter zu treffen, etwas träge'],
 ['dreht sich ständig: Radar rundum und mit großer Reichweite','sieht jede Richtung nur bei jeder Umdrehung neu, also verzögert'],['rotierende Klingen zerschneiden kleine Meteoriten, Drohnen und Schüsse','Klingen brauchen Pausen, sehr kurzsichtig'],['riesige Flügel fangen Kristalle von weit her','sehr leicht zu treffen'],
 ['hält einen Treffer mehr aus und zerstört dabei mit einer Stachelwelle alles Kleine','schwer und träge'],['Flügelschlag statt Düsen: extrem wendig','zerbrechlich, jeder Treffer zerstört es, keine Schilde'],['zieht Kristalle mit ihren Fangarmen an','Schub kommt nur stoßweise']];
const SF0=.801,SFW=.0098,hullGene=h=>h===6?.965:h===5?.895:SF0+(h-6.5)*SFW; // Genwert, der eine Sonderform ergibt
const hullOf=m=>{const x=m[16]??0;return x>=.93?6:x>=.86?5:x>=SF0?Math.min(HULLS.length-1,7+Math.floor((x-SF0)/SFW)):Math.min(4,Math.floor((m[9]??.1)*5))}; // Sonderformen nur durch Makromutation
const sizeCls=m=>m[0]>=.9?'Riese':m[0]<.1?'Winzling':'';
/* Düsenanordnung: meist normal. Eine Makromutation kann sie radikal ändern. Die Auslese entscheidet, ob das ein Fehler oder ein Glücksfall ist. */
const LAYS=[{n:'normal',d:'Schub in alle Richtungen'},{n:'nur seitlich',d:'Kann kaum hoch und runter, weicht aber blitzschnell zur Seite aus'},{n:'nur vor und zurück',d:'Kann kaum zur Seite, aber schnell vor und zurück'},{n:'Turbo ohne Bremse',d:'Viel Schub, bremst aber fast gar nicht'}];
const layOf=m=>{const v=m[13];return v==null||v<.8?0:v<.87?1:v<.94?2:3};
const DRIVES=[{id:null,name:'Ionendüse'},{id:'schwenk',name:'Schwenkdüsen'},{id:'sprung',name:'Sprungantrieb'},{id:'plasma',name:'Plasmatriebwerk'}];
const DEFS=[{id:null,name:'ohne'},{id:'panzer',name:'Panzerplatten'},{id:'schild',name:'Schildgenerator'},{id:'tarn',name:'Tarnfeld'}];
const WPNS=[{id:null,name:'ohne'},{id:'laser',name:'Bordlaser'},{id:'streu',name:'Streukanone'},{id:'rakete',name:'Zielsuchrakete'},{id:'puls',name:'Pulsring'}];
const PARTS=[DRIVES,DEFS,WPNS].flatMap(l=>l.filter(o=>o.id).map(o=>o.id));
/* Medaillen je Sektor: klare Ziele zum Optimieren */
const MEDALS=[{n:'Bronze',h:3,s:.5,o:40,c:'#d08a4e'},{n:'Silber',h:6,s:.5,o:100,c:'#cfd6e6'},{n:'Gold',h:9,s:.75,o:250,c:'#f2c14e'}];
const medalOf=id=>(S.medal&&S.medal[id])||0;
const medalGoal=id=>{const m=MEDALS[medalOf(id)];return m?`${m.n}: Gefahrenstufe ${m.h}, ${m.s>=.75?'drei Viertel':'mindestens die Hälfte'} der Flotte zurück`:'Alle Medaillen geholt!'};
const SECTORS=[
 {id:'guertel',name:'Trümmergürtel',met:1,side:0,drone:0,shoot:0,boss:0,mult:1,cost:0,T:40,c1:'#2b1745',c2:'#0b0617',neb:'#6b3fa0',desc:'Hier treibt die ARKADIA. Meteoriten, Erz und bald die ersten Kaperer.'},
 {id:'nest',name:'Drohnennest',met:.85,side:0,drone:.32,shoot:0,boss:0,mult:1.6,cost:160,T:40,c1:'#3c1426',c2:'#10050b',neb:'#a03a5a',desc:'Hier bauen die Kaperer ihre Jagddrohnen. Die Drohnen lernen dazu.'},
 {id:'sturm',name:'Seitensturm',met:1,side:.5,drone:.12,shoot:0,boss:0,mult:2.2,cost:300,T:40,c1:'#0f3242',c2:'#040e15',neb:'#2a86a0',desc:'Ein Eissturm. Die Spur der Kaperer führt mitten hindurch. Meteoriten kommen von der Seite.'},
 {id:'zone',name:'Wächter-Zone',met:.75,side:.25,drone:.2,shoot:.13,boss:1,mult:3,cost:520,T:55,c1:'#42230c',c2:'#130903',neb:'#c06a28',desc:'Das Versteck der Kaperer. Schützenschiffe und am Ende der Wächter.'},
 {id:'heim',name:'Rettungsplanet',met:.55,side:.15,drone:.42,shoot:.09,boss:0,mult:3,cost:500,T:50,c1:'#0f3a34',c2:'#04100f',neb:'#2f9a78',desc:'Hier halten die Kaperer 2.400 Menschen fest. Landefähren holen sie ab. Dein Schwarm muss die Fähren beschützen.'}];
/* Rettung: Fähren fliegen vom Planeten (oben) zur ARKADIA (unten). Getroffene Fähren drehen um, niemand kommt zu Schaden. */
const HEIM=4,SEATS=150,PEOPLE=2400;
const CLS={
 ing:{name:'Ingenieurin',tag:'Regeln & Technik',eng:.65,hangar:1.25,lab:1.3,rule:1.6,desc:'Sie sollte auf dem neuen Planeten die Maschinen bauen. Bauteile kosten wenig. Schiffe, die nach ihren Regeln fliegen, holen 60 % mehr Erz. Evolution und Labor sind teurer.'},
 zue:{name:'Züchter',tag:'Evolution',eng:1.25,hangar:.6,lab:1.15,rule:1,desc:'Er war für Pflanzen und Tiere der Kolonie zuständig und kennt sich mit Vererbung aus. Hangar-Ausbauten kosten wenig. Sobald die Brutkammer läuft, ist sein Schwarm größer. Bauteile und Labor sind teurer.'},
 dat:{name:'Datenforscherin',tag:'Daten & Labor',eng:1.25,hangar:1.15,lab:.6,rule:1,desc:'Sie sollte die Messdaten der Kolonie auswerten. Laborausbauten und Holodeck-Training kosten wenig. Testwellen gibt es gratis. Bauteile, Schiffe und Hangar-Ausbauten sind teurer.'}};
const SHOP={
 brut:{room:'hangar',name:'Brutkammer',c:80,req:'kern',desc:'Baut Schiffe nach, mischt und verändert ihre Baupläne. Damit beginnt die Evolution.'},
 elite:{room:'hangar',name:'Elite-Speicher',c:90,req:'brut',desc:'Statt nur dem besten kommen die 2 besten Schiffe unverändert in die nächste Generation.'},
 cross:{room:'hangar',name:'Kreuzungslabor',c:140,req:'brut',desc:'Kinder bekommen Gene von zwei Eltern statt von einem.'},
 schwenk:{room:'eng',cat:'Antrieb',name:'Schwenkdüsen',c:90,desc:'Starker Seitenschub, schwacher Vorwärtsschub.'},
 sprung:{room:'eng',cat:'Antrieb',name:'Sprungantrieb',c:240,desc:'Kurze Teleportsprünge, dann Abklingzeit. Das Gehirn bekommt einen Sprungknopf.'},
 panzer:{room:'eng',cat:'Abwehr',name:'Panzerplatten',c:80,desc:'Hält 2 Treffer mehr aus, macht aber schwer und träge.'},
 schild:{room:'eng',cat:'Abwehr',name:'Schildgenerator',c:170,desc:'Fängt einen Treffer ab und lädt sich wieder auf.'},
 laser:{room:'eng',cat:'Waffe',name:'Bordlaser',c:110,desc:'Schießt Meteoriten und Drohnen ab. Trümmer enthalten Erz.'},
 streu:{room:'eng',cat:'Waffe',name:'Streukanone',c:220,req:'laser',desc:'Drei Schüsse im Fächer, kurze Reichweite, viel Schaden.'},
 rakete:{room:'eng',cat:'Waffe',name:'Zielsuchrakete',c:260,req:'laser',desc:'Langsame Rakete, die selbst ihr Ziel sucht. Doppelter Schaden, lange Nachladezeit.'},
 puls:{room:'eng',cat:'Waffe',name:'Pulsring',c:200,desc:'Ein Energiering rund ums Schiff zerstört alles Kleine in der Nähe. Eine Waffe zur Verteidigung.'},
 plasma:{room:'eng',cat:'Antrieb',name:'Plasmatriebwerk',c:180,desc:'Sehr viel Schub, aber das Schiff bremst schlecht und schießt über das Ziel hinaus.'},
 tarn:{room:'eng',cat:'Abwehr',name:'Tarnfeld',c:190,desc:'Immer wieder kurz unsichtbar: Drohnen, Schützen und Bosse verlieren das Schiff aus den Augen. Meteoriten treffen trotzdem.'},
 kern:{room:'lab',name:'Lernkern',c:60,desc:'Ein neuronales Netz, das aus deinen eigenen Flügen lernt. Überwachtes Lernen: Es macht nach, was du vormachst.'},
 holo:{room:'lab',name:'Holodeck',c:100,req:'brut',desc:'Trainiert den Schwarm in Simulationen: schnell, ohne Verluste, aber ohne Erz.'},
 val:{room:'lab',name:'Testwellen',c:70,req:'holo',desc:'Prüft den Champion nach jedem Training an Wellen, die er nie gesehen hat.'},
 reward:{room:'lab',name:'Belohnungsregler',c:60,req:'brut',desc:'Lege fest, wofür die Evolution belohnt: Überleben, Erz oder Abschüsse.'},
 fpanz:{room:'heim',name:'Panzerung für die Fähren',c:500,req:'sec4',desc:'Jede Fähre hält 5 statt 3 Treffer aus.'},
 fstaf:{room:'heim',name:'Zweite Fährstaffel',c:800,req:'sec4',desc:'6 statt 4 Fähren pro Einsatz. So holst du mehr Menschen auf einmal.'},
 rund:{room:'lab',name:'Rundumsicht',c:200,req:'brut',desc:'Sensorstrahlen dürfen bis zu 360° abdecken statt nur nach vorn.'},
 rollen:{room:'lab',name:'Rollenteilung',c:170,req:'brut',desc:'Der Schwarm teilt sich in Sammler und Jäger. Jede Rolle wird anders belohnt und nur mit ihresgleichen gekreuzt.'}};
const TIERS={
 pop:{room:'hangar',name:'Schwarmgröße',c:70,max:6,req:'brut',vals:POPS,unit:' Schiffe'},
 sens:{room:'lab',name:'Sensorstrahlen',c:55,max:3,req:'brut',vals:SENS,unit:' Strahlen'},
 neur:{room:'lab',name:'Neuronen',c:50,max:3,req:'brut',vals:NEUR,unit:' Neuronen'},
 waves:{room:'lab',name:'Trainingswellen',c:45,max:3,req:'holo',vals:WAVES,unit:' Wellen'},
 reaktor:{room:'eng',name:'Reaktor',c:45,max:5,vals:[0,8,16,24,32,40],unit:' % Schub'},
 magnet:{room:'eng',name:'Erzmagnet',c:40,max:4,vals:[0,1,2,3,4],unit:' Stufe'}};

/* ---------- Bauteil-Ausbau: jedes gekaufte Bauteil hat 3 Ausbaustufen ---------- */
const MODMAX=3;
const MODUP={
 schwenk:['Seitenschub +18 %','Seitenschub +18 %, Vorwärtsschub +12 %','Seitenschub +18 %, Vorwärtsschub +12 %'],
 sprung:['Abklingzeit −20 %','Abklingzeit −20 %, Sprungweite +15 %','Abklingzeit −20 %, Sprungweite +15 %'],
 plasma:['Bremst 20 % besser','Bremst 20 % besser, Schub +6 %','Bremst 20 % besser, Schub +6 %'],
 panzer:['Leichter: −25 % Zusatzgewicht','Leichter: −25 % Zusatzgewicht','Noch ein Treffer mehr'],
 schild:['Lädt 18 % schneller','Lädt 18 % schneller','Lädt 18 % schneller'],
 tarn:['Länger unsichtbar: +0,6 s','Länger unsichtbar: +0,6 s','Länger unsichtbar: +0,6 s'],
 laser:['Feuert 12 % schneller','Feuert 12 % schneller, Reichweite +15 %','Doppelter Schaden'],
 streu:['Feuert 12 % schneller','Fünf statt drei Schüsse','Reichweite +30 %'],
 rakete:['Lädt 15 % schneller','Dreifacher Schaden','Lädt 15 % schneller, fliegt weiter'],
 puls:['Ring 25 % größer','Lädt 15 % schneller','Ring 25 % größer']};
const ML=k=>(S&&S.mod&&S.mod[k])||0;
function fcdK(wpn){const L=wpn?ML(WPNS[wpn].id):0;return wpn===1?1-.12*Math.min(2,L):wpn===2?(L>=1?.88:1):wpn===3?(L>=1?.85:1)*(L>=3?.85:1):wpn===4?(L>=2?.85:1):1}
const modCost=k=>Math.round(SHOP[k].c*(.7+.5*ML(k))*(S.cls?(CLS[S.cls].eng||1):1));
/* ---------- Gefahrenstufe: alles wird mit jeder Stufe dichter, schneller und feindlicher ---------- */
let SCN='hub'; // aktuelle Szene; steht hier, weil Mausereignisse schon beim Laden danach fragen
const HEATMAX=15,HEATPRE=3;
const heatK=h=>({met:1+h*.14,spd:1+h*.045,side:Math.max(0,h-1)*.05,shoot:Math.max(0,h-1)*.022,drone:Math.max(0,h-3)*.03,esc:Math.min(.85,h*.09),escN:1+Math.floor(h/5),ore:1+h*.06});
const ROLES=['Sammler','Jäger'];
/* Rollen verändern die Belohnung: Sammler zählen Erz mehr, Jäger Abschüsse */
function rwRole(rw,role){return role===1?{surv:rw.surv*.8,ore:rw.ore*.3,kill:rw.kill*1.8+(rw.kill>0?.3:0)}:{surv:rw.surv,ore:rw.ore*1.6,kill:rw.kill*.3}}
const nJaeger=()=>clamp(Math.round(popSize()*(S.roleJ??1/3)),0,popSize());

/* ---------- Hilfen ---------- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r=Math.random){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r())}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const SYL=['Zi','Ko','Ra','Mi','Lu','No','Ve','Ta','Xo','Pe','Ju','Ba','Fi','Se','Do','Ky','Al','Ri','Vo','Ne','Qu','Hu','Ga','Ol'];
const SYL2=['bo','ra','x','no','li','ta','mo','ri','va','ko','dur','nix','pi','sa','ron','fu','zel','mir','kan'];
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const BADN=['Sex','Hura','Hux'];const famName=()=>{let n;do n=pick(SYL)+pick(SYL2);while(BADN.includes(n));return n}; // keine peinlichen Namen im Klassenzimmer
const shipName=g=>g.fam+' '+(g.n<=20?ROM[g.n-1]:g.n)+(g.n>1&&g.id?'-'+'abcdefghjkmnpqrstuvwxyz'[g.id%23]:''); // Geschwister unterscheidbar

/* ---------- Spielstand ---------- */
let S=null;
function fresh(){return{v:1,ore:0,cls:null,gen:0,sector:0,lv:{pop:0,sens:0,neur:0,waves:0,reaktor:0,magnet:0},own:{},brain:'regel',
 rules:{dodge:.25,str:.5,ore:1,home:0,fire:1},rw:{surv:1,ore:1,kill:.7},mut:.05,pop:[],hist:[],mis:0,know:{},log:[],
 ruleShips:1,pilotOn:true,pods:3,over:false,ruleRuns:0,medal:{},breed:{dir:{},lock:{},k:.4},fav:null,brief:true,lastSet:null,wahl:null,wahlLast:null,wahlOn:true,mine:null,netW:null,heat:{},anc:{},champs:[],perk:{thrust:0,range:0,magnet:0,regen:0,fire:0},next:{},calib:0,mod:{},heatMax:{},autoHeat:true,roleJ:1/3,flag:{v2:1},stats:{runs:0,best:0,oreTotal:0},enemy:null,seen:{},lastLin:null,last:null}}
const has=k=>!!(S.own&&S.own[k]);
const K=room=>S.cls?(CLS[S.cls][room]||1):1;
const popSize=()=>has('brut')?POPS[S.lv.pop]:(S.ruleShips||1);
const MAXFLEET=4,shipCost=n=>Math.round([0,18,36,60][n]*K('hangar')); // Schiffe vor der Brutkammer einzeln kaufen
const brName=br=>({pilot:'Du steuerst',regel:'Regeln',netz:'Lernnetz',plan:'Flugplan'})[br]||br;
const nRays=()=>S.xr||SENS[S.lv.sens]; // xr, xh: nur in Laborversuchen gesetzt (js/versuch.js)
const nHid=()=>S.xh||NEUR[S.lv.neur];
const nWaves=()=>WAVES[S.lv.waves];
const costOf=k=>SHOP[k]?Math.round(SHOP[k].c*K(SHOP[k].room)):Math.round(TIERS[k].c*K(TIERS[k].room)*Math.pow(1.7,S.lv[k]));
const holoCost=()=>Math.max(1,Math.round(popSize()*nWaves()/10*K('lab')));
const optOK=(list,i)=>i===0||has(list[i].id);
function randOpt(list,r=Math.random){const ok=list.map((o,i)=>i).filter(i=>optOK(list,i));return pick(ok,r)}

/* ---------- Genome ---------- */
let UID=1;
function newGenome(r=Math.random,standard=false){
 const g={id:UID++,par:[],fam:famName(),n:1,born:S?S.gen:0,m:new Float32Array(NM),d:[0,0,0],w:new Float32Array(WLEN),p:new Float32Array(PLEN)};
 for(let i=0;i<NM;i++)g.m[i]=standard?.5:.2+.6*r();g.m[13]=standard?.3:r()*.8;g.m[16]=standard?0:r()*.8;
 g.m[8]=r();if(standard){g.m[9]=.1;g.m[10]=.2;g.m[11]=.5;g.m[12]=.2}else{g.m[9]=r();g.m[10]=r();g.m[11]=r();g.m[12]=r()}
 for(let i=0;i<WLEN;i++)g.w[i]=gauss(r)*.3;
 for(let i=0;i<PLEN;i++)g.p[i]=(r()*2-1)*.6;
 if(!standard)g.d=[randOpt(DRIVES,r),randOpt(DEFS,r),randOpt(WPNS,r)];
 else g.d=[0,0,has('laser')?1:0];
 return g}
function cloneG(g){return{id:UID++,par:[g.id],fam:g.fam,n:g.n+1,born:S.gen,m:Float32Array.from(g.m),d:g.d.slice(),w:Float32Array.from(g.w),p:Float32Array.from(g.p),role:g.role||0}}
const cloneRl=rl=>({...(rl||S.rules)});
function gToJ(g){const r=a=>Array.from(a,v=>Math.round(v*1000)/1000);const o={id:g.id,par:g.par||[],fam:g.fam,n:g.n,born:g.born,m:r(g.m),d:g.d,w:r(g.w),p:r(g.p)};if(g.br)o.br=g.br;if(g.rl)o.rl=g.rl;if(g.role)o.role=g.role;if(g.pk)o.pk=1;return o}
function padM(a){const m=new Float32Array(NM);for(let i=0;i<NM;i++)m[i]=a[i]??(i===9?Math.random()*.4:i===13||i===16?Math.random()*.8:i===14||i===15?.5:Math.random());return m}
function migW(a){if(a.length===WLEN)return Float32Array.from(a);const w=new Float32Array(WLEN),o1=NIN0*MAXH; // altes Layout ohne Kompass-Eingänge
 for(let j=0;j<MAXH;j++)for(let i=0;i<NIN0;i++)w[j*NIN+i]=a[j*NIN0+i]||0;for(let k=0;k<WLEN-OFF_B1;k++)w[OFF_B1+k]=a[o1+k]||0;w.mig=1;return w}
function jToG(j){const w=migW(j.w),g={id:j.id,par:j.par||[],fam:j.fam,n:j.n,born:j.born||0,m:padM(j.m),d:j.d.slice(),w,p:Float32Array.from(j.p)};if(w.mig)g.mig=1;if(j.br)g.br=j.br;if(j.rl)g.rl=j.rl;if(j.role)g.role=j.role;if(j.pk)g.pk=1;return g}
function ensurePop(){const N=popSize();while(S.pop.length<N){const src=S.pop.length&&has('brut')?S.pop[Math.floor(Math.random()*Math.min(4,S.pop.length))]:null;
  if(src){const c=cloneG(src);mutateG(c,.25);S.pop.push(c)}else{const g=newGenome(Math.random,!has('brut'));if(!has('brut')){const prev=S.pop[S.pop.length-1];g.br='regel';g.rl=cloneRl(prev&&prev.rl)}S.pop.push(g)}}
 if(S.pop.length>N)S.pop.length=N}

/* aktive Gewichte (abhängig von Strahlen und Neuronen) */
let _act={k:'',v:null};
function activeIdx(){const nr=nRays(),nh=nHid(),k=nr+'_'+nh;if(_act.k===k)return _act.v;
 const ins=[];for(let i=0;i<nr;i++)ins.push(i,MAXR+i);for(let i=0;i<8;i++)ins.push(2*MAXR+i);
 const v=[];for(let j=0;j<nh;j++){for(const i of ins)v.push(j*NIN+i);v.push(OFF_B1+j);for(let k2=0;k2<NOUT;k2++)v.push(OFF_W2+k2*MAXH+j)}
 for(let k2=0;k2<NOUT;k2++)v.push(OFF_B2+k2);_act={k,v};return v}

/* Züchtung: gesperrte Gene mutieren nicht. 13 = Düsen, 16 = Sonderform, 'p0'..'p2' = Antrieb, Abwehr, Waffe */
const isLocked=k=>!!(S&&S.breed&&S.breed.lock&&S.breed.lock[k]);
function mutateG(g,rate){
 let n=0;const sig=.5;
 if(S.brain==='plan'){for(let i=0;i<PLEN;i++)if(Math.random()<rate*.3){g.p[i]=clamp(g.p[i]+gauss()*sig,-1,1);n++}
  if(!n){const i=Math.floor(Math.random()*PLEN);g.p[i]=clamp(g.p[i]+gauss()*sig,-1,1);n++}}
 else{const act=activeIdx();for(const i of act)if(Math.random()<rate){g.w[i]=clamp(g.w[i]+gauss()*sig,-4,4);n++}
  if(!n){const i=pick(act);g.w[i]=clamp(g.w[i]+gauss()*sig,-4,4);n++}}
 // Makromutation: selten, aber heftig. Die Düsenanordnung springt auf einen ganz anderen Bauplan.
 let mm=0;if(!isLocked(13)&&Math.random()<rate*2){g.m[13]=Math.random()<.5?Math.random()*.8:.8+Math.random()*.2;mm+=3}
 // Weitere Sprünge: Riese oder Winzling, extremer Schub, Dauerfeuer oder Einzelschuss, schnelle oder langsame Geschosse
 if(Math.random()<rate*.8){const i=pick([0,1,14,15]),q=Math.random();if(!isLocked(i)){g.m[i]=q<.5?q*.2:.88+(q-.5)*.24;mm+=3}}
 if(!isLocked(16)&&Math.random()<rate*.9){g.m[16]=Math.random()<.4?Math.random()*.8:hullGene(5+Math.floor(Math.random()*(HULLS.length-5)));mm+=3}
 for(let i=0;i<NM;i++)if(i!==13&&i!==16&&!isLocked(i)&&Math.random()<rate*1.2){g.m[i]=i===8?(g.m[i]+gauss()*.12+1)%1:clamp(g.m[i]+gauss()*(i>=9?.3:.14),0,1);mm++}
 for(const i of[10,11,12])if(!isLocked(9)&&Math.random()<.15){g.m[i]=Math.random();mm++} // Düsen, Finnen, Muster springen öfter
 const lists=[DRIVES,DEFS,WPNS];for(let k=0;k<3;k++)if(!isLocked('p'+k)&&Math.random()<rate*.6){const o=randOpt(lists[k]);if(o!==g.d[k]){g.d[k]=o;mm++}}
 return n+mm}

/* ---------- Körper aus Genen ---------- */
function body(g){
 const m=g.m,drive=optOK(DRIVES,g.d[0])?g.d[0]:0,def=optOK(DEFS,g.d[1])?g.d[1]:0,wpn=optOK(WPNS,g.d[2])?g.d[2]:0;
 const size=m[0],span=m[3],r=size<.1?4.5+25*size:7+7*size+(size>.9?(size-.9)*80:0); // Riesen und Winzlinge an den Rändern
 const hull=hullOf(m);
 const mass=.7+.6*size+(def===1?.4*(1-.25*Math.min(2,ML('panzer'))):def===2?.15:def===3?.1:0)+(wpn===1?.08:wpn===2?.16:wpn===3?.18:wpn===4?.12:0);
 const mass2=mass*(size>.9?1+(size-.9)*7:1); // Riesen sind schwer und träge
 const A=(500+560*m[1])*(1+.08*(S.lv.reaktor+S.perk.thrust))/mass2;
 let ax=A*(.85+.3*span),ay=A*(1.1-.2*span),drag=2.2+3*m[2];
 if(drive===1){const L=ML('schwenk');ax*=1.45*(1+.18*L);ay*=.62*(1+.12*Math.max(0,L-1))}else if(drive===2){ax*=.85;ay*=.85}else if(drive===3){const L=ML('plasma');ax*=1.35*(1+.06*Math.max(0,L-1));ay*=1.35*(1+.06*Math.max(0,L-1));drag*=.6+.12*L}
 // Rumpfform: kleine Vor- und Nachteile
 const lay=layOf(m);if(lay===1){ay*=.12;ax*=1.4}else if(lay===2){ax*=.12;ay*=1.4}else if(lay===3){ax*=1.3;ay*=1.3;drag*=.35}
 let hitK=1,rangeK=1,pickK=0;
 if(hull===0){ay*=1.1;ax*=.92;hitK=.92}else if(hull===2){ax*=1.1;ay*=.94;hitK=1.06}else if(hull===3){pickK=5}else if(hull===4){rangeK=1.12;hitK=1.08}else if(hull===5){hitK=.72;ay*=1.15;ax*=.85;rangeK=1.08}else if(hull===6){hitK=1.12;ax*=.95;ay*=.95}
 else if(hull===7){rangeK=1.35;ax*=1.15;ay*=1.15}else if(hull===8){rangeK=.6;hitK=1.1}else if(hull===9){pickK=26;hitK=1.15;drag*=.85}else if(hull===10){ax*=.5;ay*=.5;hitK=1.3}else if(hull===11){ax*=1.45;ay*=1.45;drag*=1.3;hitK=.9}else if(hull===12){pickK=4}
 rangeK*=.85+.35*size; // große Schiffe tragen größere Sensoren
 const fk=m[14]??.5,vk=m[15]??.5,spK=.6+.8*vk,lfK=(1.175-.35*vk)/spK;
 const range=(90+190*m[6])*(1+.1*S.perk.range+S.calib)*rangeK;
 const maxS=has('rund')||hull===6||hull===7?Math.PI*2:Math.PI,spread=Math.min(maxS,.7+(maxS-.7)*m[7]+(hull===6?.9:hull===7?9:0));
 const nr=nRays(),full=spread>=Math.PI*2-.02,step=nr>1?(full?spread/nr:spread/(nr-1)):0,a0=-Math.PI/2-(nr>1&&!full?spread/2:0);
 const cx=new Float32Array(nr),cy=new Float32Array(nr),ang=new Float32Array(nr);for(let i=0;i<nr;i++){const a=a0+step*i;ang[i]=a;cx[i]=Math.cos(a);cy[i]=Math.sin(a)}const half=nr>1?step/2:Math.min(.6,spread/2);
 return{lay,r,hit:r*(.72+.35*span)*.7*hitK,mass,ax,ay,drag,range,spread,nr,cx,cy,ang,half,drive,def,wpn,hull,
  hp:hull===11?1:1+(def===1?2+(ML('panzer')>=3?1:0):0)+(size>.75?1:0)+(hull===10?1:0),dK:.5+fk,spK,lfK,shield:def===2&&hull!==11,shT:6*(1-.12*S.perk.regen)*(1-.18*ML('schild')),
  bcdT:2.2*(1-.2*ML('sprung')),blink:85*(1+.15*Math.max(0,ML('sprung')-1)),ckOn:2.2+.6*ML('tarn'),
  wL:wpn?ML(WPNS[wpn].id):0,
  fcd:[.45,.45,.8,1.4,2.2][wpn]*(1-.1*S.perk.fire)*fcdK(wpn)*(.5+fk),pick:Math.min(r,14)+9+pickK+7*(S.lv.magnet+S.perk.magnet),hue:Math.round(m[8]*360)}}

/* ---------- Welt ---------- */
function makeWorld(seed,secIdx,genomes,opt={}){
 const sec=SECTORS[secIdx],strm=k=>mulberry(seed*7919+secIdx*131+17+k*104729),rng=strm(0);
 // Jede Sorte hat ihre eigene Zufallsfolge. So fallen in derselben Welle immer dieselben Meteoriten, egal wer mitfliegt und was abgeschossen wird.
 const w={seed,sec,secIdx,rng,rM:strm(1),rO:strm(2),rD:strm(3),rS:strm(4),rX:strm(5),t:0,T:opt.T||sec.T,brain:opt.brain||S.brain,mode:opt.mode||'real',haz:[],ore:[],shots:[],fx:[],ships:[],
  acc:{met:.6,ore:0,dr:0,sh:0},easy:opt.easy||1,boss:null,bossDone:false,shieldAll:0,done:false,kills:0,ev:[],rw:opt.rw||(has('reward')?{...S.rw}:{surv:1,ore:1,kill:.7}),
  edmg:{dr:[0,0,0,0,0,0],drn:[0,0,0,0,0,0],sh:[0,0,0,0,0,0],shn:[0,0,0,0,0,0]},side:opt.side,render:!!opt.render,noBoss:!!opt.noBoss,roles:has('rollen')&&!opt.rw,scan:has('scan')&&(sec.id!=='sturm'||!!S.flag.drift),heat:Math.min(HEATMAX,opt.heat??((S.heat&&S.heat[sec.id])||0))};w.hk=heatK(w.heat);
 const n=genomes.length,gap=Math.min(30,(W-160)/Math.max(1,n));
 genomes.forEach((g,i)=>{const b=body(g);
  w.ships.push({g,b,i,x:(opt.brain||S.brain)==='plan'?W/2+(g.m[8]-.5)*200:(n<4?W/2+(i-(n-1)/2)*120:80+(W-160)*(i+.5)/n),y:H-24-g.m[0]*20,vx:0,vy:-80,alive:true,hp:b.hp,sh:b.shield?1:0,shc:0,inv:0,cd:0,bcd:0,ore:0,kills:0,tAlive:0,
   out:new Float32Array(NOUT),inp:new Float32Array(NIN),ray:new Float32Array(b.nr),edge:0,br:!has('brut')&&g.br||null})});
 // Selbst fliegen: vor der Brutkammer ist es Schiff 1, danach ein eigenes Schiff zusätzlich zum Schwarm
 if(opt.pilot){if(!has('brut')&&w.ships[0]){w.ships[0].br='pilot';w.ships[0].mine=true}
  else if(opt.mine){const b=body(opt.mine);w.ships.push({g:opt.mine,b,i:n,x:W/2,y:H-30,vx:0,vy:-80,alive:true,hp:b.hp+1,sh:b.shield?1:0,shc:0,inv:0,cd:0,bcd:0,ore:0,kills:0,tAlive:0,
   out:new Float32Array(NOUT),inp:new Float32Array(NIN),ray:new Float32Array(b.nr),edge:0,br:'pilot',mine:true,extra:true})}}
 if(sec.id==='heim'){const n=has('fstaf')?6:4;w.landed=0;w.final=(S.resc||0)>=PEOPLE-900&&!S.flag.heim; // Zum Schluss stellt sich das Flaggschiff in den Weg
  w.fer=Array.from({length:n},(_,i)=>{const x0=W*(.18+.64*rng());return{i,x0,x:x0,y:-40,vx:0,vy:40,t0:2.5+i*(w.T-20)/(n-1),hp:has('fpanz')?5:3,st:0,inv:0}})}
 w.jam=S.jam&&S.jam.sec===secIdx&&S.jam.runs>0?S.jam.k:1;if(w.jam<1&&sec.id!=='zone')w.noBoss=true; // KOBIs Störsender hält Bosse fern. Der Wächter muss besiegt werden, er verliert nur die halbe Panzerung
 w.rec=opt.pilot?[]:null;
 for(let k=0;k<3;k++){spawnMet(w);w.haz[w.haz.length-1].y=-40-rng()*200}
 return w}
function spawnMet(w){const r=w.rM,s=w.sec,rad=9+r()*r()*28,sp=w.hk.spd;let x,y,vx,vy;
 const side=w.side??Math.min(.6,s.side+w.hk.side);if(side&&r()<side){const L=r()<.5;x=L?-rad:W+rad;y=90+r()*(H-110);vx=(L?1:-1)*(80+r()*90);vy=(r()-.3)*40}
 else{x=r()*W;y=-rad;vx=(r()-.5)*40;vy=85+r()*110;if(r()<Math.min(.55,w.heat*.07)){const L=x<W/2;vx=(L?1:-1)*(70+r()*80);vy*=.8}}
 vx*=sp;vy*=sp;
 const pts=[];const nP=7+Math.floor(r()*4);for(let i=0;i<nP;i++)pts.push(.75+r()*.35);
 w.haz.push({k:'met',x,y,vx,vy,r:rad,hp:Math.ceil(rad/11),rot:r()*6,vr:(r()-.5)*2,pts})}
function spawnOre(w){const r=w.rO;const gold=r()<.14,x=clamp(W/2+gauss(r)*W/5,30,W-30),vx=(r()-.5)*16,vy=(60+r()*45)*(1+w.heat*.03);w.ore.push({x,y:-10,vx,vy,gold,v:gold?(has('raff')?5:1):1,ph:r()*6});
 // Bewachtes Erz: ab höheren Stufen fliegt das Erz in einem Ring aus kleinen Meteoriten. Wer es holen will, muss genau fliegen.
 if(r()<w.hk.esc){const n=w.hk.escN+(gold?1:0),a0=r()*6.28;for(let i=0;i<n;i++){const a=a0+i/n*6.28,d=34+r()*12,rad=7+r()*5;
  w.haz.push({k:'met',x:x+Math.cos(a)*d,y:-10+Math.sin(a)*d,vx:vx+Math.cos(a+1.57)*25,vy,r:rad,hp:1,rot:r()*6,vr:(r()-.5)*3,pts:[1,.85,.95,.8,1,.9,.88],esc:1})}}}
function egen(type){const e=S.enemy&&S.enemy[type];return e||null}
function spawnDrone(w,x,y){const r=w.rD,gi=Math.floor(r()*6),ge=egen('dr')?S.enemy.dr[gi]:[.3,.3,.3];
 w.haz.push({k:'dr',x:x??60+r()*(W-120),y:y??-12,vx:0,vy:60,r:9,hp:2,gi,gen:ge,life:16});w.edmg.drn[gi]++}
function spawnShooter(w){const r=w.rS,gi=Math.floor(r()*6),ge=egen('sh')?S.enemy.sh[gi]:[.3,.3,.3];
 w.haz.push({k:'sh',x:80+r()*(W-160),y:-20,vx:(r()<.5?-1:1)*(40+40*ge[0]),vy:70,ty:50+r()*120,r:14,hp:4+Math.floor(w.heat/6),gi,gen:ge,cd:1.2+r()});w.edmg.shn[gi]++}
/* Bosse: jeder Sektor hat einen Miniboss, die gefährlichen Sektoren zusätzlich einen Endboss */
const BOSSES={guertel:{mini:['brocken',16]},nest:{mini:['brut',13],boss:['koenigin',22]},sturm:{mini:['komet',13],boss:['auge',22]},zone:{mini:['kreuzer',14],boss:['waechter',25]},heim:{boss:['flagg',18]}};
const BNAME={brocken:'Riesenbrocken',brut:'Brutdrohne',komet:'Eiskomet',kreuzer:'Kanonenkreuzer',koenigin:'Schwarmkönigin',auge:'Sturmauge',waechter:'Wächter',flagg:'Flaggschiff'};
const bossK=w=>1+Math.max(0,w.ships.length-4)/12; // Bosse wachsen mit der Schwarmgröße
function spawnMini(w,type){const r=w.rng;let h;
 if(type==='brocken'){const pts=[];for(let i=0;i<12;i++)pts.push(.8+r()*.25);h={k:'mini',mt:type,x:180+r()*(W-360),y:-50,vx:(r()-.5)*20,vy:26,r:40,hp:10,rot:0,vr:.3,pts}}
 else if(type==='brut')h={k:'mini',mt:type,x:W/2,y:-30,vx:70,vy:50,ty:120,r:22,hp:10,cd:2,ph:0};
 else if(type==='komet'){const L=r()<.5;h={k:'mini',mt:type,x:L?-40:W+40,y:180+r()*160,vx:(L?1:-1)*115,vy:0,r:24,hp:8,cd:.3}}
 else h={k:'mini',mt:'kreuzer',x:W/2,y:-30,vx:60,vy:60,ty:90,r:24,hp:14,cd:1.5};
 h.hp=Math.round(h.hp*bossK(w));h.big=1;h.max=h.hp;h.name=BNAME[h.mt];w.haz.push(h);w.ev.push({k:'mini',n:h.name})}
function spawnBoss(w,type='waechter'){let h;
 if(type==='koenigin')h={k:'boss',bt:type,x:W/2,y:-60,vx:0,vy:40,r:40,hp:40,cd:2.5,dcd:2,ph:0};
 else if(type==='auge')h={k:'boss',bt:type,x:W/2,y:-60,vx:0,vy:40,r:44,hp:45,cd:1.5,dcd:3,ph:0};
 else h={k:'boss',bt:type,x:W/2,y:-60,vx:0,vy:40,r:52,hp:60,cd:2,dcd:4,ph:0};
 h.hp=Math.round(h.hp*bossK(w)*(w.jam<1?.5:1));h.big=1;h.max=h.hp;h.name=BNAME[h.bt];w.boss=h;w.bossName=h.name;w.haz.push(h);w.ev.push({k:'boss',n:h.name})}
/* Fähren: st 0 wartet, 1 fliegt, 2 dreht um, 3 gelandet, 4 weg */
function ferStep(w){for(const f of w.fer){if(f.st===0){if(w.t>=f.t0)f.st=1;continue}if(f.st>2)continue;
  if(f.st===2){f.y-=85*DT;f.vx=0;f.vy=-85;if(f.y<-50)f.st=4;continue}
  const ox=f.x,p=clamp(f.y/(H-30),0,1);f.y+=40*DT;f.vy=40;f.x=f.x0+(W/2-f.x0)*p*p*(3-2*p)+Math.sin(w.t*.7+f.i*2)*26*(1-p);f.vx=(f.x-ox)/DT;f.inv-=DT;
  if(f.y>=H-24){f.st=3;w.landed++;f.tl=w.t;continue}
  if(f.inv<=0&&w.shieldAll<=0&&f.y>0)for(const h of w.haz){if(h.dead||h.big||h.k==='sh')continue;const dx=h.x-f.x,dy=h.y-f.y,rr=15+h.r*.8;if(dx*dx+dy*dy<rr*rr){h.dead=1;f.hp--;f.inv=.5;
   w.fx.push({k:'boom',x:h.x,y:h.y,t:0,r:h.r,hk:h.k});if(h.k==='dr')w.edmg.dr[h.gi]++;if(f.hp<=0){f.st=2;w.ev.push({k:'ferback'})}break}}}}
const nearFer=(w,h,d)=>w.fer.some(f=>f.st===1&&(f.x-h.x)**2+(f.y-h.y)**2<d*d);
function bossStep(w,h,r){
 if(h.k==='mini'){
  if(h.mt==='brocken'){h.x+=h.vx*DT;h.y+=h.vy*DT;h.rot+=h.vr*DT}
  else if(h.mt==='brut'){h.ph+=DT;if(h.y<h.ty)h.y+=h.vy*DT;h.x+=h.vx*DT;if(h.x<60||h.x>W-60)h.vx*=-1;h.cd-=DT;if(h.cd<=0&&h.y>0){spawnDrone(w,h.x,h.y+16);h.cd=3.2}}
  else if(h.mt==='komet'){h.x+=h.vx*DT;h.cd-=DT;if(h.cd<=0){h.cd=.45;w.haz.push({k:'met',x:h.x-Math.sign(h.vx)*20,y:h.y,vx:h.vx*.1+(r()-.5)*30,vy:60+r()*60,r:7,hp:1,rot:0,vr:2,pts:[1,.8,1,.9,.85,1,.9]})}if(h.x<-60||h.x>W+60)h.dead=1}
  else{if(h.y<h.ty)h.y+=h.vy*DT;h.x+=h.vx*DT;if(h.x<60||h.x>W-60)h.vx*=-1;h.cd-=DT;
   if(h.cd<=0&&h.y>0){const t=nearestShip(w,h.x,h.y);if(t)for(const k of[-.25,0,.25]){const a=Math.atan2(t.y-h.y,t.x-h.x)+k;w.haz.push({k:'eb',x:h.x,y:h.y+14,vx:Math.cos(a)*170,vy:Math.sin(a)*170,r:4.5,hp:99})}h.cd=2.2}}
  return}
 h.ph+=DT;h.cd-=DT;h.dcd-=DT;
 if(!h.arr){h.y+=h.vy*DT;if(h.y>=95)h.arr=1}
 if(h.bt==='waechter'||h.bt==='flagg'){h.x=W/2+Math.sin(h.ph*.6)*260;
  if(h.cd<=0){const tg=nearestShip(w,h.x,h.y);if(tg){for(let k=-2;k<=2;k++){const a=Math.atan2(tg.y-h.y,tg.x-h.x)+k*.22;w.haz.push({k:'eb',x:h.x,y:h.y+30,vx:Math.cos(a)*190,vy:Math.sin(a)*190,r:5,hp:99})}}h.cd=1.7}
  if(h.dcd<=0){spawnDrone(w,h.x-40,h.y+20);spawnDrone(w,h.x+40,h.y+20);h.dcd=4.5}}
 else if(h.bt==='koenigin'){h.x=W/2+Math.sin(h.ph*.5)*280;if(h.arr)h.y=95+Math.sin(h.ph)*25;
  if(h.dcd<=0){for(let k=0;k<4;k++){const a=k/4*Math.PI*2+h.ph;spawnDrone(w,h.x+Math.cos(a)*50,h.y+Math.sin(a)*40)}h.dcd=5.5}
  if(h.cd<=0){const tg=nearestShip(w,h.x,h.y);if(tg)for(const k of[-.18,0,.18]){const a=Math.atan2(tg.y-h.y,tg.x-h.x)+k;w.haz.push({k:'eb',x:h.x,y:h.y+20,vx:Math.cos(a)*180,vy:Math.sin(a)*180,r:5,hp:99})}h.cd=2.4}}
 else{h.x=W/2+Math.sin(h.ph*.35)*150;
  if(h.arr)for(const s of w.ships){if(!s.alive)continue;const dx=h.x-s.x,dy=h.y-s.y,d=Math.hypot(dx,dy)||1;if(d<330){const f=170*(1-d/330);s.vx+=dx/d*f*DT;s.vy+=dy/d*f*DT}}
  if(h.cd<=0){for(const L of[true,false]){const rad=10+r()*14;w.haz.push({k:'met',x:L?-rad:W+rad,y:150+r()*(H*.5),vx:(L?1:-1)*(110+r()*80),vy:(r()-.3)*40,r:rad,hp:Math.ceil(rad/11),rot:0,vr:1,pts:[1,.85,.95,.8,1,.9,.88]})}h.cd=1.6}
  if(h.dcd<=0){for(let k=-3;k<=3;k++){const a=Math.PI/2+k*.25+Math.sin(h.ph)*.3;w.haz.push({k:'eb',x:h.x,y:h.y+24,vx:Math.cos(a)*165,vy:Math.sin(a)*165,r:5,hp:99})}h.dcd=3.6}}}
function target(w,s){let b=null,bd=1e12;for(const h of w.haz){if(h.dead||h.k==='eb'||h.y<-20||h.y>s.y-10)continue;
  const d=(h.x-s.x)**2+(h.y-s.y)**2*.5,score=(h.big?d*.15:h.k==='met'?d*(h.r>16?1.4:3):d)*(w.fer&&nearFer(w,h,150)?.35:1); // Eskorte: Gefahr für eine Fähre geht vor
  if(score<bd&&d<(h.big?700:330)**2){bd=score;b=h}}return b}
function nearestShip(w,x,y){let b=null,bd=1e12;for(const s of w.ships)if(s.alive&&!s.cloak){const d=(s.x-x)**2+(s.y-y)**2;if(d<bd){bd=d;b=s}}if(w.fer)for(const f of w.fer)if(f.st===1&&f.y>0){const d=(f.x-x)**2+(f.y-y)**2;if(d<bd){bd=d;b=f}}return b}
function eshot(w,x,y,tg,lead,spd,src){const t=Math.hypot(tg.x-x,tg.y-y)/spd*lead;const dx=tg.x+tg.vx*t-x,dy=tg.y+tg.vy*t-y,d=Math.hypot(dx,dy)||1;
 w.haz.push({k:'eb',x,y,vx:dx/d*spd,vy:dy/d*spd,r:4.5,hp:99,src})}

/* Sensoren: jeder Strahl ist ein Sichtkegel. Gemeldet wird, wie bald etwas im Kegel auf Kollisionskurs ist (Gefahr) bzw. wie nah Erz ist. */
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
function sense(w,s){const b=s.b,R=b.range,inp=s.inp,nr=b.nr,ang=b.ang,hs=b.half;inp.fill(0);
 for(const h of w.haz){const dx=h.x-s.x,dy=h.y-s.y,rr=h.r+b.hit;if(dx>R+rr||dx<-R-rr||dy>R+rr||dy<-R-rr)continue;const d=Math.hypot(dx,dy);if(d-rr>R)continue;
  const rvx=h.vx-s.vx,rvy=h.vy-s.vy,rv2=rvx*rvx+rvy*rvy;let tc=rv2>1?-(dx*rvx+dy*rvy)/rv2:0;if(tc<0&&d>rr+8)continue;tc=Math.max(0,tc);if(tc>1.6)continue;
  if(Math.hypot(dx+rvx*tc,dy+rvy*tc)>rr+14)continue;const v=1-tc/1.6;
  const a=Math.atan2(dy,dx),hw=Math.asin(Math.min(1,rr/Math.max(d,1)));for(let i=0;i<nr;i++)if(Math.abs(angDiff(a,ang[i]))<hs+hw&&v>inp[i])inp[i]=v}
 const gold=has('raff');for(const o of w.ore){const dx=o.x-s.x,dy=o.y-s.y;if(dx>R||dx<-R||dy>R||dy<-R)continue;const d=Math.hypot(dx,dy);if(d>R)continue;
  const v=Math.min(1,1-d/R+(o.gold&&gold?.25:0)),a=Math.atan2(dy,dx),hw=Math.asin(Math.min(1,10/Math.max(d,1)));for(let i=0;i<nr;i++)if(Math.abs(angDiff(a,ang[i]))<hs+hw&&v>inp[MAXR+i])inp[MAXR+i]=v}
 inp[2*MAXR]=2*s.x/W-1;inp[2*MAXR+1]=2*s.y/H-1;inp[2*MAXR+2]=s.vx/250;inp[2*MAXR+3]=s.vy/250;
 // Kompass: Richtung zum nächsten Erz und zum nächsten Ziel (Boss zuerst), egal wie weit weg
 let oo=null,od=1e12;for(const o of w.ore){if(o.y<0)continue;const d=(o.x-s.x)**2+(o.y-s.y)**2*1.6;if(d<od){od=d;oo=o}}
 if(oo){const dx=oo.x-s.x,dy=oo.y-s.y,d=Math.hypot(dx,dy)||1,v=Math.max(.3,1-d/900);inp[2*MAXR+4]=dx/d*v;inp[2*MAXR+5]=dy/d*v}
 s.tg=target(w,s);if(s.tg){inp[2*MAXR+6]=clamp((s.tg.x-s.x)/220,-1,1);inp[2*MAXR+7]=clamp((s.tg.y-s.y)/420,-1,1)}
 // Kreisel: Das Radar dreht sich. Jeder Strahl wird nur neu, wenn es vorbeikommt, dazwischen gilt der alte Wert.
 if(b.hull===7){const M=s.mem||(s.mem=new Float32Array(2*MAXR)),sw=w.t*SPIN;for(let i=0;i<nr;i++){if(Math.abs(angDiff(sw,ang[i]))<SPIN*DT*.55+hs){M[i]=inp[i];M[MAXR+i]=inp[MAXR+i]}else{inp[i]=M[i]*=.985;inp[MAXR+i]=M[MAXR+i]*=.985}}}
 for(let i=0;i<nr;i++)s.ray[i]=inp[i]}
const SPIN=15; // Drehung des Kreisels in rad/s
const HB=new Float32Array(MAXH);
function netFwd(wt,inp,nh,out,hid){for(let j=0;j<nh;j++){let s=wt[OFF_B1+j];const o=j*NIN;for(let i=0;i<NIN;i++){const x=inp[i];if(x!==0)s+=wt[o+i]*x}HB[j]=Math.tanh(s);if(hid)hid[j]=HB[j]}
 for(let k=0;k<NOUT;k++){let s=wt[OFF_B2+k];const o=OFF_W2+k*MAXH;for(let j=0;j<nh;j++)s+=wt[o+j]*HB[j];out[k]=Math.tanh(s)}}

/* Regel-Gehirn: Wenn-dann-Regeln vom Spieler */
function ruleBrain(w,s,o){ // Regeln sehen nur, was die Sensorstrahlen melden
 const b=s.b,rl=s.g.rl||S.rules,inp=s.inp,nr=b.nr;o[0]=o[1]=o[2]=o[3]=0;
 let hv=0,hx=0,hy=0;for(let i=0;i<nr;i++){const v=inp[i];if(v>hv)hv=v;hx+=b.cx[i]*v;hy+=b.cy[i]*v}
 s.act='frei';if(hv>1-rl.dodge&&(hx||hy)){const d=Math.hypot(hx,hy);s.act='weich';o[0]=clamp(-hx/d*rl.str*1.3,-1,1);o[1]=clamp(-hy/d*rl.str*1.3,-1,1);
  if(s.x<60)o[0]=Math.abs(o[0])||.5;else if(s.x>W-60)o[0]=-Math.abs(o[0])||-.5}
 else{let ov=0,oi=-1;for(let i=0;i<nr;i++){const v=inp[MAXR+i];if(v>ov){ov=v;oi=i}}
  if(oi>=0&&ov>1-rl.ore){o[0]=b.cx[oi];o[1]=b.cy[oi];s.act='erz'}
  else{if(rl.home>0)s.act='mitte';const nn=Math.min(6,w.ships.length),hx2=W/2+((s.i%6)-(nn-1)/2)*110;o[0]=clamp((hx2-s.x)/W*5*rl.home,-1,1);o[1]=clamp(((rl.hy??H*.72)-s.y)/H*5*rl.home,-1,1)}}
 if(rl.fire&&b.wpn){for(const h of w.haz)if(h.k!=='eb'&&h.y<s.y&&s.y-h.y<b.range&&Math.abs(h.x-s.x)<h.r+6){o[2]=1;s.fire=1;break}}}

/* ---------- Ein Simulationsschritt ---------- */
const PIL={ox:0,oy:0,fire:0,auto:0}; // Steuerbefehle des Spielers
function stepWorld(w,pilot=PIL){
 const sec=w.sec,r=w.rng,t=w.t,ns=w.ships.length;
 const hk=w.hk;
 w.acc.met+=sec.met*(w.jam<1&&sec.id==='sturm'?.75:1)*(1+t/22)*hk.met*MM*w.easy*DT;while(w.acc.met>=1){w.acc.met--;spawnMet(w)}
 w.acc.ore+=(.36+.035*ns)*DT;while(w.acc.ore>=1){w.acc.ore--;spawnOre(w)}
 const drR=(sec.drone+hk.drone)*w.jam,shR=sec.shoot+hk.shoot;
 if(drR){w.acc.dr+=drR*(1+t/25)*DT;while(w.acc.dr>=1){w.acc.dr--;spawnDrone(w)}}
 if(shR&&t>4){w.acc.sh+=shR*(1+t/30)*DT;while(w.acc.sh>=1){w.acc.sh--;spawnShooter(w)}}
 {const BS=BOSSES[sec.id];if(BS&&!w.noBoss){if(BS.mini&&!w.miniSp&&t>=BS.mini[1]){w.miniSp=1; // Miniboss nicht jedes Mal: im Trümmergürtel erst ab Stufe 2 und nur manchmal
   const pm=w.easy<1?0:sec.id==='guertel'?((w.heat||0)>=2?.35:0):.6;if(r()<pm)spawnMini(w,BS.mini[0])}if(BS.boss&&(!w.fer||w.final)&&!w.bossSp&&t>=Math.min(BS.boss[1],w.T-15)){w.bossSp=1;spawnBoss(w,BS.boss[0])}}}
 if(w.shieldAll>0)w.shieldAll-=DT;
 if(w.fer)ferStep(w);
 // Gegner und Hindernisse
 for(const h of w.haz){
  if(h.k==='met'||h.k==='eb'){h.x+=h.vx*DT;h.y+=h.vy*DT;if(h.k==='met')h.rot+=h.vr*DT}
  else if(h.k==='dr'){const tg=nearestShip(w,h.x,h.y),g=h.gen;if(tg){const lead=g[1]*1.2,d0=Math.hypot(tg.x-h.x,tg.y-h.y),tl=d0/150*lead;
    const dx=tg.x+tg.vx*tl-h.x,dy=tg.y+tg.vy*tl-h.y,d=Math.hypot(dx,dy)||1,acc=110+170*g[0];h.vx+=dx/d*acc*DT;h.vy+=dy/d*acc*DT}
   const sp=Math.hypot(h.vx,h.vy),mx=55+75*g[0];if(sp>mx){h.vx*=mx/sp;h.vy*=mx/sp}h.x+=h.vx*DT;h.y+=h.vy*DT;h.life-=DT;if(h.life<0){h.dead=1;w.fx.push({k:'pop',x:h.x,y:h.y,t:0})}}
  else if(h.k==='sh'){if(h.y<h.ty)h.y+=h.vy*DT;h.x+=h.vx*DT;if(h.x<40||h.x>W-40)h.vx*=-1;h.cd-=DT;
   if(h.cd<=0&&h.y>0){const tg=nearestShip(w,h.x,h.y);if(tg){eshot(w,h.x,h.y+10,tg,h.gen[1],170+70*h.gen[2],h)}h.cd=(2.6-1.3*h.gen[2])*(1-Math.min(.35,w.heat*.025))}}
  else if(h.big)bossStep(w,h,r)}
 for(const o of w.ore){o.x+=o.vx*DT;o.y+=o.vy*DT}
 // Schiffe denken und fliegen
 const nh=nHid();
 for(const s of w.ships){if(!s.alive)continue;const b=s.b,o=s.out;
  const br=s.br||w.brain;s.fire=0;
  if(br==='netz'){sense(w,s);netFwd(s.g.w,s.inp,nh,o)}
  else if(br==='plan'){const k=Math.min(PSLOT-1,Math.floor(w.t))*3;o[0]=s.g.p[k];o[1]=s.g.p[k+1];o[2]=s.g.p[k+2];o[3]=0;if(w.render)sense(w,s)}
  else if(br==='pilot'){sense(w,s);o[0]=pilot.ox;o[1]=pilot.oy;o[3]=0;
   // Feuern übernimmt der Bordcomputer: Ziel über dir in Reichweite
   o[2]=pilot.fire||(pilot.auto&&s.tg&&s.y-s.tg.y<b.range+80&&Math.abs(s.tg.x-s.x)<160)?1:-1;
   if(w.rec&&(Math.round(w.t/DT)&1)===0&&w.rec.length<1200)w.rec.push({x:Float32Array.from(s.inp),t:[o[0],o[1],o[2]]})}
  else{sense(w,s);ruleBrain(w,s,o)}
  const pu=b.hull===12?(Math.sin(w.t*6+s.g.id)>-.3?1.6:.25):1; // Qualle: Schub in Stößen
  s.vx+=o[0]*b.ax*pu*DT;s.vy+=o[1]*b.ay*pu*DT;const f=Math.max(0,1-b.drag*DT);s.vx*=f;s.vy*=f;s.x+=s.vx*DT;s.y+=s.vy*DT;
  if(b.drive===2&&o[3]>.3&&s.bcd<=0){const d=Math.hypot(o[0],o[1])||1;w.fx.push({k:'blink',x:s.x,y:s.y,t:0,h:b.hue});s.x+=o[0]/d*b.blink;s.y+=o[1]/d*b.blink;s.bcd=b.bcdT;s.inv=Math.max(s.inv,.25)}
  if(s.x<b.r){s.x=b.r;s.vx=Math.abs(s.vx)*.4}else if(s.x>W-b.r){s.x=W-b.r;s.vx=-Math.abs(s.vx)*.4}if(s.y<110){s.y=110;s.vy=0}else if(s.y>H-b.r){s.y=H-b.r;s.vy=0}
  if(s.x<70||s.x>W-70)s.edge+=DT;
  if(b.hull===8)s.bl=(s.bl||0)-DT;else if(b.hull===12)for(const q of w.ore){const dx=s.x-q.x,dy=s.y-q.y,d=Math.hypot(dx,dy);if(d<170&&d>1){const k=620*(1-d/210)*DT;q.vx+=dx/d*k;q.vy+=dy/d*k}}
  s.cd-=DT;s.bcd-=DT;s.inv-=DT;s.tAlive+=DT;
  if(b.shield&&!s.sh){s.shc-=DT;if(s.shc<=0)s.sh=1}
  if(b.def===3){s.ck=(s.ck||0)+DT;s.cloak=(s.ck%5)<b.ckOn}
  if(b.wpn&&o[2]>0&&s.cd<=0){s.cd=b.fcd;let aa=0;const tg=s.tg||target(w,s);if(tg&&!tg.dead)aa=clamp(Math.atan2(tg.x-s.x,s.y-tg.y),-.6,.6); // Zielhilfe bis 35° schräg
   const L=b.wL;
   if(b.wpn===1)w.shots.push({x:s.x,y:s.y-b.r,vx:Math.sin(aa)*540*b.spK,vy:-Math.cos(aa)*540*b.spK,life:.85*(L>=2?1.15:1)*b.lfK,own:s,dmg:(L>=3?2:1)*b.dK});
   else if(b.wpn===2)for(const a of(L>=2?[-.36,-.18,0,.18,.36]:[-.3,0,.3]))w.shots.push({x:s.x,y:s.y-b.r,vx:Math.sin(a+aa)*430*b.spK,vy:-Math.cos(a+aa)*430*b.spK,life:.5*(L>=3?1.3:1)*b.lfK,own:s,dmg:b.dK});
   else if(b.wpn===3)w.shots.push({x:s.x,y:s.y-b.r,vx:0,vy:-200*b.spK,life:2.2*(L>=3?1.25:1)*b.lfK,own:s,dmg:(L>=2?3:2)*b.dK,hm:1,mx:330*b.spK});
   else{const lf=.19*(1+.25*(L>=1?1:0)+.25*(L>=3?1:0));for(let k=0;k<14;k++){const a=k/14*Math.PI*2;w.shots.push({x:s.x,y:s.y,vx:Math.cos(a)*380,vy:Math.sin(a)*380,life:lf,own:s,dmg:b.dK,ring:1})}if(w.render)w.fx.push({k:'ring',x:s.x,y:s.y,t:0,r:70*lf/.19})}}}
 // Schwarm hält Abstand (verhindert Stapeln). Flugplan-Schiffe sehen einander nicht, sie folgen stur ihrem Plan.
 if(w.brain!=='plan')for(let a=0;a<ns;a++){const A=w.ships[a];if(!A.alive)continue;for(let c=a+1;c<ns;c++){const B=w.ships[c];if(!B.alive)continue;const dx=B.x-A.x,dy=B.y-A.y,d2=dx*dx+dy*dy;if(d2<1156&&d2>.01){const d=Math.sqrt(d2),p=(34-d)/34*1200*DT;A.vx-=dx/d*p;A.vy-=dy/d*p;B.vx+=dx/d*p;B.vy+=dy/d*p}}}
 // Schüsse
 for(const p of w.shots){
  if(p.hm){let tg=null,bd=260*260;for(const h of w.haz){if(h.dead||h.k==='eb')continue;const d=(h.x-p.x)**2+(h.y-p.y)**2;if(d<bd){bd=d;tg=h}}
   if(tg){const dx=tg.x-p.x,dy=tg.y-p.y,d=Math.hypot(dx,dy)||1;p.vx+=dx/d*900*DT;p.vy+=dy/d*900*DT}const sp=Math.hypot(p.vx,p.vy)||1,mx=p.mx||330;if(sp>mx){p.vx*=mx/sp;p.vy*=mx/sp}}
  p.x+=p.vx*DT;p.y+=p.vy*DT;p.life-=DT;if(p.life<=0){p.dead=1;continue}
  for(const h of w.haz){if(h.dead||h.k==='eb')continue;const dx=h.x-p.x,dy=h.y-p.y;if(dx*dx+dy*dy<(h.r+3)**2){p.dead=1;h.hp-=p.dmg;if(h.big)p.own.bd=(p.own.bd||0)+1;
   if(h.hp<=0){h.dead=1;p.own.kills++;if(w.fer&&nearFer(w,h,170))p.own.esk=(p.own.esk||0)+1;w.kills++;w.fx.push({k:'boom',x:h.x,y:h.y,t:0,r:h.r,hk:h.k});
    const x=w.rX,drops=h.k==='met'?(h.esc?0:(h.r>22?1:0)+(w.scan&&h.r>14?1:0)):h.k==='dr'?(x()<.5?1:0):h.k==='sh'?3:h.k==='mini'?12:30;
    for(let i=0;i<drops;i++)w.ore.push({x:h.x+(x()-.5)*h.r,y:h.y+(x()-.5)*h.r,vx:(x()-.5)*60,vy:20+x()*40,gold:h.k==='boss'||x()<.15,v:1,ph:x()*6});
    if(h.k==='boss'){w.bossDone=true;w.boss=null;w.ev.push({k:'bossdown',n:h.name})}
    if(h.k==='mini'){w.miniDone=true;w.ev.push({k:'minidown',n:h.name});if(h.mt==='brocken')for(let i=0;i<5;i++){const a=i/5*Math.PI*2;w.haz.push({k:'met',x:h.x+Math.cos(a)*18,y:h.y+Math.sin(a)*18,vx:Math.cos(a)*90,vy:Math.sin(a)*90+40,r:11,hp:1,rot:0,vr:2,pts:[1,.8,.95,.85,1,.9,.8]})}}}
   else w.fx.push({k:'spark',x:p.x,y:p.y,t:0});break}}}
 // Kollisionen
 for(const s of w.ships){if(!s.alive)continue;const b=s.b;
  if(s.inv<=0&&w.shieldAll<=0)for(const h of w.haz){if(h.dead)continue;const dx=h.x-s.x,dy=h.y-s.y,rr=b.hit+h.r*.82;if(dx*dx+dy*dy<rr*rr){
   if(b.hull===8&&s.bl<=0&&!h.big&&h.k!=='sh'&&h.r<16){h.dead=1;s.bl=2.4;w.fx.push({k:'boom',x:h.x,y:h.y,t:0,r:h.r,hk:h.k});continue} // Sichel zerschneidet Kleines
   if(h.k==='dr'){h.dead=1;w.edmg.dr[h.gi]++;w.fx.push({k:'boom',x:h.x,y:h.y,t:0,r:9,hk:'dr'})}
   else if(h.k==='eb'){h.dead=1;if(h.src&&h.src.gi!=null)w.edmg.sh[h.src.gi]++}
   if(s.sh){s.sh=0;s.shc=b.shT;w.fx.push({k:'shield',x:s.x,y:s.y,t:0,r:b.r})}else{s.hp--;w.fx.push({k:'hit',x:s.x,y:s.y,t:0,mine:s.mine});
    if(b.hull===10){if(w.render)w.fx.push({k:'ring',x:s.x,y:s.y,t:0,r:72});for(const q of w.haz)if(q!==h&&!q.dead&&!q.big&&q.k!=='sh'&&q.r<20&&(q.x-s.x)**2+(q.y-s.y)**2<4900){q.dead=1;w.fx.push({k:'boom',x:q.x,y:q.y,t:0,r:q.r,hk:q.k})}}}
   s.inv=.6;if(s.hp<=0){s.alive=false;s.cause=h.k==='met'&&Math.abs(h.vx)>Math.abs(h.vy)?'side':h.k;w.fx.push({k:'boom',x:s.x,y:s.y,t:0,r:b.r*1.4,h:b.hue,mine:s.mine});w.ev.push({k:'die',s})}break}}
  if(s.alive)for(const o of w.ore){if(o.dead)continue;const dx=o.x-s.x,dy=o.y-s.y;if(dx*dx+dy*dy<b.pick*b.pick){o.dead=1;s.ore+=o.v;if(w.render)w.fx.push({k:'pick',x:o.x,y:o.y,t:0,gold:o.gold})}}}
 // aufräumen
 w.haz=w.haz.filter(h=>!h.dead&&h.y<H+60&&h.y>-140&&h.x>-90&&h.x<W+90);
 w.ore=w.ore.filter(o=>!o.dead&&o.y<H+20);w.shots=w.shots.filter(p=>!p.dead&&p.y>-20);
 if(w.render){for(const f of w.fx)f.t+=DT;w.fx=w.fx.filter(f=>f.t<.7)}else w.fx.length=0;
 w.t+=DT;
 if(w.t>=w.T-1e-6||!w.ships.some(s=>s.alive))w.done=true}

/* ---------- Bewertung ---------- */
/* Überleben zählt nur als aktive Flugzeit: Zeit in der Randzone bringt nichts (sonst lernt der Schwarm, sich zu verstecken) */
/* Bestandteile der Fitness, für die Auswertung */
function fitParts(s,w){const rw=w.roles&&!s.extra?rwRole(w.rw,s.g.role||0):w.rw,del=s.alive?s.ore:s.ore*.5,act=Math.max(0,s.tAlive-1.2*s.edge)/w.T;
 return{surv:rw.surv*(act*.45+(s.alive?.15:0)),ore:rw.ore*Math.min(3.5,del/3.5),kill:rw.kill*Math.min(3,(s.kills+(s.esk||0))/3)+(s.bd?(rw.kill+.6)*Math.min(2.5,s.bd/3):0)}}
function fitOf(s,w){const rw=w.roles&&!s.extra?rwRole(w.rw,s.g.role||0):w.rw,del=s.alive?s.ore:s.ore*.5,act=Math.max(0,s.tAlive-1.2*s.edge)/w.T;
 // Draufgänger-Bewertung: Beute zählt viel mehr als Überleben. Wer viel sammelt und trifft, darf auch früher sterben.
 return rw.surv*(act*.45+(s.alive?.15:0))+rw.ore*Math.min(3.5,del/3.5)+rw.kill*Math.min(3,(s.kills+(s.esk||0))/3)+(s.bd?(rw.kill+.6)*Math.min(2.5,s.bd/3):0)}
function simulate(seed,secIdx,genomes,opt){const w=makeWorld(seed,secIdx,genomes,opt);while(!w.done)stepWorld(w);return w}
function evalSet(seeds,secIdx,genomes,opt={}){
 // Flugpläne einzeln prüfen: Kein anderes Schiff soll ihnen den Weg freischießen. Sonst sähe das Auswendiglernen wie Zufall aus.
 if(S.brain==='plan'&&genomes.length>1){const n=genomes.length,o={f:new Float32Array(n),surv:new Float32Array(n),ore:new Float32Array(n),edge:0};genomes.forEach((g,i)=>{const e=evalSet(seeds,secIdx,[g],opt);o.f[i]=e.f[0];o.surv[i]=e.surv[0];o.ore[i]=e.ore[0];o.edge+=e.edge/n});return o}
 const f=new Float32Array(genomes.length),surv=new Float32Array(genomes.length),ore=new Float32Array(genomes.length);let edge=0;
 for(const sd of seeds){const w=simulate(sd,secIdx,genomes,opt);w.ships.forEach((s,i)=>{f[i]+=fitOf(s,w)/seeds.length;surv[i]+=(s.alive?1:s.tAlive/w.T)/seeds.length;ore[i]+=s.ore/seeds.length;edge+=s.edge/w.T})}
 return{f,surv,ore,edge:edge/(seeds.length*genomes.length)}}
const trainSeeds=()=>Array.from({length:nWaves()},(_,i)=>101+i);
const valSeeds=[901,902,903];

/* ---------- Evolution ---------- */
/* Künstliche Zuchtwahl: Wer den Wünschen des Spielers entspricht, bekommt einen Bonus auf die Fitness */
// Gemessen wird die Abweichung vom Schwarmschnitt (in Standardabweichungen), damit auch kleine Unterschiede zählen
function breedStats(pop){const B=S.breed,st={};if(!B)return st;for(const k in B.dir){if(!B.dir[k])continue;const v=pop.map(g=>g.m[k]??.5),m=v.reduce((a,b)=>a+b,0)/v.length,sd=Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length);st[k]={m,sd:Math.max(.04,sd)}}return st}
function breedBonus(g,fs,st){const B=S.breed;if(!B||!B.k)return 0;let b=0;for(const k in B.dir){const d=B.dir[k],q=st&&st[k];if(d&&q)b+=d*clamp(((g.m[k]??.5)-q.m)/q.sd,-2,2)*.5}return b*B.k*fs}
function evolve(fits0){
 const fs=Math.max(.05,fits0.reduce((a,f)=>a+Math.abs(f),0)/Math.max(1,fits0.length)),bst=breedStats(S.pop),fits=fits0.map((f,i)=>f+breedBonus(S.pop[i],fs,bst));
 {const n=Math.min(fits0.length,6),top=a=>[...a.keys()].sort((x,y)=>a[y]-a[x]).slice(0,n);const A=top(fits0),Bt=top(fits);S.breedShift=Bt.filter(i=>!A.includes(i)).length}
 const favI=S.fav!=null?S.pop.findIndex(g=>g.id===S.fav):-1;if(S.fav!=null&&favI<0)S.fav=null;
 // Zuchtwahl des Spielers: Wunsch-Eltern (♥) bekommen sicher Kinder, Aussortierte (✕) keine
 const WL=S.wahl||{p:[],x:[]},PKS=new Set(WL.p||[]),XXS=new Set(WL.x||[]);S.wahl=null;
 const sel=fits.map((f,i)=>XXS.has(S.pop[i].id)?-1e9:f),isPk=i=>i!=null&&PKS.has(S.pop[i].id);
 const pop=S.pop,N=popSize(),idx=[...pop.keys()].sort((a,b)=>fits[b]-fits[a]),out=[],kids=[];
 const rate=S.mut*(S.next.mutstorm?2:1);S.next.mutstorm=false;
 // Mit Rollenteilung: Sammler und Jäger werden getrennt ausgelesen. Jede Rolle hat ihre eigene Rangliste.
 const nj=nJaeger(),groups=has('rollen')?[{r:0,n:N-nj},{r:1,n:nj}]:[{r:null,n:N}];
 for(const G of groups){if(G.n<=0)continue;let ix=G.r==null?[...pop.keys()]:[...pop.keys()].filter(i=>(pop[i].role||0)===G.r);if(!ix.length)ix=[...pop.keys()];
  const gi=ix.slice().sort((a,b)=>sel[b]-sel[a]),start=out.length,pk=ix.filter(isPk);
  const el=gi.slice(0,Math.min(G.n,has('elite')?2:1));if(favI>=0&&ix.includes(favI)&&!el.includes(favI)&&G.n>el.length)el.push(favI);
  for(const i of pk)if(!el.includes(i)&&G.n>el.length+1)el.push(i);
  for(const e of el){const c=cloneG(pop[e]);c.id=pop[e].id;c.par=(pop[e].par||[]).slice();c.born=pop[e].born;c.n=pop[e].n;c.fam=pop[e].fam;out.push(c);kids.push({a:e,b:null,mut:0,elite:true})}
  const tour=()=>{if(pk.length&&Math.random()<.5)return pk[Math.floor(Math.random()*pk.length)];let b=-1;for(let k=0;k<3;k++){const i=ix[Math.floor(Math.random()*ix.length)];if(b<0||sel[i]>sel[b])b=i}return b};
  while(out.length-start<G.n){const a=tour();const c=cloneG(pop[a]);let b=null;
   if(has('cross')){b=tour();if(b!==a){const B=pop[b];c.par.push(B.id);for(let i=0;i<WLEN;i++)if(Math.random()<.5)c.w[i]=B.w[i];for(let i=0;i<PLEN;i++)if(Math.random()<.5)c.p[i]=B.p[i];
    for(let i=0;i<NM;i++)if(Math.random()<.5)c.m[i]=B.m[i];for(let k=0;k<3;k++)if(Math.random()<.5)c.d[k]=B.d[k]}else b=null}
   c.pk=isPk(a)||isPk(b)?1:0;const mut=mutateG(c,rate);out.push(c);kids.push({a,b,mut,elite:false})}
  if(G.r!=null)for(let i=start;i<out.length;i++)out[i].role=G.r}
 const used=new Set(kids.map(k=>k.a).concat(kids.filter(k=>k.b!=null).map(k=>k.b)));
 S.lastLin={gen:S.gen,par:idx.map(i=>({name:shipName(pop[i]),f:fits[i],used:used.has(i),hue:Math.round(pop[i].m[8]*360),role:has('rollen')?pop[i].role||0:null})),
  kids:kids.map((k,i)=>({name:shipName(out[i]),a:shipName(pop[k.a]),b:k.b!=null?shipName(pop[k.b]):null,mut:k.mut,elite:k.elite}))};
 if(PKS.size||XXS.size)S.wahlLast={gen:S.gen+1,p:PKS.size,x:XXS.size,kids:out.filter(g=>g.pk).length};
 recordAnc(pop,fits,out);recordGenes(pop,fits0,out,kids);S.pop=out}
/* ---------- Gen-Statistik: Wie verändert sich der Schwarm? ---------- */
const GENES=[[0,'Größe','größer','kleiner'],[1,'Schub','mehr Schub','weniger Schub'],[2,'Wendigkeit','wendiger','träger'],[3,'Spannweite','breiter','schmaler'],[6,'Sichtweite','weitsichtiger','kurzsichtiger'],[7,'Sichtwinkel','breiterer Blick','engerer Blick'],[14,'Feuerrhythmus','seltene starke Schüsse','Dauerfeuer'],[15,'Geschosstempo','schnelle Geschosse','langsame Geschosse']];
function partCount(pop){const c={};for(const g of pop){const b=body(g);for(const[L,k]of[[DRIVES,b.drive],[DEFS,b.def],[WPNS,b.wpn]])if(k)c[L[k].name]=(c[L[k].name]||0)+1;if(b.lay)c['Düsen '+LAYS[b.lay].n]=(c['Düsen '+LAYS[b.lay].n]||0)+1;if(b.hull>4)c[HULLS[b.hull]]=(c[HULLS[b.hull]]||0)+1;const z=sizeCls(g.m);if(z)c[z]=(c[z]||0)+1}return c}
/* Selektionsdruck: Hängt ein Gen mit der Fitness zusammen? (Korrelation über den ganzen Schwarm) */
function geneCor(pop,fits){const n=pop.length,fm=fits.reduce((a,b)=>a+b,0)/n;return GENES.map(([i])=>{const m=pop.reduce((a,g)=>a+g.m[i],0)/n;let sxy=0,sxx=0,syy=0;
 pop.forEach((g,j)=>{const dx=g.m[i]-m,dy=fits[j]-fm;sxy+=dx*dy;sxx+=dx*dx;syy+=dy*dy});return sxx>1e-6&&syy>1e-6?Math.round(sxy/Math.sqrt(sxx*syy)*100)/100:0})}
const geneMean=pop=>GENES.map(([i])=>Math.round(pop.reduce((a,g)=>a+g.m[i],0)/pop.length*1000)/1000);
function recordGenes(pop,fits,out,kids){if(!S.gstat)S.gstat=[];if(!S.gstat.length)S.gstat.push({gen:S.gen,mean:geneMean(pop)});
 S.gstat.push({gen:S.gen+1,mean:geneMean(out),cor:geneCor(pop,fits),parts:partCount(out),n:out.length});if(S.gstat.length>80)S.gstat.splice(0,S.gstat.length-80);
 // Was ist neu? Große Sprünge zwischen Elternteil und Kind
 const news=[];kids.forEach((k,i)=>{if(k.elite)return;const c=out[i],p=pop[k.a],nm=shipName(c);
  const lc=layOf(c.m),lp=layOf(p.m);if(lc!==lp)news.push({t:nm+': Düsen '+LAYS[lc].n,big:1});
  const hc=hullOf(c.m),hp=hullOf(p.m);if(hc!==hp&&(hc>4||hp>4))news.push({t:nm+': Sonderform '+HULLS[hc],big:1});
  const zc=sizeCls(c.m);if(zc&&zc!==sizeCls(p.m))news.push({t:nm+' wird ein '+zc,big:1});
  [[DRIVES,0],[DEFS,1],[WPNS,2]].forEach(([L,s])=>{if(c.d[s]!==p.d[s]&&optOK(L,c.d[s])&&optOK(L,p.d[s]))news.push({t:nm+': '+(c.d[s]?L[c.d[s]].name+(p.d[s]?' statt '+L[p.d[s]].name:' eingebaut'):L[p.d[s]].name+' ausgebaut'),big:0})});
  for(const[gi,n,hi,lo]of GENES){const d=c.m[gi]-p.m[gi];if(Math.abs(d)>.22){news.push({t:nm+': viel '+(d>0?hi:lo),big:0});break}}});
 S.news=news.filter((n,i)=>news.findIndex(o=>o.t===n.t)===i).sort((a,b)=>b.big-a.big).slice(0,8)}
/* Rollen neu verteilen (nach Kauf oder wenn der Spieler den Regler bewegt): Schiffe mit Waffen werden bevorzugt Jäger */
function assignRoles(){const nj=nJaeger(),cur=S.pop.filter(g=>g.role===1).length;if(cur===nj)return;
 const order=[...S.pop.keys()].sort((a,b)=>(S.pop[b].role===1)-(S.pop[a].role===1)||(S.pop[b].d[2]>0)-(S.pop[a].d[2]>0));order.forEach((i,k)=>S.pop[i].role=k<nj?1:0)}
/* Ahnenarchiv: merkt sich Eltern, solange sie Vorfahren des aktuellen Schwarms sind */
function ancRec(g,f){const o=S.anc[g.id]||{fl:0};Object.assign(o,{id:g.id,par:g.par||[],fam:g.fam,n:g.n,born:g.born,m:Array.from(g.m,v=>Math.round(v*1000)/1000),d:g.d.slice(),f:Math.round(f*100)/100,fl:o.fl+1});S.anc[g.id]=o}
function recordAnc(pop,fits,out){if(!S.anc)S.anc={};pop.forEach((g,i)=>ancRec(g,fits[i]));
 const keep=new Set();let fr=out.flatMap(g=>g.par||[]);for(let d=0;d<7&&fr.length;d++){const nx=[];for(const id of fr){if(keep.has(id)||!S.anc[id])continue;keep.add(id);nx.push(...S.anc[id].par)}fr=nx}
 for(const g of out)if(S.anc[g.id])keep.add(g.id);for(const id in S.anc)if(!keep.has(+id))delete S.anc[id]}
function coevolve(w){ // Gegner lernen: wer viel Schaden macht, vermehrt sich
 if(!S.enemy)S.enemy={dr:Array.from({length:6},()=>[Math.random()*.4,Math.random()*.4,Math.random()*.4]),sh:Array.from({length:6},()=>[Math.random()*.4,Math.random()*.4,Math.random()*.4])};
 const res={};
 for(const[t,tn]of[['dr','drn'],['sh','shn']]){const n=w.edmg[tn];if(n.reduce((a,b)=>a+b,0)<3)continue;
  const pop=S.enemy[t],f=pop.map((_,i)=>n[i]?w.edmg[t][i]/n[i]:0),idx=[...pop.keys()].sort((a,b)=>f[b]-f[a]);
  const before=pop.reduce((a,g)=>a+g[0]+g[1]+g[2],0);
  const nw=[pop[idx[0]].slice(),pop[idx[1]].slice()];while(nw.length<6){const p=pop[idx[Math.floor(Math.random()*3)]];nw.push(p.map(v=>clamp(v+gauss()*.12+.02,0,1)))}
  S.enemy[t]=nw;res[t]=Math.round((nw.reduce((a,g)=>a+g[0]+g[1]+g[2],0)-before)/before*100)}
 return res}

/* ---------- Speichern ---------- */
function save(){try{const o={...S,pop:S.pop.map(gToJ),uid:UID};localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function load(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(!j||j.v!==1)return false;const f=fresh();S=Object.assign(f,j);
 S.lv=Object.assign(f.lv,j.lv);S.lv.sens=Math.min(3,S.lv.sens);S.lv.neur=Math.min(3,S.lv.neur);if(j.ruleShips==null){S.ruleShips=6;if(S.mis>=2)S.mis++}S.perk=Object.assign(fresh().perk,j.perk);S.pop=(j.pop||[]).map(jToG);UID=j.uid||1000;if(has('brut'))upgradePop();else S.pop.forEach(g=>delete g.mig);return true}catch(e){return false}}

/* Regeln als Startwissen: Die Brutkammer übersetzt das Regelwerk in Netzgewichte.
   Neuron 1/2: Gefahr links-rechts / oben-unten, Neuron 3/4: Erz-Richtung plus Heimweg. */
function rulePrior(g,rl=S.rules){const b=body(g),nr=b.nr,A=3,K=2.2,C=1.6,st=rl.str*1.3;g.w.fill(0);
 for(let i=0;i<nr;i++){g.w[i]=A*b.cx[i];g.w[NIN+i]=A*b.cy[i];g.w[2*NIN+MAXR+i]=A*rl.ore*b.cx[i];g.w[3*NIN+MAXR+i]=A*rl.ore*b.cy[i]}
 g.w[2*NIN+2*MAXR]=-2.5*rl.home;g.w[3*NIN+2*MAXR+1]=-2.5*rl.home;g.w[OFF_B1+3]=1.1*rl.home;
 g.w[OFF_W2]=-K*st;g.w[OFF_W2+2]=C;g.w[OFF_W2+MAXH+1]=-K*st;g.w[OFF_W2+MAXH+3]=C;g.w[OFF_W2+2*MAXH+1]=-3;g.w[OFF_B2+2]=-.3;
 // Kompass: Neuron 3/4 ziehen zum nächsten Erz, Neuron 5 feuert auf Ziele über dem Schiff, Neuron 6 schiebt unter das Ziel
 g.w[2*NIN+2*MAXR+4]=2.2*Math.max(.4,rl.ore);g.w[3*NIN+2*MAXR+5]=1.6*Math.max(.4,rl.ore);
 const nh=nHid();if(nh>4){g.w[4*NIN+2*MAXR+7]=-4;g.w[OFF_W2+2*MAXH+4]=2.6*(rl.fire?1:.5)}
 if(nh>5){g.w[5*NIN+2*MAXR+6]=2.5;g.w[5*NIN+2*MAXR+7]=-.5;g.w[OFF_W2+5]=.9}
 for(const i of activeIdx())g.w[i]+=gauss()*.15}
/* Alte Spielstände: Netze kannten den Kompass noch nicht. Die Hälfte bekommt neue Körper (mehr Vielfalt), alle bekommen Startwissen. */
function upgradePop(){if(!S.pop.some(g=>g.mig))return false;
 S.pop.forEach((g,i)=>{if(i%2){const n=newGenome();g.m=n.m;g.d=n.d;g.fam=n.fam;g.n=1}rulePrior(g);delete g.mig});S.flag.kompass=1;return true}
