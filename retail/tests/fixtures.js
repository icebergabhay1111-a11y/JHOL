const definitions = { chest: 'garment_chest', shoulder: 'seam_to_seam', length: 'highest_shoulder_to_hem' };
function chart(id, unit, convention, values) {
  return { id, name: 'Sample Store ' + id, unit, convention, definitions, rows: values.map(([size,chest,shoulder,length]) => ({size,chest,shoulder,length})) };
}
export const charts = [
  chart('A','cm','flat_width',[['S',49,44,69],['M',52,46,71],['L',55,48,73],['XL',58,50,75]]),
  chart('B','in','full_circumference',[['S',37,16.9,26.4],['M',39,17.5,27.2],['L',41,18.1,28],['XL',43,18.8,28.8]])
];
