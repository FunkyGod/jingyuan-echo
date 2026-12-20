const { chromium } = require('../../tests/node_modules/playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:320,height:740},deviceScaleFactor:2});
 await p.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});await p.evaluate(()=>localStorage.clear());await p.reload({waitUntil:'networkidle'});
 await p.evaluate(()=>{
  window.__game.reset();window.__game.startChapter(5,true);
  const S=window.__game.state();const c=window.__game.chapter(5);
  ['A','B'].forEach(k=>c.scenes[k].hotspots.forEach(h=>{S.seen.hotspots.push(h.id);(h.gives||[]).forEach(e=>{if(S.evidence.indexOf(e)<0)S.evidence.push(e);});}));
  S.evidence.push('E_BIRTH','E_BOARD');S.deductions=['DED1','DED2','DED3','DED4'];
  Object.assign(S.flags,{guAlly:true,zhaoAlly:true,coveredYao:true,yaoShielded:true});
  S.counters.trust=3;window.__game.enterScene();window.__game.chooseFinal('C');
 });
 await p.waitForSelector('[data-action="restart"]');
 await p.evaluate(()=>{const s=document.querySelector('.screen');s.scrollTop=s.scrollHeight;});
 await p.waitForTimeout(300);
 const bottom=await p.evaluate(()=>document.querySelector('.end-view').innerText.split('\n').slice(-8));
 console.log('ENDING BOTTOM LINES',JSON.stringify(bottom));
 await p.screenshot({path:(__dirname + '/shots/ending-bottom.png')});
 await b.close();
})();
