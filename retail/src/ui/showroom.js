// Orthographic turntable. Intersect each viewing ray with the torso and
// sleeve cross sections, then sample the visible side of the cotton atlas.
export function showroom(charts, onReady) {
  const id = name => document.getElementById(name);
  const canvas=id('tee3d'), ctx=canvas.getContext('2d'), N=canvas.width;
  const frame=ctx.createImageData(N,N), pixels=frame.data, depth=new Float32Array(N*N);
  const cut=id('cut'), swatches=[...document.querySelectorAll('.colors button')];
  const {sin,cos,PI,abs,max,min,hypot}=Math;
  let angle=PI, color=0, pending=false, atlas, width, rows=[], sleeveFaces=[], cuffOpenings=[];
  const photo=new Image();
  photo.onload=()=>{
    const buffer=document.createElement('canvas');
    width=buffer.width=photo.naturalWidth;
    buffer.height=photo.naturalHeight;
    const paint=buffer.getContext('2d',{willReadFrequently:true});
    paint.drawImage(photo,0,0);
    atlas=paint.getImageData(0,0,width,buffer.height).data;
    model();
    onReady?.((target,viewAngle)=>{const previousColor=color;color=0;try{draw(viewAngle,target)}finally{color=previousColor}});
  };
  photo.src='/jersey.webp';
  function model(){
    const row=charts[cut.selectedIndex].rows[1], w=row.chest/2,h=row.length;
    id('dims').textContent='Size M  ·  '+row.chest+' cm chest width  /  '+row.shoulder+' cm shoulders  /  '+h+' cm long';
    if(!atlas)return;
    rows=[]; sleeveFaces=[]; cuffOpenings=[];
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
    }
    // Sewn tubular sleeves: separate exterior and inner walls join at an
    // annular cuff. No disc spans the opening. Coordinates match the atlas.
    for (const sign of [-1, 1]) {
      const segments=64, rings=36;
      const point=(t,a,inside)=>{
        const end=43+(1-t)*23-(inside?2:0);
        const depthRadius=(35-15*(1-t)-(inside?2:0))*scale;
        const fold=1+.025*sin(5*a+t*4)*(1-t);
        const ax=51+92*t+end*.78*cos(a)*fold;
        const ay=78+109*t-end*.63*cos(a)*fold;
        return [sign*ax*sx,(ay-190)*sy+N/2,depthRadius*sin(a)*fold,sign*ax,ay,inside];
      };
      cuffOpenings.push({sign,edge:Array.from({length:segments},(_,k)=>point(1,k*2*PI/segments,true))});
      for(let j=0;j<rings;j++)for(let k=0;k<segments;k++){
        const t=j/rings,t2=(j+1)/rings,a=k*2*PI/segments,a2=(k+1)*2*PI/segments;
        for(const inside of [false,true]){
          const v0=point(t,a,inside),v1=point(t,a2,inside),v2=point(t2,a2,inside),v3=point(t2,a,inside);
          sleeveFaces.push([v0,v1,v2],[v0,v2,v3]);
        }
        if(j===rings-1){
          const a0=point(1,a,false),a1=point(1,a2,false),b0=point(1,a,true),b1=point(1,a2,true);
          sleeveFaces.push([a0,a1,b1],[a0,b1,b0]);
        }
      }
    }
    requestDraw();
  }
  function requestDraw(){if(!pending){pending=true;requestAnimationFrame(()=>draw())}}
  function draw(viewAngle=angle, target=ctx){
    if(target===ctx)pending=false;
    const ca=cos(viewAngle),sa=sin(viewAngle);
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
    // Draw the open sleeve surfaces using the same depth buffer as the torso.
    const unit=width/760;
    const transform=([x,y,z,u,v,inner])=>[N/2+x*ca+z*sa,y,z*ca-x*sa,u,v,z,inner];
    for(const triangle of sleeveFaces){
      const [a,b,c]=triangle.map(transform),dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
      if(abs(det)<.005)continue;
      const lx=max(0,Math.ceil(min(a[0],b[0],c[0]))),rx=min(N-1,Math.floor(max(a[0],b[0],c[0])));
      const ly=max(0,Math.ceil(min(a[1],b[1],c[1]))),ry=min(N-1,Math.floor(max(a[1],b[1],c[1])));
      for(let y=ly;y<=ry;y++)for(let x=lx;x<=rx;x++){
        const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det,w=1-u-v;
        if(min(u,v,w)<0)continue;
        const z=a[2]*w+b[2]*u+c[2]*v,i=y*N+x;
        if(z<=depth[i])continue;
        const px=a[3]*w+b[3]*u+c[3]*v,py=a[4]*w+b[4]*u+c[4]*v;
        if(abs(px)<80)continue; // torso owns the overlapping shoulder fabric
        const back=a[5]*w+b[5]*u+c[5]*v<0;
        let tx=(back?570-px:191+px)*unit,ty=py*unit;
        let j=(Math.round(ty)*width+Math.round(tx))*4;
        // Where the atlas silhouette is narrower than the 3D sleeve,
        // extend edge fabric instead of painting white background.
        for(let k=0;k<36&&atlas[j]>224&&atlas[j+1]>224&&atlas[j+2]>224;k++){
          tx+=(back?Math.sign(px):-Math.sign(px))*unit;
          j=(Math.round(ty)*width+Math.round(tx))*4;
        }
        let R=atlas[j]||48,G=atlas[j+1]||48,B=atlas[j+2]||48;
        const l=(R+G+B)/3;
        if(l>220){R=G=B=52}
        if(color===1){R=min(245,212+1.18*(l-58));G=R*.969;B=R*.884}
        if(color===2){R=41+.68*(l-58);G=R+25;B=191+(l-58)*1.42}
        // Interior wall is in ambient shadow, with a subtly lighter rim.
        const inner=a[6]&&b[6]&&c[6],rim=a[6]!==b[6]||a[6]!==c[6];
        const shade=inner?.24:rim?.62:.9+.1*abs(ca);
        pixels[i*4]=R*shade;pixels[i*4+1]=G*shade;pixels[i*4+2]=B*shade;pixels[i*4+3]=255;
        depth[i]=z;
      }
    }
    // Ambient occlusion: rays looking into a cuff see shaded interior
    // cloth, including the torso wall behind it. This does not fill the hole.
    for(const {sign,edge} of cuffOpenings){
      const visibility=-sign*sa;
      if(visibility<.1)continue;
      const ring=edge.map(transform),a=ring.reduce((sum,p)=>sum.map((q,i)=>q+p[i]/ring.length),[0,0,0,0,0,0,0]);
      for(let k=0;k<ring.length;k++){
        const b=ring[k],c=ring[(k+1)%ring.length],dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
        if(abs(det)<.005)continue;
        for(let y=max(0,Math.ceil(min(a[1],b[1],c[1])));y<=min(N-1,Math.floor(max(a[1],b[1],c[1])));y++)
          for(let x=max(0,Math.ceil(min(a[0],b[0],c[0])));x<=min(N-1,Math.floor(max(a[0],b[0],c[0])));x++){
            const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det,w=1-u-v;
            if(min(u,v,w)<0)continue;
            const i=y*N+x,z=w*a[2]+u*b[2]+v*c[2];
            if(pixels[i*4+3]&&depth[i]<z-2){
              const light=1-.63*min(1,visibility*1.8);
              for(let j=0;j<3;j++)pixels[i*4+j]*=light;
            }
          }
      }
    }
    target.putImageData(frame,0,0);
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
