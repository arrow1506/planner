'use strict';
/* The parts only the standalone version needs: the private link, the scrambled plan, saving between devices, and a
   code for the phone. It runs from any plain web host, with one small script in the owner's Google account (sync.gs).

   A private link ends in #k=PLAN.SYNC. PLAN opens the plan. SYNC lets a device read and change the owner's progress.
   A link that ends after PLAN is for a friend: it opens the plan, and their progress stays in their own browser.
   Browsers never send what comes after # to a website, so neither the web host nor the script ever sees the keys. */
self.Own = (() => {
  const KEEP = 'planner-keys', DATA = 'placement-plan-1', V = document.documentElement.dataset.own;
  const C = '[1-9A-HJ-NP-Za-km-z]', FORM = new RegExp(`(?:^|#k=)(${C}{22})(?![1-9A-Za-z])(?:\\.(${C}*))?`);
  const me = {open, store, link, qr, sync: ''}, $ = s => document.querySelector(s);
  let plan = '', where = '';

  /* ---------------------------------------------------------- scrambling: gzip, then AES-GCM */
  const utf = s => new TextEncoder().encode(s), sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', utf(s)));
  const aes = async (use, secret) => crypto.subtle.importKey('raw', await sha(use + ':' + secret), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const pipe = async (b, Z) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new Z('gzip'))).arrayBuffer());
  async function shut(key, o) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, await pipe(utf(JSON.stringify(o)), CompressionStream))), b = new Uint8Array(12 + c.length);
    b.set(iv); b.set(c, 12); return b;
  }
  const unshut = async (key, b) => JSON.parse(new TextDecoder().decode(await pipe(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.subarray(0, 12)}, key, b.subarray(12)), DecompressionStream)));
  const to64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  /* ---------------------------------------------------------- the private link */
  function parse(text) {                                     // {p, s}, 'cut' if part of it is missing, or null
    const m = FORM.exec(String(text).trim());
    return !m ? (/#k=/.test(text) ? 'cut' : null) : m[2] === undefined || m[2].length === 22 ? {p: m[1], s: m[2] || ''} : 'cut';
  }
  const kept = () => { try { const k = JSON.parse(localStorage.getItem(KEEP)); return k && typeof k.p === 'string' ? {p: k.p, s: typeof k.s === 'string' ? k.s : ''} : null; } catch (e) { return null; } };
  const keep = k => { try { localStorage.setItem(KEEP, JSON.stringify(k)); } catch (e) {} };
  function link(mine) { return `${location.origin}${location.pathname}#k=${plan}${mine ? '.' + me.sync : ''}`; }
  const page = h => { $('#main').innerHTML = `<div class="wrap">${h}</div>`; };
  const CUT = 'Part of that link is missing. Copy all of it and try again.';

  async function open() {
    const lock = on => { document.documentElement.toggleAttribute('data-locked', on); };
    const had = kept(), given = parse(location.hash);
    let k = had, note = '', old = 0;
    if (/^#k=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);      // the key doesn't stay in the address bar
    if (given === 'cut') note = CUT; else if (given) k = given.s || had?.p !== given.p ? given : had;
    addEventListener('hashchange', () => { if (/^#k=/.test(location.hash)) location.reload(); });
    if (!self.crypto?.subtle || !self.DecompressionStream) { lock(true); page('<h1>This browser is too old</h1><p class="lead">The planner needs a newer one. Update this browser, or open your link in Chrome.</p>'); return new Promise(() => {}); }
    for (;;) {
      if (!k) { lock(true); k = await ask(note); lock(false); page('<p class="lead">Opening your plan…</p>'); }
      let b, o;
      try { const r = await fetch('plan.bin?v=' + V); if (!r.ok) throw r.status; b = new Uint8Array(await r.arrayBuffer()); }
      catch (e) { await tryAgain(); continue; }
      try { o = await unshut(await aes('plan', k.p), b); }
      catch (e) { k = had && k !== had && !old++ ? had : null; note = 'That link doesn’t open this planner. Copy all of it and try again.'; continue; }      // a wrong link does no harm where the right one is already known
      if (k.s && !had?.s) await others();
      plan = k.p; me.sync = k.s; where = o.u; keep(k); lock(false); icon();
      if (!k.s) try { localStorage.getItem(DATA + '.who') || localStorage.setItem(DATA + '.who', 'here'); } catch (e) {}
      return o.d;
    }
  }
  function ask(note) {
    page(`<h1>This planner is private</h1><p class="lead">Paste your private link to open it here. You only do this once on each device.</p><form id="unlock" style="max-width:560px;margin-top:20px"><label class="fld">Private link<input class="inp" name="k" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><p class="miss" id="nope" role="alert"${note ? '' : ' hidden'}>${note}</p><p style="margin-top:14px"><button class="btn">Open the planner</button></p></form>`);
    return new Promise(done => { $('#unlock').onsubmit = e => { e.preventDefault(); const k = parse(e.target.elements.k.value); if (k && k !== 'cut') done(k); else { const n = $('#nope'); n.hidden = false; n.textContent = k ? CUT : 'That isn’t a planner link. It has #k= near the end.'; } }; });
  }
  function tryAgain() {
    page('<h1>The plan didn’t load</h1><p class="lead">Check your connection, then try again. Your progress is safe.</p><p style="margin-top:16px"><button class="btn">Try again</button></p>');
    return new Promise(done => { $('#main button').onclick = () => { page('<p class="lead">Opening your plan…</p>'); done(); }; });
  }
  function others() {                                        // this browser was used through a friend's link before: whose ticks are those?
    let n = 0; try { if (localStorage.getItem(DATA + '.who') === 'here') { const o = JSON.parse(localStorage.getItem(DATA) || '{}'); for (const m of 'itqmchvar') n += Object.keys(o[m] || {}).length; } } catch (e) {}
    if (!n) return;
    page('<h1>Are the ticks on this device yours?</h1><p class="lead">Somebody has already used this planner here, without your private link.</p><div class="row" style="margin-top:18px"><button class="btn" data-y="1">Yes, add them to mine</button><button class="btn line" data-y="">No, leave them out</button></div>');
    return new Promise(done => { for (const b of document.querySelectorAll('#main button')) b.onclick = () => { if (b.dataset.y) try { localStorage.removeItem(DATA + '.who'); } catch (e) {} done(); }; });
  }
  function icon() {                                          // on an iPhone, an icon on the Home Screen starts with nothing saved, so it has to carry the link itself
    if (!/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
    const at = location.origin + location.pathname, m = $('link[rel=manifest]');
    if (m) m.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({name: 'Placement plan', short_name: 'Placement', start_url: link(!!me.sync), scope: at, display: 'standalone', background_color: '#0e231c', theme_color: '#07150f', icons: [192, 512].map(s => ({src: `${at}icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png'}))}));
  }

  /* ---------------------------------------------------------- saving between devices
     The saved copy is one scrambled text with a version number. A device that wants to save says which version it has seen.
     If somebody saved in between, it gets the newer copy back, takes over what's new in it, and tries again. For every
     single entry the latest change wins (its u), so two devices can work at the same time, or offline, and nothing is lost.

     entries()  every [map, id, value] on this device        take(list)  entries that arrived
     who(id)    whose progress this is                       changed()   the state below changed:
     wait, ok, late (no answer), full (too much to save), off (the script doesn't know this link) */
  function store({entries, take, who, changed}) {
    const WAITS = [2000, 5000, 15000, 30000, 60000, 180000], LOOK = 60000, name = (m, i) => m + ' ' + i;
    let key, id, at = -1, have = new Map(), on = false, look = true, fails = 0, timer = 0, slow = 0, seen = 0, dead = false;
    const s = {state: 'wait', open, push, touch, busy: () => at >= 0 && fresh()};
    const set = x => { if (s.state !== x) { s.state = x; changed(); } };
    const fresh = () => entries().some(([m, i, v]) => v.u > (have.get(name(m, i)) || 0));      // is there anything the saved copy doesn't have?
    const later = ms => { clearTimeout(timer); timer = dead ? 0 : setTimeout(() => { timer = 0; run(); }, ms); };

    async function open() {
      slow = setTimeout(() => { if (at < 0) set('late'); }, 12000);
      id = [...await sha('name:' + me.sync)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 40); key = await aes('sync', me.sync); who('own-' + id.slice(0, 10));
      document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - seen > 5000) { look = true; run(); } });
      addEventListener('online', () => { fails = 0; look = true; run(); });
      setInterval(() => { if (!document.hidden && !timer && Date.now() - seen > LOOK) { look = true; run(); } }, 10000);
      await run();
    }
    async function call(q) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 30000), body = JSON.stringify({id, ...q});
      try {
        const r = await fetch(where, {method: 'POST', body, credentials: 'omit', referrerPolicy: 'no-referrer', signal: c.signal, keepalive: document.hidden && body.length < 60000}), a = await r.json();
        if (a.no || typeof a.v !== 'number') throw Object.assign(new Error('refused'), {no: a.no}); return a;
      } finally { clearTimeout(t); }
    }
    async function learn(a) {                                // what the saved copy holds; if nobody can read it any more, this device's copy replaces it
      let L = [];
      if (a.d) try { L = Object.entries((await unshut(key, from64(a.d))).r).flatMap(([m, e]) => Object.entries(e).map(([i, v]) => [m, i, v])).filter(x => x[2] && typeof x[2] === 'object'); } catch (e) {}
      at = a.v; have = new Map(L.map(([m, i, v]) => [name(m, i), v.u || 0])); take(L);
    }
    async function run() {
      if (on || dead || !key) return;
      clearTimeout(timer); timer = 0; on = true;
      try {
        if (look || at < 0) { const a = await call(at < 0 ? {do: 'read'} : {do: 'read', v: at}); look = false; seen = Date.now(); if (a.v !== at) await learn(a); }
        for (let n = 0; n < 6 && fresh(); n++) {
          const L = entries(), r = {}; for (const [m, i, v] of L) (r[m] ??= {})[i] = v;
          const a = await call({do: 'save', v: at, d: to64(await shut(key, {r}))}); seen = Date.now();
          if (a.again) { await learn(a); continue; }
          at = a.v; have = new Map(L.map(([m, i, v]) => [name(m, i), v.u])); break;
        }
        fails = 0; clearTimeout(slow); set('ok');
      } catch (e) {
        look = true;
        if (e.no === 'stranger') { dead = true; clearTimeout(slow); set('off'); }
        else if (e.no === 'full') set('full');
        else { if (++fails > 1) set('late'); later(WAITS[Math.min(fails, WAITS.length) - 1] * (.8 + Math.random() * .4)); }
      }
      on = false; changed();
      if (!timer && !dead && s.state !== 'full' && fresh()) later(1200);      // something changed while that was on its way
    }
    function touch() { if (!dead) { later(fails > 2 ? 5000 : 1000); changed(); } }
    function push() { if (at < 0 || fresh()) run(); }
    return s;
  }

  /* ---------------------------------------------------------- a QR code (bytes, medium correction, up to version 10) */
  function qr(text) {
    const D = utf(text), EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const raw = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = (v / 7 | 0) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n >> 3; }, room = v => raw(v) - EC[v] * BL[v];
    let v = 1; while (v < 11 && room(v) * 8 < 4 + (v < 10 ? 8 : 16) + D.length * 8) v++; if (v > 10) return '';
    const bits = [], add = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }, cap = room(v) * 8;
    add(4, 4); add(D.length, v < 10 ? 8 : 16); D.forEach(b => add(b, 8)); add(0, Math.min(4, cap - bits.length)); add(0, -bits.length & 7); for (let p = 236; bits.length < cap; p ^= 253) add(p, 8);
    const code = []; for (let i = 0; i < cap; i += 8) code.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >> 7) * 285; z ^= (y >> i & 1) * x; } return z; };
    const e = EC[v], g = Array(e).fill(0); g[e - 1] = 1; for (let i = 0, root = 1; i < e; i++, root = mul(root, 2)) for (let j = 0; j < e; j++) { g[j] = mul(g[j], root); if (j + 1 < e) g[j] ^= g[j + 1]; }
    const rest = d => { const r = Array(e).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; };
    const nb = BL[v], few = nb - raw(v) % nb, len = (raw(v) / nb | 0) - e, blocks = [], out = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = code.slice(k, k += len + (i < few ? 0 : 1)), r = rest(d); if (i < few) d.push(null); blocks.push([...d, ...r]); }
    for (let i = 0; i < blocks[0].length; i++) for (const b of blocks) if (b[i] !== null) out.push(b[i]);
    const n = v * 4 + 17, grid = () => Array.from({length: n}, () => Array(n).fill(0)), M = grid(), F = grid(), fix = (x, y, d) => { M[y][x] = d ? 1 : 0; F[y][x] = 1; };
    const box = (x, y, r, dark) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (x + a >= 0 && x + a < n && y + b >= 0 && y + b < n) fix(x + a, y + b, dark(Math.max(Math.abs(a), Math.abs(b)))); };
    for (let i = 0; i < n; i++) { fix(6, i, i % 2 === 0); fix(i, 6, i % 2 === 0); }
    for (const [x, y] of [[3, 3], [n - 4, 3], [3, n - 4]]) box(x, y, 4, r => r !== 2 && r !== 4);
    const A = []; if (v > 1) { const k = (v / 7 | 0) + 2, step = Math.ceil((v * 4 + 4) / (k * 2 - 2)) * 2; for (let p = n - 7; A.length < k - 1; p -= step) A.unshift(p); A.unshift(6); }
    A.forEach((x, i) => A.forEach((y, j) => { const L = A.length - 1; if (!(i === 0 && j === 0 || i === 0 && j === L || i === L && j === 0)) box(x, y, 2, r => r !== 1); }));
    const form = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (m << 10 | r) ^ 0x5412, t = i => b >> i & 1;
      for (let i = 0; i < 6; i++) fix(8, i, t(i)); fix(8, 7, t(6)); fix(8, 8, t(7)); fix(7, 8, t(8)); for (let i = 9; i < 15; i++) fix(14 - i, 8, t(i)); for (let i = 0; i < 8; i++) fix(n - 1 - i, 8, t(i)); for (let i = 8; i < 15; i++) fix(8, n - 15 + i, t(i)); fix(8, n - 8, 1); };
    form(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const x = n - 11 + i % 3, y = i / 3 | 0; fix(x, y, b >> i & 1); fix(y, x, b >> i & 1); } }
    for (let i = 0, right = n - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let q = 0; q < n; q++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? n - 1 - q : q; if (!F[y][x] && i < out.length * 8) { M[y][x] = out[i >> 3] >> 7 - (i & 7) & 1; i++; } } }
    const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const flip = m => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && !MASK[m](x, y)) M[y][x] ^= 1; };
    const cost = () => { let c = 0, dark = 0; const L = [...M, ...M.map((_, i) => M.map(r => r[i]))].map(r => r.join('')); for (const s of L) { for (const r of s.match(/1{5,}|0{5,}/g) || []) c += r.length - 2; c += 40 * [...s.matchAll(/(?=00001011101|10111010000)/g)].length; }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { dark += M[y][x]; if (x && y && M[y][x] + M[y - 1][x] + M[y][x - 1] + M[y - 1][x - 1] === (M[y][x] ? 4 : 0)) c += 3; } return c + 10 * Math.max(0, Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1); };
    let best = 0, least = Infinity; for (let m = 0; m < 8; m++) { form(m); flip(m); const c = cost(); if (c < least) { least = c; best = m; } flip(m); } form(best); flip(best);
    return `<svg viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="A code that opens this planner on your phone" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${M.map((r, y) => r.map((d, x) => d ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
  }
  return me;
})();
