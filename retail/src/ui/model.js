function mist(smoke){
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
  const particles=Array.from({length:52},(_,i)=>({
    x:hash(i,5)*2-1,y:hash(i,13)*2-1,size:90+hash(i,22)*168,phase:hash(i,31)*.24,
    drift:hash(i,37)*.9+.5,spin:hash(i,17)*Math.PI*2
  }));
  function drawSmoke(t){
    smoke.clearRect(0,0,W,H);
    const ox=W*.5,oy=H*.56;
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
  return drawSmoke;
}

// Each garment has six individually photographed-style poses. Keep a single
// decoded sheet on screen and cancel stale loads when the selection changes.
export function fitModel(host){
  host.innerHTML='<div class="fit-film"><img alt=""><canvas width="600" height="600" aria-hidden="true"></canvas><button type="button" aria-label="Replay fit check">↻ Replay</button></div>';
  const img=host.querySelector('img'),button=host.querySelector('button');
  const ctx=host.querySelector('canvas').getContext('2d'),fog=mist(ctx);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let pendingImage=null,run=0,raf,visible=false,ready=false,waiting=false,first=true;
  function swap(){if(pendingImage){img.src=pendingImage.src;img.alt=pendingImage.alt;pendingImage=null}}
  function pose(n){img.style.transform='translate('+(-100*(n%3)/3)+'%,'+(-50*Math.floor(n/3))+'%)'}
  function stop(){cancelAnimationFrame(raf);ctx.clearRect(0,0,600,600);pose(5)}
  function play(){
    stop();
    if(!ready||!visible||reduced.matches){swap();return}
    waiting=false;
    const t0=performance.now();
    let prev=-1;
    function tick(now){
      const t=(now-t0)/1000;
      if(t>=.4)swap();
      if(t>4.3){stop();return}
      const frame=[.55,1.14,1.94,2.77,3.48].filter(k=>t>=k).length;
      if(frame!==prev){pose(frame);prev=frame}
      if(t<2.1)fog(t);else ctx.clearRect(0,0,600,600);
      raf=requestAnimationFrame(tick);
    }
    tick(t0);
  }
  button.onclick=play;
  reduced.onchange=()=>{stop();swap();button.hidden=reduced.matches};
  button.hidden=reduced.matches;
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;
    if(!visible){stop();swap()}else if(waiting)play();
  },{threshold:0.1}).observe(host);
  return async (cut,tone)=>{
    const token=++run;
    const next=new Image();
    next.src='/model'+cut+tone+'.webp';
    try{await next.decode()}catch{if(token===run)button.textContent='Preview unavailable';return}
    if(token!==run)return;
    stop();ready=true;waiting=true;
    pendingImage=next;
    next.alt='Model wearing the '+['charcoal','bone','cobalt'][tone]+' '+({A:'boxy',B:'drop-shoulder',C:'enzyme washed'})[cut]+' tee';
    button.textContent='↻ Replay';
    if(first||!visible||reduced.matches){swap();first=false;img.style.visibility='visible'}
    if(visible)play();
  };
}
