import {charts} from '../data/charts.js';
import {normalize,fields,explain} from '../engine/match.js';
function outline(row,style) {
  const s=row.shoulder/2,c=row.chest/2,l=row.length;
  const half=[[0,4],[5,1],[s,3],[s+8,13],[c+3,18],[c,14],[c,l]];
  const points=half.concat(half.slice(1).reverse().map(([x,y])=>[-x,y]));
  return `<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke-width=".9" ${style}/>`;
}
function overlay(ref,c) {
  const desc = fields.map(f=>f+' '+explain(f,c.delta[f])).join(' · ');
  return `<h3>Size ${c.size}</h3><svg role="img" viewBox="-54 -3 108 ${Math.max(ref.length,c.length)+9}"><title>Reference tee and size ${c.size}</title><desc>Shared scale and centreline. ${desc}</desc>
    <path d="M0 0v${Math.max(ref.length,c.length)}" stroke="#a1b3b4" stroke-width=".4"/>
    ${outline(ref,'stroke="#142B40"')}${outline(c,'stroke="#176D72" stroke-dasharray="2 1.5"')}</svg><p>${desc}</p>`;
}
function drift(ref,store,best) {
  const stores=charts.map(normalize);
  const widths=stores.flatMap(c=>c.rows.map(r=>r.chest)).concat(ref.chest);
  const lo=Math.floor(Math.min(...widths))-1, hi=Math.ceil(Math.max(...widths))+1;
  const x=n=>30+280*(n-lo)/(hi-lo);
  const names=best.map(c=>c.size);
  const rows=stores.map((c,i)=>{
    const y=56+i*54;
    return `<text x="12" y="${y-19}">${c.name}</text><path d="M30 ${y}H310" stroke="#829899"/>`+c.rows.map(r=>{
      const selected=c.id===store && names.includes(r.size);
      return `<g transform="translate(${x(r.chest)} ${y})"><title>Size ${r.size}, ${r.chest.toFixed(2)} cm</title>${selected?'<path d="M0 -6l6 6 -6 6 -6 -6Z" fill="#176D72"/>':'<circle r="3" fill="#142B40"/>'}<text y="17" text-anchor="middle">${r.size}</text></g>`;
    }).join('');
  }).join('');
  const alt=stores.map(c=>c.name+' — '+c.rows.map(r=>r.size+' '+r.chest.toFixed(2)+' cm').join(', ')).join('. ');
  const height = 158 + 54*(stores.length-2);
  return `<svg role="img" viewBox="0 0 340 ${height}" font-size="10" fill="#142B40"><title>Chest widths by cut</title><desc>${alt}. Your tee ${ref.chest} cm. Selected ${store} ${names.join(', ')}.</desc><path d="M${x(ref.chest)} 18v${height-48}" stroke="#176D72" stroke-dasharray="3 3"/>${rows}<text x="30" y="${height-9}">${lo} cm</text><text x="310" text-anchor="end" y="${height-9}">${hi} cm</text></svg><p>Flat chest width in cm. Dashed line: your tee (${ref.chest} cm). Diamond: recommended size.</p>`;
}
export function visuals(result,store) {
  if (!result) return '';
  return `<section><h2>Fit Overlay</h2><p>Measurement schematic</p><p>Solid outline: your tee. Dashed outline: store size.</p>${result.best.map(c=>overlay(result.reference,c)).join('')}</section><section><h2>Chest widths by cut</h2>${drift(result.reference,store,result.best)}</section>`;
}
