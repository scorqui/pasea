// Cálculo térmico de «Pasea tu clima» v8 · PENSARes (ULL). Sin dependencias del navegador: se prueba en node.
import {utciPoly} from './utci_poly.js';
const R=Math.PI/180,SB=5.67e-8;
export const LIM={v10:[.5,17]};
// ---- sol. Hora oficial canaria: UTC en invierno y UTC+1 en verano (abril a octubre, día 15)
export const utcOff=m=>m>=4&&m<=10?1:0;
export const diaAnio=m=>[0,15,46,74,105,135,166,196,227,258,288,319,349][m];
export function sol(m,h,lat,lon){
  const n=diaAnio(m),B=2*Math.PI*(n-1+(h-12)/24)/365;
  const eot=229.18*(.000075+.001868*Math.cos(B)-.032077*Math.sin(B)-.014615*Math.cos(2*B)-.040849*Math.sin(2*B));
  const de=.006918-.399912*Math.cos(B)+.070257*Math.sin(B)-.006758*Math.cos(2*B)+.000907*Math.sin(2*B)-.002697*Math.cos(3*B)+.00148*Math.sin(3*B);
  const ts=h-utcOff(m)+eot/60+lon/15,H=(ts-12)*15*R,f=lat*R;
  const s=Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H),alt=Math.asin(s);
  const az=Math.atan2(-Math.cos(de)*Math.sin(H),Math.sin(de)*Math.cos(f)-Math.cos(de)*Math.sin(f)*Math.cos(H));
  const H0=Math.acos(Math.max(-1,Math.min(1,-Math.tan(f)*Math.tan(de))))/R/15,mid=12-eot/60-lon/15+utcOff(m);
  return{alt:alt/R,az:(az/R+360)%360,orto:mid-H0,ocaso:mid+H0,mediodia:mid,altmax:90-Math.abs(lat-de/R),n};
}
export const es=t=>6.1078*Math.exp(17.27*t/(t+237.3)); // hPa
export const tHum=(t,rh)=>t*Math.atan(.151977*Math.sqrt(rh+8.313659))+Math.atan(t+rh)-Math.atan(rh-1.676331)+.00391838*rh**1.5*Math.atan(.023101*rh)-4.686035; // Stull 2011
export function globo(t,mrt,v10){ // Guo et al. 2018
  const v=v10*Math.log10(1.1/.01)/Math.log10(10/.01),Ta=t+273.15,Tr=mrt+273.15;if(v<=0)return mrt;
  const d=1.1e8*v**.6/(.95*.15**.4),e=-(Tr**4)-d*Ta,q=12*e,s=27*d*d,D=Math.cbrt((s+Math.sqrt(s*s-4*q**3))/2),Q=.5*Math.sqrt((D+q/D)/3);
  return -Q+.5*Math.sqrt(-4*Q*Q+d/Q)-273.15;
}
export const wbgt=(t,rh,mrt,v10)=>.7*tHum(t,rh)+.2*globo(t,mrt,v10)+.1*t;
function esU(t){const k=t+273.15,g=[-2836.5744,-6028.076559,19.54263612,-.02737830188,.000016261698,7.0229056e-10,-1.8680009e-13];let e=2.7150305*Math.log(k);for(let i=0;i<7;i++)e+=g[i]*k**(i-2);return Math.exp(e)*.01}
export function utci(t,rh,mrt,v10){const v=Math.min(17,Math.max(.5,v10)),d=Math.min(70,Math.max(-30,mrt-t));return utciPoly(t,v,d,esU(t)*rh/1000)}
export const CAT_UTCI=[[46,'Calor extremo'],[38,'Calor muy fuerte'],[32,'Calor fuerte'],[26,'Calor moderado'],[9,'Sin estrés térmico'],[0,'Frío leve'],[-99,'Frío']];
export const catUtci=u=>CAT_UTCI.find(c=>u>=c[0])[1];
// ---- tiempo atmosférico de un día tipo
export function meteo(c,o){ // o:{mes,hora,dia:'tip'|'cal'|'record',fut,cotaZona,viento}
  const d=o.dia==='record'?c.record:c.meses[o.mes][o.dia],f=c.futuro[o.fut]||[0,0],k=(c.cota-o.cotaZona)*.0065;
  const tx=d.tx+k+f[0],tn=d.tn+k+f[1],s=sol(o.mes,o.hora,o.lat,o.lon),hm=13+utcOff(o.mes),h0=s.orto;
  let h=o.hora,w;if(h>=h0&&h<=hm)w=.5-.5*Math.cos(Math.PI*(h-h0)/(hm-h0));else{if(h<h0)h+=24;w=.5+.5*Math.cos(Math.PI*(h-hm)/(24+h0-hm))}
  return{t:tn+(tx-tn)*w,rh:d.hx+(d.hn-d.hx)*w,v10:Math.max(.5,d.v*o.viento),tx,tn,sol:s};
}
// ---- radiación con cielo despejado (Hottel 1976; Liu y Jordan 1960)
export function radiacion(s,z){
  if(s.alt<=.5)return{I:0,D:0,G:0};
  const A=z/1000,c=1/Math.max(.05,Math.sin(s.alt*R)),a0=.97*(.4237-.00821*(6-A)**2),a1=.99*(.5055+.00595*(6.5-A)**2),k=1.02*(.2711+.01858*(2.5-A)**2);
  const I0=1367*(1+.033*Math.cos(2*Math.PI*s.n/365)),tb=a0+a1*Math.exp(-k*c),I=I0*tb,D=I0*Math.sin(s.alt*R)*Math.max(0,.271-.294*tb);
  return{I,D,G:I*Math.sin(s.alt*R)+D};
}
// Suelos: albedo, emisividad y calentamiento (TgK, Tstart) de SOLWEIG 2016a. 6 = pavimento claro
export const SUELO={0:[.25,.94,.33,-3.01,14],1:[.18,.95,.58,-9.78,15],2:[.20,.95,.37,-3.41,15],3:[.16,.94,.21,-3.38,14],4:[.16,.94,.21,-3.38,14],5:[.05,.98,0,0,12],6:[.35,.95,.37,-3.41,15,-5]};
const MURO=[.20,.90,.37,-3.41,15];
export function calienta(k,s,h){if(s.alt<=0)return 0;const a=k[2]*s.altmax+k[3],p=(h-s.orto)/Math.max(1,(k[4]+utcOff0)-s.orto);return Math.max(0,a+(k[5]||0))*Math.max(0,Math.sin(Math.min(2,Math.max(0,p))*Math.PI/2))}
let utcOff0=0;
// Prepara las constantes de un instante y devuelve Tmrt(sol directo 0-1, sol del entorno 0-1, cielo visible 0-1, suelo, muroVerde 0-1)
export function instante(met,hora,mes,cota){
  const s=met.sol,r=radiacion(s,cota),Ta=met.t+273.15;utcOff0=s.mediodia-12;
  const ea=met.rh/100*es(met.t),w=46.5*ea/Ta,el=1-(1+w)*Math.exp(-Math.sqrt(1.2+3*w)),Lc=el*SB*Ta**4;
  const al=Math.max(0,s.alt),fp=.308*Math.cos(al*R*(.998-al*al/50000)),sn=Math.sin(al*R);
  const g={};for(const k in SUELO)g[k]=[SUELO[k][0],SUELO[k][1],calienta(SUELO[k],s,hora)];
  const dM=calienta(MURO,s,hora);
  const tmrt=(sd,sb,F,c,mv=0,dT=0)=>{const q=g[c]||g[0],T=Ta+dT;
    const Gh=r.I*sn*sb+r.D*F,Gm=.5*(r.I*Math.cos(al*R)*sb*.64+r.D*F)+.5*q[0]*Gh; // sobre suelo y sobre muros
    const K=fp*r.I*sd+.5*(F*r.D+(1-F)*MURO[0]*Gm)+.5*q[0]*Gh;
    const L=.5*(F*Lc+(1-F)*(MURO[1]*SB*(T+dM*sb*.5*(1-mv))**4+(1-MURO[1])*Lc))+.5*(q[1]*SB*(T+q[2]*sb)**4+(1-q[1])*(F*Lc+(1-F)*SB*T**4));
    return((.7*K+.97*L)/(.97*SB))**.25-273.15};
  return{tmrt,rad:r,g,dM,fp};
}
// ---- barrido de sombra: cada celda pertenece a una sola recta digital hacia el sol (coste lineal)
export function sombra(W,H,P,z,zb,zc,alt,az,out,tau=.03){
  if(alt<=.5){out.fill(0);return out}
  const ux=Math.sin(az*R),uy=-Math.cos(az*R),t=Math.tan(alt*R),X=Math.abs(ux)>=Math.abs(uy),N=X?W:H,M=X?H:W;
  const sl=X?uy/Math.abs(ux):ux/Math.abs(uy),dz=P*Math.hypot(1,sl)*t,dir=(X?ux:uy)>0?-1:1,ini=dir>0?0:N-1;
  let Sb=new Float32Array(M).fill(-1e9),Sc=new Float32Array(M).fill(-1e9),Nb=new Float32Array(M),Nc=new Float32Array(M),ac=0;
  for(let k=0;k<N;k++){const a=ini+dir*k,nx=Math.round(k*sl),of=nx-ac;ac=nx;
    for(let b=0;b<M;b++){const i=X?b*W+a:a*W+b,p=b+of,in_=p>=0&&p<M,pb=in_?Sb[p]-dz:-1e9,pc=in_?Sc[p]-dz:-1e9,y=z[i]+1.1;
      out[i]=pb>y?0:(pc>y||zc[i]>y)?tau:1;Nb[b]=pb>zb[i]?pb:zb[i];Nc[b]=pc>zc[i]?pc:zc[i]}
    let q=Sb;Sb=Nb;Nb=q;q=Sc;Sc=Nc;Nc=q}
  return out;
}
export function difumina(a,W,H,r,out,tmp){ // media móvil separable
  const n=2*r+1;for(let j=0;j<H;j++){let s=0;const o=j*W;for(let i=-r;i<=r;i++)s+=a[o+Math.min(W-1,Math.max(0,i))];for(let i=0;i<W;i++){tmp[o+i]=s/n;s+=a[o+Math.min(W-1,i+r+1)]-a[o+Math.max(0,i-r)]}}
  const S=new Float32Array(W);for(let j=-r;j<=r;j++){const o=Math.min(H-1,Math.max(0,j))*W;for(let i=0;i<W;i++)S[i]+=tmp[o+i]}
  for(let j=0;j<H;j++){const o=j*W,p=Math.min(H-1,j+r+1)*W,q=Math.max(0,j-r)*W;for(let i=0;i<W;i++){out[o+i]=S[i]/n;S[i]+=tmp[p+i]-tmp[q+i]}}return out}
// factor de visión de un punto horizontal hacia un disco paralelo (radio r, altura h, distancia horizontal d)
export const fDisco=(r,h,d)=>{const a=d*d+h*h+r*r;return .5*(1-(d*d+h*h-r*r)/Math.sqrt(a*a-4*r*r*d*d))};
// ---- elementos de intervención. tau: sol que dejan pasar. tipo de efecto: copa, techo, suelo, agua, muro, cubierta
export const ELEM={
 palmera:{n:'Palmera canaria',g:'arbol',h:12,r:4,tau:.10,j:[4,1.6]},drago:{n:'Drago',g:'arbol',h:8,r:5,tau:.05,j:[2.5,1.5]},flamboyan:{n:'Flamboyán',g:'arbol',h:10,r:7,tau:.05,j:[4,2]},
 laurel:{n:'Laurel de Indias',g:'arbol',h:8,r:4,tau:.03,j:[3.5,1.5]},ficus:{n:'Ficus',g:'arbol',h:12,r:10,tau:.03,j:[4,2]},jacaranda:{n:'Jacaranda',g:'arbol',h:10,r:6,tau:.05,j:[4,1.8]},
 tipuana:{n:'Tipuana',g:'arbol',h:12,r:8,tau:.05,j:[4.5,2]},acebuche:{n:'Acebuche',g:'arbol',h:6,r:3,tau:.05,j:[2.5,1]},naranjo:{n:'Naranjo',g:'arbol',h:6,r:3,tau:.03,j:[2.5,1]},
 'pergola-vegetal':{n:'Pérgola vegetal',g:'techo',h:3.2,a:4,b:3,tau:.10},'pergola-tecnica':{n:'Pérgola de lamas',g:'techo',h:3.2,a:4,b:3,tau:.25},toldo:{n:'Toldo de calle',g:'techo',h:5,a:6,b:3,tau:.15},
 fuente:{n:'Fuente',g:'agua',r:5,ef:.08},nebulizador:{n:'Nebulizador',g:'agua',r:5,ef:.25},
 paving:{n:'Pavimento claro',g:'suelo',r:8,c:6},jardin:{n:'Suelo ajardinado',g:'suelo',r:6,c:3},
 'cubierta-verde':{n:'Cubierta verde',g:'cubierta'},'muro-verde':{n:'Muro verde',g:'muro',r:6}};
export const dims=e=>{const d=ELEM[e.t];return d.g==='arbol'&&e.joven?{...d,h:d.j[0],r:d.j[1]}:d};
export class Zona{
  constructor(d){Object.assign(this,d);const n=this.n=this.W*this.H;this.zb=new Float32Array(n);this.zc=new Float32Array(n);
    for(let i=0;i<n;i++){this.zb[i]=this.z[i]+this.hb[i];this.zc[i]=this.z[i]+this.hc[i]}
    this.s=new Float32Array(n);this.sb=new Float32Array(n);this.t1=new Float32Array(n);this.cac=new Map();this.tau=.03}
  cel(x,y){const i=Math.floor((x+this.R)/this.P),j=Math.floor((this.R-y)/this.P);return i<0||j<0||i>=this.W||j>=this.H?-1:j*this.W+i}
  caja(x,y,r,f){const P=this.P,i0=Math.max(0,Math.floor((x-r+this.R)/P)),i1=Math.min(this.W-1,Math.floor((x+r+this.R)/P)),j0=Math.max(0,Math.floor((this.R-y-r)/P)),j1=Math.min(this.H-1,Math.floor((this.R-y+r)/P));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*this.W+i;if(!this.hb[k])f(k,(i+.5)*P-this.R-x,this.R-(j+.5)*P-y)}}
  horiz(az){const h=this.horizonte;const a=az/5,i=Math.floor(a)%72,f=a-Math.floor(a);return h[i]*(1-f)+h[(i+1)%72]*f}
  sombraBase(mes,hora){const k=mes+'_'+hora.toFixed(2);let q=this.cac.get(k);if(q)return q;const s=sol(mes,hora,this.lat,this.lon);
    sombra(this.W,this.H,this.P,this.z,this.zb,this.zc,s.alt<this.horiz(s.az)?0:s.alt,s.az,this.s,this.tau);q=new Uint8Array(this.n);for(let i=0;i<this.n;i++)q[i]=this.s[i]*200;
    if(this.cac.size>18)this.cac.delete(this.cac.keys().next().value);this.cac.set(k,q);return q}
  // campos modificados por las intervenciones: cielo visible, suelo, enfriamiento del aire, muro verde
  aplica(el){const c=new Map(),g=k=>{let v=c.get(k);if(!v){v={F:this.svf[k],c:this.cls[k],dT:0,ev:1,mv:0};c.set(k,v)}return v};
    for(const e of el){const d=dims(e),zb=this.z[this.cel(e.x,e.y)];
      if(d.g==='arbol'){const h=d.h-d.r*.35;this.caja(e.x,e.y,Math.min(30,d.r+3*h),(k,dx,dy)=>{const F=fDisco(d.r,Math.max(.6,h-1.1+zb-this.z[k]),Math.hypot(dx,dy));if(F>.01)g(k).F*=1-F*(1-d.tau)})}
      else if(d.g==='techo'){const r=Math.sqrt(4*d.a*d.b/Math.PI);this.caja(e.x,e.y,r+3*d.h,(k,dx,dy)=>{const F=fDisco(r,Math.max(.6,d.h-1.1+zb-this.z[k]),Math.hypot(dx,dy));if(F>.01)g(k).F*=1-F*(1-d.tau)})}
      else if(d.g==='suelo')this.caja(e.x,e.y,d.r,(k,dx,dy)=>{if(dx*dx+dy*dy<d.r*d.r)g(k).c=d.c});
      else if(d.g==='agua')this.caja(e.x,e.y,d.r*2,(k,dx,dy)=>{const v=g(k),q=d.ef*Math.exp(-(dx*dx+dy*dy)/(d.r*d.r));v.ev*=1-q});
      else if(d.g==='muro')this.caja(e.x,e.y,d.r,(k,dx,dy)=>{g(k).mv=Math.max(g(k).mv,1-Math.hypot(dx,dy)/d.r)});}
    return c}
  sombraElem(el,s,out){if(s.alt<=.5)return;const R0=R,ux=Math.sin(s.az*R0),uy=Math.cos(s.az*R0),ct=1/Math.tan(Math.max(s.alt,3)*R0);
    for(const e of el){const d=dims(e);if(d.g!=='arbol'&&d.g!=='techo')continue;const zb=this.z[this.cel(e.x,e.y)];
      if(d.g==='arbol'){const cr=Math.min(d.r,d.h*.42),hc=d.h-cr,L=Math.min(120,(hc-1.1)*ct),B=Math.max(d.r,1)+Math.min(60,cr*ct);
        this.caja(e.x-ux*L,e.y-uy*L,B+1,(k,dx,dy)=>{ // rayo contra elipsoide
          const px=(-ux*L+dx)/d.r,py=(-uy*L+dy)/d.r,pz=(this.z[k]+1.1-zb-hc)/cr,vx=ux*ct/d.r,vy=uy*ct/d.r,vz=1/cr,a=vx*vx+vy*vy+vz*vz,b=px*vx+py*vy+pz*vz,q=px*px+py*py+pz*pz-1;
          if(b*b-a*q>0&&(b<0||q<0))out[k]=Math.min(out[k],d.tau)})}
      else{const c=Math.cos(e.rot||0),n=Math.sin(e.rot||0),D=Math.hypot(d.a,d.b),L=Math.min(80,(d.h-1.1)*ct);
        this.caja(e.x-ux*L,e.y-uy*L,D+2,(k,dx,dy)=>{const hh=d.h-1.1+zb-this.z[k];if(hh<=0)return;const x=-ux*L+dx+ux*ct*hh,y=-uy*L+dy+uy*ct*hh,u=x*c+y*n,v=-x*n+y*c;if(Math.abs(u)<=d.a&&Math.abs(v)<=d.b)out[k]=Math.min(out[k],d.tau)})}}}
  // Mapa completo de un instante. Devuelve sol 0-1, Tmrt, UTCI y WBGT (NaN en edificios)
  mapa(o,el,quiere='utci',sal){const n=this.n,met=meteo(this.clima,{...o,lat:this.lat,lon:this.lon,cotaZona:this.z0}),I=instante(met,o.hora,o.mes,this.z0),q=this.sombraBase(o.mes,o.hora),s=this.s;
    for(let i=0;i<n;i++)s[i]=q[i]/200;if(el&&el.length)this.sombraElem(el,met.sol,s);
    difumina(s,this.W,this.H,Math.round(4/this.P),this.sb,this.t1);
    const mod=el&&el.length?this.aplica(el):null,out=sal||new Float32Array(n),LU=new Float32Array(1201),fn=quiere==='wbgt'?wbgt:utci;
    for(let i=0;i<1201;i++)LU[i]=fn(met.t,met.rh,i/10-20,met.v10);
    const tab=[];for(let c=0;c<7;c++){const T=new Float32Array(12*41*41);tab.push(T)} // tabla Tmrt(sol, entorno, cielo)
    const NS=[0,this.tau,1];for(let c=0;c<7;c++)for(let a=0;a<3;a++)for(let b=0;b<41;b++)for(let f=0;f<41;f++)tab[c][(a*41+b)*41+f]=I.tmrt(NS[a],b/40,f/40,c);
    const directo=(k,m)=>{const T=met.t,dT=m?-(1-m.ev)*(T-tHum(T,met.rh)):0,tr=I.tmrt(s[k],this.sb[k],m?m.F:this.svf[k],m?m.c:this.cls[k],m?m.mv:0,dT);if(quiere==='tmrt')return tr;
      const t=T+dT,rh=dT?Math.min(100,(met.rh/100*es(T)-.66*dT)/es(t)*100):met.rh;return fn(t,rh,tr,met.v10)};
    for(let k=0;k<n;k++){if(this.hb[k]||this.cls[k]===7){out[k]=NaN;continue}const v=s[k],T=tab[this.cls[k]>6?2:this.cls[k]],a=v>.9?2:v>.01?1:0,b=this.sb[k]*40,f=this.svf[k]*40,b0=Math.min(39,b|0),f0=Math.min(39,f|0),u=b-b0,w=f-f0,p=(a*41+b0)*41+f0;
      const tr=(T[p]*(1-w)+T[p+1]*w)*(1-u)+(T[p+41]*(1-w)+T[p+42]*w)*u;if(quiere==='tmrt')out[k]=tr;else{const g=Math.min(1199,Math.max(0,(tr+20)*10)),i=g|0;out[k]=LU[i]+(LU[i+1]-LU[i])*(g-i)}}
    if(mod)for(const[k,m]of mod)if(this.cls[k]!==7)out[k]=directo(k,m);
    // sombras de techos con otra transmisividad fuera del área de visión
    if(el&&el.length)for(let k=0;k<n;k++){const v=s[k];if(v>.01&&v<.9&&Math.abs(v-this.tau)>.005&&!(mod&&mod.has(k))&&!this.hb[k]&&this.cls[k]!==7)out[k]=directo(k,null)}
    return this.ult={met,I,out,sol:s,sb:this.sb,mod}}
  // valores en una celda del último mapa calculado
  punto(k,u){if(k<0||this.hb[k]||this.cls[k]===7)return null;const m=u.mod&&u.mod.get(k),T=u.met.t,dT=m?-(1-m.ev)*(T-tHum(T,u.met.rh)):0,t=T+dT,rh=dT?Math.min(100,(u.met.rh/100*es(T)-.66*dT)/es(t)*100):u.met.rh,F=m?m.F:this.svf[k],c=m?m.c:this.cls[k];
    const tr=u.I.tmrt(u.sol[k],u.sb[k],F,c,m?m.mv:0,dT);return{t,rh,tr,utci:utci(t,rh,tr,u.met.v10),wbgt:wbgt(t,rh,tr,u.met.v10),sol:u.sol[k],svf:F,cls:c}}
  // sol directo en una celda por trazado de un rayo
  rayo(k,s,el){if(s.alt<=.5||s.alt<this.horiz(s.az))return 0;const W=this.W,H=this.H,P=this.P,i=k%W,j=k/W|0,ux=Math.sin(s.az*R),uy=-Math.cos(s.az*R),t=Math.tan(s.alt*R),z=this.z[k]+1.1;let v=this.zc[k]>z&&this.hc[k]?this.tau:1;
    for(let d=P;d*t<70&&d<900;d+=P){const a=Math.round(i+ux*d/P),b=Math.round(j+uy*d/P);if(a<0||b<0||a>=W||b>=H)break;const q=b*W+a,y=z+d*t;if(this.zb[q]>y){v=0;break}if(this.zc[q]>y)v=Math.min(v,this.tau)}
    if(el&&el.length&&v>0){const o={[k]:v};this.sombraElem(el,s,o);v=o[k]}return v}
  perfil(k,o,el){const mod=el&&el.length?this.aplica(el):null,r=[];for(let h=7;h<=22;h++){const met=meteo(this.clima,{...o,hora:h,lat:this.lat,lon:this.lon,cotaZona:this.z0}),I=instante(met,h,o.mes,this.z0),s=this.rayo(k,met.sol,el);let sb=0,n=0;for(const[a,b]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const q=k+a+b*this.W;if(q>=0&&q<this.n&&!this.hb[q]){sb+=this.rayo(q,met.sol,el);n++}}
      r.push({h,...this.punto(k,{met,I,mod,sol:{[k]:s},sb:{[k]:sb/n}})})}return r}
}
