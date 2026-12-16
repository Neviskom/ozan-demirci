// Stüdyo Kartal · Spherical equirectangular panorama player.
// Each viewport pixel is inverse-projected into longitude/latitude on a sphere.
// The panorama is a concept illustration, not a recorded location.
(() => {
  'use strict';
  const viewer = document.getElementById('tour-viewer');
  if (!viewer) return;
  let canvas = document.getElementById('tour-canvas');
  const poster = document.getElementById('tour-poster');
  const loading = document.getElementById('tour-loading');
  const controls = document.getElementById('tour-controls');
  const compass = document.getElementById('tour-compass');
  const presets = document.getElementById('tour-presets');
  const hint = document.getElementById('tour-hint');
  const status = document.getElementById('tour-status');
  const heading = document.getElementById('tour-heading');
  const needle = document.getElementById('tour-needle');
  const fullButton = document.getElementById('tour-fullscreen');
  const plus = document.getElementById('tour-plus');
  const minus = document.getElementById('tour-minus');
  const rad = Math.PI / 180;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const wrap = angle => ((angle % 360) + 360) % 360;
  const state = { yaw: 0, pitch: 0, fov: 75 };
  let renderer = null;
  let frame = 0;
  let oldOverflow = '';

  const vertexSource = `
    attribute vec2 aPosition;
    void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
  `;
  const fragmentSource = `
    precision highp float;
    uniform sampler2D uPanorama;
    uniform vec2 uResolution;
    uniform vec3 uView;
    const float PI = 3.141592653589793;
    void main() {
      vec2 xy = (2.0 * gl_FragCoord.xy - uResolution) / uResolution.y;
      vec3 ray = normalize(vec3(xy * uView.z, 1.0));
      float cp = cos(uView.y), sp = sin(uView.y);
      ray = vec3(ray.x, ray.y * cp + ray.z * sp, ray.z * cp - ray.y * sp);
      float cy = cos(uView.x), sy = sin(uView.x);
      ray = vec3(ray.x * cy + ray.z * sy, ray.y, ray.z * cy - ray.x * sy);
      vec2 uv = vec2(fract(atan(ray.x, ray.z) / (2.0 * PI) + 0.5),
                      0.5 - asin(clamp(ray.y, -1.0, 1.0)) / PI);
      gl_FragColor = texture2D(uPanorama, uv);
    }
  `;

  function createGL(image) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) throw Error('WebGL unavailable');
    const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const textureWidth = Math.min(4096, maxTexture >= 4096 && image.width >= 2800 ? 4096 : maxTexture >= 2048 ? 2048 : 1024);
    // Power-of-two sampling permits seamless REPEAT on longitude in WebGL 1.
    const source = document.createElement('canvas');
    source.width = textureWidth;
    source.height = textureWidth / 2;
    source.getContext('2d').drawImage(image, 0, 0, source.width, source.height);
    const compile = (type, code) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw Error(message);
      }
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    const supportsHighPrecision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision > 0;
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, supportsHighPrecision ? fragmentSource : fragmentSource.replace('highp', 'mediump')));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, 'aPosition');
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, 'uPanorama'), 0);
    const res = gl.getUniformLocation(program, 'uResolution');
    const view = gl.getUniformLocation(program, 'uView');
    return {
      cap: 1800,
      paint(w, h) {
        gl.viewport(0,0,w,h);
        gl.uniform2f(res, w, h);
        gl.uniform3f(view, state.yaw * rad, state.pitch * rad, Math.tan(state.fov * rad / 2));
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
      dispose() { gl.deleteProgram(program); gl.deleteTexture(texture); gl.deleteBuffer(buffer); }
    };
  }

  // A real inverse spherical CPU renderer is available when WebGL isn't supported.
  // Same ray math as the fragment shader, at a capped resolution for older devices.
  function createCPU(image) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw Error('Canvas unavailable');
    const source = document.createElement('canvas');
    const tw = Math.min(2048,image.width);
    const th = tw / 2;
    source.width=tw; source.height=th;
    const sc = source.getContext('2d', { willReadFrequently: true });
    sc.drawImage(image,0,0,tw,th);
    const texels = sc.getImageData(0,0,tw,th).data;
    let out = null;
    return {
      cap: 620,
      paint(w,h) {
        if (!out || out.width !== w || out.height !== h) out=ctx.createImageData(w,h);
        const p=state.pitch*rad,y=state.yaw*rad, cp=Math.cos(p),sp=Math.sin(p),cy=Math.cos(y),sy=Math.sin(y);
        const scale=Math.tan(state.fov*rad/2),dst=out.data;
        let i=0;
        for(let row=0;row<h;row++){
          const ry=(1-(row+.5)*2/h)*scale;
          for(let col=0;col<w;col++){
            const rx=((col+.5)*2-w)/h*scale;
            const norm=1/Math.sqrt(rx*rx+ry*ry+1);
            const xx=(rx*cy+(cp-ry*sp)*sy)*norm;
            const yy=(ry*cp+sp)*norm;
            const zz=((cp-ry*sp)*cy-rx*sy)*norm;
            const u=(Math.atan2(xx,zz)/(2*Math.PI)+.5+1)%1;
            const v=.5-Math.asin(clamp(yy,-1,1))/Math.PI;
            const sr=(clamp(Math.floor(v*th),0,th-1)*tw+Math.floor(u*tw))*4;
            dst[i++]=texels[sr];dst[i++]=texels[sr+1];dst[i++]=texels[sr+2];dst[i++]=255;
          }
        }
        ctx.putImageData(out,0,0);
      }
    };
  }

  function updateUI() {
    const angle = Math.round(wrap(state.yaw)) % 360;
    heading.textContent = String(angle).padStart(3,'0')+'°';
    needle.style.transform='rotate('+(-angle)+'deg)';
    plus.disabled = state.fov <= 35;
    minus.disabled= state.fov >= 100;
    presets.querySelectorAll('button').forEach(btn => {
      const a = Number(btn.dataset.tourYaw);
      const delta = Math.abs(wrap(state.yaw-a+180)-180);
      btn.setAttribute('aria-pressed',String(delta<3&&Math.abs(state.pitch)<3));
    });
  }
  function render() {
    frame = 0;
    if (!renderer) return;
    const box = viewer.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const scale = Math.min(renderer.cap / Math.max(box.width,box.height), Math.min(window.devicePixelRatio||1,1.6));
    const w = Math.max(1, Math.round(box.width*scale)), h=Math.max(1,Math.round(box.height*scale));
    if(canvas.width!==w) canvas.width=w;
    if(canvas.height!==h) canvas.height=h;
    renderer.paint(w,h);
    updateUI();
  }
  function schedule() { if(!frame) frame=requestAnimationFrame(render); }
  function update(yaw=state.yaw,pitch=state.pitch,fov=state.fov,announce=false) {
    state.yaw=wrap(yaw);
    state.pitch=clamp(pitch,-89,89);
    state.fov=clamp(fov,35,100);
    schedule();
    if(announce) status.textContent='Bakış yönü '+Math.round(state.yaw)+' derece, dikey açı '+Math.round(state.pitch)+' derece.';
  }
  function reframeCanvas() {
    const replacement=canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas=replacement;
  }
  function bindInput() {
    const pointers=new Map();
    let pinchDistance=0;
    const dist = () => {
      const pts=Array.from(pointers.values());
      return pts.length<2 ? 0 : Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    };
    canvas.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      canvas.focus({preventScroll:true});
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      pinchDistance=dist();
      canvas.classList.add('tour-dragging');
      hint.hidden=true;
    });
    canvas.addEventListener('pointermove',e=>{
      const old=pointers.get(e.pointerId);
      if(!old)return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size>=2){
        const next=dist();
        if(next&&pinchDistance)update(state.yaw,state.pitch,state.fov*pinchDistance/next);
        pinchDistance=next;
        return;
      }
      const pixelsPerDegree=state.fov/Math.max(1,viewer.clientHeight);
      update(state.yaw-(e.clientX-old.x)*pixelsPerDegree,state.pitch+(e.clientY-old.y)*pixelsPerDegree);
    });
    const release=e=>{
      pointers.delete(e.pointerId);
      pinchDistance=dist();
      if(!pointers.size)canvas.classList.remove('tour-dragging');
    };
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
    canvas.addEventListener('wheel',e=>{
      if(document.activeElement!==canvas&&!e.ctrlKey)return;
      e.preventDefault();
      update(state.yaw,state.pitch,state.fov+Math.sign(e.deltaY)*5);
      hint.hidden=true;
    },{passive:false});
    canvas.addEventListener('keydown',e=>{
      const actions = {
        ArrowLeft:()=>update(state.yaw-12,state.pitch,state.fov,true),
        ArrowRight:()=>update(state.yaw+12,state.pitch,state.fov,true),
        ArrowUp:()=>update(state.yaw,state.pitch+10,state.fov,true),
        ArrowDown:()=>update(state.yaw,state.pitch-10,state.fov,true),
        '+':()=>update(state.yaw,state.pitch,state.fov-10,true),
        '=':()=>update(state.yaw,state.pitch,state.fov-10,true),
        '-':()=>update(state.yaw,state.pitch,state.fov+10,true),
        Home:()=>update(0,0,75,true)
      };
      if(actions[e.key]){e.preventDefault();actions[e.key]();hint.hidden=true;}
    });
  }
  function isFull() { return document.fullscreenElement===viewer||viewer.classList.contains('tour-maximized'); }
  function updateFullUI() {
    const title=isFull()?'Tam ekrandan çık':'Tam ekran';
    fullButton.setAttribute('aria-label',title);
    fullButton.title=title;
    schedule();
  }
  function toggleFallbackFull(active) {
    if(active){oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}
    else document.body.style.overflow=oldOverflow;
    viewer.classList.toggle('tour-maximized',active);
    updateFullUI();
    fullButton.focus({preventScroll:true});
  }
  fullButton.addEventListener('click',async()=>{
    if(viewer.classList.contains('tour-maximized'))return toggleFallbackFull(false);
    if(document.fullscreenElement===viewer){await document.exitFullscreen().catch(()=>{});return;}
    if(viewer.requestFullscreen){
      try{await viewer.requestFullscreen();updateFullUI();return;}catch(_err){ /* mobile/browser fallback */ }
    }
    toggleFallbackFull(true);
  });
  document.addEventListener('fullscreenchange',updateFullUI);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&viewer.classList.contains('tour-maximized'))toggleFallbackFull(false);
  });
  document.getElementById('tour-left').addEventListener('click',()=>update(state.yaw-25,state.pitch,state.fov,true));
  document.getElementById('tour-right').addEventListener('click',()=>update(state.yaw+25,state.pitch,state.fov,true));
  plus.addEventListener('click',()=>update(state.yaw,state.pitch,state.fov-10,true));
  minus.addEventListener('click',()=>update(state.yaw,state.pitch,state.fov+10,true));
  document.getElementById('tour-reset').addEventListener('click',()=>update(0,0,75,true));
  presets.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>update(Number(btn.dataset.tourYaw),0,75,true)));

  function start(image){
    if(Math.abs(image.width/image.height-2)>0.05)throw Error('Panorama must have 2:1 aspect ratio');
    try{renderer=createGL(image);}
    catch(_err){reframeCanvas();renderer=createCPU(image);}
    canvas.hidden=false;
    poster.hidden=true;
    loading.hidden=true;
    controls.hidden=false;compass.hidden=false;presets.hidden=false;hint.hidden=false;
    bindInput();
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      renderer=null;
      poster.hidden=false;
      canvas.hidden=true;
      loading.hidden=false;
      loading.textContent='Grafik bağlantısı yenileniyor…';
      // Restart with software mode without needing GPU context restoration.
      try{
        reframeCanvas();renderer=createCPU(image);bindInput();canvas.hidden=false;poster.hidden=true;loading.hidden=true;schedule();
      }catch(_err){
        loading.textContent='Tur geçici olarak kullanılamıyor.';
        controls.hidden=true;presets.hidden=true;compass.hidden=true;hint.hidden=true;
      }
    },{once:true});
    if('ResizeObserver' in window) new ResizeObserver(schedule).observe(viewer);
    window.addEventListener('resize',schedule,{passive:true});
    render();
  }
  const image=new Image();
  image.decoding='async';
  image.onload=()=>{
    try{start(image);}
    catch(_err){
      if(renderer?.dispose)renderer.dispose();
      renderer=null;
      canvas.hidden=true;poster.hidden=false;
      loading.hidden=false;loading.textContent='360° tur yüklenemedi. Görsel önizlemeyi inceleyebilirsiniz.';
      controls.hidden=true;compass.hidden=true;presets.hidden=true;hint.hidden=true;
    }
  };
  image.onerror=()=>{loading.textContent='360° tur yüklenemedi. Görsel önizlemeyi inceleyebilirsiniz.';};
  image.src=viewer.dataset.image;
})();
