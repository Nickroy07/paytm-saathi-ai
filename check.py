from pathlib import Path
from playwright.sync_api import sync_playwright
import os
from tempfile import TemporaryDirectory
if __name__=="__main__":
 with sync_playwright() as p, TemporaryDirectory() as temp:
  b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-features=AccessibilityService','--disable-renderer-accessibility'])
  for w in [390,1360,320]:
   t=b.new_page(offline=True,viewport={'width':w,'height':885})
   t.set_default_timeout(2300)
   err=[];network=[]
   t.on("pageerror",lambda e:err.append(str(e)))
   t.on("request",lambda r:network.append(r.url) if not r.url.startswith(('file:','data:')) else None)
   t.goto((Path(__file__).parent / 'docs' / 'index.html').resolve().as_uri())
   def tap(sel): t.locator(sel).click()
   def click(i):tap('[data-i="'+str(i)+'"]')
   def check():
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,t.inner_text('h1'))
    assert not err,err
    assert not network,network
   def shot(name):
    if os.environ.get('SHOTS'): t.screenshot(path='../'+name+str(w)+'.png',full_page=True)
   shot('home')
   for lang in range(3):
    t.select_option('#lang',str(lang))
    for ix,expected in enumerate(['access','direction']):
     tap('#compare');check()
     tap('[data-path="'+str(ix)+'"]')
     assert t.evaluate('order[0]')==expected
     tap('#reset')
    for i,route in enumerate(['access','direction','unsure']):
     check();click(0)
     if i==0 and lang==0:shot('why')
     for password in ['1246','example@bank','१२३४']:
      t.fill('#txt',password); assert t.input_value('#txt')=='' and t.is_disabled('#go')
     tap('[data-eg="'+str(i)+'"]');tap('#go');check()
     assert t.evaluate('order[0]')==route,(lang,i,t.inner_text('h1'))
     if lang==0 and i<2:shot('route'+str(i))
     if lang==2 and i==1:shot('marathi')
     for ans in [[1,0,0][i],1,0,1,1,0]:
      click(ans);check();tap('#go')
     assert '2 / 2' in t.inner_text('#panel')
     tap('#go')
    click(1);tap('[data-eg="1"]');tap('#go')
    for ans in [1,1,0,0,1,1,0,0,0,1]:
     click(ans);check();tap('#go')
    assert '0 / 2' in t.inner_text('#panel')
    tap('#go')
   t.select_option('#lang','0');click(0);t.fill('#txt','abhi pin bhul gaya');tap('#go');assert t.evaluate('order[0]')=='access'
   tap('#reset'); click(0); t.fill('#txt','Mera PIN set hi nahi hua');tap('#go')
   tap('summary');check()
   assert t.evaluate('trace')==['unsure','access','access']
   shot('compare')
   tap('#reset');tap('#listen');check()
   print('Passed',w,'px','voice fallback' if t.inner_text('#speechmsg') else 'speech request','no web requests')
   t.close()
  b.close()
