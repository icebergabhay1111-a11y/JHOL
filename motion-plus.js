/* ThreadIQ Motion Plus — vanilla JS, no dependencies, no network, no camera.
   Adds: scroll progress, headline mask-reveal, staggered scroll reveal, hero parallax,
   pointer spotlight, card tilt, magnetic buttons. Disabled for prefers-reduced-motion. */
(()=>{'use strict';
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 if(reduced||!('IntersectionObserver' in window))return;          // content stays fully visible
 const root=document.documentElement;root.classList.add('mp-js');
 const fine=window.matchMedia?.('(pointer: fine)').matches??false;
 const $$=(s,c=document)=>[...c.querySelectorAll(s)];

 /* 1 · progress bar */
 const bar=document.createElement('div');bar.className='mpProgress';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';document.body.prepend(bar);

 /* 2 · split headlines into masked words (accessible: aria-label keeps the full sentence) */
 function split(h){
  if(h.dataset.mpSplit)return;h.dataset.mpSplit='1';h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());
  let i=0;
  (function walk(node){
   for(const n of [...node.childNodes]){
    if(n.nodeType===3){
     const frag=document.createDocumentFragment();
     n.textContent.split(/(\s+)/).forEach(part=>{
      if(!part)return;
      if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(' '));return}
      const w=document.createElement('span');w.className='mp-w';w.setAttribute('aria-hidden','true');
      const inner=document.createElement('span');inner.className='mp-wi';inner.style.setProperty('--i',i++);inner.textContent=part;w.appendChild(inner);frag.appendChild(w);
     });
     n.replaceWith(frag);
    }else if(n.nodeType===1&&n.tagName!=='BR')walk(n);
   }
  })(h);
 }
 $$('.section h1').forEach(split);

 /* 3 · staggered reveal targets (skips anything the original motion.js already reveals) */
 const SEL='.stats .statbox,.overviewGridHeader,.columns>.card,.twos>.card,.threes>.card,.section>.card,.step,.overviewStrap,.captureCard,.footer';
 const targets=$$(SEL).filter(el=>!el.closest('.scrollReveal'));
 const groups=new Map();
 targets.forEach(el=>{const key=el.parentElement;const k=groups.get(key)||0;groups.set(key,k+1);el.style.setProperty('--d',Math.min(k,6)*90+'ms');el.classList.add('mp-reveal')});
 const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('mp-in');io.unobserve(e.target)}}},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 targets.forEach(el=>io.observe(el));
 // replay reveals each time a tab/section becomes active
 const sectionObs=new MutationObserver(ms=>{for(const m of ms){const s=m.target;if(m.attributeName==='class'&&s.classList.contains('active')){
   $$('.mp-reveal',s).forEach(el=>{el.classList.remove('mp-in');io.unobserve(el);requestAnimationFrame(()=>requestAnimationFrame(()=>io.observe(el)))});
 }}});
 $$('.section').forEach(s=>sectionObs.observe(s,{attributes:true,attributeFilter:['class']}));

 /* 4 · marquee ribbon (decorative, hidden from assistive tech) */
 const stats=document.querySelector('#overview .stats');
 if(stats){
  const words=['Considered sizing','Post-wash insight','Privacy by design','Fit, considered','On-device scan','Made to last'];
  const set=words.map(w=>`<span>${w}</span>`).join('');
  const m=document.createElement('div');m.className='mpMarquee';m.setAttribute('aria-hidden','true');m.innerHTML=`<div class="mpMarqueeTrack">${set}${set}</div>`;
  stats.parentNode.insertBefore(m,stats);
 }

 /* 5 · scroll: progress bar + hero parallax (single rAF-throttled handler) */
 let ticking=false;
 function onScroll(){
  ticking=false;
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  root.style.setProperty('--mp-progress',Math.min(1,scrollY/max).toFixed(4));
  root.style.setProperty('--mp-par',Math.min(1.4,scrollY/Math.max(1,innerHeight*.9)).toFixed(3));
 }
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
 addEventListener('resize',onScroll,{passive:true});onScroll();

 if(!fine)return;                                                   // touch devices: stop here

 /* 6 · hero spotlight */
 const stage=document.querySelector('.motionStage');
 if(stage){
  const spot=document.createElement('div');spot.className='mpSpot';spot.setAttribute('aria-hidden','true');stage.appendChild(spot);
  stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');stage.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});
 }

 /* 7 · tilt + glare (event delegation so dynamically rendered cards work too) */
 const TILT='.card,.statbox,.captureCard';
 // skip anything holding form fields or tables so editing/typing never feels wobbly
 document.querySelectorAll(TILT).forEach(el=>{if(!el.querySelector('input,select,textarea,table,video,canvas'))el.classList.add('mp-tilt')});
 document.addEventListener('pointermove',e=>{
  const el=e.target.closest?.('.mp-tilt');if(!el)return;
  const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
  const max=el.classList.contains('statbox')?5:2.2;
  el.classList.add('mp-live');
  el.style.setProperty('--ry',((px-.5)*max*2).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-py)*max*2).toFixed(2)+'deg');
  el.style.setProperty('--gx',(px*100).toFixed(1)+'%');el.style.setProperty('--gy',(py*100).toFixed(1)+'%');
 },{passive:true});
 document.addEventListener('pointerout',e=>{const el=e.target.closest?.('.mp-tilt');if(el&&!el.contains(e.relatedTarget)){el.classList.remove('mp-live');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}});

 /* 8 · magnetic buttons */
 const mag=$$('.actions .btn,.navCta');
 mag.forEach(b=>{b.classList.add('mp-mag');
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.classList.add('mp-live');
   b.style.setProperty('--mx2',((e.clientX-r.left-r.width/2)*.22).toFixed(1)+'px');b.style.setProperty('--my2',((e.clientY-r.top-r.height/2)*.35).toFixed(1)+'px')});
  b.addEventListener('pointerleave',()=>{b.classList.remove('mp-live');b.style.setProperty('--mx2','0px');b.style.setProperty('--my2','0px')});
 });
})();
