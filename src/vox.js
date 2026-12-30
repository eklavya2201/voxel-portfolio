import * as THREE from 'three';
const cube = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), C = new THREE.Color();
const solid = new THREE.MeshLambertMaterial(), lit = new THREE.MeshBasicMaterial({ fog: false });
export const glass = new THREE.MeshBasicMaterial({ color: '#8fd0ea' }); // windows: main.js recolours these at night
const rnd = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const noise = rnd;

// A tiny voxel canvas: later boxes overwrite earlier ones, null erases, hidden voxels are skipped.
export class Vox {
  constructor(scale = 1, jitter = 0) { this.s = scale; this.j = jitter; this.m = new Map(); }
  box(x, y, z, w, h, d, color, kind = 'solid') {
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) {
      const key = `${i},${j},${k}`;
      if (color === null) this.m.delete(key); else this.m.set(key, [i, j, k, color, kind]);
    }
    return this;
  }
  lit(x, y, z, w, h, d, c) { return this.box(x, y, z, w, h, d, c, 'lit'); }
  win(x, y, z, w, h, d) { return this.box(x, y, z, w, h, d, '#fff', 'glass'); }
  art(rows, x, y, z, colors, kind) { // pixel art facing +z, top row first
    rows.forEach((r, i) => [...r].forEach((ch, j) => colors[ch] && this.box(x + j, y + rows.length - 1 - i, z, 1, 1, 1, colors[ch], kind)));
    return this;
  }
  build(shadow = true) {
    const g = new THREE.Group(), sets = { solid: [], lit: [], glass: [] }, m = this.m;
    for (const v of m.values()) {
      const [x, y, z] = v;
      if (m.has(`${x + 1},${y},${z}`) && m.has(`${x - 1},${y},${z}`) && m.has(`${x},${y + 1},${z}`) && m.has(`${x},${y - 1},${z}`) && m.has(`${x},${y},${z + 1}`) && m.has(`${x},${y},${z - 1}`)) continue;
      sets[v[4]].push(v);
    }
    for (const [kind, list] of Object.entries(sets)) {
      if (!list.length) continue;
      const mesh = new THREE.InstancedMesh(cube, { solid, lit, glass }[kind], list.length);
      list.forEach(([x, y, z, c], i) => {
        mesh.setMatrixAt(i, M.makeScale(this.s, this.s, this.s).setPosition((x + .5) * this.s, (y + .5) * this.s, (z + .5) * this.s));
        if (kind !== 'glass') { C.set(c); if (this.j && kind === 'solid') C.offsetHSL(0, 0, (rnd(x, y, z) - .5) * this.j); mesh.setColorAt(i, C); }
      });
      mesh.castShadow = shadow && kind === 'solid'; mesh.receiveShadow = kind === 'solid';
      g.add(mesh);
    }
    return g;
  }
}
const FONT = {
  ' ': '../../../../../../..',
  '+': '...../..#../..#../#####/..#../..#../.....',
  '-': '.../.../.../###/.../.../...',
  '.': '././././././#',
  '0': '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
  '1': '.#./##./.#./.#./.#./.#./###',
  '2': '.###./#...#/....#/...#./..#../.#.../#####',
  'A': '.###./#...#/#...#/#####/#...#/#...#/#...#',
  'B': '####./#...#/#...#/####./#...#/#...#/####.',
  'C': '.###./#...#/#..../#..../#..../#...#/.###.',
  'D': '####./#...#/#...#/#...#/#...#/#...#/####.',
  'E': '#####/#..../#..../####./#..../#..../#####',
  'F': '#####/#..../#..../####./#..../#..../#....',
  'G': '.###./#...#/#..../#.###/#...#/#...#/.####',
  'H': '#...#/#...#/#...#/#####/#...#/#...#/#...#',
  'I': '###/.#./.#./.#./.#./.#./###',
  'J': '..###/...#./...#./...#./...#./#..#./.##..',
  'K': '#...#/#..#./#.#../##.../#.#../#..#./#...#',
  'L': '#..../#..../#..../#..../#..../#..../#####',
  'M': '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
  'N': '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
  'O': '.###./#...#/#...#/#...#/#...#/#...#/.###.',
  'P': '####./#...#/#...#/####./#..../#..../#....',
  'Q': '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
  'R': '####./#...#/#...#/####./#.#../#..#./#...#',
  'S': '.####/#..../#..../.###./....#/....#/####.',
  'T': '#####/..#../..#../..#../..#../..#../..#..',
  'U': '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  'V': '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
  'W': '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
  'X': '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  'Y': '#...#/#...#/.#.#./..#../..#../..#../..#..',
  'Z': '#####/....#/...#./..#../.#.../#..../#####',
};
// 3D sign. Characters missing from FONT become a space.
export const word = (text, color, side) => {
  const v = new Vox(.42), rows = [...text.toUpperCase()].map(ch => (FONT[ch] || FONT[' ']).split('/')), w = rows.reduce((n, r) => n + r[0].length + 1, -1);
  let x = -(w >> 1);
  for (const r of rows) { v.art(r, x, 0, -1, { '#': side }); v.art(r, x, 0, 0, { '#': color }); x += r[0].length + 1; }
  const g = v.build(); g.scale.setScalar(Math.min(1, 41 / w)); return g; // long names shrink to fit
};
