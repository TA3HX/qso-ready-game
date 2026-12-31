"""ShackVault 2.2 -> 16 corrections from maker manuals. Run in shackvault/: python p1_22p.py
verified:true only where the manual PDF itself was read; values seen only in excerpts stay verified:false."""
import json
rec=json.load(open('out/ShackVault.json',encoding='utf-8')); D={r['id']:r for r in rec}
RD='read 2026-12-31'; EX='seen in excerpts of the manual on 2026-12-31; the page itself was not read'
def menu(i,k): return next(m for m in D[i]['menu'] if m['id']==k)
MOD=['MIC','ACC','MIC,ACC','USB','MIC,USB','LAN']
# IC-7300MK2, IC-7610, IC-9700 menus
m=menu('icom-ic-7300mk2','data_mod'); m.update(default='USB',verified=False,src='Icom IC-7300MK2 Basic Manual, DATA MOD (Default: USB); '+EX,verify='Default from an excerpt; the option names are assumed from the IC-7300.')
for i,g,usb,lab in (('icom-ic-7610','Icom IC-7610 CI-V Reference Guide (2021)','USB1','DATA1 MOD'),('icom-ic-9700','Icom IC-9700 CI-V Reference Guide','USB','DATA MOD')):
    n=i[5:].upper()
    m=menu(i,'data_mod'); m.update(label=lab,path='SET > Connectors > MOD Input > '+lab,options=MOD,default='ACC',verified=False,
      src=f'{g}, {RD} (item name and options); {n} Basic Manual (Default: ACC)',verify='The options were read in the guide; the default was '+EX+'.')
    m=menu(i,'usb_send'); m.update(options=['OFF']+[f'{usb}({p}) {s}' for p in 'AB' for s in ('DTR','RTS')],default='OFF',verified=False,
      path='SET > Connectors > USB SEND/Keying > USB SEND',
      src=f'{g}, {RD} (item name and options); {n} Basic Manual (Default: OFF)',verify='The options were read in the guide; the default was '+EX+'.')
# mobiles
S='Icom IC-2730A/IC-2730E Instruction Manual (Oct 2024)'
D['icom-ic-2730a']['power_in'].update(tx_a_max=13,rx_a=1.2,psu_min_a=15,verified=True,src=S+', specifications (13.8 V DC ±15%; transmit 13.0 A maximum, standby 1.2 A, maximum audio 1.8 A) and installation (source of at least 15 A), '+RD)
D['icom-ic-2730a']['power_in'].pop('verify',None)
D['yaesu-ftm-300dr']['power_in'].update(tx_a_max=11,rx_a=0.5,psu_min_a=15,verified=False,src='Yaesu FTM-300DR/DE Operating Manual (receive 0.5 A; 11 A at 50 W on 144 and 430 MHz; external supply of 15 A or more)',verify='The figures were '+EX+'.')
a=D['anytone-at-778uv']; S='AnyTone AT-778UV Instruction Manual'
a['tx_power_text']='25W / 15W / 5W'
a['tx_power'][0].update(levels=[25,15,5],verified=True,src=S+', specifications, p. 29, '+RD)
a['power_in'].update(psu_min_a=12,src=S+', 3.2.2 (recommended supply capacity 12 A), '+RD+'; transmit and receive current are approximate values for a 25 W mobile',verify='Transmit and receive current are approximate; the manual gives only the supply capacity.')
S='Kenwood TM-V71A/E Instruction Manual'
c=D['kenwood-tm-v71a']['controls'][0]; c.update(kind='push',note='Push to switch on; push again to switch off.',src=S+', p. 14 (Switching the Power ON/OFF), '+RD,verify='The on/off behaviour was read in the manual; the key position is approximate.')
k=D['kenwood-pg-20']; k['model']='DC power cable (supplied with TM-V71A)'
k['cable'].update(fuse_a=20,src=S+', supplied accessories (DC power cable with 20 A fuses) and p. 96 fuse table, '+RD,verify='The fuse was read in the manual; connector shape and length are assumed. The record id keeps the old name: PG-20 is a separate 7 m optional cable.')
k['cable']['src']=S+', supplied accessories and fuse table (DC power cable, 20 A fuses), '+RD
D['icom-ic-7610-dc']['cable'].update(fuse_a=30,src='Icom IC-7610 Basic Manual (DC power cable fuse 32 V 30 A)',verify='The fuse rating was '+EX+'; connector shape and length are assumed.')
r=D['diamond-cx-210a']['rf']; r['max_w_by_mhz']=[[30,1500],[150,1000],[500,500],[1000,250]]
r['src']='Universal Radio and DX Engineering CX-210A pages, '+RD+' (CW power per frequency range); Walcott Radio (DC-1000 MHz, SO-239, insertion loss, isolation, size)'
r['verify']='Seller pages, not a Diamond data sheet. max_w is the figure up to 30 MHz; max_w_by_mhz lists [up to MHz, W]. How the unused port is terminated is not stated.'
json.dump(rec,open('out/ShackVault.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=2)
t=json.load(open('out/ShackVault.taxonomy.json',encoding='utf-8')); s=t['schema_2_2']
(s['fields'] if isinstance(s.get('fields'),dict) else s)['rf.max_w_by_mhz']='Array of [up to MHz, W]. Power limit per frequency range, where the source gives one.'
json.dump(t,open('out/ShackVault.taxonomy.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a',encoding='utf-8',newline='\n').write('''
## 2.2 Kılavuzlardan 16 düzeltme (p1_22p.py)

- IC-7300MK2 DATA MOD varsayılanı USB. IC-7610 DATA1 MOD ve IC-9700 DATA MOD varsayılanı ACC; IC-9700'de öğenin adı DATA MOD. İki telsizde MOD seçeneklerine MIC,USB ve LAN eklendi, USB SEND seçenekleri (A) ve (B) portları için ayrı DTR/RTS oldu.
- IC-2730A 13 A / 1,2 A, güç kaynağı en az 15 A. FTM-300DR 11 A / 0,5 A, güç kaynağı en az 15 A. AT-778UV 25/15/5 W, güç kaynağı 12 A.
- TM-V71A tek basışla kapanır. Telsizle gelen DC kablosu PG-20 değil (PG-20 ayrı satılan 7 m kablo); kayıt kimliği değişmedi. IC-7610 DC kablo sigortası 30 A.
- CX-210A gücü frekansa göre: `rf.max_w_by_mhz` (yeni alan).
- `verified:true` yalnız kılavuzun kendisinde okunan değerlerde: IC-2730A akımları, AT-778UV güç kademeleri. Alıntıdan görülenler `verified:false`.
''')
