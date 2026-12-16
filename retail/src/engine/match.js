export const fields = ['chest','shoulder','length'];
export const config = {
  weights: {chest:0.5, shoulder:0.3, length:0.2},
  offsets: {Snug:[-2,-0.5,0], Regular:[0,0,0], Roomy:[2,0.5,0]},
  close:0.35, tie:1e-9
};
const definitions = ['garment_chest','seam_to_seam','highest_shoulder_to_hem'];
export function normalize(chart) {
  function fail(message) { throw new Error((chart?.name || chart?.id || 'Unnamed chart') + ' — ' + message); }
  if (!['in','cm'].includes(chart?.unit)) fail('Missing or unknown unit');
  if (!['flat_width','full_circumference'].includes(chart.convention)) fail('Unknown chest convention');
  if (Object.keys(chart.definitions || {}).length !== 3 ||
      fields.some((f,i) => chart.definitions?.[f] !== definitions[i])) fail('Expected garment measurements with explicit chest, shoulder and length definitions');
  if (!Array.isArray(chart.rows) || !chart.rows.length) fail('Empty chart');
  const labels = new Set();
  const rows = chart.rows.map(raw => {
    if (typeof raw?.size !== 'string' || !/^[a-z0-9][a-z0-9 ._-]{0,23}$/i.test(raw.size.trim())) fail('Invalid size label');
    if (labels.has(raw.size.trim())) fail('Duplicate size ' + raw.size);
    labels.add(raw.size.trim());
    if (Object.keys(raw).some(k => k !== 'size' && !fields.includes(k))) fail('Unknown measurement field');
    const row = {size:raw.size, raw:{...raw}};
    for (const f of fields) {
      if (!Number.isFinite(raw[f]) || raw[f] <= 0) fail('Invalid ' + f + ' for size ' + raw.size);
      row[f] = raw[f] * (chart.unit === 'in' ? 2.54 : 1) / (f === 'chest' && chart.convention === 'full_circumference' ? 2 : 1);
      if (!Number.isFinite(row[f])) fail('Invalid converted ' + f);
    }
    return row;
  });
  return {...chart, rows};
}
export function explain(f,d) {
  if (Math.abs(d) < 0.05) return 'matches within 0.05 cm';
  const words = {chest:['narrower at the chest','wider at the chest'],shoulder:['narrower at the shoulders','wider at the shoulders'],length:['shorter','longer']};
  return Math.abs(d).toFixed(1) + ' cm ' + words[f][Number(d > 0)];
}
export const ranges = {chest:[30,80], shoulder:[30,65], length:[40,100]};
export function compare(inputs, fit, chart) {
  const reference = {}, errors = {};
  for (const f of fields) {
    const raw = inputs[f];
    const n = typeof raw === 'number' || (typeof raw === 'string' && /^\d+(?:\.\d+)?$/.test(raw.trim())) ? Number(raw) : NaN;
    reference[f] = n;
    const [min,max] = ranges[f];
    if (!Number.isFinite(n) || n < min || n > max) errors[f] = 'Enter ' + min + '–' + max + ' cm.';
  }
  if (Object.keys(errors).length) return {errors,result:null};
  const target = Object.fromEntries(fields.map((f,i) => [f,reference[f]+config.offsets[fit][i]]));
  const tolerance = Number.isFinite(chart.toleranceCm) && chart.toleranceCm > 0 ? chart.toleranceCm : null;
  const candidates = normalize(chart).rows.map(row => {
    const delta = Object.fromEntries(fields.map(f => [f,row[f]-reference[f]]));
    const parts = Object.fromEntries(fields.map(f => [f, config.weights[f]*Math.abs(row[f]-target[f])]));
    const score = fields.reduce((sum,f) => sum + parts[f],0);
    const beyondTolerance = tolerance === null ? [] : fields.filter(f => Math.abs(row[f]-target[f]) > tolerance);
    return {...row,delta,score,parts,beyondTolerance};
  });
  const min = Math.min(...candidates.map(c => c.score));
  const best = candidates.filter(c => c.score-min <= config.tie);
  const others = candidates.filter(c => !best.includes(c));
  const close = others.filter(c => c.score <= min+config.close);
  const runner = others.slice().sort((a,b) => a.score-b.score)[0];
  const outside = fields.filter(f => target[f] < Math.min(...candidates.map(c => c[f])) ||
    target[f] > Math.max(...candidates.map(c => c[f])));
  const ranked = candidates.slice().sort((a,b) => a.score-b.score);
  return {errors,result:{reference,target,best,close,runner,outside,ranked,tolerance}};
}
