// Values corrected from the manuals: menus and defaults, option names in old saves, power key, texts
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync(__dirname+'/../qsoready/qso-ready.html','utf8');
const errs=[],ok=(c,n)=>{if(!c){errs.push(n);console.log('BAD',n)}};
const page=async(init)=>{const p=await b.newPage({viewport:{width:1240,height:900}});p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__qsorDrw={'*':true}});if(init)await p.addInitScript(init);
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');await p.waitForTimeout(200);return p};
const pc=async(rk,menu,ptt)=>{const A=await page();const j=await A.evaluate(([rk,menu,ptt])=>{const g=gunBench(rk);if(menu)g.menu={[rk]:menu};if(ptt){g.pc.ptt=ptt;g.pc.pport=g.pc.port}return JSON.stringify({cur:'m5',L:'tr',won:{},save:{m5:{...g,flags:{},meta:{}}}})},[rk,menu,ptt]);await A.close();
 const p=await page(`localStorage.setItem('qsor-p4',${JSON.stringify(j)})`);const o=await p.evaluate(()=>{const P=ev().pc;return{cat:P.cat,tx:P.txAud,key:P.key,mn:P.mn}});await p.close();return o};
let n=0;const T=async(name,args,want)=>{const o=await pc(...args);n++;for(const k in want)ok((k in o?o[k]:o.mn[k])===want[k],name+' '+k+' '+JSON.stringify(o))};
await T('mk2 factory',['mk2',{}],{cat:true,tx:true,data_mod:'USB'});
await T('7300 factory',['ic7300',{}],{tx:false,data_mod:'ACC'});
await T('7610 factory',['ic7610',{}],{tx:false,data_mod:'ACC',usb_send:'OFF'});
await T('7610 MIC,USB',['ic7610',{data_mod:'MIC,USB'}],{tx:true});
await T('7610 LAN',['ic7610',{data_mod:'LAN'}],{tx:false});
await T('7610 RTS A',['ic7610',{data_mod:'USB',usb_send:'USB1(A) RTS'},'RTS'],{key:true});
await T('7610 RTS on B',['ic7610',{data_mod:'USB',usb_send:'USB1(B) RTS'},'RTS'],{key:false});
await T('7610 DTR/RTS mix',['ic7610',{data_mod:'USB',usb_send:'USB1(A) DTR'},'RTS'],{key:false});
await T('7610 old save',['ic7610',{data_mod:'USB',usb_send:'RTS'},'RTS'],{key:true,usb_send:'USB1(A) RTS'});
await T('9700 old save',['ic9700',{data_mod:'USB',usb_send:'DTR'},'DTR'],{key:true,usb_send:'USB(A) DTR',data_mod:'USB'});
await T('7300 RTS',['ic7300',{data_mod:'USB',usb_send:'RTS'},'RTS'],{key:true});
const p=await page(`localStorage.setItem('qsor-p4',JSON.stringify({cur:'m7',L:'en',won:{},save:{}}))`);
const on=()=>p.evaluate(()=>!!((JSON.parse(localStorage.getItem('qsor-p4')).save.m7||{}).on||{}).v71a);
const press=async()=>{await p.locator('[data-act="pwr:v71a"]').first().click({delay:60});await p.waitForTimeout(150);return on()};
await p.locator('button[data-v="front"]').first().click().catch(()=>{});
const s0=await on(),s1=await press(),s2=await press();console.log('v71a power',s0,s1,s2);ok(s1!==s0&&s2===s0,'v71a one press each way');
const cx=await p.evaluate(()=>itemDesc0('cx'));ok(/≤500 MHz 500 W/.test(cx),'cx text '+cx);await p.close();
// IC-2730A and FTM-300DR: a short press changes nothing (and says to hold), holding 1 s switches both ways
for(const rk of ['ic2730','ftm300']){const p=await page(`if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m3',L:'en',won:{},save:{},pick:{r:'${rk}',a:'gp9'}}))`);
 const on=()=>p.evaluate(rk=>!!((JSON.parse(localStorage.getItem('qsor-p4')).save.m3||{}).on||{})[rk],rk),msg=()=>p.evaluate(()=>document.getElementById('msg').textContent);
 await p.locator('button[data-v="front"]').first().click().catch(()=>{});
 const press=async ms=>{const l=p.locator(`[data-act="pwr:${rk}"]`).first();await l.scrollIntoViewIfNeeded();const q=await l.boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(150);return on()};
 if(!await press(1400))await press(1400);// start from on
 const a=[await press(60)],m1=await msg();a.push(await press(1400));a.push(await press(60));const m2=await msg();a.push(await press(1400));
 console.log(rk,'short/hold/short/hold',a.join(' '));ok(a.join()==='true,false,false,true',rk+' '+a);ok(/hold/i.test(m1)&&/hold/i.test(m2),rk+' hint '+m1+' | '+m2);await p.close()}
// the values the page embeds
const js=html.slice(html.indexOf('const CAT=')+10),C=JSON.parse(js.slice(0,js.indexOf(';\n'))).dev,q=k=>{const w=C[k].power_in;return[w.tx_a_max,w.rx_a,w.psu_min_a].join('/')};
const v={ic:q('icom-ic-2730a'),ft:q('yaesu-ftm-300dr'),at:q('anytone-at-778uv'),cab:C['kenwood-pg-20'].model,fu:C['icom-ic-7610-dc'].cable.fuse_a,l97:C['icom-ic-9700'].menu.find(m=>m.id==='data_mod').label};
const W={ic:'13/1.2/15',ft:'11/0.5/15',at:'8/0.8/12',cab:'DC power cable (supplied with TM-V71A)',fu:30,l97:'DATA MOD'};for(const k in W)ok(v[k]===W[k],k+' '+v[k]);
console.log('values',n,'benches errs',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
