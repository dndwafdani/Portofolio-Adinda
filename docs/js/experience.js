// Experience: the doctor walks back along the road, one workplace at a time.
import { clay, group, at, box, ball, disc, heart, syringe, ambulance, stage, run, smooth, lerp } from './clay.js';
import { THREE, C, building, cottage, doctorActor, clouds, hill, tree, bush } from './world.js';

const S = stage(document.getElementById('clay'), { fov: 30, ground: '#ffb38a', shadow: 13, frustumY: 9 });
if (S) {
  const { scene, camera } = S, G = 14, X = i => i * G;
  const place = (i, ...kids) => kids.forEach(k => { k.position.x += X(i); scene.add(k); });
  /* 0: signpost at the start of the road */
  place(0, at(box(.2, 2.9, .2, '#9a5a3c', .08), 1.9, 1.4, .2), at(box(1.9, .55, .2, C.red, .12), 2.35, 2.5, .34, 0, 0, .05), at(heart(.17, C.paper), 2.9, 2.53, .48), at(box(1.6, .5, .2, C.navy, .12), 1.65, 1.8, .34, 0, 0, -.06), at(heart(.15, C.paper), 1.25, 1.83, .48), at(tree(C.teal), 4.2, 0, -1.6, 0, 0, 0, 1.9), at(tree('#e8638f'), -2.6, 0, -2, 0, 0, 0, 1.6));
  /* 1: outpatient clinic */
  place(1, at(building({ w: 3.7, h: 3.4, wall: C.pink, cols: 3, rows: 1, sign: false }), 1.4, 0, -1), at(syringe(), 1.4, 4.15, -1, 0, 0, Math.PI / 2 - .12, .75), at(tree(C.teal), 4.3, 0, -.6, 0, 0, 0, 1.35), at(bush('#e8638f', .9), -.95, .3, .1));
  /* 2: large hospital */
  place(2, at(building({ w: 3.4, h: 6.2, d: 2.2, wall: C.lilac, cols: 3, rows: 4 }), 2, 0, -1.6), at(building({ w: 2.3, h: 3.8, wall: C.paper, trim: C.lilac, cols: 2, rows: 2, sign: false, door: C.teal }), -.55, 0, -.9), at(tree(C.leaf), 4.6, 0, -.3, 0, 0, 0, 1.4), at(bush(C.teal), 3.4, .3, .5));
  /* 3: emergency hospital in tower blocks */
  const amb = ambulance();
  place(3, at(building({ w: 1.9, h: 6.9, wall: C.coral, cols: 2, rows: 6, sign: false }), .1, 0, -2), at(building({ w: 1.9, h: 5.9, wall: '#ff9d6b', cols: 2, rows: 5, sign: false }), 2.4, 0, -2.4), at(building({ w: 1.7, h: 4.6, wall: C.coral, cols: 2, rows: 4, sign: false }), 4.4, 0, -2.2), at(group(amb), 2.9, .82, 1, 0, -.28, 0, .82));
  /* 4: district hospital and community health centres */
  place(4, at(building({ w: 3, h: 4.4, wall: C.teal, cols: 3, rows: 2 }), 2.8, 0, -1.7), at(cottage({ wall: C.mint, s: .95 }), -.2, 0, -.7), at(cottage({ wall: C.pink, roof: C.navy, s: .72 }), 4.9, 0, .2), at(bush(C.leaf), 1.5, .3, .5));
  /* 5: teaching hospital in the hills */
  place(5, at(building({ w: 4, h: 3.3, wall: '#7fd08a', cols: 4, rows: 1 }), 1.8, 0, -1.4), at(tree(C.teal), -1.2, 0, -1.6, 0, 0, 0, 2), at(tree('#e8638f'), 4.9, 0, -.4, 0, 0, 0, 1.5), at(bush(C.leaf), 4.1, .3, .7));

  /* road and land */
  const mid = X(2.5), len = X(5) + 60, dash = clay(C.paper, { amp: .02 });
  scene.add(at(box(len, .5, 7, '#5cc46a', .2), mid, -.27, -1), at(box(len, .2, 1.9, '#f6d9a8', .08), mid, .02, 2), at(box(len, 14, 5, '#4ab05c', .4), mid, -7.22, .4));
  for (let x = -12; x < X(5) + 14; x += 1.9) scene.add(at(box(.75, .06, .15, dash, .03), x, .13, 2));
  for (let i = -1; i < 9; i++) scene.add(hill(5, i % 2 ? '#3fae76' : '#2f9a80', 1.7, .55 + (i % 3) * .12, .5, i * 10.5, -1.2, -12 - (i % 2) * 5), hill(3.4, '#56bd6e', 1.8, .5, .5, i * 11 + 4, -.8, -6.5));
  for (let i = 0; i < 9; i++) scene.add(at(bush(i % 2 ? C.leaf : '#e8638f', .8), i * 9 - 4, -.05, 4.4));
  const drift = clouds(scene, Array.from({ length: 13 }, (_, i) => [i * 8 - 12, 6 + (i * 37 % 10) * .28, -6 - (i * 23 % 9), .9 + (i * 13 % 7) * .12]));
  const doc = doctorActor(); doc.g.scale.setScalar(1.12); scene.add(doc.g);

  run(S, ({ p, st, mx, my }) => {
    const m = S.mobile, i = Math.min(4, Math.floor(p)), q = smooth(.06, .94, p - i), stopX = m ? -.6 : -1.5, x = X(i) + lerp(0, G, q) + stopX;
    const walking = q > .01 && q < .99, sw = walking ? Math.sin(Math.round(x * 5) / 5 * 9) : 0;
    doc.g.position.set(x, .14 + Math.abs(sw) * .09, 2); doc.g.rotation.y = walking ? 1.15 : .3; doc.walk(sw); doc.wave(Math.max(1 - smooth(0, .1, p), smooth(4.9, 5, p)), st); doc.idle(st);
    amb.position.y = Math.abs(Math.sin(st * 7)) * .04; amb.userData.lamp.scale.setScalar(1 + Math.max(0, Math.sin(st * 8)) * .25); drift(st);
    const tx = X(i) + lerp(0, G, q) + (m ? 1.2 : 1.3), ty = m ? 2.9 : 3, d = m ? S.fit(8.1, 16) : S.fit(15.5, 8.8);
    camera.position.set(tx + mx * 2 + 1.2, ty + 1.1 - my, d); camera.lookAt(tx, ty, 0); S.shift(m ? 0 : .2, m ? -.25 : .04); S.aim(tx, 1, 0);
  });
} else run(null);
