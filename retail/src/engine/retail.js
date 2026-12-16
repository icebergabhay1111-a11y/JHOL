import {charts} from '../data/charts.js';

export function identify(code) {
  return typeof code === 'string' && code.length <= 32
    ? charts.find(chart => chart.code === code.trim().toUpperCase()) ?? null
    : null;
}

export const idleMs = 120000;
export function freshSession() {
  return {started:null, chart:null, result:null};
}

export function sessionEvent(session, now, feedback) {
  if (!session.chart || !session.result || session.started === null) return null;
  return {
    garment:session.chart.id,
    sizes:session.result.best.map(row => row.size),
    durationMs:Math.max(0, now-session.started),
    feedback:['yes','no'].includes(feedback) ? feedback : null
  };
}
