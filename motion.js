/* ThreadIQ Motion Studio v4: illustration choreography; no camera capture or uploaded images. */
(()=>{'use strict';
 const stage=document.querySelector('.motionStage');
 const slider=document.getElementById('washMotionRange');
 if(!stage||!slider)return;
 const LOOKS=[
  {id:'jacket',name:'The field jacket',fabric:'Structured cotton · olive'},
  {id:'knit',name:'The studio knit',fabric:'Soft texture · midnight'},
  {id:'tee',name:'The everyday tee',fabric:'Natural cotton · ecru'}
 ];
 const duration=6500, reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 let current=0,paused=reduced,progress=0,clock=0,last=0,hidden=document.hidden;
 const progressBar=document.getElementById('lookProgress');
 const btns=[...document.querySelectorAll('.lookBtn')];
 const toggle=document.getElementById('motionToggle');
 const toggleIcon=document.getElementById('motionToggleIcon');
 const toggleLabel=document.getElementById('motionToggleLabel');
 function draw(){progressBar.style.width=`${(progress/duration*100).toFixed(2)}%`;}
 function show(index){current=(index+LOOKS.length)%LOOKS.length;const look=LOOKS[current];stage.dataset.look=look.id;
  document.getElementById('lookIndex').textContent=`LOOK 0${current+1} / 0${LOOKS.length}`;
  document.getElementById('lookName').textContent=look.name;
  document.getElementById('lookFabric').textContent=look.fabric;
  btns.forEach(b=>{const active=b.dataset.look===look.id;b.classList.toggle('current',active);b.setAttribute('aria-pressed',String(active))});progress=0;draw();}
 function syncPause(){stage.dataset.paused=String(paused);toggle.setAttribute('aria-pressed',String(paused));toggleIcon.textContent=paused?'▶':'Ⅱ';toggleLabel.textContent=paused?'Play motion':'Pause motion';toggle.title=paused?'Play model animation':'Pause model animation';}
 btns.forEach((btn,i)=>btn.addEventListener('click',()=>show(i)));
 toggle.addEventListener('click',()=>{paused=!paused;last=0;syncPause()});
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;last=0});
 const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{stage.dataset.inview=String(entries[0]?.isIntersecting??false)},{threshold:.05}):null;
 if(observer)observer.observe(stage);else stage.dataset.inview='true';
 function loop(ts){const visible=stage.dataset.inview!=='false'&&stage.closest('.section')?.classList.contains('active');if(!paused&&!hidden&&visible){if(last){progress+=Math.min(ts-last,90);if(progress>=duration)show(current+1);draw();}}last=ts;clock=requestAnimationFrame(loop)}
 if(!reduced)clock=requestAnimationFrame(loop);syncPause();if(reduced){toggle.disabled=true;toggleLabel.textContent="Reduced motion";toggle.title="Animation disabled by system motion preference";}show(0);
 function updateWash(){const pct=Math.max(0,Math.min(100,Number(slider.value)||0));
  const width=3.5*(pct/100),length=2.2*(pct/100);
  const x=1-width/100,y=1-length/100;
  document.getElementById('washGarmentTransform').style.transform=`scale(${x.toFixed(4)}, ${y.toFixed(4)})`;
  document.getElementById('washMotionValue').textContent=pct+'%';
  document.getElementById('washMotionWidth').textContent=`−${width.toFixed(1)}%`;
  document.getElementById('washMotionLength').textContent=`−${length.toFixed(1)}%`;
  slider.style.setProperty('--range-pct',pct+'%');
 }
 slider.addEventListener('input',updateWash);updateWash();
 if(!reduced&&window.IntersectionObserver){document.documentElement.classList.add('motionEnabled');const reveals=[...document.querySelectorAll('.scrollReveal')];const revealObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('isVisible');revealObserver.unobserve(entry.target)}}},{threshold:.08});for(const el of reveals)revealObserver.observe(el);}else document.querySelectorAll('.scrollReveal').forEach(el=>el.classList.add('isVisible'));
 // Parallax is purely decorative, limited to precise pointer devices.
 if(!reduced&&window.matchMedia?.('(pointer: fine)').matches){let raf=0;stage.addEventListener('pointermove',e=>{if(raf)return;raf=requestAnimationFrame(()=>{const r=stage.getBoundingClientRect();const x=((e.clientX-r.left)/r.width-.5)*8,y=((e.clientY-r.top)/r.height-.5)*5;const model=document.getElementById('modelFigure');model.style.setProperty('--stage-x',x.toFixed(1)+'px');model.style.setProperty('--stage-y',y.toFixed(1)+'px');raf=0})});stage.addEventListener('pointerleave',()=>{const model=document.getElementById('modelFigure');model.style.setProperty('--stage-x','0px');model.style.setProperty('--stage-y','0px')});}
 window.ThreadIQMotion={showLook:show,setWashProgress(value){slider.value=String(value);updateWash()},getCurrentLook:()=>LOOKS[current].id,dispose(){cancelAnimationFrame(clock);observer?.disconnect()}};
})();