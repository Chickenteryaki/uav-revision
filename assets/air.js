// The sky behind the home pages of the hub and the three sites. The clouds are a small volume drawn by the graphics card.
// Sun, moon and bright stars stand where they really are over London, looking south. The weather is made up, and changes every three hours.
// One setting (aero.sky) is shared by all four sites: the hour, the weather, and whether light and dark follow the sun.
const Heaven = (() => {
  const TAU = Math.PI * 2, D = Math.PI / 180, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
  const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement, R = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  const LAT = 51.5, LON = -.17, sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  let cfg = {}, auto1; // auto1: light and dark follow the sun, on this page
  try { const o = JSON.parse(localStorage.getItem('aero.sky')); if (o && typeof o === 'object') { delete o.h; delete o.d; cfg = o; auto1 = o.auto; } } catch (e) { }
  const save = () => { try { localStorage.setItem('aero.sky', JSON.stringify({ ...cfg, h: undefined, d: undefined })); } catch (e) { } };

  // ---- where the lights of the sky are
  const when = () => { const d = cfg.d ? new Date(cfg.d) : new Date(); // cfg.d: another day, for the tests only
    if (Number.isFinite(cfg.h)) d.setHours(Math.floor(cfg.h), Math.round(cfg.h % 1 * 60), 0, 0); return d; };
  const eq = (lam, bet) => { const e = 23.439 * D, l = lam * D, b = bet * D; return [Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) / D, Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) / D]; };
  function place(ra, dec, n) {
    const lst = ((18.697374558 + 24.06570982441908 * n) * 15 + LON) % 360, H = (lst - ra) * D, d = dec * D, p = LAT * D;
    const alt = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H)), az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H));
    return { alt: alt / D, az: ((az / D) % 360 + 360) % 360 };
  }
  // Venus, Mars, Jupiter and Saturn from the elements of JPL (1800 to 2050): a, e, inclination, mean longitude, perihelion, node, and what each changes in a century
  const EARTH = [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0], PLANET = {
    Venus: [[.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418], 3, '255,250,232'],
    Mars: [[1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343], 2, '255,168,120'],
    Jupiter: [[5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106], 2.7, '255,240,214'],
    Saturn: [[9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794], 2, '250,226,170']
  };
  function orbit(p, n) {
    const c = n / 36525, [a, e, i, L, w, o] = [0, 1, 2, 3, 4, 5].map(k => p[k] + p[k + 6] * c), M = (L - w) * D; let E = M + e * Math.sin(M); for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const X = a * (Math.cos(E) - e), Y = a * Math.sqrt(1 - e * e) * Math.sin(E), W0 = (w - o) * D, O = o * D, I = i * D, cw = Math.cos(W0), sw = Math.sin(W0), co = Math.cos(O), so = Math.sin(O), ci = Math.cos(I);
    return [(cw * co - sw * so * ci) * X + (-sw * co - cw * so * ci) * Y, (cw * so + sw * co * ci) * X + (-sw * so + cw * co * ci) * Y, sw * Math.sin(I) * X + cw * Math.sin(I) * Y];
  }
  const planets = n => { const E = orbit(EARTH, n); return Object.entries(PLANET).map(([name, [p, size, col]]) => { const q = orbit(p, n), x = q[0] - E[0], y = q[1] - E[1], z = q[2] - E[2], lon = ((Math.atan2(y, x) / D) + 1.39697 * n / 36525 + 360) % 360, lat = Math.atan2(z, Math.hypot(x, y)) / D; return { name, size, col, lon, ...place(...eq(lon, lat), n) }; }); };
  function lights(d) {
    const n = d / 864e5 + 2440587.5 - 2451545, g = (357.528 + .9856003 * n) * D, sl = 280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g), sun = place(...eq(sl, 0), n);
    const ml = 218.316 + 13.176396 * n + 6.289 * Math.sin((134.963 + 13.064993 * n) * D), moon = place(...eq(ml, 5.128 * Math.sin((93.272 + 13.22935 * n) * D)), n);
    moon.age = (((ml - sl) % 360) + 360) % 360; // 0 new, 180 full
    return { n, sun, moon, sl: ((sl % 360) + 360) % 360, planets: planets(n) };
  }
  // name, right ascension in hours, declination in degrees, size
  const STARS = [[5.92, 7.41, 1.9], [5.242, -8.2, 2.1], [5.419, 6.35, 1.4], [5.796, -9.67, 1.3], [5.679, -1.94, 1.4], [5.603, -1.2, 1.4], [5.533, -.3, 1.3], [6.752, -16.72, 2.8], [7.655, 5.22, 2], [4.599, 16.51, 1.8], [5.278, 46, 2], [7.755, 28.03, 1.7], [7.577, 31.89, 1.5], [10.139, 11.97, 1.5], [11.818, 14.57, 1.2], [13.42, -11.16, 1.7], [14.261, 19.18, 2.2], [18.615, 38.78, 2.2], [20.69, 45.28, 1.6], [19.846, 8.87, 1.8], [16.49, -26.43, 1.7], [22.961, -29.62, 1.6], [3.791, 24.11, 1.1], [.14, 29.09, 1.2], [23.079, 15.21, 1.1], [23.063, 28.08, 1.1], [.22, 15.18, 1], [2.12, 23.46, 1.2], [3.405, 49.86, 1.3], [15.578, 26.71, 1.1], [19.512, 27.96, 1], [20.37, 40.26, 1.1], [20.77, 33.97, 1], [10.333, 19.84, 1.1], [17.582, 12.56, 1.2], [5.438, 28.61, 1.3], [6.628, 16.4, 1.1], [6.977, -28.97, 1.4], [7.14, -26.39, 1.2], [6.378, -17.96, 1.1], [11.235, 20.52, 1], [.726, -17.99, 1.2], [21.736, 9.88, 1.1], [19.771, 10.61, 1]];
  const JOIN = [[0, 2], [0, 4], [2, 6], [4, 5], [5, 6], [4, 3], [6, 1], [23, 25], [25, 24], [24, 26], [26, 23], [13, 33], [33, 40], [40, 14], [18, 31], [31, 30], [31, 32]]; // Orion, Pegasus, Leo, the Swan

  // ---- the weather: how much cloud, rain, snow, fog, wind
  const KIND = {
    clear: { n: 'Clear', cover: .06, wind: .5 }, fair: { n: 'Fair', cover: .42, wind: .8 }, cloudy: { n: 'Cloudy', cover: .78, wind: 1 }, rain: { n: 'Rain', cover: .92, rain: .7, wind: 1.6, grey: .5 },
    storm: { n: 'Storm', cover: 1, rain: 1, wind: 2.6, grey: .8, bolt: 1 }, snow: { n: 'Snow', cover: .86, snow: 1, wind: .7, grey: .3 }, fog: { n: 'Fog', cover: .55, fog: 1, wind: .25, grey: .3 }
  };
  function auto() {
    const d = when(), k = Math.floor(d / 864e5) * 8 + Math.floor(d.getHours() / 3), m = d.getMonth(), cold = m === 11 || m < 2, r = R(k * 1.7);
    return r < .22 ? 'clear' : r < .56 ? 'fair' : r < .78 ? 'cloudy' : r < .9 ? 'rain' : r < .94 ? (cold ? 'snow' : 'storm') : 'fog';
  }
  const kind = () => KIND[cfg.w] ? cfg.w : auto();
  const W = { cover: .4, rain: 0, snow: 0, fog: 0, wind: 1, grey: 0, bolt: 0 };
  const want = () => { const k = KIND[kind()]; return { cover: k.cover, rain: k.rain || 0, snow: k.snow || 0, fog: k.fog || 0, wind: k.wind, grey: k.grey || 0, bolt: k.bolt || 0 }; };

  // ---- colours by the height of the sun: top, middle, horizon, lit cloud, cloud in shade
  const PAL = {
    light: [[-90, 'b9c2ea', 'd3d9f3', 'e9ebf8', 'f4f5fd', 'b4bbdd'], [-14, 'b9c2ea', 'd3d9f3', 'e9ebf8', 'f4f5fd', 'b4bbdd'], [-6, 'aab1e4', 'd9c5e6', 'f9d6cc', 'fbe6ee', 'b9acd4'], [0, 'a7bbee', 'f2cfd3', 'ffd7a8', 'fff1e0', 'd9b3bd'], [7, '97c4f3', 'cfe3f8', 'ffeed8', 'ffffff', 'a9bbd6'], [18, '78b4f0', 'b4d9f8', 'e6f3fd', 'ffffff', '9fb8d8'], [90, '78b4f0', 'b4d9f8', 'e6f3fd', 'ffffff', '9fb8d8']],
    dark: [[-90, '091131', '111d45', '21336a', '6275a6', '14204a'], [-14, '091131', '111d45', '21336a', '6275a6', '14204a'], [-6, '0e1638', '2a2550', '6d3546', '8d5a72', '1a1730'], [0, '111a38', '47304f', 'c1663f', 'd99a7c', '33263f'], [7, '10233f', '29466a', '7d7f86', 'a9b4c4', '273a55'], [18, '0e2039', '193858', '375c7e', '8499b1', '1f3751'], [90, '0e2039', '193858', '375c7e', '8499b1', '1f3751']]
  };
  const hx = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255), m3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), css = (c, a = 1) => `rgba(${c.map(v => Math.round(cl(v) * 255)).join()},${a})`;
  function colours(alt) {
    const L = PAL[root.dataset.theme === 'dark' ? 'dark' : 'light']; let i = 0; while (i < L.length - 2 && L[i + 1][0] <= alt) i++;
    const k = sm(L[i][0], L[i + 1][0], alt), c = [1, 2, 3, 4, 5].map(j => m3(hx(L[i][j]), hx(L[i + 1][j]), k)), day = root.dataset.theme !== 'dark', g = W.grey;
    if (g > 0) { const q = day ? [.74, .78, .84] : [.1, .125, .17], u = day ? [.93, .94, .96] : [.3, .34, .41], v = day ? [.6, .64, .71] : [.07, .085, .12]; for (const j of [0, 1, 2]) c[j] = m3(c[j], q, g * [.85, .8, .62][j]); c[3] = m3(c[3], u, g * .8); c[4] = m3(c[4], v, g * .85); }
    return c;
  }

  // ---- light or dark by the sun
  const sunUp = () => lights(when()).sun.alt > -3;
  const follow = () => { if (!auto1) return false; const t = sunUp() ? 'light' : 'dark'; if (root.dataset.theme === t) return false; root.dataset.theme = t; return true; };

  // ---- the clouds
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', FS = `precision highp float;
uniform vec2 R;uniform float T,cover,over,fog,flash,sunA,drift,open;uniform vec3 c0,c1,c2,lit,shd,glow;uniform vec2 sun;uniform sampler2D n;
float ns(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 q=(p.xy+vec2(37.,239.)*p.z)+f.xy;vec2 r=texture2D(n,(q+.5)/256.).rg;return mix(r.x,r.y,f.z);}
float body(vec3 p,float f){float h=p.y/2.;return over>.5?f-mix(.6,.36,cover)-max(0.,h-.12)*.36:f-mix(.66,.36,cover)-max(0.,h-.22)*.4-max(0.,.16-h)*1.3;}
float d4(vec3 p){vec3 q=p*(over>.5?vec3(.6,.75,.6):vec3(.5,.62,.5))-vec3(drift*.05,0.,0.);float f=.52*ns(q);q=q*2.03+vec3(0.,T*.012,0.);f+=.26*ns(q);q=q*2.31;f+=.13*ns(q);q=q*2.17;f+=.09*ns(q);return body(p,f);}
float d2(vec3 p){vec3 q=p*(over>.5?vec3(.6,.75,.6):vec3(.5,.62,.5))-vec3(drift*.05,0.,0.);float f=.52*ns(q);q=q*2.03+vec3(0.,T*.012,0.);f+=.26*ns(q);return body(p,f+.11);}
void main(){vec2 u=gl_FragCoord.xy/R;float a=R.x/R.y,tilt=over>.5?-.2:.34,z=1.12;
vec3 rd=normalize(vec3((u.x-.5)*a*z,(u.y-.5)*z+tilt,1.)),sd=normalize(vec3((sun.x-.5)*a*z,(sun.y-.5)*z+tilt,1.));
float y=over>.5?clamp((u.y-.62)/.38,0.,1.):u.y;
vec3 sky=y<.42?mix(c2,c1,smoothstep(0.,.42,y)):mix(c1,c0,smoothstep(.42,1.,y));
float s=max(dot(rd,sd),0.);if(over>.5)sky=mix(sky,mix(shd,c2,.25),smoothstep(-.03,-.3,rd.y));sky=1.-(1.-sky)*(1.-min(vec3(1.),glow*sunA*(.62*pow(s,16.)+.55*pow(s,130.)+(over>.5?1.6:.7)*smoothstep(.99945,.9997,s))));
vec3 ro=vec3(T*.12*(over>.5?1.:.25),over>.5?3.1:-1.35,T*(over>.5?.1:.02));float t0,t1;
if(over>.5){if(rd.y>-.012){float k=1.-open*(1.-fog*.6);gl_FragColor=vec4(mix(sky,c2,fog*.6)*k+flash*.25,min(1.,k+flash*.25));return;}t0=(2.-ro.y)/rd.y;t1=min(-ro.y/rd.y,60.);}else{if(rd.y<.03){float k=1.-open*(1.-fog*.7);gl_FragColor=vec4(mix(sky,c2,fog*.7)*k+flash*.25,min(1.,k+flash*.25));return;}t0=-ro.y/rd.y;t1=min((2.-ro.y)/rd.y,46.);}
vec4 c=vec4(0.);float t=t0+.12*fract(52.98*fract(.0671*gl_FragCoord.x+.00584*gl_FragCoord.y));t1=min(t1,t0+15.);float st=(t1-t0)/36.;t=t0+st*texture2D(n,gl_FragCoord.xy/256.).r;
for(int i=0;i<36;i++){if(c.a>.97||t>t1)break;vec3 p=ro+rd*t;float d=d4(p);if(d>.004){float l=clamp((d-d2(p+sd*.42)+.17)*2.7,0.,1.);float e=clamp(d*13.,0.,1.);
vec3 k=mix(shd,lit,clamp(l*.78+.34*clamp(p.y/1.7,0.,1.),0.,1.));k=1.-(1.-k)*(1.-min(vec3(1.),glow*sunA*.6*pow(s,8.)*(1.-e*.6)));k+=flash*vec3(.7,.75,1.)*(.4+.6*ns(p*.5+9.));k=mix(k,mix(c2,sky,.35),1.-exp(-.0011*t*t*(over>.5?1.:1.8)));
float w=e*(1.-exp(-st*5.5));c+=vec4(k*w,w)*(1.-c.a);}t+=st;}
float far=over>.5?smoothstep(60.,30.,t0):smoothstep(46.,18.,t0);c*=far;float k=1.-open*(1.-c.a),m=fog*(.42+.4*(1.-u.y));vec3 o=sky*(k-c.a)+c.rgb;o=mix(o,mix(c2,c1,.4),m);k=mix(k,1.,m);gl_FragColor=vec4(o+flash*.12,min(1.,k+flash*.12));}`;
  function painter(cv) {
    const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!g) return null;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; }, P = g.createProgram();
    g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(P)); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    // noise: the second channel is the first one, moved by (37, 239), so that one look gives two layers of the volume
    const N = 256, a = new Uint8Array(N * N), T = new Uint8Array(N * N * 4); let s = 7; for (let i = 0; i < N * N; i++) { s = (s * 1664525 + 1013904223) >>> 0; a[i] = s >>> 24; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; T[i] = a[y * N + x]; T[i + 1] = a[((y + 239) % N) * N + (x + 37) % N]; T[i + 3] = 255; }
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, T); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.REPEAT);
    const U = {}, u = n => U[n] ??= g.getUniformLocation(P, n);
    return { size(w, h) { cv.width = w; cv.height = h; g.viewport(0, 0, w, h); }, draw(o) { g.uniform2f(u('R'), cv.width, cv.height); for (const k in o) Array.isArray(o[k]) ? o[k].length === 2 ? g.uniform2f(u(k), ...o[k]) : g.uniform3f(u(k), ...o[k]) : g.uniform1f(u(k), o[k]); g.drawArrays(g.TRIANGLES, 0, 3); } };
  }

  // ---- the page
  let S = null;
  const view = (alt, az) => [.5 + (((az - 180) % 360 + 540) % 360 - 180) / 118, 1 - Math.exp(-alt / 34)]; // where a light stands: 0 to 1 across, and up from the horizon
  function start(o) {
    const box = document.createElement('div'); box.className = 'heaven ' + o.scene; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<canvas class="h0"></canvas><canvas class="hg"></canvas><canvas class="h2"></canvas>'; (o.host || document.body).prepend(box);
    const [far, gl, cv] = box.children, fx = far.getContext('2d'), x = cv.getContext('2d'), land = document.createElement('canvas'), lx = land.getContext('2d'); let p = null; try { p = painter(gl); } catch (e) { console.error(e); } if (!p) gl.remove();
    gl.addEventListener('webglcontextlost', () => { S.p = null; gl.hidden = true; api.repaint(); });
    S = { o, box, gl, cv, x, far, fx, farAt: 0, p, drift: 0, slant: 0, wins: document.createElement('canvas'), winKey: '', W: 0, H: 0, dp: 1, vis: true, on: true, scale: 1, t: 1000 + (Date.now() / 1000) % 5000, last: 0, glLast: 0, slow: 17, seen: 0, raf: 0, L: lights(when()), C: null, land, lx, landKey: '', flash: 0, bolt: null, nextBolt: 0, drops: [], ships: [], ball: null, hz: o.scene === 'above' ? .68 : .18 }; root.classList.add('airy');
    Object.assign(W, want()); S.drift = S.t * W.wind; S.slant = S.t * .2;
    const size = () => { const h = o.until ? Math.max(260, o.until().getBoundingClientRect().bottom + scrollY) : box.clientHeight; if (o.until) box.style.height = h + 'px'; S.W = box.clientWidth; S.H = box.clientHeight; S.dp = Math.min(devicePixelRatio || 1, 1.75); cv.width = S.W * S.dp; cv.height = S.H * S.dp; far.width = cv.width; far.height = cv.height; fit(); S.landKey = ''; paint(performance.now(), true); go(); };
    const fit = () => { if (!p || !S.W) return; const w = Math.round(Math.min(760, S.W * .54) * S.scale); p.size(w, Math.max(60, Math.round(w * S.H / S.W))); }; S.fit = fit;
    new ResizeObserver(size).observe(box); if (o.until) new ResizeObserver(size).observe(o.until()); document.fonts?.ready.then(size); size();
    new IntersectionObserver(e => { S.vis = e[0].isIntersecting; go(); }).observe(box); document.addEventListener('visibilitychange', () => go());
    setInterval(() => { S.L = lights(when()); if (follow()) changed(); S.landKey = ''; go(); }, 6e4); return api;
  }
  let raf = 0; const go = () => { if (!raf && S && S.vis && S.on && !document.hidden) raf = requestAnimationFrame(step); };
  function step(now) { raf = 0; if (!S) return; const d = now - S.raf; S.raf = now;
    if (d < 300 && S.p) { S.slow = S.slow * .95 + d * .05; if (S.seen++ > 40 && S.slow > 38) { if (S.scale > .45) { S.scale *= .66; S.fit(); S.glLast = 0; } else S.lazy = 2500; S.slow = 17; S.seen = 0; } }
    if (CALM || now - S.last > 30) paint(now, false); if (!CALM) go(); }
  const changed = () => { dispatchEvent(new Event('aero-theme')); dispatchEvent(new Event('u-theme')); };

  function paint(now, still) {
    const { W: w, H: h, x, p, o } = S; if (!w) return; const dt = still ? 0 : Math.min(.1, (now - (S.last || now)) / 1000); S.last = now; S.t += dt; S.drift += dt * W.wind; S.slant += dt * (.1 + W.wind * .11); const T = S.t, Q = want(), k = CALM || still ? 1 : 1 - Math.exp(-dt * 1.1); for (const i in Q) W[i] += (Q[i] - W[i]) * k;
    const sun = S.L.sun, C = S.C = colours(sun.alt); if (still || now - (S.told || 0) > 700) { S.told = now; root.style.setProperty('--hz', css(C[2])); } const dark = root.dataset.theme === 'dark', [sx, sy] = view(sun.alt, sun.az), hz = S.hz, up = sm(-9, 1, sun.alt), night = 1 - sm(-13, -3, sun.alt), above = o.scene === 'above';
    if (W.bolt > .5 && !CALM && !still) { if (now > S.nextBolt) { S.nextBolt = now + 4200 + Math.random() * 8000; S.flash = dark ? .8 : .45; S.bolt = { x: .35 + Math.random() * .6, s: Math.random() * 99, t: now }; } } S.flash *= Math.exp(-dt * 7);
    // the volume changes slowly, so 24 pictures a second are enough. A slow computer gets a smaller picture, and in the end only a new one now and then
    if (p && (still || now - S.glLast > (S.lazy || 41))) {
      S.glLast = now;
      p.draw({ T: T * .55, drift: S.drift * .55, open: night, cover: above ? .5 + W.cover * .5 : W.cover, over: above ? 1 : 0, fog: W.fog, flash: S.flash, sunA: up * (dark ? .4 : .5) * (1 - W.grey * .8) * (sx > -.3 && sx < 1.3 ? 1 : .3), c0: C[0], c1: C[1], c2: C[2], lit: C[3], shd: C[4], glow: m3([1, .86, .62], [1, .97, .9], sm(4, 24, sun.alt)), sun: [sx, hz + sy * (1 - hz)] });
    }
    x.setTransform(S.dp, 0, 0, S.dp, 0, 0); x.clearRect(0, 0, w, h);
    // the far layer: the plain sky, the stars and the moon. The clouds pass in front of it
    if (night > .01 || !p || !S.farAt) if (still || now - S.farAt > 90) { S.farAt = now; const f = S.fx, g = f.createLinearGradient(0, 0, 0, h * (above ? .38 : 1)); for (let i = 0; i <= 10; i++) { const y = 1 - i / 10; g.addColorStop(i / 10, css(y < .42 ? m3(C[2], C[1], sm(0, .42, y)) : m3(C[1], C[0], sm(.42, 1, y)))); } f.setTransform(S.dp, 0, 0, S.dp, 0, 0); f.fillStyle = g; f.fillRect(0, 0, w, h); stars(night, T); if (o.scene !== 'band') moon(night); }
    if (o.scene === 'band') { weather(dt, T); return; }
    station(T, night); if (above) { ground(T, dt, night, dark); balloons(T, night, dark); } ships(dt, T, night, dark); if (!above) ground(T, dt, night, dark); bolt(now); weather(dt, T);
  }
  const Y = v => S.H * (1 - S.hz - v * (1 - S.hz));
  function stars(a, T) {
    a *= 1 - W.grey * .6; if (a < .02) return; const { fx: x, W: w, H: h } = S; x.fillStyle = '#fff'; const n = Math.round(w * h / 5200), top = S.o.scene === 'above' ? .31 : .8;
    for (let i = 0; i < n; i++) { const X = R(i + .1) * w, V = R(i + 900.5) ** 1.2 * h * top, b = R(i + 400.3), tw = .72 + .28 * Math.sin(T * (1 + b * 2.6) + i); x.globalAlpha = a * (.18 + b * .55) * tw; const r = .5 + b ** 6 * 1.1; x.fillRect(X, V, r * 1.3, r * 1.3); }
    // the bright ones, where they really are
    const P = STARS.map(([ra, dec, s]) => { const q = place(ra * 15, dec, S.L.n), v = view(q.alt, q.az); return q.alt > 1 && v[0] > -.02 && v[0] < 1.02 ? [v[0] * w, Y(v[1]), s] : null; });
    x.strokeStyle = '#fff'; x.lineWidth = .8; x.globalAlpha = a * .17; x.beginPath(); for (const [i, j] of JOIN) if (P[i] && P[j]) { x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); } x.stroke();
    P.forEach((q, i) => { if (!q) return; const r = q[2] * .82, tw = .84 + .16 * Math.sin(T * 1.7 + i * 2.1); x.globalAlpha = a * tw; x.beginPath(); x.arc(q[0], q[1], r, 0, TAU); x.fill(); x.globalAlpha = a * .13; x.beginPath(); x.arc(q[0], q[1], r * 3.2, 0, TAU); x.fill(); });
    // planets: brighter, coloured, and they do not twinkle
    for (const q of S.L.planets) { const v = view(q.alt, q.az); if (q.alt < 2 || v[0] < 0 || v[0] > 1) continue; const X = v[0] * w, V = Y(v[1]), r = q.size; x.fillStyle = `rgb(${q.col})`; x.globalAlpha = a * .16; x.beginPath(); x.arc(X, V, r * 3.6, 0, TAU); x.fill(); x.globalAlpha = a; x.beginPath(); x.arc(X, V, r, 0, TAU); x.fill(); if (q.name === 'Saturn') { x.strokeStyle = x.fillStyle; x.lineWidth = 1; x.beginPath(); x.ellipse(X, V, r * 2.4, r * .8, -.4, 0, TAU); x.stroke(); } x.globalAlpha = a * .62; x.font = '11px "Instrument Sans",sans-serif'; x.fillText(q.name, X + 10, V + 4); }
    x.globalAlpha = 1;
  }
  // ---- the space station: a steady bright dot from the west to the east. It fades where it enters the shadow of the Earth. When it comes is made up
  function station(T, night) {
    if (night < .35) return; S.nextIss ??= T + 14 + Math.random() * 30; if (T < S.nextIss) return; const { x, W: w, H: h } = S, u = (T - S.nextIss) / 17; if (u > 1) { S.nextIss = T + 70 + Math.random() * 90; return; }
    const p = u => [w * (1.04 - 1.1 * u), h * (S.hz > .5 ? .2 - .15 * Math.sin(u * 2.6 + .3) : .42 - .34 * Math.sin(u * 2.7 + .2))], [X, V] = p(u), a = night * (1 - W.cover * .5) * sm(0, .08, u) * (1 - sm(.74, .9, u)); x.fillStyle = '#fff'; x.globalAlpha = a * .2; x.beginPath(); x.arc(X, V, 7, 0, TAU); x.fill(); x.globalAlpha = a; x.beginPath(); x.arc(X, V, 2.1, 0, TAU); x.fill(); x.globalAlpha = 1;
  }
  // ---- one hot air balloon for every lesson of this week, in the colour of its subject. Only on the hub
  let BAL = [];
  function balloons(T, night, dark) {
    const { x, W: w, H: h } = S, n = Math.min(14, BAL.length); for (let i = 0; i < n; i++) {
      const s = (.5 + R(i + 11) * .75) * cl(w / 1300, .6, 1.2), u = (T * .0052 * (.7 + R(i + 5) * .6) + R(i + 21)) % 1, X = w * (w > 900 ? .43 + .54 * ((i * .618 + R(i + 2) * .12) % 1) : (i * .618) % 1) + Math.sin(T * .11 + i * 2) * 16, V = h * (1.02 - u * 1.06), r = 21 * s, a = sm(0, .12, u) * (1 - sm(.86, 1, u)) * (dark ? .82 : .95), c = BAL[BAL.length - 1 - i];
      x.save(); x.translate(X, V); x.rotate(Math.sin(T * .3 + i) * .035); x.globalAlpha = a; const env = () => { x.beginPath(); x.moveTo(-r * .28, r * 1.25); x.bezierCurveTo(-r * .5, r * .8, -r, r * .5, -r, 0); x.arc(0, 0, r, Math.PI, 0); x.bezierCurveTo(r, r * .5, r * .5, r * .8, r * .28, r * 1.25); x.closePath(); }; env(); x.fillStyle = c; x.fill(); x.save(); env(); x.clip(); x.fillStyle = 'rgba(255,255,255,.34)'; for (const q of [-.72, .28]) { x.beginPath(); x.ellipse(q * r + r * .2, r * .1, r * .17, r * 1.35, 0, 0, TAU); x.fill(); } const g = x.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(10,20,60,.34)'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2.4);
      // the burner glows at night
      const f = Math.max(0, Math.sin(T * .9 + i * 2.3)) ** 6; if (night > .1 && f > .02) { const q = x.createRadialGradient(0, r * 1.2, 0, 0, r * .6, r * 1.6); q.addColorStop(0, `rgba(255,214,120,${.85 * f * night})`); q.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = q; x.fillRect(-r, -r, r * 2, r * 2.4); } x.restore();
      x.strokeStyle = dark ? 'rgba(230,238,255,.6)' : 'rgba(40,52,90,.55)'; x.lineWidth = .8; x.beginPath(); x.moveTo(-r * .27, r * 1.25); x.lineTo(-r * .17, r * 1.62); x.moveTo(r * .27, r * 1.25); x.lineTo(r * .17, r * 1.62); x.stroke(); x.fillStyle = dark ? '#c99a63' : '#8a5a2c'; x.fillRect(-r * .2, r * 1.6, r * .4, r * .3); x.restore();
    }
  }
  function moon(night) {
    const m = S.L.moon; if (m.alt < 0) return; const { fx: x, W: w } = S, v = view(m.alt, m.az), X = v[0] * w, V = Y(v[1]), r = Math.max(13, Math.min(21, w * .0135)), a = night, f = m.age * D; if (v[0] < -.05 || v[0] > 1.05 || a < .04) return;
    x.save(); x.translate(X, V); if (night > .1) { const g = x.createRadialGradient(0, 0, r, 0, 0, r * 5.5); g.addColorStop(0, `rgba(220,230,255,${.22 * a * night})`); g.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = g; x.fillRect(-r * 6, -r * 6, r * 12, r * 12); }
    // the bright part: half a disc, and an ellipse that adds to it or takes away. It grows on the right side
    x.globalAlpha = a; x.rotate((f < Math.PI ? 1 : -1) * .35); x.fillStyle = '#f4f1e6'; const c = Math.cos(f), s = f < Math.PI ? 1 : -1; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, s < 0); x.ellipse(0, 0, Math.abs(c) * r, r, 0, Math.PI / 2, -Math.PI / 2, s > 0 ? c > 0 : c < 0); x.fill(); x.restore();
  }
  // ---- aircraft: an airliner far away, with its trail, and lights at night
  const LINER = 'M-30 0C-30-3-24-4.4-16-4.4H20C27-4.4 33-2.6 35-.4 33 2 27 3 20 3H-18C-25 3-30 2-30 0ZM-29-2-37-14H-31L-19-4ZM6 1-8 13H-1L17 2ZM-24 0-31 5H-27L-17 1Z';
  let path = null;
  function ships(dt, T, night, dark) {
    const { x, W: w, H: h } = S, A = S.ships, above = S.o.scene === 'above', ok = S.o.planes ?? (above ? 3 : 2); path ??= new Path2D(LINER);
    while (A.length < ok) { const i = A.length, far = .42 + R(i * 7 + T) * .5; A.push({ i, s: far, d: R(i * 3 + T * .7) < .5 ? 1 : -1, x: R(i + T) * 1.2 - .1, y: .07 + R(i * 5 + T * .3) * (above ? .26 : .3), wait: 0, up: (R(i * 9 + T) - .5) * .03 }); }
    for (const a of A) {
      if (a.wait > 0) { a.wait -= dt; continue; } a.x += a.d * dt * .0135 * a.s; if (a.x < -.35 || a.x > 1.35) { Object.assign(a, { d: Math.random() < .5 ? 1 : -1, y: .06 + Math.random() * (above ? .28 : .32), s: .42 + Math.random() * .5, wait: 6 + Math.random() * 26, up: (Math.random() - .5) * .03 }); a.x = a.d > 0 ? -.12 : 1.12; continue; }
      const X = a.x * w, V = (a.y + a.up * a.x) * h, z = a.s * Math.min(1, w / 1300), hid = 1 - W.cover * (above ? .25 : .75), L = 420 * a.s; if (hid < .06) continue;
      const g = x.createLinearGradient(X, 0, X - a.d * L, 0), col = dark ? '214,226,245' : '255,255,255'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.09, `rgba(${col},${.72 * hid * (1 - night * .72)})`); g.addColorStop(1, `rgba(${col},0)`); x.strokeStyle = g; for (const q of [-1.6, 1.6]) { x.lineWidth = 1.6 * z + .5; x.beginPath(); x.moveTo(X - a.d * 14 * z, V + q * z); x.lineTo(X - a.d * L, V + q * z * 2.2 - a.up * a.d * L * .4); x.stroke(); }
      x.save(); x.translate(X, V); x.scale(a.d * z * .8, z * .8); x.globalAlpha = hid * (dark ? .86 : .8); x.fillStyle = dark ? css(m3(S.C[3], [1, 1, 1], .25)) : css(m3(S.C[4], [.2, .25, .36], .62)); x.fill(path); x.restore(); x.globalAlpha = 1;
      if (night > .2) { const b = (T * .9 + a.i * .37) % 1; for (const [u, v, c, o] of [[-34 * a.d, -12, '255,255,255', b < .08 ? 1 : 0], [4 * a.d, 9, a.d > 0 ? '70,255,140' : '255,80,70', .85], [0, -5, '255,70,60', b > .5 && b < .58 ? 1 : 0]]) if (o) { x.fillStyle = `rgba(${c},${o * hid})`; x.beginPath(); x.arc(X + u * z * .8, V + v * z * .8, 1.7, 0, TAU); x.fill(); x.fillStyle = `rgba(${c},${.2 * o * hid})`; x.beginPath(); x.arc(X + u * z * .8, V + v * z * .8, 5, 0, TAU); x.fill(); } }
    }
  }
  // ---- rain, snow and lightning
  function weather(dt, T) {
    const { x, W: w, H: h } = S, dark = root.dataset.theme === 'dark'; if (W.rain > .04) { const n = Math.round(w * h / 5200 * W.rain), sl = .1 + W.wind * .11; x.strokeStyle = dark ? 'rgba(190,210,240,.34)' : 'rgba(70,96,134,.3)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < n; i++) { const v = .85 + R(i) * .5, y = ((R(i + 50) + T * v * 1.15) % 1.1 - .05) * h, X = ((R(i + 90) - S.slant * v * 1.15 * h / w) % 1.2 + 1.2) % 1.2 * w - .1 * w, l = 11 + R(i + 7) * 13; x.moveTo(X, y); x.lineTo(X + l * sl, y - l); } x.stroke(); }
    if (W.snow > .04) { const n = Math.round(w * h / 6400 * W.snow); x.fillStyle = dark ? '#fff' : '#fff'; for (let i = 0; i < n; i++) { const z = .4 + R(i) * .9, y = ((R(i + 50) + T * .042 * z) % 1.06 - .03) * h, X = ((R(i + 90) + Math.sin(T * .5 * z + i) * .012 - S.drift * .008 * z) % 1.1 + 1.1) % 1.1 * w - .05 * w; x.globalAlpha = (dark ? .7 : .95) * Math.min(1, z); x.beginPath(); x.arc(X, y, z * 1.75, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  }
  function bolt(now) { const b = S.bolt; if (!b || now - b.t > 260) return; const { x, W: w, H: h } = S; x.strokeStyle = `rgba(235,240,255,${1 - (now - b.t) / 260})`; x.lineWidth = 2; x.shadowColor = '#cfd9ff'; x.shadowBlur = 16; x.beginPath(); let X = b.x * w, V = h * .12; x.moveTo(X, V); for (let i = 0; i < 13; i++) { X += (R(b.s + i) - .5) * 46; V += h * .047; x.lineTo(X, V); if (i === 5) { x.lineTo(X + 34, V + h * .07); x.moveTo(X, V); } } x.stroke(); x.shadowBlur = 0; }

  // ---- the ground of each site
  const ridge = (u, k, a, f) => a * (Math.sin(u * f + k) * .55 + Math.sin(u * f * 2.3 + k * 2.1) * .28 + Math.sin(u * f * 4.9 + k * 3.7) * .1);
  const tone = (d, dark) => m3(m3(S.C[2], S.C[1], .4), dark ? [.045, .07, .15] : [.3, .37, .48], d);
  function ground(T, dt, night, dark) {
    const { x, W: w, H: h, land, lx, dp, o } = S, key = [w, h, dp, dark, S.L.sun.alt.toFixed(1), W.grey.toFixed(2), kind(), season()].join(); if (key !== S.landKey) { S.landKey = key; land.width = w * dp; land.height = h * dp; lx.setTransform(dp, 0, 0, dp, 0, 0); lx.clearRect(0, 0, w, h); GROUND[o.scene](lx, w, h, dark, night); } x.drawImage(land, 0, 0, w, h); MOVES[o.scene]?.(x, w, h, T, dt, night, dark);
  }
  // the season colours the land: snow from December to February, fresh green in spring, warm brown in autumn
  const season = () => ['winter', 'spring', 'summer', 'autumn'][Math.floor((when().getMonth() + 1) % 12 / 3)], WASH = { winter: [[1, 1, 1], .3], spring: [[.42, .74, .46], .2], summer: [[.3, .6, .36], .15], autumn: [[.84, .5, .22], .24] };
  const land1 = (d, dark) => { const [c, k] = WASH[season()], q = c.map(v => v * (dark ? .42 : 1)); return m3(tone(d, dark), q, k * (dark ? .75 : 1)); };
  const snow = (dark, a = 1) => css(dark ? [.62, .71, .9] : [1, 1, 1], a);
  const cover = (x, w, f, t, dark, a) => { if (season() !== 'winter') return; x.fillStyle = snow(dark, a); x.beginPath(); for (let X = 0; X <= w; X += 6) x.lineTo(X, f(X) - .5); for (let X = w; X >= 0; X -= 6) x.lineTo(X, f(X) + t * (.55 + .45 * Math.sin(X * .021) * Math.sin(X * .0073 + 1))); x.closePath(); x.fill(); };
  const hill = (x, w, h, f, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let X = 0; X <= w; X += 6) x.lineTo(X, f(X)); x.lineTo(w, h); x.closePath(); x.fill(); };
  const RID = [[.155, .05, 5.1, 1.2, .3], [.1, .05, 7.3, 4, .5], [.05, .05, 6.2, 2.2, .76]], valley = (X, w, h) => h * (1 - .085) - ridge(X / w * 1.35, 2.6, h * .07, 6.4);
  let WIN = [];
  const GROUND = {
    // the hub: far peaks that rise out of the clouds. Their snow line follows the season
    above(x, w, h, dark) {
      const base = h * .385, line = { winter: 1.1, spring: .52, summer: .26, autumn: .4 }[season()], P = [[.79, .055, .05], [.845, .1, .062], [.9, .075, .05], [.955, .118, .07], [1.01, .07, .06]];
      for (const [u, t, b] of P) { const X = u * w, T0 = base - t * h, L = b * w, q = (k, s) => [X + s * L * k * (.92 + .12 * R(u * 99 + k * 7 + s)), T0 + (base - T0) * k], side = s => [.18, .34, .55, .75, 1].map(k => q(k, s)); const rt = side(1), lf = side(-1); x.fillStyle = css(land1(.42, dark)); x.beginPath(); x.moveTo(X, T0); rt.forEach(p => x.lineTo(...p)); [...lf].reverse().forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); x.save(); x.clip(); x.fillStyle = snow(dark, .92); x.beginPath(); x.moveTo(X - L, T0 - 5); x.lineTo(X + L, T0 - 5); for (let i = 0; i <= 12; i++) x.lineTo(X + L - i / 6 * L, T0 + (base - T0) * line * (i % 2 ? .78 : 1.08)); x.closePath(); x.fill(); x.fillStyle = dark ? 'rgba(6,14,46,.38)' : 'rgba(60,80,130,.24)'; x.beginPath(); x.moveTo(X, T0); x.lineTo(X + L * .16, T0 + (base - T0) * .5); x.lineTo(X - L * .05, base); x.lineTo(X - L * 1.2, base); x.closePath(); x.fill(); x.restore(); }
      x.globalCompositeOperation = 'destination-out'; const g = x.createLinearGradient(0, h * .3, 0, base); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, h * .3, w, h); x.globalCompositeOperation = 'source-over';
    },
    // a financial district in two rows. Its windows light up at dusk
    city(x, w, h, dark) {
      WIN = []; const z = cl(w / 1440, .62, 1.3); [[.42, .15, 11, .25, 0], [.78, .1, 29, .13, 1]].forEach(([d, base, seed, tall, front]) => {
        const c = css(tone(d, dark)); x.fillStyle = c; x.fillRect(0, h * (1 - base * .32), w, h); for (let X = -20, i = 0; X < w + 20; i++) {
          const b = (front ? 46 : 34) * z * (.7 + R(seed + i) * .95), r = R(seed + i * 3.1), t = h * (base * .5 + tall * (.18 + r ** 2.1 * .82) * (.55 + .45 * Math.sin(X / w * 3.1 + .5))), Y0 = h - t, k = Math.floor(R(seed + i * 7.7) * 9); x.fillStyle = c; x.beginPath();
          if (!front && k === 0 && r > .45) { x.moveTo(X + b * .1, h); x.lineTo(X + b * .5, Y0 - t * .25); x.lineTo(X + b * .9, h); } else if (!front && k === 1) { x.moveTo(X, h); x.bezierCurveTo(X - b * .12, h - t * .7, X + b * .2, Y0, X + b * .5, Y0 - 6); x.bezierCurveTo(X + b * .8, Y0, X + b * 1.12, h - t * .7, X + b, h); } else if (k === 2) { x.moveTo(X, h); x.lineTo(X, Y0 + b * .4); x.lineTo(X + b * .5, Y0 - b * .1); x.lineTo(X + b, Y0 + b * .4); x.lineTo(X + b, h); } else if (k === 3) { x.moveTo(X, h); x.lineTo(X, Y0 + b * .35); x.lineTo(X + b, Y0); x.lineTo(X + b, h); } else { x.rect(X, Y0, b, t); if (k === 4) x.rect(X + b * .46, Y0 - 24 * z, 2.2 * z, 24 * z); if (k === 5) x.rect(X + b * .2, Y0 - 9 * z, b * .6, 9 * z); } x.fill();
          // snow on the roofs
          if (season() === 'winter' && (k > 1 || front)) { x.strokeStyle = snow(dark, front ? .95 : .7); x.lineWidth = (front ? 3.4 : 2.4) * z; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (k === 2) { x.moveTo(X + 1, Y0 + b * .4); x.lineTo(X + b * .5, Y0 - b * .1); x.lineTo(X + b - 1, Y0 + b * .4); } else if (k === 3) { x.moveTo(X + 1, Y0 + b * .35); x.lineTo(X + b - 1, Y0); } else { x.moveTo(X + 1, Y0); x.lineTo(X + b - 1, Y0); if (k === 5) { x.moveTo(X + b * .22, Y0 - 9 * z); x.lineTo(X + b * .78, Y0 - 9 * z); } } x.stroke(); }
          if (k > 1) { const gx = (front ? 8 : 6.4) * z, gy = (front ? 11 : 9) * z; for (let a = X + gx * .7, p = 0; a < X + b - gx * .6; a += gx, p++) for (let q = Y0 + (k === 2 || k === 3 ? b * .5 : 9 * z), g = 0; q < h - 6; q += gy, g++) if (R(seed + i * 31 + p * 7.3 + g * 1.9) < .42) WIN.push([a, q, (front ? 3.4 : 2.5) * z, (front ? 5 : 3.8) * z, R(i * 3 + p * 5 + g * 11 + seed)]); } X += b + (R(seed + i * 1.3) < .28 ? 7 * z : 1);
        }
      });
    },
    // valleys: many local minima, and one that is the lowest
    hills(x, w, h, dark) { for (const [b, a, f, k, d] of RID) hill(x, w, h, X => h * (1 - b - .05) - ridge(X / w * 1.3, k, h * a, f), css(land1(d * .82, dark))); for (const [b, a, f, k] of RID) cover(x, w, X => h * (1 - b - .05) - ridge(X / w * 1.3, k, h * a, f), h * .013, dark, .3); hill(x, w, h, X => valley(X, w, h), css(land1(.92, dark))); cover(x, w, X => valley(X, w, h), h * .016, dark, .85); x.strokeStyle = dark ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.17)'; x.lineWidth = 1; for (let i = 1; i < 7; i++) { x.beginPath(); for (let X = 0; X <= w; X += 8) x.lineTo(X, valley(X, w, h) + i * h * .02); x.stroke(); } },
    // an airfield by the sea
    field(x, w, h, dark, night) {
      hill(x, w, h, X => h * .83 - ridge(X / w, 1.1, h * .05, 4.4), css(land1(.34, dark))); hill(x, w, h, X => h * .885 - ridge(X / w, 3.6, h * .03, 5.2), css(land1(.58, dark))); cover(x, w, X => h * .885 - ridge(X / w, 3.6, h * .03, 5.2), h * .008, dark, .8); x.fillStyle = css(tone(.86, dark)); x.fillRect(0, h * .925, w, h); const z = cl(w / 1440, .62, 1.25), c = css(tone(1, dark));
      x.fillStyle = c; const X = w * .475, B = h * .927; x.beginPath(); x.moveTo(X - 6 * z, B); x.lineTo(X - 4 * z, B - 58 * z); x.lineTo(X - 13 * z, B - 64 * z); x.lineTo(X - 10 * z, B - 79 * z); x.lineTo(X + 10 * z, B - 79 * z); x.lineTo(X + 13 * z, B - 64 * z); x.lineTo(X + 4 * z, B - 58 * z); x.lineTo(X + 6 * z, B); x.fill(); x.fillRect(X - 1, B - 94 * z, 2 * z, 16 * z); x.fillStyle = night > .3 ? 'rgba(255,214,140,.85)' : css(m3(S.C[0], [1, 1, 1], .35), .8); x.fillRect(X - 9.4 * z, B - 75 * z, 18.8 * z, 7 * z);
      x.fillStyle = c; for (const [u, b] of [[.05, 46], [.095, 34], [.14, 40]]) { const a = w * u; x.beginPath(); x.moveTo(a, B); x.lineTo(a, B - 14 * z); x.quadraticCurveTo(a + b * z * .5, B - 31 * z, a + b * z, B - 14 * z); x.lineTo(a + b * z, B); x.fill(); if (season() === 'winter') { x.strokeStyle = snow(dark, .95); x.lineWidth = 3 * z; x.lineCap = 'round'; x.beginPath(); x.moveTo(a + 1, B - 14 * z); x.quadraticCurveTo(a + b * z * .5, B - 31 * z, a + b * z - 1, B - 14 * z); x.stroke(); } } x.fillRect(w * .33, B - 34 * z, 2 * z, 34 * z); for (const [u, t] of TURB) { x.beginPath(); x.moveTo(w * u - 2.2 * z * t, h * .87); x.lineTo(w * u - 1 * z * t, h * .87 - 96 * z * t); x.lineTo(w * u + 1 * z * t, h * .87 - 96 * z * t); x.lineTo(w * u + 2.2 * z * t, h * .87); x.fill(); }
      x.strokeStyle = dark ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.55)'; x.lineWidth = 2 * z; x.setLineDash([24 * z, 20 * z]); x.beginPath(); x.moveTo(0, h * .962); x.lineTo(w, h * .962); x.stroke(); x.setLineDash([]);
    }
  };
  const TURB = [[.36, 1], [.405, .8], [.435, .66]];
  const MOVES = {
    city(x, w, h, T, dt, night) { const a = sm(.12, .75, night); if (a < .02 && W.grey < .4) return; const g = Math.max(a, W.grey * .55), t = Math.floor(T / 2) * 2, key = S.landKey + g.toFixed(2) + t; if (key !== S.winKey) { S.winKey = key; const c0 = S.wins, y = x; c0.width = w * S.dp; c0.height = h * S.dp; x = c0.getContext('2d'); x.setTransform(S.dp, 0, 0, S.dp, 0, 0); for (const [X, V, b, c, r] of WIN) { const on = r < .3 + .5 * g && (r * 97 + t * .013) % 1 > .1; if (!on) continue; x.fillStyle = r < .16 ? `rgba(255,236,196,${.86 * g})` : r < .4 ? `rgba(255,208,132,${.74 * g})` : `rgba(196,222,255,${.5 * g})`; x.fillRect(X, V, b, c); } x = y; } x.drawImage(S.wins, 0, 0, w, h); },
    // a ball that rolls to the nearest minimum, with friction. Then it starts again somewhere else
    hills(x, w, h, T, dt, night, dark) {
      const b = S.ball ??= { u: .12, v: 0, rest: 0 }, f = X => valley(X, w, h), e = 3; if (!CALM) for (let i = 0; i < 3; i++) { const sl = (f(b.u * w + e) - f(b.u * w - e)) / (2 * e); b.v += (sl * 260 / w - b.v * .55) * dt / 3; b.u += b.v * dt / 3; } if (Math.abs(b.v) < .0012 && Math.abs(f(b.u * w + e) - f(b.u * w - e)) < .25) b.rest += dt; if (b.rest > 5 || b.u < -.03 || b.u > 1.03) Object.assign(b, { u: Math.random(), v: 0, rest: 0 });
      let m = 0; for (let X = 0; X <= w; X += 6) if (f(X) > f(m)) m = X; const z = cl(w / 1440, .7, 1.2), c = css(tone(.2, dark)); x.strokeStyle = x.fillStyle = dark ? '#ffb27a' : '#d0491d'; x.lineWidth = 2 * z; x.beginPath(); x.moveTo(m, f(m)); x.lineTo(m, f(m) - 27 * z); x.stroke(); x.beginPath(); x.moveTo(m, f(m) - 27 * z); const s = Math.sin(3.1 * (.6 * T + .4 * S.drift)) * 2.4; x.quadraticCurveTo(m + 8 * z, f(m) - 25 * z + s, m + 17 * z, f(m) - 21 * z - s); x.lineTo(m, f(m) - 15 * z); x.fill();
      const X = b.u * w, a = b.rest > 4.2 ? 1 - (b.rest - 4.2) / .8 : 1, r = 7 * z, q = x.createRadialGradient(X - r * .35, f(X) - r * 1.4, 0, X, f(X) - r, r); q.addColorStop(0, '#fff'); q.addColorStop(1, dark ? '#8fb0ff' : '#2f55d4'); x.globalAlpha = cl(a); x.fillStyle = q; x.beginPath(); x.arc(X, f(X) - r, r, 0, TAU); x.fill(); x.globalAlpha = 1;
    },
    field(x, w, h, T, dt, night, dark) {
      const z = cl(w / 1440, .62, 1.25), c = css(tone(1, dark)), B = h * .927; x.strokeStyle = c; x.lineCap = 'round'; S.spin = (S.spin || 0) + dt * (.5 + W.wind * 1.1); for (const [u, t] of TURB) for (let i = 0; i < 3; i++) { const a = S.spin + i * TAU / 3 + u * 9, X = w * u, V = h * .87 - 96 * z * t; x.lineWidth = 2.6 * z * t; x.beginPath(); x.moveTo(X, V); x.lineTo(X + Math.cos(a) * 42 * z * t, V + Math.sin(a) * 42 * z * t); x.stroke(); }
      // the windsock hangs in calm air and stands out in a storm
      const lift = cl(W.wind / 2.4), sx = w * .33 + 2 * z, sy = B - 33 * z, an = (1 - lift) * 1.25 + Math.sin(2 * T + 2 * S.drift) * .07; for (let i = 0; i < 4; i++) { const l = 7 * z, a = sx - Math.cos(an) * l * i, b = sy + Math.sin(an) * l * i, r = (4.4 - i * .7) * z; x.strokeStyle = i % 2 ? '#fff' : '#f0592a'; x.lineWidth = r * 1.7; x.lineCap = 'butt'; x.beginPath(); x.moveTo(a, b); x.lineTo(a - Math.cos(an) * l, b + Math.sin(an) * l); x.stroke(); }
      if (night > .15) for (let i = 0; i < 26; i++) { const X = (i + .5) / 26 * w, o = night * (.6 + .4 * ((Math.floor(T * 9) - i) % 26 === 0 ? 1 : 0)); x.fillStyle = `rgba(${i % 5 ? '255,226,160' : '120,200,255'},${o})`; x.beginPath(); x.arc(X, h * .945, 1.7 * z, 0, TAU); x.fill(); x.fillStyle = `rgba(255,226,160,${.12 * night})`; x.beginPath(); x.arc(X, h * .945, 6 * z, 0, TAU); x.fill(); }
      const bx = w * .475, by = B - 95 * z; if (night > .15) { const a = T * 1.5; for (const s of [0, Math.PI]) { const q = Math.cos(a + s); if (q < .05) continue; const g = x.createLinearGradient(bx, by, bx + Math.sin(a + s) * 320 * z, by - 10 * z); g.addColorStop(0, `rgba(255,244,214,${.3 * q * night})`); g.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.sin(a + s) * 320 * z, by - 26 * z); x.lineTo(bx + Math.sin(a + s) * 320 * z, by + 10 * z); x.fill(); } }
      // two quadcopters on patrol. They lean into the direction they fly
      for (const [i, y0, sp] of [[0, .885, .05], [1, .85, .034]]) { const p = T * sp + i * 2.4, X = w * (.2 + .16 * Math.sin(p)), V = h * (y0 + .012 * Math.sin(p * 3.1)) - 6, tilt = Math.cos(p) * .3, s = z * (i ? .5 : .66); x.save(); x.translate(X, V); x.rotate(tilt); x.scale(s, s); x.strokeStyle = x.fillStyle = c; x.lineCap = 'round'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(-26, 0); x.lineTo(26, 0); x.moveTo(-24, 0); x.lineTo(-24, -6); x.moveTo(24, 0); x.lineTo(24, -6); x.stroke(); x.beginPath(); x.roundRect(-9, -6, 18, 12, 4); x.fill(); x.lineWidth = 2; for (const g of [-24, 24]) { const l = 13 * Math.abs(Math.cos(T * 21 + g)) + 1; x.beginPath(); x.moveTo(g - l, -8); x.lineTo(g + l, -8); x.stroke(); } if (night > .15) { x.fillStyle = `rgba(80,255,150,${night})`; x.beginPath(); x.arc(24, 2, 2.6, 0, TAU); x.fill(); x.fillStyle = `rgba(255,80,70,${night})`; x.beginPath(); x.arc(-24, 2, 2.6, 0, TAU); x.fill(); } x.restore(); }
    }
  };

  // ---- the small window with the settings. The page gives an empty element and a button that opens it
  const hm = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round(h % 1 * 60) % 60).padStart(2, '0')}`;
  function panel(el) {
    const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    el.innerHTML = `<h2>The sky</h2><p class="hs"></p><label class="hl"><span>Time</span><input type="range" min="0" max="23.95" step="0.05" aria-label="Time of day"><b></b></label><button class="hn" type="button">Back to now</button><div class="hw" role="group" aria-label="Weather"></div><label class="hc"><input type="checkbox"><span>Light and dark follow the sun</span></label>`;
    const q = s => el.querySelector(s), r = q('.hl input'), W3 = q('.hw'), c = q('.hc input');
    const show = () => { const h = cfg.h ?? now(), L = lights(when()), m = L.moon.age, ph = m < 12 || m > 348 ? 'new moon' : m < 78 ? 'waxing crescent' : m < 102 ? 'first quarter' : m < 168 ? 'waxing gibbous' : m < 192 ? 'full moon' : m < 258 ? 'waning gibbous' : m < 282 ? 'last quarter' : 'waning crescent'; r.value = h; r.style.setProperty('--k', h / 23.95 * 100 + '%'); q('.hl b').textContent = hm(h); q('.hn').disabled = cfg.h === undefined; q('.hs').textContent = `Over London, looking south. ${L.sun.alt > 0 ? `The sun is ${Math.round(L.sun.alt)}° up` : 'The sun is down'}, ${ph}.`; const up = L.sun.alt < -4 ? L.planets.filter(p => p.alt > 4).map(p => `${p.name} (${['north', 'east', 'south', 'west'][Math.round(p.az / 90) % 4]})`) : []; if (up.length) q('.hs').textContent += ` Planets up now: ${up.join(', ')}.`; [...W3.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.w === (KIND[cfg.w] ? cfg.w : ''))); W3.firstChild.textContent = `By itself: ${KIND[auto()].n.toLowerCase()}`; c.checked = !!auto1; };
    const put = () => { save(); if (S) S.L = lights(when()); if (follow()) changed(); else api.repaint(); show(); };
    for (const [w, n] of [['', 'By itself'], ...Object.entries(KIND).map(([k, v]) => [k, v.n])]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.w = w; b.textContent = n; b.onclick = () => { if (w) cfg.w = w; else delete cfg.w; put(); }; W3.append(b); }
    r.oninput = () => { cfg.h = +r.value; put(); }; q('.hn').onclick = () => { delete cfg.h; put(); }; c.onchange = () => { cfg.auto = auto1 = c.checked; put(); }; el.addEventListener('toggle', show); show();
  }
  addEventListener('storage', e => { if (e.key === 'aero.sky') { const h = cfg.h; try { cfg = JSON.parse(e.newValue) || {}; } catch (x) { cfg = {}; } if (h !== undefined) cfg.h = h; if (cfg.auto !== undefined) auto1 = cfg.auto; if (S) S.L = lights(when()); if (follow()) changed(); else api.repaint(); } });
  for (const k of ['aero-theme', 'u-theme']) addEventListener(k, () => api.repaint());
  const api = {
    start, panel, show(on) { if (S) { S.on = on; S.box.hidden = !on; root.classList.toggle('airy', on); go(); } }, repaint() { if (S) { S.landKey = ''; S.glLast = 0; paint(performance.now(), true); go(); } },
    // called before the page is drawn. stored: the light or dark that the student chose, if any
    early(stored) { if (auto1 === undefined) auto1 = !stored; follow(); }, manual() { cfg.auto = auto1 = false; save(); }, get auto() { return !!auto1; }, night: () => 1 - sm(-13, -3, (S?.L || lights(when())).sun.alt),
    // the colours of the lessons of this week, the newest last
    balloons(l) { BAL = l; }, season, lights, place, view, state: () => ({ S, W, cfg, kind: kind() }), set(o) { Object.assign(cfg, o); if ('auto' in o) auto1 = o.auto; if (S) S.L = lights(when()); if (!o.live) Object.assign(W, want()); delete cfg.live; if (follow()) changed(); else api.repaint(); }
  };
  return api;
})();
// before the page is drawn: the student's own choice of light or dark comes first
Heaven.early(typeof U !== 'undefined' ? U.get('theme', '') : get('aero.theme'));
