"""Validate web assets and render the featured drawing. Requires Pillow and pypdfium2."""
from pathlib import Path
import json
from PIL import Image
import pypdfium2 as pdf
items=json.loads(Path('src/flagship/catalogue.json').read_text(encoding='utf8'))
root=Path('public/house')
assert len(items)==len(set(i['id'] for i in items))
counts={'products':len(items),'images':0,'pdf':0,'drawing_images':0,'pages':0,'with_drawings':0}
for item in items:
 assert item['images'] and all(v in item['images'] for _,v in item['finishes'])
 counts['with_drawings']+=bool(item['docs'])
 for name in item['images']:
  counts['images']+=1
  for suffix in ['.webp','-sm.webp']:
   with Image.open(root/(name+suffix)) as im:im.load()
 for name in item['docs']:
  if name.endswith('.pdf'):
   with pdf.PdfDocument(root/name) as doc:
    assert len(doc)>0
    counts['pdf']+=1
    counts['pages']+=len(doc)
    if item['code']=='66101':
     page=doc[0]
     page.render(scale=1600/max(page.get_size())).to_pil().save(root/'drawing.webp',quality=95)
  else:
   with Image.open(root/name) as im:im.verify()
   counts['drawing_images']+=1
print(counts)
Path('audit/catalogue-check.json').write_text(json.dumps(counts,indent=2))

