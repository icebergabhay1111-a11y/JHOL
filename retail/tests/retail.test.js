import test from 'node:test';
import assert from 'node:assert/strict';
import {charts} from '../src/data/charts.js';
import {specimens} from '../src/data/specimens.js';
import {compare,normalize} from '../src/engine/match.js';
import {freshSession,identify,sessionEvent} from '../src/engine/retail.js';
import {cameraMessage,stopStream} from '../src/ui/camera.js';
import {record,readTotals} from '../src/ui/metrics.js';

const reference = {chest:63,shoulder:59,length:67};
test('Product identifiers support typed and scanner text and reject unknown data',()=>{
  assert.equal(identify(' jhol-tee-a\r\n '),charts[0]);
  assert.equal(identify('JHOL-TEE-C'),charts[2]);
  for (const value of ['UNKNOWN','https://example.com/JHOL-TEE-A','<img>','x'.repeat(80),null]) assert.equal(identify(value),null);
});
test('Measurement fields accept decimals and reject alternate numeric syntax',()=>{
  for(const chest of ['0x3f','6.3e1','+63','63,5','63 cm','Infinity','NaN','',29,81]){
    assert.ok(compare({...reference,chest},'Regular',charts[0]).errors.chest);
  }
  assert.equal(compare({...reference,chest:' 63.25 '},'Regular',charts[0]).result.reference.chest,63.25);
});
test('Rankings preserve weights and include warning dimensions',()=>{
  const result = compare(reference,'Regular',charts[1]).result;
  assert.deepEqual(result.outside,['length']);
  assert.deepEqual(result.best[0].beyondTolerance,['length']);
  assert.equal(result.best[0].parts.length,1.6);
  assert.ok(result.ranked.every((row,i)=>i===0 || row.score>=result.ranked[i-1].score));
});
test('Catalogue rejects unsafe labels',()=>{
  assert.throws(()=>normalize({...charts[0],rows:[{...reference,size:'<script>'}]}),/size label/);
});
test('Validation Lab specimens match independently specified expectations',()=>{
  for(const s of specimens) assert.equal(compare(s.reference,s.fit,charts.find(c=>c.id===s.id)).result.best[0].size,s.expected);
});
test('Session event omits measurements and fresh state cannot produce an event',()=>{
  const state = {...freshSession(),started:1000,chart:charts[0],result:compare(reference,'Regular',charts[0]).result};
  assert.deepEqual(sessionEvent(state,2600,'yes'),{garment:'A',sizes:['M'],durationMs:1600,feedback:'yes'});
  assert.equal(sessionEvent(freshSession(),2600,null),null);
});
test('Dashboard accumulates real duration, ties and feedback without inputs',()=>{
  const map = new Map();
  const storage = {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  record({garment:'A',sizes:['M','L'],durationMs:900,feedback:'yes'},storage);
  record({garment:'A',sizes:['M'],durationMs:500,feedback:null},storage);
  assert.deepEqual(readTotals(storage),{A:{count:2,durationMs:1400,sizes:{M:2,L:1},yes:1,no:0}});
});
test('Camera denial has a manual fallback and tracks stop on reset',()=>{
  assert.match(cameraMessage({name:'NotAllowedError'}),/manual/);
  assert.match(cameraMessage({name:'NotFoundError'}),/camera was found/);
  let stopped = 0;
  stopStream({getTracks:()=>[{stop(){stopped++;}},{stop(){stopped++;}}]});
  assert.equal(stopped,2);
});
