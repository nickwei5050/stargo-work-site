import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { onRequestPost } from '../functions/api/contact.js';
import { SITE, req } from './paths.mjs';
import { launchOptions } from './browser-options.mjs';
const {chromium}=req('@playwright/test'); const browser=await chromium.launch(launchOptions());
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
 /* The 5–7s blocking opening curtain (og-intro) was removed on 2026-12-27 so visitors
    reach the homepage value proposition and primary CTA immediately (< 1s) without a
    black gate. Verify no blocking curtain exists, hero stays put after Webflow start-up,
    and clicking the hero CTA navigates straight to /contact on the very first tap. */
 for(const lang of ['', 'en/']){
  const home=BASE+'/'+lang+'index.html';
  await check(`${lang}home renders immediately without blocking opening curtain`,async()=>{
   const ctx=await browser.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();
   try{
    await p.goto(home,{waitUntil:'domcontentloaded'});
    assert.equal(await p.locator('[data-og-intro]').count(),0,'no blocking [data-og-intro] curtain');
    assert.equal(await p.locator('.preloader').count(),0,'no .preloader curtain');
    assert.equal(await p.evaluate(()=>document.documentElement.classList.contains('og-intro-play')),false,'og-intro-play absent');
    const h1=p.locator('.hero h1').first();
    assert.equal(await h1.isVisible(),true,'hero H1 visible immediately');
    const cta=p.locator('.hero a.contact-info.for-button').first();
    assert.equal(await cta.isVisible(),true,'hero primary CTA visible immediately');
    await cta.click();
    await p.waitForURL(/\/contact(?:\.html)?$/,{timeout:5000});
   }finally{await ctx.close();}
  });
  await check(`${lang}home hero stays put after Webflow start-up`,async()=>{
   const watch=()=>{const s=window.__hero={split:0,minCta:1,dots:'none',started:false,lateAtReady:null};window.addEventListener('__wf_ix3_ready',()=>{s.lateAtReady=document.documentElement.classList.contains('sg-ix-late');});const f=()=>{const cta=[...document.querySelectorAll('a.contact-info.for-button')].find(a=>!a.closest('[data-og-intro]'));
    if(cta&&document.documentElement.classList.contains('w-mod-ix3')){s.started=true;s.minCta=Math.min(s.minCta,+getComputedStyle(cta).opacity);s.split=Math.max(s.split,document.querySelectorAll('.hero h1 div, .hero h2 div, .hero .top-text.big div').length);const d=document.querySelector('.hero .circle-divider');if(d&&getComputedStyle(d).transform!=='none')s.dots=getComputedStyle(d).transform;}setTimeout(f,25);};f();};
   const ctx=await browser.newContext({viewport:{width:1440,height:900}});await ctx.addInitScript(watch);const p=await ctx.newPage();
   try{
    await p.goto(home,{waitUntil:'load'});await until(p,()=>p.evaluate(()=>window.__hero.started));await p.waitForTimeout(3500);const s=await p.evaluate(()=>window.__hero);
    assert(s.started&&s.minCta===1&&s.split===0&&s.dots==='none','homepage hero untouched '+JSON.stringify(s));
    await p.goto(BASE+'/'+lang+'about.html',{waitUntil:'load'});await until(p,()=>p.evaluate(()=>window.__hero.started));await p.waitForTimeout(3500);const t=await p.evaluate(()=>window.__hero);
    if(t.lateAtReady)assert(t.started&&t.minCta===1,'about: a late start does not hide the shown button '+JSON.stringify(t));
    else assert(t.started&&t.minCta===0,'about: the button still fades in at load '+JSON.stringify(t));
   }finally{await ctx.close();}
  });
  await check(`${lang}home top-nav CTA visible on desktop and mobile`,async()=>{
   for(const vp of [{width:1440,height:900},{width:390,height:844}]){
    const ctx=await browser.newContext({viewport:vp});const p=await ctx.newPage();
    try{
     await p.goto(home,{waitUntil:'domcontentloaded'});
     const navCta=p.locator('.navigation-top .stargo-phone-demo').first();
     assert.equal(await navCta.isVisible(),true,`top-nav CTA visible at ${vp.width}px`);
    }finally{await ctx.close();}
   }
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
    const f=p.locator('#email-form');await f.locator('[name=Name]').fill('QA not delivered');await f.locator('[type=email]').fill('qa@example.invalid');await f.evaluate(e=>e.requestSubmit());await p.waitForTimeout(500);await until(p,async()=>mails.length&&!await f.isVisible());assert.equal(mails.length,1);assert.equal(await f.isVisible(),false);
    const n=p.locator('#Subscribe-Footer');await n.locator('[type=email]').fill('qa@example.invalid');await n.evaluate(e=>e.requestSubmit());await p.waitForTimeout(500);await until(p,async()=>mails.length>1&&!await n.isVisible());assert.equal(mails.length,2);assert.equal(await n.isVisible(),false);assert.match(mails[1].subject,/Newsletter request/);
   }finally{globalThis.fetch=original;await p.unroute('**/api/contact');}
  });await p.close();
 }
}finally{await browser.close();}
writeFileSync(`${OUT}/interactions-results.json`,JSON.stringify(results,null,2));process.exitCode=results.some(r=>!r.pass)?1:0;
