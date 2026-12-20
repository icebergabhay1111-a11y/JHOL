// Orthographic turntable. Intersect each viewing ray with the torso and
// sleeve cross sections, then sample the visible side of the cotton atlas.
export function showroom(charts) {
  const id = name => document.getElementById(name);
  const canvas=id('tee3d'), ctx=canvas.getContext('2d'), N=canvas.width;
  const frame=ctx.createImageData(N,N), pixels=frame.data, depth=new Float32Array(N*N);
  const cut=id('cut'), swatches=[...document.querySelectorAll('.colors button')];
  const {sin,cos,PI,abs,max,min,hypot}=Math;
  let angle=PI, color=0, pending=false, atlas, width, rows=[];
  const photo=new Image();
  photo.onload=()=>{
    const buffer=document.createElement('canvas');
    width=buffer.width=photo.naturalWidth;
    buffer.height=photo.naturalHeight;
    const paint=buffer.getContext('2d',{willReadFrequently:true});
    paint.drawImage(photo,0,0);
    atlas=paint.getImageData(0,0,width,buffer.height).data;
    model();
  };
  photo.src='/jersey.webp';
  function model(){
    const row=charts[cut.selectedIndex].rows[1], w=row.chest/2,h=row.length;
    id('dims').textContent='Size M  ·  '+row.chest+' cm chest width  /  '+row.shoulder+' cm shoulders  /  '+h+' cm long';
    if(!atlas)return;
    rows=[];
    const unit=width/760,scale=N*.00216,sy=scale*h/73,sx=scale*w/30;
    for(let y=0;y<N;y++){
      const t=(y-N/2)/sy+190;
      if(t<8||t>371)continue;
      const line=Math.round(t*unit)*width;
      const cloth=x=>atlas[(line+x)*4]<224;
      const spans=[];
      for(let face=0;face<2;face++){
        const mid=Math.round((face?570:191)*unit);
        const bounds=[];
        for(const side of [-1,1]){
          let edge=mid+side*Math.round(189*unit);
          while(!cloth(edge)&&abs(edge-mid)>0)edge-=side;
          let split=mid+side*Math.round((97+min(9,max(0,(t-100)*.055)))*unit);
          if(abs(edge-mid)<abs(split-mid)||t>217)split=edge;
          if(t>175&&split!==edge){
            let p=split;
            while(cloth(p)&&abs(p-mid)<116*unit)p+=side;
            if(abs(p-mid)<113*unit)split=p-side;
          }
          bounds.push([split,edge]);
        }
        spans.push(bounds);
      }
      const add=(front,back,radius,offset=0)=>{
        let a=(abs(front[1]-front[0])+abs(back[1]-back[0]))*.25/unit*sx;
        if(a<1)a=1;
        const cx=((front[0]+front[1]+back[0]+back[1])*.25/unit-380.5)*sx;
        rows.push({y,line,front,back,a,cx,b:min(a*1.3,radius*scale),offset});
      };
      const [f,b]=spans;
      add([f[0][0],f[1][0]],[b[1][0],b[0][0]],min(50,18+max(0,t-14)*.65)+2*sin(t/31));
      for(const side of [0,1]){
        const front=f[side],back=b[1-side];
        if(t<218&&abs(front[1]-front[0])>1){
          const s=side?1:-1;
          const c=((front[0]+front[1])/2/unit-191)*sx;
          const r=abs(front[1]-front[0])*.5/unit*sx;
          const overlap=min(12*scale,r*.55);
          add(side ? front : [...front].reverse(),side ? back : [...back].reverse(),35);
          const sleeve=rows.at(-1);
          sleeve.cx=c-s*overlap/2;
          sleeve.a=r+overlap/2;
          sleeve.b=min(36*scale,sleeve.a*1.22);
        }
      }
    }
    requestDraw();
  }
  function requestDraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}
  function draw(){
    pending=false;
    const ca=cos(angle),sa=sin(angle);
    depth.fill(-Infinity);pixels.fill(0);
    for(const {y,line,front,back,a,b,cx} of rows){
      const radius=hypot(a*ca,b*sa), center=N/2+cx*ca;
      const ux=a*ca/radius,uz=b*sa/radius;
      const stop=min(N-1,Math.floor(center+radius));
      for(let x=max(0,Math.ceil(center-radius));x<=stop;x++){
        const u=(x-center)/radius,v=Math.sqrt(max(0,1-u*u));
        const X=u*ux-v*uz,Z=u*uz+v*ux;
        const z=Z*b*ca-(cx+X*a)*sa,i=y*N+x;
        if(depth[i]>z)continue;
        const [left,right]=Z>=0?front:back;
        const j=(line+Math.round(left+(right-left)*(.5+.499*X)))*4;
        const r=atlas[j],g=atlas[j+1],blue=atlas[j+2];
        if(r>224&&g>224&&blue>224)continue;
        depth[i]=z;
        const l=(r+g+blue)/3,print=g-blue>28||l>155;
        const shade=(.78+.22*Math.sqrt(v))*(1-.09*u*abs(sa));
        const bone=min(245,212+1.18*(l-58)),cobalt=41+.68*(l-58);
        let R=r,G=g,B=blue;
        if(color===1){
          if(print){R=G=B=35}else{R=bone;G=bone*.969;B=bone*.884}
        }else if(color===2){
          if(print){R=G=B=245}else{R=cobalt;G=cobalt+25;B=191+(l-58)*1.42}
        }
        pixels[i*4]=R*shade;pixels[i*4+1]=G*shade;pixels[i*4+2]=B*shade;pixels[i*4+3]=255;
      }
    }
    ctx.putImageData(frame,0,0);
  }
  id('frontView').onclick=()=>{angle=0;requestDraw()};
  id('backView').onclick=()=>{angle=PI;requestDraw()};
  charts.forEach(chart=>cut.add(new Option(chart.name,chart.id)));
  cut.onchange=()=>{
    document.querySelector('input[name="store"][value="'+cut.value+'"]').click();
    model();
  };
  id('stores').addEventListener('change',e=>{cut.value=e.target.value;model()});
  swatches.forEach((el,index)=>el.onclick=()=>{
    color=index;swatches.forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    id('tone').textContent=el.getAttribute('aria-label');requestDraw();
  });
  let last=null;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX};
  canvas.onlostpointercapture=()=>{last=null};
  canvas.onpointermove=e=>{
    if(last===null)return;
    angle+=(e.clientX-last)*2*PI/canvas.clientWidth;last=e.clientX;requestDraw();
  };
  function rotate(dir){angle+=dir*PI/4;requestDraw()}
  id('left').onclick=()=>rotate(-1);id('right').onclick=()=>rotate(1);
  canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowRight'?1:-1)}};
  model();
}
