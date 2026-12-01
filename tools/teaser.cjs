/* Renders a teaser film from the live page. Usage: PUPPETEER=/path/to/puppeteer-core node tools/teaser.cjs <url> <framesDir> <w> <h> <seconds> */
const pp=require(process.env.PUPPETEER||'puppeteer-core'),fs=require('fs');
(async()=>{const[,,url,dir,w,h,sec]=process.argv;fs.mkdirSync(dir,{recursive:true});const b=await pp.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--hide-scrollbars']});const p=await b.newPage();await p.setViewport({width:+w,height:+h});p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluateOnNewDocument(()=>{window.__CAPTURE=1;window.requestAnimationFrame=f=>{window.__f=f;return 1}});
await p.goto(url,{waitUntil:'networkidle2'});await p.addStyleTag({content:'nav.top,.reel,.sc .acts{display:none!important}'+(+w<+h?'.sc{bottom:150px!important}':'')});
await p.evaluate(async()=>{const s=window.__film;for(let i=0;i<s.SC.length;i++)await s.stage.need(i)});
const N=Math.round(sec*24);for(let i=0;i<N;i++){await p.evaluate((t,n)=>{const f=document.querySelector('.film');scrollTo(0,(f.offsetHeight-innerHeight)*Math.min(1,t/n));window.__f(1000+t/24*1000)},i,N);await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}
await b.close()})();
