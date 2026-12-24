// Home: scrolling rides the lift from the roof garden down to intensive care.
import { V, clay, group, at, box, heart, stage, run, smooth, lerp } from './clay.js';
import { THREE, C, H, rooms, doctorActor, clouds, hill, tree } from './world.js';

const S = stage(document.getElementById('clay'), { fov: 30, ground: '#ffb38a', shadow: 9, frustumY: 9 });
if (S) {
  const { scene, camera } = S, floorY = i => -(i + 1) * H, shell = clay(C.pink), slab = clay(C.cream), gold = clay(C.sun);
  const storeys = [rooms.clinic(), rooms.emergency(), rooms.ward(), rooms.icu()];
  storeys.forEach((r, i) => {
    const y = floorY(i); r.g.position.set(.55, y + .06, 0);
    scene.add(r.g, at(box(4.5, H, .22, r.wall, .06), .55, y + H / 2, -1.25), at(box(.24, H + .1, 2.7, shell, .1), 2.85, y + H / 2, 0), at(box(6.15, .24, 2.75, slab, .1), -.1, y - .1, 0), at(box(4.4, .05, 2.4, r.floor, .02), .55, y + .03, 0), at(box(1.35, H, .2, C.rose, .06), -2.35, y + H / 2, -1.25));
  });
  scene.add(at(box(.24, H * 4 + .5, 2.7, shell, .1), -3.1, -H * 2, 0), at(box(6.5, .32, 3, shell, .14), -.1, .02, 0), at(box(.05, H * 4, .05, C.ink, .02), -2.35, -H * 2, -1.05),
    at(box(2, 1.25, .5, C.cream, .2), 1.2, .95, -.6), at(heart(.42, C.red), 1.2, .95, -.25), at(box(.16, .4, .16, shell, .05), .6, .25, -.6), at(box(.16, .4, .16, shell, .05), 1.8, .25, -.6),
    at(tree(C.teal), 2.55, .15, .3, 0, 0, 0, .8), at(tree(C.leaf), -2.6, .15, -.4, 0, 0, 0, .7));
  const lift = group(at(box(1.15, .14, 1.9, gold, .06), 0, 0, 0), at(box(1.15, .14, 1.9, gold, .06), 0, 2.2, 0), at(box(.1, 2.2, .1, gold, .04), -.5, 1.1, .85), at(box(.1, 2.2, .1, gold, .04), .5, 1.1, .85));
  const doc = doctorActor(), gy = floorY(3) - .3; scene.add(lift, doc.g);
  scene.add(hill(17, '#5cc46a', 1.5, .3, .8, 0, gy - 5.1, -2), hill(17, '#4ab05c', 1.6, .7, .8, 0, gy - 14.6, -2), hill(6, '#3fae76', 1.6, .55, .5, -11, gy - 1.5, -13), hill(7, '#2f9a80', 1.5, .6, .5, 9, gy - 1.5, -16),
    at(tree(C.teal), -5.6, gy, 1, 0, 0, 0, 1.5), at(tree('#e8638f'), 4.6, gy - .05, 1.4, 0, 0, 0, 1.25), at(tree(C.leaf), 6.6, gy - .2, -1.4, 0, 0, 0, 1.9), at(tree('#e8638f'), -8.2, gy - .4, -2, 0, 0, 0, 1.8));
  const drift = clouds(scene, [[-7, 1.5, -9, 1.5], [7.5, -1, -11, 1.8], [6.8, -6.6, -7, 1.2], [4.6, 2.6, -5, .9], [4.9, -4.7, 3, .5], [5, -8.2, 3, .42]]);

  run(S, ({ p, st, mx, my }) => {
    /* the doctor's trip: step into the lift, ride, step out */
    const last = 5, i = Math.min(Math.floor(p), last), f = p - i, b = Math.min(i + 1, last), leaving = i === 4;
    const stop = k => k <= 0 ? .14 : floorY(Math.min(k, 4) - 1) + .06, outX = k => k === 0 ? -.6 : k >= last ? -4.35 : -.62;
    const y = lerp(stop(i), stop(b), smooth(.3, .7, f));
    let x = f > .5 ? lerp(-2.35, outX(b), smooth(.7, .96, f)) : lerp(outX(i), -2.35, smooth(.04, .3, f));
    if (leaving) x = lerp(-.62, outX(b), smooth(.1, .9, f)); if (i === last) x = outX(last);
    const walking = leaving ? f > .1 && f < .9 : (f > .04 && f < .3) || (f > .7 && f < .96), sw = walking ? Math.sin(Math.round(x * 5) / 5 * 16) : 0;
    doc.g.position.set(x, y + Math.abs(sw) * .07, .72);
    doc.g.rotation.y = walking ? (f < .5 || leaving ? -.8 : .8) : (i >= 1 && i < last && !(f > .3 && f < .7) ? .45 : .1);
    doc.walk(sw); doc.wave(Math.max(1 - smooth(0, .15, p), smooth(4.8, 5, p)), st); doc.idle(st);
    lift.position.set(-2.35, (leaving || i === last ? stop(4) : y) - .03, .1);
    storeys.forEach(r => r.tick(st)); drift(st);

    /* camera: whole building, a slow descent, then back out */
    const zoom = smooth(0, .8, p) * (1 - smooth(4.15, 5, p)), m = S.mobile;
    const wide = m ? S.fit(8.4, lerp(29.5, 26, smooth(4, 5, p))) : S.fit(17.5, 16.8), near = m ? S.fit(5.3, 7) : S.fit(12.6, 5.2);
    const roomY = p < 1 ? floorY(0) + H * .47 : p > 4 ? floorY(3) + H * .47 : -p * H + H * .47;
    const ty = lerp(p < 2.5 ? -H * 2 + (m ? 1 : 1.75) : -H * 2 + .4, roomY, zoom), tx = lerp(-.1, m ? .1 : 0, zoom), d = lerp(wide, near, zoom);
    const yaw = lerp(.24, Math.sin(p * Math.PI) * .1 + .06, zoom) + mx * .16, pitch = lerp(.1, .07, zoom) + my * .08;
    camera.position.set(tx + Math.sin(yaw) * d, ty + Math.sin(pitch) * d, Math.cos(yaw) * d); camera.lookAt(tx, ty, 0);
    S.shift(m ? 0 : .21, m ? lerp(-.2, -.17, zoom) : 0); S.aim(0, ty, 0);
  });
} else run(null);
