/* ThreadIQ v5: Vector-locked fit focus. No data collection, measurement or camera access. */
(()=>{
 'use strict';
 const stage=document.querySelector('.motionStage');
 if(!stage)return;
 const notes={
  waist:'Waist anchor: the trouser rise and garment hems share a fixed coordinate.',
  hip:'Hip anchor: both trouser legs begin from one shared pelvis geometry.',
  leg:'Inseam guide: both legs follow a consistent ankle and floor baseline.',
  none:'Guides hidden. Outfit layers remain registered to the same silhouette.'
 };
 const btns=[...document.querySelectorAll('.v5-focus-btn')];
 const copy=document.getElementById('v5FocusCopy');
 function select(focus){
  if(!Object.prototype.hasOwnProperty.call(notes,focus)) return;
  stage.dataset.focus=focus;
  btns.forEach(btn=>{
    const active=btn.dataset.focus===focus;
    btn.classList.toggle('active',active);
    btn.setAttribute('aria-pressed',String(active));
  });
  if(copy)copy.textContent=notes[focus];
 }
 btns.forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.focus)));
 select('waist');
 window.ThreadIQFitFocus={setFocus:select,getFocus:()=>stage.dataset.focus};
})();