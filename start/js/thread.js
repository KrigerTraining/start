/* One line runs through the whole page. In a Building Block it splits into the four capacities that we train separately,
   in a CF Specific Block they are twisted together again, and every Test Week is a dot. The labels of the figures are drawn here as well. */
(() => {
const page = document.querySelector('[data-thread]'); if (!page) return;
const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
const svg = el('svg', { class: 'thread', 'aria-hidden': 'true', focusable: 'false' }), side = el('g', { class: 'strands' }), line = el('path'), spots = el('g'), pen = el('circle', { r: 4.5, class: 'pen' });
svg.append(side, line, spots, pen); page.prepend(svg);
let len = [0], low = [0], pts = [[0, 0]], dots = [], strands = [], total = 0, cur = 0, deep = 0, tall = 0, raf = 0, then = 0, L = 0, R = 0, narrow = false, A;
const wide = matchMedia('(min-width:900px)'), at = e => { const r = e.getBoundingClientRect(); return { x: r.left - A.left, y: r.top - A.top, w: r.width, h: r.height, r: r.right - A.left, b: r.bottom - A.top }; };
const RAD = () => narrow ? 14 : 20, clamp = t => Math.max(0, Math.min(1, t)), soft = t => { t = clamp(t); return t * t * (3 - 2 * t); };

// the still part of a figure
function base(fig, h) {
  const plot = fig.querySelector('.plot'); plot.style.height = h + 'px'; let s = plot.querySelector('svg'); if (!s) { s = el('svg', { 'aria-hidden': 'true' }); plot.append(s); }
  const w = plot.clientWidth; s.replaceChildren(); s.setAttribute('width', w); s.setAttribute('height', h);
  return { w, h, plot, text(x, y, t, c = '', a = 'start') { s.append(el('text', { x: x.toFixed(1), y: y.toFixed(1), class: c, 'text-anchor': a }, t)); }, path(p, c) { s.append(el('path', { d: 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), class: c })); } };
}
// four strands next to each other that are twisted into one. s0 they split, s1 they are apart, s2 the twist starts, s3 they are one line
function weave(z, along, mid, H, s0, s1, s2, s3, turns) {
  const K = [1, 0, 2, 3], off = (k, s) => { const o = k * 2 / 3 - 1; if (s <= s2) return o * soft((s - s0) / (s1 - s0)); const t = clamp((s - s2) / (s3 - s2)); return (1 - soft(t)) * Math.cos(Math.acos(o) + 2 * Math.PI * turns * 1.25 * t * t / (t + .25)); };
  const list = K.map(k => { const p = []; for (let s = s0; s < s3; s += 3) p.push(s); p.push(s3); return p.map(s => along ? [s, mid + H * off(k, s)] : [mid + H * off(k, s), s]); });
  z.split(list[0], list.slice(1));
}
// from level to level, soft at every top and bottom
const steps = (X, V, y) => { const o = []; for (let i = 0; i < X.length - 1; i++) for (let k = 0; k < 24; k++) { const t = k / 24; o.push([X[i] + (X[i + 1] - X[i]) * t, y(V[i] + (V[i + 1] - V[i]) * (1 - Math.cos(Math.PI * t)) / 2)]); } o.push([X[X.length - 1], y(V[V.length - 1])]); return o; };

// every figure draws its labels first and gives back the way the line takes through it
const FIG = {
  begin: e => z => { z.to(L, at(e).y + at(e).h / 2); z.dot(); return 'L'; },
  dot: e => z => { z.to(L, at(e).y + parseFloat(getComputedStyle(e).lineHeight) / 2); z.dot(); return 'L'; },
  steps: e => z => { [...e.children].forEach(li => { z.to(L, at(li).y + 15); z.dot(); }); return 'L'; },
  // the two squats take turns. The line is the Back Squat
  pair(e) {
    const h = narrow ? 262 : 282, g = base(e, h), w = g.w, b = h - 34, t = 34, y = v => b - 18 - v * (b - 18 - t), X = [0, .25, .5, .75, 1].map(i => i * w), B = [.44, .7, .7, .98, .98], F = narrow ? [.08, .08, .33, .33, .6] : [.04, .04, .3, .3, .58];
    g.path([[0, b], [w, b]], 'ax'); (narrow ? ['Jan–Apr', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec'] : ['January to April', 'April to June', 'July to September', 'October to December']).forEach((m, i) => g.text((X[i] + X[i + 1]) / 2, b + 24, m, 's m', 'middle'));
    g.path(steps(X, F, y), 'ink'); const c = i => (X[i] + X[i + 1]) / 2;
    g.text(0, y(B[0]) + (narrow ? 20 : -36), 'Back Squat', 'b'); g.text(0, y(F[0]) + (narrow ? 20 : -13), 'Front Squat', 'b');
    // the first two parts of the year say it, after that it repeats itself
    g.text(c(1), y(B[1]) - 12, 'maintain', 's', 'middle'); g.text(X[2] + (narrow ? 20 : -8), y(narrow ? .12 : .05), 'improve', 's', 'end');
    if (narrow) { g.text(76, y(B[0]) + 20, 'improve', 's'); g.text(81, y(F[0]) + 20, 'maintain', 's'); } else { g.text(X[1] - 10, y(B[0]), 'improve', 's', 'end'); g.text(X[1] - 4, y(F[0]) - 13, 'maintain', 's', 'end'); }
    return z => { const p = at(g.plot); z.to(L, p.y + y(B[0]), RAD()); z.curve(steps(X, B, y).map(q => [p.x + q[0], p.y + q[1]])); z.to(R, p.y + y(B[4]), RAD()); return 'R'; };
  },
  // one Building Block, one CF Specific Block and one Test Week
  rope(e) {
    const h = narrow ? 232 : 240, g = base(e, h), w = g.w, H = narrow ? 57 : 60, mid = 26 + H, s1 = narrow ? 34 : 46, s2 = w * (narrow ? .43 : .42), s3 = w * (narrow ? .8 : .8), T = w * .9, yb = mid + H + 40;
    ['Strength', 'OLY', 'Gymnastics', 'Engine'].forEach((n, k) => g.text(s1 + 2, mid + (k * 2 / 3 - 1) * H - 9, n));
    const x2 = narrow ? w * .39 : w * .42; g.text(0, yb, 'Building Block', 'b'); g.text(0, yb + 22, '6 weeks', 's'); g.text(x2, yb, 'CF Specific Block', 'b'); g.text(x2, yb + 22, '6 weeks', 's'); g.text(w, yb, 'Test Week', 'b', 'end');
    if (narrow) g.plot.querySelectorAll('text.b').forEach(t => { t.style.fontSize = '13.5px'; });
    return z => { const p = at(g.plot), m = p.y + mid; z.to(L, m, RAD()); weave(z, true, m, H, L + RAD(), p.x + s1, p.x + s2, p.x + s3, narrow ? 1.35 : 1.7); z.to(p.x + T, m); z.dot(); z.to(R, m, RAD()); return 'R'; };
  },
  // four times the same thing. Next to each other on a wide screen, below each other on a small one
  year: e => z => {
    const rows = [...e.querySelectorAll('.yr')];
    rows.forEach((r, i) => {
      const c = [...r.querySelectorAll('.yc')].map(at);
      if (wide.matches) {
        const l = at(r.querySelector('.yl')), m = l.y + l.h / 2, far = Math.min(c[2].r + 34, A.width - 6), next = i < rows.length - 1 ? at(rows[i + 1]).y - 4 : at(e).b + 26;
        z.to(L, m, RAD()); weave(z, true, m, 15, L + RAD(), c[0].x + 40, c[1].x - 14, c[2].x - 30, 2.4); z.to(c[2].x + 6, m); z.dot(); z.to(far, m, RAD()); z.to(far, next, RAD()); z.to(L, next, RAD());
      } else {
        const a = c[0].y + 2, t = c[2].y + 13, H = narrow ? 7 : 10; z.to(L, a - 8); weave(z, false, L, H, a - 6, a + 22, c[1].y - 6, t - 26, 1.9); z.to(L, t); z.dot();
      }
    });
    return 'L';
  },
  // into the button
  end: e => z => { const b = at(e); z.to(L, b.y + b.h / 2, RAD()); z.to(b.x - 1, b.y + b.h / 2); return 'L'; },
};

function layout() {
  A = page.getBoundingClientRect(); const col = at(page.querySelector('.col')), g = parseFloat(getComputedStyle(page).getPropertyValue('--g')); L = col.x - g; R = col.r + g; narrow = col.w < 520;
  const stops = [...page.querySelectorAll('[data-t]')].map(e => [e, e.dataset.t === 'cross' ? null : FIG[e.dataset.t](e)]); A = page.getBoundingClientRect(); // the heights are set now
  // on a wide screen everything in the margin stands next to the text it belongs to, never on top of something else
  const side1 = [...page.querySelectorAll('.note, .voice, .aside')]; side1.forEach(n => { n.style.top = ''; });
  if (wide.matches) { const walls = [...page.querySelectorAll('.wide')].filter(b => !b.closest('details:not([open])')).map(at).filter(b => b.h > 4); let free = 0; side1.map(n => { const t = document.getElementById(n.dataset.to || ''); return [n, (t ? at(t).y : at(n).y) + (n.matches('.note') ? -1 : 9)]; }).sort((p, q) => p[1] - q[1]).forEach(([n, y]) => { let top = Math.max(y, free); const h = n.offsetHeight; walls.forEach(b => { if (top < b.b + 20 && top + h > b.y - 20) top = b.b + 40; }); n.style.top = (top - col.y).toFixed(1) + 'px'; free = top + h + 40; }); }
  const q = [], marks = [], parts = []; let from = 'L'; const z = { to(x, y, r = 0) { q.push([x, y, r]); }, curve(list) { for (const p of list) q.push([p[0], p[1], 0]); }, dot() { marks.push(q.length - 1); }, split(main, others) { const a = q.length; z.curve(main); parts.push([a, q.length - 1, others]); } };
  for (const [e, go] of stops) if (go) from = go(z); else if (from === 'R') { const y = at(e).y - (narrow ? 42 : 48); z.to(R, y, RAD()); z.to(L, y, RAD()); from = 'L'; }
  // round the corners
  const out = [], where = []; q.forEach(([x, y, r], i) => { const a = q[i - 1], b = q[i + 1]; if (!r || !a || !b) { where[i] = out.push([x, y]) - 1; return; } const da = Math.hypot(a[0] - x, a[1] - y), db = Math.hypot(b[0] - x, b[1] - y), k = Math.min(r, da / 2, db / 2); if (k < 1) { where[i] = out.push([x, y]) - 1; return; } const p = [x + (a[0] - x) / da * k, y + (a[1] - y) / da * k], s = [x + (b[0] - x) / db * k, y + (b[1] - y) / db * k]; for (let j = 0; j <= 10; j++) { const t = j / 10, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * x + t * t * s[0], u * u * p[1] + 2 * u * t * y + t * t * s[1]]); } where[i] = out.length - 6; });
  pts = out; len = [0]; low = [out[0][1]]; for (let i = 1; i < out.length; i++) { len[i] = len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); low[i] = Math.max(low[i - 1], out[i][1]); } total = len[len.length - 1];
  const d = list => 'M' + list.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), long = list => { let s = 0; for (let i = 1; i < list.length; i++) s += Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]); return s; };
  line.setAttribute('d', d(out)); line.style.strokeDasharray = `${total + 20} ${total + 20}`;
  dots = marks.map(i => { const p = out[where[i]], e = el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5.5, class: 'dot' }); return { l: len[where[i]], e }; }); spots.replaceChildren(...dots.map(o => o.e));
  strands = parts.flatMap(([a, b, others]) => others.map(list => { const n = long(list) + 4, e = el('path', { d: d(list) }); e.style.strokeDasharray = `${n} ${n}`; return { a: len[where[a]], b: len[where[b]], n, e }; })); side.replaceChildren(...strands.map(o => o.e));
  // what was drawn before stays drawn, also when something is opened or the window changes
  const h = A.height; if (deep) { const y = deep * h / (tall || h); let i = low.findIndex(v => v > y); cur = i < 0 ? total : len[Math.max(0, i - 1)]; } tall = h; cur = calm ? total : Math.min(cur, total); paint(); wake();
}
// how far the line has come at this place on the page
function reach() {
  if (total === 0) return 0; if (calm || innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return total;
  const y = innerHeight * .74 - page.getBoundingClientRect().top; let a = 0, b = low.length - 1; if (y < low[0]) return 0; while (a < b) { const m = (a + b + 1) >> 1; if (low[m] <= y) a = m; else b = m - 1; }
  return a === low.length - 1 ? total : len[a] + (len[a + 1] - len[a]) * Math.min(1, (y - low[a]) / Math.max(1, low[a + 1] - low[a]));
}
function paint() {
  line.style.strokeDashoffset = (total + 20 - cur).toFixed(1); let a = 0, b = len.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (len[m] <= cur) a = m; else b = m - 1; } const p = pts[a], n = pts[Math.min(a + 1, pts.length - 1)], k = n === p ? 0 : (cur - len[a]) / Math.max(.01, len[Math.min(a + 1, len.length - 1)] - len[a]);
  pen.setAttribute('cx', (p[0] + (n[0] - p[0]) * k).toFixed(1)); pen.setAttribute('cy', (p[1] + (n[1] - p[1]) * k).toFixed(1)); for (const o of dots) o.e.classList.toggle('on', cur >= o.l - 1);
  for (const o of strands) { const u = clamp((cur - o.a) / Math.max(1, o.b - o.a)); o.e.style.visibility = u > 0 ? '' : 'hidden'; o.e.style.strokeDashoffset = (o.n * (1 - u)).toFixed(1); } deep = cur >= total - 1 ? 1e9 : low[a];
}
function frame(t) { const dt = Math.min(.05, Math.max(0, t - then) / 1000), goal = Math.max(cur, reach()); then = t; let d = goal - cur; if (d > 2600) { cur = goal - 1500; d = 1500; } cur = calm || d < .6 ? goal : cur + Math.min(d, Math.max(900, d * 4.5) * dt); paint(); raf = cur < goal ? requestAnimationFrame(frame) : 0; }
function wake() { if (!raf) { then = performance.now(); raf = requestAnimationFrame(frame); } }

// in the margin the notes are always open
const notes = () => document.querySelectorAll('.note').forEach(n => { n.open = wide.matches; const s = n.querySelector('summary'); if (wide.matches) s.setAttribute('tabindex', '-1'); else s.removeAttribute('tabindex'); });
notes(); wide.addEventListener('change', notes);
// a link to something that is folded opens it first
const unfold = id => { const t = id && document.getElementById(id), d = t && t.closest('details'); if (d && !d.open) { d.open = true; return t; } return null; };
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) unfold(a.getAttribute('href').slice(1)); }, true);
// an address that ends in a # lands there, also when the figures have got their height. Unless the reader has already moved on
let moved = false; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, () => { moved = true; }, { once: true, passive: true }));
const land = () => { const t = !moved && location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) { unfold(t.id); t.scrollIntoView({ behavior: 'instant' }); } };
layout(); land(); addEventListener('scroll', wake, { passive: true }); new ResizeObserver(() => { clearTimeout(layout.t); layout.t = setTimeout(layout, 30); }).observe(page); if (document.fonts) document.fonts.ready.then(() => { layout(); land(); }); addEventListener('load', () => { layout(); land(); });
window.THREAD = { layout, all() { cur = total; paint(); }, get state() { return [Math.round(cur), Math.round(total)]; } };
})();
