const key = 'threadiq-retail-v1';

export function readTotals(storage = globalThis.sessionStorage) {
  try { return JSON.parse(storage.getItem(key)) || {}; }
  catch { return {}; }
}

export function record(event, storage = globalThis.sessionStorage) {
  const totals = readTotals(storage);
  const row = totals[event.garment] ?? {count:0,durationMs:0,sizes:{},yes:0,no:0};
  row.count++;
  row.durationMs += event.durationMs;
  for(const size of event.sizes) row.sizes[size] = (row.sizes[size] || 0)+1;
  if(event.feedback) row[event.feedback]++;
  totals[event.garment] = row;
  try { storage.setItem(key,JSON.stringify(totals)); return true; }
  catch { return false; }
}

export function clearTotals() {
  try { sessionStorage.removeItem(key); return true; }
  catch { return false; }
}
