'use strict';
/* ========= Mutterschiff in 3D (WebGL2, ohne Fremdbibliothek) =========
   Gleiche Maße wie die 2D-Zeichnung in draw.js: x nach rechts, y nach unten, z zum Betrachter.
   Bei Drehung 0 liegt die aufgeschnittene Seite genau dort, wo sie auch in 2D liegt.
   Das Bild entsteht auf einer eigenen Zeichenfläche und wird in die Szene kopiert. Ohne WebGL2 bleibt es bei drawMothership. */
const SHIP3D=(()=>{
const D=120,ZB=-30,E=1500,KY=[-85,0,85]; // Vorderseite, Rückwand der Räume, Abstand der Kamera
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const force=/[?&]3d=1/.test(location.search);
let gl=null,can=null,prog=null,U={},sBuf,dBuf,sN=0,sD=0,dead=false,wallT,frontT,textT,wallC,frontC,texAge=0,slow=0,fails=0;
let yaw=-.3,pitch=-.2,ty=-.3,tp=-.2,dragT=0,R=null,mx=0,my=0;
const cam={cx:0,cy:0,sc:1};

/* ---------- Farben und Flächen ---------- */
const hex=(h,k=1)=>[parseInt(h.slice(1,3),16)/255*k,parseInt(h.slice(3,5),16)/255*k,parseInt(h.slice(5,7),16)/255*k,1];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/* Arten: 0 Panzerhülle, 1 leuchtend, 2 Metall, 5 Schrift, 6 Lichtfleck, 7 Flamme, 10+ Rückwand, 20+ Raum, 30+ vordere Raumebene */
function mesh(){const v=[];
 const put=(p,n,c,m,u=0,w=0)=>v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],c[3]??1,u,w,m);
 const M={v,put,
  quad(a,b,c,d,col,m,o,uv){let n=nrm(cross(sub(b,a),sub(d,a)));if(Math.hypot(...sub(b,a))<1e-6)n=nrm(cross(sub(c,b),sub(d,b)));if(o&&dot(n,o)<0)n=[-n[0],-n[1],-n[2]];
   const C=Array.isArray(col[0])?col:[col,col,col,col],t=uv||[[0,0],[1,0],[1,1],[0,1]];
   for(const i of[0,1,2,0,2,3])put([a,b,c,d][i],n,C[i],m,t[i][0],t[i][1])},
  /* Körper aus 8 Ecken: unten/oben beliebig, Normalen zeigen von der Mitte weg */
  hexa(p,col,m){const c=[0,1,2].map(i=>p.reduce((a,q)=>a+q[i],0)/8);for(const f of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]]){const q=f.map(i=>p[i]),mid=[0,1,2].map(i=>(q[0][i]+q[2][i])/2);M.quad(...q,col,m,sub(mid,c))}},
  box(x0,x1,y0,y1,z0,z1,col,m){M.hexa([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],col,m)},
  /* Vieleck in der xy-Ebene mit Dicke, T verformt jeden Punkt */
  prism(poly,z0,z1,col,m,T=p=>p){const n=poly.length,c=T([poly.reduce((a,p)=>a+p[0],0)/n,poly.reduce((a,p)=>a+p[1],0)/n,(z0+z1)/2]);
   for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],q=[T([...a,z0]),T([...b,z0]),T([...b,z1]),T([...a,z1])];M.quad(...q,col,m,sub([0,1,2].map(k=>(q[0][k]+q[2][k])/2),c))}
   for(const z of[z0,z1])for(let i=1;i<n-1;i++)M.quad(T([...poly[0],z]),T([...poly[i],z]),T([...poly[i+1],z]),T([...poly[i+1],z]),col,m,sub(T([c[0],c[1],z]),T([c[0],c[1],(z0+z1)/2])))},
  /* Drehkörper: Profil [[Achse,Radius,Farbe?]…], f setzt (Achse, Radius·cos, Radius·sin) in den Raum */
  lathe(pr,f,seg,col,m,inv){const g=f([1,0,0]),z=f([0,0,0]),P=(i,s)=>{const a=s/seg*Math.PI*2;return f([pr[i][0],Math.cos(a)*pr[i][1],Math.sin(a)*pr[i][1]])};
   for(let i=0;i<pr.length-1;i++){const da=pr[i+1][0]-pr[i][0],dr=pr[i+1][1]-pr[i][1],L=Math.hypot(da,dr)||1,k=inv?-1:1,sg=da<0?-1:1;
    const N=s=>{const a=s/seg*Math.PI*2;return nrm(sub(f([-dr/L*k*sg,Math.cos(a)*Math.abs(da)/L*k,Math.sin(a)*Math.abs(da)/L*k]),z))};
    const c0=pr[i][2]||col,c1=pr[i+1][2]||col;
    for(let s=0;s<seg;s++){const a=P(i,s),b=P(i,s+1),c=P(i+1,s+1),d=P(i+1,s),n0=N(s),n1=N(s+1);put(a,n0,c0,m);put(b,n1,c0,m);put(c,n1,c1,m);put(a,n0,c0,m);put(c,n1,c1,m);put(d,n0,c1,m)}}}};
 return M}
const axX=(y,z)=>p=>[p[0],y+p[1],z+p[2]],axY=(x,z)=>p=>[x+p[1],p[0],z+p[2]];
function sphere(M,x,y,z,r,col,m,seg=16){const pr=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;pr.push([y-Math.cos(a)*r,Math.max(.01,Math.sin(a)*r)])}M.lathe(pr,axY(x,z),seg,col,m)}

/* ---------- Rumpf: Querschnitte entlang der Längsachse ---------- */
// x, Oberkante, Unterkante, halbe Tiefe, halbe Höhe der flachen Seite
const ST=[[-470,-144,132,98,112],[-443,-162,146,D,131],[-300,-168,152,D,131],[-120,-168,152,D,131],[80,-168,152,D,131],[260,-168,152,D,131],[313,-152,148,D,131],[332,-141,138,113,121],[352,-129,126,105,109],[420,-84,82,74,66],[490,-40,39,40,28],[530,-14,14,15,8],[541,-4,4,4,2]];
const ARC=4;
function section([x,t,b,d,h]){const pts=[],q=d*.55;for(let i=0;i<=ARC;i++){const a=i/ARC*Math.PI/2;pts.push([x,-h+(t+h)*Math.sin(a),q+(d-q)*Math.cos(a)])}for(let i=0;i<=ARC;i++){const a=i/ARC*Math.PI/2;pts.push([x,-h+(t+h)*Math.cos(a),-q-(d-q)*Math.sin(a)])}
 for(let i=0;i<=ARC;i++){const a=i/ARC*Math.PI/2;pts.push([x,h+(b-h)*Math.sin(a),-q-(d-q)*Math.cos(a)])}for(let i=0;i<=ARC;i++){const a=i/ARC*Math.PI/2;pts.push([x,h+(b-h)*Math.cos(a),q+(d-q)*Math.sin(a)])}return pts}
const depthAt=x=>{for(let i=0;i<ST.length-1;i++)if(x<=ST[i+1][0]){const a=ST[i],b=ST[i+1],k=(x-a[0])/(b[0]-a[0]);return a[3]+(b[3]-a[3])*k}return 4};
function hull(M){const S=ST.map(section),n=S[0].length,F=[];
 for(let i=0;i<S.length-1;i++){F.push([]);for(let k=0;k<n;k++){const a=S[i][k],b=S[i+1][k],c=S[i+1][(k+1)%n],d=S[i][(k+1)%n];let N=nrm(cross(sub(b,a),sub(d,a)));const mid=[0,(a[1]+c[1])/2,(a[2]+c[2])/2];if(dot(N,mid)<0)N=N.map(q=>-q);F[i].push(N)}}
 const base=hex('#6d5c92'),low=hex('#453a60'),or=hex('#e8743f');
 for(let i=0;i<S.length-1;i++)for(let k=0;k<n;k++){const x0=ST[i][0];
  if(k===n-1&&x0>=-443&&x0<313)continue; // hier ist das Schiff aufgeschnitten
  const kk=(k+1)%n,q=[[i,k],[i+1,k],[i+1,kk],[i,kk]];
  const stripe=x0>=-300&&x0<260&&(k===2||k===n-3||k===ARC+3||k===n-ARC-4),col=x0===332||stripe?or:(S[i][k][1]+S[i][kk][1])/2>60?low:base;
  const vn=(a,b)=>{let s=[0,0,0];for(const di of[-1,0])for(const dk of[-1,0]){const f=F[a+di]&&F[a+di][(b+dk+n)%n];if(f&&dot(f,F[i][k])>.72)s=s.map((v,j)=>v+f[j])}return nrm(s)};
  const P=q.map(([a,b])=>S[a][b]),Nn=q.map(([a,b])=>vn(a,b));for(const j of[0,1,2,0,2,3])M.put(P[j],Nn[j],col,0)}
 const r=S[0];for(let k=1;k<n-1;k++)M.quad(r[0],r[k],r[k+1],r[k+1],hex('#3a2f52'),0,[-1,0,0])}

/* ---------- Räume mit echter Tiefe ---------- */
const RK=['eng','lab','bridge','hangar'],RCOL={eng:'#5a2a1e',lab:'#17514c',bridge:'#24365f',hangar:'#40335e'};
function rooms(M){const cut=hex('#5b4b7d'),o=[0,0,1];
 for(const[a,b,c,d]of[[-443,-430,-131,131],[-215,-200,-131,131],[300,313,-131,131],[-430,-215,-131,-118],[-430,-215,118,131],[-200,300,-131,-118],[-200,300,118,131],[-200,300,-8,8],[55,70,-118,-8]])M.quad([a,c,D],[b,c,D],[b,d,D],[a,d,D],cut,2,o);
 RK.forEach((k,i)=>{const r=MODS[k],x0=r.x,x1=r.x+r.w,y0=r.y,y1=r.y+r.h,c=hex(RCOL[k]),s=f=>[c[0]*f,c[1]*f,c[2]*f,1],m=20+i;
  M.quad([x0,y1,D],[x1,y1,D],[x1,y1,ZB],[x0,y1,ZB],[s(1.15),s(1.15),s(.75),s(.75)],m,[0,-1,0]);
  M.quad([x0,y0,D],[x1,y0,D],[x1,y0,ZB],[x0,y0,ZB],[s(.4),s(.4),s(.6),s(.6)],m,[0,1,0]);
  M.quad([x0,y0,D],[x0,y1,D],[x0,y1,ZB],[x0,y0,ZB],[s(.6),s(.9),s(.7),s(.5)],m,[1,0,0]);
  M.quad([x1,y0,D],[x1,y1,D],[x1,y1,ZB],[x1,y0,ZB],[s(.6),s(.9),s(.7),s(.5)],m,[-1,0,0]);
  const uv=(x,y)=>[(x+440)/750,(y+128)/256];
  M.quad([x0,y0,ZB],[x1,y0,ZB],[x1,y1,ZB],[x0,y1,ZB],[1,1,1,1],10+i,o,[uv(x0,y0),uv(x1,y0),uv(x1,y1),uv(x0,y1)]);
  // Deckenlampen und Bodenfugen laufen in die Tiefe
  const nl=Math.max(2,Math.round(r.w/110));for(let q=0;q<nl;q++){const x=x0+r.w*(q+.5)/nl;M.quad([x-9,y0+.6,D-30],[x+9,y0+.6,D-30],[x+9,y0+.6,ZB+25],[x-9,y0+.6,ZB+25],[1.15,1.1,1,1],m,[0,1,0])}
  for(let x=x0+25;x<x1;x+=36)M.quad([x,y1-.5,D],[x+1.6,y1-.5,D],[x+1.6,y1-.5,ZB],[x,y1-.5,ZB],s(.45),m,[0,-1,0]);
  // helle Schnittkante
  const e=[.72,.65,.88,1];for(const[a,b,cc,d]of[[x0-2,x1+2,y0-2,y0],[x0-2,x1+2,y1,y1+2],[x0-2,x0,y0,y1],[x1,x1+2,y0,y1]])M.quad([a,cc,D+.6],[b,cc,D+.6],[b,d,D+.6],[a,d,D+.6],e,1,o)});
 /* Maschinenraum: Reaktorsäule, Rohre, Laufsteg */
 const st=hex('#5a3a30'),dk=hex('#33201b');M.lathe([[-118,46],[-96,46],[-84,34],[-62,34],[-56,26]],axY(-322,38),20,st,20);M.lathe([[56,26],[62,34],[84,34],[96,46],[118,46]],axY(-322,38),20,st,20);
 for(const y of[-88,-38,34,82])M.lathe([[-430,5],[-215,5]],axX(y,ZB+9),10,hex('#8a5a46'),20);
 for(const x of[-412,-233]){M.lathe([[-118,8],[118,8]],axY(x,ZB+22),10,dk,20);M.box(x-15,x+15,58,118,20,62,hex('#4a2f28'),20)}
 /* Labor: Holoplattform, Glasröhren, Arbeitstisch */
 M.lathe([[-8,48],[-16,46],[-19,38],[-19,0]],axY(-72,45),24,hex('#1f6b63'),21);
 for(let i=0;i<3;i++){const x=-182+i*19;M.lathe([[-8,8],[-14,8]],axY(x,20),10,hex('#2a6f66'),21);M.lathe([[-66,8],[-72,8],[-72,0]],axY(x,20),10,hex('#2a6f66'),21)}
 M.box(-12,46,-38,-33,20,60,hex('#2b7d74'),21);for(const x of[-10,41])M.box(x,x+4,-33,-8,24,56,hex('#174640'),21);
 /* Brücke: Pulte und Kommandosessel */
 for(let i=0;i<3;i++){const x=88+i*66;M.hexa([[x,-8,-2],[x+50,-8,-2],[x+50,-8,34],[x,-8,34],[x,-40,-2],[x+50,-40,-2],[x+50,-31,34],[x,-31,34]],hex('#34497d'),22)}
 M.box(184,204,-24,-20,66,88,hex('#7c8fc4'),22);M.box(184,204,-50,-20,84,88,hex('#6577ad'),22);M.box(191,197,-20,-8,74,80,hex('#26314f'),22);
 /* Hangar: Brutkammer, Fließband, Kranschiene, Tor */
 M.box(-190,-130,22,118,-10,58,hex('#4d3f74'),23);M.box(-122,178,98,108,22,72,hex('#5a4e7c'),23);for(let x=-112;x<170;x+=52)M.box(x,x+8,108,118,28,66,hex('#2c2442'),23);
 M.box(-122,178,16,21,40,54,hex('#8a7aa8'),23);
 for(let i=0;i<8;i++)M.box(192+i*13,205+i*13,86,92,0,8,i%2?hex('#f2c14e'):hex('#1a1226'),23);M.quad([192,92,8.5],[296,92,8.5],[296,118,8.5],[192,118,8.5],[.02,.015,.06,1],23,o)}

/* ---------- Aufbauten außen ---------- */
function outside(M){const mt=hex('#75649b'),dk=hex('#4a3d63'),li=hex('#a594cc');
 // Kommandoturm
 M.hexa([[40,-160,-62],[290,-160,-62],[290,-160,62],[40,-160,62],[90,-216,-42],[250,-216,-42],[250,-216,42],[90,-216,42]],mt,0);M.box(100,240,-221,-216,-34,34,dk,2);
 M.box(118,122,-262,-216,-2,2,li,2);M.box(149,152,-246,-216,8,11,li,2);M.box(216,224,-232,-216,-4,4,li,2);
 // Kiel mit Hangartor
 M.hexa([[-320,146,-78],[260,146,-78],[260,146,78],[-320,146,78],[-280,186,-50],[220,186,-50],[220,186,50],[-280,186,50]],hex('#54466f'),0);
 for(const s of[-1,1])for(let i=0;i<12;i++){const f=y=>s*(78-28*(y-146)/40+.7),x=-20+i*16;M.quad([x,168,f(168)],[x+16,168,f(168)],[x+16,175,f(175)],[x,175,f(175)],i%2?hex('#f2c14e'):hex('#1a1226'),2,[0,0,s])}
 // Heckflossen, leicht gespreizt
 for(const v of[-1,1])for(const s of[-1,1]){const T=p=>[p[0],p[1],p[2]+s*Math.max(0,Math.abs(p[1])-130)*.42];
  M.prism([[-440,v*132],[-505,v*245],[-424,v*245],[-290,v*140]],s*62-4,s*62+4,mt,0,T);M.prism([[-497,v*226],[-506,v*242],[-430,v*242],[-416,v*226]],s*62-5,s*62+5,hex('#e8743f'),2,T)}
 // Triebwerke: vier außen, ein großes in der Mitte
 for(const[y,z,r]of ENG){M.lathe([[-462,r*.72],[-476,r*.66],[-500,r*.86],[-524,r]],axX(y,z),22,li,2);M.lathe([[-524,r],[-523,r*.88],[-496,r*.62]],axX(y,z),22,hex('#2a2140'),2,true);
  M.lathe([[-497,r*.64],[-497,.01]],axX(y,z),22,[.75,.92,1.2,1],1)}
 // Kühlrippen
 for(let i=0;i<8;i++){const x=-400+i*26;for(const s of[-1,1])M.prism([[x,-156],[x+13,-190],[x+21,-190],[x+11,-156]],s*44-18,s*44+18,dk,2)}
 // Fensterreihen auf der Rückseite, Turm und Bug
 const win=(x,y,w,h,s,z)=>M.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[.62,.9,1,1],1,[0,0,s]);
 for(const j of[0,2])for(let i=0;i<22;i++){if((i*7+j*5)%9===0)continue;win(-420+i*33,-100+j*94,15,8,-1,-D-.8)}
 for(const s of[-1,1]){for(let i=0;i<9;i++){const f=y=>s*(62-20*(-160-y)/56+.8);M.quad([100+i*15,-203,f(-203)],[110+i*15,-203,f(-203)],[110+i*15,-195,f(-195)],[100+i*15,-195,f(-195)],[.62,.9,1,1],1,[0,0,s])}
  for(let i=0;i<5;i++){const x=372+i*22,d=q=>s*(depthAt(q)+1),y=-34+i*5;M.quad([x,y,d(x)],[x+14,y+3,d(x+14)],[x+14,y+13,d(x+14)],[x,y+10,d(x)],[.62,.9,1,1],1,[0,0,s])}}}
const ENG=[[-85,-52,33],[-85,52,33],[85,-52,33],[85,52,33],[0,0,50]];
/* Schrift: am Kommandoturm klein, auf der Rückseite groß */
function decals(M){const c=[.93,.9,1,.85];const f=y=>62-20*(-160-y)/56+.9;M.quad([72,-189,f(-189)],[258,-189,f(-189)],[258,-166,f(-166)],[72,-166,f(-166)],c,5,[0,0,1]);
 M.quad([190,-52,-D-1],[-330,-52,-D-1],[-330,22,-D-1],[190,22,-D-1],c,5,[0,0,-1])}

/* ---------- Bewegliche Teile, jedes Bild neu ---------- */
const unrot=v=>[R[0]*v[0]+R[3]*v[1]+R[6]*v[2],R[1]*v[0]+R[4]*v[1]+R[7]*v[2],R[2]*v[0]+R[5]*v[1]+R[8]*v[2]];
function glow(M,x,y,z,r,c){const a=unrot([r,0,0]),b=unrot([0,r,0]),n=unrot([0,0,1]),P=(i,j)=>[x+a[0]*i+b[0]*j,y+a[1]*i+b[1]*j,z+a[2]*i+b[2]*j];
 for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])M.put(P(i,j),n,c,6,i,j)}
function line(M,a,b,w,c,m){const d=sub(b,a),v=unrot([0,0,1]),s=nrm(cross(d,v)).map(q=>q*w/2),n=v,P=[[a[0]+s[0],a[1]+s[1],a[2]+s[2]],[b[0]+s[0],b[1]+s[1],b[2]+s[2]],[b[0]-s[0],b[1]-s[1],b[2]-s[2]],[a[0]-s[0],a[1]-s[1],a[2]-s[2]]];for(const i of[0,1,2,0,2,3])M.put(P[i],n,c,m)}
function moving(t,lit){const A=mesh(),G=mesh(),al=(c,a)=>[c[0],c[1],c[2],a];
 const li=hex('#a594cc'),dk=hex('#4a3d63');
 // Radarschüssel
 {const a=t*1.1,c=Math.cos(a),s=Math.sin(a),f=p=>{const q=[p[0]*.8-p[1]*.6,p[0]*.6+p[1]*.8,p[2]];return[220+q[0]*c-q[2]*s,-238-q[1],q[0]*s+q[2]*c]};A.lathe([[0,.01],[2,12],[7,22]],f,18,hex('#cfc3ea'),2);A.lathe([[7,22],[3,12],[1,.01]],f,18,hex('#8f7fb8'),2,true);line(A,f([0,0,0]),f([17,0,0]),2,li,2);glow(G,...f([17,0,0]),7,[.25,.88,.81,.9])}
 // Geschütztürme schwenken
 for(const[x,y,z,s]of[[-120,-166,40,-1],[325,-140,36,-1],[-30,184,30,1],[-120,-166,-40,-1]]){const a=Math.sin(t*.7+x)*.7,c=Math.cos(a),q=Math.sin(a);A.lathe([[y,17],[y+s*8,14],[y+s*15,6],[y+s*16,.01]],axY(x,z),14,dk,2);
  for(const o of[-4,4]){const p0=[x+o,y+s*9,z],p1=[x+o+q*26,y+s*(9+22*c),z+10];line(A,p0,p1,4,li,2)}}
 // Triebwerksstrahlen
 ENG.forEach(([y,z,r],i)=>{// Solange der Maschinenraum beschädigt ist, stottern die Triebwerke nur
  const fl=lit[0]>.5?.88+.1*Math.sin(t*13+i*2.1)+.06*Math.random():.16+.2*Math.max(0,Math.sin(t*2.1+i*1.9))*Math.max(0,Math.sin(t*17+i)),L=r*5*fl,f=axX(y,z);
  G.lathe([[-500,r*.8,[.35,.5,1,.55]],[-524-L*.25,r*.72,[.35,.45,1,.4]],[-524-L*.6,r*.42,[.35,.3,1,.2]],[-524-L,.5,[.3,.2,1,0]]],f,14,[1,1,1,1],7);
  G.lathe([[-500,r*.5,[.8,.95,1,.8]],[-524-L*.2,r*.42,[.6,.85,1,.6]],[-524-L*.55,.5,[.4,.6,1,0]]],f,12,[1,1,1,1],7);glow(G,-512,y,z,r*2.3,[.4,.6,1,.38*fl])});
 // Reaktor
 {const l=lit[0],p=.5+.5*Math.sin(t*3),x=-322,z=38;sphere(A,x,0,z,28+p*1.5,[1.1*l+.08,(.62+.12*p)*l+.03,.3*l+.02,1],1,18);glow(G,x,0,z,115,[1,.45,.15,(.55+.15*p)*l]);
  for(let i=0;i<3;i++){const a=t*(.8+i*.35)+i*2,tl=.45+i*.35,rr=40+i*8,P=k=>{const u=k/28*Math.PI*2,X=Math.cos(u)*rr,Y=Math.sin(u)*rr*Math.sin(tl+Math.sin(a)*.5),Z=Math.sin(u)*rr*Math.cos(tl);return[x+X*Math.cos(a)-Z*Math.sin(a)*.6,Y,z+(X*Math.sin(a)+Z*Math.cos(a))*.72]};for(let k=0;k<28;k++)line(A,P(k),P(k+1),3,[1*l+.12,.68*l+.07,.42*l+.05,1],1)}
  for(let i=0;i<5;i++)for(const xx of[-427,-218]){const on=Math.sin(t*3+i*1.3+xx)>0;A.box(xx,xx+2,-60+i*17,-52+i*17,60,70,on?[.48*l+.05,.88*l+.03,.48*l+.03,1]:[.1,.16,.1,1],1)}}
 // Holonetz im Labor dreht sich
 {const l=lit[1];if(l>.5){const a=t*.5,c=Math.cos(a),s=Math.sin(a),L=[4,3,2].map((n,li)=>Array.from({length:n},(_,i)=>{const u=i/n*Math.PI*2+li,rr=n>2?17:12,X=(li-1)*30,Y=Math.cos(u)*rr,Z=Math.sin(u)*rr;return[-72+X*c-Z*s,-64+Y,45+X*s+Z*c]}));
   for(let q=0;q<2;q++)for(const p of L[q])for(const o of L[q+1])line(G,p,o,1.6,[.25,.88,.81,.35+.25*Math.sin(t*3+p[1]+o[1])],1);for(const q of L)for(const p of q)glow(G,...p,8,[.7,1,.95,1]);
   G.lathe([[-20,42,[.2,.8,.72,.34]],[-104,24,[.2,.8,.72,0]]],axY(-72,45),20,[1,1,1,1],1)}
  for(let i=0;i<3;i++){const x=-182+i*19;G.lathe([[-14,7],[-66,7]],axY(x,20),10,[.25,.75,.45,.3*l],1);glow(G,x,-16-((t*30+i*20)%46),20,6,[.7,1,.8,.9*l])}
  A.box(-6,40,-66,-40,22,25,[.03,.1,.09,1],1);for(let k=0;k<11;k++){const Y=j=>-53+Math.sin(j*.9+t*2)*8;line(G,[-4+k*3.8,Y(k),26],[-.2+k*3.8,Y(k+1),26],1.8,[.25,.88,.81,l],1)}}
 // Pulte der Brücke
 {const l=lit[2];[[.25,.88,.81],[.95,.76,.31],[1,.42,.5]].forEach((c,i)=>{const x=94+i*66,b=l*(.55+.45*Math.sin(t*2+i));A.quad([x,-39.2,4],[x+38,-39.2,4],[x+38,-34.6,22],[x,-34.6,22],[c[0]*b+.03,c[1]*b+.03,c[2]*b+.05,1],1,[0,-1,0]);
  glow(G,x+19,-50,14,26,al(c,.22*l))})}
 // Brutkammer, Kran
 {const l=lit[3],p=.5+.5*Math.sin(t*2.5);A.quad([-182,34,58.6],[-138,34,58.6],[-138,106,58.6],[-182,106,58.6],[(.42+.25*p)*l+.05,(.28+.2*p)*l+.03,(.75+.25*p)*l+.07,1],1,[0,0,1]);glow(G,-160,70,60,60,[.6,.4,1,.35*l*(.6+.4*p)]);
  const k=28+Math.sin(t*.7)*80,hy=44+9*Math.sin(t*1.3);A.box(k-10,k+10,18,27,36,58,li,23);line(A,[k,27,47],[k,hy,47],2,li,23);A.box(k-4,k+4,hy,hy+6,43,51,hex('#f2c14e'),23)}
 // Lichter
 const nLit=Math.floor(t*6)%20;for(let i=0;i<20;i++){const x=-420+i*36,on=i===nLit;for(const y of[-137,136])A.quad([x,y,D+1],[x+8,y,D+1],[x+8,y+3,D+1],[x,y+3,D+1],on?[1,.95,.7,1]:[.5,.4,.24,1],1,[0,0,1])}
 for(const v of[-1,1])for(const s of[-1,1])if(Math.sin(t*3+v)>0)glow(G,-503,v*246,s*(62+48),17,[1,.3,.4,.9]);
 if(Math.sin(t*4)>0)glow(G,120,-264,0,13,[1,.3,.4,1]);glow(G,541,0,0,34,[1,.35,.45,.6+.35*Math.sin(t*3)]);
 // Alarmlampe in Räumen, die noch beschädigt sind
 RK.forEach((k,i)=>{if(lit[i]>.5)return;const r=MODS[k],b=.5+.5*Math.sin(t*3.4+i);glow(G,r.x+r.w-22,r.y+14,60,44,[1,.12,.16,.6*b]);glow(G,r.x+r.w-22,r.y+14,60,9,[1,.4,.4,b])});
 return{A:A.v,G:G.v}}

/* ---------- Texturen ---------- */
function wall(k,r,t){if(k==='eng'){const g=cx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#5a261a');g.addColorStop(1,'#2a100b');cx.fillStyle=g;cx.fillRect(r.x,r.y,r.w,r.h);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){cx.fillStyle=`rgba(255,170,120,${.03+.03*((i*3+j)%3)})`;cx.fillRect(r.x+4+j*43,r.y+4+i*58,39,54)}for(const y of[-88,-38,34,82]){cx.fillStyle='rgba(255,150,80,.55)';cx.fillRect(r.x+((t*50+y*3+900)%(r.w+40))-20,y-8,18,3)}}
 else if(k==='lab'){const g=cx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#1a5a54');g.addColorStop(1,'#0c2b28');cx.fillStyle=g;cx.fillRect(r.x,r.y,r.w,r.h);cx.strokeStyle='rgba(63,224,207,.16)';cx.lineWidth=1;for(let x=r.x+20;x<r.x+r.w;x+=20){cx.beginPath();cx.moveTo(x,r.y);cx.lineTo(x,r.y+r.h);cx.stroke()}for(let y=r.y+18;y<r.y+r.h;y+=20){cx.beginPath();cx.moveTo(r.x,y);cx.lineTo(r.x+r.w,y);cx.stroke()}}
 else if(k==='bridge'){cx.fillStyle='#1a2a50';cx.fillRect(r.x,r.y,r.w,r.h);cx.save();cx.beginPath();cx.rect(r.x+8,r.y+10,r.w-16,62);cx.clip();cx.fillStyle='#040817';cx.fillRect(r.x,r.y,r.w,r.h);
  for(let i=0;i<46;i++){cx.fillStyle=`rgba(255,255,255,${.5+.4*Math.sin(t+i)})`;cx.fillRect(r.x+8+((i*53+t*7)%(r.w-16)),r.y+12+(i*37)%58,1.7,1.7)}
  const x=r.x+r.w-52,y=r.y+72,pg=cx.createRadialGradient(x-14,y-18,3,x,y,42);pg.addColorStop(0,'#ffa06a');pg.addColorStop(.6,'#a8453a');pg.addColorStop(1,'#2a0f26');cx.fillStyle=pg;cx.beginPath();cx.arc(x,y,40,0,7);cx.fill();
  cx.strokeStyle='rgba(63,224,207,.8)';cx.lineWidth=1;cx.beginPath();cx.arc(r.x+r.w*.42,r.y+40,15+3*Math.sin(t*2),0,7);cx.moveTo(r.x+r.w*.42-24,r.y+40);cx.lineTo(r.x+r.w*.42+24,r.y+40);cx.stroke();cx.restore();
  cx.strokeStyle='#7f93cc';cx.lineWidth=3;cx.strokeRect(r.x+8,r.y+10,r.w-16,62);for(const f of[1/3,2/3]){cx.beginPath();cx.moveTo(r.x+r.w*f,r.y+10);cx.lineTo(r.x+r.w*f,r.y+72);cx.stroke()}}
 else{const g=cx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#4a3b6e');g.addColorStop(1,'#241b38');cx.fillStyle=g;cx.fillRect(r.x,r.y,r.w,r.h);for(let i=0;i<12;i++){cx.fillStyle=`rgba(255,255,255,${.025+.02*(i%3)})`;cx.fillRect(r.x+3+i*42,r.y+4,38,r.h-8);cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(r.x+i*42,r.y,2,r.h)}
  cx.fillStyle='rgba(242,193,78,.5)';cx.font='700 26px "IBM Plex Sans",sans-serif';for(let i=0;i<4;i++)cx.fillText('0'+(i+1),r.x+94+i*72,r.y+52)}}
const TS=2;
function paint(t,front){const old=cx,c=front?frontC:wallC,k=c.getContext('2d');swapCtx(k);k.setTransform(TS,0,0,TS,440*TS,128*TS);k.clearRect(-440,-128,750,256);
 try{if(!front){for(const q of RK){const r=MODS[q];k.save();k.beginPath();k.rect(r.x,r.y,r.w,r.h);k.clip();wall(q,r,t);k.restore()}}
  else{const r=MODS.hangar,n=Math.min(7,S.pop.length);k.save();k.beginPath();k.rect(-122,r.y,300,r.h);k.clip();for(let i=0;i<n;i++){const g=S.pop[i];drawShip(g,body(g),-112+((i*280/Math.max(1,n)+t*22)%290),82,1.15,{thrust:.1})}k.restore();
   for(const m of CREW){const q=MODS[m.room];m.p+=m.v*.016;if(m.p<0||m.p>1){m.v*=-1;m.p=clamp(m.p,0,1)}const x=q.x+20+(q.w-40)*m.p,y=q.y+q.h-1,s=Math.sin(t*10+m.p*40)*2.4;
    k.strokeStyle='#3a3050';k.lineWidth=2.6;k.beginPath();k.moveTo(x-1.8,y-8);k.lineTo(x-1.8+s,y);k.moveTo(x+1.8,y-8);k.lineTo(x+1.8-s,y);k.stroke();k.fillStyle=m.c;k.fillRect(x-4,y-20,8,13);k.fillStyle='#f2d6c0';k.beginPath();k.arc(x,y-24.5,4.4,0,7);k.fill();k.fillStyle='#5a3424';k.beginPath();k.arc(x,y-26,4.4,Math.PI,0);k.fill()}}}finally{swapCtx(old)}
 gl.activeTexture(front?gl.TEXTURE1:gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,front?frontT:wallT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}
function frontQuads(M){const uv=(x,y)=>[(x+440)/750,(y+128)/256],q=(x0,x1,y0,y1,z,m)=>M.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[1,1,1,1],m,[0,0,1],[uv(x0,y0),uv(x1,y0),uv(x1,y1),uv(x0,y1)]);q(72,298,-60,-8,96,32);q(-122,178,40,100,47,33)}
function texture(unit,src){const x=gl.createTexture();gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,x);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);return x}

/* ---------- Schattierer ---------- */
const VS=`#version 300 es
in vec3 p,n;in vec4 c;in vec3 t;uniform mat3 R;uniform vec4 V;uniform vec2 K;out vec3 vn,vp;out vec4 vc;out vec2 uv;flat out float m;
void main(){vec3 q=R*p;float w=(${(E+D).toFixed(1)}-q.z)/${E.toFixed(1)};vn=R*n;vp=p;vc=c;uv=t.xy;m=t.z;
 gl_Position=vec4((2.*V.x/V.z-1.)*w+2.*K.x*q.x/V.z,-((2.*V.y/V.w-1.)*w+2.*K.x*q.y/V.w),1.8333*w-1.4167,w);}`;
const FS=`#version 300 es
precision highp float;in vec3 vn,vp;in vec4 vc;in vec2 uv;flat in float m;uniform sampler2D W,F,T;uniform vec4 L;out vec4 o;
float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){vec3 n=normalize(vn);int k=int(m+.5);
 if(k==1){o=vec4(vc.rgb*vc.a,vc.a);return;}
 if(k==5){float a=texture(T,uv).a*vc.a;o=vec4(vc.rgb*a,a);return;}
 if(k==6){float d=clamp(1.-length(uv),0.,1.);float a=vc.a*d*d;o=vec4(vc.rgb*a,a);return;}
 if(k==7){float a=vc.a*pow(abs(n.z),1.6);o=vec4(vc.rgb*a,a);return;}
 if(k>=30){float l=L[k-30];vec4 x=texture(F,uv);o=vec4(x.rgb*l,x.a);return;}
 if(k>=10&&k<20){o=vec4(texture(W,uv).rgb*L[k-10],1.);return;}
 vec3 l1=normalize(vec3(-.42,-.72,.62)),b=vc.rgb;float d=max(dot(n,l1),0.);
 if(k>=20){float q=.62+.5*d+.25*max(n.z,0.);o=vec4(b*q*L[k-20]*1.15,1.);return;}
 float sp=pow(max(dot(n,normalize(l1+vec3(0,0,1))),0.),k==2?40.:26.)*(k==2?.5:.28);
 if(k==0){vec2 g=abs(normalize(cross(dFdx(vp),dFdy(vp))).y)>.75?vp.xz:vp.xy;g/=vec2(58.,37.);g.x+=.5*mod(floor(g.y),2.);vec2 c=floor(g),f=abs(fract(g)-.5),w=fwidth(g)*1.2;
  float e=max(smoothstep(.5-w.x-.008,.5-.004,f.x),smoothstep(.5-w.y-.012,.5-.005,f.y));b*=.9+.2*h(c);b*=1.-.34*e;}
 vec3 col=b*(vec3(.3,.26,.42)+vec3(1.12,1.04,1.)*d+vec3(.12,.2,.3)*max(-dot(n,l1),0.))+sp*vec3(.9,.85,1.);
 col+=pow(1.-clamp(n.z,0.,1.),3.)*vec3(.34,.28,.52)*.8;col+=vec3(.2,.38,.9)*smoothstep(-400.,-520.,vp.x)*.55*max(-n.x*.6+.5,0.);
 o=vec4(col,1.);}`;
function init(){if(gl||dead)return!!gl;try{can=document.createElement('canvas');gl=can.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,failIfMajorPerformanceCaveat:!force});if(!gl){dead=true;return false}
  can.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;dead=true});
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));['p','n','c','t'].forEach((a,i)=>gl.bindAttribLocation(prog,i,a));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);for(const u of['R','V','K','L','W','F','T'])U[u]=gl.getUniformLocation(prog,u);gl.uniform1i(U.W,0);gl.uniform1i(U.F,1);gl.uniform1i(U.T,2);
  const M=mesh();hull(M);rooms(M);outside(M);sN=M.v.length/13;decals(M);frontQuads(M);sD=M.v.length/13-sN;
  sBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M.v),gl.STATIC_DRAW);dBuf=gl.createBuffer();
  wallC=document.createElement('canvas');frontC=document.createElement('canvas');for(const c of[wallC,frontC]){c.width=750*TS;c.height=256*TS}
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);wallT=texture(gl.TEXTURE0);frontT=texture(gl.TEXTURE1);textT=texture(gl.TEXTURE2);
  const lettering=()=>{const c=document.createElement('canvas');c.width=1024;c.height=146;const k=c.getContext('2d');k.fillStyle='#fff';k.font='700 128px "IBM Plex Sans",sans-serif';k.textBaseline='middle';const w=k.measureText('ARKADIA').width,sp=(1000-w)/6;let x=12;for(const q of'ARKADIA'){k.fillText(q,x,78);x+=k.measureText(q).width+sp}if(!gl)return;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,textT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)};
  lettering();if(document.fonts)document.fonts.load('700 128px "IBM Plex Sans"').then(lettering,()=>{});return true}catch(e){console.warn('3D-Mutterschiff nicht verfügbar:',e);gl=null;dead=true;return false}}
function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);[[3,0],[3,12],[4,24],[3,40]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,o)})}

/* ---------- Kamera ---------- */
function rot(){const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch);R=[a,0,b, s*b,c,-s*a, -c*b,s,c*a]}
function view(x,y,z){return[R[0]*x+R[1]*y+R[2]*z,R[3]*x+R[4]*y+R[5]*z,R[6]*x+R[7]*y+R[8]*z]}
/* Raumpunkt -> Bildschirm. k ist der Größenfaktor durch die Perspektive, z>0 liegt vor der Schiffsmitte */
function project(x,y,z){const q=view(x,y,z),k=E/(E+D-q[2]);return{x:cam.cx+q[0]*k*cam.sc,y:cam.cy+q[1]*k*cam.sc,k,z:q[2]}}
const norm=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
function update(dt,t){if(dragT>0&&!drag.on)dragT-=dt;const sway=still()?0:1;
 if(!drag.on&&dragT<=0){ty=-.3+(mx*.2+Math.sin(t*.23)*.05)*sway;tp=-.2+(-my*.1+Math.sin(t*.31)*.02)*sway;yaw=norm(yaw)}
 const k=1-Math.exp(-dt*(drag.on?18:3));yaw+=(ty-yaw)*k;pitch+=(tp-pitch)*k;rot()}
const drag={on:false,x:0,y:0,moved:false};
function down(x,y){drag.on=true;drag.moved=false;drag.x=x;drag.y=y}
function move(x,y){mx=clamp(x/CW*2-1,-1,1);my=clamp(y/CH*2-1,-1,1);if(!drag.on)return;const dx=x-drag.x,dy=y-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;if(!drag.moved){drag.moved=true;ty=yaw;tp=pitch}ty+=dx*.007;tp=clamp(tp+dy*-.005,-1,.9);drag.x=x;drag.y=y;dragT=3.5}
function up(){drag.on=false}

/* ---------- Zeichnen ---------- */
const usable=()=>GFX.d3&&init();
function draw(t,hover,dt){const L=msLayout(),t0=performance.now();cam.sc=L.sc*.94;cam.cx=L.cx-10*L.sc;cam.cy=L.cy+(still()?0:Math.sin(t*.5)*3*L.sc);MS={cx:cam.cx,cy:cam.cy,sc:cam.sc};update(dt,t);
 const q=Math.min(DPR,slow?1:2),w=Math.round(CW*q),h=Math.round(CH*q);if(can.width!==w||can.height!==h){can.width=w;can.height=h}
 const lit=RK.map(k=>typeof window.U==='function'&&!window.U(k)?.3:hover===k?1.45:1);
 if(--texAge<=0){paint(t,false);texAge=5}paint(t,true);
 gl.viewport(0,0,w,h);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.uniformMatrix3fv(U.R,true,R);gl.uniform4f(U.V,cam.cx,cam.cy,CW,CH);gl.uniform2f(U.K,cam.sc,0);gl.uniform4f(U.L,...lit);
 bind(sBuf);gl.drawArrays(gl.TRIANGLES,0,sN);
 const M=moving(t,lit),nA=M.A.length/13,nG=M.G.length/13;gl.bindBuffer(gl.ARRAY_BUFFER,dBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M.A.concat(M.G)),gl.STREAM_DRAW);bind(dBuf);gl.drawArrays(gl.TRIANGLES,0,nA);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);bind(sBuf);gl.drawArrays(gl.TRIANGLES,sN,sD);
 gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);bind(dBuf);gl.drawArrays(gl.TRIANGLES,nA,nG);
 cx.drawImage(can,0,0,CW,CH);
 if(hover&&facing()){const p=corners(hover);cx.save();cx.strokeStyle='#f2c14e';cx.lineWidth=3;cx.shadowColor='#f2c14e';cx.shadowBlur=18;cx.beginPath();p.forEach((a,i)=>cx[i?'lineTo':'moveTo'](a.x,a.y));cx.closePath();cx.stroke();cx.restore()}
 // Zu langsam? Erst gröber rechnen, dann zurück auf die 2D-Zeichnung.
 if(!force){fails=dt>.045||performance.now()-t0>32?fails+1:Math.max(0,fails-1);if(fails>45){fails=0;if(!slow)slow=1;else{dead=true;gl=null}}}
 return MS}
function corners(k){const m=MODS[k];return[[m.x,m.y],[m.x+m.w,m.y],[m.x+m.w,m.y+m.h],[m.x,m.y+m.h]].map(([x,y])=>project(x,y,D))}
const facing=()=>Math.cos(yaw)*Math.cos(pitch)>.45;
function rect(k){const c=corners(k),x=c.map(p=>p.x),y=c.map(p=>p.y),x0=Math.min(...x),y0=Math.min(...y);return{x:x0,y:y0,w:Math.max(...x)-x0,h:Math.max(...y)-y0}}
const pos=k=>{const m=MODS[k];return project(m.x+m.w/2,k==='hangar'?m.y+m.h+16:m.y-17,D)}; // Schilder auf dem Rahmen, damit die Räume frei bleiben
return{usable,draw,project,facing,rect,pos,down,move,up,drag,get broken(){return dead},set yaw(v){yaw=ty=v;dragT=99},set pitch(v){pitch=tp=v}}})();
