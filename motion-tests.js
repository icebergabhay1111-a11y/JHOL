/* Lightweight DOM simulation for Motion Studio control logic. No camera required. */
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
class ClassList { constructor(){this.tags=new Set()} add(s){this.tags.add(s)} remove(s){this.tags.delete(s)} toggle(s,add){if(add===undefined)add=!this.tags.has(s);add?this.tags.add(s):this.tags.delete(s)} contains(s){return this.tags.has(s)} }
function element(id){return {id,dataset:{},style:{properties:{},setProperty(k,v){this.properties[k]=v}},classList:new ClassList(),attributes:{},listeners:{},textContent:'',value:'0',title:'',addEventListener(event,fn){this.listeners[event]=fn},setAttribute(k,v){this.attributes[k]=v},closest(){return {classList:{contains:()=>true}}}}}
const ids=['washMotionRange','motionToggle','motionToggleIcon','motionToggleLabel','lookProgress','lookIndex','lookName','lookFabric','washGarmentTransform','washMotionValue','washMotionWidth','washMotionLength'];
const els=Object.fromEntries(ids.map(id=>[id,element(id)]));
els.washMotionRange.value='0';
const stage=element('stage');stage.dataset.look='jacket';
const lookBtns=['jacket','knit','tee'].map(id=>{let el=element(id);el.dataset.look=id;return el});
const doc={hidden:false,querySelector(sel){if(sel==='.motionStage')return stage;if(sel==='#washMotionRange')return els.washMotionRange;return null},querySelectorAll(sel){return sel==='.lookBtn'?lookBtns:[]},getElementById(id){return els[id]},addEventListener(){},documentElement:{classList:new ClassList()}};
const win={matchMedia(){return {matches:true}},ThreadIQMotion:null};
const ctx={document:doc,window:win,cancelAnimationFrame(){}};vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'motion.js'),'utf8'),ctx);
assert.equal(stage.dataset.look,'jacket');
win.ThreadIQMotion.showLook(1);assert.equal(stage.dataset.look,'knit');assert.equal(els.lookName.textContent,'The studio knit');
assert.equal(lookBtns[1].attributes['aria-pressed'],'true');assert.equal(lookBtns[0].attributes['aria-pressed'],'false');
lookBtns[2].listeners.click();assert.equal(stage.dataset.look,'tee');
els.washMotionRange.value='100';els.washMotionRange.listeners.input();
assert.equal(els.washMotionWidth.textContent,'−3.5%');assert.equal(els.washMotionLength.textContent,'−2.2%');
assert.equal(els.washMotionValue.textContent,'100%');
assert.equal(els.washGarmentTransform.style.transform,'scale(0.9650, 0.9780)');
win.ThreadIQMotion.setWashProgress(43);assert.equal(els.washMotionValue.textContent,'43%');
assert.equal(els.washMotionWidth.textContent,'−1.5%');
assert.equal(els.motionToggle.disabled,true);
assert.equal(els.motionToggleLabel.textContent,'Reduced motion');
assert.equal(stage.dataset.paused,'true');
win.ThreadIQMotion.dispose();
console.log('Passed 12 ThreadIQ Motion Studio control assertions');