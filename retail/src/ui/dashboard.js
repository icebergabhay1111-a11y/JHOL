import {charts} from '../data/charts.js';
import {readTotals,clearTotals} from './metrics.js';

function render() {
  const totals = readTotals();
  const rows = charts.map(chart=>({chart,row:totals[chart.id] ?? {count:0,durationMs:0,sizes:{},yes:0,no:0}}));
  const sum = key=>rows.reduce((total,{row})=>total+row[key],0);
  const duration = row=>row.count ? (row.durationMs/row.count/1000).toFixed(1)+' s' : '—';
  document.getElementById('dashboard').innerHTML = `<div class="metrics">
  <div class="metric"><strong>${sum('count')}</strong>Finished sessions</div>
  <div class="metric"><strong>${duration({count:sum('count'),durationMs:sum('durationMs')})}</strong>Average time from consent to finish</div>
  <div class="metric"><strong>${sum('yes')} yes · ${sum('no')} no</strong>Shopper feedback</div>
  <div class="metric"><strong>${charts.length} cuts · ${charts.reduce((n,c)=>n+c.rows.length,0)} sizes</strong>Product coverage</div></div>
  <h2>Activity by garment</h2><p>Tied recommendations count once for each tied size. These comparisons do not measure sales or inventory demand.</p>
  <table><thead><tr><th>Garment</th><th>Sessions</th><th>Recommendations by frequency</th><th>Average</th></tr></thead><tbody>${rows.map(({chart,row})=>`<tr><th>${chart.name}</th><td>${row.count}</td><td>${chart.rows.filter(r=>row.sizes[r.size]).sort((a,b)=>row.sizes[b.size]-row.sizes[a.size]).map(r=>r.size+' × '+row.sizes[r.size]).join(', ') || '—'}</td><td>${duration(row)}</td></tr>`).join('')}</tbody></table>`;
}
document.getElementById('clear-totals').onclick = ()=>{
  document.getElementById('dashboard-status').textContent = clearTotals() ? 'Demo totals cleared.' : 'Demo totals could not be cleared.';
  render();
};
window.addEventListener('pageshow',render);
