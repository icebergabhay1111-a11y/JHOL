import {charts} from '../data/charts.js';
import {compare,fields,ranges,explain} from '../engine/match.js';
import {freshSession,identify,idleMs,sessionEvent} from '../engine/retail.js';
import {cameraControl} from './camera.js';
import {poseTask} from './pose.js';
import {record} from './metrics.js';

const get = id => document.getElementById(id);
import {fitModel} from './model.js';
const welcomeLook=fitModel(get('welcomeLook')), chosenLook=fitModel(get('chosenLook'));
welcomeLook('A',0);
const screens = ['welcome','consent','product','measure','result'];
const labels = {chest:'Chest, pit to pit',shoulder:'Shoulder, seam to seam',length:'Length, shoulder to hem'};
let state = freshSession();
let idle;
const status = message => { get('camera-status').textContent = message; };
const camera = cameraControl(get('video'),status);
function stopCamera() {
  camera.stop();
  get('camera-panel').hidden = true;
  status('');
}
function show(screen) {
  stopCamera();
  for (const id of screens) get(id).hidden = id !== screen;
  get('reset').hidden = !['product','measure','result'].includes(screen);
  const heading = get(screen).querySelector('h1,h2');
  heading.tabIndex = -1;
  heading.focus();
}
function clear(message = '') {
  clearTimeout(idle);
  state = freshSession();
  get('measurements').reset();
  get('identify').reset();
  get('recommendation').replaceChildren();
  get('chosen').textContent = '';
  get('product-status').textContent = '';
  for (const field of fields) {
    get(field+'-error').textContent = '';
    get(field).removeAttribute('aria-invalid');
  }
  show('welcome');
  get('notice').textContent = message;
}
function schedule() {
  if (state.started === null) return;
  clearTimeout(idle);
  idle = setTimeout(()=>clear('Session ended. Measurements cleared.'),idleMs);
}
document.addEventListener('pointerdown',schedule);
document.addEventListener('keydown',schedule);
document.addEventListener('input',schedule);
window.addEventListener('pagehide',()=>clear());
document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopCamera(); });
get('reset').onclick = ()=>clear('Session ended. Measurements cleared.');
get('agree').onclick = ()=>{
  state.started = performance.now();
  get('notice').textContent = '';
  show('product');
  get('code').focus();
  schedule();
};
for (const button of document.querySelectorAll('[data-next]')) button.onclick = ()=>show(button.dataset.next);
get('fullscreen').onclick = async ()=>{
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { get('notice').textContent = 'Use your browser’s full-screen command.'; }
};
document.addEventListener('fullscreenchange',()=>{
  get('fullscreen').setAttribute('aria-pressed',String(Boolean(document.fullscreenElement)));
  get('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});
function choose(code) {
  const chart = identify(code);
  if (!chart) {
    get('product-status').textContent = 'Unknown product code. Choose a garment or scan a printed ThreadIQ demo card.';
    return;
  }
  state.chart = chart;
  get('chosen').textContent = chart.brand+' · '+chart.name+' · '+chart.code;
  get('code').value = '';
  show('measure');
  chosenLook(chart.id,charts.indexOf(chart));
}
for (const chart of charts) {
  const button = document.createElement('button');
  button.textContent = chart.name+' · '+chart.code;
  button.onclick = ()=>choose(chart.code);
  get('products').append(button);
}
get('identify').onsubmit = event=>{event.preventDefault();choose(get('code').value);};
get('fields').innerHTML = fields.map(f=>`<div><label for="${f}">${labels[f]} (cm)</label><input id="${f}" inputmode="decimal" autocomplete="off" aria-describedby="${f}-error" placeholder="${ranges[f].join('–')}"><small role="alert" id="${f}-error"></small></div>`).join('');
get('example').onclick = ()=>{ for(const field of fields) get(field).value = {chest:63,shoulder:59,length:67}[field]; };
get('measurements').onsubmit = event=>{
  event.preventDefault();
  const inputs = Object.fromEntries(fields.map(f=>[f,get(f).value]));
  const {errors,result} = compare(inputs,get('fit').value,state.chart);
  for(const f of fields) {
    get(f+'-error').textContent = errors[f] || '';
    get(f).setAttribute('aria-invalid',String(Boolean(errors[f])));
  }
  if (!result) { get(Object.keys(errors)[0]).focus(); return; }
  state.result = result;
  const best = result.best[0];
  const warning = result.outside.length || best.beyondTolerance.length;
  get('recommendation').innerHTML = `<p>${state.chart.name}</p><p class="size">${result.best.map(row=>row.size).join(' / ')}</p>
    ${warning ? '<p class="warning">Use this as a starting point. Check the measurements or try on in store.</p>' : ''}
    ${result.outside.length ? '<p>Outside chart range for '+result.outside.join(', ')+'.</p>' : ''}
    <p>Published garment tolerance: ±${result.tolerance} cm. ${best.beyondTolerance.length ? 'Target difference exceeds that tolerance for '+best.beyondTolerance.join(', ')+'.' : 'Actual garment dimensions can vary.'}</p>
    <ul>${fields.map(f=>`<li>${labels[f]}: ${explain(f,best.delta[f])}</li>`).join('')}</ul>
    <p>Close alternatives: ${result.close.map(row=>row.size).join(', ') || 'None within 0.35 score points'}.</p>
    <details><summary>Size rankings and score breakdown</summary><p>Target in cm: ${fields.map(f=>f+' '+result.target[f]).join(', ')}. Rows show weighted differences. Lower scores are closer.</p>
    <table><thead><tr><th>Size</th><th>Chest</th><th>Shoulder</th><th>Length</th><th>Total</th></tr></thead><tbody>${result.ranked.map(row=>`<tr><th>${row.size}</th>${fields.map(f=>`<td>${row.parts[f].toFixed(2)}</td>`).join('')}<td>${row.score.toFixed(2)}</td></tr>`).join('')}</tbody></table></details>`;
  show('result');
};
function finish(feedback) {
  const event = sessionEvent(state,performance.now(),feedback);
  const saved = event && record(event);
  clear(saved ? 'Thank you. Measurements cleared.' : 'Measurements cleared. Dashboard totals were unavailable.');
}
for(const button of document.querySelectorAll('[data-finish]')) button.onclick = ()=>finish(button.dataset.finish);
function openCamera(message) {
  get('camera-panel').hidden = false;
  status(message);
}
get('stop').onclick = stopCamera;
get('scan').onclick = ()=>{
  openCamera('Checking barcode support…');
  camera.start(async ()=>{
    const Detector = globalThis.BarcodeDetector;
    const supported = await Detector?.getSupportedFormats().catch(()=>[]) ?? [];
    const formats = ['qr_code','code_128','code_39','ean_13','upc_a'].filter(format=>supported.includes(format));
    const detector = formats.length ? new Detector({formats}) : null;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d',{willReadFrequently:true});
    status('Hold the printed code steady in the frame.');
    return {async frame(video) {
      const native = detector ? await detector.detect(video) : [];
      if (native.length) return native.map(code=>code.rawValue);
      if (!globalThis.jsQR || !video.videoWidth) return;
      canvas.width = Math.min(480,video.videoWidth);
      canvas.height = Math.round(video.videoHeight*canvas.width/video.videoWidth);
      context.drawImage(video,0,0,canvas.width,canvas.height);
      const frame = context.getImageData(0,0,canvas.width,canvas.height);
      const qr = globalThis.jsQR(frame.data,frame.width,frame.height,{inversionAttempts:'dontInvert'});
      if (qr) return [qr.data];
    }, onFrame(codes) {
      const known = codes.find(code=>identify(code));
      if (known) choose(known);
      else status('Unknown code. Try a ThreadIQ demo card.');
    }};
  });
};
get('pose').onclick = ()=>{
  openCamera('Loading experimental pose model…');
  camera.start(async ()=>{
    const task = await poseTask(get('overlay'));
    if (!get('camera-panel').hidden) status('Face the camera with shoulders and hips in view.');
    return task;
  });
};
