"""Prepare read-only historical demos, omitting browser extensions and challenge scripts."""
from pathlib import Path
import re,shutil
dest=Path('public/archive')
dest.mkdir(exist_ok=True)
banner='<a style="position:fixed;z-index:99999;bottom:12px;left:12px;background:#003f42;color:white;padding:10px;font:14px Arial" href="/experiences">← Demo archive</a>'
for name,file in [('standalone','sanvera_3d'),('editorial','SANVERA — The Art of Water')]:
 s=Path(file+'.html').read_text(encoding='utf8')
 if name=='editorial':
  s=re.sub(r'<script\b[^>]*>.*?</script>',lambda m:m[0] if 'SANVERA — front-end prototype' in m[0] else '',s,flags=re.S|re.I)
  s=re.sub(r'<iframe\b.*?</iframe>','',s,flags=re.S|re.I)
  s=re.sub(r'<form\b.*?</form>','<a href="/contact">Open current project enquiry</a>',s,flags=re.S|re.I)
  s=s.replace('./'+file+'_files/','./').replace('src="video1.mp4"','').replace('href="./css2"','')
  shutil.copyfile(Path(file+'_files/Sanvera_Type_Edited-02.png'),dest/'Sanvera_Type_Edited-02.png')
 s=re.sub(r'<form\b.*?</form>','<a href="/contact">Open current project enquiry</a>',s,flags=re.S|re.I)
 (dest/(name+'.html')).write_text(s.replace('</body>',banner+'</body>'),encoding='utf8')

