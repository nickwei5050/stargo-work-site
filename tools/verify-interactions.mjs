import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { onRequestPost } from '../functions/api/contact.js';
import { SITE, req } from './paths.mjs';
import { launchOptions, noticeAnswered, tickConsent } from './browser-options.mjs';
const {chromium}=req('@playwright/test'); const browser = noticeAnswered(await chromium.launch(launchOptions()));
/* Repo-relative paths below; run from anywhere. */
process.chdir(SITE);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4200';
const results=[]; const OUT='.wrangler/fix-qa-20260905';mkdirSync(OUT,{recursive:true});
/* These checks are timing-sensitive (held main thread, animation beats) and the local CI runner
   is shared with other repos' jobs, so a check that fails is run once more before it counts as a
   failure. A real regression fails both times; the first error is kept in the result. */
async function check(name,fn){let first;for(let attempt=1;attempt<=2;attempt++){try{await fn();console.log('PASS',name+(first?' (on retry)':''));results.push(first?{name,pass:true,retried:true,firstError:first}:{name,pass:true});return;}catch(e){if(attempt===1){first=e.message;console.log('RETRY',name,e.message);continue;}console.log('FAIL',name,e.message);results.push({name,pass:false,error:e.message,firstError:first});}}}
/* The pause after a click or a key is as long as the page needs on a free machine. A busy one needs longer: an answer
   was closed, or 20px high, later than 650 ms after the key (CI runs 51041631456 and 51044201990). So what is waited
   for is looked at again, 5 s at most, and then it is judged. Each check loads its own page, because a second attempt
   would otherwise start with the question the first one left open. */
const until=async(p,there)=>{for(let i=0;i<100&&!await there();i++)await p.waitForTimeout(50);};
const says=async(q,open)=>{const want=String(open);await until(q.page(),async()=>await q.getAttribute('aria-expanded')===want);assert.equal(await q.getAttribute('aria-expanded'),want,'aria-expanded, waited for 5 s');};
try {
 for(const lang of ['', 'en/']) for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:900}});p.setDefaultTimeout(10000);
  await check(`${lang}home ${width} FAQ keyboard`,async()=>{
   await p.goto(BASE+'/'+lang+'index.html',{waitUntil:'load'});await p.waitForTimeout(5500);
   const buttons=p.locator('.toggle-header');assert.equal(await buttons.count(),4);
   for(let i=0;i<4;i++){
    const button=buttons.nth(i);await button.scrollIntoViewIfNeeded();await button.focus();await p.keyboard.press('Enter');await p.waitForTimeout(650);await says(button,true);
    const answer=p.locator('#'+await button.getAttribute('aria-controls'));const height=async()=>(await answer.boundingBox()).height;await until(p,async()=>await height()>20);assert(await height()>20,'the answer is open');
    await p.keyboard.press('Space');await p.waitForTimeout(650);await says(button,false);
   }
  });
  await check(`${lang}pricing ${width} ten FAQs`,async()=>{
   await p.goto(BASE+'/'+lang+'pricing.html',{waitUntil:'load'});await p.waitForTimeout(1200);
   const qs=p.locator('.faq-question-block');assert.equal(await qs.count(),10);
   for(let i=0;i<10;i++){const q=qs.nth(i);await q.scrollIntoViewIfNeeded();await q.focus();await p.keyboard.press('Enter');await p.waitForTimeout(500);await says(q,true);await p.keyboard.press('Escape');await p.waitForTimeout(500);await says(q,false);}
  });
  if(width===390) await check(`${lang}dark mobile menu open/close/language`,async()=>{
   await p.goto(BASE+'/'+lang+'pricing.html',{waitUntil:'load'});await p.waitForTimeout(1200);
   /* Until the menu says it is open, not for a fixed time (tools/verify-editorial.mjs tells why). */
   const menu=p.locator('.menu-button');await menu.click();
   await p.waitForFunction(()=>{const e=document.querySelector('.menu-button');return e?.getAttribute('aria-expanded')==='true'&&getComputedStyle(e).backgroundColor==='rgb(244, 244, 244)';},null,{timeout:5000}).catch(async()=>{
    throw new Error('the menu did not open in its light colour within 5 s: '+await menu.evaluate(e=>e.getAttribute('aria-expanded')+' '+getComputedStyle(e).backgroundColor));});
   await p.screenshot({path:`${OUT}/${lang?'en':'zh'}-pricing-mobile-menu.png`});
   await p.locator('.nav-menu a[hreflang]').first().click();await p.waitForURL(lang?'**/pricing':'**/en/pricing');
   assert.equal(await p.locator('html').getAttribute('lang'),lang?'zh-CN':'en');
  });
  await p.close();
 }
 /* The homepage opening (tools/blocks/og-intro*.js): once per browser session, gone
    at the first tap without following what was under it, and never there for reduced
    motion or without JavaScript. Every context is a new session. `seen` is filled the
    moment the overlay is parsed, just before its inline script runs, so it is exactly
    what the first frame shows: shown>0 means the overlay covered the page. */
 const seen=()=>{const s=window.__og={play:false,shown:0};const look=()=>{const h=document.documentElement;if(h.classList.contains('og-intro-play'))s.play=true;const o=document.querySelector('[data-og-intro]');if(o&&getComputedStyle(o).display!=='none')s.shown++;};new MutationObserver(look).observe(document,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});const f=()=>{look();requestAnimationFrame(f);};requestAnimationFrame(f);};
 const og=(p)=>p.evaluate(()=>({...window.__og,inDom:!!document.querySelector('[data-og-intro]'),stored:sessionStorage.getItem('stargo-intro')}));
 /* Presses on the hero's own button at given moments of the opening (ms from its first frame),
    while the page's main thread is held busy until `until` — as Webflow's start-up task holds it for
    seconds on a slow machine — so they wait in the queue and are handled late (0: left free). They are sent
    over CDP, which stamps each with the moment it is sent, as a real press is stamped with the
    moment it happens. Images are held so that the window `load`, and Webflow's own start-up after
    it, cannot land somewhere else in the sequence by chance, and let go once the presses have been
    handled: Chromium does not start a navigation while a held request is still open. Returns each
    pointerdown as the page saw it (stamp and handling, in ms from the opening's first frame;
    whether the overlay was still in the document), how long after the first of them the overlay
    left the document (`gone`, in ms), whether the button was followed, if not where the
    page is (`path`) and whether the opening's class is still on it (`playing`), and — with `again` — whether one more, ordinary click on
    the button a second later is followed. */
 const lateClicksOnce=async(home,{until,at,again=false})=>{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const downs=[];
  await ctx.addInitScript(()=>addEventListener('pointerdown',(e)=>{
   const at=performance.now(),there=()=>!!document.querySelector('[data-og-intro]');console.debug('__og '+JSON.stringify([e.timeStamp,at,there()]));
   if(there())new MutationObserver((_,o)=>{if(!there()){o.disconnect();console.debug('__og_gone '+(performance.now()-at));}}).observe(document,{childList:true,subtree:true});
  },{capture:true,passive:true}));
  let busy=false,gone=null;
  p.on('console',(m)=>{const t=m.text();if(t.startsWith('__og '))downs.push(JSON.parse(t.slice(5)));else if(t==='__og_busy')busy=true;else if(t.startsWith('__og_gone '))gone??=Math.round(+t.slice(10));});
  const held=[];await p.route(/\.(webp|jpe?g|png|avif|gif|svg)(\?|$)/,(r)=>held.push(r));
  /* Opened before the page, so that no round trip is left between the opening's first frame and the first press. */
  const cdp=await ctx.newCDPSession(p);
  try{
   /* Set up from the moment the page commits, in one round trip: the page itself waits for the opening's first
      frame, reads the button's place and answers, and the busy stretch begins in its next task, too late to hold the
      answer back; the pointer is then moved there without waiting for the page.
      Before 2026-12-08 the set-up waited for DOMContentLoaded, which comes after the opening has started, and then
      made five round trips; on a loaded machine it could end after the first press was due (CI 2026-12-08: the
      2.2s skip went out at 2.76-2.86s and was handled at once, so "a click after a late skip" failed its own
      premise). With the page's CPU slowed 4x, main e495a96 was set up after 2.2s in 7 of 12 runs; this way, in
      0.3-0.9s in 6 of 6.
      Until 2026-12-22 a timer began the stretch just before the first press. On a loaded machine the page's own work
      held that timer back, the press was handled first, and the same premise failed (CI run 51010830917; every run
      with the CPU slowed 4x). Now the stretch begins at once, the page says so (a console message leaves it before the
      loop that follows), and the first press waits for that; a later press waits until the one before it was handled. */
   await p.goto(home,{waitUntil:'commit'});
   const o=await p.evaluate((until)=>new Promise((resolve,reject)=>{const t0=performance.now();const look=()=>{const a=document.querySelector('[data-og-intro] .og-is-hero')?.getAnimations()[0];const b=[...document.querySelectorAll('a.contact-info.for-button')].find(a=>!a.closest('[data-og-intro]'));if(!a||a.startTime==null||!b){if(performance.now()-t0>3000)reject(new Error('the opening did not start within 3s'));else setTimeout(look,10);return;}const start=a.startTime,r=b.getBoundingClientRect();if(until)setTimeout(()=>{console.debug('__og_busy');const end=Math.max(start+until,performance.now()+800);while(performance.now()<end);});resolve({origin:performance.timeOrigin,start,x:r.left+r.width/2,y:r.top+r.height/2});};look();}),until);
   /* A call still unanswered when a run is given up fails when its context closes; that must not end the process. */
   const sent=[];const mouse=(type,more)=>{const call=cdp.send('Input.dispatchMouseEvent',{type,x:o.x,y:o.y,...more});call.catch(()=>{});sent.push(call);};
   mouse('mouseMoved');
   /* when the run was ready to press, in ms from the opening's first frame: a failure shows whether a press went out late */
   const ready=Math.round(Date.now()-(o.origin+o.start));
   const nap=()=>new Promise((r)=>setTimeout(r,2));
   const wait=async(there,what)=>{const end=Date.now()+20000;while(!there()){if(Date.now()>end)throw Object.assign(new Error(what+' within 20 s'),{hung:true});await nap();}};
   for(const [i,t] of at.entries()){
    let due=o.start+t;
    if(!i&&until)await wait(()=>busy,'the busy stretch did not begin');
    if(i){await wait(()=>downs.length>=i,'the press before this one was not handled');due=Math.max(due,downs[i-1][1]+300);}
    while(Date.now()<o.origin+due)await nap();
    for(const type of ['mousePressed','mouseReleased'])mouse(type,{button:'left',clickCount:1});
   }
   await Promise.all(sent);for(const r of held.splice(0))r.abort().catch(()=>{});await p.unroute(/\.(webp|jpe?g|png|avif|gif|svg)(\?|$)/);
   const followed=await p.waitForURL(/\/contact(?:\.html)?$/,{timeout:2500,waitUntil:'commit'}).then(()=>true,()=>false);
   const res={ready,followed,gone,downs:downs.map(([stamp,handled,inDom])=>({stamp:Math.round(stamp-o.start),handled:Math.round(handled-o.start),inDom}))};
   if(!followed)Object.assign(res,await p.evaluate(()=>({path:location.pathname,playing:document.documentElement.classList.contains('og-intro-play')})));
   if(again&&!followed){await p.waitForTimeout(1000);await p.mouse.click(o.x,o.y);res.again=await p.waitForURL(/\/contact(?:\.html)?$/,{timeout:2500,waitUntil:'commit'}).then(()=>true,()=>false);}
   return res;
  }finally{await p.unrouteAll({behavior:'ignoreErrors'});await ctx.close();}
 };
 /* A run whose CDP calls are never answered used to hold the whole job for 30 minutes (seen once in CI, twice
    on busy local runs; never when the machine was idle). So one run is given 60 s, far more than the ~10 s it
    needs; if it hangs it is abandoned and repeated once on a fresh context, and a second hang fails the check.
    A run whose presses missed their moment, because the machine was too busy, says nothing about the page either:
    whatever it shows, right or wrong, is not a result. `premise` throws for such a run; so does a page that was too
    slow to play its opening at all, which is how the opening is meant to behave. Both are repeated, twice at most
    together, and then the check fails with the times it measured. What the page did with presses that came at
    their moment is never repeated here. */
 const lateClicks=async(home,opts,premise)=>{
  for(let hangs=0,misses=0;;){
   let timer,r;const hung=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(new Error('the late-click run hung for 60 s'),{hung:true})),60000);});
   const run=lateClicksOnce(home,opts);run.catch(()=>{});
   try{r=await Promise.race([run,hung]);}
   catch(e){
    if(/did not start within 3s/.test(e.message)&&misses++<2){console.log('RETRY on a fresh context: '+e.message.split('\n')[0]);continue;}
    if(!e.hung||hangs++)throw e;console.log('RETRY on a fresh context: '+e.message);continue;
   }
   finally{clearTimeout(timer);}
   try{premise(r);return r;}
   catch(e){if(misses++>=2)throw e;console.log('RETRY on a fresh context, the presses missed their moment: '+e.message);}
  }
 };
 for(const lang of ['', 'en/']){
  const home=BASE+'/'+lang+'index.html';
  await check(`${lang}home opening plays once per session`,async()=>{
   const ctx=await browser.newContext({viewport:{width:1440,height:900}});await ctx.addInitScript(seen);const p=await ctx.newPage();
   try{
    await p.goto(home,{waitUntil:'domcontentloaded'});let s=await og(p);
    assert(s.play&&s.shown>0,'first view plays: '+JSON.stringify(s));assert.equal(s.stored,'1');
    await p.waitForFunction(()=>!document.querySelector('[data-og-intro]'),null,{timeout:9000});
    assert.equal(await p.evaluate(()=>document.documentElement.classList.contains('og-intro-play')),false,'class removed when it ends');
    await p.goto(BASE+'/'+lang+'about.html',{waitUntil:'load'});await p.locator('a.logo-first:visible').first().click();await p.waitForURL(/\/(?:en\/)?(?:index\.html)?$/);
    await p.waitForLoadState('domcontentloaded');s=await og(p);assert(!s.play&&s.shown===0&&!s.inDom,'logo back home: not covered for a frame '+JSON.stringify(s));
    await p.goto(BASE+'/'+lang+'pricing.html',{waitUntil:'load'});await p.goBack({waitUntil:'domcontentloaded'});await p.waitForTimeout(300);
    s=await og(p);assert(!s.play&&s.shown===0&&!s.inDom,'back button: not covered for a frame '+JSON.stringify(s));
    await p.reload({waitUntil:'domcontentloaded'});s=await og(p);assert(!s.play&&s.shown===0&&!s.inDom,'reload: not covered '+JSON.stringify(s));
   }finally{await ctx.close();}
   const again=await browser.newContext({viewport:{width:390,height:844}});await again.addInitScript(seen);const q=await again.newPage();
   try{await q.goto(home,{waitUntil:'domcontentloaded'});const s=await og(q);assert(s.play&&s.shown>0,'a new session plays it again '+JSON.stringify(s));}finally{await again.close();}
  });
  await check(`${lang}home opening ends at the first tap`,async()=>{
   /* A tap at 1.2s, while the headline plays, where the hero's own button lies under the overlay: the opening goes
      at once and the button is not followed. On a busy machine the tap comes later; what counts is that the page was
      still covered then, up to the lift at 3905. This check used to tap 1s after DOMContentLoaded by the clock of the
      runner: on a loaded one the opening had ended by itself, and the page was right to follow the link (CI run 51036665243). */
   const r=await lateClicks(home,{until:0,at:[1200]},(r)=>{const d=r.downs[0];assert(d&&d.inDom&&d.stamp<3905,'tapped while the opening covered the page '+JSON.stringify(r));});
   assert(r.gone!==null&&r.gone<1000,'the opening goes within a second of the tap '+JSON.stringify(r));
   assert.equal(r.followed,false,'the skipping tap did not follow the link '+JSON.stringify(r));assert.equal(r.path,new URL(home).pathname,'still on the home page '+JSON.stringify(r));
   assert.equal(r.playing,false,'class removed when it goes '+JSON.stringify(r));
  });
  /* The opening never takes the pointer itself (og-intro.css); og-intro.js judges a press by its
     own timeStamp, so how late a busy main thread handles it must not change what it does. */
  await check(`${lang}home opening: a press while covered follows no link, however late it is handled`,async()=>{
   /* 3.6s is the black beat (all columns down 3405-3905): pressed once with the main thread free
      and once while it is busy. */
   for(const until of [0,4700]){
    const r=await lateClicks(home,{until,at:[3600],again:true},(r)=>{const d=r.downs[0];
     assert(d&&d.stamp>=3405&&d.stamp<3905,'pressed in the black beat '+JSON.stringify(r));
     if(until)assert(d.handled-d.stamp>=300,'handled late, behind the busy main thread '+JSON.stringify(r));
    });
    assert.equal(r.followed,false,'the button under the black screen was not followed '+JSON.stringify(r));
    assert.equal(r.again,true,'a later, ordinary click on the uncovered button is followed '+JSON.stringify(r));
   }
  });
  await check(`${lang}home opening: a click after it has visibly ended is not swallowed, however late it is handled`,async()=>{
   /* 5.6s: the last column went at 5.11s, but the main thread is busy until 6.6s — through the
      whole wipe, as Webflow's start-up task was when this was measured — so the overlay's own
      timer has not run when the press is handled and the node is still there. */
   const r=await lateClicks(home,{until:6600,at:[5600]},(r)=>{const d=r.downs[0];
    assert(d&&d.stamp>=5110,'pressed after the end '+JSON.stringify(r));
    assert.equal(d.inDom,true,'handled before the overlay\'s timer could take it out '+JSON.stringify(r));
    assert(d.handled-d.stamp>=300,'handled late, behind the busy main thread '+JSON.stringify(r));
   });
   assert.equal(r.followed,true,'the visible button was followed '+JSON.stringify(r));
  });
  await check(`${lang}home opening: a click after a late skip is not swallowed`,async()=>{
   /* A skip at 2.2s, handled at 3.0s; the page is uncovered from the next frame, and a separate
      press at 3.5s — still before the lift at 3905, when the opening would have covered it — is an
      ordinary click. Any later, the opening could have uncovered the button by itself. */
   const r=await lateClicks(home,{until:3000,at:[2200,3500]},(r)=>{const [skip,click]=r.downs;
    assert(r.downs.length===2&&skip.handled-skip.stamp>=500,'the skip was handled late '+JSON.stringify(r));
    assert(click.stamp>skip.handled&&click.stamp<3905,'pressed again after the skip and before the lift '+JSON.stringify(r));
   });
   assert.equal(r.followed,true,'the second click was followed '+JSON.stringify(r));
  });
  /* Mono's load timeline t-7c6ce201 hid the hero and animated it in again at the window `load`,
     after the opening had uncovered it (tools/fuse-ix.mjs takes the homepage out of it). Sampled
     from the first frame to 3.5s after Webflow's start-up: the big STARGO WORK letters, the copy and
     the dots are never split or moved, the button never fades; on another page the same timeline
     still plays as Mono wrote it. */
  await check(`${lang}home hero stays put after the opening`,async()=>{
   const watch=()=>{const s=window.__hero={split:0,minCta:1,dots:'none',started:false,lateAtReady:null};window.addEventListener('__wf_ix3_ready',()=>{s.lateAtReady=document.documentElement.classList.contains('sg-ix-late');});const f=()=>{const cta=[...document.querySelectorAll('a.contact-info.for-button')].find(a=>!a.closest('[data-og-intro]'));
    if(cta&&document.documentElement.classList.contains('w-mod-ix3')){s.started=true;s.minCta=Math.min(s.minCta,+getComputedStyle(cta).opacity);s.split=Math.max(s.split,document.querySelectorAll('.hero h1 div, .hero h2 div, .hero .top-text.big div').length);const d=document.querySelector('.hero .circle-divider');if(d&&getComputedStyle(d).transform!=='none')s.dots=getComputedStyle(d).transform;}setTimeout(f,25);};f();};
   const ctx=await browser.newContext({viewport:{width:1440,height:900}});await ctx.addInitScript(watch);const p=await ctx.newPage();
   try{
    await p.goto(home,{waitUntil:'load'});await until(p,()=>p.evaluate(()=>window.__hero.started));await p.waitForTimeout(3500);const s=await p.evaluate(()=>window.__hero);
    assert(s.started&&s.minCta===1&&s.split===0&&s.dots==='none','homepage hero untouched '+JSON.stringify(s));
    await p.goto(BASE+'/'+lang+'about.html',{waitUntil:'load'});await until(p,()=>p.evaluate(()=>window.__hero.started));await p.waitForTimeout(3500);const t=await p.evaluate(()=>window.__hero);
    /* Unless Webflow started more than a second after the first paint: then the hero has been
       readable for a second and its load timeline is put at its end, not hidden and replayed
       (tools/speed.mjs, js/stargo-splittext-cjk.js). */
    if(t.lateAtReady)assert(t.started&&t.minCta===1,'about: a late start does not hide the shown button '+JSON.stringify(t));
    else assert(t.started&&t.minCta===0,'about: the button still fades in at load '+JSON.stringify(t));
   }finally{await ctx.close();}
  });
  await check(`${lang}home opening absent for reduced motion and without JavaScript`,async()=>{
   const rm=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await rm.addInitScript(seen);const p=await rm.newPage();
   try{await p.goto(home,{waitUntil:'domcontentloaded'});const s=await og(p);assert(!s.play&&s.shown===0&&!s.inDom,'reduced motion '+JSON.stringify(s));assert.equal(s.stored,null,'not played, so not marked');
    /* Nor Mono's black page-load curtain, which used to drop over the page at Webflow's start-up
       whatever the motion setting (tools/fuse-ix.mjs). */
    assert.equal(await p.locator('.preloader').count(),0,'no .preloader on the homepage');}finally{await rm.close();}
   const nojs=await browser.newContext({viewport:{width:1440,height:900},javaScriptEnabled:false});const q=await nojs.newPage();
   try{await q.goto(home,{waitUntil:'load'});assert.equal(await q.locator('[data-og-intro]').count(),1);assert.equal(await q.locator('[data-og-intro]').isVisible(),false,'no JavaScript: never displayed');}finally{await nojs.close();}
  });
 }
 for(const lang of ['', 'en/']){
  const p=await browser.newPage({viewport:{width:390,height:844}});
  // Intelligence keeps the lifelogx homepage and its in-page anchors; workforce moved to
  // the lifelogx feature template, whose hero button books a demo instead.
  await check(`${lang}intelligence anchor lands`,async()=>{
   await p.goto(BASE+'/'+lang+'intelligence.html');await p.waitForTimeout(1000);
   await p.locator('a[href="#lx-ontology"]').click();await p.waitForTimeout(1800);
   /* judged where the page comes to rest, not where it is passing */
   const top=()=>p.locator('#lx-ontology').evaluate(e=>e.getBoundingClientRect().top);let y=await top(),last;
   await until(p,async()=>{last=y;await p.waitForTimeout(200);y=await top();return y===last;});assert(y>=-5&&y<250,`target y=${y}`);
  });
  await check(`${lang}workforce hero cta`,async()=>{
   await p.goto(BASE+'/'+lang+'workforce.html');await p.waitForTimeout(1200);
   const btn=p.locator('.lx-feature-description-holder a, .lx-hero-features a.lx-button').first();
   assert.equal(await btn.count(),1,'hero button');
   await btn.click();await p.waitForURL(u=>/contact/.test(u.pathname),{timeout:15000});
   assert.equal(await p.locator('form').count()>0,true,'lands on the contact form');
  });
  await check(`${lang}short contact and newsletter relay`,async()=>{
   const original=globalThis.fetch;const mails=[];globalThis.fetch=async(url,opts)=>{mails.push(JSON.parse(opts.body));return Response.json({id:'fixture'});};
   await p.route('**/api/contact',async route=>{const req=route.request();const r=await onRequestPost({request:new Request(req.url(),{method:'POST',headers:req.headers(),body:req.postData()}),env:{RESEND_API_KEY:'fixture'}});await route.fulfill({status:r.status,contentType:'application/json',body:await r.text()});});
   try{
    await p.goto(BASE+'/'+lang+'enterprise.html');await p.waitForTimeout(1200);
    const f=p.locator('#email-form');await f.locator('[name=Name]').fill('QA not delivered');await f.locator('[type=email]').fill('qa@example.invalid');await tickConsent(f);await f.evaluate(e=>e.requestSubmit());await p.waitForTimeout(500);await until(p,async()=>mails.length&&!await f.isVisible());assert.equal(mails.length,1);assert.equal(await f.isVisible(),false);
    const n=p.locator('#Subscribe-Footer');await n.locator('[type=email]').fill('qa@example.invalid');await tickConsent(n);await n.evaluate(e=>e.requestSubmit());await p.waitForTimeout(500);await until(p,async()=>mails.length>1&&!await n.isVisible());assert.equal(mails.length,2);assert.equal(await n.isVisible(),false);assert.match(mails[1].subject,/Newsletter request/);
   }finally{globalThis.fetch=original;await p.unroute('**/api/contact');}
  });await p.close();
 }
}finally{await browser.close();}
writeFileSync(`${OUT}/interactions-results.json`,JSON.stringify(results,null,2));process.exitCode=results.some(r=>!r.pass)?1:0;
