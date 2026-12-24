// Contact: scroll to post the letter.
import { clay, mesh, group, at, box, ball, disc, heart, stage, run, smooth, lerp } from './clay.js';
import { THREE, C, doctorActor, clouds, hill, tree, bush } from './world.js';

function letter(c = C.paper, seal = C.red) { const l = clay('#eec9a4', { amp: .01 }); return group(box(1.5, 1, .12, c, .06), at(box(.92, .05, .04, l, .02), -.36, .2, .07, 0, 0, -.62), at(box(.92, .05, .04, l, .02), .36, .2, .07, 0, 0, .62), at(heart(.16, seal), 0, -.06, .1)); }

const S = stage(document.getElementById('clay'), { fov: 30, ground: '#ffb38a', shadow: 9, frustumY: 9 });
if (S) {
  const { scene, camera } = S, red = clay(C.red);
  const body = at(mesh(new THREE.CapsuleGeometry(.82, 1.5, 14, 36), red), 0, 2.85, 0, Math.PI / 2), mouth = at(ball(.68, C.ink, 1, 1, .2), 0, 2.85, 1.5);
  const door = at(group(at(disc(.76, .16, C.sun, .06), 0, .72, 0, Math.PI / 2), at(ball(.09, C.ink), 0, 1.2, .12)), 0, 2.08, 1.62), flag = at(group(at(box(.12, 1.25, .12, C.ink, .05), 0, .55, 0), at(box(.12, .45, .72, C.sun, .05), 0, 1, -.36)), .92, 2.95, .1);
  const box3 = at(group(at(box(.42, 2.4, .42, '#9a5a3c', .1), 0, 1.1, 0), body, mouth, door, flag), 1.6, 0, 0, 0, -.55, 0); scene.add(box3);
  const doc = doctorActor(); doc.g.scale.setScalar(1.55); doc.g.position.set(-1.35, 0, .9); scene.add(doc.g);
  const main = letter(); main.scale.setScalar(.72); scene.add(main);
  scene.add(hill(17, '#5cc46a', 1.5, .3, .8, 0, -5.1, -2), hill(6, '#3fae76', 1.6, .55, .5, -11, -1.5, -13), hill(7, '#2f9a80', 1.5, .6, .5, 9, -1.5, -16), at(tree(C.teal), 4.6, -.05, -1.2, 0, 0, 0, 1.9), at(tree('#e8638f'), -3.9, 0, -1.8, 0, 0, 0, 1.7), at(bush(C.leaf), .5, .2, 1.5), at(bush('#e8638f', .7), 3.1, .15, 1.4));
  const drift = clouds(scene, [[-1.5, 8.6, -9, 1.2], [9.5, 6, -11, 1.8], [3.4, 7.4, -7, 1], [-13, 10.4, -12, 1.3], [6.5, 9.6, -9, .8]]);
  const post = [[-2.6, 5.4, 1, .5], [4.6, 5.6, 1.6, .42], [.6, 6.6, -2, .6], [-2.4, 7, -3, .5], [5.8, 2.6, 2.4, .5]].map(([x, y, z, s], i) => { const l = letter(i % 2 ? '#ffd3e3' : C.paper, i % 2 ? C.navy : C.red); l.scale.setScalar(s); scene.add(l); return { l, x, y, z, i }; });
  const target = new THREE.Vector3();

  run(S, ({ p, st, mx, my }) => {
    const m = S.mobile, fly = smooth(.12, .72, p), shut = smooth(.74, .9, p), up = smooth(.86, 1, p);
    box3.updateMatrixWorld(); target.set(0, 2.85, 1.3).applyMatrix4(box3.matrixWorld);
    main.position.set(lerp(-.55, target.x, fly), lerp(1.75, target.y, fly) + Math.sin(fly * Math.PI) * 1.9 + (fly ? 0 : Math.sin(st * 2) * .04), lerp(1.75, target.z, fly) + Math.sin(fly * Math.PI) * .8);
    main.rotation.set(0, lerp(.1, -.55, fly), Math.sin(fly * Math.PI * 2) * .5 - .08); main.scale.setScalar(.72 * (1 - smooth(.62, .76, p) * .5)); main.visible = p < .78;
    door.rotation.x = lerp(1.75, 0, shut); flag.rotation.x = lerp(-1.5, 0, up) + (up === 1 ? Math.sin(st * 3) * .04 : 0);
    doc.g.rotation.y = lerp(.35, .7, fly) - up * .5; doc.idle(st); doc.wave(up, st); doc.J.armL.rotation.x = lerp(-1.35, -.1, fly); doc.J.armR.rotation.x = up ? 0 : lerp(-1.35, -.1, fly);
    doc.g.position.y = up * Math.abs(Math.sin(st * 6)) * .16; drift(st);
    for (const o of post) { o.l.position.set(o.x + Math.sin(st * .5 + o.i) * .4, o.y + Math.sin(st * .9 + o.i * 2) * .25 + p * (2 + o.z * .8), o.z); o.l.rotation.set(Math.sin(st + o.i) * .25, Math.sin(st * .7 + o.i) * .5 + p, Math.sin(st * .8 + o.i * 3) * .25); }
    const d = m ? S.fit(6.4, 13.5) : S.fit(14, 8.6), ty = m ? 2.6 : 3; camera.position.set(mx * 1.4 + .8, ty + 1 - my, d); camera.lookAt(.1, ty, 0); S.shift(m ? 0 : .22, m ? -.2 : .02); S.aim(0, 2, 0);
  });
} else run(null);
