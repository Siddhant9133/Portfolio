/* 3D skill keyboard for the hero. Source: src/keyboard.js, bundled with three.js
   into assets/keyboard.js:  npx esbuild src/keyboard.js --bundle --minify --format=iife --outfile=assets/keyboard.js */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, MeshPhysicalMaterial, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap, PMREMGenerator, DirectionalLight,
  PointLight, Raycaster, Vector2, Vector3
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const KEYS = [
  // label, column, row, width, style
  ['HTML', 0, 0, 1, 'white'], ['CSS', 1, 0, 1, 'violet'], ['JS', 2, 0, 1, 'white'], ['TS', 3, 0, 1, 'violet'],
  ['React', 0, 1, 1, 'violet'], ['Next', 1, 1, 1, 'white'], ['Liquid', 2, 1, 1, 'violet'], ['API', 3, 1, 1, 'white'],
  ['Git', 0, 2, 1, 'white'], ['Hire me', 1, 2, 3, 'lilac']
];
const LOOK = {
  white: { cap: 0xf1edf8, ink: '#1a0836' },
  violet: { cap: 0x4a1aa8, ink: '#ffffff' },
  lilac: { cap: 0x8248ff, ink: '#1a0836' }
};
const UNIT = 1.1;

function capGeometry(width) {
  const w = width * UNIT - 0.1;
  const geo = new RoundedBoxGeometry(w, 0.62, 1, 6, 0.11);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + 0.31) / 0.62;            // 0 at the base, 1 at the top
    p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * Math.min(Math.abs(p.getX(i)), 0.13) * t);
    p.setZ(i, p.getZ(i) * (1 - 0.24 * t));
  }
  geo.computeVertexNormals();
  return geo;
}

function legend(text, ink, width) {
  const c = document.createElement('canvas');
  c.width = 256 * width;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const font = (px) => { g.font = '700 ' + px + 'px Inter, "Segoe UI", sans-serif'; };
  font(100);
  font(Math.min(width > 1 ? 120 : 88, (100 * 178 * width) / g.measureText(text).width));   // keep clear of the edges
  g.fillText(text, c.width / 2, 134);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

window.startKeyboard = function (canvas, { calm, onPress }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const env = new PMREMGenerator(renderer);
  scene.environment = env.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  const board = new Group();
  scene.add(board);

  const sun = new DirectionalLight(0xffffff, 2.7);
  sun.position.set(-4, 8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const rim = new PointLight(0x8d5bff, 60, 14);
  rim.position.set(4.5, 1.4, -3.6);
  scene.add(rim);
  const under = new PointLight(0x8d5bff, 3.5, 5);
  under.position.set(0, 0.16, 0.2);
  board.add(under);

  const plate = new Mesh(
    new RoundedBoxGeometry(4 * UNIT + 0.42, 0.42, 3 * UNIT + 0.42, 6, 0.18),
    new MeshPhysicalMaterial({ color: 0x21094a, metalness: 0.35, roughness: 0.3, clearcoat: 0.8 })
  );
  plate.position.y = -0.3;
  plate.receiveShadow = true;
  board.add(plate);

  const keys = KEYS.map(([name, col, row, width, style], i) => {
    const key = new Group();
    const x = (col + width / 2 - 2) * UNIT;
    const z = (row - 1) * UNIT;
    key.position.set(x, 0.3, z);
    const cap = new Mesh(capGeometry(width), new MeshPhysicalMaterial({
      color: LOOK[style].cap, roughness: style === 'lilac' ? 0.24 : 0.42, clearcoat: style === 'lilac' ? 1 : 0.45, clearcoatRoughness: 0.18
    }));
    cap.castShadow = cap.receiveShadow = true;
    const top = new Mesh(new PlaneGeometry(0.74 * width, 0.74), new MeshBasicMaterial({ map: legend(name, LOOK[style].ink, width), transparent: true, toneMapped: false }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.313;
    key.add(cap, top);
    cap.userData.key = i;
    board.add(key);
    return { name, key, cap, x, z, y: calm ? 0 : 5 + i * 0.55, v: 0, down: 0 };
  });

  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const ripple = (from) => keys.forEach(async (k) => {
    const far = Math.hypot(k.x - from.x, k.z - from.z);
    if (far < 0.1) return;
    await wait(far * 85);
    k.v -= 2.6 / (1 + far);
  });
  const press = async (k, tell) => {
    k.down = 1;
    if (tell) onPress(k.name);
    if (!calm) ripple(k);
    draw();
    await wait(150);
    k.down = 0;
  };

  /* Pointer */
  const ray = new Raycaster();
  const at = new Vector2(9, 9);
  const lean = new Vector2();
  const aim = new Vector2();
  let hover = null;
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    at.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(at, camera);
    const hit = ray.intersectObjects(keys.map((k) => k.cap))[0];
    return hit ? keys[hit.object.userData.key] : null;
  };
  canvas.addEventListener('pointermove', (e) => {
    hover = e.pointerType === 'mouse' ? pick(e) : null;
    canvas.style.cursor = hover ? 'pointer' : '';
  });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  canvas.addEventListener('click', (e) => { const k = pick(e); if (k) press(k, true); });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') aim.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  }, { passive: true });

  // Typing anywhere on the page taps the keys too.
  window.addEventListener('keydown', (e) => {
    if (!running || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const list = keys.filter((k) => k.name[0].toLowerCase() === e.key.toLowerCase());
    press(list[0] || keys[e.key.charCodeAt(0) % 9], Boolean(list[0]) && list[0].name !== 'Hire me');
  });

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const back = Math.max(1, 1.16 / camera.aspect);   // step back on narrow canvases
    camera.position.copy(new Vector3(0, 8.7, 8.9).multiplyScalar(back));
    camera.lookAt(0, -0.1, 0);
    camera.updateProjectionMatrix();
    draw();
  };

  let running = false, last = 0, clock = 0, idle = 0;
  function draw() {
    board.rotation.set(lean.y * 0.28, -0.5 + lean.x * 0.55, 0);
    keys.forEach((k) => { k.key.position.y = 0.3 + k.y; });
    renderer.render(scene, camera);
  }
  function step(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.033);
    last = now;
    clock += dt;
    idle += dt;
    lean.lerp(aim, 1 - Math.exp(-dt * 4));
    keys.forEach((k) => {
      const goal = k.down ? -0.27 : k === hover ? -0.09 : 0;
      k.v += ((goal - k.y) * 260 - k.v * 19) * dt;
      k.y = Math.max(k.y + k.v * dt, -0.29);
    });
    board.position.y = Math.sin(clock * 0.9) * 0.07;
    if (idle > 4.5) { idle = 0; if (!hover) press(keys[Math.floor(Math.random() * keys.length)], false); }
    draw();
    requestAnimationFrame(step);
  }

  new ResizeObserver(size).observe(canvas);
  size();
  if (!calm) {
    new IntersectionObserver(([entry]) => {
      const go = entry.isIntersecting;
      if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(step); }
      running = go;
    }).observe(canvas);
  }
};
