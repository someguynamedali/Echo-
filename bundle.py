from pathlib import Path
import re
p=Path(__file__).resolve().parent/'nova/assets'
s=(p/'index.html').read_text()
s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(p/m[1]).read_text()+'</style>',s)
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(p/m[1]).read_text().replace('</script>',r'<\/script>')+'\n</script>',s)
(p.parent.parent/'ECHO-2.1.html').write_text(s+'\n<!--\n'+(p.parent/'fonts/OFL.txt').read_text()+'\n-->')
