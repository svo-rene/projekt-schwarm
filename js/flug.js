'use strict';
/* ========= Flug: räumliche Darstellung der Welt =========
   Die Simulation in core.js rechnet weiter flach. Hier geht es nur ums Aussehen:
   Licht kommt immer von links oben, Meteoriten rollen, Schiffe legen sich in die Kurve. */

/* ---------- Lichtflecken als fertige Bilder (viel schneller als shadowBlur) ---------- */
const GLOWS={};
function glowAt(x,y,r,rgb,a=1){let c=GLOWS[rgb];if(!c){c=GLOWS[rgb]=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),g=k.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.25,`rgba(${rgb},.5)`);g.addColorStop(.6,`rgba(${rgb},.12)`);g.addColorStop(1,`rgba(${rgb},0)`);k.fillStyle=g;k.fillRect(0,0,64,64)}
 const o=cx.globalAlpha,m=cx.globalCompositeOperation;cx.globalAlpha=o*clamp(a,0,1);cx.globalCompositeOperation='lighter';cx.drawImage(c,x-r,y-r,2*r,2*r);cx.globalAlpha=o;cx.globalCompositeOperation=m}
let PUFF=null;function puff(x,y,r,a){if(!PUFF){PUFF=document.createElement('canvas');PUFF.width=PUFF.height=64;const k=PUFF.getContext('2d'),g=k.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(150,132,158,.75)');g.addColorStop(.5,'rgba(120,104,130,.35)');g.addColorStop(1,'rgba(100,90,110,0)');k.fillStyle=g;k.fillRect(0,0,64,64)}const o=cx.globalAlpha;cx.globalAlpha=o*a;cx.drawImage(PUFF,x-r,y-r,2*r,2*r);cx.globalAlpha=o}
/* Verlauf für gedrehte Körper: Die helle Seite bleibt links oben, egal wie der Körper steht */
function litGrad(r,rot,a,b,c){const l=-2.25-rot,x=Math.cos(l)*r,y=Math.sin(l)*r,g=cx.createLinearGradient(x,y,-x,-y);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,c);return g}

/* ---------- Meteoriten: echte 3D-Brocken, einmal gerechnet und als Bildfolge gemerkt ---------- */
const ROCK={n:8,f:48,sec:null,sheets:{},mesh:[]};
const ROCKCOL={guertel:{b:[158,136,152],r:[120,90,210]},nest:{b:[160,118,118],r:[255,70,110]},sturm:{b:[146,188,214],r:[70,170,255],ice:1},zone:{b:[128,106,98],r:[255,120,50],lava:1}};
function icosphere(){const p=(1+Math.sqrt(5))/2;let v=[[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]],f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<3;s++){const m={},g=[],mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(m[k]==null){m[k]=v.length;v.push([0,1,2].map(i=>(v[a][i]+v[b][i])/2))}return m[k]};for(const[a,b,c]of f){const x=mid(a,b),y=mid(b,c),z=mid(c,a);g.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}f=g}
 v=v.map(q=>{const l=Math.hypot(...q);return q.map(x=>x/l)});return{v,f}}
let ICO=null;
function rockMesh(i){if(ROCK.mesh[i])return ROCK.mesh[i];if(!ICO)ICO=icosphere();const r=mulberry(91+i*37),dir=()=>{const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z);return[Math.cos(a)*q,Math.sin(a)*q,z]};
 const wav=Array.from({length:7},(_,k)=>({d:dir(),f:1.4+k*.75,p:r()*6,a:.085/(1+k*.45)})),cr=Array.from({length:6+Math.floor(r()*4)},()=>({d:dir(),w:.22+r()*.34})),ax=[.84+r()*.2,.84+r()*.2,.84+r()*.2],n=ICO.v.length,pos=new Float32Array(n*3),nor=new Float32Array(n*3),shade=new Float32Array(n),deep=new Float32Array(n);
 ICO.v.forEach((v,j)=>{let R=.95,c=1,dp=0;for(const w of wav)R+=w.a*Math.sin(w.f*(v[0]*w.d[0]+v[1]*w.d[1]+v[2]*w.d[2])*2+w.p);
  for(const q of cr){const x=Math.acos(clamp(v[0]*q.d[0]+v[1]*q.d[1]+v[2]*q.d[2],-1,1))/q.w;if(x<1){R-=.42*q.w*(1-x*x);c*=.6+.4*x;dp=Math.max(dp,1-x)}else if(x<1.45)R+=.1*q.w*(1-Math.abs(x-1.15)/.3)*(x<1.45?1:0)}
  for(let k=0;k<3;k++)pos[j*3+k]=v[k]*R*ax[k];shade[j]=c*(.9+.2*r());deep[j]=dp});
 const F=ICO.f,fn=new Float32Array(F.length*3);F.forEach(([a,b,c],j)=>{const u=[0,1,2].map(k=>pos[b*3+k]-pos[a*3+k]),w=[0,1,2].map(k=>pos[c*3+k]-pos[a*3+k]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...q)||1;for(let k=0;k<3;k++){fn[j*3+k]=q[k]/l;for(const v of[a,b,c])nor[v*3+k]+=q[k]/l}});
 for(let j=0;j<n;j++){const l=Math.hypot(nor[j*3],nor[j*3+1],nor[j*3+2])||1;for(let k=0;k<3;k++)nor[j*3+k]/=l}
 const a=r()*6.283,z=(r()-.5)*.5,q=Math.sqrt(1-z*z);return ROCK.mesh[i]={pos,nor,fn,shade,deep,ax:[Math.cos(a)*q,Math.sin(a)*q,z]}}
/* Ein Bild rechnen: Dreiecke mit Tiefenpuffer, doppelte Auflösung gegen Treppenstufen */
function rockFrame(i,fr,C,pal,gold){const m=rockMesh(i),S=C*2,R=S/2/1.16,img=new ImageData(S,S),px=img.data,zb=new Float32Array(S*S).fill(-9),a=fr/ROCK.f*Math.PI*2,[x,y,z]=m.ax,c=Math.cos(a),s=Math.sin(a),t=1-c,M=[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c];
 const n=m.pos.length/3,P=new Float32Array(n*3),I=new Float32Array(n*3),T=(A,j,k)=>M[k*3]*A[j*3]+M[k*3+1]*A[j*3+1]+M[k*3+2]*A[j*3+2];
 for(let j=0;j<n;j++){P[j*3]=S/2+T(m.pos,j,0)*R;P[j*3+1]=S/2+T(m.pos,j,1)*R;P[j*3+2]=T(m.pos,j,2)}
 const col=(nx,ny,nz,j,o)=>{const d=Math.max(0,-.52*nx-.62*ny+.59*nz),e=Math.max(0,.55*nx+.6*ny+.1)*Math.pow(1-Math.max(0,nz),2),l=.17+1.02*d,sp=pal.ice?Math.pow(Math.max(0,-.29*nx-.35*ny+.89*nz),30)*60:Math.pow(d,9)*22,dp=m.deep[j],hot=pal.lava?dp*dp*1.5:0,gd=gold?Math.max(0,Math.sin(m.pos[j*3]*9+m.pos[j*3+1]*7)*1.6-1)*1.6:0;
  o[0]=pal.b[0]*l*m.shade[j]+pal.r[0]*e*.75+sp+hot*255+gd*(120+150*d);o[1]=pal.b[1]*l*m.shade[j]+pal.r[1]*e*.75+sp+hot*105+gd*(80+110*d);o[2]=pal.b[2]*l*m.shade[j]+pal.r[2]*e*.75+sp+hot*20+gd*20};
 const F=ICO.f,A=[0,0,0],B=[0,0,0],G=[0,0,0];
 for(let q=0;q<F.length;q++){const fz=T(m.fn,q,2);if(fz<=-.05)continue;const fx=T(m.fn,q,0),fy=T(m.fn,q,1),[ia,ib,ic]=F[q],x0=P[ia*3],y0=P[ia*3+1],x1=P[ib*3],y1=P[ib*3+1],x2=P[ic*3],y2=P[ic*3+1],D=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(Math.abs(D)<1e-6)continue;
  [[ia,A],[ib,B],[ic,G]].forEach(([v,o])=>col(.55*T(m.nor,v,0)+.45*fx,.55*T(m.nor,v,1)+.45*fy,.55*T(m.nor,v,2)+.45*fz,v,o)); // etwas kantig
  const X0=Math.max(0,Math.floor(Math.min(x0,x1,x2))),X1=Math.min(S-1,Math.ceil(Math.max(x0,x1,x2))),Y0=Math.max(0,Math.floor(Math.min(y0,y1,y2))),Y1=Math.min(S-1,Math.ceil(Math.max(y0,y1,y2)));
  for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const u=((y1-y2)*(X-x2)+(x2-x1)*(Y-y2))/D,v=((y2-y0)*(X-x2)+(x0-x2)*(Y-y2))/D,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue;const Z=u*P[ia*3+2]+v*P[ib*3+2]+w*P[ic*3+2],o=Y*S+X;if(Z<=zb[o])continue;zb[o]=Z;const k=o*4;px[k]=u*A[0]+v*B[0]+w*G[0];px[k+1]=u*A[1]+v*B[1]+w*G[1];px[k+2]=u*A[2]+v*B[2]+w*G[2];px[k+3]=255}}
 return img}
let RTMP=null;
function rockCell(i,fr,C,sec,gold){const id=i+'_'+C+(gold?'g':''),K=8;if(ROCK.sec!==sec){ROCK.sec=sec;ROCK.sheets={}}let q=ROCK.sheets[id];
 if(!q){const c=document.createElement('canvas');c.width=C*K;c.height=C*ROCK.f/K;q=ROCK.sheets[id]={c,k:c.getContext('2d'),ok:new Uint8Array(ROCK.f)};q.k.imageSmoothingQuality='high'}
 const sx=fr%K*C,sy=Math.floor(fr/K)*C;if(!q.ok[fr]){q.ok[fr]=1;if(!RTMP)RTMP=document.createElement('canvas');if(RTMP.width!==C*2)RTMP.width=RTMP.height=C*2;RTMP.getContext('2d').putImageData(rockFrame(i,fr,C,ROCKCOL[sec]||ROCKCOL.guertel,gold),0,0);q.k.clearRect(sx,sy,C,C);q.k.drawImage(RTMP,0,0,C*2,C*2,sx,sy,C,C)}
 return{c:q.c,sx,sy}}
function drawRock(px,py,rr,rot,seed,sec,gold){const i=Math.floor(Math.abs(seed)*977)%ROCK.n,big=rr*DPR>17,C=big?(DPR>1.4?144:100):44,f=((rot*1.6/(Math.PI*2))%1+1)%1*ROCK.f,a=Math.floor(f)%ROCK.f,k=f-Math.floor(f),R=rr*1.16*1.04;
 const A=rockCell(i,a,C,sec,gold);cx.drawImage(A.c,A.sx,A.sy,C,C,px-R,py-R,2*R,2*R);
 if(k>.12){const B=rockCell(i,(a+1)%ROCK.f,C,sec,gold),o=cx.globalAlpha;cx.globalAlpha=o*k;cx.drawImage(B.c,B.sx,B.sy,C,C,px-R,py-R,2*R,2*R);cx.globalAlpha=o}}

/* ---------- Erz: Kristall mit Facetten, dreht sich um die Hochachse ---------- */
function drawOre(px,py,rr,gold,t,ph){const a=t*1.6+ph,h=rr*1.55,col=gold?[242,193,78]:[63,224,207];glowAt(px,py,rr*3.4,gold?'242,193,78':'63,224,207',.85);
 cx.save();cx.translate(px,py);cx.rotate(Math.sin(ph*7)*.35);const P=[0,1,2,3].map(k=>({x:Math.cos(a+k*Math.PI/2)*rr,z:Math.sin(a+k*Math.PI/2)}));
 for(let k=0;k<4;k++){const p=P[k],q=P[(k+1)%4],n=(p.z+q.z);if(n<=0)continue;const nx=(p.x+q.x)/rr/1.42,nz=n/1.42;for(const s of[-1,1]){const l=(.62+.55*Math.max(0,-nx*.6+nz*.5))*(s<0?1.12:.8);cx.fillStyle=`rgb(${Math.min(255,col[0]*l+(l>.95?110:0))},${Math.min(255,col[1]*l+(l>.95?70:0))},${Math.min(255,col[2]*l+(l>.95?70:0))})`;cx.beginPath();cx.moveTo(p.x,p.z*rr*.16);cx.lineTo(0,s*h);cx.lineTo(q.x,q.z*rr*.16);cx.fill()}}
 cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=Math.max(.6,rr*.09);cx.beginPath();for(let k=0;k<4;k++)if(P[k].z>0){cx.moveTo(0,-h);cx.lineTo(P[k].x,P[k].z*rr*.16)}cx.stroke();cx.restore();
 const tw=Math.sin(t*5+ph*3);if(tw>.75)glowAt(px-rr*.3,py-rr*.7,rr*1.3*(tw-.5)*2,'255,255,255',.9)}

/* ---------- Gegner ---------- */
function drawDrone(px,py,rr,h,t){const rot=Math.atan2(h.vy,h.vx)+Math.PI/2,r=rr*1.15,fl=.8+.3*Math.sin(t*31+h.gi);cx.save();cx.translate(px,py);cx.rotate(rot);glowAt(0,0,r*2.6,'255,70,100',.35);
 glowAt(0,r*1.05,r*.9*fl,'255,140,80',.9);
 // zwei Sichelflügel, darunter dunkler Schatten als Dicke
 for(const[o,f]of[[r*.13,'#3a0a16'],[0,null]]){cx.fillStyle=f||litGrad(r*1.3,rot,'#ff93a0','#c02d45','#5a0f1e');for(const s of[-1,1]){cx.beginPath();cx.moveTo(s*r*.12,-r*.35+o);cx.quadraticCurveTo(s*r*1.15,-r*.55+o,s*r*1.05,-r*1.35+o);cx.quadraticCurveTo(s*r*1.75,-r*.1+o,s*r*.75,r*.75+o);cx.quadraticCurveTo(s*r*.7,r*.2+o,s*r*.12,r*.35+o);cx.fill()}}
 cx.fillStyle=litGrad(r*.8,rot,'#8a4a58','#3c1420','#16060b');cx.beginPath();cx.ellipse(0,0,r*.42,r*.85,0,0,7);cx.fill();cx.strokeStyle='rgba(255,170,180,.55)';cx.lineWidth=Math.max(.7,r*.06);cx.stroke();
 cx.fillStyle='#fff2c0';cx.beginPath();cx.ellipse(0,-r*.32,r*.17,r*.22,0,0,7);cx.fill();glowAt(0,-r*.32,r*.75,'255,190,80',.75+.25*Math.sin(t*9+h.gi));cx.restore()}
function drawRaider(px,py,rr,h,t,aim){const r=rr*1.12,bk=clamp(h.vx/90,-1,1)*.16;cx.save();cx.translate(px,py);glowAt(0,0,r*2.8,'160,80,255',.3);for(const s of[-1,1])glowAt(s*r*.62,-r*.95,r*.75*(.85+.2*Math.sin(t*27+s)),'190,120,255',.95);
 cx.rotate(bk);const body=o=>{cx.beginPath();cx.moveTo(0,r*1.05+o);cx.lineTo(r*.42,r*.25+o);cx.lineTo(r*1.65,r*.55+o);cx.lineTo(r*1.35,-r*.35+o);cx.lineTo(r*.75,-r*.8+o);cx.lineTo(r*.3,-r*.55+o);cx.lineTo(-r*.3,-r*.55+o);cx.lineTo(-r*.75,-r*.8+o);cx.lineTo(-r*1.35,-r*.35+o);cx.lineTo(-r*1.65,r*.55+o);cx.lineTo(-r*.42,r*.25+o);cx.closePath()};
 body(r*.14);cx.fillStyle='#1c0a30';cx.fill();body(0);cx.fillStyle=litGrad(r*1.5,bk,'#d9a8ff','#7a35b8','#2c0f4a');cx.fill();cx.strokeStyle='rgba(225,185,255,.7)';cx.lineWidth=Math.max(.8,r*.05);cx.stroke();
 cx.strokeStyle='rgba(20,5,35,.5)';cx.lineWidth=Math.max(.7,r*.05);cx.beginPath();for(const s of[-1,1]){cx.moveTo(s*r*.42,r*.25);cx.lineTo(s*r*.75,-r*.8);cx.moveTo(s*r*.9,r*.4);cx.lineTo(s*r*1.05,-r*.5)}cx.stroke();
 for(const s of[-1,1]){cx.fillStyle='#ff6b7f';cx.fillRect(s*r*1.5-r*.06,r*.35,r*.12,r*.25)}
 // Geschütz zielt sichtbar und lädt auf: So kann man den Schuss kommen sehen
 cx.save();cx.rotate(-bk+aim-Math.PI/2);cx.fillStyle='#d9cdf0';cx.fillRect(-r*.12,0,r*.24,r*1.05);cx.fillStyle='#5a4478';cx.fillRect(-r*.16,r*.85,r*.32,r*.24);const q=clamp(1-h.cd/.7,0,1);if(q>0&&h.cd>0)glowAt(0,r*1.15,r*(.35+.9*q),'255,120,200',q);cx.restore();
 const g=cx.createRadialGradient(-r*.12,-r*.14,0,0,0,r*.42);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffb8f0');g.addColorStop(1,'#5a1470');cx.fillStyle=g;cx.beginPath();cx.arc(0,-r*.02,r*.36,0,7);cx.fill();cx.restore()}
function drawBolt(px,py,rr,h){const v=Math.hypot(h.vx,h.vy)||1,ux=h.vx/v,uy=h.vy/v;cx.strokeStyle='rgba(255,110,190,.4)';cx.lineWidth=rr*1.1;cx.lineCap='round';cx.beginPath();cx.moveTo(px,py);cx.lineTo(px-ux*rr*4,py-uy*rr*4);cx.stroke();cx.lineCap='butt';glowAt(px,py,rr*3,'255,95,176',.9);cx.fillStyle='#ffe6f5';cx.beginPath();cx.arc(px,py,rr*.75,0,7);cx.fill()}
/* Wächter und Kanonenkreuzer mit Panzerplatten; die übrigen Bosse zeichnet drawBoss */
/* Landefähre: fliegt mit der Nase nach unten zur ARKADIA. Umgedreht (st 2) raucht sie und fliegt zurück. */
function drawFerry(px,py,s,t,f,hpMax){const r=15*s,back=f.st===2;cx.save();cx.translate(px,py);
 glowAt(0,0,r*2.6,back?'255,120,90':'120,255,200',back?.2:.28);cx.rotate(back?Math.PI:clamp(-(f.vx||0)*.004,-.25,.25));
 for(const x of[-.42,.42])glowAt(x*r,-r*1.25,r*(.5+.12*Math.sin(t*25+x*9+f.i)),back?'255,130,70':'140,220,255',.9);
 cx.fillStyle='#3a4a58';for(const x of[-.42,.42]){cx.beginPath();cx.roundRect(x*r-r*.2,-r*1.25,r*.4,r*.5,r*.08);cx.fill()}
 for(const q of[-1,1]){cx.fillStyle=q<0?'#e8743f':'#a84a22';cx.beginPath();cx.moveTo(q*r*.6,-r*.5);cx.lineTo(q*r*1.25,-r*.95);cx.lineTo(q*r*1.2,-r*.1);cx.lineTo(q*r*.62,r*.45);cx.fill()}
 const g=cx.createLinearGradient(-r*.8,0,r*.8,0);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#cfd9e2');g.addColorStop(1,'#5f7282');cx.fillStyle=g;cx.beginPath();cx.moveTo(-r*.7,-r*.85);cx.quadraticCurveTo(-r*.95,r*.35,0,r*1.35);cx.quadraticCurveTo(r*.95,r*.35,r*.7,-r*.85);cx.closePath();cx.fill();cx.strokeStyle='rgba(20,40,50,.55)';cx.lineWidth=Math.max(1,r*.06);cx.stroke();
 cx.fillStyle='#e8743f';cx.fillRect(-r*.76,-r*.62,r*1.52,r*.16);
 for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){cx.fillStyle='#ffd88a';cx.beginPath();cx.arc(i*r*.36,-r*.22+j*r*.36,r*.11,0,7);cx.fill()}
 cx.fillStyle='#2b9fb8';cx.beginPath();cx.ellipse(0,r*.78,r*.24,r*.2,0,0,7);cx.fill();cx.restore();
 if(back){for(let i=0;i<4;i++){const k=(t*1.4+i/4)%1;cx.fillStyle=`rgba(90,80,90,${.5*(1-k)})`;cx.beginPath();cx.arc(px+Math.sin(i*4+t)*r*.4,py+r*(.6+2.2*k),r*(.25+.5*k),0,7);cx.fill()}return}
 if(f.inv>0){cx.strokeStyle=`rgba(255,120,120,${f.inv*2})`;cx.lineWidth=2*s;cx.beginPath();cx.arc(px,py,r*1.6,0,7);cx.stroke()}
 const w=5*s,x0=px-hpMax*w*.5;for(let i=0;i<hpMax;i++){cx.fillStyle=i<f.hp?'#7be07b':'rgba(255,255,255,.2)';cx.fillRect(x0+i*w,py-r*1.95,w-1.4*s,2.6*s)}}
function drawWarship(px,py,rr,h,t){const F=h.bt==='flagg',G=h.bt==='waechter'||F,c=F?{a:'#ff9ab0',b:'#8e1838',d:'#2c0412',l:'rgba(255,170,190,.85)',g:'255,60,100',e:'255,120,150'}:G?{a:'#ffb27a',b:'#8a4220',d:'#2a1008',l:'rgba(255,190,130,.8)',g:'255,120,50',e:'255,170,90'}:{a:'#d8a8ff',b:'#6a349c',d:'#220c38',l:'rgba(220,180,255,.8)',g:'190,100,255',e:'210,150,255'},p=.5+.5*Math.sin(t*4),W2=G?1.7:1.85;
 cx.save();cx.translate(px,py);glowAt(0,0,rr*2.6,c.g,.3);for(const x of G?[-.75,-.25,.25,.75]:[-.6,0,.6])glowAt(x*rr,-rr*.9,rr*.5*(.85+.2*Math.sin(t*23+x*9)),c.e,.95);
 const hull=(o,k=1)=>{cx.beginPath();[[-W2,-.18],[-1.25,-.62],[-.55,-.86],[.55,-.86],[1.25,-.62],[W2,-.18],[1.5,.42],[.85,.5],[.5,.82],[-.5,.82],[-.85,.5],[-1.5,.42]].forEach(([x,y],i)=>cx[i?'lineTo':'moveTo'](x*rr*k,y*rr*k+o));cx.closePath()};
 hull(rr*.16);cx.fillStyle=c.d;cx.fill();hull(0);cx.fillStyle=litGrad(rr*1.6,0,c.a,c.b,c.d);cx.fill();cx.strokeStyle=c.l;cx.lineWidth=Math.max(1.2,rr*.045);cx.stroke();
 cx.save();hull(0);cx.clip();cx.strokeStyle='rgba(15,4,8,.45)';cx.lineWidth=rr*.045;cx.beginPath();for(const s of[-1,1]){cx.moveTo(s*rr*.62,-rr);cx.lineTo(s*rr*.85,rr);cx.moveTo(s*rr*1.15,-rr);cx.lineTo(s*rr*1.3,rr)}cx.moveTo(-2*rr,-rr*.42);cx.lineTo(2*rr,-rr*.42);cx.stroke();cx.restore();
 hull(-rr*.06,.6);cx.fillStyle=litGrad(rr,0,c.a,c.b,c.d);cx.globalAlpha=.8;cx.fill();cx.globalAlpha=1;cx.strokeStyle='rgba(15,4,8,.5)';cx.stroke();
 for(const x of G?[-1.2,-.62,.62,1.2]:[-.75,.75]){const q=x*rr,y=rr*(Math.abs(x)>1?.3:.5);cx.fillStyle='#1a0c10';cx.fillRect(q-rr*.07,y,rr*.14,rr*.42);cx.save();cx.translate(q,y);cx.fillStyle=litGrad(rr*.17,0,'#f6e8e4','#a08890','#3a2a30');cx.beginPath();cx.arc(0,0,rr*.15,0,7);cx.fill();cx.restore();const k=clamp(1-(h.cd||0)/.6,0,1);if(k>0)glowAt(q,y+rr*.45,rr*(.15+.3*k),c.e,k)}
 cx.strokeStyle=c.l;cx.lineWidth=rr*.06;for(let i=0;i<3;i++){const a=t*1.4+i*2.094;cx.beginPath();cx.arc(0,-rr*.05,rr*.46,a,a+1.2);cx.stroke()}
 glowAt(0,-rr*.05,rr*(.8+.2*p),c.g,.95);const g=cx.createRadialGradient(-rr*.1,-rr*.16,0,0,-rr*.05,rr*.33);g.addColorStop(0,'#fff');g.addColorStop(.4,G?'#ffc070':'#e8b8ff');g.addColorStop(1,G?'#b03a10':'#6a1ea0');cx.fillStyle=g;cx.beginPath();cx.arc(0,-rr*.05,rr*.3,0,7);cx.fill();cx.restore()}

function drawQueen(px,py,rr,t){const fl=Math.sin(t*14)*.25,p=.5+.5*Math.sin(t*4);cx.save();cx.translate(px,py);glowAt(0,0,rr*2.4,'255,80,170',.32);
 for(const f of[0,1])for(const s of[-1,1]){cx.save();cx.scale(s,1);cx.rotate(-.5+f*.55+fl*(f?-.7:1));const g=cx.createLinearGradient(0,0,rr*2.1,0);g.addColorStop(0,'rgba(255,190,230,.55)');g.addColorStop(1,'rgba(255,120,200,.12)');cx.fillStyle=g;cx.strokeStyle='rgba(255,190,230,.65)';cx.lineWidth=1.3;cx.beginPath();cx.ellipse(rr*1.1,-rr*.2,rr*(f?.85:1.15),rr*(f?.32:.45),-.3,0,7);cx.fill();cx.stroke();cx.beginPath();for(const q of[-.22,0,.22]){cx.moveTo(rr*.15,-rr*.05);cx.lineTo(rr*(f?1.7:2),-rr*.5+q*rr)}cx.lineWidth=.8;cx.stroke();cx.restore()}
 for(const s of[-1,1]){cx.strokeStyle='#6a1240';cx.lineWidth=rr*.07;cx.lineCap='round';for(let i=0;i<3;i++){const a=.35+i*.42+Math.sin(t*5+i)*.08;cx.beginPath();cx.moveTo(s*rr*.3,rr*(.05+i*.12));cx.quadraticCurveTo(s*rr*.95,rr*(.05+i*.2),s*rr*(.8+.15*i),rr*(.35+a*.6));cx.stroke()}cx.lineCap='butt'}
 for(let i=5;i>=0;i--){const q=i/5,y=rr*(-.02+q*1.02),w=rr*(.5-.34*q*q);const g=cx.createRadialGradient(-w*.45,y-w*.45,0,0,y,w*1.15);g.addColorStop(0,i%2?'#ffd98a':'#ffa8dc');g.addColorStop(.5,i%2?'#c9862a':'#c2388a');g.addColorStop(1,'#3a0826');cx.fillStyle=g;cx.beginPath();cx.ellipse(0,y,w,rr*.26,0,0,7);cx.fill()}
 const g=cx.createRadialGradient(-rr*.16,-rr*.62,0,0,-rr*.45,rr*.46);g.addColorStop(0,'#ffd2ee');g.addColorStop(.45,'#d8489c');g.addColorStop(1,'#4a0c30');cx.fillStyle=g;cx.beginPath();cx.arc(0,-rr*.45,rr*.42,0,7);cx.fill();
 cx.fillStyle=litGrad(rr*.4,0,'#fff0b0','#f2c14e','#9a6a14');cx.beginPath();cx.moveTo(-rr*.34,-rr*.72);for(let i=-2;i<=2;i++){cx.lineTo(i*rr*.16,-rr*(1.08+(i%2?0:.14)));cx.lineTo(i*rr*.16+rr*.08,-rr*.86)}cx.lineTo(rr*.34,-rr*.72);cx.fill();
 for(const s of[-1,1]){cx.fillStyle='#fff6c0';cx.beginPath();cx.ellipse(s*rr*.18,-rr*.44,rr*.1,rr*.13,s*.3,0,7);cx.fill();glowAt(s*rr*.18,-rr*.44,rr*.34,'255,230,110',.5+.5*p)}cx.restore()}
function drawBrood(px,py,rr,t){const p=.5+.5*Math.sin(t*4),q=1+.07*Math.sin(t*5);cx.save();cx.translate(px,py);glowAt(0,0,rr*2.6,'255,70,100',.35);cx.lineCap='round';for(let i=0;i<8;i++){const a=i/8*6.283+Math.sin(t*3+i)*.2,b=a+Math.sin(t*4+i*2)*.5;cx.strokeStyle='#8a1f38';cx.lineWidth=rr*.13;cx.beginPath();cx.moveTo(Math.cos(a)*rr*.6,Math.sin(a)*rr*.5);cx.quadraticCurveTo(Math.cos(a)*rr*1.25,Math.sin(a)*rr*1.1,Math.cos(b)*rr*1.6,Math.sin(b)*rr*1.5);cx.stroke()}cx.lineCap='butt';
 const g=cx.createRadialGradient(-rr*.35,-rr*.4,0,0,0,rr*1.1);g.addColorStop(0,'#ff9aa8');g.addColorStop(.4,'#b32a46');g.addColorStop(1,'#30060f');cx.fillStyle=g;cx.beginPath();cx.ellipse(0,0,rr*q,rr*.86*q,0,0,7);cx.fill();
 for(const[a,b,c]of[[-.38,.12,.23],[.38,.12,.23],[0,-.32,.23],[0,.42,.17]]){glowAt(a*rr,b*rr,rr*c*2.4,'255,140,110',.5+.5*p);cx.fillStyle='#ffe0c0';cx.beginPath();cx.arc(a*rr,b*rr,rr*c*.7,0,7);cx.fill()}cx.restore()}

/* ---------- Tiefe: unscharfe Brocken weit hinten, zwei Ebenen mit verschiedenem Tempo ---------- */
let FAR=null;
function farLayers(sec){const mk=(n,lo,hi,seed,bl)=>{const w=640,h=760,r=mulberry(seed),a=document.createElement('canvas');a.width=w;a.height=h;const o=cx;swapCtx(a.getContext('2d'));
   for(let i=0;i<n;i++){const x=r()*w,y=r()*h,q=lo+r()*(hi-lo);for(const dx of[0,-w,w])for(const dy of[0,-h,h])if(x+dx>-q*1.3&&x+dx<w+q*1.3&&y+dy>-q*1.3&&y+dy<h+q*1.3)drawRock(x+dx,y+dy,q,i*.9,.13+i*.071,sec.id)}
   cx.globalCompositeOperation='source-atop';cx.globalAlpha=.62;cx.fillStyle=sec.c1;cx.fillRect(0,0,w,h);swapCtx(o);
   const s=document.createElement('canvas');s.width=w/bl;s.height=h/bl;const k=s.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(a,0,0,s.width,s.height);k.globalAlpha=.5;k.drawImage(a,w/bl/40,0,s.width,s.height);return s};
  FAR={id:sec.id,L:[{c:mk(16,5,12,5,3),v:9,a:.5,p:.02},{c:mk(6,18,40,8,7),v:20,a:.42,p:.05}]}}
function drawFar(w,t){if(!FAR||FAR.id!==w.sec.id)farLayers(w.sec);const s=VIEW.sc*1.15,cam=(w.camx??=0);cx.save();for(const l of FAR.L){const lw=640*s,lh=760*s,ox=(((-cam*l.p*VIEW.sc)%lw)-lw)%lw,oy=((t*l.v*VIEW.sc)%lh)-lh;cx.globalAlpha=l.a;for(let x=ox;x<CW;x+=lw)for(let y=oy;y<CH;y+=lh)cx.drawImage(l.c,x,y,lw+.5,lh+.5)}cx.restore()}

/* ---------- Trümmer, Funken, Rauch (nur Schmuck, kein Einfluss auf die Simulation) ---------- */
function burst(w,f){const p=w.pt||(w.pt=[]);if(p.length>260)return;const add=(k,n,sp,o)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.35+Math.random()*.9);p.push({k,x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+(f.hk==='met'?35:15),t:0,l:.5+Math.random()*.8,rot:Math.random()*6,vr:(Math.random()-.5)*9,s:Math.random(),...o(i)})}};
 const r=f.r||10;if(f.k==='hit')return add('spark',7,120,()=>({l:.35,r:1.4}));if(f.k==='shield')return add('spark',10,170,()=>({l:.4,r:1.3,c:'120,235,255'}));if(f.k==='spark')return add('spark',3,90,()=>({l:.25,r:1.1}));
 const ship=f.h!=null;add('smoke',Math.min(7,2+r/6),22,()=>({r:r*(.5+Math.random()*.6),l:.9+Math.random()*.6}));add('spark',Math.min(16,5+r/3),190,()=>({r:1.6,l:.3+Math.random()*.4}));
 if(f.hk==='met'||(f.hk==='mini'&&r>=38))add('rock',Math.min(12,3+Math.floor(r/5)),70,()=>({r:r*(.13+Math.random()*.2),l:.8+Math.random()*.8}));
 else add('metal',ship?9:Math.min(26,4+Math.floor(r/3)),95,()=>({r:r*(.16+Math.random()*.24),c:ship?f.h:f.hk==='dr'?350:f.hk==='sh'||f.hk==='mini'?275:22,l:.8+Math.random()*.9}))}
function drawBits(w,dt,X,Y,s,back){const P=w.pt;if(!P)return;for(const p of P){if((p.k==='smoke')!==back)continue;p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;const k=p.t/p.l;if(k>=1)continue;const x=X(p.x),y=Y(p.y),a=1-k;
  if(p.k==='smoke'){puff(x,y,p.r*s*(1.1+2*k),.55*a)}
  else if(p.k==='spark'){cx.strokeStyle=`rgba(${p.c||'255,215,140'},${a})`;cx.lineWidth=p.r*s;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-p.vx*.045*s,y-p.vy*.045*s);cx.stroke()}
  else if(p.k==='rock'){cx.globalAlpha=Math.min(1,a*2);drawRock(x,y,p.r*s,p.rot,p.s,w.sec.id);cx.globalAlpha=1}
  else{const q=p.r*s,f=Math.cos(p.rot*1.7);cx.save();cx.globalAlpha=Math.min(1,a*2);cx.translate(x,y);cx.rotate(p.rot);cx.scale(1,Math.max(.15,Math.abs(f)));cx.fillStyle=hsl(p.c,60,f>0?62:34);cx.beginPath();cx.moveTo(-q,-q*.6);cx.lineTo(q*1.1,-q*.2);cx.lineTo(q*.3,q*.8);cx.fill();cx.restore()}}
 if(!back)w.pt=P.filter(p=>p.t<p.l)}

/* ---------- Die Welt ---------- */
function drawWorld(w,t,sel,holo){
 const v=VIEW,s=v.sc,X=x=>v.ox+x*s,Y=y=>v.oy+y*s,dt=clamp(t-(w.dt0??t),0,.1);w.dt0=t;
 // Die Simulation rechnet 20 Schritte pro Sekunde. e = Zeit seit dem letzten Schritt: Damit gleitet alles, statt zu ruckeln.
 const e=w.done?0:clamp(w.ex||0,0,DT),ship=sh=>({x:clamp(sh.x+sh.vx*e,0,W),y:clamp(sh.y+sh.vy*e,0,H)});
 for(const f of w.fx){if(f.seen)continue;f.seen=1;if(holo)continue;if(['boom','hit','shield','spark'].includes(f.k))burst(w,f);
  const p=f.mine?(f.k==='boom'?13:8):f.k==='boom'?(f.hk==='boss'?16:f.hk==='mini'?9:f.h!=null?3.5:0):0;if(p)w.shk=Math.max(w.shk||0,p)}
 const me=w.me&&w.me.alive?w.me:sel&&sel.alive?sel:null;w.camx=(w.camx||0)+(((me?me.x-W/2:0))-(w.camx||0))*Math.min(1,dt*2.5);
 if(holo){cx.fillStyle='#04140f';cx.fillRect(0,0,CW,CH);cx.strokeStyle='rgba(63,224,207,.13)';cx.lineWidth=1;const gs=40*s,off=(t*30*s)%gs;
  for(let x=v.ox;x<=v.ox+W*s+1;x+=gs){cx.beginPath();cx.moveTo(x,v.oy);cx.lineTo(x,v.oy+H*s);cx.stroke()}
  for(let y=v.oy+off;y<=v.oy+H*s;y+=gs){cx.beginPath();cx.moveTo(v.ox,y);cx.lineTo(v.ox+W*s,y);cx.stroke()}}
 else{cachedBg('flug'+w.sec.id,3,()=>{nebula(w.sec.c1,w.sec.c2,w.sec.neb,t);galaxy(CW*.3-w.camx*.008*s,CH*.35,Math.max(CW,CH)/(GALS||1000)*.7,.4+t*.003,.45);planet(CW*.82-w.camx*.015*s,-CH*.25+((t*4)%(CH*1.6)),Math.min(CW,CH)*.07,'#c9a0ff','#2a1240',true);if(w.fer)planet(CW*.42,-CH*.42,CH*.62,'#8fe0b0','#0b2c3c');drawFar(w,t)});stars(t,9);ambience(w,t)}
 cx.save();if(w.shk>.2){if(GFX.shake&&!calm()){const a=w.shk*s*.7;cx.translate(Math.sin(t*71)*a,Math.cos(t*83)*a)}w.shk*=Math.exp(-dt*6.5)}
 cx.strokeStyle=holo?'rgba(63,224,207,.5)':'rgba(255,255,255,.12)';cx.lineWidth=1.5;cx.strokeRect(v.ox,v.oy,W*s,H*s);
 // Mutterschiff-Bucht unten
 if(!holo){const q=(x0,y0,x1,y1,c)=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(X(W/2-x0),Y(y0));cx.lineTo(X(W/2-x1),Y(y1));cx.lineTo(X(W/2+x1),Y(y1));cx.lineTo(X(W/2+x0),Y(y0));cx.fill()},g=cx.createLinearGradient(0,Y(H-16),0,Y(H+4));g.addColorStop(0,'#8a76b4');g.addColorStop(.25,'#54467a');g.addColorStop(1,'#2a2042');q(200,H+4,146,H-15,g);q(128,H-3,108,H-12,'#120a20');
  for(let i=0;i<6;i++){const on=Math.floor(t*4)%6===i;for(const d of[-1,1])glowAt(X(W/2+d*(152-i*0)+d*i*7),Y(H-6),(on?7:3.5)*s,'255,200,120',on?1:.5)}glowAt(X(W/2),Y(H-6),90*s,'255,170,90',.22)}
 // Erz
 for(const o of w.ore){const px=X(o.x+o.vx*e),py=Y(o.y+o.vy*e),rr=(o.gold?7.6:6.4)*s;
  if(!holo){drawOre(px,py,rr,o.gold,t,o.ph);continue}
  cx.save();cx.translate(px,py);cx.rotate(t*1.5+o.ph);cx.fillStyle=o.gold?'#f2c14e':'#3fe0cf';cx.beginPath();cx.moveTo(0,-rr*1.4);cx.lineTo(rr,0);cx.lineTo(0,rr*1.4);cx.lineTo(-rr,0);cx.fill();cx.restore()}
 if(!holo)drawBits(w,dt,X,Y,s,true);
 // Hindernisse und Gegner
 for(const h of w.haz){const rr=h.r*s;let hx,hy;if(h.big){const k=1-Math.exp(-dt*22);h.rx=h.rx==null?h.x:h.rx+(h.x-h.rx)*k;h.ry=h.ry==null?h.y:h.ry+(h.y-h.ry)*k;hx=h.rx;hy=h.ry}else{hx=h.x+h.vx*e;hy=h.y+(h.k==='sh'&&h.y>=h.ty?0:h.vy)*e}const px=X(hx),py=Y(hy);
  if(h.k==='met'&&!holo)drawRock(px,py,rr,h.rot+(h.vr||0)*e,h.sd??(h.sd=h.r+h.vx*.01),w.sec.id);
  else if(h.k==='met'){cx.save();cx.translate(px,py);cx.rotate(h.rot);cx.beginPath();h.pts.forEach((p,i)=>{const a=i/h.pts.length*Math.PI*2;cx[i?'lineTo':'moveTo'](Math.cos(a)*rr*p,Math.sin(a)*rr*p)});cx.closePath();cx.fillStyle='rgba(63,224,207,.18)';cx.fill();cx.strokeStyle='#3fe0cf';cx.lineWidth=1.5;cx.stroke();cx.restore()}
  else if(h.k==='dr')drawDrone(px,py,rr,h,t);
  else if(h.k==='sh'){const g=nearestShip(w,h.x,h.y),a=g?Math.atan2(g.y-h.y,g.x-h.x):Math.PI/2;h.am=h.am==null?a:h.am+angDiff(a,h.am)*Math.min(1,dt*6);drawRaider(px,py,rr,h,t,h.am)}
  else if(h.k==='eb')drawBolt(px,py,rr,h);
  else if(h.big){if(!holo&&h.mt==='brocken')drawRock(px,py,rr*1.04,h.rot,.31,w.sec.id,true);else if(h.bt==='waechter'||h.bt==='flagg'||h.mt==='kreuzer')drawWarship(px,py,rr,h,t);else if(h.bt==='koenigin')drawQueen(px,py,rr,t);else if(h.mt==='brut')drawBrood(px,py,rr,t);else drawBoss(h,px,py,rr,t,s)}}
 // eigene Schüsse
 cx.lineCap='round';for(const p of w.shots){if(p.hm||p.ring)continue;const x=X(p.x+p.vx*e),y=Y(p.y+p.vy*e),b=(1.2+1.1*Math.min(3,p.dmg||1))*s;for(const[c,q]of[['rgba(255,79,134,.45)',b*2.6],['#ffe0ea',b]]){cx.strokeStyle=c;cx.lineWidth=q;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-p.vx*.03*s,y-p.vy*.03*s);cx.stroke()}}cx.lineCap='butt';
 for(const p of w.shots){const x=X(p.x+p.vx*e),y=Y(p.y+p.vy*e);if(p.hm){const a=Math.atan2(p.vy,p.vx);glowAt(x-Math.cos(a)*7*s,y-Math.sin(a)*7*s,9*s,'255,150,60',.9);cx.save();cx.translate(x,y);cx.rotate(a);cx.fillStyle='rgba(255,150,60,.6)';cx.beginPath();cx.moveTo(-4*s,-2*s);cx.lineTo(-14*s,0);cx.lineTo(-4*s,2*s);cx.fill();cx.fillStyle='#f3ecf7';cx.fillRect(-4*s,-1.6*s,9*s,3.2*s);cx.fillStyle='#ff6b4a';cx.fillRect(4*s,-1.6*s,2*s,3.2*s);cx.restore()}else if(p.ring)glowAt(x,y,5*s,'255,240,120',.9)}
 // Sensoren des ausgewählten Schiffs
 if(sel&&sel.alive&&w.brain!=='plan'){const b=sel.b,q=ship(sel);for(let i=0;i<b.nr;i++){const v2=sel.ray[i],len=v2>0?(1-v2)*b.range:b.range;
   cx.strokeStyle=v2>0?`rgba(255,${200-150*v2},90,${.5+.5*v2})`:'rgba(63,224,207,.35)';cx.lineWidth=v2>0?2:1;cx.beginPath();cx.moveTo(X(q.x),Y(q.y));cx.lineTo(X(q.x+b.cx[i]*len),Y(q.y+b.cy[i]*len));cx.stroke();
   if(v2>0){cx.fillStyle='#ffd25a';cx.beginPath();cx.arc(X(q.x+b.cx[i]*len),Y(q.y+b.cy[i]*len),3,0,7);cx.fill()}}
  cx.strokeStyle='rgba(242,193,78,.8)';cx.lineWidth=1.5;cx.beginPath();cx.arc(X(q.x),Y(q.y),(b.r+9)*s,0,7);cx.stroke()}
 if(w.fer)for(const f of w.fer)if(f.st===1||f.st===2)drawFerry(X(f.x+f.vx*e),Y(f.y+f.vy*e),s,t,f,has('fpanz')?5:3);
 if(w.fer&&!holo)for(const f of w.fer)if(f.st===3&&w.t-f.tl<2.2){const k=(w.t-f.tl)/2.2;cx.font=`700 ${Math.max(12,17*s)}px "IBM Plex Sans",sans-serif`;cx.textAlign='center';cx.fillStyle=`rgba(140,240,170,${1-k*k})`;cx.fillText('+'+SEATS+' Menschen gerettet',X(W/2),Y(H-40-34*k));cx.textAlign='left'}
 // Schiffe
 for(const sh of w.ships){if(!sh.alive){sh.tr=null;continue}const q=ship(sh),tr=sh.tr||(sh.tr=[]);for(let i=1;i<tr.length;i+=2)tr[i]+=2.6; /* Abgasstrahl treibt nach hinten weg */tr.push(q.x,q.y+sh.b.r*.7);if(tr.length>24)tr.splice(0,2);
  if(tr.length>=4){const n=tr.length/2;for(let i=1;i<n;i++){const a=i/n;cx.strokeStyle=hsl(sh.b.hue,90,68,a*.6);cx.lineWidth=Math.max(1,sh.b.r*.6*s*a);cx.beginPath();cx.moveTo(X(tr[i*2-2]),Y(tr[i*2-1]));cx.lineTo(X(tr[i*2]),Y(tr[i*2+1]));cx.stroke()}}}
 for(const sh of w.ships){if(!sh.alive)continue;const sp=Math.hypot(sh.out[0],sh.out[1]),q=ship(sh),px=X(q.x),py=Y(q.y);
  // Schräglage folgt Steuerbefehl und Seitentempo, etwas träge
  const bt=clamp(sh.vx/190*.7+sh.out[0]*.45,-1,1);sh.bk=(sh.bk||0)+(bt-(sh.bk||0))*(1-Math.exp(-dt*9));
  drawShip(sh.g,sh.b,px,py,s,{thrust:.3+.7*Math.min(1,sp),shield:sh.sh||w.shieldAll>0,inv:sh.inv>0?sh.inv:0,rot:sh.vx*.0012,bank:sh.bk,cloak:sh.cloak});
  if(w.roles&&!sh.extra){const yy=py+(sh.b.r+7)*s;cx.fillStyle=sh.g.role?'#ff6b7f':'#3fe0cf';cx.beginPath();if(sh.g.role){cx.moveTo(px,yy-3*s);cx.lineTo(px+3*s,yy+2*s);cx.lineTo(px-3*s,yy+2*s)}else cx.arc(px,yy,2.4*s,0,7);cx.fill()}
  if(sh.mine){cx.strokeStyle='#f2c14e';cx.lineWidth=2;cx.setLineDash([4,4]);cx.beginPath();cx.arc(px,py,(sh.b.r+14)*s,0,7);cx.stroke();cx.setLineDash([]);cx.fillStyle='#f2c14e';cx.font='700 11px "IBM Plex Sans",sans-serif';cx.textAlign='center';cx.fillText('DU',px,py+(sh.b.r+26)*s);cx.textAlign='left'}}
 if(w.shieldAll>0){cx.fillStyle=`rgba(63,224,207,${.08*w.shieldAll})`;cx.fillRect(v.ox,v.oy,W*s,H*s)}
 // Effekte
 if(!holo)drawBits(w,dt,X,Y,s,false);
 for(const f of w.fx){const px=X(f.x),py=Y(f.y),k=f.t/.7;
  if(f.k==='boom'){const R0=(f.r||10)*s;if(k<.55){glowAt(px,py,R0*(2.2+3*k),'255,170,80',1-k/.55);glowAt(px,py,R0*(1.2+1.2*k),'255,250,225',1-k/.4)}
   cx.strokeStyle=`rgba(255,240,200,${.8*(1-k)})`;cx.lineWidth=2*(1-k)+.4;cx.beginPath();cx.arc(px,py,R0*(1+1.5*k),0,7);cx.stroke()}
  else if(f.k==='shield'){cx.strokeStyle=`rgba(63,224,207,${1-k})`;cx.lineWidth=3;cx.beginPath();cx.arc(px,py,(f.r*1.8+18*k)*s,0,7);cx.stroke();glowAt(px,py,(f.r*2.4+24*k)*s,'63,224,207',.6*(1-k))}
  else if(f.k==='hit'){glowAt(px,py,(18+26*k)*s,'255,107,127',1-k)}
  else if(f.k==='pick'){cx.fillStyle=f.gold?`rgba(242,193,78,${1-k})`:`rgba(63,224,207,${1-k})`;cx.font=`700 ${12*s+4}px "IBM Plex Sans"`;cx.fillText('+',px,py-20*k*s);glowAt(px,py,(8+14*k)*s,f.gold?'242,193,78':'63,224,207',.7*(1-k))}
  else if(f.k==='ring'){cx.strokeStyle=`rgba(255,240,120,${1-k})`;cx.lineWidth=3*s*(1-k)+1;cx.beginPath();cx.arc(px,py,f.r*s*(.3+.9*k),0,7);cx.stroke()}
  else if(f.k==='blink'){cx.strokeStyle=`rgba(190,140,255,${1-k})`;cx.lineWidth=2;cx.beginPath();cx.arc(px,py,(6+20*k)*s,0,7);cx.stroke()}
  else if(f.k==='spark')glowAt(px,py,7*s*(1-k),'255,230,200',1-k);
  else if(f.k==='pop'){cx.fillStyle=`rgba(255,90,110,${1-k})`;cx.beginPath();cx.arc(px,py,6*(1+k)*s,0,7);cx.fill()}}
 cx.restore();
 {let bi=0;for(const h of w.haz){if(!h.big||h.dead)continue;const y0=Y(58+bi*26);cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(X(W/2-150),y0,300*s,8*s);cx.fillStyle=h.k==='boss'?'#ff8a3d':'#c07aff';cx.fillRect(X(W/2-150),y0,300*s*Math.max(0,h.hp)/h.max,8*s);cx.font='600 11px "IBM Plex Sans",sans-serif';cx.fillStyle='#f3ecf7';cx.textAlign='center';cx.fillText((h.k==='boss'?'ENDBOSS · ':'MINIBOSS · ')+h.name,X(W/2),y0+20*s);cx.textAlign='left';bi++}}}
