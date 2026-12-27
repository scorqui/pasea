// «Pasea tu clima» v11. Idea y prototipo (v1 a v7): Francisco J. Armas Castellano. Versiones 8 a 11: grupo PENSARes, Universidad de La Laguna.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import * as F from './fino.js';
import {Zona,ELEM,dims,sol,meteo,catUtci,CAT_UTCI} from './fisica.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],nf=(v,d=0)=>v==null||isNaN(v)?'sin dato':v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MESES=['','enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],espera=()=>new Promise(r=>setTimeout(r,16));
const lee=id=>JSON.parse($('#'+id).textContent);
// Cada zona llama a __pasea(id,{datos,entorno,fino,orto}). En la carpeta de descarga hay un HTML por zona, con sus datos dentro como texto (id «z-<id>»), y cambiar de zona es abrir otro archivo. En el sitio, una sola página carga zonas/<id>.js.
const SUELTA=document.body.dataset.zona||'',PORT=$('#portada');
const ZONAS=lee('zonas'),cajon={};window.__pasea=(id,z)=>{cajon[id]=z};
const trae=id=>new Promise((ok,mal)=>{if(cajon[id])return ok(cajon[id]);const s=document.createElement('script'),e=document.getElementById('z-'+id);if(e){s.textContent=e.textContent;document.head.append(s);s.remove();return cajon[id]?ok(cajon[id]):mal(Error('zona vacía'))}s.src='zonas/'+id+'.js';s.onload=()=>cajon[id]?ok(cajon[id]):mal(Error('zona vacía'));s.onerror=()=>mal(Error('no se encuentra la carpeta «zonas» junto a la página'));document.head.append(s)});
async function bin(b){const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const acum=(a,w)=>{for(let j=0;j<a.length;j+=w)for(let i=1;i<w;i++)a[j+i]+=a[j+i-1];return a};
let D,ENT,ORTO,R0,W,H,P;
const paso=t=>{$('#carga p').textContent=t};
const est={mes:8,hora:17,dia:'cal',fut:'hoy',viento:.5,capa:'orto',color:'foto',op:.72,joven:false,el:[],her:null,precio:{},umbral:32};
let Z,calle,secz,dirty=3,sombraSucia=true,anda=false,mapaAct=null,diaBase=null,diaAct=null,prior=null,sel=null;
const marca=(s=false)=>{dirty=3;if(s)sombraSucia=true};
// ---------- escena
const cv=$('#lienzo'),ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=1;
const esc3=new T.Scene();esc3.fog=new T.Fog(0xcfdfec,1400,9500);
const cam=new T.PerspectiveCamera(50,1,.3,16000);cam.position.set(-190,430,560);
const orb=new OrbitControls(cam,cv);orb.target.set(-30,0,30);orb.maxPolarAngle=1.5;orb.minDistance=25;orb.maxDistance=2600;orb.enableDamping=true;orb.dampingFactor=.12;orb.zoomToCursor=true;orb.addEventListener('change',()=>{marca();const d=orb.target.distanceTo(ultS);if(d>120)marca(true)});
const ultS=new T.Vector3(1e9,0,0),luz=new T.DirectionalLight(0xfff1dc,3),cielo=new T.HemisphereLight(0xd3e2f3,0xb3a996,1.15);luz.castShadow=true;luz.shadow.mapSize.set(4096,4096);luz.shadow.bias=-.0006;luz.shadow.normalBias=.35;esc3.add(luz,luz.target,cielo);
const domo=new T.Mesh(new T.SphereGeometry(12000,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},s:{value:new T.Vector3()},k:{value:new T.Color()}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 a,b,s,k;void main(){vec3 n=normalize(v);float t=pow(clamp(n.y,0.,1.),.45);float d=max(dot(n,s),0.);gl_FragColor=vec4(mix(b,a,t)+k*(pow(d,900.)*3.+pow(d,14.)*.22),1.);}'}));esc3.add(domo);
const v3=(x,y,z=0)=>new T.Vector3(x,z,-y); // este, norte, altura: el norte es -z, como en un mapa
const altura=(x,y)=>{const i=Math.min(W-1.001,Math.max(0,(x+R0)/P-.5)),j=Math.min(H-1.001,Math.max(0,(R0-y)/P-.5)),a=i|0,b=j|0,u=i-a,v=j-b,k=b*W+a,z=Z.z;return(z[k]*(1-u)+z[k+1]*u)*(1-v)+(z[k+W]*(1-u)+z[k+W+1]*u)*v-D.z0};
// ---------- colores
const rampa=(c,n=256)=>{const o=new Uint8Array(n*3);for(let i=0;i<n;i++){const t=i/(n-1)*(c.length-1),a=Math.min(c.length-2,t|0),f=t-a;for(let k=0;k<3;k++)o[i*3+k]=parseInt(c[a].substr(1+2*k,2),16)*(1-f)+parseInt(c[a+1].substr(1+2*k,2),16)*f}return o};
const PAL={calor:['#2b5c9e','#6fa8cf','#d9e6df','#f6d48a','#ee8f4d','#cf4427','#7a1220'],sol:['#1c2550','#5a5688','#c58a6b','#f4c45f','#fff3b8'],cielo:['#16233f','#3f6a94','#8fc0d8','#eef6f7'],mejora:['#7a3b10','#e0a368','#f5f1ea','#58b5a3','#0b5f5a'],vuln:['#f4ead2','#efc07a','#dc7b4a','#a83a3f','#571a3d'],seq:['#eef0f8','#b9c4e6','#7a8fd0','#3f5bb0','#17296e'],prio:['#fff0c9','#f9b25c','#e4572e','#8a0f3c']};
const RP=Object.fromEntries(Object.entries(PAL).map(([k,v])=>[k,rampa(v)]));
const SOLN={1:'calzada',2:'acera o peatonal',3:'suelo con hierba',4:'parque',5:'agua',6:'pavimento claro',0:'otros suelos'};
const CAPAS={
 orto:{n:'Color real (ortofoto)',d:'Asfalto, aceras y suelo con el color de la ortofoto. Elige una capa para ver el calor pintado encima.'},
 utci:{n:'Calor que se siente (UTCI)',g:'Ahora',p:'calor',r:[14,46],u:'°C',d:'Temperatura equivalente que nota una persona a pie. Junta aire, humedad, viento, sol y calor del suelo y las paredes.'},
 wbgt:{n:'Índice WBGT',g:'Ahora',p:'calor',r:[12,32],u:'°C',d:'El índice que se usa para trabajo y deporte al aire libre. Es el que usaba la versión 7, ahora calculado y no supuesto.'},
 tmrt:{n:'Radiación recibida (Tmrt)',g:'Ahora',p:'calor',r:[5,75],u:'°C',d:'Temperatura radiante media: cuánto calienta el sol directo, el reflejado y el que devuelven suelo y muros.'},
 sombra:{n:'Sol y sombra',g:'Ahora',p:'sol',r:[0,1],u:'',d:'Sombra de edificios, árboles y relieve a la hora elegida.'},
 mejora:{n:'Efecto de lo que has puesto',g:'Ahora',p:'mejora',r:[-6,6],u:'°C',d:'Diferencia de UTCI entre el escenario y la situación actual. En verde se siente menos calor; en marrón, más.'},
 horas:{n:'Horas de sol',g:'Día completo',p:'sol',r:[0,13],u:'h',d:'Horas de sol directo entre las 7 y las 21 h.'},
 fuerte:{n:'Horas de calor fuerte',g:'Día completo',p:'calor',r:[0,12],u:'h',d:'Horas del día con UTCI de 32 °C o más.'},
 prior:{n:'Dónde actuar primero',g:'Día completo',p:'prio',r:[0,1],u:'',d:'Cruza el calor acumulado en la calle con las personas que viven a menos de 100 m. Las mayores de 65 años cuentan doble.'},
 svf:{n:'Cielo visible (SVF)',g:'Fijo',p:'cielo',r:[0,1],u:'',d:'Parte del cielo que se ve desde el suelo. Calculado aquí con la superficie medida por LiDAR, árboles incluidos.'}};
const USO={v:['Vivienda','#c9b79c'],o:['Oficina o comercio','#5f86c4'],e:['Educación','#e0a33a'],s:['Salud','#cf4f5c'],a:['Atención social','#9a63b8'],t:['Turismo','#3fa39a'],p:['Público o cultural','#6c7a89']};
const COL={foto:{n:'Aspecto real'},indice:{n:'Índice de vulnerabilidad PENSARes',c:'compuesto_geo_HIS_24',p:'vuln',r:[.2,.65],dc:2,d:'Índice compuesto por sección censal del grupo PENSARes. 0 es la menor vulnerabilidad y 1 la mayor.'},
 altura:{n:'Altura (LiDAR)',b:1,p:'seq',r:[3,26],u:'m',dc:0},anio:{n:'Año de construcción',b:3,p:'vuln',inv:1,r:[1900,2020],dc:0},uso:{n:'Uso del edificio',b:9},
 residentes:{n:'Residentes estimados',b:8,p:'seq',r:[0,60],u:'pers.',dc:0,d:'Población de la sección repartida según las viviendas de cada edificio. Es una estimación.'},
 renta:{n:'Renta mediana',c:'renta_mediana_uc_24',p:'vuln',inv:1,r:[15000,36000],u:'€',dc:0},mayores:{n:'Mayores de 65 años',c:'pct_65_24',p:'vuln',r:[13,30],u:'%',dc:1},solos:{n:'Hogares de una persona',c:'pct_hogares_unipersonales_24',p:'vuln',r:[20,46],u:'%',dc:1},
 verde:{n:'Minutos a un refugio verde',c:'acc_min_refugio_verde',p:'vuln',r:[1,9],u:'min',dc:1},interior:{n:'Minutos a un refugio interior',c:'acc_min_refugio_interior',p:'vuln',r:[2,12],u:'min',dc:1},
 noches:{n:'Noches tropicales, hoy',c:'cli_noches_tropicales_HIS',p:'calor',r:[0,120],u:'al año',dc:0},nochesf:{n:'Noches tropicales, fin de siglo',c:'cli_noches_tropicales_58E',p:'calor',r:[0,120],u:'al año',dc:0,d:'Escenario SSP5-8.5, final de siglo.'}};
const valor=(e,c)=>c.b!=null?e[c.b]:(D.secciones[e[0]]||{})[c.c];
const tono=(c,v)=>{if(v==null||isNaN(v))return[150,150,150];let t=Math.min(1,Math.max(0,(v-c.r[0])/(c.r[1]-c.r[0])));if(c.inv)t=1-t;const i=(t*255|0)*3,r=RP[c.p];return[r[i],r[i+1],r[i+2]]};
// ---------- construcción
let matSuelo,texCapa,datCapa,edif={},arb={},grupoEl=new T.Group(),mundo=new T.Group(),fant=null;esc3.add(grupoEl,mundo);
const sr=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
// La foto trae las sombras de su hora. En las calles se aclaran hasta el tono medio del asfalto al sol de la propia zona; la sombra que se ve es la de la hora elegida.
function aclara(im){
  const L=(r,g,b)=>.3*r+.59*g+.11*b,n=W*H,c1=document.createElement('canvas');c1.width=W;c1.height=H;const g1=c1.getContext('2d',{willReadFrequently:true});g1.drawImage(im,0,0,W,H);const d=g1.getImageData(0,0,W,H).data;c1.width=1;
  const val=i=>calle[i]&&!Z.hb[i]&&!Z.hc[i],hs=new Uint32Array(256);let t=0;for(let i=0;i<n;i++)if(val(i)){hs[L(d[i*4],d[i*4+1],d[i*4+2])|0]++;t++}
  if(t<1000)return im;let q=0,ac=0;while(ac<t*.6)ac+=hs[q++];const u=q*.6;
  // color medio del asfalto al sol y en la sombra de la foto
  const S=[0,0,0],O=[0,0,0];let ns=0,no=0;const m=new Float32Array(n);
  for(let i=0;i<n;i++)if(val(i)){const k=i*4,l=L(d[k],d[k+1],d[k+2]);if(l<u){m[i]=1;no++;for(let h=0;h<3;h++)O[h]+=d[k+h]}else if(l>q*.8&&l<q*1.2){ns++;for(let h=0;h<3;h++)S[h]+=d[k+h]}}
  if(!ns||!no)return im;const tono=S.map(v=>v/ns),lo=L(O[0]/no,O[1]/no,O[2]/no); // se conserva el dibujo de la foto, no el color de la sombra, que es azulado y con manchas del JPEG
  // máscara suavizada (5 x 5 m) para no aclarar coches ni manchas sueltas
  const f=new Float32Array(n),e=new Float32Array(n);for(let j=0;j<H;j++)for(let i=2;i<W-2;i++){const k=j*W+i;f[k]=(m[k-2]+m[k-1]+m[k]+m[k+1]+m[k+2])/5}
  for(let j=2;j<H-2;j++)for(let i=0;i<W;i++){const k=j*W+i;e[k]=(f[k-2*W]+f[k-W]+f[k]+f[k+W]+f[k+2*W])/5}
  const A=im.naturalWidth,B=im.naturalHeight,c=document.createElement('canvas');c.width=A;c.height=B;const x=c.getContext('2d');x.drawImage(im,0,0);const T0=256;
  for(let y0=0;y0<B;y0+=T0){const al=Math.min(T0,B-y0),w=x.getImageData(0,y0,A,al),v=w.data;
    for(let j=0;j<al;j++)for(let i=0;i<A;i++){const z=((y0+j)*H/B|0)*W+(i*W/A|0);if(!calle[z]||Z.hb[z]||e[z]<.2)continue;const k=(j*A+i)*4,l=L(v[k],v[k+1],v[k+2]);if(l>u*1.3)continue;
      const r=Math.min(1,(e[z]-.2)/.35)*Math.min(1,(u*1.3-l)/(u*.3));const g=Math.min(1.5,Math.max(.6,Math.sqrt((l+4)/(lo+4))));for(let h=0;h<3;h++)v[k+h]=v[k+h]*(1-r)+tono[h]*g*r}
    x.putImageData(w,0,y0)}
  return c}
const F_reduce=im=>{const t=ren.capabilities.maxTextureSize,n=innerWidth<700||t<8192?Math.min(4096,t):0;if(!n||im.naturalWidth<=n)return im;const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(im,0,0,n,n);return c};
async function construye(){
  paso('Abriendo el relieve y la superficie medida');await espera();
  const[a,b,c,d,e,f,g]=await Promise.all(['suelo','hb','hc','cls','calle','svf','sec'].map(k=>bin(D[k])));
  const q=acum(new Uint16Array(a),W),sv=acum(new Uint8Array(f),W);calle=new Uint8Array(e);secz=new Uint8Array(g);
  Z=new Zona({W,H,P,R:R0,lat:D.lat,lon:D.lon,z0:D.z0,clima:D.clima,horizonte:D.horizonte,z:Float32Array.from(q,v=>v*D.esc_suelo),hb:Float32Array.from(new Uint8Array(b),v=>v/4),hc:Float32Array.from(new Uint8Array(c),v=>v/4),svf:Float32Array.from(sv,v=>v/100),cls:new Uint8Array(d)});
  paso('Colocando la ortofoto');const im=new Image();im.src=ORTO;await im.decode();
  const fi=D.fino,orto=new T.Texture(fi?F_reduce(im):aclara(im));let clases=null;if(fi){paso('Dibujando calzadas, aceras y marcas viales');await espera();clases=await F.claseTex(fi.clases)}orto.colorSpace=T.SRGBColorSpace;orto.anisotropy=8;orto.needsUpdate=true;
  // terreno
  const n=Math.round(2*R0/(innerWidth<700?4:2.5)),pos=new Float32Array((n+1)**2*3),uv=new Float32Array((n+1)**2*2),ix=new Uint32Array(n*n*6);let p=0;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=-R0+2*R0*i/n,y=R0-2*R0*j/n;pos.set([x,altura(x,y),-y],p*3);uv.set([i/n,1-j/n],p*2);p++}
  p=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;ix.set([k,k+n+1,k+1,k+1,k+n+1,k+n+2],p);p+=6}
  const gt=new T.BufferGeometry();gt.setAttribute('position',new T.BufferAttribute(pos,3));gt.setAttribute('uv',new T.BufferAttribute(uv,2));gt.setIndex(new T.BufferAttribute(ix,1));gt.computeVertexNormals();
  datCapa=new Uint8Array(W*H*4);texCapa=new T.DataTexture(datCapa,W,H);texCapa.magFilter=texCapa.minFilter=T.LinearFilter;texCapa.flipY=true;
  matSuelo=new T.MeshLambertMaterial({map:orto,toneMapped:false});const U=matSuelo.userData.u={capa:{value:texCapa},op:{value:.7}};
  matSuelo.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(fi)F.sueloFino(s,clases,fi.tonos);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D capa;uniform float op;').replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n{vec4 cc=texture2D(capa,vMapUv);float lu=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,cc.rgb*(.86+.3*lu),cc.a*op);}')};
  const suelo=new T.Mesh(gt,matSuelo);suelo.receiveShadow=true;suelo.name='suelo';mundo.add(suelo);if(fi)mundo.add(F.marcasViales(fi.marcas,altura));arb.suelo=suelo;
  // relieve real alrededor
  {const z=new Int16Array(await bin(ENT.z)),m=ENT.n,s=ENT.s,o=(m-1)/2,ps=[],cl=[],id=[];const C=[[0,'#8c8e78'],[250,'#868a70'],[500,'#747d62'],[700,'#5f7055'],[1100,'#54684e']],cc=h=>{let k=0;while(k<C.length-2&&h>C[k+1][0])k++;return new T.Color(C[k][1]).lerp(new T.Color(C[k+1][1]),Math.min(1,Math.max(0,(h-C[k][0])/(C[k+1][0]-C[k][0]))))};
   for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=(i-o)*s,y=(o-j)*s,h=z[j*m+i],de=Math.max(Math.abs(x),Math.abs(y))<R0-10?-60:Math.max(Math.abs(x),Math.abs(y))<R0+100?-2:0;ps.push(x,(h<=0?-6:h)-D.z0+de,-y);const k=h<=0?new T.Color('#4d7fa3'):cc(h).multiplyScalar(.88+.24*Math.abs(Math.sin(i*12.9+j*78.2)*43.7%1));cl.push(k.r,k.g,k.b)}
   for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const k=j*m+i;id.push(k,k+m,k+1,k+1,k+m,k+m+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cl,3));g.setIndex(id);g.computeVertexNormals();mundo.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})));
   const mar=new T.Mesh(new T.CircleGeometry(12000,48),new T.MeshLambertMaterial({color:'#4d7fa3'}));mar.rotation.x=-Math.PI/2;mar.position.y=-D.z0-4;mundo.add(mar)}
  paso('Levantando '+nf(D.edificios.length)+' edificios');await espera();await edificios(orto);
  paso('Plantando '+nf(D.arboles.length)+' árboles');await espera();arboles();
}
function ruido(k){const s=Math.sin(k*127.1)*43758.5453;return s-Math.floor(s)}
const PARED=['#f0eadc','#ecdfc6','#f6f3ec','#e6cdb0','#e4d9c3','#f1e6cd','#d8b296','#e8e3d7','#ecd7b8','#f7f5f0','#cfd6d6'];
// Huecos por fachada recta: [tramo inicial, final, número, ancho, señales]. Señales: 1 da a la calle, 2 y 4 balcón en huecos pares e impares, 8 local comercial
function huecos(ps,o,L,md,tb,pb,BA,base,k){
  const R=[],Q=[];for(let i=0;i<L;i++)Q.push([ps[(o+i)*3],ps[(o+i)*3+2]]);
  for(const t of F.tramos(Q,md.bw)){const i0=t.i[0][0],i1=(t.i[t.i.length-1][0]+1)%L,[x0,z0]=Q[i0],[x1,z1]=Q[i1],l=Math.hypot(x1-x0,z1-z0)||.01,nx=-(z1-z0)/l,nz=(x1-x0)/l,mx=(x0+x1)/2,mz=(z0+z1)/2;
    let ca=0;for(const d of[2,4.5,7]){const c=Z.cel(mx+nx*d,-(mz+nz*d));if(c>=0&&calle[c]&&!Z.hb[c]){ca=1;break}else if(c>=0&&Z.hb[c])break}
    let co=0;if(ca&&md.s>0){for(const q of D.fino.tiendas){const a=((q[0]-x0)*(x1-x0)+(-q[1]-z0)*(z1-z0))/l,b=(q[0]-x0)*nx+(-q[1]-z0)*nz;if(a>-1&&a<l+1&&b>-14&&b<5){co=1;break}}}
    const ba=ca&&tb&&t.l>3.5?(tb===3?0:pb):0,c0=Z.cel(mx+nx*1.3,-(mz+nz*1.3)),gg=Math.min(base,c0<0?base:Z.z[c0]-D.z0),wb=t.n?t.l/t.n:0;
    if(ca&&tb&&t.l>3.5&&t.n)for(let j=0;j<t.n;j++){if(tb===3?j!==(t.n>>1):!((ba>>(j%2))&1))continue;for(let f=1;f<md.n;f++){if(tb===3&&f>1)break;const y=gg+md.gf+(f-1)*md.fh,u=(j+.5)/t.n;if(y+2.2>gg+md.H||y+1.2>ps[(o+i0)*3+1])continue;BA.push({t:tb,x:x0+(x1-x0)*u,z:z0+(z1-z0)*u,y,nx,nz,w:Math.min(wb*.92,tb===3?2.6:3),k,c:F.colorPared(D.edificios[k],k).multiplyScalar(ruido(k+64)<.5?.92:1.08)})}}
    for(const[i,u]of t.i){const a=Q[i],b=Q[(i+1)%L],d=Math.hypot(b[0]-a[0],b[1]-a[1]);R[i]=[u/t.l*t.n,(u+d)/t.l*t.n-1e-4,t.n,wb||1,ca+ba*2+co*8]}}
  return R}
async function edificios(orto){
  const B=D.edificios,V=acum(new Int16Array(await bin(D.vx)),D.edificios.reduce((s,e)=>s+e[11],0)),nv=V.length/3,I0=await bin(D.ix),nt=I0.byteLength/6,I=acum(new Uint16Array(I0),nt);
  const ps=new Float32Array(nv*3),uv=new Float32Array(nv*2),id=new Uint32Array(nt*3),ce=new Uint16Array(nv);
  for(let i=0;i<nv;i++){const x=V[i]/10,y=V[nv+i]/10;ps.set([x,V[2*nv+i]/10-D.z0,-y],i*3);uv.set([(x+R0)/2/R0,(y+R0)/2/R0],i*2)}
  if(D.fino)F.azoteas(ps,B);let nw=0;for(const e of B)for(const s of e[15])nw+=s[1];
  const wp=new Float32Array(nw*12),wn=new Float32Array(nw*12),wu=new Float32Array(nw*16),wi=new Uint32Array(nw*6),wc=new Uint16Array(nw*4),fi=D.fino,wh=fi&&new Float32Array(nw*16),wk=fi&&new Float32Array(nw*16),BA=[];let w=0;
  B.forEach((e,k)=>{const o=e[10];for(let t=e[12];t<e[12]+e[13];t++)for(let c=0;c<3;c++)id[t*3+c]=I[nt*c+t]+o;
    for(let i=o;i<o+e[11];i++)ce[i]=k;const base=e[14]/10-D.z0;
    const md=fi&&F.medidas(e,k),sem=ruido(k+40),tb=fi&&md.n>1?(md.s===0?(ruido(k+61)<.22?3:0):md.s<3&&ruido(k+61)<.62?(ruido(k+62)<.5?1:2):0):0,pb=ruido(k+63)<.4?3:ruido(k+63)<.7?1:2;
    for(const[s0,L]of e[15]){let u=0;const HU=fi&&huecos(ps,o+s0,L,md,tb,pb,BA,base,k);for(let i=0;i<L;i++){const a=o+s0+i,b=o+s0+(i+1)%L,x0=ps[a*3],z0=ps[a*3+2],x1=ps[b*3],z1=ps[b*3+2],l=Math.hypot(x1-x0,z1-z0)||.01,nx=-(z1-z0)/l,nz=(x1-x0)/l;
      const c=Z.cel((x0+x1)/2+nx*1.3,-(z0+z1)/2-nz*1.3),ve=c<0?0:Z.zb[c]-D.z0-base,g=c<0?base:Z.z[c]-D.z0,y0=Math.min(base,g)-1.5,h0=ps[a*3+1],h1=ps[b*3+1],q=w*4;
      wp.set([x0,y0,z0,x1,y0,z1,x1,h1,z1,x0,h0,z0],w*12);for(let m=0;m<4;m++)wn.set([nx,0,nz],w*12+m*3);const gg=Math.min(base,g)-base;
      wu.set([u,y0-base-gg,ve>1.5?ve-gg:0,h0-base-gg,u+l,y0-base-gg,ve>1.5?ve-gg:0,h1-base-gg,u+l,h1-base-gg,ve>1.5?ve-gg:0,h1-base-gg,u,h0-base-gg,ve>1.5?ve-gg:0,h0-base-gg],w*16);wi.set([q,q+1,q+2,q,q+2,q+3],w*6);wc.fill(k,q,q+4);if(fi){const h=HU[i];for(let m=0;m<4;m++){wh.set([m===0||m===3?h[0]:h[1],h[2],h[3],h[4]],w*16+m*4);wk.set([md.s,sem,md.gf,md.fh],w*16+m*4)}}u+=l;w++}}});
  const mk=(p,n,i,c,ex)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));if(n)g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(new T.BufferAttribute(i,1));if(!n)g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(new Uint8Array(p.length/3*3),3,true));for(const k in ex)g.setAttribute(k,ex[k]);g.userData.e=c;return g};
  const gr=mk(ps,null,id,ce,{uv:new T.BufferAttribute(uv,2)}),gw=mk(wp,wn,wi,wc,fi?{muro:new T.BufferAttribute(wu,4),hueco:new T.BufferAttribute(wh,4),casa:new T.BufferAttribute(wk,4)}:{muro:new T.BufferAttribute(wu,4)});
  const UM={mezcla:{value:0}};
  const mr=new T.MeshLambertMaterial({map:orto,toneMapped:false,vertexColors:true,side:T.DoubleSide});mr.onBeforeCompile=s=>{s.uniforms.mezcla=UM.mezcla;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float mezcla;').replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);').replace('#include <color_fragment>','diffuseColor.rgb=mix(tx.rgb*1.12,vColor.rgb*(.72+.5*dot(tx.rgb,vec3(.33))),mezcla);')};
  const mw=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});if(fi)mw.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+F.MURO_V[0]).replace('#include <begin_vertex>','#include <begin_vertex>\n'+F.MURO_V[1]);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F.MURO_F[0]).replace('#include <color_fragment>',F.MURO_F[1])};else mw.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 muro;varying vec4 vM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=muro;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vM;').replace('#include <color_fragment>',`diffuseColor.rgb=vColor.rgb;
    {float pl=3.1,pl0=3.6;float y=vM.y;float baja=step(y,pl0);float f=baja>.5?y/pl0:fract((y-pl0)/pl);float an=baja>.5?3.4:2.7;float u=fract(vM.x/an);
     float aa=clamp(1.-fwidth(vM.x)*.9,0.,1.);float libre=step(vM.z+.4,y)*step(y,vM.w-.45);
     float vx=smoothstep(.29,.31,u)*(1.-smoothstep(.69,.71,u));float vy=baja>.5?smoothstep(.02,.03,f)*(1.-smoothstep(.66,.68,f)):smoothstep(.26,.28,f)*(1.-smoothstep(.76,.78,f));
     float mx=smoothstep(.25,.27,u)*(1.-smoothstep(.73,.75,u));float my=baja>.5?(1.-smoothstep(.7,.72,f)):smoothstep(.21,.23,f)*(1.-smoothstep(.81,.83,f));
     float id=fract(sin(dot(vec2(floor(vM.x/an),max(-1.,floor((y-pl0)/pl))),vec2(12.9,78.2)))*43758.5);
     vec3 vid=mix(vec3(.10,.14,.19),vec3(.30,.36,.40),id);if(baja>.5&&id>.45)vid=vec3(.23,.13,.08);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.82,mx*my*libre*aa);diffuseColor.rgb=mix(diffuseColor.rgb,vid,vx*vy*libre*aa);
     diffuseColor.rgb*=mix(1.,.86,smoothstep(.55,.0,y));}`)};
  for(const[g,m,n]of[[gr,mr,'tejado'],[gw,mw,'muro']]){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.name=n;mundo.add(o);edif[n]=o}
  edif.UM=UM;if(fi)mundo.add(F.balcones(BA));pinta();
}
function pinta(){const c=COL[est.color],B=D.edificios,foto=est.color==='foto',col=B.map((e,k)=>{let h;if(foto&&D.fino){const q=F.colorPared(e,k);return[q.r*255,q.g*255,q.b*255]}if(foto){h=PARED[ruido(k+3)*PARED.length|0];const q=new T.Color(h).multiplyScalar(.9+.14*ruido(k));return[q.r*255,q.g*255,q.b*255]}const v=est.color==='uso'?new T.Color((USO[e[9]]||USO.v)[1]).toArray().map(v=>v*255):tono(c,c.b===3&&!e[3]?null:valor(e,c)).map(v=>sr(v)*255);return v});
  if(sel!=null&&sel>=0)col[sel]=[255*.05,255*.5,255*.75];
  for(const n of['tejado','muro']){const g=edif[n].geometry,a=g.attributes.color,e=g.userData.e;for(let i=0;i<e.length;i++){const q=col[e[i]];a.array[i*3]=q[0];a.array[i*3+1]=q[1];a.array[i*3+2]=q[2]}a.needsUpdate=true}
  edif.UM.mezcla.value=foto?0:.9;leyendas();marca()}
const hojas=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vH;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvH=(modelMatrix*q).xyz;}');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vH;float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}').replace('#include <color_fragment>','#include <color_fragment>\n{float a=clamp(1.-fwidth(vH.x+vH.z)*1.6,0.,1.);float n=hs(floor(vH*2.2))*.5+hs(floor(vH*5.3))*.5;diffuseColor.rgb*=mix(1.,.55+.9*n,a);}')};return m};
function copaGeo(d=1){let g=new T.IcosahedronGeometry(1,d);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,1e-3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.2*ruido(Math.round(x*50)+Math.round(y*50)*7+Math.round(z*50)*13);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}
function arboles(){if(D.fino){mundo.add(F.arbolesFinos(D.fino.arb,altura));return}const A=D.arboles,n=A.length,g2=new T.CylinderGeometry(.6,1,1,5);g2.translate(0,.5,0);
  const g1=copaGeo(2),c=new T.InstancedMesh(g1,hojas(new T.MeshLambertMaterial({color:0xffffff})),n),t=new T.InstancedMesh(g2,new T.MeshLambertMaterial({color:'#6d5a45'}),n),m=new T.Matrix4(),q=new T.Quaternion(),k=new T.Color();
  A.forEach(([x,y,h,r],i)=>{const z=altura(x,y),cr=Math.min(h*.46,Math.max(r*.8,h*.32));q.setFromAxisAngle(new T.Vector3(0,1,0),ruido(i)*6.3);m.compose(new T.Vector3(x,z+h-cr,-y),q,new T.Vector3(r,cr,r));c.setMatrixAt(i,m);k.setHSL(.23+.08*ruido(i+9),.3+.14*ruido(i+5),.15+.09*ruido(i+2));c.setColorAt(i,k);const w=.1+.02*h;m.compose(new T.Vector3(x,z-.2,-y),q,new T.Vector3(w,h-cr,w));t.setMatrixAt(i,m)});
  c.castShadow=t.castShadow=c.receiveShadow=true;c.frustumCulled=t.frustumCulled=false;mundo.add(c,t);arb.copa=c;arb.tronco=t}
// ---------- modelos de las actuaciones
const mt=(c,o={})=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide,...o});
const COPA={palmera:'#5d7f3a',drago:'#5f8566',flamboyan:'#c8452b',laurel:'#3f6b38',ficus:'#345e33',jacaranda:'#8b76c4',tipuana:'#a5a53f',acebuche:'#7f9168',naranjo:'#3f7a37'};
function modelo(e){const d=dims(e),g=new T.Group(),add=(a,m,x=0,y=0,z=0)=>{const o=new T.Mesh(a,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  if(d.g==='arbol'){const cr=Math.min(d.r,d.h*.42),hc=d.h-cr,w=e.t==='palmera'?.28:.12+d.h*.022;add(new T.CylinderGeometry(w*.7,w,hc,8),mt('#75604a'),0,hc/2);
    if(e.t==='palmera'){const f=new T.PlaneGeometry(.75,d.r*1.08,1,6);f.translate(0,d.r*.54,0);f.rotateX(Math.PI/2);const p=f.attributes.position;for(let i=0;i<p.count;i++){const l=p.getZ(i)/d.r;p.setY(i,1.5*l-2.9*l*l);p.setX(i,p.getX(i)*(1-.7*l))}f.computeVertexNormals();const ho=[];for(let i=0;i<34;i++){const q=f.clone();q.rotateX((i%3-1)*.45);q.rotateY(i*2.4);ho.push(q)}add(mergeGeometries(ho),mt(COPA.palmera),0,d.h-1.6)}
    else{const n=9,ho=[];for(let i=0;i<n;i++){const q=copaGeo(1),a=i*2.4,k=i?Math.sqrt(i/n)*.55:0;q.scale(d.r*.56,cr*(e.t==='drago'?.45:.62),d.r*.56);q.translate(Math.cos(a)*k*d.r,(e.t==='drago'?.35:ruido(i)*.5-.15)*cr,Math.sin(a)*k*d.r);ho.push(q)}add(mergeGeometries(ho),hojas(mt(COPA[e.t])),0,hc)
     if(e.t==='naranjo')for(let i=0;i<14;i++)add(new T.SphereGeometry(.13,6,5),mt('#ee8a1d'),Math.cos(i*2.4)*d.r*.85,hc+(ruido(i)-.5)*cr,Math.sin(i*2.4)*d.r*.85)}}
  else if(d.g==='techo'){const m=mt('#8a6f52'),t=e.t==='toldo';for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(new T.BoxGeometry(.16,d.h,.16),t?mt('#b9b9b4'):m,x*(d.a-.2),d.h/2,z*(d.b-.2));
    if(t){const q=new T.PlaneGeometry(2*d.a,2*d.b,12,8);q.rotateX(-Math.PI/2);const p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,-.35*(1-(p.getX(i)/d.a)**2));q.computeVertexNormals();add(q,mt('#f1e6cf'),0,d.h)}
    else{const n=e.t==='pergola-tecnica'?22:10,q=[];for(let i=0;i<n;i++){const b=new T.BoxGeometry(e.t==='pergola-tecnica'?.24:.1,.06,2*d.b);b.translate(-d.a+2*d.a*(i+.5)/n,0,0);q.push(b)}add(mergeGeometries(q),e.t==='pergola-tecnica'?mt('#dcdedb'):m,0,d.h);if(e.t==='pergola-vegetal'){const h=[];for(let i=0;i<26;i++){const b=copaGeo(0);b.scale(1,.32,.9);b.translate((ruido(i)-.5)*2*d.a*.9,ruido(i+3)*.2,(ruido(i+7)-.5)*2*d.b*.9);h.push(b)}add(mergeGeometries(h),mt('#5b8a45'),0,d.h+.12)}}g.rotation.y=e.rot||0}
  else if(e.t==='fuente'){add(new T.CylinderGeometry(2.2,2.3,.55,24),mt('#c9c2b4'),0,.27);add(new T.CylinderGeometry(2,2,.05,24),mt('#5aa7c7'),0,.56);add(new T.CylinderGeometry(.15,.3,1.4,10),mt('#c9c2b4'),0,1.1);add(new T.ConeGeometry(.7,1.1,12,1,true),mt('#d5edf5',{transparent:true,opacity:.55}),0,2)}
  else if(e.t==='nebulizador'){add(new T.CylinderGeometry(.07,.09,2.8,8),mt('#aab4ba'),0,1.4);const s=add(new T.SphereGeometry(2.6,14,10),mt('#e8f5fb',{transparent:true,opacity:.24,depthWrite:false}),0,2.1);s.scale.y=.5;s.castShadow=false}
  else if(d.g==='suelo'){const q=new T.CircleGeometry(d.r,40);q.rotateX(-Math.PI/2);const p=q.attributes.position,b=altura(e.x,e.y);for(let i=0;i<p.count;i++)p.setY(i,altura(e.x+p.getX(i),e.y-p.getZ(i))-b+.12);const o=add(q,mt(e.t==='paving'?'#e6dfcf':'#6e9450',{polygonOffset:true,polygonOffsetFactor:-2}));o.castShadow=false;if(e.t==='jardin'){const h=[];for(let i=0;i<34;i++){const a=i*2.4,k=Math.sqrt(i/34)*d.r*.9,x=Math.cos(a)*k,z=Math.sin(a)*k,b2=copaGeo(0),s=.25+.35*ruido(i);b2.scale(s,s*.9,s);b2.translate(x,altura(e.x+x,e.y-z)-b+s*.6,z);h.push(b2)}add(mergeGeometries(h),mt('#54813f'))}}
  else if(d.g==='muro'){const o=add(new T.PlaneGeometry(6,3.6),mt('#4f8544',{polygonOffset:true,polygonOffsetFactor:-2}),0,2.2);g.rotation.y=e.rot||0;o.castShadow=false}
  if(d.g==='cubierta'){const B=D.edificios[e.ed],p=edif.tejado.geometry.attributes.position,id=edif.tejado.geometry.index.array,q=new Float32Array(B[13]*9);for(let t=0;t<B[13]*3;t++){const i=id[B[12]*3+t];q[t*3]=p.getX(i);q[t*3+1]=p.getY(i)+.18;q[t*3+2]=p.getZ(i)}const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(q,3));G.computeVertexNormals();const o=new T.Mesh(G,mt('#6c9850',{polygonOffset:true,polygonOffsetFactor:-2}));o.receiveShadow=true;g.add(o)}
  else g.position.set(e.x,e.t==='muro-verde'?altura(e.x,e.y):altura(e.x,e.y),-e.y);
  g.userData.e=e;return g}
function repone(){while(grupoEl.children.length)grupoEl.remove(grupoEl.children[0]);for(const e of est.el)grupoEl.add(modelo(e));marca(true);guardaLocal();lista();}
// ---------- cálculo y capa
const opt=()=>({mes:est.mes,hora:est.hora,dia:est.dia,fut:est.fut,viento:est.viento});
let campoAct=null;
function pintaCapa(a,c,f){const r=RP[c.p],k=255/(c.r[1]-c.r[0]),m=c.r[0],n=W*H;for(let i=0;i<n;i++){const v=a[i],o=i*4;if(Z.cls[i]===7){datCapa[o+3]=0;continue}if(v!==v||Z.hb[i]){datCapa[o+3]=0;if(v!==v){let q=-1;const j=i%W;if(j&&a[i-1]===a[i-1])q=i-1;else if(j<W-1&&a[i+1]===a[i+1])q=i+1;else if(i>=W&&a[i-W]===a[i-W])q=i-W;else if(i<n-W&&a[i+W]===a[i+W])q=i+W;if(q>=0){const t=Math.max(0,Math.min(255,(a[q]-m)*k))*1|0;datCapa[o]=r[t*3];datCapa[o+1]=r[t*3+1];datCapa[o+2]=r[t*3+2];datCapa[o+3]=255}}continue}const t=Math.max(0,Math.min(255,(v-m)*k))|0;datCapa[o]=r[t*3];datCapa[o+1]=r[t*3+1];datCapa[o+2]=r[t*3+2];datCapa[o+3]=f?f(i,v):255}texCapa.needsUpdate=true}
const opaca=()=>{matSuelo.userData.u.op.value=est.capa==='orto'?0:anda?est.op*.6:est.capa==='prior'?Math.max(.9,est.op):est.op};
let turno=0,bufA=null,bufB=null,ultBase='';
async function calcula(){const mi=++turno,c=CAPAS[est.capa],el=est.el;bufA=bufA||new Float32Array(W*H);bufB=bufB||new Float32Array(W*H);
  const q=est.capa==='wbgt'?'wbgt':est.capa==='tmrt'?'tmrt':'utci',cl=JSON.stringify(opt());
  if(ultBase!==cl){Z.mapa(opt(),null,'utci',bufB);ultBase=cl;resBase=resumen(bufB,Z.ult);solB=Float32Array.from(Z.ult.sol)}
  const r=Z.mapa(opt(),el,'utci',bufA);resAct=el.length?resumen(bufA,r):resBase;campoAct=bufA;
  let a=bufA;if(q!=='utci'){bufC=bufC||new Float32Array(W*H);a=Z.mapa(opt(),el,q,bufC).out}
  opaca();
  if(est.capa==='sombra')pintaCapa(Z.ult.sol,c);else if(est.capa==='svf')pintaCapa(Z.svf,c);else if(est.capa==='mejora'){bufC=bufC||new Float32Array(W*H);for(let i=0;i<W*H;i++)bufC[i]=bufB[i]-bufA[i];pintaCapa(bufC,c,(i,v)=>Math.abs(v)>.15?255:60);campoAct=bufC}
  else if(c.g==='Día completo')await dia(mi);else if(est.capa!=='orto'){pintaCapa(a,c);campoAct=a}
  if(mi!==turno)return;resultados();ficha();marca()}
let bufC=null,solB=null,resBase=null,resAct=null;
function resumen(a,u,f){let s=0,n=0,so=0,h32=0,h38=0;for(let i=0;i<a.length;i++)if(calle[i]&&a[i]===a[i]&&(!f||f[i])){s+=a[i];n++;if(u.sol[i]>.5)so++;if(a[i]>=32)h32++;if(a[i]>=38)h38++}const m2=P*P;return{media:s/n,sombra:100*(1-so/n),m32:h32*m2,m38:h38*m2,m2:n*m2}}
async function diaCalc(el,mi,tx){const n=W*H,hs=new Float32Array(n),hf=new Float32Array(n),gh=new Float32Array(n),b=new Float32Array(n);for(let h=7;h<=21;h++){aviso(tx+' · '+h+' h');await espera();if(mi!==turno)return null;const r=Z.mapa({...opt(),hora:h},el,'utci',b);for(let i=0;i<n;i++){const v=b[i];if(v!==v)hf[i]=gh[i]=hs[i]=NaN;else{hs[i]+=r.sol[i];if(v>=32)hf[i]++;if(v>26)gh[i]+=v-26}}}aviso('');return{hs,hf,gh}}
const claveDia=()=>[est.mes,est.dia,est.fut,est.viento].join();
async function dia(mi){const k=claveDia();if(!diaBase||diaBase.k!==k){const r=await diaCalc(null,mi,'Calculando el día');if(!r)return;diaBase={k,...r};prior=null}
  const k2=k+JSON.stringify(est.el);let A=diaBase;if(est.el.length){if(!diaAct||diaAct.k!==k2){const r=await diaCalc(est.el,mi,'Calculando el escenario');if(!r)return;diaAct={k:k2,...r}}A=diaAct}
  if(est.capa==='prior'){prior=prioridad(diaBase.gh);pintaCapa(prior.mapa,CAPAS.prior,(i,v)=>calle[i]?150+105*Math.min(1,v):0);campoAct=null;focos()}else{const a=est.capa==='horas'?A.hs:A.hf;pintaCapa(a,CAPAS[est.capa]);campoAct=a}
  Z.mapa(opt(),est.el,'utci',bufA)}
let densi=null;
function densidad(){if(densi)return densi;const S=20,n=Math.round(2*R0/S),a=new Float32Array(n*n),m=new Float32Array(n*n);const pos=edif.tejado.geometry.attributes.position;
  for(const e of D.edificios){if(!e[8])continue;let x=0,y=0;const L=e[15][0][1];for(let i=e[10];i<e[10]+L;i++){x+=pos.getX(i);y-=pos.getZ(i)}x/=L;y/=L;const s=D.secciones[e[0]]||{},p65=(s.pct_65_24||0)/100;const i0=Math.floor((x+R0)/S),j0=Math.floor((R0-y)/S);for(let j=j0-5;j<=j0+5;j++)for(let i=i0-5;i<=i0+5;i++){if(i<0||j<0||i>=n||j>=n)continue;const X=(i+.5)*S-R0,Y=R0-(j+.5)*S;if(Math.hypot(X-x,Y-y)<=100){a[j*n+i]+=e[8];m[j*n+i]+=e[8]*p65}}}
  return densi={S,n,a,m}}
function prioridad(gh){const{S,n,a,m}=densidad(),k=S/P,sc=new Float32Array(n*n),ex=new Float32Array(n*n);let mx=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0,c=0;for(let y=0;y<k;y++)for(let x=0;x<k;x++){const q=(j*k+y)*W+i*k+x;if(calle[q]&&gh[q]===gh[q]){s+=gh[q];c++}}if(c>k*k*.12){ex[j*n+i]=s/c;sc[j*n+i]=s/c*(a[j*n+i]+m[j*n+i])}mx=Math.max(mx,sc[j*n+i])}
  const L=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(sc[j*n+i]>0)L.push([sc[j*n+i]/mx,(i+.5)*S-R0,R0-(j+.5)*S,ex[j*n+i],a[j*n+i],m[j*n+i]]);L.sort((p,q)=>q[0]-p[0]);const F=[];for(const l of L){if(F.length>=8)break;if(F.every(f=>Math.hypot(f[1]-l[1],f[2]-l[2])>140))F.push(l)}
  const mapa=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=Math.max(0,Math.min(n-1.001,i/k-.5)),v=Math.max(0,Math.min(n-1.001,j/k-.5)),A=u|0,B=v|0,f=u-A,g=v-B,q=B*n+A;const val=((sc[q]*(1-f)+sc[q+1]*f)*(1-g)+(sc[q+n]*(1-f)+sc[q+n+1]*f)*g)/mx;mapa[j*W+i]=Z.hb[j*W+i]||Z.cls[j*W+i]===7?NaN:val}
  return{mapa,F}}
const calleDe=(x,y)=>{let b=95,n='';for(const c of D.calles||[]){const d=Math.hypot(c[1]-x,c[2]-y);if(d<b){b=d;n=c[0]}}return n};
const lugar=(x,y)=>{const n=calleDe(x,y);return n?n+', '+cerca(x,y):cerca(x,y)};
const cerca=(x,y)=>{const e=D.equip.map(q=>[Math.hypot(q[0]-x,q[1]-y),q[2]]).sort((a,b)=>a[0]-b[0])[0];if(e&&e[0]<230){const q=D.equip.find(z=>z[2]===e[1]),n=e[1].replace(/\s+/g,' ').replace(/ De /g,' de ').replace(/ La /g,' La ');if(e[0]<35)return'junto a '+n;const a=(Math.atan2(x-q[0],y-q[1])*180/Math.PI+382.5)%360/45|0;return'a '+nf(Math.round(e[0]/10)*10)+' m al '+['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'][a]+' de '+n};const c=Z.cel(x,y),s=D.secciones[secz[c]-1];return s?(s.zona||'').replace(/^cerca de /,'cerca de ')+' (sección '+s.cusec.slice(5,7)+'-'+s.cusec.slice(7)+')':'zona sin sección'};
const pines=new T.Group();esc3.add(pines);
function pin(t){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.beginPath();g.arc(64,64,56,0,7);g.fillStyle='#8a0f3c';g.fill();g.lineWidth=9;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font='700 68px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,69);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return new T.Sprite(new T.SpriteMaterial({map:m,sizeAttenuation:false,depthTest:false,toneMapped:false}))}
function focos(){pines.clear();prior.F.forEach((f,i)=>{const s=pin(i+1);s.scale.setScalar(.045);s.position.set(f[1],altura(f[1],f[2])+28,-f[2]);pines.add(s)});const c=$('#focos');c.innerHTML='<h3>Los ocho puntos donde empezar</h3><ol>'+prior.F.map((f,i)=>`<li><button data-i="${i}"><b>${esc(lugar(f[1],f[2]))}</b><span>${nf(f[4])} residentes a 100 m, ${nf(f[5])} mayores de 65</span></button><button class="mini" data-p="${i}">Probar 6 árboles</button></li>`).join('')+'</ol><p class="nota">Orden relativo dentro de esta zona, con el día y el clima elegidos.</p>';c.hidden=false;pines.visible=true;
  c.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>vuela(prior.F[b.dataset.i][1],prior.F[b.dataset.i][2]));c.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>planta(prior.F[b.dataset.p]))}
function planta(f){const C=[];Z.caja(f[1],f[2],45,(k,dx,dy)=>{if((Z.cls[k]===2||calle[k])&&!Z.hc[k]&&diaBase){let li=0;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]]){const q=k+Math.round(a/P)+Math.round(b/P)*W;if(Z.hb[q])li=1}const mu=Z.cls[k]===2?1.25:1;if(!li)C.push([diaBase.gh[k]*mu,f[1]+dx,f[2]+dy])}});C.sort((a,b)=>b[0]-a[0]);const N=[];for(const c of C){if(N.length>=6)break;if(N.every(q=>Math.hypot(q[1]-c[1],q[2]-c[2])>9)&&est.el.every(q=>Math.hypot(q.x-c[1],q.y-c[2])>7))N.push(c)}
  hist();for(const c of N)est.el.push({t:'laurel',x:+c[1].toFixed(1),y:+c[2].toFixed(1),rot:0,joven:est.joven});est.capa='mejora';$('#capa').value='mejora';repone();leyendas();calcula();vuela(f[1],f[2],110);abre('resultados')}
// ---------- luz y sombras de la escena
function ilumina(){const s=sol(est.mes,est.hora,D.lat,D.lon),a=s.alt*Math.PI/180,z=s.az*Math.PI/180,d=new T.Vector3(Math.sin(z)*Math.cos(a),Math.sin(a),-Math.cos(z)*Math.cos(a)),f=T.MathUtils.smoothstep(s.alt,-4,14),g=T.MathUtils.smoothstep(s.alt,2,28);
  luz.color.set('#ff9d5c').lerp(new T.Color('#fff6eb'),g);luz.intensity=2.9*T.MathUtils.smoothstep(s.alt,-1,9);cielo.intensity=.25+1.1*f;domo.material.uniforms.a.value.set('#0a1130').lerp(new T.Color('#3d7cc4'),f);domo.material.uniforms.b.value.set('#1f2545').lerp(new T.Color('#e8a878'),T.MathUtils.smoothstep(s.alt,-6,2)).lerp(new T.Color('#cfe0ee'),g);domo.material.uniforms.k.value.set('#ffd9a0').multiplyScalar(s.alt>-1?1:0);domo.material.uniforms.s.value.copy(d);esc3.fog.color.copy(domo.material.uniforms.b.value);
  const c=anda?cam.position:orb.target,r=anda?130:Math.min(620,Math.max(220,cam.position.distanceTo(orb.target)*.75)),k=luz.shadow.camera;luz.target.position.set(c.x,0,c.z);luz.position.copy(luz.target.position).addScaledVector(d.y>.04?d:new T.Vector3(d.x,.04,d.z),1300);k.left=k.bottom=-r;k.right=k.top=r;k.near=200;k.far=2600;k.updateProjectionMatrix();luz.shadow.normalBias=r/900;luz.target.updateMatrixWorld();ultS.copy(c);ren.shadowMap.needsUpdate=true;
  $('#solinfo').textContent=s.alt>0?`Sol a ${nf(s.alt)}° de altura`:'Sin sol'}
function tamano(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();marca()}
let ult=0;function bucle(t){if(window.__parado)return;requestAnimationFrame(bucle);const dt=Math.min(.1,(t-ult)/1000);ult=t;if(anda)camina(dt);else orb.update();if(vuelo)vuelaPaso(dt);if(dirty>0){pintaEscena();dirty--}}
function pintaEscena(){if(sombraSucia){ilumina();sombraSucia=false}domo.position.copy(cam.position);ren.render(esc3,cam)}
let vuelo=null;function vuela(x,y,d=170){if(anda)salePaseo();const a=v3(x,y,altura(x,y)),dir=cam.position.clone().sub(orb.target).normalize();dir.y=Math.max(.6,dir.y);dir.normalize();vuelo={t:0,a:orb.target.clone(),b:a,c:cam.position.clone(),d:a.clone().addScaledVector(dir,d)};if(window.__parado){vuelo.t=1;vuelaPaso(1)}}
function vuelaPaso(dt){vuelo.t=Math.min(1,vuelo.t+dt*1.1);const k=vuelo.t*vuelo.t*(3-2*vuelo.t);orb.target.lerpVectors(vuelo.a,vuelo.b,k);cam.position.lerpVectors(vuelo.c,vuelo.d,k);cam.lookAt(orb.target);marca(vuelo.t===1);if(vuelo.t===1)vuelo=null}
// ---------- paseo a pie
const tec={};let gi=0,ca=0,antes=null,ultH=0;
function entraPaseo(x,y){if(x!=null&&Z.hb[Z.cel(x,y)])x=null;if(x==null){let b=null;const t=orb.target;for(let r=0;r<200&&!b;r+=3)for(let a=0;a<6.28;a+=.4){const X=t.x+Math.cos(a)*r,Y=-t.z+Math.sin(a)*r,k=Z.cel(X,Y);if(k>=0&&calle[k]&&!Z.hb[k]&&Z.svf[k]>.45&&!Z.hc[k]){b=[X,Y];break}}if(!b)return;[x,y]=b}
  antes=[cam.position.clone(),orb.target.clone()];anda=true;orb.enabled=false;let mj=0;for(let a=0;a<6.28;a+=.13){let d=0;while(d<120){const k=Z.cel(x+Math.sin(a)*d,y+Math.cos(a)*d);if(k<0||Z.hb[k]||(d<25&&Z.hc[k]))break;d+=2}if(d>mj){mj=d;gi=-a}}ca=.03;cam.fov=66;cam.updateProjectionMatrix();cam.position.set(x,altura(x,y)+1.65,-y);mira();document.body.classList.add('paseo');cierra();opaca();marca(true);sensacion()}
function salePaseo(){anda=false;orb.enabled=true;cam.fov=50;cam.updateProjectionMatrix();const p=cam.position.clone();orb.target.set(p.x,altura(p.x,-p.z),p.z);cam.position.set(p.x+60,p.y+150,p.z+150);document.body.classList.remove('paseo');opaca();marca(true)}
const mira=()=>{cam.rotation.set(ca,gi,0,'YXZ')};
function camina(dt){const f=(tec.KeyW||tec.ArrowUp||tec.ade?1:0)-(tec.KeyS||tec.ArrowDown||tec.atr?1:0),l=(tec.KeyD?1:0)-(tec.KeyA?1:0),g=(tec.ArrowLeft||tec.izq?1:0)-(tec.ArrowRight||tec.der?1:0);if(g){gi+=g*dt*1.5;mira();marca()}if(!f&&!l)return;const v=(tec.ShiftLeft?6:2.6)*dt,dx=(-Math.sin(gi)*f+Math.cos(gi)*l)*v,dz=(-Math.cos(gi)*f-Math.sin(gi)*l)*v;const lib=(x,z)=>{const k=Z.cel(x,-z);return k>=0&&!Z.hb[k]};let x=cam.position.x,z=cam.position.z;if(lib(x+dx*3,z))x+=dx;if(lib(x,z+dz*3))z+=dz;const y=altura(x,-z)+1.65;cam.position.set(x,cam.position.y+(y-cam.position.y)*.3,z);marca(Math.hypot(x-ultS.x,z-ultS.z)>45);const n=performance.now();if(n-ultH>250){ultH=n;sensacion()}}
function sensacion(){if(!Z.ult)return;const k=Z.cel(cam.position.x,-cam.position.z),p=Z.punto(k,Z.ult);if(!p)return;$('#siente').innerHTML=`<b style="color:${colorU(p.utci)}">${nf(p.utci)} °C</b><span>${catUtci(p.utci)}</span><small>Aire a ${nf(p.t)} °C, ${p.sol>.5?'al sol':p.sol>.01?'bajo una copa o un techo ligero':'a la sombra'}, sobre ${SOLN[p.cls]||'suelo'}</small>`}
const colorU=v=>{const q=tono(CAPAS.utci,v);return`rgb(${q.map(c=>c+(255-c)*.42|0).join()})`};
// ---------- ratón y toques
const ray=new T.Raycaster();let bajo=null,giro=null;
const rayoEn=ev=>{const r=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((ev.clientX-r.left)/r.width*2-1,1-(ev.clientY-r.top)/r.height*2),cam)};
function toca(){const o=ray.ray.origin,d=ray.ray.direction;let t=0;for(let i=0;i<4000;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,k=Z.cel(x,-z);if(k>=0){const g=Z.z[k]-D.z0,h=g+Z.hb[k];if(y<=h+.05){const ed=Z.hb[k]>0;return{x,y:-z,h:y,k,ed}}t+=Math.max(.4,Math.min(12,(y-h)*.35))}else{if(t>5000||y<-700)return null;t+=8}}return null}
function edificioEn(p){ // rayo contra la malla real
  const r=ray.intersectObjects([edif.tejado,edif.muro],false)[0];if(r&&Math.hypot(r.point.x-p.x,r.point.z+p.y)<6)return r.object.geometry.userData.e[r.face.a];
  const v=new T.Raycaster();for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,2],[-2,2],[2,-2],[-2,-2]]){v.set(new T.Vector3(p.x+a,900,-p.y+b),new T.Vector3(0,-1,0));const q=v.intersectObject(edif.tejado,false)[0];if(q)return edif.tejado.geometry.userData.e[q.face.a]}return-1}
cv.addEventListener('pointerdown',e=>{bajo=[e.clientX,e.clientY,performance.now()];if(anda){giro=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(anda&&giro){gi+=(e.clientX-giro[0])*.0045;ca=Math.max(-1.2,Math.min(1.3,ca+(e.clientY-giro[1])*.0045));giro=[e.clientX,e.clientY];mira();marca()}else if(est.her&&est.her!=='quitar'&&!e.buttons){rayoEn(e);const p=toca();fantasma(p)}});
cv.addEventListener('pointerup',e=>{giro=null;if(!bajo||Math.hypot(e.clientX-bajo[0],e.clientY-bajo[1])>6||performance.now()-bajo[2]>600)return;pulsa(e)});
function fantasma(p){if(fant){esc3.remove(fant);fant=null}if(p&&(!p.ed||ELEM[est.her].g==='cubierta')&&ELEM[est.her].g!=='cubierta'){fant=modelo({t:est.her,x:p.x,y:p.y,rot:orienta(est.her,p),joven:est.joven});fant.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.6;o.castShadow=false}});esc3.add(fant)}marca()}
function orienta(t,p){const g=ELEM[t].g;if(g==='muro'){let b=99,r=0;for(let a=0;a<6.28;a+=.2)for(let d=.5;d<8;d+=.5){const k=Z.cel(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d);if(k>=0&&Z.hb[k]){if(d<b){b=d;r=a}break}}p.x+=Math.cos(r)*(b-.7);p.y+=Math.sin(r)*(b-.7);return r-Math.PI/2+Math.PI}if(g!=='techo')return 0;let m=0,r=0;for(let a=0;a<3.14;a+=.1){let d=0;for(const s of[1,-1])for(let q=1;q<60;q++){const k=Z.cel(p.x+s*Math.cos(a)*q,p.y+s*Math.sin(a)*q);if(k<0||Z.hb[k])break;d++}if(d>m){m=d;r=a}}return r}
function pulsa(ev){rayoEn(ev);if(est.her==='quitar'){const h=ray.intersectObjects(grupoEl.children,true)[0];if(h){let o=h.object;while(!o.userData.e)o=o.parent;hist();est.el=est.el.filter(q=>q!==o.userData.e);repone();calcula()}return}
  const p=toca();if(!p)return;if(est.her){const d=ELEM[est.her];hist();if(d.g==='cubierta'){const k=edificioEn(p);if(k<0){aviso('La cubierta verde se pone sobre un edificio',2500);deshist.pop();return}est.el.push({t:est.her,ed:k,x:+p.x.toFixed(1),y:+p.y.toFixed(1)})}else{if(p.ed){aviso('Ahí hay un edificio. Elige un punto de la calle',2500);deshist.pop();return}if(Z.cls[p.k]===7){aviso('Ahí está el mar. Elige un punto de tierra',2500);deshist.pop();return}const rot=orienta(est.her,p);est.el.push({t:est.her,x:+p.x.toFixed(1),y:+p.y.toFixed(1),rot:+rot.toFixed(2),joven:d.g==='arbol'&&est.joven})}repone();calcula();return}
  const k=edificioEn(p);sel=p.ed?k:-1;fichaDe={...p,ed:p.ed?k:-1};pinta();ficha(true)}
// ---------- ficha
let fichaDe=null;
const barra=(v,a,b)=>`<i class="bar"><i style="width:${Math.max(2,Math.min(100,(v-a)/(b-a)*100))}%"></i></i>`;
function ficha(abrir){const c=$('#ficha');if(!fichaDe){c.hidden=true;return}if(!abrir&&c.hidden)return;let h='';
  if(fichaDe.ed>=0){const e=D.edificios[fichaDe.ed],s=D.secciones[e[0]]||{};h=`<h3>${esc(e[16]||USO[e[9]][0])}</h3><p class="sub">${esc(s.zona||'')}${s.cusec?', sección '+s.cusec:''}</p><dl><dt>Altura (LiDAR)</dt><dd>${nf(e[1],1)} m</dd><dt>Año</dt><dd>${e[3]||'sin dato'}</dd><dt>Viviendas</dt><dd>${nf(e[2])}</dd><dt>Residentes estimados</dt><dd>${nf(e[8])}</dd><dt>Sol en fachada, media anual</dt><dd>${nf(e[5],1)}${e[5]==null?'':' h/día'}</dd></dl>`;
    if(s.cusec)h+=`<h4>Su sección, datos PENSARes</h4><dl><dt>Índice de vulnerabilidad</dt><dd>${nf(s.compuesto_geo_HIS_24,2)}</dd><dt>Comparada con Canarias</dt><dd>más que el ${s.pct_can} % de las secciones</dd><dt>Mayores de 65 años</dt><dd>${nf(s.pct_65_24,1)} %</dd><dt>Hogares de una persona</dt><dd>${nf(s.pct_hogares_unipersonales_24,1)} %</dd><dt>Renta mediana por u. c.</dt><dd>${nf(s.renta_mediana_uc_24)}${s.renta_mediana_uc_24==null?'':' €'}</dd><dt>Refugio verde a pie</dt><dd>${nf(s.acc_min_refugio_verde,1)} min</dd><dt>Refugio interior a pie</dt><dd>${nf(s.acc_min_refugio_interior,1)} min</dd><dt>Noches tropicales al año</dt><dd>${nf(s.cli_noches_tropicales_HIS)} hoy, ${nf(s.cli_noches_tropicales_58E)} a fin de siglo</dd></dl>`}
  else{const p=Z.punto(fichaDe.k,Z.ult);if(!p){c.hidden=true;return}const a=Z.perfil(fichaDe.k,opt(),null),b=est.el.length?Z.perfil(fichaDe.k,opt(),est.el):null;
    h=`<h3>En este punto se sienten <b>${nf(p.utci)} °C</b></h3><p class="sub">${catUtci(p.utci)} a las ${hh(est.hora)}. ${esc(lugar(fichaDe.x,fichaDe.y)).replace(/^./,m=>m.toUpperCase())}.</p><dl><dt>Aire</dt><dd>${nf(p.t,1)} °C y ${nf(p.rh)} % de humedad</dd><dt>Radiación recibida</dt><dd>${nf(p.tr)} °C</dd><dt>WBGT</dt><dd>${nf(p.wbgt,1)} °C</dd><dt>Sol directo</dt><dd>${p.sol>.5?'sí':p.sol>.01?'filtrado por '+(Z.hc[fichaDe.k]?'la copa':'el elemento'):'no'}</dd><dt>Cielo visible</dt><dd>${nf(p.svf*100)} %</dd><dt>Suelo</dt><dd>${SOLN[p.cls]||''}</dd></dl>${grafica(a,b)}<div class="fila"><button id="bajar">Pasear desde aquí</button></div>`}
  c.innerHTML='<button class="x" aria-label="Cerrar">×</button>'+h;c.hidden=false;c.querySelector('.x').onclick=()=>{c.hidden=true;fichaDe=null;sel=-1;pinta()};const j=$('#bajar');if(j)j.onclick=()=>{const f=fichaDe;c.hidden=true;fichaDe=null;entraPaseo(f.x,f.y)}}
function grafica(a,b){const X=h=>26+(h-7)/15*238,all=a.concat(b||[]).map(q=>q.utci),mn=Math.floor(Math.min(...all,20)/5)*5,mx=Math.ceil(Math.max(...all,34)/5)*5,Y=v=>92-(v-mn)/(mx-mn)*80,l=q=>q.map((p,i)=>(i?'L':'M')+X(p.h).toFixed(1)+' '+Y(p.utci).toFixed(1)).join('');
  return`<svg viewBox="0 0 270 112" role="img" aria-label="Calor sentido por horas">${[mn,(mn+mx)/2,mx].map(v=>`<text x="22" y="${Y(v)+3}" text-anchor="end">${nf(v)}</text><line x1="26" x2="264" y1="${Y(v)}" y2="${Y(v)}"/>`).join('')}${mx>32&&mn<32?`<line class="u" x1="26" x2="264" y1="${Y(32)}" y2="${Y(32)}"/>`:''}${[7,12,17,22].map(h=>`<text x="${X(h)}" y="107" text-anchor="${h>20?'end':'middle'}">${h} h</text>`).join('')}<path class="a" d="${l(a)}"/>${b?`<path class="b" d="${l(b)}"/>`:''}<circle cx="${X(Math.max(7,Math.min(22,est.hora)))}" cy="6" r="3"/></svg><p class="nota">Calor sentido a lo largo del día${b?': <span class="ka">situación actual</span> y <span class="kb">con tu escenario</span>':''}. La raya discontinua marca 32 °C, calor fuerte.</p>`}
// ---------- resultados y escenarios
function zonaAct(){const f=new Uint8Array(W*H);for(const e of est.el)Z.caja(e.x,e.y,40,k=>{f[k]=1});return f}
function resultados(){const c=$('#res');if(!est.el.length){c.innerHTML=`<p>Todavía no has puesto nada. Elige un elemento en «Intervenir» y pulsa en la calle.</p><h4>Toda la zona, ahora</h4>${tabla([['Calor sentido medio en la calle',nf(resBase.media,1)+' °C'],['Calle en sombra',nf(resBase.sombra)+' %'],['Calle con calor fuerte o peor',nf(resBase.m32/1e4,1)+' ha de '+nf(resBase.m2/1e4,1)]])}`;$('#costes').innerHTML='';return}
  const f=zonaAct(),A=resumen(bufB,{sol:solB},f),B=resumen(bufA,Z.ult,f);let m1=0,m1p=0;for(let i=0;i<W*H;i++){if(!calle[i])continue;const d=bufA[i]-bufB[i];if(d<=-1)m1++;else if(d>=1)m1p++}
  const pos=edif.tejado.geometry.attributes.position;let pb=0,p65=0;for(const e of D.edificios){if(!e[8])continue;const x=pos.getX(e[10]),y=-pos.getZ(e[10]);if(est.el.some(q=>Math.hypot(q.x-x,q.y-y)<100)){pb+=e[8];p65+=e[8]*((D.secciones[e[0]]||{}).pct_65_24||0)/100}}
  ultRes={A,B,m1:m1*P*P,m1p:m1p*P*P,pb,p65};const fl=(n,k,d,u)=>`<tr><th>${n}</th><td>${nf(A[k],d)}${u}</td><td>${nf(B[k],d)}${u}</td></tr>`;
  c.innerHTML=`<p class="gran"><b>${nf(ultRes.m1)} m²</b> de calle se sienten al menos 1 °C más frescos a las ${hh(est.hora)}${m1p*P*P>5?`, y <b>${nf(ultRes.m1p)} m²</b> más calurosos`:''}.</p><table><tr><th>A menos de 40 m de lo que has puesto</th><td>Antes</td><td>Después</td></tr>${fl('Calor sentido medio','media',1,' °C')}${fl('Calle en sombra','sombra',0,' %')}${fl('Calle con 32 °C o más','m32',0,' m²')}${fl('Calle con 38 °C o más','m38',0,' m²')}</table><p>Viven unas <b>${nf(pb)} personas</b> a menos de 100 m, ${nf(p65)} de ellas mayores de 65 años.</p><h4>Toda la zona</h4>${tabla([['Calor sentido medio',nf(resBase.media,2)+' → '+nf(resAct.media,2)+' °C'],['Calle en sombra',nf(resBase.sombra,1)+' → '+nf(resAct.sombra,1)+' %']]).replace(/→/g,'a')}`;costes()}
let ultRes=null;const tabla=f=>'<table>'+f.map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join('')+'</table>';
const cuenta=()=>{const q={};for(const e of est.el)q[e.t]=(q[e.t]||0)+1;return q};
function costes(){const q=cuenta();let t=0,m=0,falta=0;for(const k in q){const p=est.precio[k]||{};if(p.c>0)t+=p.c*q[k];else falta++;m+=(p.m||0)*q[k]}
  $('#costes').innerHTML=`<h4>Presupuesto</h4><p class="nota">Los precios los pones tú. No hay ninguno puesto por defecto.</p><table class="pr"><tr><th></th><td>€ por unidad</td><td>€ al año</td></tr>${Object.keys(q).map(k=>`<tr><th>${q[k]} × ${ELEM[k].n}</th><td><input type="number" min="0" inputmode="decimal" aria-label="Coste de ${ELEM[k].n}" data-k="${k}" data-c="c" value="${(est.precio[k]||{}).c??''}"></td><td><input type="number" min="0" inputmode="decimal" aria-label="Mantenimiento de ${ELEM[k].n}" data-k="${k}" data-c="m" value="${(est.precio[k]||{}).m??''}"></td></tr>`).join('')}</table><p id="total">${t||m?`Ejecución <b>${nf(t)} €</b>${falta?' (faltan precios)':''}, mantenimiento <b>${nf(m)} €</b> al año${ultRes&&ultRes.m1&&!falta?`. Son ${nf(t/ultRes.m1)} € por m² de calle más fresca`:''}.`:''}</p>`;
  $$('#costes input').forEach(i=>i.onchange=()=>{const p=est.precio[i.dataset.k]=est.precio[i.dataset.k]||{};p[i.dataset.c]=i.value===''?null:+i.value;guardaLocal();costes()})}
function lista(){const q=cuenta(),k=Object.keys(q);$('#puesto').textContent=k.length?'En el mapa: '+k.map(t=>q[t]+' '+ELEM[t].n.toLowerCase()).join(', ')+'.':'Sin elementos en el mapa.';$('#deshacer').disabled=!deshist.length}
const deshist=[];function hist(){deshist.push(JSON.stringify(est.el));if(deshist.length>60)deshist.shift()}
const LS=()=>'pasea_v8_'+D.id,estado=()=>({app:'Pasea tu clima',version:10,zona:D.id,centro:[D.lon,D.lat],mes:est.mes,hora:est.hora,dia:est.dia,futuro:est.fut,viento:est.viento,elementos:est.el.map(e=>({...e,lon:+(D.lon+e.x/(111319.49*Math.cos(D.origen[1]*Math.PI/180))).toFixed(6),lat:+(D.lat+e.y/111319.49).toFixed(6)})),precios:est.precio});
function guardaLocal(){try{localStorage.setItem(LS(),JSON.stringify(estado()))}catch(e){}}
function carga(o){if(!o||!Array.isArray(o.elementos))throw 0;if(o.zona!==D.id)throw 1;est.el=o.elementos.filter(e=>ELEM[e.t]&&isFinite(e.x)&&isFinite(e.y)&&Z.cel(e.x,e.y)>=0&&(e.t!=='cubierta-verde'||D.edificios[e.ed])).map(e=>({t:e.t,x:+e.x,y:+e.y,rot:+e.rot||0,joven:!!e.joven,...(e.ed!=null?{ed:+e.ed}:{})}));est.precio=o.precios&&typeof o.precios==='object'?o.precios:{};for(const[k,v]of[['mes','mes'],['hora','hora'],['dia','dia'],['fut','futuro'],['viento','viento']])if(o[v]!=null)est[k]=o[v];if(!(est.mes>=1&&est.mes<=12))est.mes=8;if(!['tip','cal','record'].includes(est.dia))est.dia='cal';if(!D.clima.futuro[est.fut])est.fut='hoy';est.hora=Math.max(6,Math.min(22,+est.hora||14));est.viento=Math.max(.2,Math.min(1,+est.viento||.5));sincro()}
async function guarda(n,b){if(self.claude&&claude.use){try{const d=await claude.use('downloads');if(d){await d.save({filename:n,data:b});return}}catch(e){aviso('No se ha guardado el archivo',2500);return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
const baja=(n,t,m)=>guarda(n,new Blob([(m==='text/csv'?'\ufeff':'')+t],{type:m}));
function csv(){const L=[['indicador','antes','despues','unidad']],r=ultRes;if(r)for(const[n,k,u]of[['Calor sentido medio UTCI a menos de 40 m','media','°C'],['Calle en sombra a menos de 40 m','sombra','%'],['Calle con 32 °C o mas a menos de 40 m','m32','m2'],['Calle con 38 °C o mas a menos de 40 m','m38','m2']])L.push([n,r.A[k].toFixed(2),r.B[k].toFixed(2),u]);if(r)L.push(['Calle al menos 1 °C mas fresca','',r.m1.toFixed(0),'m2'],['Calle al menos 1 °C mas calurosa','',r.m1p.toFixed(0),'m2'],['Residentes a menos de 100 m (estimacion)','',r.pb.toFixed(0),'personas']);L.push(['Situacion',MESES[est.mes]+', '+hh(est.hora),$('#dia').selectedOptions[0].textContent,'Clima: '+$('#fut').selectedOptions[0].textContent.toLowerCase()]);L.push([]);L.push(['elemento','lon','lat','joven','coste_unidad','mantenimiento_anual']);for(const e of estado().elementos){const p=est.precio[e.t]||{};L.push([ELEM[e.t].n,e.lon,e.lat,e.joven?'si':'no',p.c??'',p.m??''])}baja('pasea_'+D.id+'_escenario.csv',L.map(l=>l.map(v=>typeof v==='string'&&v&&isFinite(v)?v.replace('.',','):typeof v==='number'?String(v).replace('.',','):v).join(';')).join('\n'),'text/csv')}
// ---------- interfaz
const hh=h=>Math.floor(h)+':'+String(Math.round(h%1*60)).padStart(2,'0');let tAv=0;
function aviso(t,ms){const a=$('#aviso');a.textContent=t;a.hidden=!t;clearTimeout(tAv);if(ms)tAv=setTimeout(()=>a.hidden=true,ms)}
function abre(p){$$('.pes').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===p));$$('.hoja').forEach(h=>h.hidden=h.id!=='h-'+p);$('#panel').classList.remove('cerrado')}
function cierra(){$('#panel').classList.add('cerrado')}
function grad(p,inv){const c=inv?[...PAL[p]].reverse():PAL[p];return`linear-gradient(90deg,${c.join()})`}
function leyendas(){const c=CAPAS[est.capa],a=$('#ley1'),b=$('#ley2'),k=COL[est.color];$('#capad').textContent=c.d||'';$('#capaop').hidden=est.capa==='orto';$$('#vista button').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.v==='orto')===(est.capa==='orto')));
  a.innerHTML=!c.p?'':est.capa==='utci'?`<div class="gr" style="background:${grad('calor')}"></div><div class="es"><span>14</span><span>26 moderado</span><span>32 fuerte</span><span>38</span><span>46 °C</span></div>`:`<div class="gr" style="background:${grad(c.p)}"></div><div class="es">${est.capa==='sombra'?'<span>Sombra</span><span>Sol</span>':est.capa==='prior'?'<span>Menos urgente</span><span>Más urgente</span>':est.capa==='mejora'?'<span>6 °C más calor</span><span>igual</span><span>6 °C menos</span>':`<span>${nf(c.r[0])}</span><span>${nf(c.r[1],est.capa==='svf'?0:0)} ${c.u}</span>`}</div>`;
  $('#cold').textContent=k.d||'';b.innerHTML=est.color==='foto'?'':est.color==='uso'?'<div class="us">'+Object.values(USO).map(u=>`<span><i style="background:${u[1]}"></i>${u[0]}</span>`).join('')+'</div>':`<div class="gr" style="background:${grad(k.p,k.inv)}"></div><div class="es"><span>${k.b===3?k.r[0]:nf(k.r[0],k.dc)}</span><span>${k.b===3?k.r[1]:nf(k.r[1],k.dc)} ${k.u||''}</span></div>`;$('#focos').hidden=true;pines.visible=false;if(est.capa==='prior'&&prior){$('#focos').hidden=false;pines.visible=true}}
let pend=0;const pronto=(ms=120)=>{clearTimeout(pend);pend=setTimeout(calcula,ms)};
function sincro(){$('#mes').value=est.mes;$('#hora').value=est.hora;$('#dia').value=est.dia;$('#fut').value=est.fut;$('#viento').value=est.viento;$('#capa').value=est.capa;$('#color').value=est.color;tiempo();leyendas()}
function tiempo(){const m=meteo(D.clima,{...opt(),lat:D.lat,lon:D.lon,cotaZona:D.z0});$('#hv').textContent=hh(est.hora);$('#airev').innerHTML=`<b>${nf(m.t,1)} °C</b> y ${nf(m.rh)} % de humedad`;$('#vv').textContent=nf(m.v10,1)+' m/s';$('#mes').disabled=est.dia==='record';marca(true)}
function interfaz(){
  $('#capa').innerHTML='<option value="orto">'+CAPAS.orto.n+'</option>'+['Ahora','Día completo','Fijo'].map(g=>`<optgroup label="${g}">`+Object.entries(CAPAS).filter(([,c])=>c.g===g).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('')+'</optgroup>').join('');
  $('#color').innerHTML=Object.entries(COL).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('');$('#mes').innerHTML=MESES.slice(1).map((m,i)=>`<option value="${i+1}">${m[0].toUpperCase()+m.slice(1)}</option>`).join('');
  const G=[['Árboles',k=>ELEM[k].g==='arbol'],['Sombra construida',k=>ELEM[k].g==='techo'],['Agua, suelo y edificios',k=>!['arbol','techo'].includes(ELEM[k].g)]];
  $('#elem').innerHTML=G.map(([t,f])=>`<h4>${t}</h4><div class="chips">`+Object.keys(ELEM).filter(f).map(k=>`<button data-e="${k}" aria-pressed="false"><i style="background:${COPA[k]||{'pergola-vegetal':'#5b8a45','pergola-tecnica':'#b9bdb9',toldo:'#e6d3a8',fuente:'#5aa7c7',nebulizador:'#bfe0ec',paving:'#e6dfcf',jardin:'#6e9450','cubierta-verde':'#6c9850','muro-verde':'#4f8544'}[k]}"></i>${ELEM[k].n}</button>`).join('')+'</div>').join('');
  const her=k=>{est.her=est.her===k?null:k;fantasma(null);$$('#elem button,#quitar').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.e||'quitar')===est.her));document.body.classList.toggle('coloca',!!est.her);aviso(!est.her?'':est.her==='quitar'?'Pulsa un elemento para quitarlo':est.her==='cubierta-verde'?'Pulsa un edificio':'Pulsa en la calle para ponerlo')};
  $$('#elem button').forEach(b=>b.onclick=()=>her(b.dataset.e));$('#quitar').onclick=()=>her('quitar');$('#joven').onchange=e=>{est.joven=e.target.checked};
  $('#todojoven').onclick=()=>{hist();const v=!est.el.some(e=>e.joven);est.el.forEach(e=>{if(ELEM[e.t].g==='arbol')e.joven=v});repone();calcula()};
  $('#deshacer').onclick=()=>{if(deshist.length){est.el=JSON.parse(deshist.pop());repone();calcula()}};$('#vaciar').onclick=()=>{if(est.el.length){hist();est.el=[];repone();calcula();aviso('Escenario vaciado. Puedes deshacerlo',2500)}};
  $$('.pes').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-selected')==='true'&&!$('#panel').classList.contains('cerrado'))cierra();else abre(b.dataset.p)});
  $('#capa').onchange=e=>{est.capa=e.target.value;leyendas();pronto(10)};$$('#vista button').forEach(b=>b.onclick=()=>{est.capa=b.dataset.v;$('#capa').value=est.capa;leyendas();pronto(10)});$('#color').onchange=e=>{est.color=e.target.value;pinta()};$('#op').oninput=e=>{est.op=+e.target.value;opaca();marca()};
  $('#mes').onchange=e=>{est.mes=+e.target.value;tiempo();pronto()};$('#hora').oninput=e=>{est.hora=+e.target.value;tiempo();pronto()};$('#dia').onchange=e=>{est.dia=e.target.value;if(est.dia==='record')est.mes=+D.clima.record.fecha.slice(5,7);sincro();pronto()};$('#fut').onchange=e=>{est.fut=e.target.value;tiempo();pronto()};$('#viento').oninput=e=>{est.viento=+e.target.value;tiempo();pronto()};
  $('#pasear').onclick=()=>anda?salePaseo():entraPaseo();$('#salir').onclick=salePaseo;$('#norte').onclick=()=>{const d=cam.position.distanceTo(orb.target);cam.position.set(orb.target.x,orb.target.y+d*.75,orb.target.z+d*.66);marca()};
  $('#alzar').onclick=()=>{cam.position.set(orb.target.x,orb.target.y+1500,orb.target.z+1);marca(true)};
  for(const b of $$('#mando button')){const k=b.dataset.k;b.onpointerdown=e=>{tec[k]=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>{tec[k]=0}}
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='Escape'){if(est.her)her(est.her);else if(anda)salePaseo()}if(anda){tec[e.code]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>{tec[e.code]=0});addEventListener('blur',()=>{for(const k in tec)tec[k]=0});
  $('#gjson').onclick=()=>baja('pasea_'+D.id+'_escenario.json',JSON.stringify(estado(),null,1),'application/json');$('#gcsv').onclick=csv;$('#gimg').onclick=()=>{pintaEscena();cv.toBlob(b=>guarda('pasea_'+D.id+'.png',b))};
  $('#abrir').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());hist();carga(o);repone();calcula();aviso('Escenario abierto',2000)}catch(x){aviso(x===1?'Ese escenario es de otra zona':'No se ha podido leer ese archivo',3500)}e.target.value=''};
  $('#zona').innerHTML=ZONAS.map(z=>`<option value="${z.id}">${esc(innerWidth<600?z.corto:z.nombre)}</option>`).join('');$('#zona').onchange=e=>cambia(e.target.value);if(!SUELTA)addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(ZONAS.some(z=>z.id===h)&&h!==D.id)cambia(h)});compara();
  addEventListener('resize',tamano);tamano()}
function textos(){const c=D.clima,r=c.record;$('#zona').value=D.id;$('#dia').options[2].textContent=`Récord: ${nf(r.tx,1)} °C (${r.fecha.slice(0,4)})`;$('#lienzo').setAttribute('aria-label','Mapa en tres dimensiones de '+D.nombre);
  $('#met-clima').textContent=`${D.clima.estacion}, ${D.clima.periodo}`;$('#met-sup').textContent=D.fuente_superficie;$('#cuantos').textContent=`${nf(D.edificios.length)} edificios, ${nf(D.arboles.length)} árboles y ${D.secciones.length} secciones censales`;
  $('#prov').hidden=!(D.fino&&D.fino.provisional);sincro();lista();$$('#compara [data-z]').forEach(e=>e.classList.toggle('aqui',e.dataset.z===D.id))}
// ---------- comparación entre zonas (calculada con este mismo programa, codigo/compara.mjs)
function compara(){const Q=lee('resumen'),F=[['Residentes','pob',0,''],['Mayores de 65 años','p65',1,' %'],['Renta media por persona','renta',0,' €'],['Índice de vulnerabilidad','ind',2,''],['Noches tropicales al año','noc',0,''],['A fin de siglo*','nocf',0,''],['Minutos a un refugio verde','verde',1,''],['Calle bajo árboles','copa',1,' %'],['Máxima en un día muy caluroso','tx',1,' °C'],['Calle en sombra a las 14 h','som',0,' %'],['Calor sentido a las 14 h','utci',1,' °C'],['Al sol','usol',1,' °C'],['A la sombra','usom',1,' °C']];
  const V=(z,k)=>Q[z.id]?Q[z.id][k]:null,tx=(v,d,u)=>v==null?'sin dato':nf(v,d)+u;
  $('#compara').innerHTML='<label class="campo">Qué comparar<select id="quecomp">'+F.map(([n],i)=>`<option value="${i}">${n.replace('*','')}</option>`).join('')+'</select></label><div id="barras"></div><details><summary>Ver la tabla completa</summary><div class="ancha"><table><tr><th></th>'+ZONAS.map(z=>`<td data-z="${z.id}">${esc(z.corto)}</td>`).join('')+'</tr>'+F.map(([n,k,d,u])=>`<tr><th>${n}</th>${ZONAS.map(z=>`<td data-z="${z.id}">${tx(V(z,k),d,u)}</td>`).join('')}</tr>`).join('')+'</table></div></details>';
  const b=()=>{const[,k,d,u]=F[+$('#quecomp').value],mx=Math.max(...ZONAS.map(z=>V(z,k)||0));$('#barras').innerHTML=ZONAS.slice().sort((x,y)=>(V(y,k)??-1)-(V(x,k)??-1)).map(z=>`<button data-z="${z.id}" class="${D&&z.id===D.id?'aqui':''}"><span>${esc(z.corto)}</span><b>${tx(V(z,k),d,u)}</b><i style="width:${(V(z,k)||0)/mx*100}%"></i></button>`).join('');$$('#barras button').forEach(q=>q.onclick=()=>cambia(q.dataset.z))};
  $('#quecomp').onchange=b;$('#quecomp').value=9;b()}
// ---------- cambio de zona
let ocupado=false,lista0=false;
async function abreZona(id){const q=await trae(id);D=q.datos;D.fino=q.fino;F.blancura(id==='arrecife'?.75:0);document.body.classList.toggle('fino',!!q.fino);COL.foto.n=q.fino?'Aspecto verosímil':'Aspecto real';ENT=q.entorno;ORTO=q.orto;R0=D.radio;W=D.W;H=D.H;P=D.P;
  turno++;if(anda)salePaseo();for(const g of[mundo,grupoEl,pines])g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});mundo.clear();grupoEl.clear();pines.clear();if(texCapa)texCapa.dispose();
  edif={};arb={};bufA=bufB=bufC=solB=resBase=resAct=diaBase=diaAct=prior=densi=ultRes=fichaDe=vuelo=campoAct=null;ultBase='';sel=-1;deshist.length=0;est.el=[];est.precio={};$('#ficha').hidden=true;$('#focos').hidden=true;
  await construye();const v=ZONAS.find(z=>z.id===id).vista||[-30,30,-190,430,560];orb.target.set(v[0],altura(v[0],-v[1]),v[1]);cam.position.set(v[2],v[3],v[4]);
  if(!lista0){interfaz();lista0=true}textos();
  try{const o=JSON.parse(localStorage.getItem(LS())||'null');if(o&&o.elementos.length){const m={mes:est.mes,hora:est.hora,dia:est.dia,fut:est.fut,viento:est.viento};carga(o);if(window.__app)Object.assign(est,m);sincro();repone()}}catch(e){}
  paso('Calculando el calor en la calle');await espera();await calcula();for(const k in cajon)if(k!==id)delete cajon[k];
  window.__app={est,esc3,Z,D,cam,get orto(){return ORTO},orb,calcula,repone,pinta,pintaEscena,vuela,entraPaseo,salePaseo,marca,sincro,abre,leyendas,ficha,setFicha:f=>{fichaDe=f;sel=f.ed;pinta();ficha(true)},toca,rayoEn,edificioEn,calle,get prior(){return prior},get res(){return ultRes},carga,estado,camina,tec,planta,cambia,lugar};marca(true);pintaEscena()}
async function cambia(id){if(ocupado||id===D.id)return;if(SUELTA){location.href=id+'.html';return}ocupado=true;const c=$('#carga');c.hidden=false;$('#zona').disabled=true;paso('Abriendo '+ZONAS.find(z=>z.id===id).nombre);await espera();const de=D.id;
  try{await abreZona(id);try{history.replaceState(null,'','#'+id)}catch(e){}try{localStorage.setItem('pasea_zona',id)}catch(e){}}catch(e){console.error(e);if(D.id!==de||!mundo.children.length)try{await abreZona(de)}catch(x){}aviso('No se ha podido abrir esa zona: '+e.message,5000)}
  c.hidden=true;$('#zona').disabled=false;$('#zona').value=D.id;ocupado=false}
// ---------- arranque
$('#indice').onclick=()=>{if(SUELTA)location.href='index.html';else{PORT.hidden=false;$('#indice').blur()}};
(async()=>{try{let id=SUELTA||location.hash.slice(1);
  if(!SUELTA&&PORT)await new Promise(ok=>{window.__elige=i=>{PORT.hidden=true;if(D)cambia(i);else{id=i;try{history.replaceState(null,'','#'+i)}catch(e){}ok()}};if(ZONAS.some(z=>z.id===id)){PORT.hidden=true;ok()}});
  await abreZona(id);if(innerWidth>820)abre('mapa');pintaEscena();$('#carga').hidden=true;requestAnimationFrame(bucle)}
 catch(e){console.error(e);$('#carga').innerHTML='<p>No se ha podido abrir el mapa. Hace falta un navegador reciente con WebGL. Detalle: '+esc(e.message)+'</p>'}})();
