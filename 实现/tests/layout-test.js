const { chromium } = require('playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:320,height:740}, deviceScaleFactor:1});
 const errs=[]; p.on('pageerror',e=>errs.push('JS '+e.message));
 await p.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'}); await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'networkidle'});
 const check=async(label)=>{
   await p.waitForTimeout(250);
   const x=await p.evaluate(()=>({iw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth,imgs:Array.from(document.images).filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src'))}));
   if(x.sw>x.iw||x.bw>x.iw) errs.push('HSCROLL '+label+' '+JSON.stringify(x));
   if(x.imgs.length) errs.push('IMG '+label+' '+x.imgs.join(','));
   return x;
 };
 await check('start');
 await p.click('[data-action="new"]'); await check('chapter0');
 await p.click('[data-action="enter"]'); await check('scene0A');
 await p.click('[data-loc="B"]'); await check('scene0B');
 await p.click('[data-nav="people"]'); await check('people');
 await p.click('[data-action="close-modal"]');
 await p.click('[data-nav="ai"]'); await check('terminal');
 await p.click('[data-action="close-modal"]');
 await p.click('[data-nav="file"]'); await check('file');
 await p.click('[data-action="close-modal"]');
 await p.evaluate(()=>{window.__game.startChapter(1,true); window.__game.enterScene();}); await check('scene1A');
 await p.click('[data-loc="B"]'); await check('scene1B');
 await p.click('[data-action="advance"]'); // not all -> toast only
 await p.evaluate(()=>window.__game.openAccusation()); await check('accuse');
 const heights=await p.evaluate(()=>['.loc-btn','.hint-btn','.chapter-action','.btn-small','.cmd-item','.modal-close'].map(s=>{const e=document.querySelector(s);return [s,e?Math.round(e.getBoundingClientRect().height):null]}).filter(x=>x[1]!==null));
 for(const [s,h] of heights){if(h<44) errs.push('TAP '+s+' '+h);}
 await p.click('[data-action="close-modal"]');
 await p.evaluate(()=>window.__game.finish()); await check('end');
 console.log('HEIGHTS',JSON.stringify(heights));
 console.log('ERRORS',errs.length?errs.join(' | '):'none');
 await b.close(); if(errs.length) process.exit(2);
})();
