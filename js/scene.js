// 3D room: a pink desk with a retro CRT. Click the screen to boot Surbhi OS.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('scene');
const roomUI = document.getElementById('room-ui');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch (e) {
  // No WebGL: skip the room and go straight to the desktop.
  canvas.remove();
  roomUI.remove();
  document.dispatchEvent(new CustomEvent('boot-desktop', { detail: { instant: true } }));
  throw e;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const BG = new THREE.Color('#2b1433');
scene.background = BG;
scene.fog = new THREE.Fog(BG, 9, 22);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
// Zoomed-out view of the whole desk; the intro flies in from even further away.
const HOME_POS = new THREE.Vector3(3.2, 3.0, 7.4);
const HOME_LOOK = new THREE.Vector3(0, 0.7, 0);
const INTRO_POS = new THREE.Vector3(7, 7, 16);
camera.position.copy(INTRO_POS);
camera.lookAt(HOME_LOOK);

// Drag to rotate around the desk, scroll/pinch to zoom.
const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME_LOOK);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 2.6;
controls.maxDistance = 13;
controls.minPolarAngle = 0.25;               // not straight down
controls.maxPolarAngle = Math.PI / 2 - 0.08; // stay above the floor
controls.minAzimuthAngle = -Math.PI / 2.4;   // don't swing behind the wall
controls.maxAzimuthAngle = Math.PI / 2.4;
controls.rotateSpeed = 0.6;
controls.enabled = false;

// ---------- lights ----------
scene.add(new THREE.HemisphereLight('#ffd6ec', '#3a1840', 0.9));
const key = new THREE.DirectionalLight('#fff0f7', 1.4);
key.position.set(3, 5, 4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -4; key.shadow.camera.right = 4;
key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
scene.add(key);
const glow = new THREE.PointLight('#ff7ac3', 2.2, 6, 1.6);
glow.position.set(0, 1, 1.4);
scene.add(glow);
const rim = new THREE.PointLight('#a98bff', 1.4, 10);
rim.position.set(-3, 2.5, -1);
scene.add(rim);

// ---------- helpers ----------
const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...opts });
function box(w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
function cyl(rt, rb, h, material, x, y, z, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// ---------- room ----------
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat('#4a2150'));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.5;
floor.receiveShadow = true;
scene.add(floor);

const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), mat('#f3a6c8'));
wall.position.set(0, 3, -2.2);
wall.receiveShadow = true;
scene.add(wall);

// poster on the wall
function makeCanvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, canvas: c };
}
const poster = makeCanvasTexture(256, 340, (g, w, h) => {
  g.fillStyle = '#fff4f9'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff5fa8'; g.fillRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#fff4f9';
  g.font = 'bold 44px monospace';
  g.textAlign = 'center';
  g.fillText('print(', w / 2, 120);
  g.fillText('"hi")', w / 2, 175);
  g.font = '70px serif';
  g.fillText('🌸', w / 2, 275);
});
const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshStandardMaterial({ map: poster.tex, roughness: 0.9 }));
posterMesh.position.set(-2.1, 2.3, -2.18);
scene.add(posterMesh);

// shelf with books
box(1.6, 0.06, 0.35, mat('#ffffff'), 2.1, 2.2, -2.0);
['#ff8fc7', '#b99cff', '#ffd36e', '#7fd6c2', '#ff6f91'].forEach((c, i) => {
  box(0.12, 0.42 - (i % 2) * 0.08, 0.26, mat(c), 1.55 + i * 0.16, 2.44 - (i % 2) * 0.04, -2.0);
});

// ---------- desk ----------
const deskMat = mat('#fff1f7', { roughness: 0.5 });
box(5.2, 0.12, 2.4, deskMat, 0, -0.06, 0.2);
[[-2.45, -0.95], [2.45, -0.95], [-2.45, 1.25], [2.45, 1.25]].forEach(([x, z]) => box(0.12, 1.4, 0.12, deskMat, x, -0.8, z));

// ---------- CRT monitor ----------
const shell = mat('#ffe4f1', { roughness: 0.45 });
const shellDark = mat('#f7c4dc', { roughness: 0.5 });
box(0.9, 0.08, 0.7, shellDark, 0, 0.04, -0.15);           // base
cyl(0.12, 0.16, 0.18, shellDark, 0, 0.17, -0.15);           // neck
box(1.7, 1.36, 1.0, shell, 0, 0.95, -0.15);                // front body
box(1.25, 1.0, 0.7, shellDark, 0, 0.92, -0.95);            // tapered back
box(1.5, 0.1, 0.05, shellDark, 0, 0.32, 0.36);             // chin strip
const led = box(0.05, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: '#ff3d8b' }), 0.62, 0.32, 0.395);

// screen with a live canvas texture
const SCREEN_W = 1.38, SCREEN_H = 1.02, SCREEN_Y = 1.0, SCREEN_Z = 0.352;
const screenTex = makeCanvasTexture(512, 380, () => {});
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), new THREE.MeshBasicMaterial({ map: screenTex.tex }));
screen.position.set(0, SCREEN_Y, SCREEN_Z);
scene.add(screen);

let cursorOn = true;
function drawScreen() {
  const g = screenTex.canvas.getContext('2d');
  const { width: w, height: h } = screenTex.canvas;
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#3b1240'); grad.addColorStop(1, '#1d0a24');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff9fd0';
  g.font = '42px VT323, monospace';
  g.textAlign = 'left';
  g.fillText('SURBHI OS v1.0', 36, 80);
  g.font = '28px VT323, monospace';
  g.fillStyle = '#ffd6ec';
  g.fillText('(c) Surbhi Rikhari', 36, 120);
  g.fillText('AI & backend engineer', 36, 152);
  g.fillStyle = '#ffffff';
  g.fillText('> click to power on' + (cursorOn ? ' _' : ''), 36, 240);
  // scanlines
  g.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
  screenTex.tex.needsUpdate = true;
}
drawScreen();
document.fonts?.ready.then(drawScreen);
setInterval(() => { cursorOn = !cursorOn; drawScreen(); led.visible = cursorOn || !idle; }, 550);

// glass reflection
const glass = new THREE.Mesh(
  new THREE.PlaneGeometry(SCREEN_W, SCREEN_H),
  new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.06, roughness: 0.05, metalness: 0 })
);
glass.position.set(0, SCREEN_Y, SCREEN_Z + 0.004);
scene.add(glass);

// keyboard
box(1.5, 0.06, 0.48, shell, 0, 0.03, 0.95);
const keyMat = mat('#ffffff', { roughness: 0.6 });
const keyGeo = new THREE.BoxGeometry(0.085, 0.035, 0.085);
const keys = new THREE.InstancedMesh(keyGeo, keyMat, 15 * 4);
const tmp = new THREE.Object3D();
let k = 0;
for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) {
  tmp.position.set(-0.63 + c * 0.09, 0.075, 0.8 + r * 0.1);
  tmp.updateMatrix();
  keys.setMatrixAt(k++, tmp.matrix);
}
keys.castShadow = true;
scene.add(keys);

// mouse
const mouse3d = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.1, 4, 12), shell);
mouse3d.rotation.x = Math.PI / 2;
mouse3d.scale.set(1, 1, 0.5);
mouse3d.position.set(1.15, 0.04, 0.95);
mouse3d.castShadow = true;
scene.add(mouse3d);

// mug with steam-free coffee
cyl(0.16, 0.14, 0.34, mat('#ff7ab6'), 1.75, 0.17, 0.3);
cyl(0.14, 0.14, 0.02, mat('#6b3b2a'), 1.75, 0.33, 0.3);
const handle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 16), mat('#ff7ab6'));
handle.position.set(1.93, 0.18, 0.3);
scene.add(handle);

// potted cherry blossom
cyl(0.22, 0.17, 0.36, mat('#ffffff'), -1.85, 0.18, -0.2);
cyl(0.03, 0.045, 0.7, mat('#7a4a3a'), -1.85, 0.7, -0.2, 8);
const blossomMat = mat('#ffb3d6', { roughness: 0.9 });
const blossomMat2 = mat('#ff8fc4', { roughness: 0.9 });
[[0, 1.15, 0, 0.32], [0.2, 1.05, 0.1, 0.22], [-0.22, 1.08, -0.05, 0.24], [0.05, 1.35, -0.08, 0.2], [-0.1, 0.98, 0.18, 0.18]]
  .forEach(([x, y, z, r], i) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i % 2 ? blossomMat2 : blossomMat);
    s.position.set(-1.85 + x, y, -0.2 + z);
    s.castShadow = true;
    scene.add(s);
  });

// sticky notes
[['#ffe27a', -0.75], ['#9ff0d4', 0.78]].forEach(([c, x], i) => {
  const n = box(0.18, 0.18, 0.005, mat(c), x, 1.55, 0.355);
  n.rotation.z = i ? 0.12 : -0.08;
});

// ---------- falling petals ----------
const PETALS = 140;
const petalGeo = new THREE.BufferGeometry();
const pos = new Float32Array(PETALS * 3);
const speed = new Float32Array(PETALS);
for (let i = 0; i < PETALS; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 12;
  pos[i * 3 + 1] = Math.random() * 6 - 1;
  pos[i * 3 + 2] = (Math.random() - 0.5) * 6 + 0.5;
  speed[i] = 0.15 + Math.random() * 0.35;
}
petalGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const petalTex = makeCanvasTexture(32, 32, (g) => {
  g.fillStyle = '#ffc1dd';
  g.beginPath(); g.ellipse(16, 16, 13, 8, 0.6, 0, Math.PI * 2); g.fill();
}).tex;
const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({
  size: 0.09, map: petalTex, transparent: true, depthWrite: false, opacity: 0.9,
}));
scene.add(petals);

// ---------- interaction ----------
let idle = true;          // in the room, not zoomed into the screen
let anim = null;          // active camera tween
const pointer = new THREE.Vector2();
const look = HOME_LOOK.clone();

function screenCameraPos() {
  // Distance that makes the screen fill the view vertically (or horizontally on narrow screens).
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const dV = (SCREEN_H / 2) / Math.tan(vFov / 2);
  const dH = (SCREEN_W / 2) / (Math.tan(vFov / 2) * camera.aspect);
  return new THREE.Vector3(0, SCREEN_Y, SCREEN_Z + Math.max(dV, dH) * 0.98);
}

function tween(toPos, toLook, ms, done) {
  const fromPos = camera.position.clone();
  const fromLook = look.clone();
  const t0 = performance.now();
  anim = (now) => {
    const t = Math.min(1, (now - t0) / ms);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(fromPos, toPos, e);
    look.lerpVectors(fromLook, toLook, e);
    camera.lookAt(look);
    if (t === 1) { anim = null; done?.(); }
  };
}

function enableOrbit() {
  controls.target.copy(look);
  controls.enabled = true;
  controls.update();
  idle = true;
  roomUI.classList.remove('gone');
}

function powerOn() {
  if (!idle) return;
  idle = false;
  controls.enabled = false;
  look.copy(controls.target);
  roomUI.classList.add('gone');
  tween(screenCameraPos(), new THREE.Vector3(0, SCREEN_Y, SCREEN_Z), 1700, () => {
    document.dispatchEvent(new CustomEvent('boot-desktop'));
  });
}

document.addEventListener('back-to-room', () => {
  camera.position.copy(screenCameraPos());
  look.set(0, SCREEN_Y, SCREEN_Z);
  camera.lookAt(look);
  canvas.style.visibility = 'visible';
  tween(HOME_POS.clone(), HOME_LOOK.clone(), 1600, enableOrbit);
});
document.addEventListener('desktop-shown', () => { canvas.style.visibility = 'hidden'; });

document.getElementById('power-btn').addEventListener('click', powerOn);

const raycaster = new THREE.Raycaster();
canvas.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  if (!idle) return;
  raycaster.setFromCamera(pointer, camera);
  canvas.style.cursor = raycaster.intersectObject(screen).length ? 'pointer' : 'default';
});
// Only a click (not the end of a rotate-drag) on the screen powers on.
let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('click', (e) => {
  if (!idle) return;
  if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const p = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(p, camera);
  if (raycaster.intersectObject(screen).length) powerOn();
});

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  // pull back on narrow (phone) screens so the whole desk fits
  const pull = camera.aspect < 1 ? Math.min(1.9, 0.85 / Math.max(camera.aspect, 0.45)) : 1;
  HOME_POS.set(3.2, 3.0, 7.4).sub(HOME_LOOK).multiplyScalar(pull).add(HOME_LOOK);
  controls.maxDistance = 13 * pull;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);
onResize();

// Intro: fly in from far away to the zoomed-out desk view, then hand over to orbit controls.
tween(HOME_POS.clone(), HOME_LOOK.clone(), 2200, enableOrbit);

// ---------- loop ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  for (let i = 0; i < PETALS; i++) {
    pos[i * 3 + 1] -= speed[i] * dt;
    pos[i * 3] += Math.sin(t * 0.8 + i) * 0.12 * dt;
    if (pos[i * 3 + 1] < -1.5) pos[i * 3 + 1] = 5;
  }
  petalGeo.attributes.position.needsUpdate = true;
  glow.intensity = 2.0 + Math.sin(t * 3) * 0.15;

  if (anim) anim(now);
  else if (controls.enabled) controls.update();
  if (canvas.style.visibility !== 'hidden') renderer.render(scene, camera);
});
