import test from 'node:test';
import assert from 'node:assert/strict';
import {charts} from './fixtures.js';
import {compare,normalize,explain} from '../src/engine/match.js';
import {update} from '../src/ui/state.js';
const demo = {chest:52,shoulder:46,length:71};
const match = (chart,fit='Regular',ref=demo) => compare(ref,fit,chart).result;
test('Demo across stores and original inch values',() => {
  assert.equal(match(charts[0]).best[0].size,'M');
  const row = match(charts[1]).best[0];
  assert.equal(row.size,'L');
  assert.ok(Math.abs(row.chest-52.07)<0.005);
  assert.deepEqual(row.raw,charts[1].rows[2]);
});
for (const [problem,edit,reason] of [
  ['body chart',c=>c.definitions.chest='body_chest','garment'],['missing unit',c=>delete c.unit,'unit'],
  ['ambiguous field',c=>c.definitions.length='height','definitions'],['bad convention',c=>c.convention='unknown','convention'],
  ['missing value',c=>delete c.rows[0].length,'length'],['negative',c=>c.rows[0].length=-1,'length'],
  ['NaN',c=>c.rows[0].length=NaN,'length'],['zero',c=>c.rows[0].length=0,'length'],
  ['text',c=>c.rows[0].length='2','length'],['infinity',c=>c.rows[0].length=Infinity,'length'],
  ['duplicate',c=>c.rows.push(c.rows[0]),'Duplicate'],['empty',c=>c.rows=[],'Empty']
]) test(problem,() => {
  const c=structuredClone(charts[0]); edit(c);
  assert.throws(()=>match(c),new RegExp('Sample Store A.*'+reason));
});
test('Snug and Roomy move the target and ranking',()=>{
  for(const [fit,chest,size] of [['Snug',50,'M'],['Roomy',54,'L']]){
    const r=match(charts[0],fit,{...demo,length:73});
    assert.equal(r.target.chest,chest); assert.equal(r.best[0].size,size);
  }
});
test('Source order for exact and near ties and inclusive alternative boundary',()=>{
  const rows=[['Z',0],['A',0],['N',1e-9],['inside',0.4],['outside',0.8],['edge',0]].map(([size,d])=>({...demo,size,chest:52+d}));
  // A 0.5 cm chest difference plus 0.5 cm length difference scores exactly 0.35.
  Object.assign(rows.at(-1),{chest:52.5,length:71.5});
  const r=match({...charts[0],rows});
  assert.deepEqual(r.best.map(c=>c.size),['Z','A','N']);
  assert.deepEqual(r.close.map(c=>c.size),['inside','edge']);
});
test('Signed language and tolerance',()=>{
  for(const [f,d,word] of [['chest',1,'wider'],['shoulder',-1,'narrower'],['length',1,'longer'],['length',-1,'shorter'],['chest',0.04,'matches']]) assert.ok(explain(f,d).includes(word));
});
test('State keeps inputs across controls and clears stale results',()=>{
  let s=update({inputs:demo,store:'A',fit:'Regular'},{});
  s=update(s,{store:'B'}); assert.equal(s.result.best[0].size,'S');
  s=update(s,{fit:'Roomy'}); assert.deepEqual(s.inputs,demo); assert.equal(s.store,'B');
  for(const chest of ['',NaN,81]) {
    const next=update({...s,feedback:'Yes'},{inputs:{chest}});
    assert.equal(next.result,null); assert.equal(next.feedback,null); assert.ok(next.errors.chest);
  }
});
import {charts as catalog} from '../src/data/charts.js';
test('Actual KND catalog matches all ten published rows to their own size',()=>{
  for(const chart of catalog) for(const row of chart.rows) {
    const result = match(chart,'Regular',row);
    assert.deepEqual(result.best.map(c=>c.size),[row.size]);
    assert.deepEqual(result.outside,[]);
  }
  assert.deepEqual(match(catalog[0]).outside,['chest','shoulder']);
});
