// Aspecto detallado (prueba en La Laguna): suelo con bordillos y marcas viales, fachadas verosímiles y árboles según su tipo.
// Solo cambia lo que se ve. Los cálculos de calor usan los mismos datos que la versión 10.2.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const az=k=>{const s=Math.sin(k*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const lin=c=>new T.Color().setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace);
const LEJOS='float cerca=1.-smoothstep(45.,130.,length(vViewPosition));';

// ---------- suelo
export async function claseTex(src){const im=new Image();im.src=src;await im.decode();const t=new T.Texture(im);t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
// De cerca, cada material se dibuja encima de la foto; a partir de unos 100 m queda solo la foto.
export function sueloFino(s,cl,tonos){
  Object.assign(s.uniforms,{clases:{value:cl},tA:{value:lin(tonos.asfalto)},tB:{value:lin(tonos.acera)},tP:{value:lin(tonos.peatonal)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vW;uniform sampler2D clases;uniform vec3 tA,tB,tP;
  float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
  // losas: tono de cada pieza y junta, suavizadas con la distancia
  vec3 losa(vec2 p,vec2 t,float des,float ju){vec2 q=p/t;q.x+=des*floor(mod(q.y,2.));vec2 f=fract(q),i=floor(q),d=min(f,1.-f)*t;float w=max(fwidth(p.x),fwidth(p.y));float j=1.-smoothstep(ju,ju+w*1.2,min(d.x,d.y));float a=clamp(1.-w/t.y*1.3,0.,1.);return vec3((h2(i)-.5)*a,j*a,a);}
  `).replace('#include <map_fragment>',`#include <map_fragment>
  {${LEJOS}if(cerca>.002){vec3 c=(texture2D(clases,vMapUv).rgb*255.-128.)/30.;float aa=max(fwidth(vW.x),fwidth(vW.z))*.7+.01;vec2 p=vW.xz;
    vec3 lej=textureLod(map,vMapUv,5.).rgb;float lu=clamp(dot(lej,vec3(.3,.59,.11))/max(.01,dot(tA,vec3(.3,.59,.11))),.7,1.25);
    float n1=vn(p*.35),n2=vn(p*2.3),n3=vn(p*38.),n4=vn(p*90.);
    float gr=clamp(1.-aa*14.,0.,1.);
    vec3 asf=tA*mix(1.,lu,.35)*(.86+.2*n1+.1*n2)*(1.+gr*(.34*(n3-.5)+.3*(n4-.5)));
    asf*=1.-.16*smoothstep(.62,.8,vn(p*.12+7.)); // parches del firme
    vec3 l1=losa(p,vec2(.4,.4),0.,.008);vec3 ac=tB*mix(1.,lu,.2)*(.88+.16*n1+l1.x*.13+gr*.1*(n3-.5))*(1.-.3*l1.y);
    vec3 l2=losa(p*mat2(.866,-.5,.5,.866),vec2(.6,.3),.5,.007);vec3 pe=tP*mix(1.,lu,.2)*(.84+.2*n1+l2.x*.2+gr*.12*(n3-.5))*(1.-.34*l2.y);
    vec3 m=mix(ac,pe,smoothstep(-aa,aa,c.g));float mc=smoothstep(-aa,aa,c.r);m=mix(m,asf,mc);
    float bo=smoothstep(-.17-aa,-.17+aa,c.r)*(1.-smoothstep(-aa,aa,c.r))*(1.-smoothstep(-.1,.1,c.g));m=mix(m,vec3(.42,.41,.39)*(.9+.2*n2),bo);
    m*=1.-.4*smoothstep(-.05,.05,c.r)*(1.-smoothstep(.05,.32,c.r)); // sombra y suciedad junto al bordillo
    float dentro=smoothstep(-aa,aa,c.b);float vd=smoothstep(.0,.03,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));diffuseColor.rgb*=1.+cerca*gr*(.16*(n3-.5)+vd*(.9*(vn(p*vec2(55.,17.))-.5)+.7*(n4-.5)+.35*(n2-.5)));diffuseColor.rgb=mix(diffuseColor.rgb,m,dentro*cerca*.94);}}`);
}
export function marcasViales(M,altura){
  const n=M.length,p=new Float32Array(n*12),u=new Float32Array(n*8),ix=new Uint32Array(n*6);
  M.forEach(([x,y,l,w,a],k)=>{const c=Math.cos(a),s=Math.sin(a);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j],q)=>{const X=x+c*i*l/2-s*j*w/2,Y=y+s*i*l/2+c*j*w/2;p.set([X,altura(X,Y)+.035,-Y],k*12+q*3);u.set([X,Y],k*8+q*2)});ix.set([0,1,2,0,2,3].map(v=>v+k*4),k*6)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*12).map((_,i)=>i%3===1?1:0),3));g.setIndex(new T.BufferAttribute(ix,1));
  const m=new T.MeshLambertMaterial({color:0xe9e9e4,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,toneMapped:false});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace('#include <color_fragment>',`{${LEJOS}float r=fract(sin(dot(floor(vQ*9.),vec2(12.9,78.2)))*43758.5);float g=fract(sin(dot(floor(vQ*2.),vec2(39.3,11.1)))*43758.5);diffuseColor.a*=cerca*(.9-.28*r*g);}`)};
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.name='marcas';o.renderOrder=1;return o}

// ---------- fachadas verosímiles
// Estilo por año, altura y uso del Catastro: 0 tradicional, 1 de 1945 a 1979, 2 desde 1980, 3 oficinas y equipamientos.
export const estilo=e=>{if(e.fa)return(e[3]||1965)<1980?1:2;const a=e[3]||1965;return a<1945&&e[1]<11?0:'oespa'.includes(e[9])&&a>=1945&&e[1]>5.5?3:a<1980?1:2};
const PARED=[
  ['#f1eadb','#ece0c4','#e6c68e','#d6a878','#c48a72','#a96a58','#e3b9a0','#f4f1e9','#c7cfb6','#a9b7b9','#e8d3a4','#efe6d6'],
  ['#ece6da','#e2d6c0','#d9c7a8','#f0ede6','#cfc7b8','#dcb99a','#d3cdbf','#e9dcc3','#c5b9a5','#e6e2d8'],
  ['#f1eee7','#e8dfcd','#dcc09a','#d6a883','#e5e3dd','#cbb79c','#c98f6e','#d9d6cf','#efe3c9'],
  ['#e4e1da','#d2cec5','#c9c3b6','#ece9e2','#b9b4aa','#d8ccb8']];
let BLANCO=0;export const blancura=v=>{BLANCO=v}; // parte de fachadas encaladas: en Lanzarote predomina el blanco
const CAL=['#f4f1ea','#efece4','#f6f4ef','#e9e6de'];
// El color leído en la foto ya lleva su sombra: los oscuros se aclaran para no ensombrecerlos dos veces, y todos pierden algo de viveza
const deFoto=(h,min=.27,gris=.12,osc=.5)=>{const c=new T.Color(h),l=c.r*.3+c.g*.59+c.b*.11;c.lerp(new T.Color(l,l,l),l<min?osc:gris);return l<min?c.multiplyScalar(min/Math.max(l,.01)):c};
export const colorPared=(e,k)=>{if(e.fa&&e.fa.c)return deFoto(e.fa.c,e.fa.os?.2:.31,.2,.25);const P=az(k+9)<BLANCO?CAL:PARED[estilo(e)];return new T.Color(P[az(k+3)*P.length|0]).multiplyScalar(.9+.12*az(k))};
// Azoteas: los puntos medidos se llevan al nivel llano dominante más cercano, para que no salgan onduladas. Las cubiertas inclinadas antiguas se dejan como están.
// Azoteas planas a escalones: cada triángulo queda a un solo nivel y los saltos se cierran con paredes verticales, en vez de rampas.
// tapa=los edificios con tejado de teja o casa antigua, que conservan sus aguas. Devuelve la malla nueva y la altura de cada borde para los muros
export function escalones(ps,uv,id,ce,B,tapa){const P=[],U=[],C=[],I=[],bor=new Map(),n0=ce.length,K=1e7;let nn=n0;
  B.forEach((e,k)=>{if(tapa.has(k)||e[11]<6||estilo(e)===0||e[7]>=2500&&e[9]!=='v')return;const E=new Map(),N=new Map(),t0=e[12],m=e[13],A=new Map(),V=[],lar=(a,b)=>Math.hypot(ps[a*3]-ps[b*3],ps[a*3+2]-ps[b*3+2]);let H=[];
    for(let t=0;t<m;t++){const v=[0,1,2].map(c=>id[(t0+t)*3+c]),o=v.map(i=>ps[i*3+1]).sort((a,b)=>a-b);H.push(o[1]-o[0]<.06?o[0]:o[2]-o[1]<.06?o[2]:o[1]);V.push([]);
      for(let c=0;c<3;c++){const a=v[c],b=v[(c+1)%3],q=a<b?a*K+b:b*K+a,w=A.get(q);if(w==null)A.set(q,t);else{const l=lar(a,b);V[t].push([w,l]);V[w].push([t,l])}}}
    // cada triángulo toma el nivel que domina en su contorno: quita dientes de sierra y picos sueltos
    for(let r=0;r<6;r++){let n=0;H=H.map((h,t)=>{let tot=0;const W=[];for(const[u,l]of V[t]){tot+=l;const g=W.find(g=>Math.abs(g[0]-H[u])<.03);if(g)g[1]+=l;else W.push([H[u],l])}W.sort((a,b)=>b[1]-a[1]);if(W[0]&&Math.abs(W[0][0]-h)>.03&&W[0][1]>tot*.52&&(t+r)%2){n++;return W[0][0]}return h});if(!n&&r)break}
    for(let t=t0;t<t0+m;t++){const v=[id[t*3],id[t*3+1],id[t*3+2]],y=v.map(i=>ps[i*3+1]),L=H[t-t0];
      for(let c=0;c<3;c++){const a=v[c],b=v[(c+1)%3],q=a<b?a*K+b:b*K+a,w=E.get(q);if(w)w.push(L);else E.set(q,[L])}
      for(let c=0;c<3;c++)if(Math.abs(y[c]-L)>.03){const q=v[c]+'|'+L.toFixed(2);let j=N.get(q);if(j==null){j=nn++;N.set(q,j);P.push(ps[v[c]*3],L,ps[v[c]*3+2]);U.push(uv[v[c]*2],uv[v[c]*2+1]);C.push(k)}id[t*3+c]=j}}
    for(const[q,w]of E){if(w.length===1){bor.set(q,w[0]);continue}const d=w[1]-w[0];if(Math.abs(d)<.03)continue;const a=Math.floor(q/K),b=q%K,lo=Math.min(w[0],w[1]),hi=Math.max(w[0],w[1]);for(const[i,h]of[[a,lo],[b,lo],[b,hi],[a,hi]]){P.push(ps[i*3],h,ps[i*3+2]);U.push((uv[a*2]+uv[b*2])/2,(uv[a*2+1]+uv[b*2+1])/2);C.push(k)}I.push(nn,nn+1,nn+2,nn,nn+2,nn+3);nn+=4}});
  const j=(A,V,Q)=>{const r=new A(V.length+Q.length);r.set(V);r.set(Q,V.length);return r};
  return{ps:j(Float32Array,ps,P),uv:j(Float32Array,uv,U),id:j(Uint32Array,id,I),ce:j(Uint16Array,ce,C),alto:(a,b,s)=>{const h=bor.get(a<b?a*K+b:b*K+a);return h==null?s:h}}}
export function azoteas(ps,B){for(const e of B){const o=e[10],n=e[11];if(n<6)continue;
  // casa antigua: conserva sus aguas, pero sin puntos que en realidad son de la torre de al lado
  if(estilo(e)===0&&e[1]<9){const Y=Array.from({length:n},(_,i)=>ps[(o+i)*3+1]).sort((a,b)=>a-b),q=Y[n*.4|0],t=q+2.8;for(let i=o;i<o+n;i++)if(ps[i*3+1]>t)ps[i*3+1]=q+.6;continue}
  const h=new Map();for(let i=o;i<o+n;i++){const k=Math.round(ps[i*3+1]/.4);h.set(k,(h.get(k)||0)+1)}
  const N=[];for(const[k,c]of[...h].map(([k,c])=>[k,c+(h.get(k-1)||0)*.5+(h.get(k+1)||0)*.5]).sort((a,b)=>b[1]-a[1])){if(c<Math.max(3,n*.07))break;if(N.every(q=>Math.abs(q-k)>3))N.push(k);if(N.length>4)break}
  const M=N.map(k=>{let s=0,c=0;for(let i=o;i<o+n;i++){const y=ps[i*3+1];if(Math.abs(y-k*.4)<.45){s+=y;c++}}return c?s/c:k*.4});if(!M.length)continue;
  for(let i=o;i<o+n;i++){let b=M[0];for(const q of M)if(Math.abs(ps[i*3+1]-q)<Math.abs(ps[i*3+1]-b))b=q;if(e[7]<2500||e[9]==='v'||Math.abs(ps[i*3+1]-b)<1.7)ps[i*3+1]=b}}}
export function medidas(e,k){const s=estilo(e),H=Math.max(2.6,e[1]),fl=[3.9,2.95,2.95,3.5][s],gf=Math.min(H,[4.1,3.5,3.4,4][s]),p=(e.fa&&e.fa.v)||e.pl||0;let n=H-gf<1.7?1:1+Math.max(1,Math.round((H-gf)/fl));
  // manda el número de plantas del Catastro (o de la foto) si da una altura de planta posible
  if(p>1&&H/p>=2.45&&H/p<=4.7)n=p;else if(p===1&&H<=5.2)n=1;const g2=n===p&&p>1?Math.min(gf,H-(p-1)*2.5,H/p*1.18):gf;return{s,H,n,gf:n>1?g2:H,fh:n>1?(H-g2)/(n-1):fl,bw:[2.9,3.1,3.3,2.7][s]}}
// Agrupa los tramos de un anillo en fachadas rectas y reparte huecos enteros en cada una
export function tramos(P,bw){const n=P.length,L=[],A=[];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];L.push(Math.hypot(b[0]-a[0],b[1]-a[1]));A.push(Math.atan2(b[1]-a[1],b[0]-a[0]))}
  const gira=i=>{let d=A[i]-A[(i+n-1)%n];d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));return L[i]>.05&&d>.2};let i0=0;while(i0<n&&!gira(i0))i0++;i0%=n;
  const R=[];let r=null;for(let q=0;q<n;q++){const i=(i0+q)%n;if(!r||gira(i)){r={i:[],l:0};R.push(r)}r.i.push([i,r.l]);r.l+=L[i]}
  for(const r of R)r.n=r.l<1.5?0:Math.max(1,Math.round(r.l/bw));return R}
// Fachadas descritas hueco a hueco: cada fila de la textura es una fachada, 12 plantas por 12 huecos
let FI=[],fiT=null;export const vaciaFilas=()=>{FI=[];fiT=null};
export const fila=(h,m)=>{const c=h.join('/')+'|'+(m||'');let i=FI.indexOf(c);if(i<0){FI.push(c);i=FI.length-1}return i+1};
export function texFilas(){if(fiT)return fiT;const n=Math.max(1,FI.length),a=new Uint8Array(148*n*4);FI.forEach((k,i)=>{const[c,m]=k.split('|');if(m){const q=deFoto(m,.03,.1,.1);a.set([q.r,q.g,q.b].map(v=>Math.round(Math.sqrt(Math.min(1,v))*255)),(i*148+144)*4);a[(i*148+144)*4+3]=255}c.split('/').slice(0,12).forEach((f,p)=>[...f].slice(0,12).forEach((q,j)=>{a[(i*148+p*12+j)*4]=(1+'VPGBME.WALN'.indexOf(q))*20}))});fiT=new T.DataTexture(a,148,n);fiT.minFilter=fiT.magFilter=T.NearestFilter;fiT.needsUpdate=true;return fiT}
// Composición verosímil de una fachada a la calle desde 1945: columnas que se repiten en todas las plantas. No sale de fotos
export function composicion(e,k,md,t,co){if(e.fa||md.s<1||md.s>2||md.n<2||t.n<2||t.n>12||t.l<5)return null;const r=az(k+71),n=t.n,p=az(k+72),C=Array(n).fill('V');if(r<.3)return null;
  const an=t.l/n;if(r<.5){const d=p<.5?2:3,o=az(k+73)*d|0;for(let j=o;j<n;j+=d)C[j]=an>2.2?'N':'B'}
  else if(r<.65){for(let j=0;j<n;j++)C[j]=an>2.3?'L':'V';C[p<.5?0:n-1]='B'}
  else if(r<.78){C[p<.5?0:n-1]='W';if(n>3)C[n>>1]='B'}
  else if(r<.9){const a=n>3?1:0;for(let j=a;j<Math.max(a+1,n-a);j++)C[j]='B'}
  else{for(let j=0;j<n>>1;j++)C[j]=C[n-1-j]=j%2?'B':'V';if(n%2)C[n>>1]='.'}
  const po=az(k+74)*n|0,B=C.map((_,j)=>co?(j===po&&n>2?'P':'E'):j===po?'P':(e[3]||1965)>1968&&(j===(po+1)%n||j===(po+2)%n&&p<.4)?'G':'V').join(''),c=C.join(''),h=[B];for(let f=1;f<Math.min(12,md.n);f++)h.push(f===md.n-1&&az(k+75)<.3?c.replace(/[BN]/g,'V'):c);return h}
// Tejados a cuatro aguas con alero, del tamaño y la subida medidos: [edificio,x,y,largo,ancho,giro,alero,subida,color]
export function tejados(L,z0){const gr=new T.Group();gr.name='teja';if(!L.length)return gr;const P=[],N=[],C=[],U=[],K=[],vo=.4;
  for(const[k,x,y,la,an,g,al,su,co,leido]of L){const ve=leido>.1?leido:vo,a=la/2+ve,b=an/2+ve,c=Math.cos(g),s=Math.sin(g),r=Math.max(0,a-b),y0=al-z0-.05,p=(u,v,h)=>[x+c*u-s*v,y0+h,-(y+s*u+c*v)],q=new T.Color(co),m=(q.r+q.g+q.b)/3;if(leido)q.lerp(new T.Color(m,m,m),.2).multiplyScalar(1.15);else q.setRGB(m+(q.r-m)*1.3,m+(q.g-m)*1.15,m+(q.b-m)*1.2).multiplyScalar(.86);
    const V=[p(-a,-b,0),p(a,-b,0),p(a,b,0),p(-a,b,0),p(-r,0,su),p(r,0,su)],pone=(I,uv)=>{const[A,B,D]=I.map(i=>new T.Vector3(...V[i])),n=B.clone().sub(A).cross(D.clone().sub(A)).normalize();if(n.y<0){I=[I[0],I[2],I[1]];uv=[uv[0],uv[2],uv[1]];n.negate()}I.forEach((i,j)=>{P.push(...V[i]);N.push(n.x,n.y,n.z);C.push(q.r,q.g,q.b);U.push(...uv[j]);K.push(k)})},h=Math.hypot(b,su);
    pone([0,1,5],[[-a,0],[a,0],[r,h]]);pone([0,5,4],[[-a,0],[r,h],[-r,h]]);pone([2,3,4],[[a,0],[-a,0],[-r,h]]);pone([2,4,5],[[a,0],[-r,h],[r,h]]);pone([1,2,5],[[-b,0],[b,0],[0,h]]);pone([3,0,4],[[-b,0],[b,0],[0,h]]);if(leido){const o=V.length;V.push(p(-a,-b,-.2),p(a,-b,-.2),p(a,b,-.2),p(-a,b,-.2));for(let i=0;i<4;i++){const j=(i+1)%4,L=(i%2?b:a)*2;pone([i,j,o+j],[[0,.1],[L,.1],[L,.3]]);pone([i,o+j,o+i],[[0,.1],[L,.3],[0,.3]])}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.userData.k=K;
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vT;float ht(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}').replace('#include <color_fragment>',`#include <color_fragment>
   {float w=max(fwidth(vT.x),.0005),an=clamp(1.2-w*9.,0.,1.);float c=abs(fract(vT.x/.24)-.5)*2.;vec2 i=vec2(floor(vT.x/.24),floor(vT.y/.38));float j=fract(vT.y/.38);
    diffuseColor.rgb*=mix(1.,(.62+.5*c)*(.86+.28*ht(i))*(1.-.25*smoothstep(.86,1.,j)),an);diffuseColor.rgb*=.9+.2*ht(floor(vT*.7));}`)};
  const o=new T.Mesh(G,m);o.castShadow=o.receiveShadow=true;gr.add(o);return gr}
export const MURO_V=['attribute vec4 muro,hueco,casa;varying vec4 vM,vB,vC;varying vec3 vNw;','vM=muro;vB=hueco;vC=casa;vNw=normal;'];
export const MURO_F=[`uniform sampler2D filas;varying vec4 vM,vB,vC;varying vec3 vNw;
  float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
  float caja(vec2 p,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return q.x*q.y;}
  float barra(float x,float m,float w){return 1.-smoothstep(m-w,m+w,abs(x));}`,
`diffuseColor.rgb=vColor.rgb;
  {float st=floor(vC.x+.5),sem=floor(vC.y*251.+.5)/251.,gf=vC.z,fh=vC.w,y=vM.y,bw=vB.z,cc=floor(vB.w+.5),idf=floor(cc/16.),calle=mod(cc,2.),n=vB.y,bal=mod(floor(cc/2.),4.),com0=step(7.5,mod(cc,16.));vec2 w=vec2(max(fwidth(vM.x),.0005),max(fwidth(y),.0005))*.6;
   float an=clamp(1.-w.x*1.3,0.,1.);float baja=step(y,gf),k=baja>.5?0.:1.+floor((y-gf)/fh),yl=baja>.5?y:mod(y-gf,fh),fhh=baja>.5?gf:fh;
   float bi=floor(vB.x),x=(fract(vB.x)-.5)*bw,r1=h2(vec2(bi+sem*91.,k+3.)),r2=h2(vec2(bi+sem*37.,17.)),r3=h2(vec2(sem*53.,k*0.+5.)),r4=h2(vec2(sem*71.,9.));
   vec3 pared=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.68);
   // enfoscado, chorreones y humedad junto al suelo
   pared*=.95+.08*vn(vM.xy*vec2(1.3,.5)+sem*40.)+.05*vn(vM.xy*7.)*an;pared*=1.-.1*smoothstep(.5,.9,vn(vec2(vM.x*2.7+sem*9.,y*.18)))*smoothstep(0.,2.,vM.w-y);
   vec3 mad=r4<.4?vec3(.03,.07,.042):r4<.75?vec3(.16,.075,.035):r4<.9?vec3(.15,.035,.028):vec3(.62,.6,.55);
   vec3 piedra=vec3(.27,.235,.21);vec3 alu=r4<.55?vec3(.55,.55,.53):r4<.8?vec3(.12,.1,.09):vec3(.24,.15,.09);
   vec2 a,b;float marco=.05,rec=0.,puerta=0.,local=0.,cuatro=0.,ano=0.;
   float hayl=calle*baja*step(st,2.5);
   if(st<.5){ // tradicional
     float hw=min(.56,bw*.3);a=vec2(-hw,baja>.5?.85:.55);b=vec2(hw,min(baja>.5?2.85:2.75,fhh-.55));marco=.07;rec=.2;
     float pu=step(abs(bi-floor(n*r3)),.1)*hayl;if(pu>.5){a=vec2(-.72,0.);b=vec2(.72,min(3.05,fhh-.4));puerta=1.;}
   }else if(st<2.5){
     float hw=st<1.5?.72+.25*step(.6,r3):.8;a=vec2(-hw,1.);b=vec2(hw,min(2.2,fhh-.35));
     if(baja<.5&&mod(floor(bal/(1.+mod(bi,2.))),2.)>.5)a.y=.06;
     if(hayl>.5){float com=max(com0,step(.92,h2(vec2(sem*83.,2.))));
       if(com>.5){local=1.;a=vec2(-bw*.5+.22,.35);b=vec2(bw*.5-.22,2.55);if(mod(bi,3.)<.5&&n>1.5)a.y=.05;}
       else if(r2<.3){puerta=2.;a=vec2(-min(1.35,bw*.42),0.);b=vec2(-a.x,2.4);}
       else if(r2<.55){puerta=1.;a=vec2(-.5,0.);b=vec2(.5,2.25);}}
   }else{a=vec2(-bw*.5+.12,.95);b=vec2(bw*.5-.12,min(2.55,fhh-.4));marco=.045;if(hayl>.5||baja*calle>.5){a.y=.12;b.y=min(3.1,fhh-.4);}}
   // hueco anotado: 1 ventana, 2 puerta, 3 garaje, 4 y 5 balcón, 6 escaparate, 7 pared
   if(idf>.5){float q=floor(texelFetch(filas,ivec2(int(min(k,11.))*12+int(min(bi,11.)),int(idf)-1),0).r*12.75+.5);vec4 cm=texelFetch(filas,ivec2(144,int(idf)-1),0);if(cm.a>.5){ano=1.;alu=cm.rgb*cm.rgb;mad=alu;}puerta=0.;local=0.;float hw=min(.85,bw*.36);a=vec2(-hw,1.);b=vec2(hw,min(2.2,fhh-.35));
     if(q>10.5){a=vec2(-bw*.5+.2,0.);b=vec2(bw*.5-.2,min(2.45,fhh-.3));puerta=4.;}else if(q>9.5){a=vec2(-min(1.6,bw*.44),.85);b=vec2(-a.x,min(2.3,fhh-.3));cuatro=1.;}else if(q>8.5){a=vec2(-bw*.5+.16,0.);b=vec2(bw*.5-.16,min(2.5,fhh-.3));puerta=3.;}else if(q>7.5){a=vec2(-bw*.5+.02,.85);b=vec2(bw*.5-.02,min(2.45,fhh-.3));}else if(q<.5||q>6.5)b.y=a.y-2.;else if(q>5.5){local=1.;a=vec2(-bw*.5+.22,.35);b=vec2(bw*.5-.22,min(2.55,fhh-.3));}else if(q>3.5)a.y=.06;else if(q>2.5){puerta=2.;a=vec2(-min(1.35,bw*.44),0.);b=vec2(-a.x,min(2.4,fhh-.3));}else if(q>1.5){puerta=1.;a=vec2(-.5,0.);b=vec2(.5,min(2.25,fhh-.3));}}
   float libre=step(vM.z+.4*step(.1,vM.z),y-yl+a.y+.001)*step(y-yl+b.y,vM.w-.18)*step(.5,n)*step(a.y+.5,b.y);
   vec2 p=vec2(x,yl);
   // zócalo, recercados, cornisa y cantos de forjado
   float zo=(1.-smoothstep(.75-w.y,.75+w.y,y))*calle;pared=mix(pared,st<.5?piedra*(.85+.3*vn(vM.xy*5.)):pared*.72,zo*(st<.5?.9:st<1.5?.8:.55));
   if(st<.5){pared=mix(pared,mix(pared*.8,piedra*1.25,step(.45,r3)),caja(p,a-vec2(rec,puerta>.5?0.:.12),b+vec2(rec,rec),w)*libre);
     float co=smoothstep(vM.w-.34,vM.w-.32,y);pared=mix(pared,mix(pared*.7,vec3(.3,.13,.08),step(.5,r3)),co*.85);}
   else{float fo=(1.-smoothstep(.13,.13+w.y*2.,yl))*(1.-baja);pared*=1.+(st<1.5?.1:-.09)*fo;pared*=1.-.22*smoothstep(vM.w-.2,vM.w-.18,y);pared*=mix(1.,1.-.22*barra(x-bw*.5,.02,w.x)*step(2.5,st),an);}
   float hu=caja(p,a,b,w)*libre;
   if(hu>0.){
     // cristal: refleja más cielo cuanto más de lado se mira
     vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(abs(dot(vd,normalize(vNormal))),0.,1.),3.);
     vec3 cie=mix(vec3(.36,.42,.48),vec3(.17,.22,.29),clamp((yl-a.y)/(b.y-a.y),0.,1.));
     vec3 dentro=vec3(.028,.032,.038)*(1.+2.2*r1);float cor=step(.55,r1)*step(abs(x),(b.x)*(1.))*step(.35+.3*r2,abs(x)/b.x);dentro=mix(dentro,vec3(.42,.39,.34),cor*.7*step(local,.5));
     vec3 v=mix(dentro,cie,.2+.65*fr);
     vec3 col=st<.5?mad:alu;float cx=barra(x,.028,w.x);
     if(st<.5){ // guillotina de cuarterones
       float vx=abs(fract((x-a.x)/.27)-.5)*.27,vy=abs(fract((yl-a.y)/.36)-.5)*.36;float bar=max(smoothstep(.115-w.x,.118+w.x,vx),smoothstep(.16-w.y,.163+w.y,vy));v=mix(v,col*1.25,mix(.18,bar,an));
       float cie2=step(.72,r1);if(cie2>.5)v=mix(col,col*.6,an*max(cx,smoothstep(.012,.0,abs(fract(yl/.55)-.5)*.55)));
     }else if(puerta<.5&&local<.5&&st<2.5){v=mix(v,col,max(cx,cuatro*barra(abs(x)-b.x*.5,.028,w.x))*an);float pe=b.y-(b.y-a.y)*(r1<.35?.0:r1<.7?.35:.8);float per=smoothstep(pe-w.y,pe+w.y,yl);vec3 pc=mix(vec3(.6,.58,.53),alu*1.15,ano)*(1.-.22*an*step(.5,fract(yl/.07)));v=mix(v,pc,per*step(.35,r1)*(1.-cuatro));
       if(a.y<.5){float re=step(yl,1.02);v=mix(v,vec3(.05),re*an*.85*max(barra(fract(x/.12)*.12-.06,.012,w.x),barra(yl-.98,.03,w.y)));}
     }else if(local>.5){vec3 lz=mix(vec3(.5,.42,.3),vec3(.3,.34,.36),r1);v=mix(v,lz*.55,.3*(1.-fr));v=mix(v,col*.5,max(cx,barra(yl-2.05,.035,w.y))*an);
     }else if(st>2.5){v=mix(v,col*.7,max(barra(fract((x-a.x)/1.2)*1.2-.6,.03,w.x),barra(yl-(a.y+.5),.025,w.y))*an);}
     if(puerta>3.5){v=vec3(.1,.093,.085)*(.6+.35*yl);v=mix(v,vec3(.03,.035,.042),caja(p,vec2(-b.x*.75,0.),vec2(b.x*.1,2.1),w));v=mix(v,alu,step(yl,1.02)*max(barra(fract(x/.11)*.11-.055,.013,w.x),barra(yl-.98,.035,w.y)));}else if(puerta>2.5)v=vec3(.05,.047,.043)*(.7+.8*yl);else if(puerta>1.5)v=vec3(.46,.45,.42)*(.6+.5*r2)*(1.-.3*an*step(.82,fract(yl/.16)));
     else if(puerta>.5){v=st<.5?mad:mix(vec3(.13,.07,.04),alu*.5,step(.5,r1));vec2 q=vec2(abs(abs(x)-b.x*.5)-b.x*.33,abs(fract(yl/.8)-.5)*.8-.29);v*=1.-.35*an*smoothstep(.03,.0,abs(max(q.x,q.y)));v*=1.-.6*cx*an;}
     float ma=1.-caja(p,a+marco,b-marco,w);if(puerta<1.5)v=mix(v,col,ma*an);
     // sombra del hueco, que está metido en el muro
     v*=1.-.5*(smoothstep(b.y-.2,b.y-.02,yl)+.7*(1.-smoothstep(a.x+.0,a.x+.13,x)))*an;
     pared=mix(pared,v,hu);}
   if(local>.5&&st<2.5){float ro=caja(vec2(x,yl),vec2(-bw,2.68),vec2(bw,3.12),w);vec3 rc=.5+.5*cos(6.28*(sem*3.7+vec3(.0,.33,.6)));rc=mix(vec3(dot(rc,vec3(.33))),rc,.55)*.42+.05;pared=mix(pared,rc,ro);}
   diffuseColor.rgb=pared*mix(1.,.84,smoothstep(.6,.0,y));}`];
// Balcones: losa y antepecho en relieve en las fachadas a la calle
// Balcón de madera descrito fachada a fachada: abierto, con el ancho real, peto de obra o de madera y vuelta a la esquina si la tiene
function balconMadera(b){const G=[],S=1.05,ma=b.cb?deFoto(b.cb,.05,.15,.15):new T.Color('#3a2416'),pe=b.bp?deFoto(b.bp,.2,0,.1):null,h=b.w/2;
  const caja=(x0,x1,y0,y1,z0,z1,c)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));G.push(g)},cl=ma.clone().multiplyScalar(1.25);
  // tramo de antepecho: a lo largo de x (eje 0) o de z (eje 1)
  const peto=(u0,u1,v,eje)=>{const q=(a0,a1,y0,y1,g,c)=>eje?caja(v-g,v+g,y0,y1,a0,a1,c):caja(a0,a1,y0,y1,v-g,v+g,c);let y=.08;if(pe){q(u0,u1,0,.56,.06,pe);q(u0,u1,.56,.64,.085,pe.clone().multiplyScalar(.72));q(u0,u1,-.16,0,.075,ma);y=.62}else{q(u0,u1,.02,.1,.04,ma);q(u0,u1,.1,.4,.018,ma);q(u0,u1,.4,.46,.035,cl);y=.46}
    q(u0,u1,.98,1.05,.045,cl);const n=Math.max(2,Math.round((u1-u0)/.13));for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;q(Math.max(u0,u-.018),Math.min(u1,u+.018),y,.98,.018,ma)}const k=Math.max(1,Math.round((u1-u0)/1.6));for(let i=0;i<=k;i++){const u=u0+(u1-u0)*i/k;q(Math.max(u0,u-.05),Math.min(u1,u+.05),pe?.62:-.02,1.1,.055,ma)}};
  const x0=b.esq<0?-h-S:-h,x1=b.esq>0?h+S:h;caja(x0,x1,-.14,0,.0,S,ma);peto(x0,x1,S-.05,0);
  for(let x=x0+.15;x<x1;x+=.55)caja(x-.05,x+.05,-.3,-.14,0,S-.08,ma);
  if(b.esq){const e=b.esq,a=e*h,c=e*(h+S);caja(Math.min(a,c),Math.max(a,c),-.14,0,-2.4,0,ma);peto(-2.4,S,c-e*.05,1);caja(Math.min(a,c),Math.max(a,c),0,1.03,-2.42,-2.36,pe||ma)}
  for(const[s,x]of[[-1,-h],[1,h]])if(b.esq!==s)peto(0,S,x-s*.05,1);
  const g=mergeGeometries(G);g.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(b.nx,b.nz)).setPosition(b.x,b.y,b.z));return g}
export function balcones(L){const AN=L.filter(b=>b.an);L=L.filter(b=>!b.an);
  const caja=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g},gr=new T.Group();
  const obra=mergeGeometries([caja(1,.14,.95,0,-.07,.475),caja(1,.95,.09,0,.475,.905),caja(.04,.95,.86,-.48,.475,.45),caja(.04,.95,.86,.48,.475,.45)]);
  const reja=mergeGeometries([caja(1,.05,.05,0,1,.87),caja(1,.03,.03,0,.12,.87),...Array.from({length:19},(_,i)=>caja(.009,.9,.02,-.49+i*.0544,.55,.87)),...[-.49,.49].flatMap(x=>[caja(.012,.05,.87,x,1,.45),caja(.012,.03,.87,x,.12,.45),...Array.from({length:7},(_,i)=>caja(.007,.9,.016,x,.55,.1+i*.128))])]),losa=caja(1,.12,.92,0,-.06,.46);
  const mad=mergeGeometries([caja(1,.16,1,0,-.08,.5),caja(1,.08,.08,0,1,.95),caja(1,.42,.05,0,.24,.95),caja(.02,.9,.95,-.49,.5,.48),caja(.02,.9,.95,.49,.5,.48),...Array.from({length:15},(_,i)=>caja(.018,.6,.04,-.47+i*.067,.72,.95)),...[-.485,-.16,.16,.485].map(x=>caja(.035,2.5,.1,x,1.25,.93)),caja(1.06,.1,1.2,0,2.55,.55)]);
  const tipos=[[obra,1],[reja,2],[losa,2],[mad,3]],m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);
  for(const[g,t]of tipos){const B=L.filter(b=>b.t===t);if(!B.length)continue;const o=new T.InstancedMesh(g,new T.MeshLambertMaterial({toneMapped:false,color:g===reja?0x2b2d2e:0xffffff}),B.length);
    B.forEach((b,i)=>{q.setFromAxisAngle(Y,Math.atan2(b.nx,b.nz));m.compose(new T.Vector3(b.x,b.y,b.z),q,new T.Vector3(b.w,1,1));o.setMatrixAt(i,m);if(g!==reja)o.setColorAt(i,g===mad?(b.cb?deFoto(b.cb,.075,.55):new T.Color(['#3a2416','#24402c','#4a2f1c'][az(b.k+4)*3|0])):b.c)});
    o.castShadow=o.receiveShadow=true;o.frustumCulled=false;gr.add(o)}
  if(AN.length){const o=new T.Mesh(mergeGeometries(AN.map(balconMadera)),new T.MeshLambertMaterial({toneMapped:false,vertexColors:true}));o.castShadow=o.receiveShadow=true;gr.add(o)}
  gr.name='balcones';return gr}

// ---------- muros y setos de jardín, medidos en la superficie LiDAR de 0,5 m: [x1,y1,x2,y2,alto,verde,edificio]
export function muros(L,altura,B){
  const gr=new T.Group(),n=L.length,m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);if(!n)return gr;
  const mu=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.MeshLambertMaterial({toneMapped:false,color:0xffffff}),n),al=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.MeshLambertMaterial({toneMapped:false,color:0xffffff}),n),S=[],V=[];
  L.forEach((w,i)=>{let[x0,y0,x1,y1,h,g,e]=w;const l=Math.hypot(x1-x0,y1-y0)+.12,a=Math.atan2(y1-y0,x1-x0),x=(x0+x1)/2,y=(y0+y1)/2,z=Math.min(altura(x0,y0),altura(x1,y1),altura(x,y)),z1=Math.max(altura(x0,y0),altura(x1,y1),altura(x,y)),r=az(e+5);
    // muro de obra hasta 1,1 m y, encima, seto si la foto es verde o verja si no
    const fa=e>=0&&B[e].fa||{};if(fa.re)g=fa.re==='seto'?1:0;const bl=fa.re==='balaustrada';const mh=(fa.hm!=null&&fa.re?Math.max(.12,fa.re==='nada'?h:fa.hm):g?Math.min(h*.55,.9):h<1.35?h:r<.45?h:1.05)+(z1-z);q.setFromAxisAngle(Y,a);m.compose(new T.Vector3(x,z-.3,-y),q,new T.Vector3(l,mh+.3,.2));mu.setMatrixAt(i,m);
    const c=fa.cm?deFoto(fa.cm,.32,.1,.35):e>=0?colorPared(B[e],e).lerp(new T.Color(r<.3?'#8d8375':'#e9e5dc'),r<.3?.8:.45):new T.Color('#cfc9bd');mu.setColorAt(i,c);m.compose(new T.Vector3(x,z+mh,-y),q,new T.Vector3(l,.07,.28));al.setMatrixAt(i,m);al.setColorAt(i,c.clone().multiplyScalar(.82));
    if(g)S.push([x,y,z+mh-.15,l,Math.max(.6,h+z1-z-mh+.25),a,i]);else if(bl)V.push([x,y,z+mh,l,.55,a,1]);else if(mh<h+(z1-z)-.3)V.push([x,y,z+mh,l,h+z1-z-mh,a])});
  if(S.length){const o=new T.InstancedMesh(copaHojas(),abre(hojaTex()),S.length*2),nu=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.MeshLambertMaterial({toneMapped:false,color:'#2f3f22'}),S.length),k=new T.Color();
    S.forEach(([x,y,z,l,h,a,i],j)=>{q.setFromAxisAngle(Y,a);m.compose(new T.Vector3(x,z,-y),q,new T.Vector3(l,h*.86,.5));nu.setMatrixAt(j,m);for(const s of[0,1]){const u=(s-.5)*l*.5;m.compose(new T.Vector3(x+Math.cos(a)*u,z+h*.48,-y-Math.sin(a)*u),q,new T.Vector3(l*.36,h*.62,.62));o.setMatrixAt(j*2+s,m);o.setColorAt(j*2+s,k.set('#5d7a3c').multiplyScalar(.9+.5*az(i+s)))}});o.castShadow=o.receiveShadow=true;o.frustumCulled=nu.frustumCulled=false;gr.add(o,nu)}
  if(V.length){const b=[];for(let i=0;i<24;i++){const g=new T.BoxGeometry(.006,1,.02);g.translate(-.49+i*.98/23,.5,0);b.push(g)}for(const y of[.06,.95]){const g=new T.BoxGeometry(1,.035,.035);g.translate(0,y,0);b.push(g)}
    const o=new T.InstancedMesh(mergeGeometries(b),new T.MeshLambertMaterial({toneMapped:false,color:0xffffff}),V.length);V.forEach(([x,y,z,l,h,a,bl],j)=>{o.setColorAt(j,new T.Color(bl?'#efece4':'#33373a'));q.setFromAxisAngle(Y,a);m.compose(new T.Vector3(x,z,-y),q,new T.Vector3(l,h,1));o.setMatrixAt(j,m)});o.castShadow=true;o.frustumCulled=false;gr.add(o)}
  for(const o of[mu,al]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;gr.add(o)}gr.name='muros';return gr}

// ---------- árboles
function lienzo(n,f){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const hojaTex=()=>lienzo(256,(g,n)=>{for(let i=0;i<330;i++){const a=az(i)*6.28,r=Math.sqrt(az(i+400))*n*.44,x=n/2+Math.cos(a)*r,y=n/2+Math.sin(a)*r,l=n*(.026+.026*az(i+900)),b=az(i+77)*6.28,v=150+105*az(i+55)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.ellipse(x,y,l,l*.42,b,0,7);g.fill()}});
const palmaTex=()=>lienzo(256,(g,n)=>{g.fillStyle='#b9b08a';g.fillRect(0,n*.485,n,n*.03);for(let i=0;i<34;i++){const x=n*(.03+.94*i/34),l=n*.47*Math.sin(Math.min(1,(1-i/34)*1.5+.12)*1.57)*(i<4?.3+.17*i:1);for(const s of[-1,1]){const v=175+80*az(i*2+s)|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=n*.0135;g.beginPath();g.moveTo(x,n/2);g.lineTo(x+l*.36,n/2+s*l);g.stroke()}}});
function abre(tex,color=0xffffff){return new T.MeshLambertMaterial({map:tex,color,alphaTest:.42,side:T.DoubleSide,toneMapped:false})}
function copaHojas(n=64){const P=[],N=[],U=[],I=[],v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y),k=.62+.3*az(i+31),b=.88+.12*az(i+7);const c=new T.Vector3(Math.cos(a)*r*k*b,y*k*.95,Math.sin(a)*r*k*b),nn=c.clone().normalize().add(new T.Vector3(0,.25,0)).normalize();e.set(az(i)*6.3,az(i+50)*6.3,az(i+90)*6.3);q.setFromEuler(e);const s=.4+.16*az(i+13);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,z])=>{v.set(x*s,z*s,0).applyQuaternion(q).add(c);P.push(v.x,v.y,v.z);N.push(nn.x,nn.y,nn.z);U.push((x+1)/2,(z+1)/2)});const o=i*4;I.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function copaPalma(nf=52){const P=[],N=[],U=[],I=[];for(let f=0;f<nf;f++){const a=f*2.39996,t=f/nf,el=1.35-1.7*Math.pow(t,.85),L=.86+.2*az(f),m=6;let x=0,y=0,ang=el;const base=P.length/3,ca=Math.cos(a),sa=Math.sin(a);
    for(let i=0;i<=m;i++){const w=.15*Math.min(1,.45+i*.3)*(i===m?.5:1);for(const s of[-1,0,1]){const lat=s*w,ba=Math.abs(s)*w*.35;const X=x+ba*Math.sin(ang)*0,Yy=y-ba*.55;P.push(ca*X-sa*lat,Yy,sa*X+ca*lat);const nx=-Math.sin(ang)*.6,ny=Math.cos(ang)*.8+.35;N.push(ca*nx-sa*s*.3,ny,sa*nx+ca*s*.3);U.push(i/m,.5+s*.5)}x+=Math.cos(ang)*L/m;y+=Math.sin(ang)*L/m;ang-=.2+.05*i}
    for(let i=0;i<m;i++)for(let s=0;s<2;s++){const o=base+i*3+s;I.push(o,o+3,o+1,o+1,o+3,o+4)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function drago(){const ma=[],ho=[];const tubo=(a,b,r0,r1)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,d.length(),7);g.translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);ma.push(g)};
  const ram=(p,d,l,r,n)=>{const q=p.clone().addScaledVector(d,l);tubo(p,q,r,r*.8);if(!n){for(let i=0;i<44;i++){const a=i*2.4,e=1.35-1.5*i/44,v=new T.Vector3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),g=new T.PlaneGeometry(.017,.22);g.translate(0,.12,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v));g.translate(q.x,q.y,q.z);const N=g.attributes.normal;for(let k=0;k<4;k++)N.setXYZ(k,v.x*.5,.8,v.z*.5);ho.push(g)}return}
    for(let i=0;i<3;i++){const a=i*2.09+n*1.1+az(n*7+i)*.8,v=d.clone().multiplyScalar(.75).add(new T.Vector3(Math.cos(a)*.62,.22,Math.sin(a)*.62)).normalize();ram(q,v,l*.72,r*.68,n-1)}};
  ram(new T.Vector3(0,-.05,0),new T.Vector3(0,1,0),.36,.075,3);return[mergeGeometries(ma),mergeGeometries(ho)]}
export function arbolesFinos(A,altura){
  const gr=new T.Group(),ht=hojaTex(),pt=palmaTex(),m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),k=new T.Color(),V=(x,y,z)=>new T.Vector3(x,y,z);
  const inst=(g,mat,L,f)=>{if(!L.length)return;const o=new T.InstancedMesh(g,mat,L.length);L.forEach((a,i)=>{const[p,s,c]=f(a,i);q.setFromAxisAngle(Y,az(i+a[0])*6.28);m.compose(p,q,s);o.setMatrixAt(i,m);if(c)o.setColorAt(i,c)});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;gr.add(o);return o};
  // color de la copa en la foto; en las que no se lee, un verde medio
  const tono=(a,i,g)=>{const c=a[5]||[76,87,70];k.setRGB(Math.min(150,c[0]*.98)/255,Math.min(155,c[1]*1.08)/255,Math.min(125,c[2]*.82)/255,T.SRGBColorSpace);return k.clone().multiplyScalar(g*(.9+.25*az(i)))};
  const F=A.filter(a=>!a[4]),O=A.filter(a=>a[4]===3),P=A.filter(a=>a[4]===1),R=A.filter(a=>a[4]===2),tr=new T.CylinderGeometry(.55,1,1,7);tr.translate(0,.5,0);
  const cr=a=>{const c=Math.min(a[2]*.45,Math.max(a[3]*.78,a[2]*.3));return a[2]>4?Math.min(c,(a[2]-Math.min(2.3,a[2]*.42))/2):c},nu=new T.IcosahedronGeometry(.5,1);
  inst(copaHojas(),abre(ht),F,(a,i)=>{const c=cr(a),z=altura(a[0],a[1]);return[V(a[0],z+a[2]-c,-a[1]),V(a[3]*1.04,c*1.05,a[3]*1.04),tono(a,i,1.9)]});
  inst(nu,new T.MeshLambertMaterial({toneMapped:false}),F,(a,i)=>{const c=cr(a),z=altura(a[0],a[1]);return[V(a[0],z+a[2]-c,-a[1]),V(a[3],c,a[3]),tono(a,i,.62)]});
  // copa abierta: deja ver la fachada de detrás
  inst(copaHojas(24),abre(ht),O,(a,i)=>{const c=cr(a),z=altura(a[0],a[1]);return[V(a[0],z+a[2]-c,-a[1]),V(a[3]*.95,c,a[3]*.95),tono(a,i,1.9)]});
  inst(tr,new T.MeshLambertMaterial({color:'#5f5142'}),F.concat(O),a=>{const w=.07+.018*a[2];return[V(a[0],altura(a[0],a[1])-.2,-a[1]),V(w,Math.max(.4,a[2]-cr(a)*1.3+.2),w)]});
  const pal=copaPalma(),hp=a=>Math.max(1.2,a[2]-a[3]*.42);
  inst(pal,abre(pt),P,(a,i)=>[V(a[0],altura(a[0],a[1])+hp(a),-a[1]),V(a[3]*1.12,a[3]*1.05,a[3]*1.12),tono(a,i,1.7)]);
  const es=new T.CylinderGeometry(1.35,.95,1,10);es.translate(0,-.35,0);
  inst(es,new T.MeshLambertMaterial({color:'#5b4a33'}),P,a=>[V(a[0],altura(a[0],a[1])+hp(a),-a[1]),V(.38,.9,.38)]);
  const tp=new T.CylinderGeometry(.85,1,1,10,8);tp.translate(0,.5,0);const mt=new T.MeshLambertMaterial({color:'#7a6a55'});mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=vec2(atan(position.z,position.x)*2.6,position.y*length(instanceMatrix[1].xyz)*5.);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vT;').replace('#include <color_fragment>','{vec2 f=abs(fract(vT+vec2(.5*floor(mod(vT.y,2.)),0.))-.5);float a=clamp(1.-fwidth(vT.y)*1.2,0.,1.);diffuseColor.rgb*=1.-.45*a*smoothstep(.3,.5,max(f.x,f.y));}')};
  inst(tp,mt,P,a=>[V(a[0],altura(a[0],a[1])-.2,-a[1]),V(.36,hp(a)+.2,.36)]);
  if(R.length){const[a1,a2]=drago(),f=a=>[V(a[0],altura(a[0],a[1]),-a[1]),V(a[3]*1.5,a[2]*.95,a[3]*1.5)];inst(a1,new T.MeshLambertMaterial({color:'#9a8f7d'}),R,f);inst(a2,new T.MeshLambertMaterial({color:'#5c7455',side:T.DoubleSide}),R,f)}
  gr.name='arboles';return gr}

// ---------- nombres de calle pintados en el suelo: siguen el eje de la vía y se dan la vuelta para leerse desde donde se mira
export function nombres(V,altura){const gr=new T.Group();gr.name='nombres';if(!V||!V.length)return gr;
  const N=[...new Set(V.map(v=>v[0]))],W=2048,F=30,A=40,c=document.createElement('canvas'),g=c.getContext('2d'),tipo=`600 ${F}px "Trebuchet MS","Segoe UI",Arial,sans-serif`,M=new Map();g.font=tipo;let x=0,y=0;
  for(const n of N){const w=Math.min(W,Math.ceil(g.measureText(n).width)+16);if(x+w>W){x=0;y+=A}M.set(n,[x,y,w]);x+=w}c.width=W;c.height=y+A;const H=c.height;g.font=tipo;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='rgba(18,26,48,.8)';g.fillStyle='#fff';for(const[n,[x,y,w]]of M){g.strokeText(n,x+8,y+A/2,w-16);g.fillText(n,x+8,y+A/2,w-16)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const capa=(alto,cada,sube)=>{const P=[],U=[],I=[],E=[],yo=[];
    for(const[n,q]of V){const S=[0];for(let i=2;i<q.length;i+=2)S.push(S[S.length-1]+Math.hypot(q[i]-q[i-2],q[i+1]-q[i-1]));const L=S[S.length-1],[tx,ty,tw]=M.get(n);let al=alto,la=tw/A*al;if(la>L*.92){al*=L*.92/la;la=L*.92;if(al<alto*.55)continue}
      const en=s=>{let i=1;while(i<S.length-1&&S[i]<s)i++;const f=(s-S[i-1])/(S[i]-S[i-1]||1),a=i*2-2;return[q[a]+(q[a+2]-q[a])*f,q[a+1]+(q[a+3]-q[a+1])*f]},nu=Math.max(1,Math.round(L/cada));
      for(let j=0;j<nu;j++){const s0=(j+.5)*L/nu-la/2,m=en(s0+la/2),a=en(s0),b=en(s0+la),cu=Math.hypot(b[0]-a[0],b[1]-a[1]);if(cu<la*.9||E.some(e=>Math.hypot(e.x-m[0],e.y-m[1])<(e.n===n?cada*.6:(e.la+la)*.42)))continue;
        const k=Math.max(2,Math.min(14,Math.ceil(la/2.5))),i0=P.length/3;for(let i=0;i<=k;i++){const s=s0+la*i/k,p=en(s),r=en(Math.min(L,s+1)),z=en(Math.max(0,s-1)),dx=r[0]-z[0],dy=r[1]-z[1],l=Math.hypot(dx,dy)||1;for(const v of[.5,-.5]){const X=p[0]-dy/l*al*v,Y=p[1]+dx/l*al*v;P.push(X,altura(X,Y)+sube,-Y);U.push(tx+tw*i/k,ty+(v>0?0:A))}if(i<k){const o=i0+i*2;I.push(o,o+1,o+2,o+2,o+1,o+3)}}
        E.push({x:m[0],y:m[1],la,n,i0,k,dx:(b[0]-a[0])/cu,dy:(b[1]-a[1])/cu,caja:[tx,ty,tw],f:false})}}
    for(let i=0;i<U.length;i+=2){U[i]/=W;U[i+1]=1-U[i+1]/H}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));const uv=new T.Float32BufferAttribute(U,2);G.setAttribute('uv',uv);G.setIndex(I);
    const o=new T.Mesh(G,new T.MeshBasicMaterial({map:t,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));o.renderOrder=5;o.frustumCulled=false;o.userData.E=E;
    // hx, hy: hacia dónde mira la cámara. Se lee bien si el texto va de izquierda a derecha
    o.userData.gira=(hx,hy)=>{let ca=false;for(const e of E){const f=e.dx*hy-e.dy*hx<0;if(f===e.f)continue;e.f=f;ca=true;const[a,b,w]=e.caja;for(let i=0;i<=e.k;i++)for(let v=0;v<2;v++){const q=f?1-i/e.k:i/e.k,r=f?1-v:v;uv.setXY(e.i0+i*2+v,(a+w*q)/W,1-(b+A*r)/H)}}if(ca)uv.needsUpdate=true};
    gr.add(o);return o};
  const u=capa(4.2,110,.3);gr.remove(u);u.geometry.dispose();u.material.dispose();gr.userData={bajo:capa(1,32,.07),puntos:u.userData.E.map(e=>({n:e.n,x:e.x,y:e.y,h:altura(e.x,e.y)}))};return gr}
// calle con nombre más cercana a un punto, por distancia al eje
export function viaDe(V,x,y,max=22,no=''){let b=max,n='';viaDe.d=0;for(const[m,q]of V)if(m!==no)for(let i=2;i<q.length;i+=2){const ax=q[i-2],ay=q[i-1],dx=q[i]-ax,dy=q[i+1]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(ax+dx*t-x,ay+dy*t-y);if(d<b){b=d;n=m;viaDe.d=d}}return n}
