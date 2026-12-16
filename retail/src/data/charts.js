const definitions = { chest: 'garment_chest', shoulder: 'seam_to_seam', length: 'highest_shoulder_to_hem' };
function chart(id, name, values) {
  return { id, name, brand:'KND', code:'JHOL-TEE-'+id, section:{A:9,B:10,C:13}[id],
    source:'https://kndbrand.com/pages/size-guide', checked:'2026-12-15', toleranceCm:2.5,
    unit:'cm', convention:'flat_width', definitions, rows: values.map(([size,chest,shoulder,length]) => ({size,chest,shoulder,length})) };
}
export const charts = [
  chart('A','Sun-Fade Boxy Tee',[['S',61,57,65],['M',63,59,67],['L',65,61,69],['XL',67,63,71],['2XL',69,65,73]]),
  chart('B','Loose Drop-Shoulder Tee',[['S',57,53,71],['M',60,56,73],['L',63,59,75],['XL',66,62,77],['2XL',69,65,79]]),
  chart('C','Enzyme Washed Tee',[['S',55.5,53.7,70],['M',57.5,55.2,72],['L',60,57,74],['XL',62.5,58.8,76],['2XL',65,60.6,78]])
];
