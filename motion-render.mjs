import { formats } from './motion-presets.mjs?v=3';
import { typeStyles } from './motion-export.mjs?v=3';
import { textLayers } from './motion-looks.mjs?v=1';
import { activeAt, clamp, poseAt } from './motion-project.mjs?v=2';

const sleepError = () => new Error('Media did not finish loading.');
function eventOnce(target,event,signal) {
  return new Promise((resolve,reject) => {
    const timer = setTimeout(() => complete(sleepError()),12000);
    const success = () => complete();
    const loadError = () => complete(new Error('A media layer could not be decoded.'));
    const abort = () => complete(signal.reason ?? new Error('Cancelled.'));
    function complete(error) {
      clearTimeout(timer);
      target.removeEventListener(event,success);
      target.removeEventListener('error',loadError);
      signal.removeEventListener('abort',abort);
      if (error) reject(error);
      else resolve();
    }
    if (signal.aborted) { abort(); return; }
    target.addEventListener(event,success,{once:true});
    target.addEventListener('error',loadError,{once:true});
    signal.addEventListener('abort',abort,{once:true});
  });
}

function cover(context, element, width, height) {
  const w = element.videoWidth || element.naturalWidth;
  const h = element.videoHeight || element.naturalHeight;
  if (!w || !h) return;
  const scale = Math.max(width/w,height/h);
  context.drawImage(element,-w*scale/2,-h*scale/2,w*scale,h*scale);
}

function textLines(context,value,maxWidth) {
  const result = [];
  for (const row of value.replace(/\r\n?/g,'\n').split('\n')) {
    let line = '';
    for (const part of Array.from(row)) {
      if (line && context.measureText(line+part).width > maxWidth) {
        const last = line.lastIndexOf(' ');
        if (last > line.length * .45) {
          result.push(line.slice(0,last));
          line = line.slice(last+1);
        } else {
          result.push(line);
          line = '';
        }
      }
      line += part;
    }
    result.push(line);
  }
  return result;
}

function draw(ctx, canvas, project, elements, time, blur) {
  const { width,height } = canvas;
  const shortSide = Math.min(width,height);
  ctx.fillStyle = '#100b13';
  ctx.fillRect(0,0,width,height);
  for (const layer of project.layers) {
    if (!activeAt(layer,time)) continue;
    const p = poseAt(layer,time,project.fps,blur);
    ctx.save();
    ctx.translate(width/2+p.x*shortSide,height/2+p.y*shortSide);
    ctx.rotate(p.rotation*Math.PI/180);
    ctx.scale(p.sx,p.sy);
    ctx.globalAlpha = p.opacity;
    if (p.blur) ctx.filter = 'blur(' + p.blur * shortSide + 'px)';
    if (layer.type === 'text') {
      const style = typeStyles[layer.style];
      const size = layer.size * shortSide / 100;
      ctx.font = style.weight + ' ' + size + 'px ' + style.css;
      ctx.fillStyle = layer.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = textLines(ctx,layer.text,width*.92);
      const spacing = size * 1.12;
      const each = action => lines.forEach((line,i) => action(line, (i-(lines.length-1)/2)*spacing));
      for (const pass of textLayers(layer.finish)) {
        if (pass.role === 'outline') continue;
        ctx.save();
        ctx.globalAlpha *= pass.opacity;
        ctx.fillStyle = pass.color;
        if (pass.blur && 'filter' in ctx) ctx.filter = 'blur(' + pass.blur * size + 'px)';
        each((line,y) => ctx.fillText(line,pass.x*size,y+pass.y*size));
        ctx.restore();
      }
      if (layer.finish?.outline) {
        ctx.strokeStyle = layer.finish.tint;
        ctx.lineJoin = 'round';
        ctx.lineWidth = layer.finish.outline * size / 100;
        each((line,y) => ctx.strokeText(line,0,y));
      }
      each((line,y) => ctx.fillText(line,0,y));
    } else {
      const element = elements.get(layer.id);
      if (element && (element.tagName !== 'VIDEO' || element.readyState >= 2)) cover(ctx,element,width,height);
    }
    ctx.restore();
  }
}

async function loadLayers(project,assets,elements,signal) {
  const loads = project.layers.filter(layer => layer.visible && layer.type === 'media').map(async layer => {
    const resource = assets.get(layer.asset);
    const video = resource.type === 'video';
    const element = document.createElement(video ? 'video' : 'img');
    elements.set(layer.id,element);
    if (video) {
      element.preload = 'auto';
      element.playsInline = true;
      element.muted = true;
    }
    const ready = eventOnce(element,video ? 'loadeddata' : 'load',signal);
    element.src = resource.url;
    await ready;
  });
  await Promise.all(loads);
  await document.fonts.ready;
}

function sync(project,elements,time,isPlaying,signal) {
  const seeks = [];
  for (const layer of project.layers) {
    const video = elements.get(layer.id);
    if (!video || video.tagName !== 'VIDEO') continue;
    const desired = clamp(time-layer.start,0,Math.max(0,video.duration-.01));
    if (Math.abs(video.currentTime-desired) > (isPlaying ? .24 : .015)) {
      if (!isPlaying) seeks.push(eventOnce(video,'seeked',signal));
      video.currentTime = desired;
    }
    const plays = isPlaying && activeAt(layer,time) && time-layer.start < video.duration-.02;
    if (plays && video.paused) void video.play().catch(() => {});
    if (!plays && !video.paused) video.pause();
  }
  return seeks;
}

function recorderType() {
  if (!globalThis.MediaRecorder) return '';
  return ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(
    (mime) => MediaRecorder.isTypeSupported(mime),
  ) ?? '';
}

async function record(canvas,ctx,project,elements,signal,progress) {
  const mime = recorderType();
  if (!mime || !canvas.captureStream) throw new Error('Video export is unavailable in this browser. PNG is available.');
  signal.throwIfAborted();
  const stream = canvas.captureStream(project.fps);
  let recorder;
  let raf = 0;
  let abort = () => {};
  const chunks = [];
  let failed;
  try {
    recorder = new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});
    const completed = new Promise((resolve,reject) => {
      failed = reject;
      abort = () => reject(signal.reason ?? new Error('Cancelled.'));
      signal.addEventListener('abort',abort,{once:true});
      recorder.addEventListener('dataavailable',(event) => { if (event.data.size) chunks.push(event.data); });
      recorder.addEventListener('stop',resolve,{once:true});
      recorder.addEventListener('error',() => reject(new Error('Video encoding failed.')),{once:true});
    });
    const begin = performance.now();
    const tick = (now) => {
      try {
        const time = Math.min((now - begin) / 1000,project.length);
        sync(project,elements,time,true,signal);
        draw(ctx,canvas,project,elements,time,true);
        progress(time / project.length);
        if (time >= project.length) {
          if (recorder.state !== 'inactive') recorder.stop();
          return;
        }
        raf = requestAnimationFrame(tick);
      } catch (error) {
        failed(error);
      }
    };
    draw(ctx,canvas,project,elements,0,true);
    recorder.start(250);
    raf = requestAnimationFrame(tick);
    await completed;
    const output = new Blob(chunks,{type:recorder.mimeType || mime});
    if (!output.size) throw new Error('The browser produced an empty video.');
    return {blob:output,extension:mime.includes('mp4') ? 'mp4' : 'webm'};
  } finally {
    signal.removeEventListener('abort',abort);
    cancelAnimationFrame(raf);
    if (recorder?.state === 'recording') recorder.stop();
    stream.getTracks().forEach(track => track.stop());
  }
}

export async function renderComposition(project,assets,format,time,signal,progress) {
  const [width,height] = formats[project.ratio];
  const canvas = document.createElement('canvas');
  const scale = format === 'png' ? 1 : 2/3;
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  const ctx = canvas.getContext('2d',{alpha:false});
  if (!ctx) throw new Error('The browser could not start the canvas renderer.');
  const elements = new Map();
  try {
    await loadLayers(project,assets,elements,signal);
    signal.throwIfAborted();
    if (format === 'video') return await record(canvas,ctx,project,elements,signal,progress);
    await Promise.all(sync(project,elements,time,false,signal));
    draw(ctx,canvas,project,elements,time,false);
    signal.throwIfAborted();
    const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
    if (!blob) throw new Error('The browser could not export the PNG.');
    return {blob,extension:'png'};
  } finally {
    for (const element of elements.values()) {
      if (element.tagName === 'VIDEO') element.pause();
      element.removeAttribute('src');
      if (element.tagName === 'VIDEO') element.load();
    }
  }
}

