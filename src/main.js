import * as THREE from 'three';
import './style.css';
import { me, islands } from './data.js';
import { esc, story as storyHtml } from './plain.js';
import { glass } from './vox.js';
import { makeWorld, pathAt, centre, person } from './world.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true }); }
catch { location.replace('/resume'); throw new Error('No WebGL, showing the plain page'); }
const small = matchMedia('(max-width: 720px)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 1, 400);
scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#fff', 90, 230);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 });
scene.add(hemi, sun, sun.target);
const world = makeWorld(scene), hero = person(); hero.scale.setScalar(.85); scene.add(hero);
const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => i % 3 === 0 ? Math.random() * 480 - 120 : i % 3 === 1 ? Math.random() * 130 - 60 : -130 - Math.random() * 30), 3)), new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, fog: false }));
scene.add(stars);

// ---- day and night
let night;
function setNight(n) {
  night = n; const sky = n ? '#18213d' : '#9fd6ec';
  scene.background.set(sky); scene.fog.color.set(sky); stars.visible = n;
  hemi.color.set(n ? '#7f92d6' : '#ffffff'); hemi.groundColor.set(n ? '#2a2c4a' : '#b59f86'); hemi.intensity = n ? 1.7 : 1.9;
  sun.color.set(n ? '#a9b8ff' : '#fff0d2'); sun.intensity = n ? .9 : 2.5;
  glass.color.set(n ? '#ffcf6b' : '#6fb4d2');
  $('night').textContent = n ? 'Day' : 'Night'; document.body.classList.toggle('night', n);
}
const h = new Date().getHours(); setNight(h < 6 || h >= 19);
$('night').onclick = () => setNight(!night);

// ---- travel
let dist = 60, shift = 0, at = 0, t = 0, spin = 0, tilt = 0, hover = null;
const nav = document.querySelector('.bar');
nav.innerHTML = `<button class="b step" data-d="-1" aria-label="Previous island">&lt;</button>${islands.map((s, i) => `<button class="b isl" data-i="${i}">${esc(s.name)}</button>`).join('')}<button class="b step" data-d="1" aria-label="Next island">&gt;</button>`;
nav.onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.d ? at + +b.dataset.d : +b.dataset.i); };
function go(i, hash = true) {
  at = Math.max(0, Math.min(islands.length - 1, i)); if (calm) t = at; spin = tilt = 0;
  const s = islands[at]; $('title').textContent = s.title; $('blurb').textContent = s.blurb; $('hint').hidden = at > 0; fit();
  nav.querySelectorAll('.isl').forEach((b, n) => n === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  nav.querySelector('[data-d="-1"]').disabled = !at; nav.querySelector('[data-d="1"]').disabled = at === islands.length - 1;
  if (hash) history.replaceState(null, '', at ? '#' + s.id : location.pathname);
}
if (matchMedia('(pointer: coarse), (max-width: 900px)').matches) $('hint').textContent = 'Use the arrows to travel. Tap a building to go in.';
$('logo').textContent = me.name.split(' ')[0]; $('logo').onclick = () => go(0);
const gh = me.links.find(([n]) => n === 'GitHub'); $('github').hidden = !gh; if (gh) $('github').href = gh[1];

// ---- stories
const panel = $('panel'), term = $('term');
function openStory(id) {
  const { s, i } = world.stories[id]; if (i !== at) go(i);
  $('body').innerHTML = `<h2>${esc(s.name)}</h2>${storyHtml(s)}`; if (!panel.open) panel.showModal(); panel.scrollTop = 0;
  history.replaceState(null, '', '#' + id);
}
panel.addEventListener('close', () => go(at));
for (const d of [panel, term]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
const labels = Object.entries(world.stories).map(([id, o]) => {
  const b = document.createElement('button'); b.className = 'label'; b.textContent = o.s.name; b.onclick = () => openStory(id);
  b.onpointerenter = b.onfocus = () => { hover = id; }; b.onpointerleave = b.onblur = () => { hover = null; };
  $('labels').append(b); return { b, o, id };
});

// ---- hidden gold
let found = []; try { found = JSON.parse(localStorage.gold || '[]'); } catch { /* storage blocked or damaged */ }
const bits = [];
function showGold() { $('gold').hidden = !found.length; $('gold').textContent = `Gold ${found.length} of ${islands.length}`; world.nuggets.forEach(n => { n.visible = !found.includes(n.userData.island); }); }
function take(n) {
  if (!n.visible) return; found.push(n.userData.island); try { localStorage.gold = JSON.stringify(found); } catch { /* storage blocked */ }
  showGold(); burst(n.getWorldPosition(new THREE.Vector3()), 14);
  if (found.length === islands.length) { party(); $('title').textContent = 'You found all the gold'; $('blurb').textContent = 'You look closely at things. We would get along.'; }
}
const bitGeo = new THREE.BoxGeometry(.35, .35, .35), bitMat = ['#f6c445', '#e8762d', '#3f9fd1', '#5da345', '#ec7f98'].map(color => new THREE.MeshBasicMaterial({ color }));
function burst(p, n) { if (calm) return; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(bitGeo, bitMat[i % 5]); m.position.copy(p); m.userData.v = new THREE.Vector3(Math.random() * 10 - 5, 6 + Math.random() * 8, Math.random() * 10 - 5); scene.add(m); bits.push(m); } }
const party = () => { for (let i = -2; i < 3; i++) burst(new THREE.Vector3(centre[at].x + i * 4, centre[at].y + 8, centre[at].z), 24); };
showGold();

// ---- pointer, wheel, keys
const canvas = $('c'), ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let down = null;
const pick = e => { mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mouse, camera); return ray.intersectObjects(world.hits).find(h => h.object.userData.story || h.object.userData.nugget.visible)?.object.userData; };
canvas.onpointerdown = e => { down = { at: e.timeStamp, touch: e.pointerType === 'touch', x: e.clientX, y: e.clientY, spin, tilt, moved: false }; canvas.setPointerCapture(e.pointerId); };
canvas.onpointermove = e => {
  if (!down) { const p = pick(e); hover = p?.story || null; canvas.style.cursor = p ? 'pointer' : 'grab'; return; }
  const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 6) down.moved = true;
  if (down.moved) { spin = down.spin - dx * .006; tilt = Math.max(-.3, Math.min(.5, down.tilt + dy * .004)); }
};
canvas.onpointerup = e => { const d = down; down = null;
  if (d?.moved) { const dx = e.clientX - d.x; if (d.touch && Math.abs(dx) > 50 && e.timeStamp - d.at < 400) go(at - Math.sign(dx)); return; }
  const p = pick(e); if (p?.story) openStory(p.story); else if (p?.nugget) take(p.nugget); };
canvas.onpointercancel = () => { down = null; };
let wheel = 0, last = 0, lock = 0;
addEventListener('wheel', e => {
  if (panel.open || term.open || e.ctrlKey) return; const now = performance.now(); if (now - last > 180) wheel = 0; last = now;
  if (now < lock) return; wheel += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (Math.abs(wheel) > 50) { go(at + Math.sign(wheel)); wheel = 0; lock = now + 750; }
}, { passive: true });
addEventListener('keydown', e => {
  if (panel.open || term.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) go(at + 1); else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) go(at - 1);
  else if (e.key === '`' || e.key === '/') openTerm(); else return; e.preventDefault();
});

// ---- terminal
const say = (s, cls = '') => { const p = document.createElement('p'); p.className = cls; p.textContent = s; $('out').append(p); $('out').scrollTop = 1e6; };
function openTerm() { if (!$('out').children.length) say('Type help to see what works here.'); term.showModal(); $('in').focus(); }
$('term-b').onclick = openTerm;
const key = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const cmds = {
  help: () => say('ls            what is here\ngo <island>   travel there\nopen <name>   read a story\nwhoami        who I am\nskills        what I work with\nlinks         where to find me\nnight / day   change the sky\nresume        the plain page\nclear         empty the screen'),
  ls: () => islands.forEach(i => say(`${i.name}: ${i.stories.map(s => s.name).join(', ')}`)),
  go: a => { const i = islands.findIndex(x => key(x.id) === a || key(x.name) === a); if (i < 0) return say(`No island called "${a}". Try ls.`); term.close(); go(i); },
  open: a => { const s = Object.entries(world.stories).find(([id, o]) => id === a || key(o.s.name) === a); if (!s) return say(`Nothing called "${a}". Try ls.`); term.close(); openStory(s[0]); },
  whoami: () => say(`${me.name}. ${me.line}`), skills: () => me.skills.forEach(([k, v]) => say(`${k}: ${v}`)), links: () => me.links.forEach(([k, v]) => say(`${k}: ${v}`)),
  night: () => setNight(true), day: () => setNight(false), resume: () => { location.href = '/resume'; }, clear: () => $('out').replaceChildren(), exit: () => term.close(),
  npx: () => { if (!world.stories.breakinggood) return say('Not on this island.'); term.close(); openStory('breakinggood'); },
  sudo: a => { if (a !== 'hireme') return say('Nice try. The one that works is: sudo hire me'); term.close(); party(); $('title').textContent = 'Permission granted'; $('blurb').textContent = `Message me on ${me.links[0][0]}: ${me.links[0][1].replace('https://', '')}`; },
};
term.querySelector('form').onsubmit = e => {
  e.preventDefault(); const v = $('in').value.trim(); $('in').value = ''; if (!v) return; say('> ' + v, 'you');
  const [c, ...a] = v.split(/\s+/), f = c.toLowerCase(); Object.hasOwn(cmds, f) ? cmds[f](key(a.join(''))) : say(`"${c}" is not a command here. Type help.`);
};

// ---- frame loop
const look = new THREE.Vector3(), focus = new THREE.Vector3(), v = new THREE.Vector3(); let s2 = 0, t2 = 0;
let dist2 = 60, shift2 = 0;
// On narrow screens the text card sits below the island, so aim the camera at the space left above it.
function fit() {
  const W = innerWidth, H = innerHeight, narrow = W <= 900 && H > W; dist = Math.max(58, 60 / Math.min(1, W / H * .85)); shift = 0;
  if (narrow) { const top = document.querySelector('.top').getBoundingClientRect().bottom + 30, end = document.querySelector('.intro').getBoundingClientRect().top - 6, free = Math.max(end - top, 120);
    dist = Math.max(dist, 25 * H / (free * .536)); shift = H / 2 - (top + end) / 2; }
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; fit(); dist2 = dist; shift2 = shift; }
document.fonts.ready.then(resize);
addEventListener('resize', resize); resize();
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), .05), now = calm ? 0 : clock.elapsedTime, prev = t;
  const gap = at - t; t += Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(.55, Math.abs(gap) * 1.6)) ; if (calm) t = at;
  const moving = Math.abs(t - prev) > 1e-5;
  pathAt(t, hero.position); hero.position.z += .3; hero.rotation.y = THREE.MathUtils.damp(hero.rotation.y, moving ? Math.sign(gap) * Math.PI / 2 : .5, 10, dt);
  if (moving) hero.position.y += Math.abs(Math.sin(now * 11)) * .35;
  hero.userData.limbs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(now * 11 + (i % 2) * Math.PI) * .8 : 0; });
  pathAt(t, look); focus.set(look.x, look.y + 3.2, look.z - 7);
  s2 = THREE.MathUtils.damp(s2, spin, 9, dt); t2 = THREE.MathUtils.damp(t2, tilt, 9, dt);
  dist2 = calm ? dist : THREE.MathUtils.damp(dist2, dist, 5, dt); shift2 = calm ? shift : THREE.MathUtils.damp(shift2, shift, 5, dt);
  scene.fog.near = dist2 + 32; scene.fog.far = dist2 + 175; camera.setViewOffset(innerWidth, innerHeight, 0, shift2, innerWidth, innerHeight);
  const az = .42 + s2, el = .5 + t2;
  camera.position.set(focus.x + Math.sin(az) * Math.cos(el) * dist2, focus.y + Math.sin(el) * dist2, focus.z + Math.cos(az) * Math.cos(el) * dist2);
  camera.lookAt(focus);
  sun.position.set(focus.x - 18, focus.y + 42, focus.z + 30); sun.target.position.copy(focus);
  const d = world.drone, c = centre[1]; d.position.set(c.x + Math.cos(now * .5) * 9, c.y + 14 + Math.sin(now * 1.3) * .6, c.z - 2 + Math.sin(now * .5) * 7); d.rotation.y = -now * .5; d.userData.rotors.forEach(r => { r.rotation.y = now * 30; });
  world.name.position.y = 11 + Math.sin(now * 1.2) * .25;
  world.clouds.forEach((m, i) => { if (!calm) { m.position.x += dt * (.4 + i % 3 * .25); if (m.position.x > 280) m.position.x = -50; } });
  world.nuggets.forEach(n => { n.rotation.y = now * 1.5; });
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.userData.v.y -= 22 * dt; b.position.addScaledVector(b.userData.v, dt); b.rotation.x += dt * 5; if (b.position.y < -30) { scene.remove(b); bits.splice(i, 1); } }
  const near = Math.round(t), settled = Math.abs(t - at) < .3, shown = [];
  for (const { b, o, id } of labels) {
    o.lift = THREE.MathUtils.damp(o.lift, hover === id ? .7 : 0, 14, dt); o.group.position.y = o.lift;
    const on = settled && o.i === near; b.classList.toggle('on', on); b.classList.toggle('hov', hover === id);
    if (on) { v.copy(o.label); v.y += o.lift; v.project(camera); shown.push({ b, x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, w: b.offsetWidth, h: b.offsetHeight }); }
  }
  shown.sort((p, q) => q.y - p.y).forEach((l, i) => { // lowest first; anything overlapping moves up
    for (const o of shown.slice(0, i)) if (Math.abs(l.x - o.x) < (l.w + o.w) / 2 + 3 && l.y > o.y - o.h - 3 && l.y - l.h < o.y + 3) l.y = o.y - o.h - 3;
    l.b.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) translate(-50%,-100%)`;
  });
  renderer.render(scene, camera);
}
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), i = islands.findIndex(x => x.id === id), o = Object.hasOwn(world.stories, id) && world.stories[id];
  go(o ? o.i : Math.max(i, 0), false); if (o) openStory(id);
}
route(); t = at; addEventListener('hashchange', route);
renderer.setAnimationLoop(frame);
