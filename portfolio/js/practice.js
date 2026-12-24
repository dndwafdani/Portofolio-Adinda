// Clinical practice: the doctor rides a cloud between floating rooms.
import { group, at, box, ball, disc, heart, person, stage, run, smooth, lerp, clamp } from './clay.js';
import { THREE, C, rooms, diorama, island, cottage, doctorActor, clouds, cloud, tree, bush } from './world.js';

const S = stage(document.getElementById('clay'), { fov: 30, ground: '#ffb38a', shadow: 8, frustumY: 8 });
if (S) {
  const { scene, camera } = S, GAP = 9.5;
  const clinic = rooms.clinic(), ward = rooms.ward(), icu = rooms.icu(), emergency = rooms.emergency();
  /* community health centre */
  const parent = person({ top: C.rose, hair: '#2a1836', skin: '#c98658', legs: C.navy }), child = person({ top: C.sun, hair: '#5b2a1c', skin: '#c98658', legs: C.teal });
  const village = group(island(3.5), at(cottage({ s: 1.18 }), -.55, -.08, -.55), at(tree(C.teal), 2.3, -.1, -.5, 0, 0, 0, 1.25), at(tree('#e8638f'), -2.7, -.15, .1), at(parent, 1.35, -.02, .75, 0, -.35, 0, .92), at(child, 2.05, -.04, .95, 0, -.45, 0, .62), at(bush(C.leaf, .7), -1.7, .1, 1.05));
  const isles = [diorama(clinic), group(diorama(icu)), diorama(emergency), village];
  const wardIsle = diorama(ward); wardIsle.scale.setScalar(.72); isles[1].add(wardIsle); wardIsle.position.set(-2.4, 4.1, -2.6);
  isles.forEach((g, i) => { scene.add(g); g.userData.y = -(i + 1) * GAP; });

  const doc = doctorActor(), ride = group(at(cloud('#ffffff', .62), 0, -.32, 0), doc.g); doc.g.position.set(0, .02, .1); scene.add(ride);
  const drift = clouds(scene, Array.from({ length: 16 }, (_, i) => { const r = k => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1; const front = i % 4 === 3; return [(i % 2 ? 1 : -1) * lerp(front ? 5 : 4, front ? 6.5 : 11, r(1)), 3 - i * 3.1, front ? 3 : lerp(-6, -14, r(2)), front ? .5 : lerp(.9, 1.8, r(3))]; }));
  const bits = [heart(.35, C.red), ball(.3, C.teal, 1, .5, 1), heart(.28, '#ff7eb6'), ball(.26, C.navy, 1, .5, 1), heart(.32, C.sun)].map((o, i) => { const h = group(o); scene.add(h); h.userData = { x: [-3.6, 3.9, 3.5, -3.8, 3.7][i], y: -4.8 - i * GAP * .9, z: 1.5 + i % 2 }; return h; });

  run(S, ({ p, st, mx, my }) => {
    const m = S.mobile, i = Math.min(3, Math.floor(p)), f = p - i;
    [clinic, ward, icu, emergency].forEach(r => r.tick(st)); drift(st);
    isles.forEach((g, n) => { const rel = p - (n + 1); g.position.y = g.userData.y + Math.sin(st * .9 + n * 1.7) * .1; g.rotation.y = clamp(rel, -1, 1) * .55 - .08; });
    bits.forEach((h, n) => { const u = h.userData; h.position.set(u.x, u.y + Math.sin(st + n) * .15, u.z); h.rotation.set(p * 1.5 + n, p * 2 + st * .4, .3); });
    child.userData.armR.rotation.z = 2.5 + Math.sin(st * 8) * .3; parent.userData.head.rotation.z = Math.sin(st * 1.8) * .07;
    /* cloud ride: a curved hop from one island to the next */
    const spot = n => n === 0 ? [0, 0, 1.2] : n === 4 ? [-1.75, -4 * GAP + .35, 2.35] : [-1.7, -n * GAP + .35, 2.1], a = spot(i), b = spot(i + 1), q = smooth(.08, .92, f), side = (i % 2 ? -1 : 1) * Math.sin(q * Math.PI) * (m ? 1 : 2.6);
    ride.position.set(lerp(a[0], b[0], q) + side, lerp(a[1], b[1], q) + Math.sin(st * 1.6) * .08, lerp(a[2], b[2], q) + Math.sin(q * Math.PI) * 1.2);
    const lean = Math.cos(q * Math.PI) * Math.sin(q * Math.PI); ride.rotation.z = -lean * (i % 2 ? -1 : 1) * .5;
    ride.scale.setScalar(lerp(1.9, 1, smooth(0, .9, p))); doc.g.rotation.y = lerp(.1, .5, smooth(.5, 1, p)); doc.wave(Math.max(1 - smooth(0, .2, p), smooth(3.8, 4, p)), st); doc.idle(st);
    doc.J.armL.rotation.z = -.35 - Math.sin(q * Math.PI) * 1.1;

    const ty = -p * GAP + lerp(1.55, 1.2, smooth(0, 1, p)), tall = Math.max(0, 1 - Math.abs(p - 2) * 1.4), d = m ? S.fit(5.9, 11) : S.fit(14, 7.6 + tall * 2.2);
    camera.position.set(mx * 1.4, ty + .9 - my * .8, d); camera.lookAt(0, ty + tall * 1.2, 0);
    // the picture changes sides with the text
    S.shift(m ? 0 : .22 * swapSide(p), m ? -.17 : 0); S.aim(0, ty, 0);
  });
  function swapSide(p) { const n = Math.min(3, Math.floor(p)), a = n % 2 ? -1 : 1, q = smooth(.2, .8, p - n); return lerp(a, -a, q); }
} else run(null);
