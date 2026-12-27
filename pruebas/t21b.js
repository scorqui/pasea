// Pasear desde el punto pulsado: clics reales en calles y edificios, con el botón de la ficha y el de la cabecera. node t21b.js html
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:800,height:560},offline:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>{window.__parado=true});
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window.__app&&document.querySelector('#carga').hidden,null,{timeout:80000});
const vista=()=>p.evaluate(()=>{const A=__app;A.cam.position.set(-120,300,330);A.orb.target.set(-30,0,30);A.cam.lookAt(A.orb.target);A.cam.updateMatrixWorld()});await vista();
const pts=await p.evaluate(()=>{const A=__app,o={calle:[],copa:[],ed:[]};for(let i=0;i<1500;i++){const x=60+(i*137)%680,y=130+(i*89)%330;if(document.elementFromPoint(x,y)?.tagName!=='CANVAS')continue;A.rayoEn({clientX:x,clientY:y});const t=A.toca();if(!t)continue;const g=t.ed?'ed':A.Z.hc[t.k]?'copa':'calle';if(!t.ed&&!A.calle[t.k])continue;if(o[g].length<(g==='calle'?4:2))o[g].push([x,y,t.x,t.y,g])}return[...o.calle,...o.copa,...o.ed]});
let n=0,peor=0,ed=[],i=0;for(const[x,y,X,Y,g]of pts){const boton=i++%2?'#pasear':'#bajar';
 await p.mouse.click(x,y);if(await p.evaluate(()=>document.querySelector('#ficha').hidden)){console.log('sin ficha',x,y,g);continue}
 if(i===1){await p.evaluate(()=>__app.pintaEscena());await p.screenshot({path:'../shot/pin.png'})}
 const c=await p.evaluate(s=>{(document.querySelector(s)||document.querySelector('#pasear')).click();const A=__app;return[A.cam.position.x,-A.cam.position.z]},boton);const d=Math.hypot(c[0]-X,c[1]-Y);
 if(g==='ed')ed.push(d.toFixed(0)+' m');else{n++;peor=Math.max(peor,d);if(d>1)console.log(boton,g,d.toFixed(1))}
 if(i===1){await p.evaluate(()=>__app.pintaEscena());await p.screenshot({path:'../shot/pin2.png'})}
 await p.evaluate(()=>__app.salePaseo());await vista()}
console.log(process.argv[2].split('/').pop(),n,'puntos sin edificio, desvío máximo',peor.toFixed(2),'m; desde edificios a',ed.join(', '));await b.close()})().catch(e=>{console.log('FALLO',e.message.slice(0,300));process.exit(1)});
