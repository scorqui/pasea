const {chromium}=require('playwright-core');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:1100,height:700},offline:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,400))});await p.addInitScript(()=>{window.__parado=true});
await p.goto('file:///root/w/out/v11/descarga/santacruz.html');await p.waitForFunction(()=>window.__app&&document.querySelector('#carga').hidden,null,{timeout:80000});
const go=async(n,x,y,g,c)=>{await p.evaluate(([x,y,g,c])=>{const A=__app;A.entraPaseo(x,y);A.cam.rotation.set(c,g,0,'YXZ');A.marca(true);A.pintaEscena()},[x,y,g,c]);await p.screenshot({path:`../shot/${n}.jpg`,quality:80})};
await go('n0',8.1,140,3.093,.05);await go('n1',6.9,109,-1.278,.12);
await p.click('#banota');await p.mouse.click(500,250);await p.waitForSelector('#nota:not([hidden])');await p.screenshot({path:'../shot/n2.jpg',quality:80});
await p.evaluate(()=>{document.querySelector('#nc').value='#4f8fb0'});await p.click('[data-h="1"]');await p.click('#rej [data-i="1"][data-j="0"]');await p.click('#rej [data-i="2"][data-j="1"]');await p.click('#rej [data-i="2"][data-j="1"]');await p.click('#rej [data-i="0"][data-j="0"]');await p.click('#rej [data-i="0"][data-j="0"]');
const t=Date.now();await p.click('#ng');await p.waitForFunction(()=>document.querySelector('#nota').hidden);await p.waitForTimeout(800);console.log('ms',Date.now()-t,await p.evaluate(()=>[localStorage.getItem('pasea_notas_santacruz'),document.querySelector('#benvia').textContent]));
await p.evaluate(()=>{__app.marca(true);__app.pintaEscena()});await p.screenshot({path:'../shot/n3.jpg',quality:80});
await p.evaluate(()=>{const A=__app;document.querySelector('#salir').click();A.cam.position.set(60,150,60);A.cam.lookAt(0,40,-120);A.marca(true);A.pintaEscena()});await p.screenshot({path:'../shot/n4.jpg',quality:80});
await b.close()})()
