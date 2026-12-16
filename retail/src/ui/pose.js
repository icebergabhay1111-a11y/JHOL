const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304';

export async function poseTask(canvas) {
  const {FilesetResolver, PoseLandmarker} = await import(base + '/vision_bundle.mjs');
  const files = await FilesetResolver.forVisionTasks(base + '/wasm');
  const model = await PoseLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},
    runningMode:'VIDEO',numPoses:1
  });
  const ctx = canvas.getContext('2d');
  const light = document.createElement('canvas');
  light.width = light.height = 16;
  const sample = light.getContext('2d',{willReadFrequently:true});
  let last = -1;
  return {
    close() { model.close(); ctx.clearRect(0,0,canvas.width,canvas.height); },
    frame(video) {
      if (video.currentTime === last || video.readyState < 2) return;
      last = video.currentTime;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      sample.drawImage(video,0,0,16,16);
      const pixels = sample.getImageData(0,0,16,16).data;
      let luma = 0;
      for(let i=0;i<pixels.length;i+=4) luma += .21*pixels[i]+.72*pixels[i+1]+.07*pixels[i+2];
      if (luma/256 < 45) return 'The frame is dark. Add light in front of you.';
      const landmarks = model.detectForVideo(video,performance.now()).landmarks[0];
      const torso = [11,12,24,23].map(i => landmarks?.[i]);
      if (torso.some(p => !p || p.visibility < .6 || p.x < .06 || p.x > .94 || p.y < .06 || p.y > .94)) {
        return 'Face the camera and step back until both shoulders and hips are visible.';
      }
      ctx.strokeStyle = '#a6ffbd';
      ctx.fillStyle = '#a6ffbd';
      ctx.lineWidth = 4;
      ctx.beginPath();
      torso.forEach(p => ctx.lineTo(p.x*canvas.width,p.y*canvas.height));
      ctx.closePath();
      ctx.stroke();
      for (const p of torso) {
        ctx.beginPath();
        ctx.arc(p.x*canvas.width,p.y*canvas.height,5,0,2*Math.PI);
        ctx.fill();
      }
      return Math.abs(torso[0].y-torso[1].y) > .08
        ? 'Both shoulders are visible. Stand upright and face the camera.'
        : 'Shoulder and hip landmarks visible. Enter your flat tee measurements for sizing.';
    }
  };
}
