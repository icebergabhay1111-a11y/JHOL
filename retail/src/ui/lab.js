import {charts} from '../data/charts.js';
import {compare,fields} from '../engine/match.js';
import {specimens} from '../data/specimens.js';

document.getElementById('sources').innerHTML = charts.map(c=>`<li>${c.name} · section ${c.section} · checked ${c.checked} · ±${c.toleranceCm} cm. <a href="${c.source}">KND size guide</a></li>`).join('');
document.getElementById('cases').innerHTML = specimens.map(({name,reference,fit,id,expected})=>{
  const {best} = compare(reference,fit,charts.find(c=>c.id===id)).result;
  const row = best[0];
  return `<h3>${name}</h3><p>Reference: ${fields.map(f=>reference[f]).join(' / ')} cm. ${fit}. Expected ${expected}. Actual ${row.size}.</p><p>Weighted terms: ${fields.map(f=>row.parts[f].toFixed(2)).join(' + ')} = ${row.score.toFixed(2)}.</p>`;
}).join('');
try {
  const response = await fetch('/docs/test-summary.json');
  if (!response.ok) throw new Error('Missing report');
  const report = await response.json();
  document.getElementById('suite').textContent = `${report.passed} passed, ${report.failed} failed, ${report.skipped} skipped on Node ${report.node}. Recorded ${report.date}.`;
} catch { document.getElementById('suite').textContent = 'No test execution report available in this build.'; }
