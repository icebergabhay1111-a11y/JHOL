"""Static integrity checks for ThreadIQ v4 asset and DOM dependencies."""
from pathlib import Path
from bs4 import BeautifulSoup
root=Path(__file__).parent
html=BeautifulSoup((root/'index.html').read_text(encoding='utf-8'),'html.parser')
ids=[n['id'] for n in html.select('[id]')]
assert len(ids)==len(set(ids)),'duplicate HTML IDs'
for f in html.select('script[src],link[rel="stylesheet"][href],img[src]'):
    name=f.get('src',f.get('href'))
    if name and not name.startswith('http'):
        assert (root/name).is_file(),f'Missing {name}'
for name in ['.motionStage','svg .look-jacket','svg .look-knit','svg .look-tee','#washMotionRange','.washIllustration','#motionToggle','.lookBtn','#washGarmentTransform','#camVideo','#runFit']:
    assert html.select(name),f'Missing {name}'
for f in ['motion.js','motion.css','motion-plus.js','motion-plus.css','assets/fit-model.svg','assets/wash-shirt.svg']:
    assert (root/f).stat().st_size>100
print('Passed HTML DOM integrity and asset-path validation')