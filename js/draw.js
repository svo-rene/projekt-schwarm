'use strict';
/* ========= Zeichnen: Schiffe, Welt, Mutterschiff, Räume ========= */
const cv=document.getElementById('cv');let cx=cv.getContext('2d');const CX0=cx;function swapCtx(k){cx=k}
let CW=800,CH=600,DPR=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);CW=cv.clientWidth;CH=cv.clientHeight;cv.width=Math.round(CW*DPR);cv.height=Math.round(CH*DPR)}
new ResizeObserver(()=>{resize();if(window.onResized)onResized()}).observe(cv);resize();
const STARS=Array.from({length:260},(_,i)=>({x:Math.random(),y:Math.random(),z:.2+Math.random()*.8,tw:Math.random()*6}));
function stars(t,vy=0,alpha=1){for(const s of STARS){const y=((s.y+t*vy*s.z*.02)%1+1)%1;cx.globalAlpha=alpha*(.35+.5*s.z)*(.75+.25*Math.sin(t*2+s.tw));cx.fillStyle='#fff';cx.fillRect(s.x*CW,y*CH,s.z*1.8,s.z*1.8)}cx.globalAlpha=1}
function nebula(c1,c2,neb,t){const g=cx.createLinearGradient(0,0,0,CH);g.addColorStop(0,c1);g.addColorStop(1,c2);cx.fillStyle=g;cx.fillRect(0,0,CW,CH);
 const r=cx.createRadialGradient(CW*.72,CH*.3,10,CW*.72,CH*.3,CW*.55);r.addColorStop(0,neb+'55');r.addColorStop(1,neb+'00');cx.fillStyle=r;cx.fillRect(0,0,CW,CH);
 const r2=cx.createRadialGradient(CW*.15,CH*.8,10,CW*.15,CH*.8,CW*.4);r2.addColorStop(0,'#3fe0cf18');r2.addColorStop(1,'#3fe0cf00');cx.fillStyle=r2;cx.fillRect(0,0,CW,CH)}
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;

/* Ein Schiff aus seinen Genen zeichnen (zeigt nach oben) */
function drawShip(g,b,x,y,sc,o={}){
 const m=g.m,G=i=>m[i]??.5,r=b.r*sc,nose=G(5),span=G(3),sweep=G(4),h=b.hue,hull=b.hull??0,ah=(h+140+G(12)*80)%360,pat=G(12),nEng=1+Math.min(2,Math.floor(G(10)*3)),fins=G(11);
 const tt=(typeof tNow!=='undefined'?tNow:0);
 cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.globalAlpha=o.alpha??1;if(o.cloak)cx.globalAlpha*=.28+.12*Math.sin(tt*20);
 let fl=(o.thrust??.6)*(.8+.4*Math.random());
 // Triebwerke
 const ey=r*.72,ex=nEng===1?[0]:nEng===2?[-r*.32,r*.32]:[-r*.42,0,r*.42],ew=r*(nEng===1?.24:.17);
 if(b.drive===2){cx.strokeStyle=hsl(270,100,75,.9);cx.lineWidth=Math.max(1,r*.12);cx.beginPath();cx.arc(0,r*.85,r*.4,0,7);cx.stroke();
  const rg=cx.createRadialGradient(0,r*.85,0,0,r*.85,r*.5);rg.addColorStop(0,hsl(280,100,90,.9*fl));rg.addColorStop(1,hsl(270,100,60,0));cx.fillStyle=rg;cx.beginPath();cx.arc(0,r*.85,r*.5,0,7);cx.fill()}
 else{const col=b.drive===3?[330,100,70]:b.drive===1?[30,100,62]:[190,100,70],len=b.drive===3?1.9:1.1;
  cx.globalCompositeOperation='lighter';
  const fl0=fl;if(b.lay===1)fl*=.15;else if(b.lay===3)fl*=1.6;
  for(const sx of ex){const gr=cx.createLinearGradient(0,ey,0,ey+r*len*(.4+fl));gr.addColorStop(0,hsl(col[0],col[1],92,.95));gr.addColorStop(.35,hsl(col[0],col[1],col[2],.8));gr.addColorStop(1,hsl(col[0],col[1],col[2],0));
   cx.fillStyle=gr;cx.beginPath();cx.moveTo(sx-ew,ey);cx.quadraticCurveTo(sx,ey+r*len*(.5+1.1*fl),sx+ew,ey);cx.fill()}
  if(b.lay===1)for(const sx of[-1,1]){cx.fillStyle=hsl(50,100,70,.85*fl0);cx.beginPath();cx.moveTo(sx*r*.9,-r*.2);cx.lineTo(sx*r*(1.3+.9*fl0),0);cx.lineTo(sx*r*.9,r*.25);cx.fill()}
  if(b.lay===2){cx.fillStyle=hsl(190,100,75,.8*fl0);cx.beginPath();cx.moveTo(-r*.18,-r*.9);cx.lineTo(0,-r*(1.4+.7*fl0));cx.lineTo(r*.18,-r*.9);cx.fill()}
  if(b.drive===1)for(const sx of[-1,1]){cx.fillStyle=hsl(30,100,65,.7*fl);cx.beginPath();cx.moveTo(sx*r*1.05,-r*.05);cx.lineTo(sx*r*(1.05+.6*fl),r*.05);cx.lineTo(sx*r*1.05,r*.15);cx.fill()}
  cx.globalCompositeOperation='source-over'}
 for(const sx of ex){cx.fillStyle='#2a2238';cx.fillRect(sx-ew*1.1,ey-r*.12,ew*2.2,r*.2)}
 // Rumpf je nach Form
 const ny=-r*(1+.9*nose),wx=r*(.75+1.15*span),wy=r*(.15+.7*sweep);
 const path=()=>{cx.beginPath();
  if(hull===0){cx.moveTo(0,ny);cx.lineTo(r*.42,-r*.25);cx.lineTo(wx,wy);cx.lineTo(wx*.62,wy+r*.25);cx.lineTo(r*.35,r*.75);cx.lineTo(-r*.35,r*.75);cx.lineTo(-wx*.62,wy+r*.25);cx.lineTo(-wx,wy);cx.lineTo(-r*.42,-r*.25)}
  else if(hull===1){cx.moveTo(0,ny*.95);cx.lineTo(wx*1.05,r*.8);cx.lineTo(r*.35,r*.55);cx.lineTo(0,r*.8);cx.lineTo(-r*.35,r*.55);cx.lineTo(-wx*1.05,r*.8)}
  else if(hull===2){cx.ellipse(0,0,wx*.95,r*(.62+.25*nose),0,0,7)}
  else if(hull===3){const pw=r*(.25+.2*span);cx.moveTo(-pw,ny);cx.lineTo(-pw*.4,-r*.35);cx.lineTo(pw*.4,-r*.35);cx.lineTo(pw,ny);cx.lineTo(r*.55,-r*.1);cx.lineTo(wx,wy+r*.1);cx.lineTo(r*.4,r*.75);cx.lineTo(-r*.4,r*.75);cx.lineTo(-wx,wy+r*.1);cx.lineTo(-r*.55,-r*.1)}
  else if(hull===5){const w5=r*(.18+.1*span);cx.moveTo(0,ny*1.25);cx.lineTo(w5,-r*.2);cx.lineTo(wx*.75,wy+r*.35);cx.lineTo(w5,wy+r*.15);cx.lineTo(w5*.9,r*.8);cx.lineTo(-w5*.9,r*.8);cx.lineTo(-w5,wy+r*.15);cx.lineTo(-wx*.75,wy+r*.35);cx.lineTo(-w5,-r*.2)}
  else if(hull===6){const R1=r*(.8+.25*span),R2=R1*.48;cx.arc(0,0,R1,0,Math.PI*2);cx.moveTo(R2,0);cx.arc(0,0,R2,0,Math.PI*2,true)}
  else{const px=r*(.45+.35*span);for(const s of[-1,1]){cx.moveTo(s*px,ny*.85);cx.lineTo(s*(px+r*.28),-r*.1);cx.lineTo(s*(px+r*.24),r*.8);cx.lineTo(s*(px-r*.24),r*.8);cx.lineTo(s*(px-r*.28),-r*.1);cx.closePath()}
   cx.moveTo(-px,-r*.05);cx.lineTo(px,-r*.05);cx.lineTo(px,r*.3);cx.lineTo(-px,r*.3)}
  cx.closePath()};
 // Finnen
 if(fins>.33){cx.fillStyle=hsl(ah,60,45);for(const s of[-1,1]){cx.beginPath();cx.moveTo(s*r*.3,r*.3);cx.lineTo(s*r*(.55+.3*fins),r*1.05);cx.lineTo(s*r*.25,r*.75);cx.fill()}}
 if(fins>.66&&hull!==2){cx.fillStyle=hsl(ah,60,50);for(const s of[-1,1]){cx.beginPath();cx.moveTo(s*r*.25,-r*.55);cx.lineTo(s*r*.75,-r*.4);cx.lineTo(s*r*.3,-r*.3);cx.fill()}}
 path();const gr=cx.createLinearGradient(-wx,ny,wx*.6,r);gr.addColorStop(0,hsl(h,80,74));gr.addColorStop(.55,hsl(h,62,46));gr.addColorStop(1,hsl(h,55,26));cx.fillStyle=gr;cx.fill();
 // Muster
 cx.save();path();cx.clip();
 if(pat>.33&&pat<=.66){cx.fillStyle=hsl(ah,80,60,.85);cx.fillRect(-wx*1.2,wy-r*.05,wx*2.4,r*.2);cx.fillRect(-r*.08,ny,r*.16,r*1.8)}
 else if(pat>.66){cx.fillStyle=hsl(ah,70,55,.75);cx.beginPath();cx.moveTo(-wx*1.3,wy+r*.5);cx.lineTo(0,-r*.1);cx.lineTo(wx*1.3,wy+r*.5);cx.lineTo(wx*1.3,r*2);cx.lineTo(-wx*1.3,r*2);cx.fill()}
 cx.strokeStyle='rgba(0,0,0,.25)';cx.lineWidth=Math.max(.5,r*.04);cx.beginPath();cx.moveTo(-wx,r*.25);cx.lineTo(wx,r*.25);cx.moveTo(0,-r*.3);cx.lineTo(0,r*.8);cx.stroke();
 const sh=cx.createLinearGradient(-wx,0,wx,0);sh.addColorStop(0,'rgba(255,255,255,.18)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.25)');cx.fillStyle=sh;cx.fillRect(-wx*1.3,ny,wx*2.6,r*2.6);
 cx.restore();
 path();cx.lineWidth=b.def===1?Math.max(1.5,r*.18):Math.max(.8,r*.06);cx.strokeStyle=b.def===1?'#9a96ae':hsl(h,85,85,.85);cx.stroke();
 if(b.def===1){cx.fillStyle='#6d6a82';for(const s of[-1,1])cx.fillRect(s*r*.5-r*.18,-r*.05,r*.36,r*.42)}
 // Cockpit
 const cy0=hull===2||hull===6?-r*.1:-r*.25;const cg=cx.createRadialGradient(-r*.06,cy0-r*.12,r*.02,0,cy0,r*.4);cg.addColorStop(0,'#ffffff');cg.addColorStop(.3,hsl(185,95,75));cg.addColorStop(1,hsl(205,80,30));
 cx.fillStyle=cg;cx.beginPath();cx.ellipse(0,cy0,r*(hull===2?.32:.2),r*(hull===2?.24:.36),0,0,7);cx.fill();
 // Positionslichter
 const blink=Math.sin(tt*6+h)>.3;if(blink&&r>4){const tip=hull===2?wx*.9:hull===4?r*(.7+.35*span):wx;cx.fillStyle='#ff5a6e';cx.beginPath();cx.arc(-tip,hull===2?0:wy,Math.max(1,r*.09),0,7);cx.fill();cx.fillStyle='#7bff9a';cx.beginPath();cx.arc(tip,hull===2?0:wy,Math.max(1,r*.09),0,7);cx.fill()}
 // Waffen
 const wy0=hull===2?-r*.55:ny;
 if(b.wpn===1){cx.fillStyle='#d9d4e8';cx.fillRect(-r*.07,wy0-r*.35,r*.14,r*.5);cx.fillStyle='#ff6b8a';cx.fillRect(-r*.05,wy0-r*.4,r*.1,r*.12)}
 else if(b.wpn===2){cx.fillStyle='#ffd0a0';for(const sx of[-.45,0,.45])cx.fillRect(sx*r-r*.07,(sx?-r*.35:wy0)-r*.3,r*.14,r*.42)}
 else if(b.wpn===3){for(const s of[-1,1]){cx.fillStyle='#e8e0f2';cx.beginPath();cx.ellipse(s*r*.62,-r*.05,r*.1,r*.32,0,0,7);cx.fill();cx.fillStyle='#ff6b4a';cx.beginPath();cx.moveTo(s*r*.62,-r*.45);cx.lineTo(s*r*.55,-r*.3);cx.lineTo(s*r*.69,-r*.3);cx.fill()}}
 else if(b.wpn===4){cx.strokeStyle=hsl(55,100,70,.6+.4*Math.sin(tt*5));cx.lineWidth=Math.max(1,r*.1);cx.beginPath();cx.arc(0,r*.1,r*.55,0,7);cx.stroke()}
 // Tarnfeld-Generator
 if(b.def===3){cx.fillStyle=hsl(160,90,70,.8);cx.beginPath();cx.arc(0,r*.45,r*.12,0,7);cx.fill()}
 // Schild
 if(o.shield){cx.strokeStyle=hsl(190,100,75,.6);cx.lineWidth=Math.max(1,r*.1);cx.beginPath();cx.arc(0,-r*.05,r*1.55+wx*.2,0,7);cx.stroke();cx.fillStyle=hsl(190,100,70,.08);cx.fill()}
 cx.restore()}

function drawBoss(h,px,py,rr,t,s){cx.save();cx.translate(px,py);const pulse=.5+.5*Math.sin(t*4),T=h.k==='mini'?h.mt:h.bt;
 if(T==='brocken'){cx.rotate(h.rot);cx.beginPath();h.pts.forEach((p,i)=>{const a=i/h.pts.length*Math.PI*2;cx[i?'lineTo':'moveTo'](Math.cos(a)*rr*p,Math.sin(a)*rr*p)});cx.closePath();
  const g=cx.createRadialGradient(-rr*.3,-rr*.3,rr*.1,0,0,rr);g.addColorStop(0,'#8a7385');g.addColorStop(1,'#3a2c3e');cx.fillStyle=g;cx.fill();cx.strokeStyle='#a08aa0';cx.lineWidth=2;cx.stroke();
  cx.strokeStyle=`rgba(242,193,78,${.5+.5*pulse})`;cx.lineWidth=2.5;cx.shadowColor='#f2c14e';cx.shadowBlur=12;cx.beginPath();cx.moveTo(-rr*.5,-rr*.2);cx.lineTo(-rr*.1,rr*.1);cx.lineTo(rr*.3,-rr*.15);cx.moveTo(-rr*.1,rr*.1);cx.lineTo(0,rr*.5);cx.moveTo(rr*.2,rr*.3);cx.lineTo(rr*.55,rr*.15);cx.stroke()}
 else if(T==='brut'){const p=1+.08*Math.sin(t*5);cx.fillStyle='#5a1426';cx.strokeStyle='#ff5a6e';cx.lineWidth=2;for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.sin(t*3+i)*.2;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(a)*rr*1.5,Math.sin(a)*rr*1.5);cx.stroke()}
  cx.beginPath();cx.ellipse(0,0,rr*p,rr*.85*p,0,0,7);cx.fill();cx.stroke();cx.fillStyle=`rgba(255,120,140,${.4+.5*pulse})`;cx.shadowColor='#ff5a6e';cx.shadowBlur=16;for(const [a,b] of[[-.35,.1],[.35,.1],[0,-.3]]){cx.beginPath();cx.arc(a*rr,b*rr,rr*.2,0,7);cx.fill()}}
 else if(T==='komet'){const dir=Math.sign(h.vx)||1;cx.globalCompositeOperation='lighter';const tg=cx.createLinearGradient(0,0,-dir*rr*6,0);tg.addColorStop(0,'rgba(180,240,255,.7)');tg.addColorStop(1,'rgba(80,160,255,0)');cx.fillStyle=tg;
  cx.beginPath();cx.moveTo(0,-rr*.9);cx.lineTo(-dir*rr*6,-rr*.2);cx.lineTo(-dir*rr*6,rr*.2);cx.lineTo(0,rr*.9);cx.fill();cx.globalCompositeOperation='source-over';
  const g=cx.createRadialGradient(-rr*.3,-rr*.3,2,0,0,rr);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#9fe6ff');g.addColorStop(1,'#3a7ab0');cx.fillStyle=g;cx.shadowColor='#9fe6ff';cx.shadowBlur=22;cx.beginPath();cx.arc(0,0,rr,0,7);cx.fill()}
 else if(T==='kreuzer'){cx.fillStyle='#3a1d5a';cx.strokeStyle='#c07aff';cx.lineWidth=2;cx.beginPath();cx.moveTo(-rr*1.8,-rr*.3);cx.lineTo(-rr*.6,-rr*.7);cx.lineTo(rr*.6,-rr*.7);cx.lineTo(rr*1.8,-rr*.3);cx.lineTo(rr*1.1,rr*.6);cx.lineTo(-rr*1.1,rr*.6);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#e0c0ff';for(const k of[-.6,0,.6])cx.fillRect(k*rr-rr*.1,rr*.4,rr*.2,rr*.55);cx.fillStyle=`rgba(200,120,255,${.6+.4*pulse})`;cx.shadowColor='#c07aff';cx.shadowBlur=14;cx.beginPath();cx.arc(0,-rr*.1,rr*.28,0,7);cx.fill()}
 else if(T==='koenigin'){const fl=Math.sin(t*14)*.25;cx.fillStyle='rgba(255,140,200,.25)';cx.strokeStyle='rgba(255,170,220,.6)';cx.lineWidth=1.5;
  for(const sx of[-1,1]){cx.save();cx.scale(sx,1);cx.rotate(-.5+fl);cx.beginPath();cx.ellipse(rr*1.1,-rr*.2,rr*1.1,rr*.45,-.3,0,7);cx.fill();cx.stroke();cx.restore()}
  const g=cx.createRadialGradient(0,-rr*.2,2,0,0,rr*1.2);g.addColorStop(0,'#ff8ad0');g.addColorStop(1,'#5a0f3a');cx.fillStyle=g;cx.beginPath();cx.ellipse(0,rr*.35,rr*.55,rr*.8,0,0,7);cx.fill();
  cx.beginPath();cx.arc(0,-rr*.45,rr*.42,0,7);cx.fill();cx.fillStyle='#f2c14e';cx.beginPath();for(let i=-2;i<=2;i++){cx.moveTo(i*rr*.14-rr*.06,-rr*.78);cx.lineTo(i*rr*.14,-rr*(1.05+(i%2?0:.12)));cx.lineTo(i*rr*.14+rr*.06,-rr*.78)}cx.fill();
  cx.fillStyle=`rgba(255,240,120,${.6+.4*pulse})`;cx.shadowColor='#ffee88';cx.shadowBlur=14;for(const sx of[-1,1]){cx.beginPath();cx.arc(sx*rr*.17,-rr*.48,rr*.09,0,7);cx.fill()}}
 else if(T==='auge'){cx.globalCompositeOperation='lighter';for(let k=0;k<4;k++){cx.strokeStyle=`rgba(120,220,255,${.5-k*.1})`;cx.lineWidth=4-k*.6;cx.beginPath();for(let i=0;i<=40;i++){const a=t*1.6+k*Math.PI/2+i*.12,rd=rr*(.3+i/40*1.9);cx[i?'lineTo':'moveTo'](Math.cos(a)*rd,Math.sin(a)*rd*.8)}cx.stroke()}
  cx.globalCompositeOperation='source-over';const g=cx.createRadialGradient(0,0,2,0,0,rr*.7);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#7ad8ff');g.addColorStop(1,'rgba(20,60,120,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,rr*.7,0,7);cx.fill();
  cx.fillStyle='#061a2e';cx.beginPath();cx.ellipse(0,0,rr*.12,rr*.32*(.6+.4*pulse),0,0,7);cx.fill()}
 else{cx.fillStyle='#3a1d10';cx.strokeStyle='#ff8a3d';cx.lineWidth=3;cx.beginPath();cx.moveTo(-rr*1.6,-rr*.3);cx.lineTo(-rr*.8,-rr*.8);cx.lineTo(rr*.8,-rr*.8);cx.lineTo(rr*1.6,-rr*.3);cx.lineTo(rr*.9,rr*.7);cx.lineTo(-rr*.9,rr*.7);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#5a2d18';for(const k of[-1,1])cx.fillRect(k*rr*1.1-rr*.12,-rr*.2,rr*.24,rr*.7);
  cx.fillStyle=`rgba(255,${120+80*pulse},60,1)`;cx.shadowColor='#ff8a3d';cx.shadowBlur=20;cx.beginPath();cx.arc(0,0,rr*.35,0,7);cx.fill()}
 cx.restore()}

/* Welt: Weltkoordinaten -> Bildschirm */
let VIEW={ox:0,oy:0,sc:1};
function fitView(top=54,bottom=10,right=0){const sc=Math.min((CW-right)/W,(CH-top-bottom)/H);VIEW={sc,ox:(CW-right-W*sc)/2,oy:top+(CH-top-bottom-H*sc)/2}}
/* Meteoriten als vorgezeichnete Bilder: Licht von links oben, Krater, Kante. Pro Meteor einmal gezeichnet, dann nur noch kopiert. */
function metSprite(h,s){const key=Math.round(s*40);if(h.spr&&h.sprK===key)return h.spr;
 const rr=h.r*s,R=Math.ceil(rr*1.2)+3,c=document.createElement('canvas');c.width=c.height=Math.ceil(R*2*DPR);const k=c.getContext('2d');k.scale(DPR,DPR);k.translate(R,R);
 const path=()=>{k.beginPath();h.pts.forEach((p,i)=>{const a=i/h.pts.length*Math.PI*2;k[i?'lineTo':'moveTo'](Math.cos(a)*rr*p,Math.sin(a)*rr*p)});k.closePath()};
 const g=k.createRadialGradient(-rr*.4,-rr*.45,rr*.1,0,0,rr*1.15);g.addColorStop(0,'#9c8798');g.addColorStop(.45,'#5f4c60');g.addColorStop(1,'#231a28');
 path();k.fillStyle=g;k.fill();k.save();path();k.clip();
 let q=h.pts.reduce((a,v,i)=>a+v*(i+3),0)*997;const rnd=()=>{q=(q*9301+49297)%233280;return q/233280};
 const nc=2+Math.floor(rr/9);for(let i=0;i<nc;i++){const a=rnd()*6.28,d=rnd()*rr*.6,cr=rr*(.1+rnd()*.17),x=Math.cos(a)*d,y=Math.sin(a)*d;
  k.fillStyle='rgba(20,12,26,.45)';k.beginPath();k.arc(x,y,cr,0,7);k.fill();k.strokeStyle='rgba(200,180,200,.22)';k.lineWidth=Math.max(.8,cr*.18);k.beginPath();k.arc(x+cr*.12,y+cr*.12,cr,-.3,2.1);k.stroke()}
 for(let i=0;i<rr*1.5;i++){k.fillStyle=rnd()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.12)';k.fillRect((rnd()-.5)*rr*2,(rnd()-.5)*rr*2,1.4,1.4)}
 const sh=k.createLinearGradient(-rr,-rr,rr,rr);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(10,4,16,.55)');k.fillStyle=sh;k.fillRect(-R,-R,R*2,R*2);k.restore();
 path();k.strokeStyle='rgba(190,165,190,.55)';k.lineWidth=1.2;k.stroke();
 h.spr={c,R};h.sprK=key;return h.spr}
/* Stimmung je Sektor: Staub, Sporen, Eis, Glut. Ohne Zufall pro Bild, damit nichts flackert. */
const AMB={guertel:{n:40,vx:0,vy:.02,c:'rgba(200,180,255,',sz:1.4,a:.25},nest:{n:46,vx:.004,vy:-.018,c:'rgba(255,110,150,',sz:2.2,a:.35},sturm:{n:70,vx:-.22,vy:.06,c:'rgba(190,240,255,',sz:1.2,a:.55,streak:1},zone:{n:50,vx:.006,vy:-.03,c:'rgba(255,160,80,',sz:1.8,a:.45}};
function ambience(w,t){const A=AMB[w.sec.id];if(!A)return;const v=VIEW,s=v.sc;cx.save();cx.beginPath();cx.rect(v.ox,v.oy,W*s,H*s);cx.clip();
 for(let i=0;i<A.n;i++){const fx=(i*.6180339)%1,fy=(i*.4142136)%1,sp=.6+((i*.7548)%1)*.8,x=((fx+t*A.vx*sp)%1+1)%1,y=((fy+t*A.vy*sp)%1+1)%1,px=v.ox+x*W*s,py=v.oy+y*H*s;
  const al=A.a*(.5+.5*Math.sin(t*1.7+i));cx.fillStyle=A.c+al+')';cx.strokeStyle=A.c+al+')';
  if(A.streak){cx.lineWidth=A.sz;cx.beginPath();cx.moveTo(px,py);cx.lineTo(px-A.vx*sp*60*s,py-A.vy*sp*60*s);cx.stroke()}else{cx.beginPath();cx.arc(px,py,A.sz*s*sp,0,7);cx.fill()}}
 cx.restore()}
function drawWorld(w,t,sel,holo){
 const v=VIEW,s=v.sc,X=x=>v.ox+x*s,Y=y=>v.oy+y*s;
 if(holo){cx.fillStyle='#04140f';cx.fillRect(0,0,CW,CH);cx.strokeStyle='rgba(63,224,207,.13)';cx.lineWidth=1;const gs=40*s,off=(t*30*s)%gs;
  for(let x=v.ox;x<=v.ox+W*s+1;x+=gs){cx.beginPath();cx.moveTo(x,v.oy);cx.lineTo(x,v.oy+H*s);cx.stroke()}
  for(let y=v.oy+off;y<=v.oy+H*s;y+=gs){cx.beginPath();cx.moveTo(v.ox,y);cx.lineTo(v.ox+W*s,y);cx.stroke()}}
 else{nebula(w.sec.c1,w.sec.c2,w.sec.neb,t);galaxy(CW*.3,CH*.35,Math.max(CW,CH)/(GALS||1000)*.7,.4+t*.003,.45);planet(CW*.82,-CH*.25+((t*4)%(CH*1.6)),Math.min(CW,CH)*.07,'#c9a0ff','#2a1240',true);stars(t,9);ambience(w,t)}
 cx.strokeStyle=holo?'rgba(63,224,207,.5)':'rgba(255,255,255,.12)';cx.lineWidth=1.5;cx.strokeRect(v.ox,v.oy,W*s,H*s);
 // Mutterschiff-Bucht unten
 if(!holo){cx.fillStyle='rgba(60,45,90,.85)';cx.beginPath();cx.moveTo(X(W/2-190),Y(H+4));cx.lineTo(X(W/2-140),Y(H-14));cx.lineTo(X(W/2+140),Y(H-14));cx.lineTo(X(W/2+190),Y(H+4));cx.fill();
  cx.fillStyle='rgba(255,190,120,.5)';cx.fillRect(X(W/2-110),Y(H-12),220*s,4*s)}
 // Erz
 for(const o of w.ore){const px=X(o.x),py=Y(o.y),rr=(o.gold?6:5)*s;cx.save();cx.translate(px,py);cx.rotate(t*1.5+o.ph);
  cx.fillStyle=o.gold?'#f2c14e':'#3fe0cf';cx.shadowColor=cx.fillStyle;cx.shadowBlur=10*s;cx.beginPath();cx.moveTo(0,-rr*1.4);cx.lineTo(rr,0);cx.lineTo(0,rr*1.4);cx.lineTo(-rr,0);cx.fill();cx.shadowBlur=0;
  cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.moveTo(0,-rr*1.4);cx.lineTo(rr*.35,-rr*.2);cx.lineTo(0,0);cx.fill();cx.restore();
  const tw=Math.sin(t*5+o.ph*3);if(tw>.7){const a=(tw-.7)/.3,L=(4+5*a)*s;cx.strokeStyle=`rgba(255,255,255,${a})`;cx.lineWidth=1;cx.beginPath();cx.moveTo(px-L,py-rr*.6);cx.lineTo(px+L,py-rr*.6);cx.moveTo(px,py-rr*.6-L);cx.lineTo(px,py-rr*.6+L);cx.stroke()}}
 // Hindernisse und Gegner
 for(const h of w.haz){const px=X(h.x),py=Y(h.y),rr=h.r*s;
  if(h.k==='met'&&!holo){const sp=metSprite(h,s);cx.save();cx.translate(px,py);cx.rotate(h.rot);cx.drawImage(sp.c,-sp.R,-sp.R,sp.R*2,sp.R*2);cx.restore()}
  else if(h.k==='met'){cx.save();cx.translate(px,py);cx.rotate(h.rot);cx.beginPath();h.pts.forEach((p,i)=>{const a=i/h.pts.length*Math.PI*2;cx[i?'lineTo':'moveTo'](Math.cos(a)*rr*p,Math.sin(a)*rr*p)});cx.closePath();
   cx.fillStyle=holo?'rgba(63,224,207,.18)':'#5b4a5e';cx.fill();cx.strokeStyle=holo?'#3fe0cf':'#8a7385';cx.lineWidth=1.5;cx.stroke();
   if(!holo){cx.fillStyle='#3e3142';cx.beginPath();cx.arc(rr*.25,-rr*.2,rr*.22,0,7);cx.fill()}cx.restore()}
  else if(h.k==='dr'){cx.save();cx.translate(px,py);cx.rotate(Math.atan2(h.vy,h.vx)+Math.PI/2);cx.fillStyle='#ff5a6e';cx.shadowColor='#ff5a6e';cx.shadowBlur=8;
   cx.beginPath();cx.moveTo(0,-rr*1.3);cx.lineTo(rr,rr);cx.lineTo(0,rr*.5);cx.lineTo(-rr,rr);cx.closePath();cx.fill();cx.restore()}
  else if(h.k==='sh'){cx.save();cx.translate(px,py);cx.fillStyle='#b05cff';cx.shadowColor='#b05cff';cx.shadowBlur=10;cx.beginPath();cx.moveTo(-rr*1.3,-rr*.4);cx.lineTo(rr*1.3,-rr*.4);cx.lineTo(rr*.5,rr);cx.lineTo(-rr*.5,rr);cx.closePath();cx.fill();
   cx.fillStyle='#ffd6ff';cx.beginPath();cx.arc(0,0,rr*.3,0,7);cx.fill();cx.restore()}
  else if(h.k==='eb'){cx.fillStyle='#ff9bd0';cx.shadowColor='#ff5fb0';cx.shadowBlur=8;cx.beginPath();cx.arc(px,py,rr,0,7);cx.fill();cx.shadowBlur=0}
  else if(h.big)drawBoss(h,px,py,rr,t,s)}
 {let bi=0;for(const h of w.haz){if(!h.big||h.dead)continue;const y0=Y(58+bi*26);cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(X(W/2-150),y0,300*s,8*s);cx.fillStyle=h.k==='boss'?'#ff8a3d':'#c07aff';cx.fillRect(X(W/2-150),y0,300*s*Math.max(0,h.hp)/h.max,8*s);cx.font='600 11px "IBM Plex Sans",sans-serif';cx.fillStyle='#f3ecf7';cx.textAlign='center';cx.fillText((h.k==='boss'?'ENDBOSS · ':'MINIBOSS · ')+h.name,X(W/2),y0+20*s);cx.textAlign='left';bi++}}
 cx.shadowBlur=0;
 // eigene Schüsse
 cx.strokeStyle='#ffd0dc';cx.shadowColor='#ff4f86';cx.shadowBlur=9;cx.lineCap='round';for(const p of w.shots){if(p.hm||p.ring)continue;cx.lineWidth=(1.2+1.1*Math.min(3,p.dmg||1))*s;cx.beginPath();cx.moveTo(X(p.x),Y(p.y));cx.lineTo(X(p.x-p.vx*.03),Y(p.y-p.vy*.03));cx.stroke()}cx.shadowBlur=0;cx.lineCap='butt';
 for(const p of w.shots){if(p.hm){const a=Math.atan2(p.vy,p.vx);cx.save();cx.translate(X(p.x),Y(p.y));cx.rotate(a);cx.fillStyle='rgba(255,150,60,.6)';cx.beginPath();cx.moveTo(-4*s,-2*s);cx.lineTo(-14*s,0);cx.lineTo(-4*s,2*s);cx.fill();cx.fillStyle='#f3ecf7';cx.fillRect(-4*s,-1.6*s,9*s,3.2*s);cx.fillStyle='#ff6b4a';cx.fillRect(4*s,-1.6*s,2*s,3.2*s);cx.restore()}else if(p.ring){cx.fillStyle='rgba(255,240,120,.8)';cx.beginPath();cx.arc(X(p.x),Y(p.y),2.2*s,0,7);cx.fill()}}
 // Sensoren des ausgewählten Schiffs
 if(sel&&sel.alive&&w.brain!=='plan'){const b=sel.b;for(let i=0;i<b.nr;i++){const v2=sel.ray[i],len=v2>0?(1-v2)*b.range:b.range;
   cx.strokeStyle=v2>0?`rgba(255,${200-150*v2},90,${.5+.5*v2})`:'rgba(63,224,207,.35)';cx.lineWidth=v2>0?2:1;cx.beginPath();cx.moveTo(X(sel.x),Y(sel.y));cx.lineTo(X(sel.x+b.cx[i]*len),Y(sel.y+b.cy[i]*len));cx.stroke();
   if(v2>0){cx.fillStyle='#ffd25a';cx.beginPath();cx.arc(X(sel.x+b.cx[i]*len),Y(sel.y+b.cy[i]*len),3,0,7);cx.fill()}}
  cx.strokeStyle='rgba(242,193,78,.8)';cx.lineWidth=1.5;cx.beginPath();cx.arc(X(sel.x),Y(sel.y),(b.r+9)*s,0,7);cx.stroke()}
 // Schiffe
 for(const sh of w.ships){if(!sh.alive){sh.tr=null;continue}const tr=sh.tr||(sh.tr=[]);for(let i=1;i<tr.length;i+=2)tr[i]+=2.6; /* Abgasstrahl treibt nach hinten weg */tr.push(sh.x,sh.y+sh.b.r*.7);if(tr.length>24)tr.splice(0,2);
  if(tr.length>=4){const n=tr.length/2;for(let i=1;i<n;i++){const a=i/n;cx.strokeStyle=hsl(sh.b.hue,90,68,a*.6);cx.lineWidth=Math.max(1,sh.b.r*.6*s*a);cx.beginPath();cx.moveTo(X(tr[i*2-2]),Y(tr[i*2-1]));cx.lineTo(X(tr[i*2]),Y(tr[i*2+1]));cx.stroke()}}}
 for(const sh of w.ships){if(!sh.alive)continue;const sp=Math.hypot(sh.out[0],sh.out[1]);
  drawShip(sh.g,sh.b,X(sh.x),Y(sh.y),s,{thrust:.3+.7*Math.min(1,sp),shield:sh.sh||w.shieldAll>0,inv:sh.inv>0?sh.inv:0,rot:sh.vx*.0012,cloak:sh.cloak});
  if(w.roles&&!sh.extra){const yy=Y(sh.y)+(sh.b.r+7)*s;cx.fillStyle=sh.g.role?'#ff6b7f':'#3fe0cf';cx.beginPath();if(sh.g.role){cx.moveTo(X(sh.x),yy-3*s);cx.lineTo(X(sh.x)+3*s,yy+2*s);cx.lineTo(X(sh.x)-3*s,yy+2*s)}else cx.arc(X(sh.x),yy,2.4*s,0,7);cx.fill()}
  if(sh.mine){cx.strokeStyle='#f2c14e';cx.lineWidth=2;cx.setLineDash([4,4]);cx.beginPath();cx.arc(X(sh.x),Y(sh.y),(sh.b.r+14)*s,0,7);cx.stroke();cx.setLineDash([]);cx.fillStyle='#f2c14e';cx.font='700 11px "IBM Plex Sans",sans-serif';cx.textAlign='center';cx.fillText('DU',X(sh.x),Y(sh.y)+(sh.b.r+26)*s);cx.textAlign='left'}}
 if(w.shieldAll>0){cx.fillStyle=`rgba(63,224,207,${.08*w.shieldAll})`;cx.fillRect(v.ox,v.oy,W*s,H*s)}
 // Effekte
 for(const f of w.fx){const px=X(f.x),py=Y(f.y),k=f.t/.7;
  if(f.k==='boom'){cx.fillStyle=`rgba(255,${180-120*k},80,${1-k})`;cx.beginPath();cx.arc(px,py,(f.r||10)*s*(.6+1.6*k),0,7);cx.fill();
   cx.strokeStyle=`rgba(255,240,200,${1-k})`;cx.lineWidth=2;cx.beginPath();cx.arc(px,py,(f.r||10)*s*(1+2.2*k),0,7);cx.stroke();
   const R0=(f.r||10)*s,nS=8+Math.min(10,Math.round((f.r||10)/4));cx.strokeStyle=`rgba(255,${210-90*k},120,${1-k})`;cx.lineWidth=1.6;cx.beginPath();for(let i=0;i<nS;i++){const a=i/nS*6.283+f.x*.37,d1=R0*(.4+2.4*k),d2=d1+R0*(.5+((i*.618)%1))*(1-k);cx.moveTo(px+Math.cos(a)*d1,py+Math.sin(a)*d1);cx.lineTo(px+Math.cos(a)*d2,py+Math.sin(a)*d2)}cx.stroke()}
  else if(f.k==='shield'){cx.strokeStyle=`rgba(63,224,207,${1-k})`;cx.lineWidth=3;cx.beginPath();cx.arc(px,py,(f.r*1.8+18*k)*s,0,7);cx.stroke()}
  else if(f.k==='hit'){cx.fillStyle=`rgba(255,107,127,${1-k})`;cx.beginPath();cx.arc(px,py,(8+14*k)*s,0,7);cx.fill()}
  else if(f.k==='pick'){cx.fillStyle=f.gold?`rgba(242,193,78,${1-k})`:`rgba(63,224,207,${1-k})`;cx.font=`700 ${12*s+4}px "IBM Plex Sans"`;cx.fillText('+',px,py-20*k*s)}
  else if(f.k==='ring'){cx.strokeStyle=`rgba(255,240,120,${1-k})`;cx.lineWidth=3*s*(1-k)+1;cx.beginPath();cx.arc(px,py,f.r*s*(.3+.9*k),0,7);cx.stroke()}
  else if(f.k==='blink'){cx.strokeStyle=`rgba(190,140,255,${1-k})`;cx.lineWidth=2;cx.beginPath();cx.arc(px,py,(6+20*k)*s,0,7);cx.stroke()}
  else if(f.k==='spark'){cx.fillStyle=`rgba(255,230,200,${1-k})`;cx.fillRect(px-2,py-2,4,4)}
  else if(f.k==='pop'){cx.fillStyle=`rgba(255,90,110,${1-k})`;cx.beginPath();cx.arc(px,py,6*(1+k)*s,0,7);cx.fill()}}}

/* ---------- Hintergrund: Galaxie und Planeten ---------- */
let GAL=null,GALS=0;
function makeGalaxy(){const s=Math.round(Math.max(600,Math.min(1400,Math.max(CW,CH)))),c=document.createElement('canvas');c.width=c.height=s;const k=c.getContext('2d'),R=s/2;
 const g=k.createRadialGradient(R,R,0,R,R,R*.55);g.addColorStop(0,'rgba(255,236,210,.9)');g.addColorStop(.12,'rgba(255,190,150,.4)');g.addColorStop(.5,'rgba(150,100,230,.07)');g.addColorStop(1,'rgba(0,0,0,0)');
 k.save();k.translate(R,R);k.scale(1,.42);k.translate(-R,-R);k.fillStyle=g;k.fillRect(0,0,s,s);k.restore();
 const rnd=mulberry(7);for(let i=0;i<9000;i++){const arm=i%3,t=Math.pow(rnd(),.75)*3.3,a=t*2.0+arm*2.094+gauss(rnd)*.32/(.5+t*.35),rr=t/3.3*R*.96;
  const x=R+Math.cos(a)*rr,y=R+Math.sin(a)*rr*.42,hue=t<.5?38:t<1.4?300-t*30:205+rnd()*30;
  k.fillStyle=`hsla(${hue},85%,${68+rnd()*28}%,${.12+rnd()*.55})`;const sz=rnd()<.025?2.2:1.1;k.fillRect(x,y,sz,sz)}
 GAL=c;GALS=s}
function galaxy(x,y,sc,rot,alpha){if(!GAL)makeGalaxy();const w=GALS*sc;cx.save();cx.globalAlpha=alpha;cx.globalCompositeOperation='lighter';cx.translate(x,y);cx.rotate(rot);cx.drawImage(GAL,-w/2,-w/2,w,w);cx.restore()}
function planet(x,y,r,c1,c2,ring){const g=cx.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r);g.addColorStop(0,c1);g.addColorStop(1,c2);
 if(ring){cx.strokeStyle='rgba(230,200,170,.35)';cx.lineWidth=r*.12;cx.beginPath();cx.ellipse(x,y,r*1.9,r*.45,-.25,Math.PI,2*Math.PI);cx.stroke()}
 cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
 const sh=cx.createRadialGradient(x+r*.5,y+r*.5,r*.2,x,y,r*1.05);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.55)');cx.fillStyle=sh;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
 if(ring){cx.strokeStyle='rgba(230,200,170,.45)';cx.lineWidth=r*.12;cx.beginPath();cx.ellipse(x,y,r*1.9,r*.45,-.25,0,Math.PI);cx.stroke()}}
function spaceBg(t,drift){nebula('#170b2c','#05030c','#6b3fa0',t);galaxy(CW*.72,CH*.22,Math.max(CW,CH)/(GALS||1000)*.6,-.35+t*.004,1);stars(t,drift);
 planet(CW*.9,CH*.92,Math.min(CW,CH)*.32,'#4fb3a8','#0c2a36',false);planet(CW*.1,CH*.18,Math.min(CW,CH)*.05,'#f0b27a','#5a2a1a',true)}

/* ---------- Mutterschiff im Querschnitt (Ameisenfarm-Ansicht) ---------- */
const MODS={eng:{x:-430,y:-118,w:215,h:236,name:'Maschinenraum',sub:'Bauteile & Antriebe'},lab:{x:-200,y:-118,w:255,h:110,name:'Labor',sub:'Gehirne, Regeln, Holodeck'},
 bridge:{x:70,y:-118,w:230,h:110,name:'Brücke',sub:'Sternkarte & Sektoren'},hangar:{x:-200,y:8,w:500,h:110,name:'Hangar',sub:'Brutkammer & Fließband'}};
let MS={cx:0,cy:0,sc:1};
const CREW=Array.from({length:1},(_,i)=>({room:['bridge'][i], /* nur noch du an Bord */p:Math.random(),v:(.05+Math.random()*.08)*(Math.random()<.5?-1:1),c:['#e8743f','#3fe0cf','#f2c14e','#a57cff'][i%4]}));
const msLayout=()=>{if(document.body.classList.contains('ph')){const t=PHH>0?PHH:40,sc=Math.min(CW/1150,(CH-t-70)/430);return{cx:CW/2+50*sc,cy:t+(CH-t-60)/2,sc}}const sc=Math.min(CW/1250,(CH-150)/480);return{cx:CW/2+50*sc,cy:CH*.44,sc}};
function drawMothership(t,hover){
 const L=msLayout(),sc=L.sc,c0=L.cx,c1=L.cy;MS={cx:c0,cy:c1,sc};
 cx.save();cx.translate(c0,c1+Math.sin(t*.5)*2*sc);cx.scale(sc,sc);
 // Triebwerksstrahlen
 cx.globalCompositeOperation='lighter';
 for(const yy of[-85,0,85]){const fl=.85+.15*Math.sin(t*11+yy)+.05*Math.random(),len=(yy?150:200)*fl;
  const g=cx.createLinearGradient(-520,0,-520-len,0);g.addColorStop(0,'rgba(255,250,230,1)');g.addColorStop(.15,'rgba(140,210,255,.9)');g.addColorStop(.5,'rgba(90,120,255,.45)');g.addColorStop(1,'rgba(80,60,255,0)');
  cx.fillStyle=g;cx.beginPath();cx.moveTo(-520,yy-24);cx.quadraticCurveTo(-520-len*.6,yy-10,-520-len,yy);cx.quadraticCurveTo(-520-len*.6,yy+10,-520,yy+24);cx.fill();
  const hg=cx.createRadialGradient(-522,yy,2,-522,yy,60);hg.addColorStop(0,'rgba(200,230,255,.9)');hg.addColorStop(1,'rgba(100,140,255,0)');cx.fillStyle=hg;cx.beginPath();cx.arc(-522,yy,60,0,7);cx.fill()}
 cx.globalCompositeOperation='source-over';
 // Heckflossen oben/unten
 const fin=(s)=>{cx.beginPath();cx.moveTo(-440,s*140);cx.lineTo(-500,s*245);cx.lineTo(-420,s*245);cx.lineTo(-300,s*150);cx.closePath();const g=cx.createLinearGradient(0,s*140,0,s*245);g.addColorStop(0,'#4a3d63');g.addColorStop(1,'#241c33');cx.fillStyle=g;cx.fill();cx.strokeStyle='#8f7fb8';cx.lineWidth=2;cx.stroke();
  cx.fillStyle='#e8743f';cx.fillRect(-480,s*232-4,40,8);cx.fillStyle=(Math.sin(t*3)>0)?'#ff5a6e':'#5a1a24';cx.beginPath();cx.arc(-495,s*242,5,0,7);cx.fill()};fin(-1);fin(1);
 // Triebwerksglocken
 for(const yy of[-85,0,85]){const g=cx.createLinearGradient(0,yy-34,0,yy+34);g.addColorStop(0,'#6a5a88');g.addColorStop(.5,'#3a2f52');g.addColorStop(1,'#1f182c');cx.fillStyle=g;
  cx.beginPath();cx.moveTo(-460,yy-26);cx.lineTo(-522,yy-36);cx.lineTo(-522,yy+36);cx.lineTo(-460,yy+26);cx.closePath();cx.fill();cx.strokeStyle='#a594cc';cx.lineWidth=2;cx.stroke();
  cx.strokeStyle=`rgba(140,200,255,${.6+.4*Math.sin(t*6+yy)})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(-521,yy,5,30,0,0,7);cx.stroke()}
 // Kommandoturm oben
 cx.beginPath();cx.moveTo(40,-160);cx.lineTo(90,-215);cx.lineTo(250,-215);cx.lineTo(290,-160);cx.closePath();{const g=cx.createLinearGradient(0,-215,0,-160);g.addColorStop(0,'#6b5a8c');g.addColorStop(1,'#2e2442');cx.fillStyle=g;cx.fill()}cx.strokeStyle='#a594cc';cx.lineWidth=2.5;cx.stroke();
 for(let i=0;i<9;i++){cx.fillStyle=(Math.floor(t*.8+i*1.7)%7===0)?'#2a2238':'#9fe6ff';cx.fillRect(100+i*17,-200,11,7)}
 cx.strokeStyle='#8f7fb8';cx.lineWidth=2;cx.beginPath();cx.moveTo(120,-215);cx.lineTo(120,-262);cx.moveTo(150,-215);cx.lineTo(150,-245);cx.stroke();
 cx.fillStyle=(Math.sin(t*4)>0)?'#ff5a6e':'#4a1520';cx.beginPath();cx.arc(120,-264,4,0,7);cx.fill();
 // Radarschüssel (dreht sich)
 {const k=Math.cos(t*1.2);cx.save();cx.translate(220,-228);cx.fillStyle='#8f7fb8';cx.fillRect(-3,0,6,14);cx.fillStyle='#c9bce6';cx.beginPath();cx.ellipse(0,-6,22*Math.abs(k)+3,10,0,Math.PI,2*Math.PI);cx.fill();cx.strokeStyle='#5a4e72';cx.lineWidth=1.5;cx.stroke();cx.fillStyle='#3fe0cf';cx.beginPath();cx.arc(k*8,-10,2.5,0,7);cx.fill();cx.restore()}
 // Kühlrippen oben
 for(let i=0;i<8;i++){const x=-400+i*26;cx.fillStyle='#3a3050';cx.beginPath();cx.moveTo(x,-158);cx.lineTo(x+14,-190);cx.lineTo(x+22,-190);cx.lineTo(x+10,-158);cx.fill();cx.fillStyle=`rgba(255,120,70,${.25+.2*Math.sin(t*2+i)})`;cx.fillRect(x+13,-189,8,3)}
 // Geschütztürme
 for(const[tx,ty,s]of[[-120,-160,-1],[-30,150,1],[330,-130,-1]]){const a=Math.sin(t*.7+tx)*.6;cx.save();cx.translate(tx,ty);cx.fillStyle='#4a3d63';cx.beginPath();cx.arc(0,0,16,s<0?Math.PI:0,s<0?2*Math.PI:Math.PI);cx.fill();cx.strokeStyle='#a594cc';cx.lineWidth=2;cx.stroke();
  cx.rotate(a);cx.fillStyle='#8f7fb8';cx.fillRect(-3,s*4,6,s*24);cx.fillRect(4,s*4,4,s*20);cx.restore()}
 // Kiel unten mit Hangartor
 cx.beginPath();cx.moveTo(-320,148);cx.lineTo(-280,185);cx.lineTo(220,185);cx.lineTo(260,148);cx.closePath();{const g=cx.createLinearGradient(0,148,0,185);g.addColorStop(0,'#3a2f52');g.addColorStop(1,'#1a1428');cx.fillStyle=g;cx.fill()}cx.strokeStyle='#8f7fb8';cx.lineWidth=2;cx.stroke();
 for(let i=0;i<12;i++){cx.fillStyle=i%2?'#f2c14e':'#1a1226';cx.fillRect(-100+i*16,170,16,6)}
 for(let i=0;i<6;i++){const on=(Math.floor(t*4)%6)===i;cx.fillStyle=on?'#fff1b0':'rgba(255,207,122,.35)';cx.beginPath();cx.arc(-250+i*40,180,3,0,7);cx.fill()}
 // Außenhülle
 const hull=[[-470,-150],[-430,-162],[-300,-168],[250,-168],[330,-140],[420,-80],[530,-12],[540,0],[530,12],[420,80],[330,140],[250,152],[-300,152],[-430,146],[-470,135]];
 const hp=()=>{cx.beginPath();hull.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath()};
 hp();const hg=cx.createLinearGradient(0,-168,0,152);hg.addColorStop(0,'#7a68a0');hg.addColorStop(.08,'#5d4d78');hg.addColorStop(.5,'#2e2442');hg.addColorStop(1,'#171225');cx.fillStyle=hg;cx.fill();
 cx.save();hp();cx.clip();
 // Panzerplatten
 const pr=mulberry(3);cx.lineWidth=1.5;for(let x=-470;x<540;x+=46)for(let y=-170;y<160;y+=34){if(x>-445&&x<315&&y>-135&&y<125)continue;cx.fillStyle=`rgba(255,255,255,${pr()*.06})`;cx.fillRect(x+2,y+2,42,30);cx.strokeStyle='rgba(10,6,20,.45)';cx.strokeRect(x+2,y+2,42,30)}
 // Nase: Sensorbalken und Farbstreifen
 cx.fillStyle='#e8743f';cx.beginPath();cx.moveTo(330,-140);cx.lineTo(350,-128);cx.lineTo(350,128);cx.lineTo(330,140);cx.fill();
 cx.fillStyle='rgba(232,116,63,.9)';cx.fillRect(-300,-150,560,7);cx.fillRect(-300,137,560,7);
 cx.fillStyle='rgba(255,255,255,.07)';cx.beginPath();cx.moveTo(-470,-150);cx.lineTo(540,0);cx.lineTo(540,-20);cx.lineTo(-470,-168);cx.fill();
 cx.restore();
 hp();cx.strokeStyle='#b8a8e0';cx.lineWidth=3;cx.stroke();
 // Bugfenster und Sensorauge
 for(let i=0;i<5;i++){cx.fillStyle='#9fe6ff';cx.globalAlpha=.55+.45*Math.sin(t*1.5+i);cx.beginPath();cx.moveTo(380+i*24,-52+i*9);cx.lineTo(396+i*24,-46+i*9);cx.lineTo(396+i*24,-36+i*9);cx.lineTo(380+i*24,-42+i*9);cx.fill()}cx.globalAlpha=1;
 {const g=cx.createRadialGradient(505,0,1,505,0,22);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#ff6b7f');g.addColorStop(1,'rgba(255,60,90,0)');cx.fillStyle=g;cx.globalAlpha=.6+.4*Math.sin(t*3);cx.beginPath();cx.arc(505,0,22,0,7);cx.fill();cx.globalAlpha=1}
 // Positionslichter und Schriftzug
 for(let i=0;i<20;i++){const lit=(Math.floor(t*6)%20)===i;cx.fillStyle=lit?'#fff1b0':'rgba(255,207,122,.45)';cx.fillRect(-420+i*36,-159,7,3);cx.fillRect(-420+i*36,143,7,3)}
 cx.fillStyle='rgba(232,224,242,.75)';cx.font='700 14px "IBM Plex Sans",sans-serif';cx.fillText('SCHWARM-1',-150,166);
 // Querschnitt-Rahmen
 cx.fillStyle='#0b0814';cx.fillRect(-440,-128,750,256);cx.strokeStyle='#4a3d63';cx.lineWidth=6;cx.strokeRect(-443,-131,756,262);cx.strokeStyle='rgba(159,230,255,.25)';cx.lineWidth=1;cx.strokeRect(-447,-135,764,270);
 cx.fillStyle='#0b0814';cx.fillRect(-440,-128,750,256);
 cx.fillStyle='#3a3050';cx.fillRect(-440,-2,750,10);// Deck-Trennung
 // Räume
 for(const[k,r]of Object.entries(MODS)){const hv=hover===k;cx.save();cx.beginPath();cx.rect(r.x,r.y,r.w,r.h);cx.clip();ROOMDRAW[k](r,t);cx.restore();
  cx.strokeStyle=hv?'#f2c14e':'rgba(165,148,204,.55)';cx.lineWidth=hv?4:2;if(hv){cx.shadowColor='#f2c14e';cx.shadowBlur=24}cx.strokeRect(r.x,r.y,r.w,r.h);cx.shadowBlur=0;
  if(hv){cx.fillStyle='rgba(242,193,78,.08)';cx.fillRect(r.x,r.y,r.w,r.h)}
  if(typeof U==='function'&&!U(k)){cx.fillStyle='rgba(6,3,12,.72)';cx.fillRect(r.x,r.y,r.w,r.h);cx.strokeStyle='rgba(255,107,127,.35)';cx.lineWidth=2;cx.setLineDash([8,6]);cx.strokeRect(r.x+4,r.y+4,r.w-8,r.h-8);cx.setLineDash([])}}
 // Crew
 for(const m of CREW){const r=MODS[m.room];m.p+=m.v*.016;if(m.p<0||m.p>1){m.v*=-1;m.p=clamp(m.p,0,1)}
  const x=r.x+20+(r.w-40)*m.p,y=r.y+r.h-6,step=Math.sin(t*10+m.p*40)*2;cx.fillStyle=m.c;cx.fillRect(x-3,y-14,6,9);cx.fillStyle='#f2d6c0';cx.beginPath();cx.arc(x,y-17,3.2,0,7);cx.fill();
  cx.strokeStyle='#2a2238';cx.lineWidth=2;cx.beginPath();cx.moveTo(x-1.5,y-5);cx.lineTo(x-1.5+step,y);cx.moveTo(x+1.5,y-5);cx.lineTo(x+1.5-step,y);cx.stroke()}
 cx.restore();return MS}
const ROOMDRAW={
 eng(r,t){const g=cx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#3a1812');g.addColorStop(1,'#1a0806');cx.fillStyle=g;cx.fillRect(r.x,r.y,r.w,r.h);
  const x=r.x+r.w*.5,y=r.y+r.h*.5,p=.5+.5*Math.sin(t*3);for(let i=0;i<4;i++){cx.fillStyle='#4a2a22';cx.fillRect(r.x,r.y+24+i*52,r.w,7);cx.fillStyle='rgba(255,140,70,.5)';cx.fillRect(r.x+((t*50+i*60)%(r.w+40))-20,r.y+26+i*52,16,3)}
  cx.fillStyle='#2b1814';cx.fillRect(x-38,r.y+10,76,r.h-20);const rg=cx.createRadialGradient(x,y,4,x,y,70);rg.addColorStop(0,`rgba(255,${200+40*p},140,1)`);rg.addColorStop(.35,'rgba(255,120,50,.8)');rg.addColorStop(1,'rgba(255,80,40,0)');
  cx.fillStyle=rg;cx.beginPath();cx.arc(x,y,70,0,7);cx.fill();cx.strokeStyle='#ffb070';cx.lineWidth=2.5;for(let i=0;i<4;i++){cx.beginPath();cx.arc(x,y,24+i*7+p*3,t*(1+i*.3),t*(1+i*.3)+2.2);cx.stroke()}
  for(let i=0;i<5;i++){cx.fillStyle=Math.sin(t*3+i)>0?'#7be07b':'#2a4a2a';cx.fillRect(r.x+12,r.y+30+i*16,8,8);cx.fillRect(r.x+r.w-20,r.y+30+i*16,8,8)}},
 lab(r,t){const g=cx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#0f3230');g.addColorStop(1,'#061412');cx.fillStyle=g;cx.fillRect(r.x,r.y,r.w,r.h);
  const x=r.x+r.w*.5,y=r.y+r.h-18;cx.fillStyle='#14403c';cx.beginPath();cx.ellipse(x,y,48,9,0,0,7);cx.fill();
  const hb=cx.createLinearGradient(0,r.y+10,0,y);hb.addColorStop(0,'rgba(63,224,207,0)');hb.addColorStop(1,'rgba(63,224,207,.3)');cx.fillStyle=hb;cx.beginPath();cx.moveTo(x-46,y);cx.lineTo(x-30,r.y+12);cx.lineTo(x+30,r.y+12);cx.lineTo(x+46,y);cx.fill();
  const L=[4,3,2];const P=L.map((n,li)=>Array.from({length:n},(_,i)=>({x:x-26+li*26,y:r.y+22+(i+.5)*(60/n)})));cx.lineWidth=1;
  for(let li=0;li<2;li++)for(const a of P[li])for(const b of P[li+1]){cx.strokeStyle=`rgba(63,224,207,${.3+.3*Math.sin(t*3+a.y+b.y)})`;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}
  for(const l of P)for(const p of l){cx.fillStyle='#c8fff4';cx.beginPath();cx.arc(p.x,p.y,3,0,7);cx.fill()}
  for(let i=0;i<3;i++){cx.fillStyle='rgba(120,255,160,.3)';cx.fillRect(r.x+12+i*14,r.y+r.h-50,10,40);cx.fillStyle='#c8ffd8';cx.beginPath();cx.arc(r.x+17+i*14,r.y+r.h-16-((t*30+i*20)%30),2,0,7);cx.fill()}
  for(let i=0;i<2;i++){cx.fillStyle='#0a1f1d';cx.fillRect(r.x+r.w-70,r.y+14+i*40,56,30);cx.strokeStyle='#3fe0cf';cx.lineWidth=1.5;cx.beginPath();for(let k=0;k<=10;k++){const xx=r.x+r.w-66+k*4.8,yy=r.y+40+i*40-((Math.sin(k*.9+t*2+i)+1)*8);cx[k?'lineTo':'moveTo'](xx,yy)}cx.stroke()}},
 bridge(r,t){cx.fillStyle='#0b1428';cx.fillRect(r.x,r.y,r.w,r.h);cx.fillStyle='#02040c';cx.fillRect(r.x+10,r.y+10,r.w-20,50);
  for(let i=0;i<30;i++){const sx=r.x+10+((i*53+t*12)%(r.w-20)),sy=r.y+14+(i*37)%42;cx.fillStyle=`rgba(255,255,255,${.4+.4*Math.sin(t+i)})`;cx.fillRect(sx,sy,1.5,1.5)}
  const pg=cx.createRadialGradient(r.x+r.w-50,r.y+60,4,r.x+r.w-50,r.y+60,40);pg.addColorStop(0,'#e8743f');pg.addColorStop(1,'#3a1430');cx.fillStyle=pg;cx.beginPath();cx.arc(r.x+r.w-50,r.y+66,36,0,7);cx.fill();
  cx.strokeStyle='#5a6a9a';cx.lineWidth=3;cx.strokeRect(r.x+10,r.y+10,r.w-20,50);
  for(let i=0;i<3;i++){cx.fillStyle='#1d2a48';cx.fillRect(r.x+22+i*68,r.y+70,50,16);cx.fillStyle=['#3fe0cf','#f2c14e','#ff6b7f'][i];cx.globalAlpha=.6+.4*Math.sin(t*2+i);cx.fillRect(r.x+26+i*68,r.y+73,42,5);cx.globalAlpha=1}
  cx.strokeStyle='rgba(63,224,207,.6)';cx.lineWidth=1;cx.beginPath();cx.arc(r.x+r.w*.5,r.y+35,14+3*Math.sin(t*2),0,7);cx.stroke()},
 hangar(r,t){const g=cx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#241c36');g.addColorStop(1,'#120c1e');cx.fillStyle=g;cx.fillRect(r.x,r.y,r.w,r.h);
  // offenes Tor rechts unten
  cx.fillStyle='#03020a';cx.fillRect(r.x+r.w-120,r.y+r.h-26,110,26);for(let i=0;i<8;i++){cx.fillStyle=i%2?'#f2c14e':'#1a1226';cx.fillRect(r.x+r.w-120+i*14,r.y+r.h-30,14,4)}
  // Brutkammer links
  cx.fillStyle='#2e2446';cx.fillRect(r.x+8,r.y+14,64,r.h-30);const bp=.5+.5*Math.sin(t*2.5);cx.fillStyle=`rgba(165,124,255,${.35+.4*bp})`;cx.fillRect(r.x+16,r.y+24,48,r.h-50);
  cx.strokeStyle='#a57cff';cx.lineWidth=2;cx.strokeRect(r.x+16,r.y+24,48,r.h-50);
  // Fließband
  const by=r.y+r.h-22;cx.fillStyle='#3a3050';cx.fillRect(r.x+72,by,r.w-200,10);cx.fillStyle='#5a4e72';for(let i=0;i<30;i++){const xx=r.x+72+((i*22+t*30)%(r.w-200));cx.fillRect(xx,by+2,10,3)}
  const n=Math.min(7,S.pop.length);for(let i=0;i<n;i++){const gn=S.pop[i],xx=r.x+100+((i*(r.w-230)/Math.max(1,n)+t*30)%(r.w-210));drawShip(gn,body(gn),xx,by-12,1.05,{thrust:.1})}
  // Kran
  const kx=r.x+150+Math.sin(t*.7)*80;cx.strokeStyle='#8a7aa8';cx.lineWidth=3;cx.beginPath();cx.moveTo(r.x+72,r.y+12);cx.lineTo(r.x+r.w-130,r.y+12);cx.stroke();cx.fillStyle='#8a7aa8';cx.fillRect(kx-10,r.y+10,20,8);
  cx.beginPath();cx.moveTo(kx,r.y+18);cx.lineTo(kx,r.y+40+10*Math.sin(t*1.3));cx.stroke();cx.fillStyle='#f2c14e';cx.beginPath();cx.arc(kx,r.y+42+10*Math.sin(t*1.3),4,0,7);cx.fill()}};
function modPos(k){const m=MODS[k];return{x:MS.cx+(m.x+m.w/2)*MS.sc,y:MS.cy+(m.y+2)*MS.sc}}
function modRect(k){const m=MODS[k];return{x:MS.cx+m.x*MS.sc,y:MS.cy+m.y*MS.sc,w:m.w*MS.sc,h:m.h*MS.sc}}

/* ---------- Räume ---------- */
function roomBg(kind,t){
 const pal={hangar:['#20162c','#0c0814'],eng:['#2c1210','#0e0505'],lab:['#0c2422','#040c0c'],bridge:['#101a30','#04060e']}[kind];
 const g=cx.createLinearGradient(0,0,0,CH);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);cx.fillStyle=g;cx.fillRect(0,0,CW,CH);
 // Boden-Perspektive
 cx.strokeStyle='rgba(255,255,255,.05)';cx.lineWidth=1;const hz=CH*.62;for(let i=-12;i<=12;i++){cx.beginPath();cx.moveTo(CW/2+i*30,hz);cx.lineTo(CW/2+i*CW*.16,CH);cx.stroke()}
 for(let k=0;k<8;k++){const y=hz+(CH-hz)*Math.pow(k/8,1.8);cx.beginPath();cx.moveTo(0,y);cx.lineTo(CW,y);cx.stroke()}
 if(kind==='eng'){const x=CW*.16,y=CH*.48,p=.5+.5*Math.sin(t*3);
  for(let i=0;i<5;i++){cx.fillStyle='#3a2420';cx.fillRect(0,CH*.18+i*CH*.11,CW,10);cx.fillStyle='rgba(255,120,60,.25)';cx.fillRect(((t*60+i*170)%(CW+200))-100,CH*.18+i*CH*.11+3,60,4)}
  cx.fillStyle='#2a1a18';cx.fillRect(x-CW*.07,CH*.12,CW*.14,CH*.72);const rg=cx.createRadialGradient(x,y,5,x,y,CW*.12);rg.addColorStop(0,`rgba(255,${190+40*p},120,1)`);rg.addColorStop(.4,'rgba(255,110,50,.7)');rg.addColorStop(1,'rgba(255,80,40,0)');
  cx.fillStyle=rg;cx.beginPath();cx.arc(x,y,CW*.12,0,7);cx.fill();cx.strokeStyle='#ffb070';cx.lineWidth=3;for(let i=0;i<6;i++){cx.beginPath();cx.arc(x,y,CW*.045+i*6+p*4,t+i,t+i+2);cx.stroke()}}
 else if(kind==='lab'){const x=CW*.18,y=CH*.62;cx.fillStyle='#0f3532';cx.beginPath();cx.ellipse(x,y,CW*.13,CH*.05,0,0,7);cx.fill();
  const bg2=cx.createLinearGradient(0,y-CH*.5,0,y);bg2.addColorStop(0,'rgba(63,224,207,0)');bg2.addColorStop(1,'rgba(63,224,207,.25)');cx.fillStyle=bg2;cx.beginPath();cx.moveTo(x-CW*.12,y);cx.lineTo(x-CW*.08,y-CH*.46);cx.lineTo(x+CW*.08,y-CH*.46);cx.lineTo(x+CW*.12,y);cx.fill();
  if(has('brut')||S.netW)drawNetHolo(x,y-CH*.26,Math.min(CW*.2,300),CH*.36,t);
  for(let i=0;i<3;i++){const tx=CW*(.04+i*.035),ty=CH*.82;cx.fillStyle='rgba(120,255,160,.35)';cx.fillRect(tx,ty-60,18,60);cx.fillStyle='rgba(200,255,220,.8)';cx.beginPath();cx.arc(tx+9,ty-10-((t*40+i*30)%50),3,0,7);cx.fill()}}
 else if(kind==='bridge'){const wy=CH*.08,wh=CH*.5;cx.save();cx.beginPath();cx.moveTo(CW*.05,wy+wh);cx.lineTo(CW*.12,wy);cx.lineTo(CW*.88,wy);cx.lineTo(CW*.95,wy+wh);cx.closePath();cx.clip();
  cx.fillStyle='#030512';cx.fillRect(0,0,CW,CH);stars(t,1);const pg=cx.createRadialGradient(CW*.7,wy+wh*.9,10,CW*.7,wy+wh*.9,CH*.4);pg.addColorStop(0,'#e8743f');pg.addColorStop(.6,'#7a2f4a');pg.addColorStop(1,'#1a0a1a');cx.fillStyle=pg;cx.beginPath();cx.arc(CW*.7,wy+wh*1.15,CH*.35,0,7);cx.fill();cx.restore();
  cx.strokeStyle='#5a6a9a';cx.lineWidth=6;cx.beginPath();cx.moveTo(CW*.05,wy+wh);cx.lineTo(CW*.12,wy);cx.lineTo(CW*.88,wy);cx.lineTo(CW*.95,wy+wh);cx.stroke()}
 else if(kind==='hangar'){cx.fillStyle='#08060e';cx.fillRect(CW*.25,CH*.06,CW*.5,CH*.34);cx.save();cx.beginPath();cx.rect(CW*.25,CH*.06,CW*.5,CH*.34);cx.clip();stars(t,2,.8);cx.restore();
  cx.strokeStyle='#f2c14e';cx.lineWidth=3;cx.strokeRect(CW*.25,CH*.06,CW*.5,CH*.34);
  for(let i=0;i<10;i++){cx.fillStyle=i%2?'#f2c14e':'#1a1226';cx.fillRect(CW*.25+i*CW*.05,CH*.4,CW*.05,8)}}}

/* Hologramm des Champion-Netzes im Labor */
let HOLO_NET=null;
function drawNetHolo(x,y,w,h,t){const g=HOLO_NET;const nr=nRays(),nh=nHid();
 const L=[Array.from({length:Math.min(nr*2+8,18)},(_,i)=>i),Array.from({length:nh},(_,i)=>i),[0,1,2,3]];
 const pos=L.map((l,li)=>l.map((_,i)=>({x:x-w/2+w*li/2,y:y-h/2+h*(i+.5)/l.length})));
 cx.lineWidth=1;
 for(let li=0;li<2;li++)for(let a=0;a<pos[li].length;a++)for(let b=0;b<pos[li+1].length;b++){let wt=.3;
  if(g){wt=li===0?g.w[b*NIN+(a<nr?a:a<nr*2?MAXR+a-nr:2*MAXR+a-nr*2)]:g.w[OFF_W2+b*MAXH+a]}
  cx.strokeStyle=wt>0?`rgba(63,224,207,${Math.min(.8,Math.abs(wt)*.25)})`:`rgba(255,107,127,${Math.min(.8,Math.abs(wt)*.25)})`;
  cx.beginPath();cx.moveTo(pos[li][a].x,pos[li][a].y);cx.lineTo(pos[li+1][b].x,pos[li+1][b].y);cx.stroke()}
 for(const l of pos)for(const p of l){cx.fillStyle=`rgba(190,255,245,${.6+.4*Math.sin(t*3+p.y)})`;cx.beginPath();cx.arc(p.x,p.y,4,0,7);cx.fill()}}

/* Netz als Diagramm (für Schiffsinspektor) */
function drawNetTo(c,g,act){const k=c.getContext('2d'),w=c.width,h=c.height;k.clearRect(0,0,w,h);
 const nr=nRays(),nh=nHid(),ins=[];for(let i=0;i<nr;i++)ins.push(['G'+(i+1),i]);for(let i=0;i<nr;i++)ins.push(['E'+(i+1),MAXR+i]);['x','y','vx','vy','Erz→','Erz↓','Ziel→','Ziel↓'].forEach((n,i)=>ins.push([n,2*MAXR+i]));
 const outs=['links/rechts','hoch/runter','Feuer','Sprung'];
 const P=(n,i,col)=>({x:[34,w/2,w-70][col],y:12+(h-24)*(i+.5)/n});
 for(let j=0;j<nh;j++)for(let a=0;a<ins.length;a++){const wt=g.w[j*NIN+ins[a][1]],p=P(ins.length,a,0),q=P(nh,j,1);k.strokeStyle=wt>0?`rgba(63,224,207,${Math.min(.9,Math.abs(wt)*.3)})`:`rgba(255,107,127,${Math.min(.9,Math.abs(wt)*.3)})`;k.lineWidth=Math.min(3,Math.abs(wt));k.beginPath();k.moveTo(p.x,p.y);k.lineTo(q.x,q.y);k.stroke()}
 for(let o=0;o<4;o++)for(let j=0;j<nh;j++){const wt=g.w[OFF_W2+o*MAXH+j],p=P(nh,j,1),q=P(4,o,2);k.strokeStyle=wt>0?`rgba(63,224,207,${Math.min(.9,Math.abs(wt)*.3)})`:`rgba(255,107,127,${Math.min(.9,Math.abs(wt)*.3)})`;k.lineWidth=Math.min(3,Math.abs(wt));k.beginPath();k.moveTo(p.x,p.y);k.lineTo(q.x,q.y);k.stroke()}
 k.font='10px "IBM Plex Sans"';k.fillStyle='#b9a8c9';
 ins.forEach((n,i)=>{const p=P(ins.length,i,0);k.fillStyle=act&&act[n[1]]>0?'#ffd25a':'#b9a8c9';k.beginPath();k.arc(p.x,p.y,3,0,7);k.fill();k.fillText(n[0],2,p.y+3)});
 for(let j=0;j<nh;j++){const p=P(nh,j,1);k.fillStyle='#f3ecf7';k.beginPath();k.arc(p.x,p.y,5,0,7);k.fill()}
 outs.forEach((n,i)=>{const p=P(4,i,2);k.fillStyle='#f2c14e';k.beginPath();k.arc(p.x,p.y,4,0,7);k.fill();k.fillStyle='#b9a8c9';k.fillText(n,p.x+7,p.y+3)})}

/* KOBI-Gesicht */
const kf=document.getElementById('kface'),kk=kf.getContext('2d');
function drawKobi(t,talk){kk.clearRect(0,0,116,116);kk.fillStyle='#1c1230';kk.strokeStyle='#3fe0cf';kk.lineWidth=4;kk.beginPath();kk.roundRect(8,14,100,88,22);kk.fill();kk.stroke();
 kk.strokeStyle='#3fe0cf';kk.beginPath();kk.moveTo(58,14);kk.lineTo(58,4);kk.stroke();kk.fillStyle=Math.sin(t*5)>0?'#ff6b7f':'#f2c14e';kk.beginPath();kk.arc(58,4,4,0,7);kk.fill();
 const blink=(t%4)<.12;kk.fillStyle='#3fe0cf';for(const ex of[38,78]){if(blink)kk.fillRect(ex-9,46,18,3);else{kk.beginPath();kk.arc(ex,46,9,0,7);kk.fill();kk.fillStyle='#fff';kk.beginPath();kk.arc(ex+3,43,3,0,7);kk.fill();kk.fillStyle='#3fe0cf'}}
 const mo=talk?4+4*Math.abs(Math.sin(t*14)):2;kk.fillStyle='#3fe0cf';kk.beginPath();kk.roundRect(40,72-mo/2,36,mo+2,3);kk.fill()}

/* ---------- Seitenleiste im Einsatz: Sensoren und Gehirn des ausgewählten Schiffs ---------- */
const PH=new Float32Array(MAXH),PO=new Float32Array(NOUT);
function drawRunPanel(w,s,x,y,pw,ph){if(!s)return;const b=s.b,br=s.br||w.brain,inp=s.inp,F='"IBM Plex Sans",sans-serif';
 cx.save();cx.fillStyle='rgba(14,8,26,.82)';cx.strokeStyle='rgba(63,224,207,.35)';cx.lineWidth=1;cx.beginPath();cx.roundRect(x,y,pw,ph,10);cx.fill();cx.stroke();
 const L=x+12,R=x+pw-12,IW=R-L;let yy=y+22;
 const head=t=>{cx.fillStyle='#e8743f';cx.font=`700 10.5px ${F}`;cx.fillText(t.toUpperCase(),L,yy);yy+=14};
 const arrow=(ax,ay,dx,dy,len,col)=>{const d=Math.hypot(dx,dy);cx.strokeStyle=col;cx.fillStyle=col;cx.lineWidth=2;cx.beginPath();cx.arc(ax,ay,len+3,0,7);cx.globalAlpha=.25;cx.stroke();cx.globalAlpha=1;
  if(d<.05){cx.beginPath();cx.arc(ax,ay,2.5,0,7);cx.fill();return}const ux=dx/d,uy=dy/d,l=len*Math.min(1,d),ex=ax+ux*l,ey=ay+uy*l,hd=Math.min(6,len*.55);
  cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(ex,ey);cx.stroke();cx.beginPath();cx.moveTo(ex+ux*2,ey+uy*2);cx.lineTo(ex-ux*hd-uy*hd*.7,ey-uy*hd+ux*hd*.7);cx.lineTo(ex-ux*hd+uy*hd*.7,ey-uy*hd-ux*hd*.7);cx.fill()};
 cx.fillStyle='#f3ecf7';cx.font=`600 14px ${F}`;cx.fillText((s.mine?'Du: ':'')+shipName(s.g),L,yy);yy+=17;
 const BRC={pilot:'#f2c14e',regel:'#e8743f',netz:'#3fe0cf',plan:'#c07aff'};const brl=br==='netz'&&(has('brut')&&!s.br)?'Neuronetz (gezüchtet)':br==='netz'?'Lernnetz (ahmt dich nach)':brName(br);
 cx.fillStyle=BRC[br]||'#b9a8c9';cx.font=`600 12px ${F}`;cx.fillText('Gehirn: '+brl+(s.alive?'':' · zerstört'),L,yy);yy+=18;
 if(w.roles&&!s.extra){cx.fillStyle=s.g.role?'#ff6b7f':'#3fe0cf';cx.fillText('Rolle: '+ROLES[s.g.role||0],L,yy-2);yy+=16}
 // Sensoren
 head('Sensoren (G = Gefahr, E = Erz)');
 const nr=b.nr,rowH=Math.min(15,Math.max(10,(ph*.34)/nr));
 for(let i=0;i<nr;i++){const cy0=yy+i*rowH;arrow(L+7,cy0-3,b.cx[i],b.cy[i],6,'#b9a8c9');
  const bw=(IW-26)/2-4,g=inp[i],e=inp[MAXR+i];
  cx.fillStyle='rgba(255,255,255,.07)';cx.fillRect(L+20,cy0-8,bw,rowH-4);cx.fillRect(L+24+bw,cy0-8,bw,rowH-4);
  cx.fillStyle='#ff9a4a';cx.fillRect(L+20,cy0-8,bw*g,rowH-4);cx.fillStyle='#3fe0cf';cx.fillRect(L+24+bw,cy0-8,bw*e,rowH-4)}
 cx.fillStyle='#8e7fa3';cx.font=`10px ${F}`;cx.fillText('G',L+20,yy-11+0);cx.fillText('E',L+24+(IW-26)/2-4,yy-11);
 yy+=nr*rowH+6;
 // Kompass
 const ky=yy+14;arrow(L+14,ky,inp[2*MAXR+4],inp[2*MAXR+5],11,'#3fe0cf');arrow(L+IW/2+14,ky,inp[2*MAXR+6],inp[2*MAXR+7],11,'#ff6b7f');
 cx.fillStyle='#b9a8c9';cx.font=`11px ${F}`;cx.fillText('Erz-Kompass',L+32,ky+4);cx.fillText('Ziel',L+IW/2+32,ky+4);yy=ky+26;
 // Entscheidung
 head(br==='pilot'?'Deine Steuerung':br==='regel'?'Regeln':br==='plan'?'Flugplan':'Neuronales Netz');
 const rest=y+ph-yy-78;
 if(br==='pilot'){arrow(L+26,yy+20,s.out[0],s.out[1],18,'#f2c14e');cx.fillStyle='#b9a8c9';cx.font=`11.5px ${F}`;
  cx.fillText(!b.wpn?'keine Waffe an Bord':s.out[2]>0?'Bordcomputer feuert':'kein Ziel in Reichweite',L+58,yy+16);if(w.rec&&has('kern'))cx.fillText('Aufnahme: '+w.rec.length+' Beispiele',L+58,yy+32);yy+=50}
 else if(br==='regel'){const rl=s.g.rl||S.rules,R2=[['weich','Gefahr < '+pct(rl.dodge)+' → ausweichen'],['erz','Erz < '+pct(rl.ore)+' → hinfliegen'],['mitte','sonst → zur Mitte'],['fire','Ziel über mir → feuern']];
  cx.font=`11.5px ${F}`;for(const[k,t]of R2){if(k==='fire'&&!b.wpn)continue;const on=k==='fire'?s.fire:s.act===k;cx.fillStyle=on?'rgba(232,116,63,.25)':'transparent';cx.fillRect(L-4,yy-11,IW+8,16);cx.fillStyle=on?'#ffd2b8':'#8e7fa3';cx.fillText((on?'▶ ':'   ')+t,L,yy);yy+=17}yy+=4}
 else if(br==='plan'){cx.fillStyle='#b9a8c9';cx.font=`11.5px ${F}`;cx.fillText('Ignoriert die Sensoren. Sekunde '+Math.floor(w.t)+' des Plans.',L,yy+4);yy+=22}
 else{const nh=nHid();netFwd(s.g.w,inp,nh,PO,PH);const ins=[];for(let i=0;i<nr;i++)ins.push(i);for(let i=0;i<nr;i++)ins.push(MAXR+i);for(let i=0;i<8;i++)ins.push(2*MAXR+i);
  const hh=Math.max(90,Math.min(190,rest)),P=(n,i,col)=>({x:L+[4,IW*.5,IW-4][col],y:yy+hh*(i+.5)/n});
  for(let j=0;j<nh;j++)for(let a=0;a<ins.length;a++){const v=inp[ins[a]];if(!v)continue;const wt=s.g.w[j*NIN+ins[a]]*v,p=P(ins.length,a,0),q=P(nh,j,1);
   cx.strokeStyle=wt>0?`rgba(63,224,207,${Math.min(.9,Math.abs(wt)*.4)})`:`rgba(255,107,127,${Math.min(.9,Math.abs(wt)*.4)})`;cx.lineWidth=1;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.stroke()}
  for(let o=0;o<3;o++)for(let j=0;j<nh;j++){const wt=s.g.w[OFF_W2+o*MAXH+j]*PH[j],p=P(nh,j,1),q=P(3,o,2);
   cx.strokeStyle=wt>0?`rgba(63,224,207,${Math.min(.9,Math.abs(wt)*.4)})`:`rgba(255,107,127,${Math.min(.9,Math.abs(wt)*.4)})`;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.stroke()}
  ins.forEach((k,a)=>{const p=P(ins.length,a,0),v=Math.abs(inp[k]);cx.fillStyle=v>0?`rgba(255,210,90,${.4+.6*Math.min(1,v)})`:'#3a2e4a';cx.beginPath();cx.arc(p.x,p.y,2.6,0,7);cx.fill()});
  for(let j=0;j<nh;j++){const p=P(nh,j,1),v=PH[j];cx.fillStyle=v>0?`rgba(63,224,207,${.25+.75*v})`:`rgba(255,107,127,${.25-.75*v})`;cx.beginPath();cx.arc(p.x,p.y,6,0,7);cx.fill();cx.strokeStyle='#f3ecf7';cx.lineWidth=1;cx.stroke()}
  for(let o=0;o<3;o++){const p=P(3,o,2);cx.fillStyle='#f2c14e';cx.beginPath();cx.arc(p.x,p.y,4,0,7);cx.fill()}
  cx.fillStyle='#8e7fa3';cx.font=`10px ${F}`;cx.fillText('Sensoren',L,yy+hh+12);cx.textAlign='center';cx.fillText('Neuronen',L+IW*.5,yy+hh+12);cx.textAlign='right';cx.fillText('Steuerung',R,yy+hh+12);cx.textAlign='left';yy+=hh+22}
 // Ausgänge
 const outs=[['links/rechts',s.out[0],1],['hoch/runter',s.out[1],1],['Feuer',s.out[2],0]];
 for(const[n,v,sym]of outs){if(n==='Feuer'&&!b.wpn)continue;if(yy>y+ph-10)break;cx.fillStyle='#b9a8c9';cx.font=`11px ${F}`;cx.fillText(n,L,yy+4);const bx=L+80,bw=IW-80;
  cx.fillStyle='rgba(255,255,255,.07)';cx.fillRect(bx,yy-5,bw,10);cx.fillStyle='#f2c14e';const vv=clamp(v,-1,1);
  if(sym)cx.fillRect(vv>0?bx+bw/2:bx+bw/2+bw/2*vv,yy-5,Math.abs(vv)*bw/2,10);else cx.fillRect(bx,yy-5,bw*(vv>0?1:0),10);
  if(sym){cx.fillStyle='rgba(255,255,255,.3)';cx.fillRect(bx+bw/2,yy-7,1,14)}yy+=17}
 // Schwarm: was lohnt sich, was hat sich verändert, was ist neu?
 if(has('brut')&&S.gstat&&S.gstat.length>1&&y+ph-yy>70){if(!w.holo&&typeof sayOnce==='function')sayOnce('gstat1','Rechts unter dem Netz steht jetzt, was im Schwarm passiert. „Lohnt sich gerade“ heißt: Schiffe mit diesem Merkmal schneiden besser ab. Darunter siehst du, wie sich die Gene über die Generationen verschieben, und welche Mutationen neu sind. Das ist Evolution live.');yy+=8;head('Schwarm · Generation '+S.gen);
  const fit=(t,max)=>{let u=t;while(u.length>4&&cx.measureText(u).width>max)u=u.slice(0,-2);return u===t?t:u+'…'};
  const st=S.gstat,cur=st[st.length-1],cor=(st.slice().reverse().find(g=>g.cor)||{}).cor;
  if(cor){const top=GENES.map((g,k)=>({g,c:cor[k]})).filter(o=>Math.abs(o.c)>=.15).sort((a,b)=>Math.abs(b.c)-Math.abs(a.c)).slice(0,2);
   cx.font=`11px ${F}`;cx.fillStyle='#b9a8c9';cx.fillText('Lohnt sich gerade:',L,yy);cx.textAlign='right';cx.fillText('Zusammenhang',L+IW,yy);cx.textAlign='left';yy+=14;
   if(!top.length){cx.fillStyle='#8e7fa3';cx.fillText('kein Körpermerkmal klar vorn',L+6,yy);yy+=14}
   for(const o of top){cx.fillStyle=o.c>0?'#7be07b':'#ff9a5c';cx.font=`600 12px ${F}`;cx.fillText(fit((o.c>0?'▲ ':'▼ ')+(o.c>0?o.g[2]:o.g[3]),IW-50),L+6,yy);cx.fillStyle='#8e7fa3';cx.font=`11px ${F}`;cx.textAlign='right';cx.fillText(Math.round(Math.abs(o.c)*100)+' %',L+IW,yy);cx.textAlign='left';yy+=15}}
  if(y+ph-yy>40){const old=st[Math.max(0,st.length-11)],ch=GENES.map((g,k)=>({g,a:old.mean[k],b:cur.mean[k]})).filter(o=>o.a!=null&&o.b!=null&&Math.abs(o.b-o.a)>=.03).sort((p,q)=>Math.abs(q.b-q.a)-Math.abs(p.b-p.a)).slice(0,3);
   cx.font=`11px ${F}`;cx.fillStyle='#b9a8c9';cx.fillText('Seit Generation '+old.gen+':',L,yy);yy+=14;
   if(!ch.length){cx.fillStyle='#8e7fa3';cx.fillText('Körperbau kaum verändert',L+6,yy);yy+=14}
   for(const o of ch){if(yy>y+ph-8)break;cx.fillStyle='#f3ecf7';cx.font=`12px ${F}`;cx.fillText(o.g[1],L+6,yy);cx.fillStyle=o.b>o.a?'#3fe0cf':'#ff9a5c';cx.fillText(Math.round(o.a*100)+' → '+Math.round(o.b*100)+' %',L+110,yy);yy+=15}}
  if(S.news&&S.news.length&&y+ph-yy>34){cx.font=`11px ${F}`;cx.fillStyle='#b9a8c9';cx.fillText('Neue Mutationen:',L,yy);yy+=14;
   for(const n of S.news.slice(0,4)){if(yy>y+ph-8)break;cx.fillStyle=n.big?'#f2c14e':'#e8e0f2';cx.font=`${n.big?600:400} 11.5px ${F}`;cx.fillText(fit('• '+n.t,IW-4),L+4,yy);yy+=14}}
  if(cur.parts&&y+ph-yy>20){const ps=Object.entries(cur.parts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' '+v+'/'+cur.n).join(' · ');if(ps){cx.font=`11px ${F}`;cx.fillStyle='#b9a8c9';cx.fillText(fit('Bauteile: '+ps,IW),L,yy);yy+=14}}}
 cx.restore()}
