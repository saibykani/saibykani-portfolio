import { BoxGeometry, Color, DirectionalLight, Fog, HemisphereLight, InstancedMesh, MeshStandardMaterial, Object3D, PerspectiveCamera, PointLight, Scene, WebGLRenderer } from "three";
import { BINS } from "./rush";
import type { Terrain } from "./terrain";

/**
 * The rush as a city. Each row of towers is one moment: left is a fast payment, right a slow one,
 * and height is how many people had that wait. New rows rise at the front and travel into the distance.
 */
const STOPS: [number, string][] = [[0, "#3f74f5"], [0.3, "#a9c6ff"], [0.5, "#ffc46b"], [0.75, "#ff8370"], [1, "#ff4a40"]];
const tint = (k: number) => {
  const i = Math.max(1, STOPS.findIndex(([p]) => p >= k));
  const [a, b] = [STOPS[i - 1], STOPS[i]];
  return new Color(a[1]).lerp(new Color(b[1]), (k - a[0]) / (b[0] - a[0]));
};

export function createCity(canvas: HTMLCanvasElement): Terrain {
  const small = window.innerWidth < 760;
  const COLS = small ? 20 : 34, ROWS = small ? 18 : 30;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5));
  const scene = new Scene();
  scene.background = new Color("#0a0f1c");
  scene.fog = new Fog("#0a0f1c", small ? 24 : 30, small ? 48 : 62);
  const camera = new PerspectiveCamera(small ? 46 : 32, 1, 0.1, 120);
  scene.add(new HemisphereLight("#dfe8ff", "#26365f", 1.5));
  const sun = new DirectionalLight("#ffffff", 2.6);
  sun.position.set(-14, 20, 14);
  scene.add(sun);
  const lamp = new PointLight("#2f62e8", 900, 60);
  lamp.position.set(-10, 12, -18);
  scene.add(lamp);
  const box = new BoxGeometry(0.74, 1, 0.74);
  box.translate(0, 0.5, 0);
  const mesh = new InstancedMesh(box, new MeshStandardMaterial({ roughness: 0.55, metalness: 0 }), COLS * ROWS);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const hues = Array.from({ length: COLS }, (_, i) => tint(i / (COLS - 1)));
  const low = new Color("#18223a"), mix = new Color(), o = new Object3D();
  for (let i = 0; i < COLS * ROWS; i++) {
    o.position.x = (i % COLS) - (COLS - 1) / 2;
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  const spots = mesh.instanceMatrix.array;
  const rows = Array.from({ length: ROWS + 1 }, () => new Float32Array(COLS));
  const now = new Float32Array(COLS * ROWS);
  let W = 0, H = 0, raf = 0, nap = 0, last = 0, born = 0, every = 200, time = 0;
  const TALL = small ? 5 : 5.6;

  const draw = (dt: number) => {
    time += dt;
    const k = raf && born ? Math.min(1, (performance.now() - born) / every) : 1;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const goal = r === 0 ? rows[0][c] * k : rows[r][c];
        now[i] += (goal - now[i]) * (dt ? Math.min(1, dt * 14) : 1);
        // Towers only grow and slide back, so just those two numbers change
        spots[i * 16 + 5] = 0.1 + now[i] * TALL;
        spots[i * 16 + 14] = -(r - 1 + k);
        mesh.setColorAt(i, mix.copy(low).lerp(hues[c], Math.min(1, now[i] * 6)));
      }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    const sway = Math.sin(time * 0.22);
    camera.position.set(sway * (small ? 3 : 7), small ? 15 : 11.5, small ? 21 : 19);
    camera.lookAt(sway * -1, small ? 2.6 : 3, -8);
    renderer.render(scene, camera);
  };
  const loop = (t: number) => {
    // Phones sleep between frames instead of waking the page for each one
    if (small) nap = window.setTimeout(() => (raf = requestAnimationFrame(loop)), 22);
    else raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    draw(dt);
  };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    W = w;
    H = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw(0);
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  return {
    push(bins) {
      const row = rows.pop()!;
      for (let c = 0; c < COLS; c++) row[c] = bins[Math.round((c / (COLS - 1)) * (BINS - 1))];
      rows.unshift(row);
      // Everything has moved back one place
      now.copyWithin(COLS, 0, COLS * (ROWS - 1));
      now.fill(0, 0, COLS);
      const t = performance.now();
      if (born) every = Math.min(400, Math.max(120, t - born));
      born = t;
      if (!raf) draw(0);
    },
    play(on) {
      cancelAnimationFrame(raf);
      clearTimeout(nap);
      raf = 0;
      last = 0;
      if (on) raf = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(nap);
      ro.disconnect();
      renderer.dispose();
    },
  };
}
