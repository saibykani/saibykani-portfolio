import { reducedMotion } from "./thermal";

/**
 * A sheet of liquid colour behind the page. Every section has its own palette, and where two meet
 * the colours run into each other. Drawn at a fraction of the screen's resolution: it is all soft
 * shapes, so nobody can tell, and it costs a phone very little.
 */
type RGB = [number, number, number];
interface Mood { light: boolean; c: [string, string, string, string] }
export const MOODS: Record<string, Mood> = {
  night: { light: false, c: ["#05031a", "#1b0f63", "#4a1fb8", "#0b5f8f"] },
  sapphire: { light: false, c: ["#060a3a", "#1b2bb0", "#6a1fd0", "#0a86a8"] },
  void: { light: false, c: ["#0d0730", "#0d0730", "#160b45", "#0d0730"] },
  rose: { light: false, c: ["#2a0650", "#8a1291", "#4a22c0", "#c2286e"] },
  sunset: { light: true, c: ["#ff9f88", "#ff9fc6", "#ffd08a", "#c9a6ff"] },
  gold: { light: true, c: ["#ffd9a0", "#ffc0d6", "#fff0c4", "#cdbcff"] },
  pearl: { light: true, c: ["#f3eeff", "#ddd0ff", "#c9f3f3", "#ffdcea"] },
};
export const SECTIONS: Record<string, string> = {
  top: "night", services: "night", automation: "sapphire", performance: "void", ai: "rose", "ai-projects": "rose", work: "sunset", solved: "sunset",
  tools: "sunset", experience: "gold", certifications: "pearl", fit: "pearl", "self-test": "pearl", game: "night", contact: "night",
};

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uPointer; uniform float uTime, uEdge, uSoft; // edge and softness in 0..1 of the screen, from the top
uniform vec3 uA[4], uB[4], uMid; uniform vec2 uLight; uniform float uHasMid;
out vec4 o;
float wave(vec2 p){ return sin(p.x)*sin(p.y); }
float flow(vec2 p){ return wave(p)*.5+wave(p.yx*1.9+vec2(1.7,4.1))*.3+wave(p*3.7+vec2(5.2,.8))*.2; }
vec3 sheet(vec3 c[4], float a, float b, float d){
  vec3 k=mix(c[0],c[1],smoothstep(-.45,.55,a));
  k=mix(k,c[2],smoothstep(.0,.75,b)*.85);
  return mix(k,c[3],smoothstep(.15,.8,d)*.8);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; uv.y=1.-uv.y;
  vec2 p=vec2(uv.x*uRes.x/uRes.y,uv.y)*2.1; float t=uTime*.11;
  vec2 m=(uv-uPointer)*vec2(uRes.x/uRes.y,1.); float near=exp(-dot(m,m)*7.);
  p+=m.yx*vec2(1.,-1.)*near*1.5; // the pointer stirs it
  vec2 q=vec2(flow(p+t),flow(p*1.1-t*.8+3.3));
  vec2 r=vec2(flow(p+q*1.9+vec2(1.7,9.2)+t*.6),flow(p+q*1.7+vec2(8.3,2.8)-t*.5));
  float n=flow(p+r*2.1);
  // folds of silk: narrow bright creases along the flow
  float fold=pow(.5+.5*sin(n*13.+r.x*5.+t*2.),7.);
  float k=smoothstep(uEdge-uSoft,uEdge+uSoft,uv.y+(q.x*.35+r.y*.25)*uSoft*1.3);
  vec3 a=sheet(uA,n,r.x,q.y), b=sheet(uB,n,r.x,q.y);
  vec3 c=uHasMid>.5?(k<.5?mix(a,uMid,k*2.):mix(uMid,b,k*2.-1.)):mix(a,b,k);
  float light=mix(uLight.x,uLight.y,k);
  c+=mix(vec3(.10,.09,.16),vec3(.10),light)*fold*(.55+near);
  // keep text readable: dark sheets stay dark, light ones stay light
  float l=dot(c*c,vec3(.2126,.7152,.0722));
  c*=mix(min(1.,sqrt(.085/max(l,1e-4))),1.,light);
  c=mix(c,vec3(1.),light*clamp((.56-l)*1.6,0.,.7));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  o=vec4(c,1.);
}`;
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;

const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const flat = (m: Mood) => new Float32Array(m.c.flatMap(rgb));

export function startAurora(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("Background effect unavailable", gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { res: u("uRes"), ptr: u("uPointer"), time: u("uTime"), edge: u("uEdge"), soft: u("uSoft"), a: u("uA"), b: u("uB"), mid: u("uMid"), has: u("uHasMid"), light: u("uLight") };

  const small = window.innerWidth < 760;
  const still = reducedMotion();
  const root = document.documentElement;
  let stops: { top: number; bottom: number; from: string; to: string }[] = [];
  let first = "night";
  let raf = 0, last = 0, time = 40, slow = 0, dead = false;
  const ptr = { x: 0.7, y: 0.4, tx: 0.7, ty: 0.4 };

  /** Where one mood hands over to the next, in page pixels. */
  const measure = () => {
    stops = [];
    let mood: string | null = null, end = 0;
    for (const s of document.querySelectorAll<HTMLElement>("main > section")) {
      const m = SECTIONS[s.id];
      if (!m) continue;
      const r = s.getBoundingClientRect();
      const top = r.top + window.scrollY;
      if (mood === null) first = m;
      else if (m !== mood) stops.push({ top: end, bottom: top, from: mood, to: m });
      mood = m;
      end = top + r.height;
    }
  };
  const size = () => {
    const k = small ? 0.34 : 0.5;
    canvas.width = Math.max(2, Math.round(window.innerWidth * k));
    canvas.height = Math.max(2, Math.round(window.innerHeight * k));
    gl.viewport(0, 0, canvas.width, canvas.height);
    measure();
  };

  const draw = () => {
    const y = window.scrollY, h = window.innerHeight;
    // The hand-over nearest the middle of the screen; everything else is a single mood
    let s = null, best = Infinity, mood = first;
    for (const x of stops) {
      const mid = (x.top + x.bottom) / 2 - y;
      if (mid < h / 2) mood = x.to;
      const d = Math.abs(mid - h / 2);
      if (d < best && x.top - y < h * 1.1 && x.bottom - y > -h * 0.1) [s, best] = [x, d];
    }
    const A = MOODS[s ? s.from : mood], B = MOODS[s ? s.to : mood];
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.ptr, ptr.x, ptr.y);
    gl.uniform1f(U.time, time);
    gl.uniform1f(U.edge, s ? ((s.top + s.bottom) / 2 - y) / h : 2);
    gl.uniform1f(U.soft, s ? Math.max(0.04, ((s.bottom - s.top) / h) * 0.34) : 0.1);
    gl.uniform3fv(U.a, flat(A));
    gl.uniform3fv(U.b, flat(B));
    gl.uniform2f(U.light, +A.light, +B.light);
    gl.uniform1f(U.has, A.light !== B.light ? 1 : 0);
    gl.uniform3f(U.mid, 0.86, 0.32, 0.66);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const gap = now - last;
    if (small && gap < 30) return; // 30 frames a second is plenty for something this soft
    last = now;
    if (gap < 200) {
      time += gap / 1000;
      slow = gap > (small ? 70 : 45) ? slow + 1 : Math.max(0, slow - 0.4);
      if (slow > 24) return off(); // too much for this device: back to plain colours
    }
    ptr.x += (ptr.tx - ptr.x) * 0.05;
    ptr.y += (ptr.ty - ptr.y) * 0.05;
    draw();
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    ptr.tx = e.clientX / window.innerWidth;
    ptr.ty = e.clientY / window.innerHeight;
  };
  const wake = () => {
    cancelAnimationFrame(raf);
    last = performance.now();
    if (!document.hidden && !still && !dead) raf = requestAnimationFrame(loop);
  };
  const ro = new ResizeObserver(() => {
    measure();
    if (still) draw();
  });
  function off() {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    root.classList.remove("fx");
    window.removeEventListener("resize", size);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", draw);
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", off);
  }
  size();
  ro.observe(document.querySelector("main")!);
  window.addEventListener("resize", size);
  canvas.addEventListener("webglcontextlost", off);
  document.addEventListener("visibilitychange", wake);
  if (still) window.addEventListener("scroll", draw, { passive: true });
  else window.addEventListener("pointermove", move, { passive: true });
  draw();
  root.classList.add("fx");
  wake();
  return off;
}
