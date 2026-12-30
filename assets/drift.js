// What moves behind the lower part of a home page, all the way down: soft light, stars or clouds, and now and then an aircraft. And the altimeter at the edge.
const Drift = (() => {
  const TAU = Math.PI * 2, root = document.documentElement, R = n => { const x = Math.sin(n * 91.3 + 17.7) * 43758.5453; return x - Math.floor(x); }, wrap = x => x - Math.floor(x);
  const LINER = 'M-30 0C-30-3-24-4.4-16-4.4H20C27-4.4 33-2.6 35-.4 33 2 27 3 20 3H-18C-25 3-30 2-30 0ZM-29-2-37-14H-31L-19-4ZM6 1-8 13H-1L17 2ZM-24 0-31 5H-27L-17 1Z';
  let cv, x, gl, gx, glowAt = 0, W = 0, H = 0, dp = 1, raf = 0, last = 0, T = 100 + Date.now() / 1000 % 9000, blobs = [], cloud = null, path = null, key = '', fly = null, nextFly = T + 2.5, star = null, nextStar = T + 4;
  const rgb = s => { const m = /^#(..)(..)(..)$/.exec(s.trim()); return m ? m.slice(1).map(h => parseInt(h, 16)).join() : '110,140,230'; };
  const canvas = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; };
  function dress() {
    const acc = getComputedStyle(root).getPropertyValue('--acc') || '#5b8cff', dark = root.dataset.theme === 'dark', k = acc + dark; if (k === key) return; key = k;
    blobs = [rgb(acc), dark ? '116,92,255' : '150,130,255', dark ? '38,150,220' : '90,190,255', dark ? '255,120,150' : '255,170,150'].map(c => canvas(128, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(${c},${(1 - i / 8) ** 2})`); g.fillStyle = q; g.fillRect(0, 0, n, n); }));
    cloud ??= canvas(256, (g, n) => { for (let i = 0; i < 26; i++) { const u = R(i), X = n * (.16 + u * .68), r = n * (.06 + .11 * Math.sin(u * Math.PI) * (.5 + R(i + 40))), Y = n * .56 - R(i + 80) * n * .14 * Math.sin(u * Math.PI), q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); } });
  }
  function paint(now, dt) {
    if (!W) return; T += dt; const sy = scrollY, dark = root.dataset.theme === 'dark'; x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, W, H);
    // the soft light is drawn very small, four times a second, and stretched
    if (!dt || now - glowAt > 250) { glowAt = now; const S = Math.max(W, 1100), k = 96 / W; gx.setTransform(k, 0, 0, k, 0, 0); gx.clearRect(0, 0, W, H);
    blobs.forEach((b, i) => { const s = S * (.62 + .16 * R(i)), X = W * (.5 + .52 * Math.sin(T * .021 * (1 + i * .23) + i * 1.9)), Y = H * (.5 + .55 * Math.cos(T * .017 * (1 + i * .31) + i * 2.4)) - sy * .06 % H; gx.globalAlpha = .3; gx.drawImage(b, X - s / 2, Y - s / 2, s, s); }); }
    if (dark) { x.fillStyle = '#fff'; const n = Math.round(W * H / 8200); for (let i = 0; i < n; i++) { const b = R(i + 300), Y = wrap(R(i + 100) - sy * (.05 + b * .12) / H) * H, r = .7 + b ** 5 * 1.5; x.globalAlpha = (.16 + .5 * b) * (.65 + .35 * Math.sin(T * (.8 + b * 2) + i)); x.fillRect(R(i) * W, Y, r, r); } }
    else for (let i = 0; i < 7; i++) { const z = .5 + R(i + 5) * .8, s = 420 * z, X = wrap(R(i) + T * .0042 * z) * (W + s) - s, Y = wrap(R(i + 9) - sy * .09 * z / H) * (H + s) - s * .8; x.globalAlpha = .8; x.drawImage(cloud, X, Y, s, s); }
    // an aircraft on its dotted route
    if (!fly && T > nextFly) { const d = Math.random() < .5 ? 1 : -1; fly = { d, u: 0, y: .16 + Math.random() * .6, up: (Math.random() - .5) * .3, z: .5 + Math.random() * .32 }; }
    if (fly) { fly.u += dt / 21; const P = u => [fly.d > 0 ? -60 + u * (W + 120) : W + 60 - u * (W + 120), H * (fly.y + fly.up * u) - 46 * Math.sin(u * Math.PI)], [X, Y] = P(fly.u), [a, b] = P(fly.u + .004), col = dark ? '205,220,255' : '70,100,160'; x.lineWidth = 1.4; x.lineCap = 'round'; for (let i = 0; i < 34; i++) { const q = fly.u - .022 - i * .0098; if (q < 0) break; const [m, n] = P(q), [m2, n2] = P(q + .0045); x.strokeStyle = `rgba(${col},${(dark ? .55 : .5) * (1 - i / 34)})`; x.globalAlpha = 1; x.beginPath(); x.moveTo(m, n); x.lineTo(m2, n2); x.stroke(); }
      x.save(); x.translate(X, Y); x.rotate(Math.atan2(b - Y, a - X)); x.scale(fly.z, fly.z * fly.d); x.globalAlpha = dark ? .85 : .72; x.fillStyle = dark ? '#dbe5ff' : '#4a6296'; x.fill(path ??= new Path2D(LINER)); x.restore(); if (fly.u > 1) { fly = null; nextFly = T + 5 + Math.random() * 9; } }
    if (dark && !star && T > nextStar) star = { x: Math.random() * .8 + .1, y: Math.random() * .6, u: 0, l: 130 + Math.random() * 130 }; if (star) { star.u += dt * 1.15; const u = star.u, X = star.x * W - u * star.l * 2.1, Y = star.y * H + u * star.l, g = x.createLinearGradient(X, Y, X + star.l * .9, Y - star.l * .43), a = Math.sin(Math.min(1, u) * Math.PI); g.addColorStop(0, `rgba(255,255,255,${.85 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + star.l * .9, Y - star.l * .43); x.stroke(); if (u > 1) { star = null; nextStar = T + 5 + Math.random() * 8; } }
    x.globalAlpha = 1;
  }
  const go = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(step); };
  function step(now) { raf = 0; const d = (now - last) / 1000; if (d > (scrollY < H * .25 ? .06 : .03)) { // most of it is hidden at the top of the page
    last = now; paint(now, CALM ? 0 : Math.min(d, .08)); } if (!CALM) go(); }
  // the slider at the right edge: an aircraft, seen from above, that flies down the page with you and turns round when you go back up.
  // It follows the page softly, can be dragged, and tells the height and the part of the page
  const PLANE = 'M0-35C3.1-33.4 4.3-28.4 4.3-22V-9.5L31.5 9.4C32.7 10.3 33.2 11.6 33.2 13.2V15.6L4.3 8.8V19.4L12.4 25.4C13.3 26.1 13.6 27 13.6 28.1V29.8L2.1 27.4L0 34L-2.1 27.4L-13.6 29.8V28.1C-13.6 27-13.3 26.1-12.4 25.4L-4.3 19.4V8.8L-33.2 15.6V13.2C-33.2 11.6-32.7 10.3-31.5 9.4L-4.3-9.5V-22C-4.3-28.4-3.1-33.4 0-35Z', ENGINE = 'M11.6-9.2C11.6-10.6 15.8-10.6 15.8-9.2V2H11.6ZM21.4-2.2C21.4-3.6 25.2-3.6 25.2-2.2V8H21.4ZM-11.6-9.2C-11.6-10.6-15.8-10.6-15.8-9.2V2H-11.6ZM-21.4-2.2C-21.4-3.6-25.2-3.6-25.2-2.2V8H-21.4Z';
  function meter() {
    const e = document.createElement('div'); e.className = 'meter'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<i class="fltr"></i><i class="fltl"></i><i class="flrw"></i><div class="flpl"><svg viewBox="-36 -36 72 72"><path d="${ENGINE}"/><path d="${PLANE}"/></svg></div><b><span></span><small></small></b>`; document.body.append(e);
    const q = s => e.querySelector(s), pl = q('.flpl'), sv = q('svg'), tl = q('.fltl'), lb = q('b'), name = q('span'), ft = q('small'); let len = 1, at = 0, u = 0, rot = 180, to = 180, v = 0, id = 0, last = 0, hide = 0, hold = false, S = [], old = scrollY;
    const room = () => Math.max(1, root.scrollHeight - innerHeight), size = () => { len = e.clientHeight; S = [...document.querySelectorAll('main h2')].filter(h => h.offsetParent && /^[A-Z]/.test(h.textContent.trim()) && !h.matches('.vh,.then')).map(h => [h.getBoundingClientRect().top + scrollY, h.textContent.trim()]); };
    function draw() {
      pl.style.transform = `translate3d(0,${(at * len).toFixed(2)}px,0)`; sv.style.transform = `rotate(${rot.toFixed(1)}deg) scale(${(1 - .16 * Math.sin((rot % 180) * Math.PI / 180)).toFixed(3)})`; lb.style.transform = `translate3d(0,${(at * len).toFixed(2)}px,0) translateY(-50%)`;
      // the trail streams out behind it, longer when it is fast
      const l = Math.min(.42, Math.abs(v) * .5) * len, down = to === 180; tl.style.transform = `translate3d(0,${(at * len - (down ? l : 0)).toFixed(2)}px,0) scaleY(${(l / 100).toFixed(4)})`; tl.classList.toggle('back', !down);
    }
    function step(now) {
      id = 0; const dt = Math.min(.05, (now - (last || now - 16)) / 1000); last = now; const k = 1 - Math.exp(-dt * (hold ? 26 : 11)), a0 = at; at += (u - at) * k; v += ((at - a0) / (dt || .016) - v) * (1 - Math.exp(-dt * 9)); rot += (to - rot) * (1 - Math.exp(-dt * 10)); draw();
      if (Math.abs(u - at) > .0004 || Math.abs(to - rot) > .3 || Math.abs(v) > .004) id = requestAnimationFrame(step); else { at = u; rot = to; v = 0; last = 0; draw(); }
    }
    const fly = () => { if (CALM) { at = u; rot = to; draw(); } else if (!id) id = requestAnimationFrame(step); };
    const show = () => { e.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => { if (!hold && !e.matches(':hover')) e.classList.remove('on'); }, 1200); };
    function read() { const y = scrollY; u = Math.min(1, Math.max(0, y / room())); if (Math.abs(y - old) > 2) { to = y > old ? 180 : 0; old = y; } if (u > .995) to = 180; const s = S.filter(h => h[0] < y + innerHeight * .42).at(-1); name.textContent = u > .995 ? 'Landed' : s && y > 40 ? s[1] : 'Cruising'; ft.textContent = u > .995 ? 'the end of the page' : `${(Math.round(38 * (1 - u) * 2) / 2 * 1000).toLocaleString('en-GB')} ft`; fly(); if (CALM) go(); }
    addEventListener('scroll', () => { show(); read(); }, { passive: true }); new ResizeObserver(() => { size(); read(); }).observe(root); addEventListener('load', size);
    const pull = p => { const b = e.getBoundingClientRect(); scrollTo({ top: Math.min(1, Math.max(0, (p.clientY - b.top) / b.height)) * room(), behavior: hold ? 'instant' : 'smooth' }); };
    e.addEventListener('pointerdown', p => { if (p.button) return; p.preventDefault(); size(); hold = true; e.classList.add('held', 'on'); try { e.setPointerCapture(p.pointerId); } catch (x) { } if (Math.abs(p.clientY - pl.getBoundingClientRect().top) > 24) { hold = false; pull(p); hold = true; } });
    e.addEventListener('pointermove', p => { if (hold && p.buttons) pull(p); }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => { hold = false; e.classList.remove('held'); show(); }); e.addEventListener('pointerenter', () => { size(); show(); }); e.addEventListener('pointerleave', show);
    size(); read(); at = u; rot = to = 180; draw();
  }
  return {
    start() { cv = document.createElement('canvas'); cv.className = 'drift'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); x = cv.getContext('2d'); gl = document.createElement('canvas'); gl.className = 'glow'; gl.setAttribute('aria-hidden', 'true'); cv.before(gl); gx = gl.getContext('2d'); const size = () => { W = cv.clientWidth; H = cv.clientHeight; dp = 1; gl.width = 96; gl.height = Math.max(1, Math.round(96 * H / W)); cv.width = W * dp; cv.height = H * dp; dress(); paint(0, 0); go(); }; new ResizeObserver(size).observe(cv); for (const k of ['u-theme', 'aero-theme']) addEventListener(k, () => { dress(); paint(0, 0); }); document.addEventListener('visibilitychange', go); meter(); size(); },
    state: () => ({ W, H, T, fly })
  };
})();
