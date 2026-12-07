"""Rebuild local web derivatives from the untouched client folder. Requires Pillow."""
import json,re,shutil
from pathlib import Path
from PIL import Image,ImageOps
root=Path('SANVERA CATALOGUE')
out=Path('public/house')
out.mkdir(exist_ok=True)
groups='Showers|Mixers|Faucets|Kitchen|Bath fillers|Bathtubs|Basins|Mirrors|Toilets|Public areas|Accessories|Drainage'.split('|')
def group(n):
 return groups[next(i for end,i in [(50,0),(74,1),(94,2),(96,3),(100,2),(108,4),(112,2),(116,0),(126,5),(132,6),(134,7),(138,8),(142,9),(164,10),(172,0),(178,10),(182,7),(190,11)] if n<=end)]
def web(p,name,size=1600,thumb=False):
 dest=out/(name+'.webp')
 if not dest.exists():
  im=ImageOps.exif_transpose(Image.open(p))
  im.thumbnail((size,size),Image.Resampling.LANCZOS)
  im.save(dest,quality=90)
 if thumb: web(dest,name+'-sm',440)
 return name
photos={'arrival':None,'ritual':'661 Rendering.jpg','stone':'5061 Renderings.png','detail':'_DSC0961.jpg','craft':'1.jpg','spray':'Capture00362.JPG','hand':'4.jpg','wall':'663 Rendering.jpg','suite':'3030-2.jpg','garden':'2019_03_27_002699.jpg','kitchen':'Public Area Rendering .jpg','metal':'_DSC4518.jpg','shadow':'665Rendering.jpg','bath':'2055_img1.jpg','basin':'6401MB (10).jpg','rain':'666 Rendering.jpg','hardware':'87 Series .jpg'}
files=sorted(p for p in root.rglob('*') if p.is_file())
for name,src in photos.items():
 if src:web(next(p for p in files if p.name.strip()==src),name,2000)
records={};audit={str(p.relative_to(root)):'unassigned' for p in files}
for p in files:
 folder=p.relative_to(root).parts[0];n=int(folder[:3]);s=p.stem.strip()
 if n==5 or re.search(r'rough|render|in-wall|Series|^2019_|^2022-',s,re.I):continue
 s=s.replace('66804-A','66804A').replace('3002mb','3002').replace('8909M','8909').replace('3007-1CP','3007-1').replace('3008CP','3008CP')
 m=re.match(r'([0-9]{3,5}(?:-\d{1,2})?(?:CP|[ABCGS])?|CXF011|DL\d+|XSQ\d+|SD\d+|B150-80|S-\d+|T-598|30×30)(?!\d)',s,re.I)
 if not m or re.match('^(47a264|666406|01412|6401MB)',s):continue
 code=m[1]
 if code in ['667','668','672','0583']:continue
 if s.startswith('5008-2-Function'):code='5008'
 if s.startswith(('66909','66912')):code=s[:5]
 if code.lower().endswith(('cp','mb')) and code!='3008CP':code=code[:-2]
 if code in ['66101','66102','66901','66902','66903','66909','66912','2230','306','5148','665','2233-2'] or s.startswith(('66903','2230Long','306Hand')):code=re.match(r'\d+(?:-\d+)?',s)[0]
 if n==23 and code!='5097':continue
 if n==35 and not s.startswith('5061'):continue
 if n==39 and not s.startswith('5148'):continue
 if n==113 and code=='1024':continue
 if n==179 and code in ['1015','1066']:continue
 if n==165 and 'hand shower' in s.lower():suffix='-hand'
 elif n==39 and 'panel' in s.lower():suffix='-panel'
 else:suffix=''
 key=f'{n}-{code.lower()}{suffix}'
 family=folder[8:].strip().replace('Accessories89','Accessories 89')
 if p.parent.name.startswith('147'):family='Bathroom Accessories 82'
 title={117:'Freestanding bath',129:'Ceramic basin',127:'Pedestal sink',133:'Smart mirror',135:'Toilet',101:'Bath filler',95:'Kitchen faucet',89:'Basin faucet',35:'Rain shower set',33:'Five-function panel',39:'Shower panel' if suffix else 'Rain shower head',165:'Hand shower' if suffix else 'Shower head',179:'Makeup mirror',187:'Floor drain',183:'Drain assembly'}.get(n,family)
 if n in [51,55,59,63,67,71,75,79,83,85]:
  title={'01':'Basin mixer','02':'Tall basin mixer','03':'Wall mixer'}.get(code[3:],'Series '+code[:3]+' fitting')
 # Descriptive labels reviewed against the source contact sheets.
 if n==33:title='Concealed control panel'
 if n==43:title='Concealed shower controls' if code!='5105' else 'Concealed shower set'
 if n==109 and code=='0336':title='Rough-in valve'
 if n==179 and code.startswith('4'):title='Grab bar'
 if n==135 and code in ['16012','16014']:title='Toilet controls'
 if n==165:
  if code in ['401','402','403','404']:title='Shower arm'
  if code in ['S-14','S-19','S-23']:title='Shower rail'
  if code in ['1024','304','SD010','SD011','T-598']:title='Hand shower'
  if code=='B150-80':title='Shower holder'
 if n in [51,55,59,63,67,71,75,83] and code[3:5] in ['05','06','07','08','09']:title='Shower fitting'
 if n in [51,55,71,79] and code[3:] in ['04','04A']:title='Deck mixer'
 if n==139 and code in ['5018','5028','5038','5048','5058','5068','5078']:title='Public area faucet'
 if n in [151,155,159,161,163,143]:
  title={'01':'Towel rail','02':'Towel rail','03':'Towel rail','04':'Towel shelf','05':'Towel shelf','06':'Towel holder','08':'Paper holder','09':'Toilet brush','13':'Robe hook'}.get(code.split('-')[0][-2:],title)
  if n==143:title='Bathroom accessory'
  if code=='89306':title='Towel ring'
 if code=='5008':title='Two-function concealed shower set'
 if code=='5097':title='Concealed shower set'
 if code=='66101':title='Low spout basin mixer'
 if code=='66102':title='Tall spout basin mixer'
 if code=='3004' or code in ['3005','3012']:title='Pull-out kitchen faucet'
 if code.startswith('82') and n==143:family=title='Bathroom accessories 82'
 rec=records.setdefault(key,dict(id=key,code=code,group=group(n),family=family,pages=folder[:7],name=title,images=[],docs=[],finishes=[],sources=[]))
 if title=='Grab bar':rec['group']='Accessories'
 rec['sources'].append(p)
result=[]
for key,r in records.items():
 paths=r.pop('sources')
 drawings=[p for p in paths if p.suffix.lower()=='.pdf' or 'SIZE (' in p.name]
 images=sorted((p for p in paths if p not in drawings),key=lambda p:(len(p.stem),p.name))
 if not images:continue

 if key in ['135-16012','135-16014']:r['name']='Toilet and controls'
 for i,p in enumerate(images):
  name=web(p,key+'-'+str(i),1800,True)
  r['images'].append(name)
  if r['code']=='5097':r['finishes'].append([p.stem.split('-')[-1].strip().title(),name])
  if r['code']=='2245-1':r['finishes'].append([p.stem.split('_')[-1].strip(),name])
  if r['code']=='66705A':r['finishes'].append(['Chrome',name])
  audit[str(p.relative_to(root))]=name
 for i,p in enumerate(drawings):
  dest=key+'-drawing'+str(i)+p.suffix.lower()
  if not (out/dest).exists():shutil.copyfile(p,out/dest)
  r['docs'].append(dest);audit[str(p.relative_to(root))]=dest
 result.append(r)
Path('src/flagship/catalogue.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
Path('audit/inventory.json').write_text(json.dumps(audit,ensure_ascii=False,indent=1),encoding='utf8')
print(len(result),sum(len(r['docs']) for r in result),sum(len(r['images']) for r in result))
