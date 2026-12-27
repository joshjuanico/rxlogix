(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], B = document.body.dataset, L = B.lang, base = B.base + (L === 'ja' ? '/ja' : ''), root = document.documentElement;
  const store = { get: (k, s = localStorage) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, set: (k, v, s = localStorage) => { try { s.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);

  /* analytics: names only, and only after a yes */
  window.rxEvents = []; const fired = new Set();
  const track = (n, extra) => { if (store.get('rx-consent') !== 'yes' || fired.has(n + (extra || ''))) return; fired.add(n + (extra || '')); window.rxEvents.push({ event: n, page: location.pathname }); };
  const consent = $('[data-consent]'); if (!store.get('rx-consent')) consent.hidden = false;
  const paint = () => $$('[data-now]').forEach(e => e.textContent = store.get('rx-consent') === 'yes' ? e.dataset.on : e.dataset.off); paint();
  $$('[data-allow],[data-deny]').forEach(b => b.onclick = () => { store.set('rx-consent', 'allow' in b.dataset ? 'yes' : 'no'); consent.hidden = true; paint(); if ('allow' in b.dataset) product(); else window.rxEvents.length = 0; });
  const product = () => { if (document.body.classList.contains('mod')) track('product_view'); }; product();

  /* menus */
  const top = $('.top'), menus = $$('.menu'), burger = $('.burger');
  const shut = back => menus.forEach(m => { if (m.classList.contains('open')) { m.classList.remove('open'); const b = $('button', m); b.setAttribute('aria-expanded', false); if (back) b.focus(); } });
  menus.forEach(m => { const b = $('button', m); b.onclick = () => { const o = m.classList.contains('open'); shut(); if (!o) { m.classList.add('open'); b.setAttribute('aria-expanded', true); } }; m.addEventListener('focusout', e => { if (e.relatedTarget && !m.contains(e.relatedTarget)) shut(); }); });
  const mob = o => { top.classList.toggle('mopen', o); burger.setAttribute('aria-expanded', o); root.style.overflow = o ? 'hidden' : ''; };
  burger.onclick = () => mob(!top.classList.contains('mopen'));
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (top.classList.contains('mopen')) { mob(false); burger.focus(); } else shut(true); });
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) shut(); }); matchMedia('(min-width: 1081px)').addEventListener('change', () => mob(false));
  const sw = $('[data-switch]'); if (sw) sw.href += location.search + location.hash;

  /* dialogs: film and biographies */
  $$('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  let opener; const openD = (d, b) => { opener = b; d.showModal(); d.addEventListener('close', () => { $('video', d)?.pause(); opener?.focus(); }, { once: true }); };
  $$('[data-bio]').forEach(b => b.onclick = () => openD($('#' + b.dataset.bio), b));
  const film = $('#film'); if (film) { const v = $('video', film), fail = () => { v.hidden = true; $('.err', film).hidden = false; $('details', film).open = true; }; $('[data-film]').onclick = e => { if (!v.src) { v.addEventListener('error', fail); v.src = v.dataset.src; } openD(film, e.currentTarget); v.play().catch(() => { }); }; v.addEventListener('play', () => track('film_start')); v.addEventListener('ended', () => track('film_complete')); }

  /* examples */
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
  $$('[data-steps]').forEach(s => { const bs = $$('[data-go]', s); bs.forEach(b => b.onclick = () => { s.dataset.step = b.dataset.go; press(bs, b); }); });
  $$('[data-tabs]').forEach(s => { const bs = $$('[data-tab]', s); bs.forEach(b => b.onclick = () => { press(bs, b); $$('[data-pane]', s).forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab); }); });
  $$('[data-choose]').forEach(s => { const bs = $$('.chips button', s), d = $('.done', s); bs.forEach(b => b.onclick = () => { press(bs, b); d.textContent = fill(d.dataset.say, { x: b.textContent }); }); });
  $$('[data-portal]').forEach(s => { $('button', s).onclick = () => { const v = $('input', s).value, w = $('.wait', s); if (!v) return $('input', s).focus(); w.textContent = new Intl.DateTimeFormat(L === 'ja' ? 'ja-JP' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(v)); w.classList.add('ok'); }; });
  $$('[data-ai]').forEach(s => { const r = $('.rec', s), term = $('[data-term]', s), first = term.textContent, alt = $('.alt', s), sel = $('select', s), say = (t, x) => { r.textContent = fill(t, { x, y: first }); r.classList.add('ok'); }; $('[data-accept]', s).onclick = () => { alt.hidden = true; term.textContent = first; say(r.dataset.ok, first); }; const ch = () => { term.textContent = sel.value; say(r.dataset.ch, sel.value); }; $('[data-change]', s).onclick = () => { alt.hidden = false; ch(); sel.focus(); }; sel.onchange = ch; });

  /* filters that live in the address, so Back and reload keep them */
  const q = () => new URLSearchParams(location.search), setQ = o => { const p = q(); for (const k in o) o[k] ? p.set(k, o[k]) : p.delete(k); history.replaceState(null, '', location.pathname + (p + '' ? '?' + p : '') + location.hash); };
  function filt(host, defs, items, after) {
    const val = {}; const apply = () => { let n = 0; items.forEach(i => { const ok = defs.every(d => !val[d.k] || d.test(i, val[d.k])); i.hidden = !ok; n += ok; }); defs.forEach(d => d.sel ? d.sel.value = val[d.k] || '' : press(d.btn, d.btn.find(b => b.dataset.v === (val[d.k] || '')))); $$('[data-reset]', host).forEach(b => b.hidden = !defs.some(d => val[d.k])); after?.(n, val); };
    defs.forEach(d => { val[d.k] = q().get(d.k) || ''; if (d.sel) d.sel.onchange = () => { val[d.k] = d.sel.value; setQ(val); apply(); }; else d.btn.forEach(b => b.onclick = () => { val[d.k] = b.dataset.v; setQ(val); apply(); }); });
    $$('[data-reset],[data-reset2]', host).forEach(b => b.onclick = () => { defs.forEach(d => val[d.k] = ''); setQ(val); apply(); (defs[0].btn?.[0] || defs[0].sel).focus(); }); apply();
  }
  const fh = $('[data-filter]');
  if (fh) { const k = fh.dataset.filter, sel = $('select', fh), btn = $$('.tabs [data-v]', fh); filt(fh, [{ k, sel: btn.length ? null : sel, btn, test: (i, v) => v === 'core' ? i.dataset.core === '1' : (i.dataset.g ?? i.dataset.m ?? '').split(sel && !btn.length && !i.closest('.doms') ? '|' : ' ').includes(v) }], $$('.mods li, .doms li, .rel li, .offs section', fh)); }
  const rq = $('[data-req]'); if (rq) { const bs = $$('.tabs button', rq); bs.forEach(b => b.onclick = () => { press(bs, b); $$('li[data-s]', rq).forEach(x => x.hidden = b.dataset.v && x.dataset.s !== b.dataset.v); $$('.rq', rq).forEach(x => x.hidden = !$('li:not([hidden])', x)); }); }
  const arch = $('[data-arch]'); if (arch) { const bs = $$('.tabs button', arch); bs.forEach(b => b.onclick = () => { press(bs, b); $$('.col', arch).forEach(c => c.classList.toggle('dim', b.dataset.v && c.dataset.col !== b.dataset.v)); }); }
  const lib = $('[data-lib]'); if (lib) { const c = $('.count', lib); filt(lib, [{ k: 'type', btn: $$('.tabs [data-v]', lib), test: (i, v) => i.dataset.k === v }, { k: 'product', sel: $('#lf'), test: (i, v) => i.dataset.m.split(' ').includes(v) }, { k: 'field', sel: $('#ld'), test: (i, v) => i.dataset.d === v }], $$('.items li', lib), n => { c.textContent = fill(c.dataset.n, { n }); $('.empty', lib).hidden = n > 0; $('.items', lib).hidden = !n; }); }
  const jb = $('[data-jobs]'); if (jb) filt(jb, [{ k: 'place', sel: $('#jl'), test: (i, v) => i.dataset.l === v }, { k: 'team', sel: $('#jt'), test: (i, v) => i.dataset.t === v }], $$('.items li', jb), n => { $('.empty', jb).hidden = n > 0; $('.items', jb).hidden = !n; });
  const sk = 'y:' + location.pathname + location.search; if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') { const y = store.get(sk, sessionStorage); if (y) requestAnimationFrame(() => scrollTo(0, y)); } addEventListener('pagehide', () => store.set('y:' + location.pathname + location.search, scrollY, sessionStorage));

  /* agents */
  const ag = $('[data-agents]'); if (ag) { const bs = $$('[data-a]', ag), pick = id => { const b = bs.find(x => x.dataset.a === id); if (!b) return; press(bs, b); $$('.ag article', ag).forEach(a => a.hidden = a.id !== id); }; bs.forEach(b => b.onclick = () => { pick(b.dataset.a); history.replaceState(null, '', '#' + b.dataset.a); }); filt(ag, [{ k: 'work', btn: $$('.tabs [data-v]', ag), test: (i, v) => i.dataset.g === v }], $$('.agents > ul li', ag), () => { const cur = bs.find(b => b.getAttribute('aria-pressed') === 'true'); if (!cur || cur.closest('li').hidden) { const f = bs.find(b => !b.closest('li').hidden); f && pick(f.dataset.a); } }); if (location.hash) pick(location.hash.slice(1)); }

  /* events move to the archive when they end */
  const ev = $('[data-events]'); if (ev) $$('.up li', ev).forEach(li => { if (new Date(li.dataset.end) < new Date()) $('.old', ev).prepend(li); });

  /* cost calculator */
  const dotRow = (n, hot, cols) => { let g = ''; for (let i = 0; i < n; i++) g += `M${(i % cols + .5) * 10} ${(Math.floor(i / cols) + .5) * 10}h0`; return `<svg class="dots" style="--r:6.600" viewBox="0 0 ${cols * 10} ${Math.max(1, Math.ceil(n / cols)) * 10}" aria-hidden="true"><path class="${hot}" d="${g || 'M0 0'}"/></svg>`; };
  const money = n => new Intl.NumberFormat(L === 'ja' ? 'ja-JP' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  const num = i => { const v = i.value.trim(), e = $('#' + i.id + '-e'), bad = v === '' || !isFinite(v) || +v < 0; i.setAttribute('aria-invalid', bad); e.textContent = bad ? (L === 'ja' ? '0以上の数字を入力してください' : 'Enter zero or more') : ''; return bad ? NaN : +v; };
  const ca = $('[data-calc]'); if (ca) { let y = 5; const run = () => { const v = $$('input', ca).map(num), d = $('.diff', ca), out = $('.bars2', ca); if (v.some(isNaN)) { d.textContent = d.dataset.bad; out.innerHTML = ''; $('thead', ca).innerHTML = $('tbody', ca).innerHTML = ''; return; } const [a, b, c, e, f, g, h, i] = v, cum = (o, r) => [...Array(y).keys()].map(k => o + r * (k + 1)), B1 = cum(a + b, c + e), S1 = cum(f + g, h + i), tb = B1.at(-1), ts = S1.at(-1), unit = Math.max(tb, ts, 1) / 200, lg = $$('legend', ca).map(x => x.textContent); out.innerHTML = [[lg[0], tb, 'g'], [lg[1], ts, 'k']].map(([n, t, k]) => `<div><p><span>${n}</span><span>${money(t)}</span></p>${dotRow(Math.round(t / unit), k, 40)}</div>`).join(''); const diff = tb - ts; d.textContent = fill(diff > 0 ? d.dataset.less : diff < 0 ? d.dataset.more : d.dataset.same, { x: money(Math.abs(diff)), y }); $('thead', ca).innerHTML = `<tr><td></td>${B1.map((_, k) => `<th scope="col">${L === 'ja' ? `${k + 1}年目` : `Year ${k + 1}`}</th>`).join('')}</tr>`; const short = n => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(n); $('tbody', ca).innerHTML = [[lg[0], B1], [lg[1], S1]].map(([n, l]) => `<tr><th scope="row">${n}</th>${l.map(x => `<td>${short(x)}</td>`).join('')}</tr>`).join(''); }; ca.addEventListener('input', run); const yb = $$('[data-y]', ca); yb.forEach(b => b.onclick = () => { y = +b.dataset.y; press(yb, b); run(); }); run(); }
  const ro = $('[data-roi]'); if (ro) { const run = () => { const [b, c] = $$('input', ro).map(num), o = $('output', ro), n = $('.note', ro); n._t ??= n.textContent; if (isNaN(b) || isNaN(c) || c === 0) { o.textContent = '–'; n.textContent = n.dataset.none; $('.rd', ro).innerHTML = ''; return; } n.textContent = n._t; o.textContent = Math.round((b - c) / c * 1000) / 10 + '%'; const m = Math.max(b, c), u = m / 150, base = Math.round(Math.min(b, c) / u), extra = Math.round(Math.abs(b - c) / u); let g = '', k = ''; for (let i = 0; i < base + extra; i++) { const s = `M${(i % 30 + .5) * 10} ${(Math.floor(i / 30) + .5) * 10}h0`; i < base ? g += s : k += s; } $('.rd', ro).innerHTML = `<svg class="dots" style="--r:6.800" viewBox="0 0 300 50" aria-hidden="true"><path class="g" d="${g || 'M0 0'}"/><path class="${b >= c ? 'k' : 'o'}" d="${k || 'M0 0'}"/></svg>`; }; ro.addEventListener('input', run); run(); }

  /* forms: nothing says "done" until the request is stored */
  const okMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  $$('form[data-form]').forEach(f => {
    const kind = f.dataset.form, p = q(), key = 'rx-key-' + kind; let busy = false;
    if (kind === 'demo') {
      const pr = p.get('product'), sel = $('#product'); if (pr && [...sel.options].some(o => o.value === pr)) sel.value = pr; const names = JSON.parse($('#names').textContent), d = p.get('domain'); if (names[d]) { const c = $('.ctx', f); c.hidden = false; c.textContent = `${c.dataset.lab} ${names[d]}`; } f.addEventListener('input', () => track('demo_start'), { once: true });
    }
    const check = i => { const v = i.value.trim(), e = $('#' + i.id + '-e'); const m = i.required && !v ? f.dataset.req : i.type === 'email' && !okMail(v) ? f.dataset.mail : ''; if (e) e.textContent = m; i.setAttribute('aria-invalid', !!m); return !m; };
    const fields = $$('input:not([type=checkbox]), select', f); fields.forEach(i => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => i.getAttribute('aria-invalid') === 'true' && check(i)));
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return; const bad = fields.filter(i => !check(i)); if (bad.length) return bad[0].focus();
      busy = true; const btn = $('[type=submit]', f), fail = $('.fail', f); btn.setAttribute('aria-disabled', true); fail.textContent = '';
      const id = store.get(key, sessionStorage) || crypto.randomUUID(); store.set(key, id, sessionStorage);
      const body = { kind, key: id, ...Object.fromEntries(fields.map(i => [i.id, i.value.trim()])), consent: $('#mk')?.checked || false, consentAt: new Date().toISOString(), domain: p.get('domain') || '', source: p.get('source') || '', campaign: p.get('utm_campaign') || '', utm: Object.fromEntries([...p].filter(([k]) => k.startsWith('utm_'))), locale: L };
      let ref = '', local = false;
      try { if (window.rxFail) throw 0; const r = await fetch(B.base + '/api/requests', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (r.ok && (r.headers.get('content-type') || '').includes('json')) ref = (await r.json()).reference; else if (r.status === 404 || r.status === 405 || r.ok) local = true; else throw 0; } catch (x) { if (window.rxFail || (x !== 0 && !navigator.onLine)) { ref = ''; } else if (x !== 0) local = true; }
      if (local) { ref = 'RX-' + id.replace(/\D/g, '').slice(0, 6).padEnd(6, '0'); if (!store.set('rx-preview-' + id, { ref, at: Date.now(), product: body.product })) ref = ''; }
      busy = false; btn.removeAttribute('aria-disabled');
      if (!ref) { fail.textContent = f.dataset.fail; const b = document.createElement('button'); b.type = 'submit'; b.textContent = f.dataset.retry; fail.append(b); return; }
      try { sessionStorage.removeItem(key); } catch { } if (kind === 'demo') { track('demo_submit'); store.set('rx-ref', { ref, local }, sessionStorage); location.assign(f.dataset.done); } else { f.hidden = true; const s = $('.sent'); s.hidden = false; $('b', s).textContent = ref; s.tabIndex = -1; s.focus(); }
    });
  });
  const cf = $('[data-confirm]'); if (cf) { const r = store.get('rx-ref', sessionStorage); if (r) { $('.ref', cf).textContent = r.ref; $('[data-preview]', cf).hidden = !r.local; } else { [...cf.children].forEach(x => x.hidden = !x.classList.contains('none')); } }

  /* search with abbreviations, tasks and spelling help */
  const se = $('[data-search]'); if (se) (async () => {
    const input = $('#q'), hint = $('.hint', se), hits = $('.hits', se), idx = await (await fetch(`${B.base}/assets/search-${L}.json`)).json(), norm = s => s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
    const words = [...new Set(idx.flatMap(i => norm(i.h + ' ' + i.k).split(/\s+/)).filter(w => w.length > 3))], names = idx.filter(i => i.c === 'product');
    const dist = (a, b) => { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[j] = Math.min(m[j], p); p = t; } } return m[b.length]; };
    const score = (i, ts, full) => { const h = norm(i.h), k = ' ' + norm(i.k) + ' ', d = norm(i.d); let s = 0; if (h === full) s += 60; if (k.includes(' ' + full + ' ')) s += 40; for (const t of ts) { if ((' ' + h + ' ').includes(' ' + t + ' ')) s += 14; else if (h.includes(t)) s += 8; if (k.includes(' ' + t + ' ')) s += 9; else if (k.includes(t)) s += 5; else if (d.includes(t)) s += 3; else if (!h.includes(t)) return 0; } return s * i.w; };
    const run = v => { const full = norm(v); hits.innerHTML = ''; hint.textContent = ''; if (!full) return; const ts = full.split(/\s+/), r = idx.map(i => [score(i, ts, full), i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 12); let sug = ''; if (!r.length || r[0][0] < 8) { const near = names.map(n => [dist(full, norm(n.h)), n.h]).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] && near[0] <= Math.max(2, full.length * .3)) sug = near[1]; else { const fx = ts.map(t => { const b = words.map(w => [dist(t, w), w]).sort((a, b) => a[0] - b[0])[0]; return b && b[0] <= 2 ? b[1] : t; }).join(' '); if (fx !== full && idx.some(i => score(i, fx.split(' '), fx))) sug = fx; } }
      if (sug) { const b = document.createElement('button'); b.type = 'button'; b.textContent = sug; b.onclick = () => { input.value = sug; go(); }; hint.append(hint.dataset.did + ' ', b, L === 'ja' ? '' : '?'); } else hint.textContent = r.length ? fill(hint.dataset.n, { n: r.length }) : hint.dataset.none;
      hits.innerHTML = r.map(([, i]) => `<li><a href="${base + i.u}"><b></b><span></span></a></li>`).join(''); r.forEach(([, i], n) => { const a = hits.children[n]; $('b', a).textContent = i.h; $('span', a).textContent = i.d; }); };
    const go = () => { setQ({ q: input.value.trim() }); run(input.value); }; $('form', se).addEventListener('submit', e => { e.preventDefault(); go(); }); input.addEventListener('input', () => { setQ({ q: input.value.trim() }); run(input.value); }); input.value = q().get('q') || ''; run(input.value); if (!input.value) input.focus({ preventScroll: true });
  })();
  $$('[data-size]').forEach(async e => { try { const r = await fetch(`${B.base}/assets/media/${e.dataset.size}`, { method: 'HEAD' }), n = +r.headers.get('content-length'); if (n) e.textContent = `${Math.round(n / 1024)} KB,`; } catch { } });
})();
