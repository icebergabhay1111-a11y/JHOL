// Local software renderer. The depth buffer keeps the sleeves, collar and print
// correctly occluded even on devices with WebGL disabled.
export function showroom(charts) {
  const id = name => document.getElementById(name);
  const canvas=id('tee3d'), ctx=canvas.getContext('2d'), N=canvas.width;
  const frame=ctx.createImageData(N,N), pixels=frame.data, depth=new Float32Array(N*N);
  const cut=id('cut'), swatches=[...document.querySelectorAll('.colors button')];
  const {sin,cos,PI,abs,max,min,hypot}=Math;
  let angle=PI-.32, color=0, vertices=[], faces=[], pending=false;
  const texture=document.createElement('canvas');
  texture.width=texture.height=512;
  const ink=texture.getContext('2d');
  ink.strokeStyle=ink.fillStyle='white';
  for(let k=0;k<12;k++){
    ink.beginPath(); ink.lineWidth=k%4===0?9:3;
    ink.ellipse(256,256,230,48+6*k,-.72+k*.049,0,2*PI);
    ink.stroke();
  }
  ink.font='italic 1000 98px Arial'; ink.fillText('JHOL',111,288);
  ink.font='bold 17px monospace';ink.fillText('ORBIT   /   001',270,438);
  const mask=ink.getImageData(0,0,512,512).data;
  function surface(rows, cols, point) {
    const offset=vertices.length;
    for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
      vertices.push(point(2*PI*i/cols,j/rows));
      if(j===rows)continue;
      const a=offset+j*cols+i,b=offset+j*cols+(i+1)%cols;
      faces.push([a,b,b+cols],[a,b+cols,a+cols]);
    }
  }
  function model(){
    vertices=[];faces=[];
    const row=charts[cut.selectedIndex].rows[1], w=row.chest/2,h=row.length;
    const start=-h/2, end=h/2;
    id('dims').textContent='Size M  ·  '+row.chest+' cm chest width  /  '+row.shoulder+' cm shoulders  /  '+h+' cm long';
    // Horizontal rings from neck to shoulder, then down to the stitched hem.
    surface(96,144,(a,t)=>{
      const s=sin(a),c=cos(a),q=min(1,t*6),v=max(0,(t-1/6)*1.2);
      const fold=(1.3*sin(11*a+v*3)+.65*sin(19*a-v*4)+.35*sin(28*a+v*7))*(.15+.85*abs(s))*(.3+v);
      const x=s*(10+(row.shoulder/2-10)*q+(w-row.shoulder/2)*v-1.4*sin(PI*v)+fold);
      const y=start+3*max(0,c)*(1-q)+q*6+(h-6)*v+v*v*(.6*sin(7*a)+.6*cos(3*a));
      const z=c*(7+q*6+sin(PI*v)*1.2+fold+.48*sin(5*a+v*8));
      return [x,y,z,t<.021||t>.975?.72:1,c<0?1:2];
    });
    for(const side of [-1,1])surface(42,80,(a,t)=>{
      const r=11+.85*sin(a*5+t*3)+.6*sin(9*a-t*2);
      return [side*(row.shoulder/2-8+15*t+cos(a)*r*.87),start+13+t*20-cos(a)*r*.57,10.7*sin(a)*(1+.052*cos(6*a+t*4)),t>.93?.72:1,0];
    });
    surface(10,96,(a,t)=>[(10+.8*sin(t*PI))*sin(a),start+3*max(0,cos(a))+2*t-1,(7+.7*sin(t*PI))*cos(a),.64,0]);
    requestDraw();
  }
  function requestDraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}
  function draw(){
    pending=false;
    const ca=cos(angle),sa=sin(angle),base=[[66,68,71],[221,213,191],[45,77,215]][color];
    const dye=[[190,255,72],[39,38,32],[246,246,238]][color];
    depth.fill(-Infinity);pixels.fill(0);
    const points=vertices.map(([x,y,z,seam,print])=>{
      const X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*.994+Z*.105;
      const scale=N*.0088*210/(210-Z);
      return [N/2+X*scale,N/2+Y*scale,Z-y*.105,x,y,seam,print];
    });
    for(const [ia,ib,ic] of faces){
      const a=points[ia],b=points[ib],c=points[ic];
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
      if(abs(det)<.001)continue;
      const zx=((b[2]-a[2])*ey-(c[2]-a[2])*dy)/det*5.6;
      const zy=((c[2]-a[2])*dx-(b[2]-a[2])*ex)/det*5.6;
      const len=hypot(zx,zy,1);
      const light=(.53+.72*max(0,(.48*zx+.63*zy+.62)/len)+.35*(1-1/len)**3)*a[5];
      const x0=max(0,Math.floor(min(a[0],b[0],c[0]))),x1=min(N-1,max(a[0],b[0],c[0]));
      const y0=max(0,Math.floor(min(a[1],b[1],c[1]))),y1=min(N-1,max(a[1],b[1],c[1]));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det;
        if(u<0||v<0||u+v>1)continue;
        const w=1-u-v,z=w*a[2]+u*b[2]+v*c[2],i=y*N+x;
        if(z<=depth[i])continue;
        depth[i]=z;
        const X=w*a[3]+u*b[3]+v*c[3],Y=w*a[4]+u*b[4]+v*c[4];
        const back=a[6]===1;
        const tx=Math.floor(256+(back?-X*12:(X-12)*46)),ty=Math.floor(256+(back?(Y+4)*12:(Y+14)*46));
        const printed=a[6]&&tx>=0&&ty>=0&&tx<512&&ty<512&&mask[(ty*512+tx)*4+3]>80;
        const rgb=printed?dye:base,grain=((i*97^(i>>4)*197)%17-8)*.77;
        for(let k=0;k<3;k++)pixels[i*4+k]=rgb[k]*light+grain;
        pixels[i*4+3]=255;
      }
    }
    ctx.putImageData(frame,0,0);
  }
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
