// v48: every cable end and every key can be grabbed at its own centre, though the grab circles overlap (4 radios, 3 views, 2 widths).
// nearest() is the page's own resolver; the daily tests (p5/g2.js) use the same places with real clicks.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync(process.argv[2]||'../qsoready/qso-ready.html','utf8');
await Promise.all([1240,390].map(async w=>{const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];let n=0;p.on('pageerror',e=>errs.push(e.message));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body>'+html}));await p.goto('http://qso.test/');
for(const rk of['ic705','ft891','ic7300','ic7610']){await p.evaluate(rk=>{const g=gunBench(rk);g.flags={};g.meta={};localStorage.setItem('qsor-p4',JSON.stringify({cur:'sb',L:'tr',won:{},save:{sb:g}}))},rk);await p.reload();
 for(const v of['both','front','sock']){await p.click(`button[data-v="${v}"]`);await p.waitForTimeout(80);
 const r=await p.evaluate(()=>{const o=[],K=e=>e&&(e.dataset.act||e.dataset.drag||e.dataset.tgt);let n=0;for(const e of document.querySelectorAll('#scene [data-act],#scene [data-drag^="end:"]')){e.scrollIntoView({block:'center'});const r=e.querySelector('circle,rect').getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y),t=h&&h.closest('[data-act],[data-drag],[data-tgt]');n++;
  const got=t&&(typeof nearest==='function'?nearest(t,x,y):t);const c2=got&&got.querySelector('circle,rect'),q=c2&&c2.getBoundingClientRect(),same=q&&Math.hypot(q.x+q.width/2-x,q.y+q.height/2-y)<1;// drawn on one point (a device that is not in focus): nothing to tell apart
  if(K(got)!==K(e)&&!same)o.push(K(e)+' <- '+K(got)+(q?' '+Math.round(Math.hypot(q.x+q.width/2-x,q.y+q.height/2-y))+'px':''))}return{o,n}});n+=r.n;if(r.o.length)errs.push(rk+' '+v+': '+[...new Set(r.o)].join(', '))}}
console.log(w,'checked',n,'errs',JSON.stringify(errs));await p.close()}));await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
