/**
 * Draws a portrait as heat particles with plain WebGL2 (no 3D library).
 * Everything moves on the GPU; the CPU only updates a handful of uniforms per frame.
 */
const VERT = `#version 300 es
precision highp float;
in vec4 a; // x, y, brightness, seed
uniform float uTime, uPhoto, uForm, uScroll, uPx, uShock;
uniform vec2 uScale, uOffset, uPointer, uTilt, uShockAt;
out float vHeat; out float vAlpha;
float h(float n){ return fract(sin(n)*43758.5453); }
void main(){
  float lum=a.z, seed=a.w;
  vec2 p=a.xy;
  // assemble from a wide drifting cloud
  float f=clamp(uForm*1.7-seed*.7,0.,1.); f=1.-pow(1.-f,4.);
  float ang=seed*6.2831*7., rad=.7+h(seed*91.)*1.5;
  vec2 cloud=vec2(cos(ang),sin(ang)*.8)*rad;
  // breathing
  p+=vec2(sin(p.y*9.+uTime*1.3+seed*4.)+sin(p.x*5.-uTime*.9),
          cos(p.x*8.-uTime*1.1+seed*5.)+sin(p.y*6.+uTime*.7))*.0025*(.35+h(seed*17.));
  // a band of heat travels down every seven seconds
  float band=a.y-1.25+mod(uTime,7.)*.62;
  float sweep=exp(-band*band*90.)*step(.99,uForm);
  p.x+=sweep*(h(seed*61.)-.5)*.09; p.y+=sweep*.02;
  // a few embers rise off the shoulders
  float ember=step(.95,h(seed*311.))*step(lum,.3)*max(step(.5,abs(a.x)),step(.62,a.y)), life=fract(uTime*.16+seed*9.);
  p+=ember*vec2(sin(seed*50.+life*5.)*.14,life*.8);
  // the pointer warms the skin and lifts it slightly, never opening a gap
  vec2 d=p-uPointer; float g=exp(-dot(d,d)*16.);
  p+=d*g*.16;
  // a click sends a ring outwards
  vec2 e=p-uShockAt; float r=length(e)-uShock*1.9;
  float ring=exp(-r*r*40.)*max(0.,1.-uShock*.75);
  p+=normalize(e+1e-4)*ring*(.015+.035*h(seed*77.));
  // bright areas sit closer, so tilting reads as depth
  p+=uTilt*(lum-.35)*.13*(1.-uPhoto);
  p=mix(cloud,p,f);
  p.y+=uScroll*(.35+h(seed*7.)*1.4); p.x+=(h(seed*23.)-.5)*uScroll*1.5;
  gl_Position=vec4(p*uScale+uOffset,0.,1.);
  float hot=g*.2+sweep*.3+ring*.3;
  gl_PointSize=uPx*(1.15+lum*1.5+hot*3.*(1.-uPhoto*.75))*(ember>.5?1.4:1.);
  vHeat=clamp(pow(lum,.62)*.84+hot+ember*.35*(1.-life),0.,1.);
  // once the photo is showing it stays clean: only the rising embers remain
  float seen=1.-uPhoto;
  vAlpha=(.34+lum*.66+hot)*(ember>.5?smoothstep(.1,.35,life)*(1.-life):seen)*mix(.5,1.,f)*(1.-smoothstep(.35,1.,uScroll));
}`;

const FRAG = `#version 300 es
precision mediump float;
in float vHeat; in float vAlpha; out vec4 o;
vec3 iron(float t){
  vec3 c0=vec3(.10,.06,.24),c1=vec3(.28,.12,.56),c2=vec3(.62,.12,.52),c3=vec3(.88,.20,.36),
       c4=vec3(.98,.46,.16),c5=vec3(1.,.76,.32),c6=vec3(1.,.96,.84);
  float x=t*6.;
  vec3 c=mix(c0,c1,clamp(x,0.,1.)); c=mix(c,c2,clamp(x-1.,0.,1.)); c=mix(c,c3,clamp(x-2.,0.,1.));
  c=mix(c,c4,clamp(x-3.,0.,1.)); c=mix(c,c5,clamp(x-4.,0.,1.)); return mix(c,c6,clamp(x-5.,0.,1.));
}
void main(){
  float d=length(gl_PointCoord-.5);
  float a=smoothstep(.5,.22,d)*vAlpha;
  o=vec4(iron(vHeat)*a,a);
}`;

import { isPaused, onMotionChange } from "./motion";

export interface Portrait {
  destroy(): void;
}

function loadMap(src: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const x = c.getContext("2d", { willReadFrequently: true });
      if (!x) return reject(new Error("no 2d context"));
      x.drawImage(img, 0, 0);
      resolve(x.getImageData(0, 0, c.width, c.height));
    };
    img.onerror = () => reject(new Error("portrait map failed to load"));
    img.src = src;
  });
}

const idle = () =>
  new Promise<void>((r) => ("requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 300 }) : setTimeout(r, 16)));

/** Scatter points over the photo, denser where it is brighter. Called in small slices to keep the page responsive. */
function sample(map: ImageData, count: number): Float32Array {
  const { width: w, height: h, data } = map;
  const out = new Float32Array(count * 4);
  let n = 0;
  for (let guard = 0; n < count && guard < count * 40; guard++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const lum = data[((y | 0) * w + (x | 0)) * 4] / 255;
    if (lum < 0.045 || Math.random() > 0.16 + lum * 1.1) continue;
    out[n * 4] = (x / w) * 2 - 1;
    out[n * 4 + 1] = 1 - (y / h) * 2;
    out[n * 4 + 2] = lum;
    out[n * 4 + 3] = Math.random();
    n++;
  }
  return out;
}

export async function createPortrait(
  canvas: HTMLCanvasElement,
  opts: { still: boolean; onReady: () => void; onLost: () => void; cancelled: () => boolean },
): Promise<Portrait | null> {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(prog));
    return null;
  }

  const host = canvas.parentElement!;
  const map = await loadMap("/portrait-map.webp");
  if (opts.cancelled()) return null;
  const small = window.innerWidth < 760;
  const base = small ? 24000 : 60000;

  gl.useProgram(prog);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, base * 16, gl.STATIC_DRAW);
  const SLICE = 4000;
  let ready = 0;
  let dead = false;
  const fill = async (upTo: number) => {
    while (ready < upTo && !dead && !opts.cancelled()) {
      const part = sample(map, Math.min(SLICE, upTo - ready));
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, ready * 16, part);
      ready += part.length / 4;
      await idle();
    }
  };
  await fill(base);
  if (opts.cancelled()) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = Object.fromEntries(
    ["uTime", "uPhoto", "uShock", "uShockAt", "uForm", "uScroll", "uPx", "uScale", "uOffset", "uPointer", "uTilt"].map((n) => [
      n,
      gl.getUniformLocation(prog, n),
    ]),
  );

  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  let photo = opts.still ? 1 : 0;
  let shock = 9; // seconds since the last click
  let form = opts.still ? 1 : 0;
  let time = 0;
  let raf = 0;
  let last = 0;
  let onScreen = true;
  let scroll = 0;
  let cssH = 1;
  const pointer = { x: 9, y: 9, tx: 9, ty: 9 };
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let scale: [number, number] = [1, 1];
  let offset: [number, number] = [0, 0];

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    cssH = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const narrow = w < 760;
    // portrait height in CSS px, then into clip space
    const ph = narrow ? Math.min(h * 0.72, w * 1.3) : Math.min(h * 1.02, w * 0.78);
    const pw = (ph * map.width) / map.height;
    scale = [pw / w, ph / h];
    // Keep the white shirt clear of the end of the name, whatever the screen width
    const nameEnd = Math.max(w * 0.04, (w - 1312) / 2) + Math.min(144, w * 0.084) * 7.1;
    const clearX = Math.min(0.5, Math.max(0.41, ((nameEnd + pw * 0.1) / w) * 2 - 1));
    offset = narrow ? [0, 1 - ph / h - 0.1] : [clearX, -0.13];
    host.style.setProperty("--pw", `${pw}px`);
    host.style.setProperty("--ph", `${ph}px`);
    host.style.setProperty("--px", `${((offset[0] + 1) / 2) * w}px`);
    host.style.setProperty("--py", `${((1 - offset[1]) / 2) * h}px`);
    gl.uniform2f(u.uScale, ...scale);
    gl.uniform2f(u.uOffset, ...offset);
    gl.uniform1f(u.uPx, (ph / 760) * 1.22 * dpr * (narrow ? 1.45 : 1));
  };

  let frames = 0;
  let acc = 0;
  let slow = 0;

  const draw = () => {
    gl.uniform1f(u.uTime, time);
    const clear = photo * (1 - Math.min(1, scroll * 5));
    gl.uniform1f(u.uPhoto, clear);
    host.style.setProperty("--photo", clear.toFixed(3));
    gl.uniform1f(u.uShock, shock);
    gl.uniform1f(u.uForm, form);
    gl.uniform1f(u.uScroll, scroll);
    gl.uniform2f(u.uPointer, pointer.x, pointer.y);
    gl.uniform2f(u.uTilt, tilt.x, tilt.y);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, ready);
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = last ? now - last : 16.7;
    last = now;
    const s = Math.min(dt, 50) / 1000;
    time += s;
    form = Math.min(1, form + s / 1.25);
    shock += s;
    if (form > (small ? 0.02 : 0.5)) photo = Math.min(1, photo + s / 0.7);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, s * 9);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, s * 9);
    tilt.x += (tilt.tx - tilt.x) * Math.min(1, s * 4);
    tilt.y += (tilt.ty - tilt.y) * Math.min(1, s * 4);
    draw();
    if (dt < 250) {
      frames++;
      acc += dt;
    }
    if (acc >= 500) {
      const ms = acc / frames;
      // Two slow seconds in a row at rest: draw fewer pixels.
      slow = ms > 24 ? slow + 1 : 0;
      if (slow >= 4 && dpr > 0.8) {
        dpr = Math.max(0.75, dpr * 0.72);
        slow = 0;
        resize();
      }
      frames = 0;
      acc = 0;
    }
  };

  const running = () => !dead && onScreen && !document.hidden && !opts.still && !isPaused();
  const sync = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (running()) raf = requestAnimationFrame(loop);
  };

  const onScroll = () => {
    if (onScreen) scroll = opts.still ? 0 : Math.min(1, window.scrollY / cssH);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !onScreen) return;
    const cx = (e.clientX / canvas.clientWidth) * 2 - 1;
    const cy = 1 - ((e.clientY + window.scrollY) / canvas.clientHeight) * 2;
    pointer.tx = (cx - offset[0]) / scale[0];
    pointer.ty = (cy - offset[1]) / scale[1];
    if (pointer.x > 8) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    tilt.tx = cx;
    tilt.ty = cy;
    host.style.setProperty("--mx", cx.toFixed(3));
    host.style.setProperty("--my", cy.toFixed(3));
  };

  const onClick = (e: PointerEvent) => {
    if (!onScreen || (e.target as Element).closest("a, button, dialog")) return;
    const cx = (e.clientX / canvas.clientWidth) * 2 - 1;
    const cy = 1 - ((e.clientY + window.scrollY) / canvas.clientHeight) * 2;
    gl.uniform2f(u.uShockAt, (cx - offset[0]) / scale[0], (cy - offset[1]) / scale[1]);
    shock = 0;
  };

  resize();
  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    onScroll();
    sync();
  });
  io.observe(canvas);
  const onLost = () => {
    dead = true;
    cancelAnimationFrame(raf);
    opts.onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onClick, { passive: true });
  const offMotion = onMotionChange(sync);
  onScroll();
  draw();
  opts.onReady();
  sync();

  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      offMotion();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onClick);
    },
  };
}
