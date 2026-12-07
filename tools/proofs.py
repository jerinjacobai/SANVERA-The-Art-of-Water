from PIL import Image,ImageDraw
from pathlib import Path
for mobile in [True,False]:
 files=[p for p in sorted(Path('audit/screens').glob('*.jpg')) if p.name.startswith('mobile')==mobile]
 if not files:continue
 w,h,n=(183,390,6) if mobile else (360,225,3)
 out=Image.new('RGB',(n*w,((len(files)+n-1)//n)*(h+24)),'#ddd')
 for i,p in enumerate(files):
  im=Image.open(p);im.thumbnail((w,h));x=i%n*w;y=i//n*(h+24);out.paste(im,(x,y));ImageDraw.Draw(out).text((x,y+h),p.stem,fill='black')
 out.save('audit/'+('mobile' if mobile else 'desktop')+'.jpg',quality=91)
