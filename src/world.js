import * as THREE from 'three';
import { Vox, noise, word } from './vox.js';
import { buildings, house } from './buildings.js';
import { me, islands } from './data.js';

export const GAP = 46;
const ground = {
  home: ['#6cb04f', '#7a5236'], antihorizn: ['#2f8557', '#24573d'], work: ['#86ad57', '#80593b'],
  clients: ['#e2c98f', '#a97f50'], opensource: ['#5aa06a', '#6b5140'], lab: ['#9a8fb8', '#5a5070'],
};
// where each story stands, in ground blocks. New stories take the next free slot.
const slots = [[0, -4], [-7, 0], [7, 0], [-6, -7], [6, -7]];
const spotOf = (s, n) => spots[s.id] || slots[n % slots.length];
const spots = {
  about: [-5, -2], mcp: [0, -4], faraday: [-8, 1], library: [8, 1], upsy: [-7, -1], aatreus: [0, -5], sheldon: [7, 0],
  sniffi: [-7, 0], mascot: [0, -4], vans: [6, 0], breakinggood: [-4, -3], openvino: [6, 0],
  tokenmeter: [-9, 1], agenttrace: [-4, -6], interviewops: [0, 0], cricvision: [4, -7], sakha: [9, 0],
};
const nuggetAt = { home: [8, -7], antihorizn: [-7, -7], work: [9, -6], clients: [-9, -5], opensource: [0, -9], lab: [-1, -10] };
export const centre = islands.map((_, i) => new THREE.Vector3(i * GAP, [0, 3, -1, 4, 0, 5][i % 6], [0, -7, 5, -5, 6, -2][i % 6]));
const radius = id => (id === 'home' ? 11 : 13);
const FRONT = 7; // the footpath runs along z = +7 on every island

export function pathAt(t, out = new THREE.Vector3()) {
  const i = Math.min(Math.floor(t), centre.length - 2), a = centre[Math.max(i, 0)], b = centre[Math.max(i, 0) + 1], x = (t - i) * GAP;
  const k = THREE.MathUtils.smoothstep(x, 10, GAP - 10);
  return out.set(a.x + x, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * .8, a.z + (b.z - a.z) * k + FRONT);
}

function terrain(id) {
  const [top, dirt] = ground[id] || ['#7fae58', '#7a5236'], r = radius(id), v = new Vox(1, .05), R = r + 2;
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    const a = Math.atan2(z, x), edge = r + Math.sin(a * 3 + r) * 1.2 + noise(x, 1, z) * .9, d = Math.hypot(x, z);
    if (d > edge) continue;
    const depth = Math.max(1, Math.round((1 - d / edge) * 9 + noise(x, 7, z) * 2.5));
    v.box(x, -1, z, 1, 1, 1, top);
    for (let y = 2; y <= depth + 1; y++) v.box(x, -y, z, 1, 1, 1, y < 4 ? dirt : '#807b78');
  }
  const paint = (x, z, w, d, c) => { for (let i = x; i < x + w; i++) for (let k = z; k < z + d; k++) if (v.m.has(`${i},-1,${k}`)) v.box(i, -1, k, 1, 1, 1, c); };
  if (id === 'antihorizn') { // copper traces instead of paths
    paint(-14, 6, 29, 2, '#d3a24a');
    for (const x of [-9, -6, -1, 1, 7, 9]) paint(x, 2, 1, 4, '#d3a24a');
    paint(-9, -3, 5, 1, '#d3a24a'); paint(4, -3, 5, 1, '#d3a24a'); paint(-9, -3, 1, 3, '#d3a24a'); paint(8, -3, 1, 3, '#d3a24a');
  } else {
    const path = id === 'lab' ? '#cfc6e2' : '#d8c08a';
    paint(-15, 6, 31, 2, path);
    islands.find(i => i.id === id).stories.forEach((s, n) => { const [x, z] = spotOf(s, n); paint(x, z + 1, 1, 6 - z, path); });
  }
  return v;
}

function tree(kind) {
  const v = new Vox(.5, .05);
  if (kind === 'palm') { v.box(0, 0, 0, 1, 9, 1, '#96683c').box(-4, 9, 0, 9, 1, 1, '#4e9a4b').box(0, 9, -4, 1, 1, 9, '#4e9a4b').box(-1, 10, -1, 3, 1, 3, '#5fae55').box(-5, 8, 0, 1, 1, 1, '#4e9a4b').box(5, 8, 0, 1, 1, 1, '#4e9a4b').box(0, 8, 5, 1, 1, 1, '#4e9a4b'); }
  else if (kind === 'cap') { v.box(0, 0, 0, 3, 5, 3, '#2d4f86').box(0, 5, 0, 3, 1, 3, '#cfd6db').box(0, 0, 0, 1, 6, 3, '#e6ebee'); }
  else if (kind === 'crystal') { v.box(0, 0, 0, 2, 6, 2, '#b9a5ee').box(2, 0, 0, 1, 3, 2, '#9f88dd').box(0, 0, 2, 1, 4, 1, '#d2c5f7'); }
  else { v.box(1, 0, 1, 1, 4, 1, '#7b4f30').box(-1, 4, -1, 5, 3, 5, '#3f8a3f').box(0, 7, 0, 3, 2, 3, '#4c9a48'); }
  return v;
}
const trees = {
  home: ['oak', [4, -5], [7, 1], [-9, 3], [-1, -8], [3, 3]], antihorizn: ['cap', [-11, -2], [10, -4], [3, 3], [-3, 10], [6, -8], [-4, -10]],
  work: ['oak', [-11, 3], [12, -3], [8, 10], [-5, -8], [5, -9], [-7, 10]], clients: ['palm', [-11, 3], [11, 2], [8, 10], [6, -7], [-5, -8], [-7, 10]],
  opensource: ['oak', [-11, 2], [8, 10], [11, -4], [6, -8], [-7, -9], [-7, 10]], lab: ['crystal', [-11, -3], [5, 3], [-4, 4], [9, -6], [-8, -8], [12, 2]],
};

export function person() {
  const g = new THREE.Group(), part = (x, y, z, w, h, d, c, f) => { const v = new Vox(.2).box(0, 0, 0, w, h, d, c); f && f(v); const m = v.build(); m.position.set(x * .2, y * .2, z * .2); g.add(m); return m; };
  part(-3, 4, -1, 6, 6, 3, '#e8762d', v => v.box(2, 0, 2, 2, 6, 1, '#f3eee2'));
  part(-3, 10, -2, 6, 6, 5, '#b9805a', v => v.box(0, 4, 0, 6, 2, 5, '#231a16').box(0, 2, 0, 6, 3, 2, '#231a16').box(1, 2, 4, 1, 1, 1, '#231a16').box(4, 2, 4, 1, 1, 1, '#231a16'));
  part(-3, 7, -4, 6, 5, 2, '#3d5a80').position.y = .9;
  const limb = (x, y, w, h, c) => { const p = new THREE.Group(), v = new Vox(.2).box(0, -h, 0, w, h, 2, c).build(); v.position.set(-w * .1, 0, -.2); p.position.set(x * .2, y * .2, .1); p.add(v); g.add(p); return p; };
  g.userData.limbs = [limb(-1.6, 4, 2, 4, '#2f3a4a'), limb(1.6, 4, 2, 4, '#2f3a4a'), limb(4, 10, 2, 5, '#c9621f'), limb(-4, 10, 2, 5, '#c9621f')];
  return g;
}

export function drone() {
  const g = new Vox(.25).box(-2, 0, -2, 4, 1, 4, '#2a2d31').box(-5, 0, -5, 1, 1, 1, '#2a2d31').box(4, 0, 4, 1, 1, 1, '#2a2d31').box(-5, 0, 4, 1, 1, 1, '#2a2d31').box(4, 0, -5, 1, 1, 1, '#2a2d31')
    .box(-4, 0, -4, 2, 1, 2, '#e8762d').box(2, 0, 2, 2, 1, 2, '#e8762d').box(-4, 0, 2, 2, 1, 2, '#e8762d').box(2, 0, -4, 2, 1, 2, '#e8762d').lit(0, 0, 2, 1, 1, 1, '#ff5c4d').build();
  g.userData.rotors = [[-4.5, -4.5], [4.5, 4.5], [-4.5, 4.5], [4.5, -4.5]].map(([x, z]) => { const r = new Vox(.25).box(-3, 0, 0, 6, 1, 1, '#c9ced2').build(); r.position.set(x * .25, .3, z * .25); g.add(r); return r; });
  return g;
}

export function makeWorld(scene) {
  const hits = [], stories = {}, nuggets = [], clouds = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  islands.forEach((isl, i) => {
    const g = new THREE.Group(); g.position.copy(centre[i]); scene.add(g);
    g.add(terrain(isl.id).build());
    const [kind, ...at] = trees[isl.id] || ['oak', [-11, 3], [11, 2], [8, 10], [-7, 10]];
    at.forEach(([x, z], n) => { const m = tree(kind).build(); m.position.set(x, 0, z); m.rotation.y = n * Math.PI / 2; g.add(m); });
    isl.stories.forEach((s, n) => {
      const m = (buildings[s.id]?.() || house(s.id)).build(), [x, z] = spotOf(s, n); m.position.set(x, 0, z); g.add(m); g.updateWorldMatrix(true, true); // setFromObject does not update parents
      const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const hit = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), hitMat); hit.position.copy(mid); hit.userData.story = s.id; scene.add(hit); hits.push(hit);
      stories[s.id] = { s, i, group: m, label: new THREE.Vector3(mid.x, box.max.y + .8, mid.z), lift: 0 };
    });
    const n = new Vox(.35).box(-1, 0, -1, 2, 2, 2, '#f6c445', 'lit').box(0, 1, 0, 1, 1, 1, '#fff0b0', 'lit').build(false), [nx, nz] = nuggetAt[isl.id] || [0, -10];
    n.position.set(nx, .3, nz); g.add(n); n.userData.island = isl.id; nuggets.push(n);
    const nh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.8), hitMat); nh.position.set(nx, .7, nz).add(centre[i]); nh.userData.nugget = n; scene.add(nh); hits.push(nh);
  });
  const name = word(me.sign, '#fbf6e9', '#c9621f'); name.position.set(1, 11, -4); scene.add(name);

  const planks = new Vox(1, .08), p = new THREE.Vector3(), bridge = new THREE.Group(); // stepping planks between islands
  for (let i = 0; i < islands.length - 1; i++) for (let x = 12; x <= GAP - 12; x += 1.5) {
    pathAt(i + x / GAP, p); const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .3, 2.4), planks.mat ??= new THREE.MeshLambertMaterial({ color: '#a8743f' }));
    m.position.set(p.x, p.y - .15, p.z + .5); m.castShadow = m.receiveShadow = true; bridge.add(m);
  }
  scene.add(bridge);
  for (let i = 0; i < 16; i++) {
    const v = new Vox(1.6).box(0, 0, 0, 5, 1, 3, '#ffffff').box(1, 1, 0, 3, 1, 2, '#ffffff').box(-1, 0, 1, 7, 1, 1, '#ffffff'), m = v.build(false);
    m.position.set(noise(i, 1, 2) * (GAP * 6 + 60) - 45, noise(i, 5, 1) * 10 - 22, noise(i, 3, 9) * 70 - 48); scene.add(m); clouds.push(m);
  }
  const d = drone(); scene.add(d);
  return { hits, stories, nuggets, clouds, name, drone: d };
}
