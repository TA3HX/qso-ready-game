"""ShackVault 2.2 -> IC-2730A and FTM-300DR power key: hold to switch on as well as off. Run in shackvault/: python p1_22q.py"""
import json
rec=json.load(open('out/ShackVault.json',encoding='utf-8')); D={r['id']:r for r in rec}
D['icom-ic-2730a']['controls'][0].update(note='Hold down for 1 second to switch on or off.',src='Icom IC-2730A/IC-2730E Instruction Manual (Oct 2024), panel description ("Hold down for 1 second to turn power ON or OFF"), read 2026-12-31',verify='The on/off behaviour was read in the manual; the key position is approximate.')
D['yaesu-ftm-300dr']['controls'][0].update(note='Press and hold to switch on or off.',src='Yaesu FTM-300DR/DE Operating Manual (press and hold the Power (Lock) switch to turn ON, again to turn OFF)',verify='Seen in excerpts of the manual on 2026-12-31; the page itself was not read. The hold time is not stated there: the game uses 1 s. Key position approximate.')
json.dump(rec,open('out/ShackVault.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a',encoding='utf-8',newline='\n').write('''
## 2.2 IC-2730A ve FTM-300DR güç tuşu (p1_22q.py)

- İki telsiz de basılı tutarak açılıp kapanıyor. IC-2730A: 1 sn (kılavuzda okundu). FTM-300DR: kılavuz alıntısı, süre yazmıyor (`verified:false`; oyunda 1 sn).
''')
