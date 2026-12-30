// node shot.mjs <base url>: walks the site in parallel tabs, saves shots/, prints problems
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const base = process.argv[2] || 'http://localhost:4180'; mkdirSync('shots', { recursive: true });
const br = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const issues = [], ok = (n, c) => { console.log(c ? 'ok  ' : 'FAIL', n); if (!c) issues.push(n); };
const open = async (path, o = {}) => { const p = await br.newPage({ viewport: { width: 1440, height: 810 }, ...o }); p.on('pageerror', e => issues.push(path + ' ' + e.message)); p.on('console', m => m.type() === 'error' && issues.push(path + ' ' + m.text())); await p.goto(base + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); return p; };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const shot = (path, name, o, act) => async () => { const p = await open(path, o); if (act) await act(p); await p.waitForTimeout(400); await p.screenshot({ path: `shots/${name}.png` });
  ok(`${name}: no sideways overflow`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.close(); };
const setDay = n => async p => { const t = await p.textContent('#night'); if ((t === 'Day') !== n) await p.click('#night'); };
const jobs = [
  ...['', '#antihorizn', '#work', '#clients', '#opensource', '#lab'].map((h, i) => shot('/' + h, 'd' + i, {}, setDay(false))),
  shot('/', 'night', {}, setDay(true)), shot('/#clients', 'night3', {}, setDay(true)), shot('/', 'm0', phone, setDay(false)), shot('/#lab', 'm5', phone, setDay(false)), shot('/#upsy', 'mpanel', phone), shot('/#faraday', 'panel'),
  shot('/resume', 'resume', {}), shot('/resume', 'mresume', phone),
  async () => { const p = await open('/'); const title = () => p.textContent('#title');
    await p.keyboard.press('ArrowRight'); ok('arrow key travels', await title() === 'ANTIHORIZN');
    await p.mouse.move(700, 300); await p.mouse.wheel(0, 120); await p.waitForTimeout(150); ok('wheel travels', await title() === 'Companies'); await p.locator('.label.on', { hasText: 'Aatreus' }).waitFor(); await p.waitForTimeout(900);
    const box = await p.locator('.label.on', { hasText: 'Aatreus' }).boundingBox(); await p.mouse.click(box.x + box.width / 2, box.y + box.height + 60); await p.waitForTimeout(300);
    ok('clicking a building opens it', await p.locator('#panel h2').textContent().catch(() => '') === 'Aatreus');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes, hash resets', p.url().endsWith('#work'));
    await p.click('#term-b'); for (const c of ['help', 'constructor', 'open token meter']) { await p.fill('#in', c); await p.press('#in', 'Enter'); }
    ok('terminal opens a story', await p.locator('#panel h2').textContent() === 'TokenMeter'); await p.close(); },
  async () => { const p = await open('/#lab');
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, s = performance.now(); const f = () => { n++; performance.now() - s > 2000 ? r(n / 2) : requestAnimationFrame(f); }; f(); })); console.log('fps', fps); await p.close(); },
  async () => { const p = await open('/', { reducedMotion: 'reduce' }); await p.click('.isl >> nth=4'); await p.waitForTimeout(200); ok('reduced motion jumps straight there', await p.locator('.label.on').count() === 2); await p.close(); },
];
for (const [h, n] of [['', 1], ['#antihorizn', 3], ['#work', 3], ['#clients', 3], ['#opensource', 2], ['#lab', 5]]) jobs.unshift(async () => { const p = await open('/' + h);
  const seen = await p.evaluate(() => [...document.querySelectorAll('.label.on')].filter(l => { const b = l.getBoundingClientRect(); return b.left > 0 && b.right < innerWidth && b.top > 0 && b.bottom < innerHeight; }).length); ok(`${h || 'home'}: ${n} labels on screen`, seen === n); await p.close(); });
jobs.unshift(async () => { const p = await open('/', phone), c = await p.context().newCDPSession(p), touch = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 300 }] : [] });
  await touch('touchStart', 300); await touch('touchMove', 200); await touch('touchMove', 120); await touch('touchEnd'); await p.waitForTimeout(200); ok('swipe travels', await p.textContent('#title') === 'ANTIHORIZN'); await p.close(); });
jobs.unshift(async () => { const p = await open('/', { viewport: { width: 1200, height: 630 } }); await setDay(false)(p); await p.addStyleTag({ content: '.top,.bar,#labels,#hint{display:none!important}.intro{bottom:2rem!important}' }); await p.waitForTimeout(200); await p.screenshot({ path: 'public/og.png' }); await p.close(); });
for (const h of ['#antihorizn', '#work', '#clients', '#opensource', '#lab']) jobs.unshift(async () => { const p = await open('/' + h, phone);
  ok(`${h} on a phone: labels do not overlap`, await p.evaluate(() => { const r = [...document.querySelectorAll('.label.on')].map(l => l.getBoundingClientRect()); return r.length > 1 && r.every((a, i) => a.left >= 0 && a.right <= innerWidth && r.every((b, j) => i === j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)); })); await p.close(); });
for (const [w, hh] of [[360, 560], [380, 635], [390, 844], [768, 1024]]) for (const h of ['', '#antihorizn', '#work', '#clients', '#opensource', '#lab']) jobs.unshift(async () => { const p = await open('/' + h, { ...phone, viewport: { width: w, height: hh } });
  ok(`${w}x${hh} ${h || 'home'}: labels sit between the buttons and the card`, await p.evaluate(() => { const lo = document.querySelector('.top').getBoundingClientRect().bottom, hi = document.querySelector('.intro').getBoundingClientRect().top, r = [...document.querySelectorAll('.label.on')].map(l => l.getBoundingClientRect()); return r.length > 0 && r.every(b => b.top >= lo && b.bottom <= hi && b.left >= 0 && b.right <= innerWidth); }));
  if (hh < 700) await p.screenshot({ path: `shots/s${w}${h.slice(1)}.png` }); await p.close(); });
jobs.unshift(async () => { const p = await open('/', { ...phone, viewport: { width: 360, height: 640 } }); ok('top buttons fit on a 360 px phone', await p.evaluate(() => { const r = [...document.querySelectorAll('.top .b')].filter(b => b.offsetWidth).map(b => b.getBoundingClientRect()); return r.length === 4 && r.every(b => b.left >= 0 && b.right <= innerWidth && b.top === r[0].top); }));
  ok('GitHub button goes to the profile', await p.locator('.top a', { hasText: 'GitHub' }).getAttribute('href') === 'https://github.com/eklavya2201'); await p.close(); });
const q = [...jobs.entries()]; // the timed walk-through runs alone, screenshots run four at a time
const walk = q.splice(-1); await Promise.all([1, 2, 3, 4].map(async () => { for (let j; (j = q.shift());) await j[1]().catch(e => issues.push('job ' + j[0] + ' ' + e.message)); }));
for (const j of walk) await j[1]().catch(e => issues.push('walk ' + e.message));
await br.close(); console.log(issues.length ? 'ISSUES\n' + issues.join('\n') : 'ALL GOOD'); process.exitCode = issues.length ? 1 : 0;
