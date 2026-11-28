"""Atelier v5 checks: vector anchor integrity, responsive layout and browser interactions.
Real camera measurement accuracy is intentionally not tested or claimed here.
"""
from pathlib import Path
import re,xml.etree.ElementTree as ET,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
svg=ET.parse(root/'assets/fit-model-rig.svg').getroot()
ns={'s':'http://www.w3.org/2000/svg'}
rig=svg.find('.//s:g[@id="model-v5-rig"]',ns)
assert rig is not None
assert rig.get('data-centerline')=='280' and rig.get('data-waist-y')=='390' and rig.get('data-hip-y')=='431' and rig.get('data-floor-y')=='646'
pelvis=svg.find('.//s:g[@id="v5-trouser-rig"]',ns)
assert pelvis is not None and pelvis.get('data-waist-y')=='390' and pelvis.get('data-floor-y')=='646'
assert svg.find('.//s:path[@id="v5-leg-left"]',ns) is not None
assert svg.find('.//s:path[@id="v5-leg-right"]',ns) is not None
assert svg.find('.//s:path[@id="v5-pelvis"]',ns) is not None
for tag,y in [('waist','390'),('hip','431'),('leg','613')]:
 g=svg.find(f'.//s:g[@class="v5-guide v5-guide-{tag}"]',ns)
 assert g is not None and g.get('data-guide-y')==y
looks=svg.findall('.//s:g[@data-part="outfit"]',ns)
assert len(looks)==3 and {x.get('class').split()[-1] for x in looks}=={'look-jacket','look-knit','look-tee'}
assert all(390 <= int(x.get('data-hem-y')) <= 408 for x in looks)
print('PASS vector anchors, 3 shared-pose outfits, 3 positioned guides')
html=(root/'index.html').read_text()
for name in ['style.css','motion.css','v5.css']:
 html=html.replace(f'<link rel="stylesheet" href="{name}">','<style>\n'+(root/name).read_text()+'\n</style>')
for name in ['engine.js','scan-math.js','app.js','camera.js','motion.js','v5.js']:
 html=html.replace(f'<script src="{name}"></script>','<script>\n'+(root/name).read_text()+'\n</script>')
for asset in ['assets/wash-shirt.svg','assets/overshirt.svg']:
 value=base64.b64encode((root/asset).read_bytes()).decode('ascii')
 html=html.replace(f'src=\"{asset}\"', f'src=\"data:image/svg+xml;base64,{value}\"')
html=re.sub(r'<link[^>]*fonts.googleapis.com[^>]*>', '',html)
html=re.sub(r'<link[^>]*fonts.gstatic.com[^>]*>', '',html)
issues=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-web-security'])
 for width,height in [(1440,900),(1024,900),(768,900),(430,900),(390,844),(320,740)]:
  page=browser.new_page(viewport={'width':width,'height':height}, device_scale_factor=1)
  page.on('pageerror', lambda e:issues.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded')
  page.wait_for_timeout(150)
  assert page.locator('.motionStage').count()==1
  assert not page.evaluate('document.documentElement.scrollWidth > window.innerWidth'),f'horizontal overflow at {width}px'
  assert page.locator('#model-v5-rig').count()==1
  assert page.locator('section#fitlab').count()==1
  assert page.locator('section#camera').count()==1
  if width==1440:
   page.screenshot(path=str(root/'desktop-v5.png'),full_page=True,animations='disabled')
   page.screenshot(path=str(root/'desktop-hero-v5.png'),full_page=False,animations='disabled')
   for choice in ['knit','tee','jacket']:
    page.locator(f'.lookBtn[data-look="{choice}"]').click()
    assert page.locator('.motionStage').get_attribute('data-look')==choice
   for focus in ['hip','leg','none','waist']:
    page.locator(f'.v5-focus-btn[data-focus="{focus}"]').click()
    assert page.locator('.motionStage').get_attribute('data-focus')==focus
    assert page.locator(f'.v5-focus-btn[data-focus="{focus}"]').get_attribute('aria-pressed')=='true'
   page.locator('#washMotionRange').fill('80')
   assert page.locator('#washMotionValue').inner_text()=='80%'
   page.locator('button.nav[data-page="fitlab"]').click()
   assert page.locator('#fitlab').evaluate('(e)=>e.classList.contains("active")')
   page.locator('button.nav[data-page="camera"]').click()
   assert page.locator('#camera').evaluate('(e)=>e.classList.contains("active")')
  if width==390:
   page.screenshot(path=str(root/'mobile-v5.png'),full_page=True,animations='disabled')
   page.screenshot(path=str(root/'mobile-hero-v5.png'),full_page=False,animations='disabled')
  page.close()
  print(f'PASS responsive viewport {width} × {height}')
 browser.close()
assert not issues, issues
print('PASS interactions: outfit switches, vector guides, wash slider, section navigation')
print('PASS no browser JavaScript exceptions')
print('NOTE: these are simulated browser checks, NOT physical camera validation')