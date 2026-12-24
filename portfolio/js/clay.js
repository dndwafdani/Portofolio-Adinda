// Shared clay kit: material, shapes, props, stage and scroll tracking.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
// Motion is off when the visitor's system asks for it, or when they press Pause animation.
const saved = (() => { try { return localStorage.getItem('motion'); } catch (e) { return null; } })();
export const motion = { off: saved ? saved === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches };
function motionButton() {
  const b = document.getElementById('motion'); if (!b) return;
  const show = () => { b.textContent = motion.off ? 'Play animation' : 'Pause animation'; };
  b.hidden = false; show();
  b.addEventListener('click', () => { motion.off = !motion.off; show(); try { localStorage.setItem('motion', motion.off ? 'off' : 'on'); } catch (e) {} });
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- material ----------
   Lumps, thumbprints and a slight "boil": the surface is re-pressed a few
   times a second, the way stop-motion clay is touched between frames. */
const boil = { value: 0 };
/* Smooth noise baked once into a small 3D texture: one lookup instead of
   dozens of sums per pixel. 16 cells, 4 samples each, tiles seamlessly. */
const noiseTex = (() => {
  const C = 16, K = 4, N = C * K, rnd = new Float32Array(C ** 3), out = new Uint16Array(N ** 3);
  let h = 1234567; for (let i = 0; i < rnd.length; i++) { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 | 0; rnd[i] = ((h ^ (h >>> 13)) >>> 0) / 4294967296; }
  const g = (x, y, z) => rnd[(x % C) + (y % C) * C + (z % C) * C * C], e = f => f * f * (3 - 2 * f);
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
    const X = x / K | 0, Y = y / K | 0, Z = z / K | 0, u = e(x / K - X), v = e(y / K - Y), w = e(z / K - Z);
    const L = k => lerp(lerp(g(X, Y, Z + k), g(X + 1, Y, Z + k), u), lerp(g(X, Y + 1, Z + k), g(X + 1, Y + 1, Z + k), u), v);
    out[o] = THREE.DataUtils.toHalfFloat(lerp(L(0), L(1), w));
  }
  const t = new THREE.Data3DTexture(out, N, N, N);
  t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.needsUpdate = true; return t;
})();
const NOISE = `
uniform highp sampler3D uNoise;
float ch(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cn(vec3 x){return texture(uNoise,x/16.).r;}`;

export function clay(color, { amp = .035, rough = .62, bump = 1 } = {}) {
  const c = new THREE.Color(color);
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, envMapIntensity: .55 });
  m.onBeforeCompile = s => {
    s.uniforms.uNoise = { value: noiseTex }; s.uniforms.uBoil = boil; s.uniforms.uAmp = { value: amp }; s.uniforms.uBump = { value: bump };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vClay;uniform float uBoil,uAmp;${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 cs=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
        vClay=position*cs+modelMatrix[1].xyz*0.;
        transformed+=normal*(cn(vClay*2.6+uBoil*.06)-.5)*uAmp;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vClay;uniform float uBoil,uBump;${NOISE}
        float clayH(vec3 p,float fw){
          float h=cn(p*5.+uBoil*.12)*.03+cn(p*13.+uBoil*.35)*.008;
          vec3 q=p*1.9+7.3,id=floor(q),f=fract(q)-.5;
          float r=ch(id),d=length(f*vec3(1.,.75,1.)+(r-.5)*.15);
          float mask=smoothstep(.36,.12,d)*step(.5,r);
          h-=mask*.012;
          h+=sin(d*95.+r*20.)*.0011*mask*(1.-smoothstep(.006,.016,fw));
          return h;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec3 px=dFdx(vClay),py=dFdy(vClay);float fw=length(px)+length(py);
         float h0=clayH(vClay,fw);vec2 dH=vec2(clayH(vClay+px,fw)-h0,clayH(vClay+py,fw)-h0)*uBump;
         vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
         vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;
         normal=normalize(abs(det)*normal-sign(det)*(dH.x*R1+dH.y*R2)+1e-9);}`);
  };
  m.customProgramCacheKey = () => 'clay';
  return m;
}

/* ---------- shapes ---------- */
export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? clay(mat) : mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  return m;
}
export const group = (...kids) => { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; };
export const at = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => {
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.multiplyScalar(s); return o;
};
export const box = (w, h, d, mat, r = .12) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), mat);
export const ball = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, r < .15 ? 14 : r < .5 ? 26 : 40, r < .15 ? 10 : r < .5 ? 18 : 28), mat); m.scale.set(sx, sy, sz); return m; };
export const pill = (r, len, mat) => mesh(new THREE.CapsuleGeometry(r, len, 14, 32), mat);
export const ring = (R, r, mat, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, 14, 44, arc), mat);
export function disc(r, h, mat, b = .08) { // cylinder with soft edges
  b = Math.min(b, h / 2, r); const p = [new THREE.Vector2(0, -h / 2)];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
  p.push(new THREE.Vector2(0, h / 2));
  return mesh(new THREE.LatheGeometry(p, 48), mat);
}
export function tube(pts, r, mat, closed = false) { // rolled "snake" of clay with rounded ends
  mat = typeof mat === 'string' ? clay(mat) : mat;
  const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), closed);
  const g = group(mesh(new THREE.TubeGeometry(c, pts.length * 9, r, 12, closed), mat));
  if (!closed) for (const t of [0, 1]) { const e = mesh(new THREE.SphereGeometry(r, 20, 14), mat); e.position.copy(c.getPoint(t)); g.add(e); }
  return g;
}
export function heart(s, mat) {
  const nu = 64, nv = 36, pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu * Math.PI * 2, v = j / nv * Math.PI, k = Math.pow(Math.sin(v), .75);
    pos.push(k * Math.pow(Math.sin(u), 3) * s, k * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) / 16 * s + .1 * s * k, Math.cos(v) * .52 * s);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; // stitch the seam so it does not show
  for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; const v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, ...v); n.setXYZ(b, ...v); }
  const m = mesh(g, mat); m.material.side = THREE.DoubleSide; return m;
}

/* ---------- props ---------- */
const INK = '#2a1836';
export function face(r, { smile = true, ink = INK } = {}) {
  const k = clay(ink, { amp: 0, rough: .35 });
  const g = group(at(ball(r * .1, k, 1, 1.25, .6), -r * .33, r * .08, r * .93), at(ball(r * .1, k, 1, 1.25, .6), r * .33, r * .08, r * .93));
  if (smile) g.add(tube([[-r * .17, -r * .2, r * .97], [0, -r * .28, r * .985], [r * .17, -r * .2, r * .97]], r * .035, k));
  return g;
}
export function person({ skin = '#e0a377', top = '#ffffff', cap, hair = '#3a2230', legs = '#3f6fd8' } = {}) {
  const s = clay(skin), t = clay(top), l = clay(legs), g = group();
  const body = at(pill(.27, .34, t), 0, .72, 0); body.scale.set(1, 1, .85);
  const head = group(ball(.3, s), face(.3), at(ball(.07, s), -.3, 0, 0), at(ball(.07, s), .3, 0, 0)); head.position.y = 1.38;
  if (cap) head.add(at(ball(.325, cap, 1, .78, 1), 0, .12, -.045), at(ring(.27, .05, cap), 0, .1, -.03, Math.PI / 2 - .2));
  else head.add(at(ball(.32, hair, 1, .85, .95), 0, .1, -.08));
  const arm = x => { const p = group(at(pill(.085, .3, t), 0, -.18, 0), at(ball(.095, s), 0, -.42, 0)); p.position.set(x, .92, 0); p.rotation.z = Math.sign(x) * .35; return p; };
  const leg = x => { const p = group(at(pill(.1, .2, l), 0, -.16, 0), at(ball(.13, INK, 1, .65, 1.4), 0, -.33, .05)); p.position.set(x, .4, 0); return p; };
  const armL = arm(-.29), armR = arm(.29), legL = leg(-.13), legR = leg(.13);
  g.add(body, head, armL, armR, legL, legR); g.userData = { body, head, armL, armR, legL, legR };
  return g;
}
export function doctor() {
  const g = person({ cap: '#17a58c', legs: '#17a58c' });
  g.add(tube([[-.16, 1.1, .1], [-.17, .9, .23], [0, .72, .27], [.17, .9, .23], [.16, 1.1, .1]], .03, INK), at(disc(.075, .05, '#ffc93c', .02), 0, .68, .28, Math.PI / 2));
  return g;
}
export function stethoscope(tubeCol = '#2747d8', metal = '#f3ead9') {
  const m = clay(metal), t = clay(tubeCol);
  return group(
    tube([[-.75, 2.1, 0], [-.95, 1.5, .1], [-.75, .75, .15], [0, .2, .1]], .1, m), tube([[.75, 2.1, 0], [.95, 1.5, .1], [.75, .75, .15], [0, .2, .1]], .1, m),
    at(ball(.17, t), -.68, 2.18, 0), at(ball(.17, t), .68, 2.18, 0),
    tube([[0, .3, .1], [0, -.5, .1], [-.5, -1.5, .1], [-1.5, -1.6, .15], [-1.9, -.7, .1], [-1.4, .1, -.1], [-2.1, .9, .1]], .14, t),
    at(group(disc(.52, .26, m, .1), at(disc(.4, .1, t, .05), 0, .15, 0), at(ball(.16, m), 0, -.18, 0)), -2.35, 1.3, .15, Math.PI / 2 - .35, 0, .35));
}
export function syringe(body = '#ffffff', liquid = '#ffc93c', cap = '#ff5a3c') {
  const g = group(at(pill(.32, 1.5, body), 0, 0, 0), at(disc(.335, .85, liquid, .06), 0, -.35, 0), at(disc(.56, .14, cap), 0, .98, 0), at(disc(.11, .8, body, .05), 0, 1.35, 0), at(disc(.38, .14, cap), 0, 1.78, 0), at(disc(.16, .3, cap, .05), 0, -1.15, 0), at(mesh(new THREE.CylinderGeometry(.045, .015, .9, 16), '#c9cfdd'), 0, -1.65, 0));
  for (let i = 0; i < 4; i++) g.add(at(box(.24, .05, .06, INK, .02), .08, .55 - i * .27, .32));
  return g;
}
export function capsule(a = '#ff5a3c', b = '#fff6e6') {
  return group(at(mesh(new THREE.CapsuleGeometry(.42, .5, 14, 36), b), 0, -.25, 0), at(mesh(new THREE.CapsuleGeometry(.45, .4, 14, 36), a), 0, .38, 0));
}
export function plaster(c = '#f3b083', pad = '#ffd9b8') {
  const g = group(box(2.3, .74, .2, c, .1), at(box(.8, .6, .24, pad, .08), 0, 0, .03));
  for (const s of [-1, 1]) for (const x of [.65, .9]) for (const y of [-.16, .16]) g.add(at(ball(.05, pad), s * x, y, .1));
  return g;
}
export function clipboard(board = '#8a4fd0', paper = '#fff6e6', ink = INK) {
  const g = group(box(1.7, 2.2, .16, board), at(box(1.42, 1.8, .1, paper, .05), 0, -.08, .1), at(box(.7, .26, .2, '#ffc93c', .08), 0, 1.04, .12));
  [.95, 1.05, .7, 1, .55].forEach((w, i) => g.add(at(box(w, .08, .06, ink, .03), (w - 1.05) / 2, .5 - i * .3, .17)));
  return g;
}
export function thermometer(c = '#fff6e6', m = '#ff5a3c') {
  return group(at(pill(.2, 1.9, c), 0, .3, 0), at(ball(.36, m), 0, -.85, 0), at(pill(.075, 1.2, m), 0, 0, .16));
}
export function ivBag(bag = '#cfe6ff', liquid = '#3f8cff', frame = '#f3ead9') {
  return group(box(1.15, 1.6, .42, bag, .2), at(box(.95, .9, .46, liquid, .18), 0, -.26, .02), at(ring(.17, .06, frame), 0, .95, 0), at(box(.5, .28, .5, frame, .08), 0, .35, .03),
    tube([[0, -.8, 0], [0, -1.2, 0], [.3, -1.6, .1], [0, -2.05, .1], [-.5, -2.3, 0]], .05, frame));
}
export function monitor(shell = '#fff6e6', screen = '#1f2b6b', line = '#ffc93c') {
  const g = group(box(2.5, 1.8, .55, shell, .22), at(box(2.05, 1.25, .12, screen, .1), 0, .1, .27), at(box(.4, .5, .3, shell), 0, -1.05, 0), at(box(1.3, .2, .75, shell, .09), 0, -1.32, 0));
  g.add(at(tube([[-.88, 0, 0], [-.45, 0, 0], [-.3, .15, 0], [-.18, -.12, 0], [0, .42, 0], [.18, -.38, 0], [.32, 0, 0], [.88, 0, 0]], .05, line), 0, .1, .37));
  ['#ff5a3c', '#17a58c', '#ffc93c'].forEach((c, i) => g.add(at(ball(.075, c), .35 + i * .22, -.7, .27)));
  return g;
}
export function ambulance(body = '#ffffff', stripe = '#ff5a3c') {
  const w = x => at(group(disc(.36, .26, INK, .08), at(disc(.17, .3, '#f3ead9', .04), 0, 0, 0)), x, -.62, .62, Math.PI / 2);
  const lamp = at(ball(.2, '#3f8cff', 1, .9, 1), -.3, .92, 0);
  const g = group(at(box(2.3, 1.45, 1.3, body, .25), -.35, .05, 0), at(box(1.15, .95, 1.24, body, .28), 1.15, -.2, 0), at(box(2.32, .26, 1.34, stripe, .08), -.35, -.2, 0), at(box(.55, .42, 1.28, '#9ed0ff', .12), 1.28, .02, 0), at(disc(.24, .1, INK), -.3, .8, 0), lamp, at(heart(.27, '#ff7eb6'), -.6, .38, .66), w(-.95), w(1.05), at(box(3.2, .2, 1.1, INK, .08), .05, -.6, 0));
  g.userData.lamp = lamp; return g;
}
export function bed({ frame = '#fff6e6', sheet = '#ffffff', blanket = '#3f8cff', who } = {}) {
  const g = group(at(box(2.1, .16, .95, frame, .07), 0, .42, 0), at(box(2, .22, .88, sheet, .1), 0, .58, 0), at(box(.14, .95, .95, frame, .07), -1.05, .6, 0), at(box(.14, .65, .95, frame, .07), 1.05, .45, 0), at(box(.5, .18, .66, sheet, .09), -.72, .76, 0, 0, 0, .12));
  for (const x of [-.85, .85]) g.add(at(ball(.1, INK), x, .1, .35), at(box(.08, .3, .08, frame, .03), x, .28, .35));
  if (who) {
    const head = at(group(ball(.24, who.skin), face(.24), at(ball(.255, who.hair, 1, .85, .95), 0, .07, -.07)), -.66, 1, 0, -.9, 0, .0);
    const cover = at(box(1.35, .46, .92, blanket, .2), .28, .78, 0); g.add(head, cover); g.userData = { head, cover };
  }
  return g;
}
export function cloud(c = '#ffffff', s = 1) {
  const m = clay(c); return at(group(ball(.8, m), at(ball(.6, m), -.85, -.15, 0), at(ball(.65, m), .85, -.12, .1), at(ball(.45, m), 1.5, -.3, 0), at(ball(.42, m), -1.45, -.3, 0)), 0, 0, 0, 0, 0, 0, s);
}
export function tree(c = '#17a58c', trunk = '#9a5a3c') { return group(at(disc(.12, .7, trunk, .05), 0, .35, 0), at(ball(.55, c, 1, 1.15, 1), 0, 1.15, 0), at(ball(.35, c), .35, .85, .15)); }

/* ---------- stage ---------- */
export function stage(canvas, { fov = 32, light = '#fff3e0', sky = '#ffffff', ground = '#d9b8ff', shadow = 14, frustumY = shadow, key = 2.5 } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('no-3d'); return null; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, .1, 120);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.HemisphereLight(sky, ground, .8));
  const sun = new THREE.DirectionalLight(light, key); sun.castShadow = true;
  const small = innerWidth < 760;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: frustumY, bottom: -frustumY, near: 1, far: 50 });
  scene.add(sun, sun.target);
  const S = { renderer, scene, camera, sun, w: 1, h: 1, mobile: false, aim(x, y, z) { sun.target.position.set(x, y, z); sun.position.set(x - 6, y + 10, z + 13); } };
  S.aim(0, 0, 0);
  let q = 1; // drops towards .55 on slower devices, so scrolling stays smooth
  let slow = 0, fast = 0;
  S.pace = ms => {
    if (ms > 21) { fast = 0; if (++slow > 10 && q > .5) { q = Math.max(.5, q - (ms > 40 ? .25 : .1)); slow = 0; S.resize(); } }
    else if (slow) slow -= .5;
  };
  S.resize = () => {
    S.w = innerWidth; S.h = canvas.clientHeight || innerHeight; S.mobile = S.w < 760;
    renderer.setPixelRatio(Math.max(1, Math.min(devicePixelRatio, 2) * q)); renderer.setSize(S.w, S.h, false); camera.aspect = S.w / S.h; camera.updateProjectionMatrix(); S.dirty = true;
  };
  // Slide the picture without changing perspective: fractions of the screen.
  S.shift = (fx, fy) => camera.setViewOffset(S.w, S.h, -fx * S.w, -fy * S.h, S.w, S.h);
  // Distance that fits a width and height in view.
  S.fit = (w, h) => { const k = 2 * Math.tan(fov * Math.PI / 360); return Math.max(h / k, w / (k * camera.aspect)); };
  addEventListener('resize', S.resize); S.resize();
  return S;
}

/* ---------- scroll ----------
   p counts sections: 0 = first centred, 1 = second centred, and so on. */
export function run(S, frame) {
  const secs = [...document.querySelectorAll('[data-scene]')], layers = [...document.querySelectorAll('[data-speed]')];
  const read = () => {
    const mid = innerHeight / 2, c = secs.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - mid; });
    if (c[0] >= 0) return 0;
    for (let i = 0; i < c.length - 1; i++) if (c[i + 1] > 0) return i + -c[i] / (c[i + 1] - c[i]);
    return c.length - 1;
  };
  let lastPose = -1, lastP = -1;
  let p = read(), last = performance.now(), mx = 0, my = 0, tx = 0, ty = 0;
  motionButton();
  addEventListener('pointermove', e => { if (motion.off) { tx = ty = 0; return; } tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  const tick = now => {
    requestAnimationFrame(tick);
    const ms = now - last, dt = Math.min(.12, ms / 1000); last = now;
    if (S && ms < 200) S.pace(ms);
    const k = motion.off ? 1 : 1 - Math.exp(-dt * 7); const target = read();
    p += (target - p) * k; if (Math.abs(target - p) < .0004) p = target;
    mx += (tx - mx) * k * .6; my += (ty - my) * k * .6;
    // Clay moves "on twos": 12 poses a second, while the camera stays smooth.
    const st = motion.off ? 0 : Math.floor(now / 1000 * 12) / 12;
    boil.value = motion.off ? 0 : Math.floor(now / 1000 * 5) % 23;
    for (const el of layers) if (motion.off) el.style.transform = ''; else { const r = el.parentElement.getBoundingClientRect(); el.style.transform = `translate3d(0,${((r.top + r.height / 2 - innerHeight / 2) * +el.dataset.speed).toFixed(1)}px,0)`; }
    if (S && !(motion.off && p === lastP && !S.dirty)) { S.dirty = false; frame({ p, st, dt, mx, my, t: now / 1000 }); if (st !== lastPose || motion.off) { S.renderer.shadowMap.needsUpdate = true; lastPose = st; lastP = p; } S.renderer.render(S.scene, S.camera); }
  };
  requestAnimationFrame(tick);
}
