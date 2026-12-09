// D'Adrean's site. Everything here is extra: the page reads fine without it.
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const onCalm = f => calm.addEventListener ? calm.addEventListener('change', f) : calm.addListener(f);

// --- Entrances, once each. Set up first, so nothing below can leave the page hidden. ---
if ('IntersectionObserver' in window) {
  root.classList.add('js');
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => rv.observe(el));
}

// --- Conway's Game of Life behind the page -------------------------------
// Each cell lives on with 2 or 3 neighbours and is born with exactly 3.
// Live cells are pale blue; cells that just died fade out in warm light, like windows going dark.
try { (() => {
  const c = document.getElementById('life'), x = c.getContext('2d'), Z = 14, genOut = document.getElementById('gen');
  if (!x) return;
  const LV = 16, BLUE = [], WARM = []; // brightness levels, built once
  for (let l = 0; l <= LV; l++) { BLUE.push(`rgba(159,211,255,${(.32 * l / LV).toFixed(3)})`); WARM.push(`rgba(255,213,145,${(.17 * l / LV).toFixed(3)})`); }
  let W = 0, H = 0, vw = 0, vh = 0, a, b, age, acc = 0, still = 0, lastPop = -1, gen = 0, raf = 0, last = 0, since = 1;
  const idx = (i, j) => ((j + H) % H) * W + (i + W) % W;
  const set = (i, j) => { const k = idx(i, j); a[k] = 1; age[k] = 1; };
  function glider(i, j) { const d = Math.random() < .5 ? 1 : -1, e = Math.random() < .5 ? 1 : -1; for (const [p, q] of [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) set(i + p * d, j + q * e); }
  function fit() {
    vw = innerWidth; vh = innerHeight;
    const s = Math.min(devicePixelRatio || 1, 2); c.width = vw * s; c.height = vh * s; x.setTransform(s, 0, 0, s, 0, 0);
    const w = Math.ceil(vw / Z), h = Math.ceil(vh / Z);
    if (w !== W || h !== H) {
      const old = a, ow = W, oh = H; W = w; H = h; a = new Uint8Array(W * H); b = new Uint8Array(W * H); age = new Float32Array(W * H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; a[k] = old && i < ow && j < oh ? old[j * ow + i] : Math.random() < .16 ? 1 : 0; age[k] = a[k]; }
    }
    draw();
  }
  // Phones resize constantly as the address bar slides; only refit for real changes.
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== vw || Math.abs(innerHeight - vh) > 120) fit(); }, 150); });
  function step() {
    let pop = 0;
    for (let j = 0; j < H; j++) { const u = ((j - 1 + H) % H) * W, m = j * W, d = ((j + 1) % H) * W;
      for (let i = 0; i < W; i++) { const l = (i - 1 + W) % W, r = (i + 1) % W;
        const n = a[u + l] + a[u + i] + a[u + r] + a[m + l] + a[m + r] + a[d + l] + a[d + i] + a[d + r], k = m + i;
        b[k] = n === 3 || (n === 2 && a[k]) ? 1 : 0; pop += b[k]; } }
    [a, b] = [b, a]; gen++; if (genOut) genOut.textContent = gen.toLocaleString('en-US');
    still = Math.abs(pop - lastPop) < 3 ? still + 1 : 0; lastPop = pop;
    if (still > 40 || pop < W * H * .025) { for (let n = 0; n < 8; n++) glider(Math.random() * W | 0, Math.random() * H | 0); still = 0; }
  }
  function draw() {
    x.fillStyle = '#0a0f1a'; x.fillRect(0, 0, vw, vh);
    for (let j = 0; j < H; j++) { const fade = .3 + .7 * (j / H) ** 1.4;
      for (let i = 0; i < W; i++) { const k = j * W + i, l = Math.round(age[k] * fade * LV); if (!l) continue;
        x.fillStyle = a[k] ? BLUE[l] : WARM[l]; x.fillRect(i * Z + 2, j * Z + 2, Z - 4, Z - 4); } }
  }
  function tick(n) {
    const dt = Math.max(0, Math.min((n - last) / 1000, .05)); last = n;
    for (let k = 0; k < W * H; k++) age[k] = a[k] ? Math.min(age[k] + dt * 3, 1) : Math.max(age[k] - dt * 1.6, 0);
    acc += dt; if (acc > .14) { acc = 0; step(); }
    since += dt; if (since >= .045) { since = 0; draw(); } // about 22 frames a second is plenty for this
    raf = requestAnimationFrame(tick);
  }
  function run() { cancelAnimationFrame(raf); if (!document.hidden && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } else draw(); }
  document.addEventListener('visibilitychange', run); onCalm(run);
  // Click any empty spot on the page (anywhere the grid shows through) to drop a glider there.
  // Clicks on words, links, buttons, cards and pictures are left alone.
  document.addEventListener('click', e => {
    if (e.button !== 0 || String(getSelection())) return;
    if (e.target.closest('a, button, summary, input, textarea, select, label, nav, h1, h2, h3, p, li, dt, dd, time, img, .panel, .card, .thumb, .shot')) return;
    glider(e.clientX / Z | 0, e.clientY / Z | 0); for (let k = 0; k < W * H; k++) if (a[k]) age[k] = Math.max(age[k], .6); draw();
  });
  fit(); run();
})(); } catch (e) { console.warn('Game of Life is off:', e); }

// --- One small pattern per project -----------------------------------------
const PATTERNS = {
  glider: [10, [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].map(([i, j]) => [i + 3, j + 3])],
  blinker: [7, [[2, 3], [3, 3], [4, 3]]],
  toad: [8, [[3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [4, 4]]],
  beacon: [8, [[2, 2], [3, 2], [2, 3], [3, 3], [4, 4], [5, 4], [4, 5], [5, 5]]],
  pulsar: [17, (() => { const o = []; for (const s of [-1, 1]) for (const t of [-1, 1]) for (const k of [2, 3, 4]) { o.push([8 + s * k, 8 + t * 1], [8 + s * k, 8 + t * 6], [8 + s * 1, 8 + t * k], [8 + s * 6, 8 + t * k]); } return o; })()],
  ship: [12, [[1, 0], [4, 0], [0, 1], [0, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3]].map(([i, j]) => [i + 1, j + 4])],
};
try {
  const minis = [...document.querySelectorAll('.pat')].map(c => {
    const [N, cells] = PATTERNS[c.dataset.p], x = c.getContext('2d'), S = c.width / N;
    let g = new Uint8Array(N * N); for (const [i, j] of cells) g[j * N + i] = 1;
    const step = () => { const n = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (di || dj) s += g[((j + dj + N) % N) * N + (i + di + N) % N]; n[j * N + i] = s === 3 || (s === 2 && g[j * N + i]) ? 1 : 0; } g = n; };
    const draw = () => { x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#9fd3ff'; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (g[j * N + i]) x.fillRect(i * S + S * .12, j * S + S * .12, S * .76, S * .76); };
    const m = { c, step, draw, seen: false, fast: false, t: 0 }; draw();
    const card = c.closest('.panel'); card.addEventListener('pointerenter', () => m.fast = true); card.addEventListener('pointerleave', () => m.fast = false);
    return m;
  });
  const io = new IntersectionObserver(es => es.forEach(e => minis.find(m => m.c === e.target).seen = e.isIntersecting)); minis.forEach(m => io.observe(m.c));
  setInterval(() => { if (document.hidden || calm.matches) return; for (const m of minis) if (m.seen && (m.fast || (m.t = (m.t + 1) % 3) === 0)) { m.step(); m.draw(); } }, 160);
} catch (e) { console.warn('Project patterns are off:', e); }

// --- Page behaviour ---------------------------------------------------------
try {
  // Dim the big grid while reading; the bar turns solid once you leave the very top.
  const bar = document.getElementById('bar'), top_ = document.getElementById('top'), end = document.getElementById('contact');
  let topIn = true, endIn = false;
  const mood = () => { root.classList.toggle('deep', !topIn && !endIn); bar.classList.toggle('solid', scrollY > 8); };
  addEventListener('scroll', mood, { passive: true });
  new IntersectionObserver(([e]) => { topIn = e.intersectionRatio > .35; mood(); }, { threshold: [0, .35, 1] }).observe(top_);
  new IntersectionObserver(([e]) => { endIn = e.isIntersecting; mood(); }, { rootMargin: '0px 0px -30% 0px' }).observe(end);
  mood();

  // Show which section you are in: the last one, in page order, that crosses the middle of the screen.
  const ids = ['top', 'work', 'background', 'contact'], inBand = new Set(), links = [...document.querySelectorAll('.bar nav a[href^="#"]')];
  const mark = () => { const id = ids.filter(i => inBand.has(i)).pop(); links.forEach(l => l.hash === '#' + id ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current')); };
  const band = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? inBand.add(e.target.id) : inBand.delete(e.target.id)); mark(); }, { rootMargin: '-45% 0px -50% 0px' });
  ids.forEach(id => band.observe(document.getElementById(id)));
} catch (e) { console.warn(e); }

// Copy email
const copy = document.getElementById('copy'), said = document.getElementById('said');
if (navigator.clipboard && copy) {
  copy.hidden = false; let ct = 0;
  copy.addEventListener('click', async () => {
    let ok = true; try { await navigator.clipboard.writeText('dadrean11@gmail.com'); } catch { ok = false; }
    clearTimeout(ct); copy.textContent = ok ? 'Copied' : 'Couldn’t copy'; said.textContent = ok ? 'Email address copied' : 'Couldn’t copy the email address';
    ct = setTimeout(() => { copy.textContent = 'Copy email'; said.textContent = ''; }, 2000);
  });
}

// --- Background timeline: the line fills as you scroll, and each stop lights up when the light reaches it ---
try {
  const tl = document.querySelector('.timeline');
  if (tl) {
    const items = [...tl.querySelectorAll('.cv > li')], track = tl.querySelector('.track');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
      items.forEach(li => io.observe(li));
    }
    let queued = false;
    const paint = () => {
      queued = false;
      const r = track.getBoundingClientRect(), reach = innerHeight * .6; // the light sits a little below the middle of the screen
      const p = Math.max(0, Math.min(1, (reach - r.top) / r.height));
      tl.style.setProperty('--p', p.toFixed(4));
      const edge = r.top + p * r.height;
      items.forEach(li => li.classList.toggle('lit', li.querySelector('.node').getBoundingClientRect().top <= edge));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();
  }
} catch (e) { console.warn('Timeline is off:', e); }
