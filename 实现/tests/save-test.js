const { chromium } = require('playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:320,height:740}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'networkidle'});
 await p.click('[data-action="new"]'); await p.click('[data-action="enter"]');
 await p.waitForSelector('[data-hotspot="h0_photo"]');
 await p.click('[data-hotspot="h0_photo"]'); await p.waitForSelector('#drawer.is-open');
 await p.click('#drawer.is-open [data-action="close-drawer"]'); await p.waitForTimeout(250);
 const before=await p.evaluate(()=>window.__game.state());
 await p.reload({waitUntil:'networkidle'});
 await p.waitForSelector('[data-action="resume"]');
 await p.click('[data-action="resume"]');
 await p.waitForSelector('[data-action="enter"]');
 const after=await p.evaluate(()=>window.__game.state());
 if(after.evidence.length!==before.evidence.length) errs.push('evidence save');
 if(after.seen.hotspots.length!==1) errs.push('hotspot save '+after.seen.hotspots.length);
 // open all panels, check scroll width
 const check=async(label)=>{const x=await p.evaluate(()=>({iw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth})); if(x.sw>x.iw||x.bw>x.iw) errs.push('hscroll '+label+' '+JSON.stringify(x));};
 await p.click('[data-action="enter"]'); await p.waitForTimeout(200);
 await p.click('[data-nav="people"]'); await p.waitForTimeout(150); await check('people'); await p.click('[data-person="wu"]'); await p.waitForTimeout(200); await check('person'); await p.click('[data-action="close-modal"]');
 await p.click('[data-nav="ai"]'); await p.waitForTimeout(150); await check('terminal'); await p.click('[data-action="close-modal"]');
 await p.click('[data-nav="file"]'); await p.waitForTimeout(150); await check('file'); await p.click('[data-action="close-modal"]');
 console.log('STATE',JSON.stringify({ev:after.evidence.length,seen:after.seen.hotspots.length}));
 console.log('ERRORS',errs.length?errs.join(' | '):'none');
 await b.close(); if(errs.length) process.exit(2);
})();
