export function stopStream(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

export function cameraMessage(error) {
  return {
    NotAllowedError:'Camera permission was denied. Continue with manual entry.',
    NotFoundError:'No camera was found. Continue with manual entry.',
    NotReadableError:'The camera is busy or unavailable. Continue with manual entry.'
  }[error?.name] || 'Camera feature unavailable. Continue with manual entry.';
}

export function cameraControl(video, status) {
  let generation = 0;
  let stream;
  let timer;
  let dispose;
  function stop() {
    generation++;
    clearTimeout(timer);
    stopStream(stream);
    stream = undefined;
    video.srcObject = null;
    video.hidden = true;
    dispose?.();
    dispose = undefined;
  }
  async function start(prepare) {
    stop();
    const id = generation;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera unavailable');
      const task = await prepare();
      if (id !== generation) { task.close?.(); return; }
      dispose = task.close;
      const next = await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480}},audio:false});
      if (id !== generation) { stopStream(next); return; }
      stream = next;
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      async function tick() {
        if (id !== generation) return;
        try {
          const value = await task.frame(video);
          if (id !== generation) return;
          if (value !== undefined && task.onFrame) task.onFrame(value);
          else if (value !== undefined) status(value);
          timer = setTimeout(tick,100);
        } catch (error) {
          if (id === generation) { stop(); status(cameraMessage(error)); }
        }
      }
      tick();
    } catch (error) {
      if (id === generation) { stop(); status(cameraMessage(error)); }
    }
  }
  return {start,stop};
}
