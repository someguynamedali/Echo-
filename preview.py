from playwright.sync_api import sync_playwright
import sys,os
from pathlib import Path
Path('build').mkdir(exist_ok=True)
pw=sync_playwright().start()
br=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files'])
p=br.new_page(viewport={'width':int(os.getenv('WW','960')),'height':int(os.getenv('HH','460'))},has_touch=True, is_mobile=True, device_scale_factor=1)
errors=[]
def err(e):
 if len(errors)<4:print('ERROR',e,e.stack,flush=True)
 errors.append(e)
p.on("pageerror",err)
p.on('console',lambda m: print(m.text[:120]) if m.type=='error' else None)
p.set_default_timeout(3000)
p.goto(Path(os.getenv('GAME','nova/assets/index.html')).resolve().as_uri())
ev=p.evaluate
def snap(n):
 p.wait_for_timeout(480)
 p.screenshot(path='build/'+n+'.png')
def click(t):p.get_by_text(t,exact=True).first.tap()
if __name__=='__main__':
 snap('title')
 click('Начать игру')
 p.locator('#pop .primary').tap()
 click('Проснуться')
 snap('flat')
 p.locator('#act').tap()
 snap('dlg')
 ev('if(mode==="talk")endTalk()')
 ev("openPhone('map')")
 snap('map')
 ev("resume();travel('city','home')")
 snap('city')
 ev("openPhone()")
 snap('phone')
 ev("resume();travel('college','spawn')")
 snap('college')
 ev("state('puzzle');Puzzles.open($('puzzle'),'pipes',147,resume,resume,null,()=>{})")
 snap('minigame')
 print('errors',len(errors))
 br.close()
 pw.stop()
