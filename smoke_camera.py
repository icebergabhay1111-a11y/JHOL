"""End-to-end browser test with FAKE media + FAKE pose inference. Does not validate real model accuracy."""
from playwright.sync_api import sync_playwright
import time,base64
from pathlib import Path
ROOT=Path(__file__).resolve().parent
PORT=8765
FAKE_MODULE=r'''
export const FilesetResolver={forVisionTasks:async()=>({})};
export const PoseLandmarker={createFromOptions:async()=>({detectForVideo:()=>{
  const kind=globalThis.__mockView||'front';
  const width=100,height=200,arr=new Float32Array(width*height);
  for(let y=12;y<189;y++){
    let w=y<52?12:y<87?(kind==='front'?38:25):y<110?(kind==='front'?32:23):y<141?(kind==='front'?40:30):23;
    for(let x=Math.round(50-w/2);x<=Math.round(50+w/2);x++)arr[y*width+x]=.99;
  }
  const landmarks=Array.from({length:33},()=>({x:.5,y:.5,visibility:.95}));
  landmarks[11]={x:.4,y:.29,visibility:.95};landmarks[12]={x:.6,y:.29,visibility:.95};landmarks[23]={x:.46,y:.59,visibility:.95};landmarks[24]={x:.54,y:.59,visibility:.95};
  for(const id of [27,28,29,30])landmarks[id]={x:.5,y:.85,visibility:.95};
  return {landmarks:[landmarks],segmentationMasks:[{width,height,getAsFloat32Array:()=>arr,close:()=>{}}]};
}})};
'''
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
        context=browser.new_context(viewport={'width':1420,'height':900})
        page=context.new_page();errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        html=(ROOT/'index.html').read_text()
        for script in ['<script src="engine.js"></script>','<script src="scan-math.js"></script>','<script src="app.js"></script>','<script src="camera.js"></script>']:
            html=html.replace(script,'')
        page.set_content(html)
        page.add_style_tag(path=str(ROOT/'style.css'))
        page.add_script_tag(path=str(ROOT/'engine.js'))
        page.add_script_tag(path=str(ROOT/'scan-math.js'))
        page.add_script_tag(path=str(ROOT/'app.js'))
        data_url='data:text/javascript;base64,'+base64.b64encode(FAKE_MODULE.encode()).decode()
        app=(ROOT/'camera.js').read_text().replace('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs',data_url)
        page.add_script_tag(content=app)
        page.evaluate("""() => {
          const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
          const ctx=canvas.getContext('2d');ctx.fillStyle='darkslategray';ctx.fillRect(0,0,1280,720);setInterval(()=>{ctx.fillRect(0,0,1280,720)},60);
          Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>canvas.captureStream(15)}});
        }""")
        page.locator('[data-page="camera"]').click()
        page.locator('#referenceHeight').fill('170')
        page.locator('#cameraConsent').check()
        page.locator('#startCamera').click()
        try:page.wait_for_function("document.querySelector('#captureFront').disabled===false",timeout=7000)
        except Exception as err:
            print('MESSAGE:',page.locator('#cameraMsg').inner_text())
            print('GUIDANCE:',page.locator('#poseGuidance').inner_text())
            print('BADGE:',page.locator('#scanLiveBadge').inner_text())
            print('ERRORS:',errors)
            raise err
        assert 'Body outline' in page.locator('#scanLiveBadge').inner_text()
        page.locator('#captureFront').click()
        assert 'Captured' in page.locator('#frontCaptureStatus').inner_text()
        page.evaluate("window.__mockView='side'")
        page.wait_for_timeout(500)
        page.locator('#captureSide').click()
        assert 'Experimental ellipse' in page.locator('#scanOutput').inner_text()
        page.screenshot(path=str(ROOT/'camera-preview.png'),full_page=True)
        assert page.locator('#sendToFit').is_disabled()
        page.locator('#confirmEstimate').check()
        page.locator('#sendToFit').click()
        assert page.locator('#fitlab').get_attribute('class').find('active')!=-1
        chest=float(page.locator('#chest').input_value());assert 70<=chest<=130,chest
        page.locator('#runFit').click()
        assert page.locator('#chosenSize').inner_text() not in ('—','')
        page.locator('[data-page="reports"]').click()
        assert 'Experimental camera' in page.locator('#reportOutput').inner_text()
        assert page.locator('#camVideo').is_hidden()
        assert not errors,errors
        print('Browser: camera permission, mocked on-device pose AI, two captures, transfer, fit report: PASS')
        print('Example camera-derived outline:',chest,'cm; these are synthetic test values, not real measurements')
        browser.close()
finally: pass