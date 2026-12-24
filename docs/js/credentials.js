// Credentials: clay keepsakes drop onto their shelves as you reach each section.
import { THREE, clay, mesh, group, at, box, ball, disc, ring, tube, pill, heart, stage, run, smooth, lerp, clamp } from './clay.js';
import { C, island, doctorActor, clouds, tree } from './world.js';

const line = (w, x, y, z, c = C.ink) => at(box(w, .08, .05, c, .025), x, y, z);
function certificate(frame = C.red) {
  return group(box(2.5, 1.85, .16, frame, .1), at(box(2.15, 1.5, .1, C.paper, .05), 0, 0, .07), line(1.2, 0, .45, .14), line(1.5, 0, .2, .14, C.rose), line(.9, -.3, -.02, .14),
    at(box(.16, .5, .06, C.navy, .03), .52, -.62, .16, 0, 0, -.2), at(box(.16, .5, .06, C.navy, .03), .76, -.62, .16, 0, 0, .2), at(disc(.27, .1, C.sun, .04), .64, -.36, .18, Math.PI / 2), at(heart(.13, C.red), .64, -.36, .25));
}
function book(c, w = 2, h = .42) { return group(box(w, h, 1.35, c, .1), at(box(w - .12, h - .18, 1.3, C.paper, .06), .1, 0, .06), at(box(.12, h + .02, 1.37, C.sun, .05), -w / 2 + .3, 0, 0)); }
function gradCap() { return group(at(disc(.55, .5, C.ink, .1), 0, 0, 0), at(box(1.6, .13, 1.6, C.ink, .06), 0, .3, 0, 0, Math.PI / 4), at(ball(.09, C.sun), 0, .4, 0), tube([[0, .4, 0], [.5, .4, .45], [.82, .28, .72], [.84, -.2, .76]], .04, C.sun), at(pill(.09, .2, C.sun), .84, -.3, .76)); }
function brain() {
  const c = clay('#ff8fb8'), d = clay('#ef6f9f'), g = group(at(ball(.75, c, .72, .85, 1), -.36, 0, 0), at(ball(.75, c, .72, .85, 1), .36, 0, 0), at(ball(.3, d, 1.1, .8, 1), 0, -.55, -.35));
  for (const s of [-1, 1]) for (const [a, b] of [[.42, .1], [.12, -.05], [-.18, .08]]) g.add(tube([[s * .12, a, .66 - Math.abs(a) * .25], [s * .34, a + .14, .72 - Math.abs(a) * .3], [s * .56, a - .06 + b, .62 - Math.abs(a) * .3], [s * .8, a + .06, .34 - Math.abs(a) * .2]], .07, d));
  return g;
}
function gauge() { const n = at(box(.06, .42, .05, C.red, .02), 0, .12, 0), needle = at(group(n), 0, 0, .2); const g = group(at(disc(.62, .24, C.navy, .08), 0, 0, 0, Math.PI / 2), at(disc(.5, .1, C.paper, .04), 0, 0, .12, Math.PI / 2), needle, at(ball(.07, C.ink), 0, 0, .22), tube([[0, -.6, 0], [.1, -1, .15], [.7, -1.05, .25], [1.05, -.75, .2]], .06, C.ink), at(ball(.27, C.red, .85, 1.25, .85), 1.12, -.45, .2)); for (let i = 0; i < 7; i++) { const a = -2.2 + i * .73; g.add(at(ball(.03, C.ink), Math.sin(a) * .4, Math.cos(a) * .4, .18)); } g.userData.needle = needle; return g; }
function basketball() { const k = clay(C.ink); return group(ball(.62, '#ff8a3c'), ring(.615, .025, k), at(ring(.615, .025, k), 0, 0, 0, Math.PI / 2), at(ring(.615, .025, k), 0, 0, 0, 0, Math.PI / 2)); }
function medal() { return group(at(box(.3, 1, .08, C.navy, .03), -.2, .75, 0, 0, 0, .3), at(box(.3, 1, .08, C.red, .03), .2, .75, -.05, 0, 0, -.3), at(disc(.5, .18, C.sun, .07), 0, 0, .05, Math.PI / 2), at(heart(.22, C.red), 0, 0, .18)); }
function megaphone() { const c = clay(C.red); c.side = THREE.DoubleSide; const p = [[.2, -.7], [.24, -.3], [.4, .2], [.72, .75], [.78, .85]].map(a => new THREE.Vector2(...a)); return group(mesh(new THREE.LatheGeometry(p, 40), c), at(ring(.76, .07, C.paper), 0, .84, 0, Math.PI / 2), at(disc(.27, .3, C.paper, .08), 0, -.75, 0), at(box(.16, .6, .16, C.ink, .06), .42, -.32, 0, 0, 0, .15)); }
function bubble(c, n = 3) { const g = group(box(1.6, 1.05, .5, c, .24), at(ball(.24, c, .8, 1.3, .8), -.42, -.6, 0, 0, 0, -.4)); for (let i = 0; i < n; i++) g.add(at(ball(.1, C.ink), (i - (n - 1) / 2) * .36, 0, .26)); return g; }
function laptop() { return group(box(2, .14, 1.3, C.paper, .06), at(box(1.7, .05, .6, C.ink, .02), 0, .08, -.15), at(group(box(2, 1.3, .12, C.paper, .08), at(box(1.76, 1.06, .06, C.navy, .04), 0, 0, .06), at(heart(.26, '#ff7eb6'), 0, .02, .12)), 0, .7, -.72, -.18)); }

const S = stage(document.getElementById('clay'), { fov: 30, ground: '#ffb38a', shadow: 8, frustumY: 8 });
if (S) {
  const { scene, camera } = S, GAP = 9, things = [];
  // drop(object, section, x, y, z, turn, scale, order)
  const drop = (o, s, x, y, z, ry = 0, k = 1, n = 0) => { const h = group(o); o.scale.multiplyScalar(k); h.position.set(x, 0, z); h.rotation.y = ry; scene.add(h); things.push({ h, s, y: -s * GAP + y, n }); return o; };
  for (let i = 0; i < 6; i++) scene.add(at(group(island(2.9, i % 2 ? '#3fae76' : '#5cc46a'), at(disc(2.05, .3, i % 2 ? C.pink : C.cream, .12), 0, .02, 0)), 0, -i * GAP, 0));
  const doc = doctorActor(); doc.g.position.set(-.55, .17, .4); doc.g.scale.setScalar(1.35); scene.add(doc.g);
  const cert0 = drop(certificate(C.navy), 0, 1.05, 1.25, -.35, -.3, .92); drop(tree(C.teal), 0, -1.75, .1, -.7, 0, 1.05);
  drop(certificate(C.red), 1, -.15, 1.25, -.5, .18, 1.05, 0); const beat1 = drop(heart(.62, C.red), 1, 1.35, .85, .7, -.3, 1, 1); drop(at(pill(.2, .5, C.teal), 0, 0, 0, 0, 0, Math.PI / 2 - .2), 1, -1.3, .4, 1.1, .4, 1, 2);
  drop(book(C.teal, 2.4), 2, 0, .4, 0, .12, 1, 0); drop(book(C.red, 2.1), 2, .1, .84, 0, -.16, 1, 1); drop(book(C.navy, 1.8), 2, -.05, 1.28, 0, .1, 1, 2); const cap = drop(gradCap(), 2, 0, 1.78, 0, -.25, 1.05, 3);
  const mind = drop(brain(), 3, -.65, 1.05, 0, .35, 1.1, 0), dial = drop(gauge(), 3, 1.1, 1.35, .35, -.3, .95, 1);
  const horn = drop(at(megaphone(), 0, 0, 0, .35, 0, -1.1), 4, -.75, 1.1, .1, .2, 1.05, 0), hoop = drop(basketball(), 4, .95, .82, .75, .4, 1, 1), med = drop(medal(), 4, 1.05, 1.95, -.6, -.2, .95, 2);
  drop(laptop(), 5, 0, .28, .15, -.2, 1.15, 0); const b1 = drop(bubble(C.pink), 5, -1.15, 2.55, -.5, .25, .9, 1), b2 = drop(bubble(C.sun, 2), 5, 1.15, 3.1, -.6, -.25, .8, 2);
  const drift = clouds(scene, Array.from({ length: 19 }, (_, i) => { const r = k => (Math.sin(i * 17.13 + k * 53.7) * 43758.5453 % 1 + 1) % 1, front = i % 5 === 4; return [(i % 2 ? 1 : -1) * lerp(4.5, front ? 6 : 11, r(1)), 4 - i * 2.8, front ? 3 : lerp(-6, -14, r(2)), front ? .48 : lerp(.9, 1.8, r(3))]; }));

  run(S, ({ p, st, mx, my }) => {
    const m = S.mobile;
    for (const t of things) { const a = t.s === 0 ? 1 : clamp((p - t.s + .62 - t.n * .09) / .3), fall = 1 - a * a, land = a >= 1 && t.s ? clamp((p - t.s + .32 - t.n * .09) / .12) : 1, sq = a < 1 ? 1.08 : 1 - .16 * Math.sin(land * Math.PI); t.h.position.y = t.y + fall * 9; t.h.visible = a > 0; t.h.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); }
    doc.g.rotation.y = .25; doc.wave(1 - smooth(0, .4, p), st); doc.idle(st); drift(st);
    beat1.scale.setScalar(1 + Math.pow(Math.max(0, Math.sin(st * 5.2)), 6) * .16); cap.rotation.z = Math.sin(st * 1.4) * .03; dial.userData.needle.rotation.z = Math.sin(st * 1.7) * .7; mind.rotation.y = Math.sin(st * .8) * .12;
    hoop.position.y = Math.abs(Math.sin(st * 3.2)) * .35; med.rotation.y = Math.sin(st * 1.3) * .35; horn.rotation.x = .35 + Math.sin(st * 5) * .03; b1.position.y = Math.sin(st * 1.5) * .1; b2.position.y = Math.sin(st * 1.5 + 2) * .1; cert0.rotation.z = Math.sin(st * 1.2) * .03;
    const ty = -p * GAP + 1.25, yaw = Math.sin(p * Math.PI) * .25 + mx * .2, d = m ? S.fit(6, 12) : S.fit(13.6, 7.4);
    camera.position.set(Math.sin(yaw) * d, ty + 1.5 - my, Math.cos(yaw) * d); camera.lookAt(0, ty, 0); S.shift(m ? 0 : .23, m ? -.22 : 0); S.aim(0, ty, 0);
  });
} else run(null);
