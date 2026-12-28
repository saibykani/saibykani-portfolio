import {
  AmbientLight, BufferAttribute, CanvasTexture, CircleGeometry, Color, CustomBlending, CylinderGeometry, DirectionalLight, InstancedMesh, MeshLambertMaterial, MeshMatcapMaterial, Object3D, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight,
  Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, WebGLRenderer, ZeroFactor, AdditiveBlending, DoubleSide,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Payments in orbit. Bank cards and coins circle the portrait, truly passing behind and in front of it.
 * Each card goes through a scanner: good ones are approved, a faulty one is caught and thrown out.
 *
 * One unit is one CSS pixel at the portrait's depth, so the scene lines up with the page.
 * The photo itself stays an ordinary image under the canvas. The scene only cuts a hole in its shape,
 * which hides whatever is behind it and keeps the face perfectly sharp.
 */
const DISTANCE = 1700;
const GATE = 1.22; // where on the orbit the scanner stands, in radians from the right, towards the viewer
const CW = 236, CH = 149;

type Look = { from: string; to: string; ink: string; chip: string };
const LOOKS: Look[] = [
  { from: "#2f62e8", to: "#123a9c", ink: "#ffffff", chip: "#d9e2f5" },
  { from: "#f7f9fc", to: "#c9d4ea", ink: "#0a0f1c", chip: "#aab7d2" },
  { from: "#1b2742", to: "#070b15", ink: "#ffffff", chip: "#c5d0e8" },
  { from: "#8ab4ff", to: "#4f82f0", ink: "#0a0f1c", chip: "#eef1f6" },
];

function rounded(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function face(look: Look, small: boolean) {
  const c = document.createElement("canvas");
  const k = small ? 0.5 : 1;
  c.width = 944 * k;
  c.height = 596 * k;
  const x = c.getContext("2d")!;
  x.scale(k, k);
  const g = x.createLinearGradient(0, 0, 944, 596);
  g.addColorStop(0, look.from);
  g.addColorStop(1, look.to);
  x.fillStyle = g;
  x.fillRect(0, 0, 944, 596);
  // Two broad facets, so the light has something to catch
  x.fillStyle = look.ink;
  x.globalAlpha = 0.06;
  x.beginPath();
  x.moveTo(520, 0); x.lineTo(944, 0); x.lineTo(944, 420);
  x.fill();
  x.beginPath();
  x.moveTo(300, 596); x.lineTo(944, 130); x.lineTo(944, 596);
  x.fill();
  x.globalAlpha = 1;
  // chip
  x.fillStyle = look.chip;
  x.beginPath();
  x.roundRect(70, 190, 128, 98, 18);
  x.fill();
  x.strokeStyle = "rgba(10,15,28,.45)";
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(70, 222); x.lineTo(114, 222); x.moveTo(70, 256); x.lineTo(114, 256); x.moveTo(154, 222); x.lineTo(198, 222); x.moveTo(154, 256); x.lineTo(198, 256);
  x.roundRect(114, 190, 40, 98, 8);
  x.stroke();
  // tap to pay
  x.strokeStyle = look.ink;
  x.lineWidth = 9;
  x.lineCap = "round";
  for (const r of [18, 38, 58]) {
    x.beginPath();
    x.arc(236, 239, r, -0.75, 0.75);
    x.stroke();
  }
  x.fillStyle = look.ink;
  x.font = "600 60px Jost, sans-serif";
  x.fillText("Test Bank", 66, 112);
  x.font = "500 66px Jost, sans-serif";
  x.fillText("4111  1111  1111  1111", 66, 420);
  x.font = "500 38px Jost, sans-serif";
  x.globalAlpha = 0.8;
  x.fillText("SAI KRISHNA", 66, 520);
  x.textAlign = "right";
  x.fillText("12/30", 878, 520);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = small ? 2 : 8;
  return t;
}

function coinFace() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#7f93c4";
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "#fff";
  x.lineWidth = 12;
  x.beginPath();
  x.arc(128, 128, 108, 0, 7);
  x.stroke();
  x.fillStyle = "#fff";
  x.font = "700 150px Jost, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText("\u20b9", 128, 138);
  const t = new CanvasTexture(c);
  return t;
}

/** Polished metal painted on a ball. Phones use this in place of real reflections, which cost far more. */
function polish() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(20, 0, 80, 128);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.3, "#dfe7f7");
  g.addColorStop(0.5, "#7f93c4");
  g.addColorStop(0.62, "#c5d0e8");
  g.addColorStop(1, "#34466f");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const out = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 4;
const pop = (k: number) => { const x = Math.min(1, Math.max(0, k)) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };

export interface Hero3D { destroy(): void }

export async function startHero(canvas: HTMLCanvasElement, photo: HTMLImageElement, opts: { still: boolean; cancelled: () => boolean; onReady: () => void; onLost: () => void }): Promise<Hero3D | null> {
  const host = canvas.parentElement!;
  await document.fonts.ready;
  const cut = await new TextureLoader().loadAsync(photo.currentSrc || photo.src);
  if (opts.cancelled()) return null;
  const small = window.innerWidth < 960;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: false, powerPreference: "high-performance" });
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.3 : 1.75);
  renderer.setPixelRatio(dpr);
  const scene = new Scene();
  const env = small ? null : new PMREMGenerator(renderer);
  if (env) {
    scene.environment = env.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environmentIntensity = 0.75;
  }
  const matcap = small ? polish() : null;
  const camera = new PerspectiveCamera(30, 1, 200, 5000);
  camera.position.z = DISTANCE;
  scene.add(new AmbientLight(small ? "#dfe8ff" : "#8ab4ff", small ? 1.5 : 0.35));
  const key = new DirectionalLight("#ffffff", 2.4);
  key.position.set(-500, 900, 900);
  scene.add(key);
  const rim = new PointLight("#2f62e8", 6e6, 0, 2);
  rim.position.set(300, 200, -600);
  if (!small) scene.add(rim);

  // The portrait-shaped hole
  const hole = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: cut, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: ZeroFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor }));
  hole.renderOrder = 10;
  scene.add(hole);

  const world = new Group();
  scene.add(world);

  // Cards
  const shape = rounded(CW, CH, 12);
  const bodyGeo = new ExtrudeGeometry(shape, { depth: 2.4, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 2, curveSegments: 10 });
  bodyGeo.translate(0, 0, -1.2);
  const faceGeo = new ShapeGeometry(shape, 10);
  const uv = faceGeo.attributes.uv as BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / CW + 0.5, uv.getY(i) / CH + 0.5);
  const good = new MeshBasicMaterial({ color: "#19b87a" }), bad = new MeshBasicMaterial({ color: "#ff5a4f" }), white = new MeshBasicMaterial({ color: "#ffffff" });
  const disc = new CircleGeometry(27, 40);
  const bar = (w: number, x: number, y: number, r: number) => { const g = new PlaneGeometry(w, 6.5); g.rotateZ(r); g.translate(x, y, 0.4); return g; };
  const tick = [bar(15, -8.5, -3.5, -Math.PI / 4), bar(29, 4.5, 1.5, Math.PI / 4)];
  const cross = [bar(30, 0, 0, Math.PI / 4), bar(30, 0, 0, -Math.PI / 4)];
  const COUNT = small ? 5 : 7;
  const skins = LOOKS.map((l) => face(l, small));
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const look = LOOKS[i % LOOKS.length];
    const g = new Group();
    if (!small) g.add(new Mesh(bodyGeo, new MeshStandardMaterial({ color: look.to, metalness: 0.7, roughness: 0.3 })));
    const map = skins[i % LOOKS.length];
    const mat = small ? new MeshLambertMaterial({ map }) : new MeshPhysicalMaterial({ map, roughness: 0.38, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 });
    const front = new Mesh(faceGeo, mat), back = new Mesh(faceGeo, mat);
    front.position.z = 2.1;
    back.position.z = -2.1;
    back.rotation.y = Math.PI;
    const stamp = new Group();
    const ok = new Group(), no = new Group();
    ok.add(new Mesh(disc, good), ...tick.map((t) => new Mesh(t, white)));
    no.add(new Mesh(disc, bad), ...cross.map((t) => new Mesh(t, white)));
    stamp.add(ok, no);
    stamp.position.set(CW / 2 - 14, CH / 2 - 12, 9);
    stamp.visible = false;
    g.add(front, back, stamp);
    world.add(g);
    return { g, back, mat, stamp, ok, no, slot: (i / COUNT) * Math.PI * 2, seed: i * 2.4, last: 0, stampAt: -1, thrown: -1, again: -9 };
  });

  // Coins
  const coinGeo = new CylinderGeometry(30, 30, 7, small ? 28 : 56);
  coinGeo.rotateX(Math.PI / 2);
  // Lay the design upright on both faces
  const cp = coinGeo.attributes.position, cn = coinGeo.attributes.normal, cu = coinGeo.attributes.uv as BufferAttribute;
  for (let i = 0; i < cu.count; i++) if (Math.abs(cn.getZ(i)) > 0.9) cu.setXY(i, (cp.getX(i) * Math.sign(cn.getZ(i))) / 60 + 0.5, cp.getY(i) / 60 + 0.5);
    else cu.setXY(i, 0.922, 0.5); // the edge takes the bright rim colour
  coinGeo.clearGroups();
  const relief = coinFace();
  const metal = { color: "#dfe7f7", metalness: 1, roughness: 0.22 };
  const capMat = matcap ? new MeshMatcapMaterial({ matcap, map: relief }) : new MeshStandardMaterial({ ...metal, roughness: 0.34, map: relief, bumpMap: relief, bumpScale: 6 });
  const COINS = small ? 6 : 12;
  const purse = new InstancedMesh(coinGeo, capMat, COINS); // one draw call for all of them
  purse.frustumCulled = false;
  world.add(purse);
  const m = new Object3D();
  const coins = Array.from({ length: COINS }, (_, i) => {
    return { a: i * 2.399, r: i % 3 ? 1.32 + ((i * 0.37) % 1) * 0.2 : 0.56 + ((i * 0.37) % 1) * 0.1, y: (((i * 0.61) % 1) - 0.5) * 0.62, v: 0.1 + ((i * 0.23) % 1) * 0.1, s: 0.55 + ((i * 0.47) % 1) * 0.6 };
  });

  // Scanner
  const gate = new Group();
  const glow = new MeshBasicMaterial({ color: "#8ab4ff" });
  gate.add(new Mesh(new TorusGeometry(150, 3.2, small ? 6 : 14, small ? 56 : 96), glow));
  const chrome = new Mesh(new TorusGeometry(161, 7, small ? 10 : 18, small ? 56 : 96), matcap ? new MeshMatcapMaterial({ matcap }) : new MeshStandardMaterial({ color: "#b9c7e6", metalness: 1, roughness: 0.16 }));
  gate.add(chrome);
  const sheet = new MeshBasicMaterial({ color: "#2f62e8", transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const film = new Mesh(new CircleGeometry(148, 64), sheet);
  film.renderOrder = 11;
  gate.add(film);
  world.add(gate);
  const calm = new Color("#8ab4ff"), pass = new Color("#3ddc97"), fail = new Color("#ff5a4f");
  const flash = { to: calm, k: 0 };

  let W = 1, H = 1, unit = 1, rx = 1, rz = 1;
  const at = (a: number, spread = 1, lift = 0) => {
    const x = Math.cos(a) * rx * spread, z = Math.sin(a) * rz * spread;
    // The front of the orbit dips below the face, the left side rises above the name
    return [x, -z * 0.31 - x * (x < 0 ? 0.52 : 0.2) + lift, z] as const;
  };
  const size = () => {
    const w = host.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = (Math.atan(H / 2 / DISTANCE) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    const box = photo.getBoundingClientRect(), area = canvas.getBoundingClientRect();
    const cx = box.left - area.left + box.width / 2 - W / 2, cy = H / 2 - (box.top - area.top + box.height / 2);
    hole.position.set(cx, cy, 0);
    hole.scale.set(box.width, box.height, 1);
    unit = box.height / 918;
    rx = small ? Math.min(box.height * 0.4, W * 0.5) : Math.min(box.height * 0.5, W / 2 - cx + 10 * unit);
    rz = box.height * 0.4;
    world.position.set(cx, cy + box.height * (small ? 0.02 : 0.01), 0);
    const [gx, gy, gz] = at(GATE);
    gate.position.set(gx, gy, gz);
    gate.rotation.y = 0.62;
    gate.scale.setScalar(unit * (small ? 0.72 : 0.74));
  };

  let time = opts.still ? 6 : 0, spin = 0.9, raf = 0, last = 0, seen = true, dead = false, slow = 0, n = 0, scroll = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let boost = 0;
  const step = (dt: number) => {
    time += dt;
    boost = Math.max(0, boost - dt * 0.8);
    spin += dt * (0.24 + boost * 1.6);
    look.x += (look.tx - look.x) * Math.min(1, dt * 3);
    look.y += (look.ty - look.y) * Math.min(1, dt * 3);
    camera.position.x = look.x * 130;
    camera.position.y = look.y * 70;
    // Sideways film-camera shift: the portrait's plane stays put while everything else moves in depth
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -camera.position.x / (W / 2);
    camera.projectionMatrix.elements[9] = -camera.position.y / (H / 2);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    const spread = 1 + scroll * 0.7;
    for (const [i, c] of cards.entries()) {
      const a = (((c.slot - spin) % 6.2832) + 6.2832) % 6.2832; // front to right to back
      const enter = opts.still ? 1 : out((time - 0.15 - i * 0.12) / 1.5);
      const [x, y, z] = at(a, spread * (2.6 - 1.6 * enter), Math.sin(time * 0.9 + c.seed) * 9 * unit);
      const crossed = c.last > GATE && a <= GATE && c.last - a < 1;
      c.last = a;
      if (crossed && c.thrown < 0 && time > 1.2) {
        const bug = ++n % 4 === 0;
        c.stampAt = time;
        c.ok.visible = !bug;
        c.no.visible = bug;
        flash.to = bug ? fail : pass;
        flash.k = 1;
        if (bug) c.thrown = time + 0.45;
      }
      // Round the back everything starts clean again
      if (a > 3.6 && a < 4.2) {
        if (c.thrown > 0) c.again = time;
        c.stampAt = -1;
        c.thrown = -1;
      }
      const t = c.thrown > 0 ? Math.max(0, time - c.thrown) : 0;
      c.g.visible = t < 1.7;
      c.back.visible = enter < 1 || t > 0; // only ever seen while tumbling
      c.g.position.set(x + t * 260 * unit, y + (t * 170 - t * t * 900) * unit, z + t * 320 * unit);
      c.g.rotation.set(0.12 + t * 4.2 + Math.sin(time * 0.7 + c.seed) * 0.08, -Math.cos(a) * 0.75 + t * 1.5 + (1 - enter) * 7, -0.16 + Math.sin(time * 0.5 + c.seed) * 0.08 - t * 2.6);
      c.g.scale.setScalar(unit * (small ? 0.74 : 0.84) * Math.max(0.001, enter) * (c.again > 0 ? Math.max(0.001, out(time - c.again)) : 1));
      // In shadow where the name is, so the letters stay easy to read
      const lit = small ? 1 : Math.min(1, Math.max(0.28, 1.15 + (x / rx) * 1.5));
      c.mat.color.setScalar(lit);
      if (c.mat instanceof MeshPhysicalMaterial) c.mat.envMapIntensity = lit;
      c.stamp.visible = c.stampAt > 0;
      if (c.stampAt > 0) c.stamp.scale.setScalar(Math.max(0.001, pop((time - c.stampAt) / 0.4)));
    }
    for (const [i, c] of coins.entries()) {
      const a = c.a - time * c.v - boost * 0.4;
      const [x, y, z] = at(a, c.r * spread, c.y * rz);
      m.position.set(x, y, z);
      m.rotation.set(Math.sin(time * 0.6 + c.a) * 0.3, time * 1.1 * c.s + c.a, Math.sin(time * 0.4 + c.a) * 0.25);
      m.scale.setScalar(unit * c.s * (opts.still ? 1 : out((time - 0.7) / 1.4)) + 0.001);
      m.updateMatrix();
      purse.setMatrixAt(i, m.matrix);
    }
    purse.instanceMatrix.needsUpdate = true;
    flash.k = Math.max(0, flash.k - dt * 0.9);
    glow.color.copy(calm).lerp(flash.to, Math.min(1, flash.k * 1.6));
    sheet.color.copy(glow.color);
    sheet.opacity = 0.1 + flash.k * 0.42;
    chrome.rotation.z = time * 0.4;
    gate.visible = opts.still || time > 0.6;
    if (!opts.still) gate.scale.setScalar(unit * (small ? 0.72 : 0.74) * Math.max(0.001, pop((time - 0.6) / 0.9)));
    renderer.render(scene, camera);
  };
  let budget = 0, frames = 0, pace = small ? 28 : 0, nap = 0;
  const loop = (now: number) => {
    // Asking for every frame wakes the whole page each time, so phones sleep until the next one is due
    if (pace) nap = window.setTimeout(() => (raf = requestAnimationFrame(loop)), pace - 6);
    else raf = requestAnimationFrame(loop);
    const gap = last ? now - last : 33;
    last = now;
    step(Math.min(gap, 50) / 1000);
    if (gap > 200) return;
    budget += gap;
    // Struggling for a while: draw fewer pixels
    if (++frames === 40) {
      slow = budget / frames > (pace ? pace + 14 : 25) ? slow + 1 : 0;
      budget = frames = 0;
      if (slow >= 2 && dpr > 0.8) {
        dpr = Math.max(0.75, dpr * 0.75);
        slow = 0;
        size();
      } else if (slow >= 2 && pace < 45) {
        // Still struggling: a steady slower rhythm looks better than an uneven one, and leaves room for scrolling
        pace = 45;
        slow = 0;
      }
    }
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    clearTimeout(nap);
    last = 0;
    if (!dead && seen && !document.hidden && !opts.still) raf = requestAnimationFrame(loop);
  };
  const onScroll = () => { if (seen) scroll = Math.min(1, window.scrollY / H); };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    look.tx = (e.clientX / W) * 2 - 1;
    look.ty = 1 - (e.clientY / H) * 2;
  };
  const onTap = (e: PointerEvent) => { if (seen && !(e.target as Element).closest("a, button, dialog")) boost = 1; };
  size();
  // Prepare everything without holding up the page
  await renderer.compileAsync(scene, camera);
  if (opts.cancelled()) {
    env?.dispose();
    renderer.dispose();
    return null;
  }
  step(0);
  const ro = new ResizeObserver(() => { size(); step(0); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; onScroll(); sync(); });
  io.observe(canvas);
  const lost = () => { dead = true; cancelAnimationFrame(raf); clearTimeout(nap); opts.onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", sync);
  if (!opts.still) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onTap, { passive: true });
  }
  opts.onReady();
  sync();
  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(nap);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onTap);
      env?.dispose();
      renderer.dispose();
    },
  };
}
