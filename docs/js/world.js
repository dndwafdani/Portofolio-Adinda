// The Little Hospital's world: its rooms, its doctor, and the land around it.
import { THREE, clay, group, at, box, ball, disc, ring, tube, pill, heart, person, doctor, syringe, clipboard, ivBag, monitor, bed, cloud, tree } from './clay.js';

export const C = { ink: '#3b1236', cream: '#fff1dc', paper: '#fff6e6', pink: '#ff8fb8', rose: '#f2578f', red: '#e8412c', sun: '#ffc93c', teal: '#17a58c', leaf: '#3fbf6b', blue: '#3f8cff', navy: '#3646b8', lilac: '#c3a6ff', mint: '#8fe0c4', coral: '#ff7a52' };
export const H = 2.75; // height of one storey

/* ---------- rooms: each returns its contents and a tick that keeps it alive ---------- */
const skins = [{ skin: '#e0a377', hair: '#2a1836' }, { skin: '#8d5638', hair: '#1f1420' }, { skin: '#f0bd94', hair: '#b06a34' }, { skin: '#d59a6c', hair: '#3a2230' }];
const breathe = (b, st, n) => { b.userData.cover.scale.y = 1 + Math.sin(st * 2 + n) * .07; };
export const heartbeat = st => Math.pow(Math.max(0, Math.sin(st * 5.2)), 6);

export const rooms = {
  clinic() {
    const who = person({ top: C.sun, hair: '#5b2a1c', skin: '#c98658', legs: C.red });
    const g = group(at(box(1.15, .14, .8, C.paper, .06), -.45, .78, -.35), at(box(.12, .75, .6, C.red, .05), -.9, .38, -.35), at(box(.12, .75, .6, C.red, .05), 0, .38, -.35),
      at(syringe(), -.55, .97, -.3, 0, .3, Math.PI / 2, .26), at(clipboard(), 1, 1.75, -1.05, 0, 0, -.06, .42), at(heart(.26, '#ff7eb6'), -.5, 1.9, -1.05),
      at(disc(.36, .5, '#8a4fd0', .1), 1.3, .27, .1), at(who, 1.3, .16, .12, 0, -.55, 0, .98), at(disc(.2, .32, C.red), 1.85, .18, -.8), at(ball(.33, C.teal, 1, 1.3, 1), 1.85, .68, -.8));
    return { g, wall: C.mint, floor: '#f6d9a8', tick(st) { who.userData.head.rotation.z = Math.sin(st * 1.7) * .1; who.userData.armL.rotation.x = -.5 + Math.sin(st * 2.5) * .25; } };
  },
  emergency() {
    const b = at(bed({ blanket: C.sun, who: skins[0] }), .75, 0, -.15), iv = at(ivBag(), 1.95, 1.75, -.7, 0, -.2, 0, .42);
    const beam = at(ball(.12, C.paper), 0, .18, .2), siren = at(group(disc(.32, .16, C.ink), at(ball(.27, C.blue, 1, 1.05, 1), 0, .16, 0), beam), -.5, 1.72, -.9);
    const g = group(b, siren, iv, at(box(.07, 1.9, .07, C.paper, .03), 1.95, .95, -.85), at(box(.8, .1, .42, C.cream, .04), -.5, 1.58, -.95), at(box(.62, .55, .42, C.paper, .1), -1.72, .3, -.75), at(heart(.15, C.red), -1.72, .32, -.5));
    return { g, wall: C.coral, floor: '#ffd9b0', tick(st) { breathe(b, st, 0); beam.position.set(Math.sin(st * 6) * .22, .18, Math.cos(st * 6) * .22); siren.scale.setScalar(1 + Math.max(0, Math.sin(st * 6)) * .06); iv.rotation.z = Math.sin(st * 1.6) * .06; } };
  },
  ward() {
    const beds = [at(bed({ blanket: C.teal, who: skins[1] }), -.55, 0, -.65, 0, 0, 0, .86), at(bed({ blanket: C.coral, who: skins[2] }), 1.05, 0, .35, 0, 0, 0, .92)], sun = at(ball(.27, C.sun), 1.1, 1.75, -1.08);
    const g = group(...beds, at(box(1.5, 1, .1, C.paper, .08), .9, 1.72, -1.13), at(box(1.28, .8, .1, '#9ed0ff', .06), .9, 1.72, -1.1), sun, at(clipboard(C.red), -1.35, 1.7, -1.08, 0, 0, .07, .36));
    return { g, wall: C.lilac, floor: '#f4c6dd', tick(st) { beds.forEach((b, n) => breathe(b, st, n + 1)); sun.position.y = 1.75 + Math.sin(st) * .04; } };
  },
  icu() {
    const mon = at(monitor(), -.62, 1.72, -.85, 0, .15, 0, .5), b = at(bed({ blanket: C.pink, who: skins[3] }), .75, 0, -.1), iv = at(ivBag('#cfe6ff', C.sun), 1.95, 1.75, -.6, 0, -.2, 0, .42), h = at(heart(.28, C.red), .85, 1.75, -.95);
    const g = group(mon, b, iv, h, at(box(.07, 1.9, .07, C.paper, .03), 1.95, .95, -.75), at(box(1, .85, .5, C.paper, .1), -.62, .45, -.85), at(disc(.09, .3, C.teal, .04), -.9, .98, -.7), at(disc(.09, .22, C.coral, .04), -.35, .95, -.68));
    return { g, wall: C.navy, floor: '#8fa3ff', tick(st) { breathe(b, st, 3); iv.rotation.z = Math.sin(st * 1.4 + 1) * .06; h.scale.setScalar(1 + heartbeat(st) * .22); } };
  },
};

/* a room on its own floating island */
export function island(w = 3.2, top = '#5cc46a', soil = '#b8683f') {
  return group(at(ball(1, top, w, .34, w * .62), 0, -.36, 0), at(ball(1, soil, w * .82, 1.15, w * .5), 0, -1.42, 0), at(ball(1, soil, w * .4, 1.1, w * .28), -.3, -2.15, 0));
}
export function diorama(room) {
  const g = group(island(3.5), at(box(4.7, .24, 2.75, C.cream, .1), 0, -.12, 0), at(box(4.5, .05, 2.45, room.floor, .02), 0, .02, 0), at(box(4.7, H, .24, room.wall, .1), 0, H / 2 - .05, -1.28), at(box(.24, H, 2.7, C.pink, .1), 2.32, H / 2 - .05, 0), at(box(4.95, .26, .5, C.pink, .12), 0, H, -1.24));
  room.g.position.y = .05; g.add(room.g); return g;
}

/* ---------- people ---------- */
export function doctorActor() {
  const g = doctor(), J = g.userData;
  return { g, J,
    walk(sw) { J.legL.rotation.x = sw * .7; J.legR.rotation.x = -sw * .7; J.armL.rotation.x = -sw * .6; J.armR.rotation.x = sw * .6; },
    wave(w, st) { J.armR.rotation.z = .35 + (2.25 + Math.sin(st * 9) * .3) * w; if (w > .05) J.armR.rotation.x = 0; },
    idle(st) { J.head.rotation.z = Math.sin(st * 2.2) * .06; J.body.scale.y = 1 + Math.sin(st * 3) * .015; } };
}

/* ---------- land and sky ---------- */
export function clouds(scene, list) {
  const all = list.map(([x, y, z, s], i) => { const c = at(cloud(i % 3 ? C.paper : '#ffffff', s), x, y, z); c.userData.x = x; scene.add(c); return c; });
  return st => all.forEach((c, n) => { c.position.x = c.userData.x + Math.sin(st * .25 + n * 2) * .35; });
}
export const hill = (r, c, sx, sy, sz, x, y, z) => { const h = at(ball(r, c, sx, sy, sz), x, y, z); h.castShadow = false; if (z < -8) h.receiveShadow = false; return h; };
export const bush = (c, s = 1) => at(group(ball(.5, c, 1.1, .8, .9), at(ball(.38, c), .5, -.08, .1), at(ball(.36, c), -.5, -.1, .05)), 0, 0, 0, 0, 0, 0, s);

/* ---------- buildings ---------- */
export function building({ w = 3, h = 4, d = 2, wall = C.pink, trim = C.cream, cols = 3, rows = 3, door = C.red, glass = '#9ed0ff', sign = true } = {}) {
  const g = group(at(box(w, h, d, wall, .18), 0, h / 2, 0), at(box(w + .3, .26, d + .3, trim, .12), 0, h, 0), at(box(.72, 1.05, .14, door, .1), 0, .5, d / 2 + .02), at(ball(.06, C.sun), .22, .5, d / 2 + .12), at(box(1.15, .16, .6, trim, .07), 0, 1.16, d / 2 + .22));
  const frame = clay(trim), pane = clay(glass, { amp: .015 }), sx = w / cols, sy = (h - 1.55) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c - (cols - 1) / 2) * sx, y = 1.6 + (r + .45) * sy; g.add(at(box(Math.min(.62, sx * .68), Math.min(.6, sy * .7), .12, frame, .06), x, y, d / 2 + .01), at(box(Math.min(.44, sx * .48), Math.min(.42, sy * .5), .1, pane, .05), x, y, d / 2 + .05)); }
  if (sign) g.add(at(box(1.15, .95, .3, trim, .14), 0, h + .62, 0), at(heart(.3, C.red), 0, h + .6, .2));
  return g;
}
export function cottage({ wall = C.mint, roof = C.red, s = 1 } = {}) {
  return at(group(at(box(2.5, 1.7, 1.9, wall, .16), 0, .85, 0), at(box(1.95, .24, 2.3, roof, .1), -.68, 2.05, 0, 0, 0, .58), at(box(1.95, .24, 2.3, roof, .1), .68, 2.05, 0, 0, 0, -.58), at(box(.7, .7, 1.6, wall, .1), 0, 1.75, 0, 0, 0, Math.PI / 4),
    at(box(.62, 1, .14, C.navy, .1), 0, .5, .97), at(ball(.05, C.sun), .18, .5, 1.07), at(box(.5, .5, .12, C.paper, .07), -.8, 1, .96), at(box(.5, .5, .12, C.paper, .07), .8, 1, .96), at(heart(.22, C.red), 0, 1.62, 1.02)), 0, 0, 0, 0, 0, 0, s);
}
export { cloud, tree, THREE };
