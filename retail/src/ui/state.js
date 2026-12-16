import {compare} from '../engine/match.js';
import {charts} from '../data/charts.js';
export function update(state, patch) {
  const next = {...state,...patch,inputs:{...state.inputs,...patch.inputs},feedback:null};
  return {...next,...compare(next.inputs,next.fit,charts.find(c => c.id === next.store))};
}
