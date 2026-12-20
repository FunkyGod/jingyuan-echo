const { chromium } = require('playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:320,height:740}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 await p.evaluate(()=>{localStorage.clear(); window.__game.reset(); window.__game.startChapter(1,true); window.__game.enterScene();});
 // H2: all hotspots, no yao alibi, asks exhausted
 await p.evaluate(()=>{
   const S=window.__game.state();
   const c=window.GAME_DATA.CHAPTERS[1];
   S.seen.hotspots=[];
   ['A','B'].forEach(k=>c.scenes[k].hotspots.forEach(h=>S.seen.hotspots.push(h.id)));
   ['E_SCENE1','E_SERVICE','E_CALL1'].forEach(e=>{if(S.evidence.indexOf(e)<0)S.evidence.push(e);});
   S.counters.asks=c.askMax; S.flags.yaoAlibi=false; S.flags.bonusAsk=false;
 });
 await p.click('[data-action="advance"]');
 await p.waitForSelector('[data-person="yao"]');
 const bonus=await p.evaluate(()=>({asks:window.__game.state().counters.asks,bonus:window.__game.state().flags.bonusAsk}));
 if(bonus.asks!==4||!bonus.bonus) errs.push('bonus ask '+JSON.stringify(bonus));
 await p.click('[data-action="close-modal"]');
 // H3: prologue gate repeat
 await p.evaluate(()=>{localStorage.clear(); window.__game.reset(); window.__game.startChapter(0,true); window.__game.enterScene();});
 await p.evaluate(()=>{
   const S=window.__game.state(); const c=window.GAME_DATA.CHAPTERS[0];
   S.seen.hotspots=[]; ['A','B'].forEach(k=>c.scenes[k].hotspots.forEach(h=>S.seen.hotspots.push(h.id)));
   S.flags.introDone=true; if(S.evidence.indexOf('E_GAP')<0)S.evidence.push('E_GAP');
 });
 await p.click('[data-action="advance"]'); await p.waitForSelector('[data-gate="A"]');
 await p.click('[data-gate="A"]'); await p.waitForTimeout(150);
 const m1=await p.evaluate(()=>window.__game.state().counters.misjudge);
 await p.click('[data-gate="A"]'); await p.waitForTimeout(150);
 const m2=await p.evaluate(()=>window.__game.state().counters.misjudge);
 if(m1!==1||m2!==1) errs.push('gate repeat '+m1+' '+m2);
 await p.click('[data-gate="B"]'); await p.waitForSelector('[data-action="to-ch1"]');
 console.log('EDGE',JSON.stringify({bonus,m1,m2}));
 console.log('ERRORS',errs.length?errs.join(' | '):'none');
 await b.close(); if(errs.length) process.exit(2);
})();
