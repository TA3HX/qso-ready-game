// v47: free bench with several antennas and splitters, and the message after a burnt radio is taken off.
// Benches are built from the page's own gunBench/m12start and loaded as a saved game; keys are pressed on the page.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync(process.argv[2]||'../qsoready/qso-ready.html','utf8');
const run=async(name,mk,arg,go,want)=>{const p=await b.newPage({viewport:{width:1100,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__qsorDrw={'*':true}});
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');const st=await p.evaluate(mk,arg);
 await p.evaluate(s=>localStorage.setItem('qsor-p4',JSON.stringify(s)),st);await p.reload();await p.waitForTimeout(200);
 const tap=async s=>{const l=p.locator(s).first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));const r=await l.boundingBox();await p.mouse.click(r.x+Math.min(r.width/2,60),r.y+Math.min(r.height/2,12));await p.waitForTimeout(120)};
 const msg=()=>p.$eval('#msg',e=>e.textContent.trim().slice(0,150));
 let m='';try{m=await go(tap,msg,p)}catch(e){errs.push(e.message.slice(0,120))}
 if(!want.test(m))errs.push('unexpected message');console.log(name.padEnd(10),m);console.log(name,'errs',JSON.stringify(errs));await p.close()};
// o: acc, ants {slot:antenna}, links [[cable,socketA,socketB]], band
const sb=o=>{const b=gunBench('ic7300');b.flags={};b.meta={};b.band=o.band;b.place.acc=o.acc;delete b.on.sw102hf;Object.assign(b.place,{ant:null},o.ants);b.add={ant2:!!o.ants.ant2};b.pc.cat='ok';
 for(const e in b.att)if(/^(sw102hf|cpvu8)\./.test(b.att[e])||/^ic7300\.ant/.test(b.att[e]))delete b.att[e];
 for(const[c,x,y]of o.links){b.out[c]=true;b.att[c+'.0']=x;b.att[c+'.1']=y}return{cur:'sb',L:'tr',won:{},save:{sb:b},pick:null}};
const tx=async(tap,msg)=>{await tap('[data-act="tx:ic7300"]');return msg()},tune=async(tap,msg)=>{await tap('button[data-pc="tab:wsjt"]');await tap('button[data-pc="tune"]');return msg()};
const two={ant:'gp9',ant2:'cpvu8'};
await run('burnt off',()=>{const b=m12start();b.flags={};b.dead={ic7300:true};b.on.ic7300=false;return{cur:'m12',L:'tr',won:{},save:{m12:b},pick:null}},0,async(tap,msg)=>{await tap('#scene [data-drag="dev:ic7300"]');await tap('#t-dr');return msg()},/yenisi/);
const LO='mx62.low',HI='mx62.high';
// mission 12 fully wired through the switch, both radios already counted as on air (TA3HX's case): a burnt radio blocks the win, a healthy one does not
const m12=dead=>{const b=m12start();b.place.ant='cpvu8';b.place.acc='cx';b.sw={cx:'p1'};b.flags={tx_ic705:true,tx_ic7300:true};b.dead=dead?{ic7300:true}:{};if(dead)b.on.ic7300=false;
 for(const[c,x,y]of[['jbp','ic705.ant','cx.p1'],['jpp2','ic7300.ant','cx.p2'],['feed','cpvu8.feed','cx.com']]){b.out[c]=true;b.att[c+'.0']=x;b.att[c+'.1']=y}
 return{cur:'m12',L:'tr',won:{},save:{m12:b},pick:null}};
const won=p=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('qsor-p4')).save.m12;return'won='+!!s.won+' steps='+[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')});
await run('m12 burnt',m12,true,async(tap,msg,p)=>{await tap('[data-act="swsel"]');return won(p)},/won=false steps=ddddddd/);
await run('m12 fine',m12,false,async(tap,msg,p)=>{await tap('[data-act="swsel"]');return won(p)},/won=true/);
await run('m12 new',m12,true,async(tap,msg,p)=>{await tap('#scene [data-drag="dev:ic7300"]');await tap('#t-dr');await tap('[data-drag="item:ic7300"]');await tap('[data-tgt="slot:r2"]');
 for(const[e,k]of[['dc7300.0','ic7300.dc'],['jpp2.0','ic7300.ant']]){await tap(`[data-drag="end:${e}"]`);await tap(`[data-tgt="sock:${k}"]`)}
 await tap('[data-act="pwr:ic7300"]');const a=await won(p);await tap('[data-act="swsel"]');await tap('[data-act="tx:ic7300"]');return a+' -> '+await won(p)},/won=false .* -> won=true/);
await run('ant2 tx',sb,{acc:null,ants:two,band:'20m',links:[['feed','ic7300.ant','cpvu8.feed']]},tx,/doğrudan antene/);
await run('mux tx',sb,{acc:'mx62',ants:two,band:'20m',links:[['jpp','ic7300.ant',LO],['feed','mx62.ant','cpvu8.feed']]},tx,/SWR 1,4/);
await run('mux tune',sb,{acc:'mx62',ants:two,band:'20m',links:[['jpp','ic7300.ant',LO],['feed','mx62.ant','cpvu8.feed']]},tune,/Tune|SWR/);
await run('mux wrong',sb,{acc:'mx62',ants:two,band:'20m',links:[['jpp','ic7300.ant',HI],['feed','mx62.ant','cpvu8.feed']]},tune,/geçir|MHz/);
await run('split tx',sb,{acc:'mx62',ants:two,band:'20m',links:[['jpp','ic7300.ant','mx62.ant'],['feed',LO,'cpvu8.feed'],['feed2',HI,'gp9.feed']]},tx,/CP-VU8.*SWR 1,4/);
await run('mux idle',sb,{acc:'mx62',ants:two,band:'20m',links:[['feed','ic7300.ant','cpvu8.feed']]},tx,/doğrudan antene/);
const TL=[['jpp','ic7300.ant',LO],['jpp2','mx62.ant','atu.trx'],['feed','atu.ant','wire.feed']];
const sbT=eval('(o=>{const sb0='+sb.toString()+';const r=sb0(o);r.save.sb.place.tun="atu";return r})');
const tuneTx=async(tap,msg)=>{await tap('[data-act="tx:ic7300"]');const a=await msg();await tap('[data-act="atu:atu"]');const c=await msg();await tap('[data-act="tx:ic7300"]');return a.slice(0,40)+' | '+c.slice(0,60)+' | '+await msg()};
await run('tun+mux',sbT,{acc:'mx62',ants:{ant:'wire'},band:'20m',links:TL},tuneTx,/SWR 5,5.*SWR 1,2/);
await run('mux+tun',sbT,{acc:'mx62',ants:{ant:'wire'},band:'20m',links:[['jpp','ic7300.ant','atu.trx'],['jpp2','atu.ant',LO],['feed','mx62.ant','wire.feed']]},tuneTx,/SWR 1,2/);
await run('tun rev',sbT,{acc:'mx62',ants:{ant:'wire'},band:'20m',links:[['jpp','ic7300.ant',LO],['jpp2','mx62.ant','atu.ant'],['feed','atu.trx','wire.feed']]},async(tap,msg)=>{await tap('[data-act="atu:atu"]');return msg()},/ters/i);
await run('no cable',sb,{acc:null,ants:two,band:'20m',links:[]},tx,/Yayın yok/);
await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
