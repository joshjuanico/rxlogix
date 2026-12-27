// The hero field. A capsule made of reports regroups into 3 products, 14 modules, 8 domains and 1 layer.
(() => {
  const host = document.querySelector('[data-field]'); if (!host) return;
  const cv = host.querySelector('canvas'), labels = host.querySelector('.labels'), ja = document.body.dataset.lang === 'ja';
  const still = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 1080px)').matches;
  const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
  const flat = () => { const i = new Image(); i.src = host.dataset.still; i.alt = ''; host.replaceChildren(i); document.querySelector('[data-pause]').hidden = true; };
  if (!gl) return flat();
  const N = small ? 5200 : 9800, GA = Math.PI * (3 - Math.sqrt(5));
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // every shape is a list of [centre x, y, local x, y, z, colour]; colour 0 grey, 1 orange, 2 ink
  const ball = (cx, cy, r, n, col = 0, hot = 0) => { const a = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), t = i * GA; a.push([cx, cy, Math.cos(t) * q * r, y * r, Math.sin(t) * q * r, i < hot ? 1 : col]); } return a; };
  function capsule() {
    const a = [], R = .46, H = .62, area = 4 * Math.PI * R * R, side = 2 * Math.PI * R * 2 * H, n1 = Math.round(N * side / (area + side));
    const tilt = -.62, c = Math.cos(tilt), s = Math.sin(tilt);
    const put = (x, y, z) => a.push([0, 0, x, y, z, y > .02 ? 1 : 2]);
    const rows = Math.round(Math.sqrt(n1 * 2 * H / (2 * Math.PI * R))), per = Math.floor(n1 / rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < per; i++) { const t = (i + (j % 2) / 2) / per * 2 * Math.PI; put(Math.cos(t) * R, -H + (j + .5) / rows * 2 * H, Math.sin(t) * R); }
    const rest = N - rows * per; for (let i = 0; i < rest; i++) { const y = 1 - (i + .5) / rest * 2, q = Math.sqrt(1 - y * y), t = i * GA; put(Math.cos(t) * q * R, y * R + (y > 0 ? H : -H), Math.sin(t) * q * R); }
    a.tilt = [c, s]; return a;
  }
  const L = (x, y, t, cls = '') => ({ x, y, t, cls });
  const T = (e, j) => ja ? j : e;
  function groups(list, r, hot) { const per = Math.floor(N / list.length); let a = []; list.forEach(([x, y], i) => a = a.concat(ball(x, y, Array.isArray(r) ? r[i] : r, i === list.length - 1 ? N - per * (list.length - 1) : per, 0, 0).map((p, k) => { p[5] = hot(i, k, per); return p; }))); return a; }
  const wide = () => cv.clientWidth / cv.clientHeight > 1.15;
  function shapes() {
    const w = wide(), s = [{ p: capsule(), l: [] }];
    const three = w ? [[-1.05, .02], [0, .02], [1.05, .02]] : [[-.72, .3], [.72, .3], [0, -.56]], r3 = w ? .45 : .4;
    s.push({ p: groups(three, r3, (i, k, n) => k < n * .16 ? 1 : 0), l: [T('Cases', '症例'), T('Reports', '報告'), T('Signals', 'シグナル')].map((t, i) => L(three[i][0], three[i][1] - r3 - .1, t, 'lg')) });
    const X = n => [...Array(n).keys()].map(i => (i - (n - 1) / 2) * (w ? .52 : .4)), c14 = [...X(4).map(x => [x, .72]), ...X(5).map(x => [x, .2]), ...X(4).map(x => [x, -.32]), [0, -.84]], r14 = w ? .155 : .135;
    const names = ['Case Mgmt', 'Triage', 'Gateway', 'Portal', 'Reports', 'Central', 'Quality', 'Publisher', 'Agreements', 'Signal', 'Risk', 'Analytics', 'Clinical', 'DataHub'];
    s.push({ p: groups(c14, r14, (i) => [0, 4, 9].includes(i) ? 1 : i === 13 ? 2 : 0), l: names.map((t, i) => L(c14[i][0], c14[i][1] - r14 - .035, t)) });
    const X8 = w ? [-1.2, -.4, .4, 1.2] : [-.84, -.28, .28, .84], c8 = [...X8.map(x => [x, .42]), ...X8.map(x => [x, -.42])], r8 = w ? .28 : .21;
    const d8 = [T('Human<br>Health', 'ヒト用<br>医薬品'), T('Animal<br>Health', '動物用<br>医薬品'), T('Medical<br>Devices', '医療機器'), T('Cosmeto-<br>vigilance', '化粧品'), T('Product<br>Safety', '製品安全'), T('Medical<br>Affairs', 'メディカル<br>アフェアーズ'), T('Medical<br>Inquiries', '情報照会'), T('Medication<br>Errors', '投薬過誤')];
    s.push({ p: groups(c8, r8, (i, k, n) => k > n * .47 && k < n * .53 ? 1 : 0), l: d8.map((t, i) => L(c8[i][0], c8[i][1] - r8 - .04, t)) });
    s.push({ p: ball(0, .06, .78, N).map((p, i) => { const y = p[3] / .78; p[5] = Math.abs(y - Math.sin(p[2] * 3) * .12) < .075 ? 1 : 0; return p; }), l: [L(0, -.8, 'PVOne.AI', 'lg')] });
    return s;
  }
  const sh = (t, c) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `
    attribute vec2 c0, c1; attribute vec3 p0, p1; attribute vec3 m; // m: colour from, colour to, seed
    uniform float k, spin0, spin1, tilt0, tilt1, dpr, unit; uniform vec2 asp, look; varying vec3 col; varying float al;
    vec3 turn(vec3 p, float a, float t) { float c = cos(a), s = sin(a); p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); float ct = cos(t), st = sin(t); return vec3(p.x * ct - p.y * st, p.x * st + p.y * ct, p.z); }
    vec3 pal(float i) { return i < .5 ? vec3(.655, .682, .722) : i < 1.5 ? vec3(.969, .58, .114) : vec3(.09, .098, .114); }
    void main() {
      float d = m.z * .42, e = clamp((k - d) / .58, 0., 1.); e = e * e * e * (e * (e * 6. - 15.) + 10.);
      vec3 a = turn(p0, spin0, tilt0), b = turn(p1, spin1, tilt1); a.xy += c0; b.xy += c1;
      vec3 p = mix(a, b, e); float w = sin(e * 3.14159); float an = m.z * 6.283 + e * 2.5;
      p += w * vec3(cos(an) * .34, sin(an * 1.7) * .3, sin(an) * .3); p.xy += look * (p.z * .1 + .02);
      float z = p.z; gl_Position = vec4(p.xy * asp * (1. + z * .06), 0., 1.);
      float face = smoothstep(-.42, .42, z / max(.18, mix(length(p0), length(p1), e)));
      gl_PointSize = unit * dpr * mix(.42, 1., face); col = mix(pal(m.x), pal(m.y), smoothstep(.35, .75, e)); al = mix(.2, 1., face);
    }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 col; varying float al; void main() { float r = length(gl_PointCoord - .5), a = smoothstep(.5, .4, r) * al; gl_FragColor = vec4(col * a, a); }`));
  gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const buf = gl.createBuffer(), data = new Float32Array(N * 13); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [['c0', 2, 0], ['c1', 2, 2], ['p0', 3, 4], ['p1', 3, 7], ['m', 3, 10]].forEach(([n, s, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 52, o * 4); });
  const u = Object.fromEntries(['k', 'spin0', 'spin1', 'tilt0', 'tilt1', 'dpr', 'unit', 'asp', 'look'].map(n => [n, gl.getUniformLocation(pr, n)]));
  let S = shapes(), cur = 0, from = 0, k = 1, t0 = 0, dpr = 1, scale = 1, held = false, paused = false, look = [0, 0], want = [0, 0], seeds = Float32Array.from({ length: N }, rnd), order = [...Array(N).keys()];
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  function load(a, b) { const A = S[a].p, B = S[b].p; for (let i = 0; i < N; i++) { const p = A[a ? order[i] : i], q = B[b ? order[i] : i], o = i * 13; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = q[0]; data[o + 3] = q[1]; data[o + 4] = p[2]; data[o + 5] = p[3]; data[o + 6] = p[4]; data[o + 7] = q[2]; data[o + 8] = q[3]; data[o + 9] = q[4]; data[o + 10] = p[5]; data[o + 11] = q[5]; data[o + 12] = seeds[i]; } gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); }
  const links = [...document.querySelectorAll('.eq a')];
  function mark() { links.forEach(a => a.classList.toggle('on', +a.dataset.form === cur)); }
  function put() { const w = cv.clientWidth, h = cv.clientHeight; labels.innerHTML = S[cur].l.map(l => `<span class="${l.cls}" style="left:${w / 2 + l.x * scale}px;top:${h / 2 - l.y * scale}px">${l.t}</span>`).join(''); labels.classList.add('in'); }
  function show(i, now) { if (i === cur && k >= 1) return; from = cur; cur = i; load(from, cur); k = still.matches ? 1 : 0; t0 = now || performance.now(); labels.classList.remove('in'); mark(); if (still.matches) { put(); draw(0); } else if (!raf) wake(); }
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); const w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; gl.viewport(0, 0, cv.width, cv.height); S = shapes(); scale = wide() ? Math.min(h / 2.12, w / 3.3) : Math.min(h / 2.12, w / 2.2); load(from, cur); if (S[cur].l.length) put(); draw(performance.now()); }
  const TI = .62;
  function draw(now) {
    const w = cv.clientWidth, h = cv.clientHeight, sp = still.matches ? .6 : now * .00026; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.k, k); gl.uniform1f(u.spin0, sp); gl.uniform1f(u.spin1, sp); gl.uniform1f(u.tilt0, from ? 0 : -TI); gl.uniform1f(u.tilt1, cur ? 0 : -TI); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.unit, Math.max(3.1, scale / 52)); gl.uniform2f(u.asp, scale * 2 / w, scale * 2 / h); gl.uniform2f(u.look, look[0], look[1]); gl.drawArrays(gl.POINTS, 0, N);
  }
  let raf = 0, seen = true, dwell = 0, last = 0;
  const seq = [0, 1, 2, 3, 4], rest = [3200, 3000, 4200, 3800, 3600];
  function tick(now) {
    raf = 0; if (!seen || document.hidden) return; const dt = Math.min(50, now - last); last = now;
    if (k < 1) { k = Math.min(1, (now - t0) / 1500); if (k >= 1) { put(); dwell = 0; } } else if (!paused && !held) { dwell += dt; if (dwell > rest[cur]) show(seq[(seq.indexOf(cur) + 1) % seq.length], now); }
    look[0] += (want[0] - look[0]) * .06; look[1] += (want[1] - look[1]) * .06; draw(now); if (!(paused && k >= 1)) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && !still.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  links.forEach(a => { const f = +a.dataset.form, on = () => { held = true; show(f); }, off = () => { held = false; dwell = 0; }; a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && on()); a.addEventListener('pointerleave', off); a.addEventListener('focus', on); a.addEventListener('blur', off); });
  host.parentElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = host.getBoundingClientRect(); want = [(e.clientX - r.left) / r.width - .5, .5 - (e.clientY - r.top) / r.height]; } });
  const pb = document.querySelector('[data-pause]'); if (still.matches) pb.hidden = true; pb.onclick = () => { paused = !paused; pb.setAttribute('aria-pressed', paused); wake(); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(host); document.addEventListener('visibilitychange', wake); new ResizeObserver(size).observe(host);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });
  load(0, 0); size(); wake(); window.rxField = { show, S };
})();
