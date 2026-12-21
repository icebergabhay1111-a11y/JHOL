// A short, non-blocking opening scene. The spinning garment uses the
// showroom's actual textured geometry, without moving the showroom camera.
export function heroReveal(renderFrame){
  const hero=document.querySelector('.campaign'), control=document.getElementById('introControl');
  const tee=document.getElementById('introTee').getContext('2d');
  const smoke=document.getElementById('introSmoke').getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let generation=0, active=false, frameId=0, last=0;
  const W=smoke.canvas.width,H=smoke.canvas.height;
  const sprite=document.createElement('canvas');sprite.width=sprite.height=128;
  const sx=sprite.getContext('2d'),img=sx.createImageData(128,128);
  // Coherent multi-scale noise makes slowly drifting billows rather than
  // hard circles. No external texture or sound is needed.
  const hash=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
  const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v};
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const r=Math.hypot(x-64,y-64)/64;
    const n=.49*noise(x/21,y/21)+.30*noise(x/9,y/9)+.14*noise(x/4,y/4)+.07*noise(x/2,y/2);
    const i=(y*128+x)*4;img.data[i]=183;img.data[i+1]=195;img.data[i+2]=183;
    img.data[i+3]=Math.max(0,1-r*r)**1.7*Math.max(0,n-.18)*210;
  }
  sx.putImageData(img,0,0);
  const particles=Array.from({length:36},(_,i)=>({
    x:hash(i,5)*2-1,y:hash(i,13)*2-1,size:90+hash(i,22)*168,phase:hash(i,31)*.24,
    drift:hash(i,37)*.9+.5,spin:hash(i,17)*Math.PI*2
  }));
  function drawSmoke(t){
    smoke.clearRect(0,0,W,H);
    const mobile=innerWidth<=760,ox=W*(mobile?.50:.73),oy=H*(mobile?.34:.49);
    for(const p of particles){
      const k=Math.max(0,(t-p.phase)/.98);
      if(k<=0||k>1.7)continue;
      const strength=Math.sin(Math.min(1,k)*Math.PI*.8)*Math.max(0,1-k/1.7);
      const size=p.size*(.54+k*1.8);
      smoke.save();smoke.globalAlpha=strength*.94;
      smoke.translate(ox+p.x*k*350*p.drift,oy+p.y*k*235-75*k);
      smoke.rotate(p.spin+k*.6);smoke.drawImage(sprite,-size/2,-size/2,size,size);smoke.restore();
    }
  }
  function finish(){
    generation++;active=false;cancelAnimationFrame(frameId);
    hero.classList.remove('is-intro','is-impact');
    smoke.clearRect(0,0,W,H);tee.clearRect(0,0,tee.canvas.width,tee.canvas.height);
    control.textContent='Replay reveal ↻';control.hidden=reduce.matches;
  }
  function play(){
    if(reduce.matches||document.hidden)return;
    finish();active=true;control.hidden=false;control.textContent='Skip intro ×';
    const current=++generation,start=performance.now();last=0;
    hero.classList.add('is-intro');renderFrame(tee,Math.PI);
    function step(now){
      if(current!==generation)return;
      const elapsed=now-start;
      if(elapsed<1850){
        // Multiple revolutions, decelerating into the campaign photograph.
        if(now-last>=67){
          const u=Math.min(1,elapsed/1850);
          const angle=Math.PI+6*Math.PI*(1-(1-u)**2);
          renderFrame(tee,angle);last=now;
        }
      }else if(!hero.classList.contains('is-impact')){
        hero.classList.add('is-impact');
      }
      if(elapsed>1490)drawSmoke((elapsed-1490)/1000);
      if(elapsed>=3650){finish();return}
      frameId=requestAnimationFrame(step);
    }
    frameId=requestAnimationFrame(step);
  }
  control.hidden=reduce.matches;
  control.addEventListener('click',()=>active?finish():play());
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const rect=hero.getBoundingClientRect();
    hero.style.setProperty('--px',(e.clientX-rect.left)+'px');
    hero.style.setProperty('--py',(e.clientY-rect.top)+'px');
    hero.classList.add('has-pointer');
  });
  hero.addEventListener('pointerleave',()=>hero.classList.remove('has-pointer'));
  hero.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{if(active)finish()}));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)finish()});
  reduce.addEventListener('change',()=>{finish()});
  const watcher=new IntersectionObserver(entries=>{if(active&&!entries[0].isIntersecting)finish()});
  watcher.observe(hero);
  // If someone is already browsing another section, leave the entry alone.
  if(!reduce.matches&&scrollY<100&&!location.hash&&hero.getBoundingClientRect().bottom>0)play();
}
