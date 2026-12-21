import {update} from './state.js';
import {fields,explain} from '../engine/match.js';
import {charts} from '../data/charts.js';
import {visuals} from './visuals.js';
const byId = id => document.getElementById(id);
const names = {chest:'Chest · pit to pit',shoulder:'Shoulder · seam to seam',length:'Length · highest shoulder to hem'};
let state = update({inputs:{},fit:'Regular',store:'A'},{});
byId('inputs').innerHTML = fields.map(f => `<label class="field" for="${f}">${names[f]} (cm)</label><input type="text" inputmode="decimal" id="${f}" aria-describedby="${f}-error"><small class="error" id="${f}-error"></small>`).join('');
function choices(id,key,items) {
  byId(id).innerHTML = items.map(([value,label]) => `<label class="option"><input type="radio" name="${key}" value="${value}" ${state[key]===value?'checked':''}>${label}</label>`).join('');
  byId(id).onchange = e => change({[key]:e.target.value});
}
choices('fits','fit',['Snug','Regular','Roomy'].map(v=>[v,v]));
choices('stores','store',charts.map(c=>[c.id,c.name]));
for (const f of fields) byId(f).oninput = e => change({inputs:{[f]:e.target.value}});
byId('demo').onclick = () => {
  const inputs = {chest:63,shoulder:59,length:67};
  for(const f of fields) byId(f).value = inputs[f];
  change({inputs});
  if (matchMedia('(max-width:760px)').matches) byId('result').parentElement.scrollIntoView({block:'start'});
};
function change(patch) { state = update(state,patch); render(); }
function detail(candidate,runner) {
  const diff = f => Math.abs(candidate.delta[f]);
  const largest = fields.reduce((a,b)=>diff(b)>diff(a)?b:a);
  const better = runner && fields.filter(f=>Math.abs(runner.delta[f])<diff(f)).sort((a,b)=>(diff(b)-Math.abs(runner.delta[b]))-(diff(a)-Math.abs(runner.delta[a])))[0];
  const trade = diff(largest)===0?'All three measurements match your tee.':'Largest difference: '+largest+' ('+diff(largest).toFixed(2)+' cm).';
  return trade+(runner?' Size '+runner.size+(better?' is closer at the '+better+'.':' is no closer in any dimension.'):'');
}
function render() {
  const r = state.result;
  byId('visuals').innerHTML = visuals(r,state.store);
  for (const f of fields) {
    const message = state.inputs[f] !== undefined && state.errors[f] || '';
    byId(f+'-error').textContent = message;
    byId(f).setAttribute('aria-invalid',String(Boolean(message)));
  }
  byId('feedback').innerHTML = r ? '<fieldset><legend>Was this comparison helpful?</legend><button data-choice="Yes" aria-pressed="false">Yes</button> <button data-choice="No" aria-pressed="false">No</button><p>Comparison feedback · this session only</p></fieldset>' : '';
  byId('feedback').onclick = e => {
    if (!e.target.dataset.choice) return;
    state.feedback = e.target.dataset.choice;
    for (const button of byId('feedback').querySelectorAll('button')) {
      button.setAttribute('aria-pressed',String(button.dataset.choice === state.feedback));
    }
  };
  const chart = charts.find(c=>c.id===state.store);
  byId('result').innerHTML = r ? `<p class="product">KND · ${chart.name}</p><p class="size">${r.best.map(c=>c.size).join(' / ')}</p>${r.outside.length ? '<p>Your target falls outside this chart at the '+r.outside.join(', ')+'. The size shown is the nearest listed option.</p>' : ''}${r.best.length>1?'<p>These sizes are tied.</p>':''}
    ${r.best.map(c=>`<h3>Size ${c.size} compared with your tee</h3><ul>${fields.map(f=>`<li>${f}: ${explain(f,c.delta[f])}</li>`).join('')}</ul>`).join('')}
    <h3>Close alternatives</h3><p>${r.close.map(c=>c.size).join(', ') || 'None within 0.35 weighted cm.'}</p><h3>Trade-off</h3>${r.best.map(c=>`<p>${detail(c,r.runner)}</p>`).join('')}` : '<p>Enter all three measurements to compare sizes.</p>';
}
byId('tables').innerHTML = charts.map(c=>`<details><summary>${c.name}</summary><table><thead><tr><th>Size</th><th>Chest</th><th>Shoulder</th><th>Length</th></tr></thead><tbody>${c.rows.map(row=>`<tr><th>${row.size}</th>${fields.map(f=>`<td>${row[f]}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`).join('');
render();


import {showroom} from './showroom.js';
import {heroReveal} from './hero.js';
showroom(charts,heroReveal);

import {fitModel} from './model.js';
const look=byId('look'),stage=document.querySelector('.stage'),preview=fitModel(look);
function view(wear){
  look.hidden=!wear;stage.hidden=wear;
  byId('wear').setAttribute('aria-pressed',String(wear));
  byId('spin').setAttribute('aria-pressed',String(!wear));
}
function dress(){
  const tone=[...document.querySelectorAll('.colors button')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
  preview(byId('cut').value,Math.max(0,tone));
}
byId('wear').onclick=()=>{view(true);dress()};
byId('spin').onclick=()=>view(false);
document.querySelectorAll('.campaign .tag').forEach(a=>a.addEventListener('click',()=>view(false)));
document.querySelector('.colors').addEventListener('click',e=>{if(e.target.closest('button'))dress()});
byId('cut').addEventListener('change',dress);
byId('stores').addEventListener('change',()=>{view(true);dress()});
dress();
