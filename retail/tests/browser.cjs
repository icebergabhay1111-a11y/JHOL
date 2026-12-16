const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.THREADIQ_PLAYWRIGHT || 'playwright');

(async()=>{
  const server=process.env.THREADIQ_BASE_URL ? null : spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'0'},windowsHide:true});
  let browser;
  try {
    const base=process.env.THREADIQ_BASE_URL || await new Promise((resolve,reject)=>{
      server.stdout.once('data',data=>resolve(String(data).trim().split(' ').pop().replace('localhost','127.0.0.1')));
      server.once('error',reject);
      server.once('exit',code=>reject(new Error('Server exited: '+code)));
    });
    browser=await chromium.launch({executablePath:process.env.THREADIQ_BROWSER,headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
    const cameraPage = await browser.newPage({ignoreHTTPSErrors:process.env.THREADIQ_LOCAL_TLS === '1'});
    await cameraPage.goto(base+'/kiosk.html');
    if (base.startsWith('https:')) {
      assert.ok(await cameraPage.evaluate(()=>window.isSecureContext));
      assert.equal(await cameraPage.locator('#video').evaluate(video=>video.srcObject),null);
      await cameraPage.getByRole('button',{name:'Start fitting'}).click();
      await cameraPage.getByRole('button',{name:'Agree and continue'}).click();
      assert.equal(await cameraPage.locator('#video').evaluate(video=>video.srcObject),null);
      await cameraPage.getByRole('button',{name:'Allow camera and scan code'}).click();
      await cameraPage.waitForFunction(()=>document.querySelector('#video').srcObject?.getVideoTracks()[0]?.readyState==='live');
      await cameraPage.getByRole('button',{name:'Stop camera'}).click();
      assert.equal(await cameraPage.locator('#video').evaluate(video=>video.srcObject),null);
      console.log('HTTPS secure context opened the browser camera with a fake device after consent and released it on Stop.');
      await cameraPage.reload();
    }
    const matrix = require('./qr-fixture.json');
    await cameraPage.evaluate(matrix=>{
      Object.defineProperty(globalThis,'BarcodeDetector',{value:undefined,configurable:true});
      navigator.mediaDevices.getUserMedia=async()=>{
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=464;
        const context=canvas.getContext('2d');
        context.fillStyle='white';
        context.fillRect(0,0,464,464);
        context.fillStyle='black';
        matrix.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)context.fillRect(32+x*18,32+y*18,18,18);}));
        return canvas.captureStream(10);
      };
    },matrix);
    await cameraPage.getByRole('button',{name:'Start fitting'}).click();
    await cameraPage.getByRole('button',{name:'Agree and continue'}).click();
    await cameraPage.getByRole('button',{name:'Allow camera and scan code'}).click();
    await cameraPage.getByRole('heading',{name:'Measure your reference tee'}).waitFor({timeout:12000});
    assert.match(await cameraPage.locator('#chosen').innerText(),/Loose Drop-Shoulder Tee/);
    assert.equal(await cameraPage.locator('#video').evaluate(video=>video.srcObject),null);
    console.log('Real QR decoder resolved a generated demo QR from a simulated camera stream and released the stream.');
    if (process.env.THREADIQ_POSE_FIXTURE) {
      const photo = require('node:fs').readFileSync(process.env.THREADIQ_POSE_FIXTURE).toString('base64');
      await cameraPage.evaluate(photo=>{
        navigator.mediaDevices.getUserMedia=async()=>{
          const image=new Image();
          image.src='data:image/jpeg;base64,'+photo;
          await image.decode();
          const canvas=document.createElement('canvas');
          canvas.width=image.width;
          canvas.height=image.height;
          const context=canvas.getContext('2d');
          context.drawImage(image,0,0);
          return canvas.captureStream(10);
        };
      },photo);
      await cameraPage.getByText('Experimental pose camera',{exact:true}).click();
      await cameraPage.getByRole('button',{name:'Allow camera and show landmarks'}).click();
      try {
        await cameraPage.waitForFunction(()=>document.querySelector('#overlay').getContext('2d')
          .getImageData(0,0,document.querySelector('#overlay').width,document.querySelector('#overlay').height)
          .data.some((value,index)=>index%4===3 && value>0),null,{timeout:30000});
      } catch (error) {
        throw new Error('Pose fixture: '+await cameraPage.locator('#camera-status').innerText(),{cause:error});
      }
      await cameraPage.getByRole('button',{name:'Stop camera'}).click();
      assert.equal(await cameraPage.locator('#video').evaluate(video=>video.srcObject),null);
      console.log('MediaPipe drew real torso landmarks from a public test image presented as a simulated camera stream.');
    }
    await cameraPage.close();
    for(const width of [375,1280]){
      const page=await browser.newPage({viewport:{width,height:900},ignoreHTTPSErrors:process.env.THREADIQ_LOCAL_TLS === '1'});
      page.setDefaultTimeout(7000);
      await page.clock.install();
      const button=name=>page.getByRole('button',{name,exact:true});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(base+'/kiosk.html');
      await button('Start fitting').click();
      await button('Agree and continue').click();
      await page.locator('#code').fill('INVALID');
      await page.locator('#code').press('Enter');
      assert.match(await page.locator('#product-status').innerText(),/Unknown/);
      await page.evaluate(()=>{
        navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Denied','NotAllowedError');};
      });
      await button('Allow camera and scan code').click();
      await page.getByText('Camera permission was denied. Continue with manual entry.',{exact:true}).waitFor();
      await button('Stop camera').click();
      await page.locator('#code').fill('');
      await page.locator('#code').pressSequentially('JHOL-TEE-B');
      await page.locator('#code').press('Enter');
      await button('Use chart example').click();
      await page.locator('#chest').fill('0x3f');
      await button('Compare sizes').click();
      assert.equal(await page.locator('#chest').getAttribute('aria-invalid'),'true');
      await page.locator('#chest').fill('63');
      await button('Compare sizes').click();
      assert.equal(await page.locator('.size').innerText(),'L');
      await page.getByText('Size rankings and score breakdown').click();
      assert.match(await page.locator('#recommendation').innerText(),/1.60/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      await button('Yes, finish').click();
      assert.equal(await page.locator('#chest').inputValue(),'');
      await page.getByRole('link',{name:'Demo dashboard'}).click();
      assert.match(await page.locator('#dashboard').innerText(),/1 yes · 0 no/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'Dashboard fits the viewport');
      await page.getByRole('link',{name:'Kiosk',exact:true}).click();
      await button('Start fitting').click();
      await button('Agree and continue').click();
      await button('Sun-Fade Boxy Tee · JHOL-TEE-A').click();
      await button('Use chart example').click();
      await page.clock.fastForward(121000);
      await page.getByRole('heading',{name:'Find your starting size.'}).waitFor();
      assert.equal(await page.locator('#chest').inputValue(),'');
      await page.goto(base+'/');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'Atelier fits the viewport');
      await page.locator('#tables summary').first().click();
      await page.locator('#chest').fill('63');
      assert.equal(await page.locator('#tables details[open]').count(),1);
      await page.goto(base+'/lab.html');
      await page.getByText('Expected L. Actual L.',{exact:false}).waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'Validation Lab fits the viewport');
      assert.deepEqual(errors,[]);
      console.log(width+'px: kiosk, keyboard scanner simulation, camera denial, scoring, dashboard, timeout reset, Atelier tables and Lab passed');
      await page.close();
    }
  } finally { await browser?.close(); server?.kill(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
