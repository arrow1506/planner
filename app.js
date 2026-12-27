/* The whole app. D is the plan (see the end of this file for how it's loaded); was is what an older version
   of this page handed over when it was replaced. Three pages use this file. The website version keeps progress in
   the browser. The link version (<html data-link>) also keeps it in the viewer's Claude account, through store.js.
   The standalone version (<html data-own>) keeps it in step between devices without Claude, through own.js. */
'use strict';
function start(D, was = {}) {
const I = D.it, LINK = document.documentElement.hasAttribute('data-link'), OWN = self.Own, SYNC = LINK || !!OWN?.sync;
const SAY = LINK ? {
  first: 'Your progress is saved to your Claude account, so this link shows the same thing on your phone.',
  about: 'Everything you enter is saved to your own Claude account as you go. Open this link on any device where you’re signed in and carry on from there. If you share the link, people get the plan but never see your progress.',
  line: {late: 'Waiting for your account to answer.', full: 'Some changes haven’t been saved to your account.', off: 'Not connected to an account in this view.'},
  late: 'Can’t reach your account, so new progress isn’t saved there yet.', full: 'Your account didn’t accept some of your latest changes.',
  off: 'This view can’t save to a Claude account, so your progress stays in this browser.', none: 'This view can’t save anything. Open the page while signed in to your own Claude account.',
} : SYNC ? {
  first: 'Your progress is saved as you go. To open the same thing on your phone, <a href="#progress">get the code</a>.',
  about: 'Everything you enter is saved on this device straight away. A moment later it’s saved to your own Google account too, so your other devices show the same thing. It’s scrambled before it leaves this device, and only your private link can read it.',
  line: {late: 'Not connected right now.', full: 'The latest changes are only on this device.', off: 'This link can’t save between devices any more.'},
  late: 'Not connected, so new ticks are only on this device for now. They’ll be sent when the connection is back.', full: 'Your progress has grown too big to save between devices, so the latest changes are only on this one. Shorten some long notes, and save a backup from the Progress page.',
  off: 'This link can’t save between devices any more, so new ticks stay on this device.', none: 'This browser can’t save anything. Open your private link in another one.',
} : {
  first: 'Your progress stays in this browser. Save a backup on Sundays.',
  about: 'Everything you enter stays in this browser on this device. To carry on somewhere else, save a backup here and load it there. Loading keeps the newer answer for each problem, so nothing you did on either device is lost.',
};
const FIRST = '2026-12-27', LAST = '2027-12-26', KEY = 'placement-plan-1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const ext = (u, h, c = '') => u[0] === '#' ? `<a href="${esc(u)}"${c}>${h}</a>` : `<a href="${esc(u)}" target="_blank" rel="noopener"${c}>${h}</a>`;
const MD = /(\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\)|`[^`]+`)/;
const md = s => s.split(MD).map(p => {
  if (!p) return '';
  if (p.startsWith('**')) return '<b>' + md(p.slice(2, -2)) + '</b>';
  const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
  if (m) return ext(m[2], md(m[1]));
  if (p[0] === '`') return `<code${p.length < 24 ? ' class="nb"' : ''}>${esc(p.slice(1, -1))}</code>`;     // short ones stay on one line
  return esc(p);
}).join('');
const plain = s => s.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const url = id => { const p = id.slice(0, 2), r = id.slice(2), c = p === 'c.' && /^(\d+)(\w+)$/.exec(r);
  return c ? `https://codeforces.com/problemset/problem/${c[1]}/${c[2]}` : p === 'g.' ? `https://www.geeksforgeeks.org/problems/${r}/1` : p === 'a.' ? `https://atcoder.jp/contests/dp/tasks/${r}` : p === 'd.' ? `https://datalemur.com/questions/${r}` : p === 'k.' ? `https://cses.fi/problemset/task/${r}` : `https://leetcode.com/problems/${id}/`; };
const DOOCS = 'https://github.com/doocs/leetcode/blob/main/solution/';   // u = 1: the solution's address follows from the problem's number and name
const exu = (u, x) => u === 1 ? `${DOOCS}${two(Math.floor(x.n / 100))}00-${two(Math.floor(x.n / 100))}99/${String(x.n).padStart(4, '0')}.${encodeURIComponent(x.t)}/README_EN.md` : u.startsWith('y:') ? 'https://youtu.be/' + u.slice(2) : u.startsWith('d:') ? DOOCS + u.slice(2) + '/README_EN.md' : u;

/* ------------------------------------------------------------ dates: a study day ends at 4 am */
const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = n => String(n).padStart(2, '0');
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const iso = d => d.toISOString().slice(0, 10);
const add = (s, n) => { const d = toD(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const diff = (a, b) => Math.round((toD(b) - toD(a)) / 864e5);
const dow = s => toD(s).getUTCDay();
const studyDay = t => { const d = new Date(t - 4 * 36e5); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const today = () => studyDay(Date.now());
const minutes = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m < 240 ? m + 1440 : m; };
const long = s => { const d = toD(s); return `${DN[d.getUTCDay()]} ${d.getUTCDate()} ${MN[d.getUTCMonth()]}`; };
const short = s => { const d = toD(s); return `${DN[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${MN[d.getUTCMonth()].slice(0, 3)}`; };
const when = s => { const n = diff(today(), s); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : 'on ' + short(s); };
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(toD(s));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pl = (n, one, many) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many || one + 's'}`;
const hm = m => m % 60 === 0 && m >= 120 ? pl(m / 60, 'hour') : pl(m, 'minute');

/* ------------------------------------------------------------ saved progress */
// i problems, t ticks, q questions, m mocks, c checkpoints, h hours, v mock interviews, a companies, r Codeforces rounds, s settings
const MAPS = ['i', 't', 'q', 'm', 'c', 'h', 'v', 'a', 'r', 's'];
const blank = () => Object.fromEntries([['v', 1], ...MAPS.map(k => [k, {}])]);
function clean(raw) {
  const out = blank();
  if (!raw || typeof raw !== 'object') throw new Error('not a backup');
  let any = false;
  for (const m of MAPS) {
    const src = raw[m]; if (!src || typeof src !== 'object') continue; any = true;
    for (const [id, r] of Object.entries(src)) {
      if (id.length > 120 || ['__proto__', 'constructor', 'prototype'].includes(id) || !r || typeof r !== 'object') continue;
      const o = {};
      for (const [k, v] of Object.entries(r)) {
        if (!/^[a-zA-Z]\w{0,11}$/.test(k)) continue;
        if (typeof v === 'string') o[k] = v.slice(0, 8000);
        else if (typeof v === 'number' && isFinite(v) || typeof v === 'boolean') o[k] = v;
        else if (Array.isArray(v)) o[k] = v.filter(x => typeof x === 'string' && x.length < 40).slice(0, 60);
      }
      o.u = o.u > 0 && o.u < 4e12 ? Math.floor(o.u) : 1;
      if (m === 'i') { if (!['g', 'y', 'r', 'x', ''].includes(o.s ?? '')) o.s = ''; if (!isDate(o.d)) o.d = ''; o.k = (Array.isArray(o.k) ? o.k : []).filter(isDate); }
      if (m === 'r') { if ('n' in o) o.n = o.n === '' ? '' : clamp(Math.floor(+o.n) || 0, 0, 20); if ('d' in o && !isDate(o.d)) o.d = ''; if (![undefined, 'l', 'v'].includes(o.k)) o.k = 'v'; }
      out[m][id] = o;
    }
  }
  if (!any) throw new Error('not a backup');
  return out;
}
let S = blank(), canSave = true, clk = 0, store = null;
const stamp = () => clk = Math.max(Date.now(), clk + 1);      // never goes back, even if two devices' clocks disagree
const seenU = s => { for (const m of MAPS) for (const r of Object.values(s[m])) if (r.u > clk) clk = r.u; return s; };
const each = s => MAPS.flatMap(m => Object.entries(s[m]).map(([id, r]) => [m, id, r]));
function read(k = KEY) {
  const r = localStorage.getItem(k);
  if (!r) return blank();
  try { return seenU(clean(JSON.parse(r))); } catch (e) { localStorage.setItem(k + '.unreadable', r); return blank(); }
}
try { S = read(); localStorage.setItem(KEY + '.probe', '1'); localStorage.removeItem(KEY + '.probe'); } catch (e) { canSave = false; }
function save(quiet) {
  try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; }
  if (canSave && !LINK && !save.asked && navigator.storage?.persist) { save.asked = 1; navigator.storage.persist().catch(() => {}); }
  if (!quiet) store?.touch();
}
function put(map, id, patch) { const old = S[map][id]; S[map][id] = {...(old || {}), ...patch, u: stamp()}; save(); return old; }
const set = (k, d) => S.s[k]?.v ?? d;
const wiped = () => S.s.wipe?.v || 0;                          // everything up to here was deleted on purpose
function adopt(b, quiet) {                                    // take what's newer; quiet when it came from the account, which has it already
  let n = 0; seenU(b);
  if ((b.s.wipe?.v || 0) > wiped()) { S.s.wipe = b.s.wipe; n++; for (const [m, id, r] of each(S)) if (r.u <= wiped()) delete S[m][id]; }
  for (const [m, id, r] of each(b)) if (r.u > wiped() && r.u > (S[m][id]?.u || 0)) { S[m][id] = r; n++; }
  if (n) save(quiet); return n;
}
function merge(b) {                                           // a backup: same rule, but it may bring back what was deleted
  delete b.s.wipe; const w = wiped(); for (const [m, id, r] of each(b)) if (r.u <= w) b[m][id] = {...r, u: w + 2};
  return adopt(b);
}

/* ------------------------------------------------------------ results and re-solves */
const GAP = {r: [3, 7, 21], y: [7]}, GAPZ = {r: [7]};
const gaps = id => (I[id].k === 'z' ? GAPZ : GAP)[S.i[id]?.s] || [];
const st = id => S.i[id]?.s || '';
const solved = id => 'gyr'.includes(st(id) || '-');
const tk = id => !!S.t[id]?.v;
function dueOn(id) {                      // same rule as the guide; a late re-solve pushes the next one back
  const r = S.i[id]; if (!r || !r.d || !I[id]) return '';
  const g = gaps(id), k = r.k || [], n = k.length;
  if (n >= g.length) return '';
  const on = add(r.d, g[n]); if (!n) return on;
  const late = add(k[n - 1], g[n] - g[n - 1]);
  return on > late ? on : late;
}
const known = () => Object.keys(S.i).filter(id => I[id]);
const isRed = id => S.i[id]?.s === 'r' && (S.i[id].k || []).length < gaps(id).length;
const byDue = (a, b) => dueOn(a).localeCompare(dueOn(b)) || (S.i[a].s === 'r' ? 0 : 1) - (S.i[b].s === 'r' ? 0 : 1) || I[a].d.localeCompare(I[b].d);
const dueList = d => known().filter(id => { const x = dueOn(id); return x && x <= d; }).sort(byDue);
function redsFor(spec, date) {
  if (spec === '*weak') return known().filter(id => solved(id) && ((S.i[id].k || []).length + 3 * (S.i[id].f || 0)) > 0).sort((a, b) => ((S.i[b].k || []).length + 3 * (S.i[b].f || 0)) - ((S.i[a].k || []).length + 3 * (S.i[a].f || 0))).slice(0, 10);
  const w = D.wk[D.day[date].w], L = known().filter(isRed).sort((a, b) => S.i[a].d.localeCompare(S.i[b].d) || I[a].d.localeCompare(I[b].d));
  return L.filter(id => spec === '*all' ? true : spec === '*hard' ? I[id].v === 'H' : spec === '*twice' ? (S.i[id].f || 0) > 0 : spec === '*week' ? I[id].d >= w.a && I[id].d <= w.b : spec.includes(I[id].q || (I[id].p.length === 1 ? I[id].p : '?')));
}
const count = id => I[id].k !== 'm' && !I[id].o;
const ALL = Object.keys(I).filter(count);
const lateList = d => ALL.filter(id => I[id].d < d && !st(id)).sort((a, b) => I[a].d.localeCompare(I[b].d) || (I[a].n || 0) - (I[b].n || 0));

/* ------------------------------------------------------------ small pieces of interface */
const G = p => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = {g: G('M2 6.4 4.9 9.2 10 3'), y: G('M6 1.6v5.2M6 10.2v.1'), r: G('M2.7 2.7l6.6 6.6M9.3 2.7 2.7 9.3')};
const LAB = {g: 'Green: solved alone, in time', y: 'Yellow: needed a hint or more time', r: 'Red: needed the solution'};
const LEV = {E: 'Easy', M: 'Medium', H: 'Hard'};
const TOP = Object.fromEntries(D.top);
const ui = {hint: new Set(), les: new Set(), ans: new Set(), note: '', all: new Set(), open: new Set(), src: 'all', st: 'all', q: '', lq: '', quiz: null, co: '', pp: '', wipe: false};
const view = {name: 'tonight', arg: '', arg2: ''};
const marks = id => { const s = st(id);
  return `<div class="marks${s && s !== 'x' ? ' set' : ''}" role="group" aria-label="Result for ${esc(I[id].t)}">` + ['g', 'y', 'r'].map(c => `<button class="mk ${c}" data-a="mark" data-i="${esc(id)}" data-s="${c}" aria-pressed="${s === c}" aria-label="${LAB[c]}" title="${LAB[c]}"><i>${ICON[c]}</i></button>`).join('') + '</div>'; };
const mins = id => { const x = I[id]; return x.k === 'k' ? (x.v === 'H' ? 50 : x.v === 'M' ? 40 : 25) : x.k === 'z' ? (x.r < 1000 ? 20 : x.r < 1200 ? 30 : x.r < 1400 ? 35 : 50) : x.v === 'H' ? 35 : 25; };
function row(id, o = {}) {
  const x = I[id], r = S.i[id] || {}, s = r.s || '', key = (o.k || 'i') + ':' + id, open = ui.note === key, hint = ui.hint.has(key), due = dueOn(id), num = x.c || (x.n && x.k !== 'm' && x.k !== 'j' ? x.n : ''), blind = o.blind && !s;
  const again = due ? `Again ${when(due)}` : s !== 'x' && (r.k || []).length ? 'Solved again, done with it' : s === 'x' ? 'Skipped' : '';
  const ac = [];
  if (!blind) for (const [l, u] of x.x || []) ac.push(ext(exu(u, x), l, ` class="txt" aria-label="${esc(l)}: ${esc(x.t)}"`));
  if (x.h && !blind) ac.push(`<button class="txt" data-a="hint" data-i="${esc(key)}" aria-expanded="${hint}">${x.k === 'u' ? 'What it tests' : x.k === 'z' ? 'Tags' : 'Hint'}</button>`);
  ac.push(`<button class="txt" data-a="note" data-i="${esc(key)}" aria-expanded="${open}">${r.n ? 'Note, 1' : 'Note'}</button>`);
  if (o.start && !s && x.k !== 's') ac.push(`<a class="txt" href="${esc(url(id))}" target="_blank" rel="noopener" data-a="start" data-i="${esc(id)}" aria-label="Open ${esc(x.t)} and start ${mins(id)} minutes">Start<span class="mn">&nbsp;${mins(id)} min</span></a>`);
  return `<div class="it${s ? ' is-' + s : ''}${num ? '' : ' nn'}${x.c ? ' cf' : ''}" data-k="${esc(key)}"><span class="num">${num}</span><div class="ti">${num ? `<span class="num2">${num}</span>` : ''}${ext(url(id), esc(x.t))}${x.v === 'H' ? '<span class="tagw hard">hard</span>' : ''}${x.r && !o.nr ? `<span class="tagw">rated ${x.r}</span>` : ''}${x.dp ? '<span class="tagw">DP</span>' : ''}${x.s ? `<span class="tagw">${esc(x.s)}</span>` : ''}${again ? `<span class="agn">${again}</span>` : ''}</div><div class="ac">${ac.join('')}</div>${o.nomark ? '' : marks(id)}<div class="ex">${hint && x.h ? `<p class="hint">${esc(x.h[0].toUpperCase() + x.h.slice(1))}</p>` : ''}${open ? detail(id) : ''}</div></div>`;
}
function detail(id) {
  const x = I[id], r = S.i[id] || {}, bits = [x.o ? 'A spare, for an evening that ends early' : `Planned for ${short(x.d)}`, x.v ? LEV[x.v] : '', TOP[x.p]].filter(Boolean).join('. ') + '.';
  const hist = [r.m ? `Took ${pl(r.m, 'minute')}.` : '', (r.k || []).length ? `Solved again ${r.k.map(short).join(', ')}.` : '', r.f ? `Marked red again ${r.f === 1 ? 'once' : r.f + ' times'}.` : ''].filter(Boolean).join(' ');
  return `<div class="det"><label class="fld">What to remember<textarea class="inp" rows="2" data-a="text" data-m="i" data-i="${esc(id)}" data-f="n" placeholder="The step you missed, in your own words">${esc(r.n || '')}</textarea></label>
  <div class="row">${solved(id) ? `<label class="fld">Solved on<input class="inp" type="date" min="${FIRST}" max="${today()}" data-a="date" data-i="${esc(id)}" value="${esc(r.d || '')}"></label>` : ''}<button class="btn line" data-a="skip" data-i="${esc(id)}">${st(id) === 'x' ? 'Put it back' : 'Skip this one'}</button></div>
  <p class="meta">${esc(bits)}${hist ? ' ' + esc(hist) : ''}</p></div>`;
}
const list = (ids, o) => `<div class="list">${ids.map(id => row(id, o)).join('')}</div>`;
const tick = (id, h, c = '') => `<div class="tk${tk(id) ? ' ok' : ''}${c}" data-k="${esc(id)}"><input type="checkbox" id="k-${esc(id)}" data-a="tick" data-i="${esc(id)}"${tk(id) ? ' checked' : ''}><label for="k-${esc(id)}">${h}</label></div>`;
const lk = L => !L?.length ? '' : `<div class="lk">${[['Watch', u => /^y:|youtube\.com/.test(u)], ['Practise', u => /indiabix|leetcode\.com/.test(u)], ['Read', u => u[0] !== '#' && !/^y:|youtube\.com|indiabix|leetcode\.com/.test(u)], ['Open', u => u[0] === '#']].map(([n, f]) => { const a = L.filter(x => f(x[1])); return a.length ? `<p><b>${n}</b><span>${a.map(x => `<span>${ext(exu(x[1]), esc(x[0]))}${x[2] ? ` ${x[2]} min` : ''}</span>`).join('')}</span></p>` : ''; }).join('')}</div>`;
const legend = `<p class="key"><span><i class="g"></i>alone, in time</span><span><i class="y"></i>a hint or overtime</span><span><i class="r"></i>needed the solution</span></p>`;
/* ------------------------------------------------------------ lessons: one idea each, shown on the day it's needed */
const LS = D.ls, LI = Object.fromEntries(LS.map((l, i) => [l.id, i])), LD = {}, LG = [...new Set(LS.map(l => l.g))];
for (const l of LS) (LD[l.d + l.k] ??= []).push(l);
const got = l => tk('l/' + l.id), lsOf = (d, s) => s === 'j' && D.day[d]?.k !== 'learn' ? buildLs(d) : LD[d + s] || [];
/* a lesson for the project waits for the next evening of its week with time for the project */
function buildLs(d) {
  const L = D.day[d] ? inWeek(D.wk[D.day[d].w]) : [], J = L.filter(x => LD[x + 'j']); if (!J.length) return [];
  const P = L.filter(x => blocks(x).some(b => b.k === 'proj'));
  return J.flatMap(x => (P.find(y => y >= x) || P[P.length - 1]) === d ? LD[x + 'j'] : []);
}
const KW = {cpp: 'auto bool break case catch char class const constexpr continue default delete do double else enum explicit extern false float for friend if int long mutable new noexcept nullptr operator override private protected public return short signed sizeof static static_assert struct switch template this throw true try typename union unsigned using virtual void while',
  java: 'abstract boolean break case catch char class continue default do double else enum extends false final finally float for if implements import int instanceof interface long new null package private protected public record return static super switch synchronized this throw throws true try var void volatile while',
  py: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield',
  sql: 'add all alter and as asc begin between by case commit conflict constraint count create cross default delete desc distinct do drop else end exclude exists explain extension false filter first from full generated group having if ilike in index inner insert int interval into is join key left like limit max min not nothing null numeric offset on or order outer over partition primary range rank recursive references returning right rollback rows select set sum table text then to true union unique update using values view when where with within',
  bash: 'if then else fi for in do done while case esac function', html: 'const let function return new if else', yaml: ''};
const TOK = {c: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\b\d[\d'_.xXa-fA-F]*\b|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b([A-Za-z_]\w*)\b/g, h: /(#[^\n]*)|("{3}[\s\S]*?"{3}|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b([A-Za-z_]\w*)\b/gm, s: /(--[^\n]*)|('(?:''|[^'])*')|\b([A-Za-z_]\w*)\b/g};
function paint(code, lang) {               // comments, text and keywords in colour, one block for each line so that long ones wrap neatly
  const kw = new Set((KW[lang] || '').split(' ')), rx = {cpp: 'c', java: 'c', html: 'c', sql: 's'}[lang] || 'h'; let o = '', at = 0;
  const put = (t, c) => { o += t.split('\n').map(x => x && c ? `<i class="${c}">${esc(x)}</i>` : esc(x)).join('\n'); };
  for (const m of code.matchAll(TOK[rx])) { put(code.slice(at, m.index)); put(m[0], m[1] ? 'cm' : m[2] ? /^\d/.test(m[2]) ? '' : 'st' : kw.has(lang === 'sql' ? m[3].toLowerCase() : m[3]) ? 'kw' : ''); at = m.index + m[0].length; }
  put(code.slice(at)); const raw = code.split('\n');
  return o.split('\n').map((h, i) => `<span class="ln" style="--i:${raw[i].length - raw[i].trimStart().length}">${h || ' '}</span>`).join('');
}
const LN = {cpp: 'C++', java: 'Java', py: 'Python', sql: 'SQL', bash: 'Shell', html: 'HTML and JavaScript', yaml: 'YAML'};
const prose = L => { let o = '', ul = 0; for (const p of L) { const li = p.startsWith('- '); if (li !== !!ul) { o += li ? '<ul>' : '</ul>'; ul = +li; } o += li ? `<li>${md(p.slice(2))}</li>` : `<p>${md(p)}</p>`; } return o + (ul ? '</ul>' : ''); };
const lessonBody = l => `<div class="lb">${prose(l.b)}${l.c ? `<figure class="code"><figcaption>${LN[l.e]}</figcaption><button data-a="copy" data-i="l:${l.id}">Copy</button><pre tabindex="0" class="wr">${paint(l.c, l.e)}</pre></figure>` : ''}${l.q ? `<div class="chk"><h5>Check yourself</h5>${l.q.map(([q, a], j) => { const k = `l:${l.id}:${j}`, o = ui.ans.has(k); return `<div data-k="${k}"><p>${md(q)} <button class="txt" data-a="ans" data-i="${k}" aria-expanded="${o}">${o ? 'Hide' : 'Answer'}</button></p>${o ? `<p class="an">${md(a)}</p>` : ''}</div>`; }).join('')}</div>` : ''}${lk(l.x)}</div>`;
const aka = l => l.n ? ` <span class="tagw">${esc(l.n)}</span>` : '';
const gotIt = l => tick('l/' + l.id, 'I could explain this to someone', ' sl');
function lessonCard(l, bare) {      // bare: its name is already the heading above
  const o = ui.les.has(l.id), ok = got(l);
  return `<section class="ls${o ? ' open' : ''}${ok ? ' ok' : ''}" data-k="ls:${l.id}">${bare === true ? '' : `<h4><a href="#lessons-${l.id}">${esc(l.t)}</a>${aka(l)}</h4>`}${o || !ok ? `<p class="li">${md(l.i)}</p>` : ''}${o ? lessonBody(l) : ''}<div class="row"><button class="btn${o || ok ? ' line' : ''}" data-a="les" data-i="${l.id}" aria-expanded="${o}">${o ? 'Close the lesson' : `${ok ? 'Read it again' : 'Read the lesson'}, ${l.m} min`}</button>${gotIt(l)}</div></section>`;
}
const cards = (d, s) => lsOf(d, s).map(l => lessonCard(l)).join('');
/* small programs to write after a lesson: [task, what you type, what it prints, an answer in words, a solution] */
const RK = (l, j) => `w/${l.id}/${j}`, repsDone = l => (l.r || []).filter((_, j) => tk(RK(l, j))).length;
function reps(l, how) {
  if (!l.r) return '';
  return `<div class="dr"><h4>Write these yourself <span>${repsDone(l)} of ${l.r.length}</span></h4>${how ? '<p class="sub">One new file for each, in <code>C:\\placement\\basics</code>. Type what’s under “You type”, and compare what comes out.</p>' : ''}<ol>${l.r.map(([t, i, o, a, c], j) => {
    const k = RK(l, j), ok = tk(k), w = `w:${l.id}:${j}`, open = ui.ans.has(w);
    return `<li data-k="${k}">${tick(k, md(t))}${ok ? '' : `${i || o ? `<div class="io">${i ? `<div><b>You type</b><pre>${esc(i)}</pre></div>` : ''}${o ? `<div><b>It prints</b><pre>${esc(o)}</pre></div>` : ''}</div>` : ''}<button class="txt" data-a="ans" data-i="${w}" aria-expanded="${open}">${open ? 'Hide' : c ? 'Stuck? See one way to do it' : 'Answer'}</button>${open ? (a ? `<p class="an">${md(a)}</p>` : '') + (c ? `<div class="code"><pre tabindex="0" class="wr">${paint(c, 'cpp')}</pre></div>` : '') : ''}`}</li>`; }).join('')}</ol></div>`;
}
function again(ids, key, cap = 8) {
  const show = ui.all.has(key) || ids.length <= cap + 2 ? ids : ids.slice(0, cap);
  return `<div class="list">${show.map(id => { const r = S.i[id], n = (r.k || []).length, due = dueOn(id), late = due ? diff(due, today()) : 0;
    const say = r.s === 'g' || !due ? '' : late > 0 ? `${pl(late, 'day')} late` : late === 0 ? 'due today' : `due ${when(due)}`;
    return `<div class="ag" data-k="ag:${esc(id)}"><i class="cd ${r.s}" title="${LAB[r.s] || ''}"></i><div class="ti">${ext(url(id), esc(I[id].t))}<span class="tagw">${gaps(id).length > 1 ? `re-solve ${Math.min(n + 1, gaps(id).length)} of ${gaps(id).length}` : gaps(id).length ? 'one re-solve' : ''}${say ? ', ' + say : ''}</span></div><div class="row"><button class="btn line" data-a="again" data-i="${esc(id)}">Solved it</button><button class="btn bad" data-a="redo" data-i="${esc(id)}">Red again</button></div></div>`; }).join('')}</div>${ids.length > show.length ? `<p style="margin-top:10px"><button class="txt" data-a="all" data-i="${key}">Show all ${ids.length}</button></p>` : ''}`;
}

/* ------------------------------------------------------------ what happens when, on one day */
const T = (h, m = 0) => h * 60 + m;
const clock = m => { const x = m % 1440, h = Math.floor(x / 60), k = x % 60; return [`${h % 12 || 12}:${two(k)}`, h < 12 ? 'am' : 'pm']; };
const quarter = m => Math.ceil(m / 15) * 15;
const span = m => m < 60 ? [m, 'min'] : [Math.floor(m / 60) + ['', '¼', '½', '¾'][m % 60 / 15], m > 60 ? 'hours' : 'hour'];
const mockLen = m => D.mk[m].sg.reduce((s, x) => s + x[1], 0);
const THEORY = w => ({term: 'Theory', summer: 'Statistics and ML'}[w.k] || 'One subject');
const QUIET = ['exam', 'off', 'light'], FREE = /^(Off|Nothing tonight|Then sleep)/, COURSEWORK = /^(Course revision|Last classes)/;

/* the fixed points of the term: classes, papers, revision. Names and dates can be corrected on the year page */
const X = D.xm, nm = k => S.s['xn' + k]?.v || X.n[k], fill = t => t.replace(/\{(\w\w)\}/g, (_, k) => nm(k));
const hhmm = s => { const [h, m] = String(s).split(':').map(Number); return T(h, m); }, isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const fillH = t => md(t).replace(/\{(\w\w)\}/g, (_, k) => esc(nm(k)));
const allPapers = () => X.p.map(([id, c, d, a, z, k, open]) => { const o = S.s['xp' + id] || {}, at = isTime(o.at) ? o.at : a, from = hhmm(at); return {id, c, k, open, at, d: isDate(o.dt) ? o.dt : d, a: from, z: from + hhmm(z) - hhmm(a), off: !!o.gone}; });
const papers = () => allPapers().filter(p => !p.off), papersOn = d => papers().filter(p => p.d === d).sort((a, b) => a.a - b.a);
const inTerm = d => d >= X.t[0] && d <= X.t[1] && !X.o[d] && !(d >= '2027-03-08' && d <= '2027-03-15') && !set('hc');
const classes = d => inTerm(d) ? X.c[dow(d)] || [] : [];
const eight = d => classes(d)[0]?.[0] === '8:00';                         // is there a class at eight that morning?
const psAt = () => clamp(+set('ps', 1200) || 1200, 1080, 1320);           // when the evening starts after a day at PS
const ownOn = d => Object.entries(S.s).filter(([k, r]) => /^od/.test(k) && r.dt === d && r.v && !r.x).map(([k, r]) => [k, r.v]);
const canLight = d => D.day[d] && !['learn', 'pre', 'final', ...QUIET].includes(D.day[d].k) && !X.r[d], lightOn = d => !!set('lt' + d) && canLight(d);

/* the week's Codeforces round is on Saturday, unless you've picked another night for it */
const sunEnd = y => y.m === 'zs-data-science' ? T(24) : y.m ? T(17) + mockLen(y.m) : y.cb ? T(18, 15) : y.p?.m ? T(17) + y.p.m : T(18, 45);
function canPlay(w, n) {                  // can the round go on this night (0 is Sunday)?
  const y = D.day[add(w.a, (n + 6) % 7)];
  if (!w.z?.c || !y || ['learn', 'pre', ...QUIET].includes(y.k)) return false;
  if (y.k === 'work' && n && n < 6) return !y.p && psAt() <= T(20);
  return n === 6 || (n ? !y.m && (y.p?.m || 0) <= 120 : sunEnd(y) <= T(19, 15));
}
const nightOf = w => { const n = S.s['rn' + w.n]?.v, o = w.z?.c?.on ?? 6; return n >= 0 && n < 7 && canPlay(w, n) ? n : o; };
const roundDay = w => w.z?.c ? add(w.a, (nightOf(w) + 6) % 7) : '';
const movedTo = w => { const R = roundDay(w), n = R && dow(R); return n && n < 6 && w.k !== 'final' ? R : ''; };      // a weekday round sends that day's theory and set to Saturday
const second = d => { const w = D.wk[D.day[d].w]; return !!w.z?.c2 && dow(d) === 2 && d !== roundDay(w); };             // in summer, Tuesday has a round of its own

function blocks(date) {
  const y = D.day[date]; if (!y) return [];
  const w = D.wk[y.w], wd = dow(date), out = [], b = (a, z, k, o = {}) => { out.push({a, z, k, ...o}); };
  const p = y.p && ((y.p.i || []).length || (y.p.l || []).length) ? y.p : null, q = y.q, it = p?.i || [], pr = w.pr;
  const cf = (a, e, d = date) => { const x = D.day[d].z || {}; b(a, e, 'cf', {i: x.i || [], l: x.l || [], d}); };
  const theory = (a, e, d = date) => { const x = D.day[d].q; b(a, e, 'lines', {t: x.t || x.f || THEORY(w), sec: 'q', i: x.i, l: x.l, x: x.x, d}); };
  const end = () => { const L = out.map((x, i) => [x, i]).sort((m, n) => (m[0].a || (m[0].k === 'note' ? 9999 : 0)) - (n[0].a || (n[0].k === 'note' ? 9999 : 0)) || m[1] - n[1]).map(x => x[0]); L.filter(x => x.k === 'proj').forEach((x, i) => { x.more = i > 0; }); return less(L); };
  if (y.al || ownOn(date).length || X.o[date]) b(0, 0, 'also', {own: 1});
  const P = papersOn(date); for (const o of P) b(o.a, o.z, 'paper', {o, own: 1});
  // papers, revision, and one hour that keeps the habit going
  const V = X.r[date];
  if (V && y.k !== 'pre') {
    if (classes(date).length) b(X.e[wd][0], 0, 'class', {c: classes(date), own: 1});
    V.r.forEach(([a, z, t], j) => { if (!P.some(o => a < o.z && z > o.a)) b(a, z, 'rev', {t, j, own: 1}); });
    if (V.h) {
      const [a, n] = V.h, u = y.z ? 45 : 0, e = a + n - 15;      // Codeforces gets its share on the days with two hours
      if (u) cf(a, a + u);
      if (q && !COURSEWORK.test(q.l?.[0] || '')) theory(a + u, e);
      else if (y.r) b(a + u, e, 'reds', {t: p.l[0], sub: u ? '' : 'One hour in all, then back to the papers.'});
      else if (it.length) b(a + u, e, 'solve', {t: it.length === 1 ? 'One problem' : 'Problems', i: it});
      b(e, a + n, 'due');
    }
    if (V.n) b(0, 0, 'note', {t: V.n, own: 1});
    return end();
  }
  if (y.k === 'off') { b(0, 0, 'plain', {t: p.l[0]}); return end(); }
  if (y.k === 'light') { b(0, 0, 'plain', {t: p.l[0]}); if (date < '2027-12-26') b(0, 0, 'due'); return end(); }
  if (y.k === 'learn') {
    const L = lsOf(date, 'q'), add = (k, len, o) => b(0, 0, k, {len: len < 58 ? Math.max(5, Math.round(len / 5) * 5) : Math.round(len / 15) * 15, ...o}), read = c => lsOf(date, c).reduce((n, l) => n + l.m, 0);
    if (y.c != null) { add('check', 90, {body: y.cb}); add('lines', 30, {t: 'After the contest', sec: 'c', l: ['Solve the first problem you missed. Read its solution only after 25 minutes']}); }
    if (q) add('lines', q.m, {t: date === FIRST ? 'Set up, then watch' : 'Watch', sec: 'q', l: q.l, x: q.x, own_: 1});
    L.forEach((l, j) => add('lesson', l.m + (l.rm || 0), {id: l.id, how: !j}));
    if (it.length) add('solve', it.length * 25 + read('p'), {t: 'Solve on LeetCode', i: it});
    if (y.v) add('shop', y.v.m);
    if (y.z) { add('cf', (y.z.i || []).reduce((n, id) => n + mins(id) + 5, 0) + (y.z.l || []).length * 10 + read('z'), {i: y.z.i || [], l: y.z.l || [], d: date}); }
    if (y.b) add('cses', y.b.i.reduce((n, id) => n + mins(id), 0), {i: y.b.i});
    if (y.s) add('lines', 75, {t: y.s.f, sec: 's', l: y.s.l, x: y.s.x});
    if (pr && !y.np && (w.n !== 1 || date === '2026-12-28' || date === today() && pr.s.some((_, j) => !tk('p/1/' + j)))) add('proj', w.n === 1 ? 40 + read('j') : 45);      // GitHub is set up on the first Monday, and shows again only until it's done
    if (date > '2026-12-29') add('due', 30);
    add('lines', 15, {t: 'Before you stop', sec: 'e', l: y.e});
    return less(out);
  }
  // term: the day's classes, and what the gaps between them are for
  const C = classes(date), soon = eight(add(date, 1));
  if (C.length) { b(X.e[wd][0], 0, 'class', {c: C, own: 1}); (X.w[wd] || []).forEach(([a, z, t], j) => b(a, z, 'course', {t, j, own: 1})); }
  const R = roundDay(w), mv = movedTo(w), rd = date === R, m = w.z?.c?.m, m2 = w.z?.c2?.m, sat = wd === 6, summer = y.k === 'summer', work = y.k === 'work', half = y.h, r0 = T(20, 5);
  const start = work ? psAt() : C.length && X.e[wd][1] > T(17) ? X.e[wd][1] + 25 : T(17);
  const setLen = () => Math.max(45, Math.min(75, quarter((y.z?.i || []).reduce((s, id) => s + mins(id), 0))));
  if (lightOn(date)) {                    // a quiz, a late night at work, a wedding: only what keeps you moving
    let t = wd % 6 ? start : T(17);
    if (rd) { b(r0, r0 + m, 'round'); b(r0 + m + 5, r0 + m + 25, 'due'); b(r0 + m + 25, 0, 'stop', {t: 'That’s enough for today'}); return end(); }
    if (y.z && wd) { const n = setLen(); cf(t, t + n); t += n; }
    b(t, t + 30, 'due'); t += 30;
    if (wd === 0 && y.rv) { b(T(19), T(20), 'review'); t = T(20); }
    b(t, 0, 'stop', {t: 'That’s enough for today'}); return end();
  }
  const full = sat ? !!y.v : !!y.b || w.k === 'work' && !!y.co && y.c == null;      // a weekend day with nothing else in its way: not the ones just before exams, or around the ten-hour case
  const am = full && sat && y.v.m < 110;                                          // a long workshop takes the whole morning
  if (wd === 0) {
    if (y.co) b(T(8), T(10, 30), 'contest');
    const up = !!R && !rd && R < date, zi = y.z?.i || [];
    const u = up || zi.length ? quarter(T(11) + (up ? 60 : 0) + zi.reduce((s, id) => s + mins(id), 0)) : T(11);
    if (u > T(11)) b(T(11), u, 'ups', {i: zi, up});
    // the afternoon: a set from CSES, then the project. In summer the weekdays are full already, so it's yours
    const c = y.b ? quarter(y.b.i.reduce((s, id) => s + mins(id), 10)) : 0;
    if (summer) { if (c) b(u, u + c, 'cses', {i: y.b.i}); if (full) b(Math.max(T(13, 30), u + c), 0, 'stop', {t: y.m || y.cb ? 'The afternoon is yours, until five' : 'The afternoon is yours'}); }
    else { if (c) b(T(14), T(14) + c, 'cses', {i: y.b.i}); const five = y.m || y.cb || y.f || it.length || y.c != null; if (pr && full) b(T(14) + c, five ? T(16, 30) : T(17), 'proj'); if (!five && full) b(T(17), 0, 'stop', {t: rd ? 'A break, until the review at seven' : 'A break, until seven'}); }
    let z = T(17);
    if (y.m) { const a = y.m === 'zs-data-science' ? T(8, 30) : T(17); z = a + mockLen(y.m); b(a, z, 'mock', {m: y.m}); }
    else if (y.cb) { z = T(18, 15); b(T(17), z, 'check', {body: y.cb}); }
    else if (p?.m) { z = T(17) + p.m; b(T(17), z, 'pair', {t: p.t, u: p.u, i: it, m: p.m, sg: p.sg}); if (p.m <= 90 && !y.f) { b(z, z + 30, 'broke', {i: it}); z += 30; } }
    else if (it.length) { z = T(18, 45); b(T(17), z, 'solve', {t: p.t, i: it}); }
    if (y.f) { b(z, z + 60 + (p?.m ? 0 : 30), 'lines', {t: 'This evening', sec: 'f', l: [y.f], x: [y.fx]}); z += 60 + (p?.m ? 0 : 30); }
    if (y.c != null && !y.cb) { b(y.m ? z : Math.max(z, T(18, 30)), 0, 'check'); }
    let night = z;
    if (y.rv) { const a = Math.max(T(19), Math.ceil((z + 5) / 30) * 30); night = rd ? Math.min(a + 60, r0) : a + 60; b(a, night, 'review'); if (!rd && !soon) b(night, 0, 'stop', {t: 'The rest of tonight is yours'}); }
    if (rd) { const e = quarter(r0 + m + 5); b(r0, r0 + m, 'round'); b(e, e + 60, 'ups', {i: [], up: true}); b(e + 60, 0, 'stop', {t: 'Stop, and sleep'}); }
    if (soon) { const [, , t] = X.w[0][0], a = rd ? T(12, 45) : Math.max(X.w[0][0][0], quarter(night + 5)); b(a, a + 45, 'course', {t, j: 0, own: 1}); if (!rd) b(a + 45, 0, 'stop', {t: 'In bed by eleven. Your first class is at 8:00'}); }
    if (q?.l) b(z, 0, 'stop', {t: q.l[0]});
    return end();
  }
  const l0 = q?.l?.[0] || '', free = FREE.test(l0), n = it.length;
  if (y.k === 'final') final_(); else if (sat) saturday(); else weekday();
  return end();

  function final_() {                     // the last week: mornings and afternoons, evenings off
    if (y.v) b(T(9, 30), T(9, 30) + y.v.m, 'shop');
    if (y.z) cf(T(11, 15), T(13));
    if (q) theory(T(15), T(16, 15));
    if (n) b(T(16, 30), T(16, 30) + quarter(n * 25), 'solve', {t: p.t || (n === 1 ? 'One easy one' : 'Two easy ones'), i: it});
    const t = T(16, 30) + (n ? quarter(n * 25) : 0);
    if (fair(date).length > 2) b(t, t + 15, 'say');
    b(t + 15, t + 45, 'due');
    if (rd) { b(r0, r0 + m, 'round'); b(r0 + m + 15, 0, 'stop', {t: 'In bed by eleven'}); } else b(t + 45, 0, 'stop', {t: 'The evening is yours'});
  }
  function weekday() {
    const late = start > T(17) && !work, pre = y.k === 'pre', early = soon && !work;      // a late last class; the days just before papers; a class at eight tomorrow
    const limit = early ? T(24) : work ? start + 270 : T(25);
    const V1 = pre ? (V?.r || []).filter(x => x[0] < T(17)) : [];                         // no classes left: revision takes the daytime
    let t = Math.max(start, ...V1.map(x => x[1] + 30)); const go = (len, k, o) => { b(t, t + len, k, o); t += len; };
    const dinner = () => { b(t, 0, 'stop', {t: 'Dinner'}); t += 35; };
    const talk = () => { if (fair(date).length > 2) go(10, 'say'); };
    if (summer) {
      if (pr) b(T(10, 30), T(13), 'proj');
      if (y.s) b(T(14), T(15, 30), 'lines', {t: y.s.f || 'CS core', sec: 's', i: y.s.i, l: y.s.l, x: y.s.x, d: date});
    }
    if (pre) {                            // problems until eight or so, then your courses
      if (y.z) { const s = Math.max(30, quarter(y.z.i.reduce((s, id) => s + mins(id), 0))); cf(t, t + s); t += s; }
      if (y.m) { go(mockLen(y.m), 'mock', {m: y.m}); go(30, 'plain', {t: 'Upsolve it', sub: 'Read the solution to anything you missed, close it, and write it from a blank file.'}); }
      else if (p?.m) { go(p.m, 'pair', {t: p.t, u: p.u, i: it, m: p.m, sg: p.sg}); go(30, 'broke', {i: it}); }
      else if (n) { const h = n > 2 ? n - 2 : n; go(quarter(h * 35), 'solve', {t: p.t || (n === 1 ? 'One problem' : 'Problems'), i: it.slice(0, h)}); if (n > h) go(60, 'clock', {i: it.slice(h)}); }
      if (q && !COURSEWORK.test(l0)) { theory(t, t + 45); t += 45; }
      go(15, 'due'); if (V1.length < (V?.r || []).length) dinner();
      (V?.r || []).forEach(([a, z, x], j) => { const day = a < T(17), s = day ? a : Math.max(a, t), e = day ? z : Math.max(z, s + 60); b(s, e, 'rev', {t: x, j, own: 1}); if (!day) t = e; });
      b(t, 0, 'stop', {t: early ? 'Stop, and sleep. Tomorrow starts at 8:00' : t < T(21) ? 'The rest of tonight is yours' : 'Stop, and sleep'}); return;
    }
    if (rd) {                             // the round starts at 8:05, so everything before it is shorter
      if (!work) {
        const e = T(19, 35);
        if (p?.m) { go(p.m, 'pair', {t: p.t, u: p.u, i: it, m: p.m, sg: p.sg}); if (t < T(19, 20)) b(Math.max(t, Math.min(t + 15, T(18, 50))), e, 'broke', {i: it}); }
        else if (y.r) b(t, e, 'reds', {t: p.l[0]});
        else if (n > 2 && !late) { b(t, t + 105, 'solve', {t: p.t || 'Problems', i: it.slice(0, n - 2)}); b(T(18, 50), e, 'clock', {i: it.slice(n - 2)}); }
        else if (n) b(t, e, 'solve', {t: p.t || (n === 1 ? 'One problem' : 'Problems'), i: it});
        else if (p) b(t, e, 'lines', {t: p.t || 'Problems', sec: 'p', l: p.l, x: p.x});
        t = Math.max(t, e); b(t, r0, 'stop', {t: 'Dinner'});
      }
      b(r0, r0 + m, 'round'); t = quarter(r0 + m + 5); go(work ? 20 : 30, 'due');
      const s = !pr || work || late || early ? 0 : Math.min(75, limit - t);
      if (s >= 30) go(s, 'proj');
      b(t, 0, 'stop', {t: `Stop. What’s left waits for ${wd === 5 ? 'tomorrow' : 'Saturday'}`}); return;
    }
    if (y.m) {                            // a mock at five, while the head is fresh
      go(mockLen(y.m), 'mock', {m: y.m}); b(t, Math.max(t + 45, T(20, 15)), 'plain', {t: 'Upsolve it', sub: 'Read the solution to anything you missed, close it, and write it from a blank file.'});
      t = Math.max(t + 45, T(20, 15)); dinner(); if (y.z) { const s = setLen(); cf(t, t + s); t += s; }
      talk(); if (q && !free) { const s = Math.min(75, limit - 30 - t); theory(t, t + s); t += s; } go(30, 'due');
      b(t, 0, 'stop', {t: 'Stop for tonight'}); return;
    }
    // Codeforces first, whatever else is on
    const two = second(date);
    if (two) { b(t, t + m2, 'round', {two: 1}); t = quarter(t + m2 + 5); dinner(); }
    else if (y.z) { const s = summer ? 90 : work ? 60 : late ? 60 : Math.max(60, setLen()); cf(t, t + s); t += s; }
    if (work) {
      const ps = pr && !p && wd !== 1 && wd !== 3;
      if (p?.m) { go(p.m, 'pair', {t: p.t, u: p.u, i: it, m: p.m, sg: p.sg}); go(30, 'broke', {i: it}); }
      else if (y.r) go(75, 'reds', {t: p.l[0]});
      else if (n) go(105, 'solve', {t: p.t || 'Problems', i: it});
      else if (p) go(90, 'lines', {t: p.t || 'Problems', sec: 'p', l: p.l, x: p.x});
      if (q && !free) { const s = p ? 45 : ps ? 60 : 75; theory(t, t + s); t += s; }
      if (!(p?.m && wd === 5)) talk();
      if (ps) go(q ? 80 : 90, 'proj');
      go(20, 'due'); b(t, 0, 'stop', {t: wd === 5 ? 'That’s the working week. Sleep' : 'Stop. Work is in the morning'}); return;
    }
    if (p?.m) { go(p.m, 'pair', {t: p.t, u: p.u, i: it, m: p.m, sg: p.sg}); if (!two) dinner(); go(45, 'broke', {i: it}); }
    else if (y.r) { go(120, 'reds', {t: p.l[0]}); if (!two) dinner(); }
    else if (n) {
      const h = two ? n : summer ? Math.min(2, n) : late ? Math.min(2, n) : n > 2 ? n - 2 : n;
      go(summer ? two ? n * 45 : 105 : Math.max(45, quarter(h * (n > 2 ? 35 : 40))), 'solve', {t: p.t || (n === 1 ? 'One problem' : 'Problems'), i: it.slice(0, h)});
      if (!two) dinner();
      if (n > h) go(summer ? (n - h) * 45 : quarter((n - h) * 36), 'clock', {i: it.slice(h)});
    } else if (p) { go(105, 'lines', {t: p.t || 'Problems', sec: 'p', l: p.l, x: p.x}); if (!two) dinner(); } else if (!two) dinner();
    talk();
    if (q && !free) { const s = Math.min(75, limit - 20 - t); theory(t, t + s); t += s; }
    const last = summer ? 45 : 45, room = limit - t - last, s = !pr || early || late ? 0 : Math.floor(Math.min(summer ? n > 2 || two ? 60 : 90 : 75, room) / 15) * 15;
    if (s >= 30) go(s, 'proj');
    go(Math.max(15, Math.min(last, limit - t)), 'due');
    b(t, 0, 'stop', {t: early ? 'Stop, and sleep. Tomorrow starts at 8:00' : `Stop. What’s left waits for ${wd === 5 ? 'tomorrow' : 'Saturday'}`});
  }
  function saturday() {
    const dinner = rd ? T(19, 35) : T(20, 15);
    if (y.v) b(T(10), T(10) + y.v.m, 'shop');
    if (summer) {
      if (mv) { if (D.day[mv].q) theory(T(11, 45), T(13), mv); } else if (pr && am) b(T(11, 45), T(13), 'proj');
      if (y.s) b(T(14), T(15, 30), 'lines', {t: y.s.f || 'CS core', sec: 's', i: y.s.i, l: y.s.l, x: y.s.x, d: date});
      if (mv) { if (D.day[mv].z) cf(T(15, 45), T(16, 45), mv); } else b(T(15, 45), T(16, 45), 'catch');
    } else if (rd) {
      if (pr && am) b(T(11, 45), T(13, 15), 'proj');
      if (q && !free) theory(T(14), T(15, 30));
      if (full) b(q && !free ? T(15, 30) : T(14), T(16, 15), 'catch'); else if (pr) b(q && !free ? T(15, 30) : T(14), T(16, 15), 'proj');
    } else if (mv) { if (pr && am) b(T(11, 45), T(13, 15), 'proj'); if (D.day[mv].q) theory(T(14, 30), T(15, 45), mv); if (D.day[mv].z) cf(T(15, 45), T(16, 45), mv); }
    else if (full) { if (pr && am) b(T(11, 45), T(13, 15), 'proj'); b(T(14, 30), T(15, 30), 'catch'); }
    // five to dinner. On a round night it all ends 40 minutes sooner
    const early = rd && !summer, a0 = early ? T(16, 20) : T(17); let set = y.z && !rd;
    if (y.m) { const e = T(17) + mockLen(y.m); b(T(17), e, 'mock', {m: y.m}); b(e, T(20, 15), 'plain', {t: 'Upsolve it', sub: 'Read the solution to anything you missed, close it, and write it from a blank file.'}); }
    else if (y.r) b(a0, dinner, 'reds', {t: p.l[0]});
    else if (n) {
      const cut = half ? n : n > 2 ? n - 2 : n === 2 ? 1 : n;
      b(a0, half ? T(19) : a0 + 105, 'solve', {t: p.t || (n === 1 ? 'One problem' : 'Problems'), i: it.slice(0, cut)});
      if (cut < n) b(rd ? (early ? T(18, 20) : T(18, 50)) : T(19), dinner, 'clock', {i: it.slice(cut)});
      else if (set && !half) { cf(T(19), T(20)); set = false; }
    } else if (p) b(a0, dinner, 'lines', {t: p.t || 'Problems', sec: 'p', l: p.l, x: p.x});
    const tomorrow = D.day[add(date, 1)]?.co;
    if (half) {
      if (rd) { const e = quarter(r0 + m + 5); b(T(19, 5), dinner, 'due'); b(dinner, r0, 'stop', {t: 'Dinner'}); b(r0, r0 + m, 'round'); b(e, 0, 'stop', {t: 'Stop. Tomorrow’s contest starts at 8:00 am'}); }
      else { b(T(19, 15), T(20, 15), 'due'); b(T(20, 15), 0, 'stop', {t: 'The rest of today is yours'}); }
      return;
    }
    b(dinner, rd ? r0 : T(20, 50), 'stop', {t: 'Dinner'});
    if (rd) { const e = quarter(r0 + m + 5); b(r0, r0 + m, 'round'); b(e, Math.min(e + 60, T(24)), 'due'); b(Math.min(e + 60, T(24)), 0, 'stop', {t: tomorrow ? 'Stop. Tomorrow’s contest starts at 8:00 am' : 'Stop for tonight'}); return; }
    if (fair(date).length > 2) b(T(20, 50), T(21), 'say'); else out[out.length - 1].z = T(21);
    if (l0 === 'Off') { b(T(21), T(22), 'due'); b(T(22), 0, 'stop', {t: y.r === '*weak' ? 'Stop, and sleep' : 'The rest of tonight is yours'}); return; }
    let t = T(21);
    if (set) { const e = t + setLen(); cf(t, e); t = e; }
    if (q && !free) { const e = set ? t + 75 : T(22, 30); theory(t, e); t = e; }
    if (!pr) { b(quarter(t + 5), quarter(t + 5) + 45, 'due'); b(T(24), 0, 'stop', {t: 'In bed by midnight'}); return; }
    const a = set || free || !q ? t : T(22, 45), z = T(23, 30);
    if (z - a >= 30) b(a, z, 'proj'); b(z, T(24), 'due');
    b(T(24), 0, 'stop', {t: tomorrow ? 'Stop at midnight. The contest starts at 8:00 am' : 'Stop at midnight'});
  }
}
/* each lesson goes with the first block of its part of the day */
const SEC = b => b.k === 'shop' ? 'v' : b.k === 'cf' ? 'z' : b.k === 'lines' ? b.own_ ? '' : b.sec : ['solve', 'pair', 'reds'].includes(b.k) ? 'p' : b.k === 'proj' ? 'j' : '';
function less(B) { const seen = new Set(); for (const b of B) { const s = SEC(b), k = s + (b.d || ''); if (s && !seen.has(k)) { seen.add(k); b.ls = s; } } return B; }
/* what counts towards a day: [the day it was planned for, which part]. A weekday round moves two parts to Saturday */
function parts(date) {
  const y = D.day[date], w = D.wk[y.w], mv = movedTo(w), o = [];
  if (lightOn(date)) return y.z && dow(date) ? [[date, 'z']] : [];
  for (const s of ['v', 'p', 'q', 's', 'z', 'b']) if (y[s] && !(date === mv && (s === 'q' || s === 'z'))) o.push([date, s]);
  if (mv && dow(date) === 6) for (const s of ['q', 'z']) if (D.day[mv][s]) o.push([mv, s]);
  return o;
}
function tally(date) {
  const y = D.day[date]; let n = 0, d = 0; if (!y) return [0, 0];
  const w = D.wk[y.w], c = ok => { n++; if (ok) d++; };
  for (const [src, s] of parts(date)) { const x = D.day[src][s]; for (const l of lsOf(src, s)) { c(got(l)); (l.r || []).forEach((_, j) => c(tk(RK(l, j)))); }
    for (const id of x.i || []) if (st(id) !== 'x') c(solved(id));
    if ((s === 'z' || !QUIET.includes(y.k)) && !(s === 'p' && y.r) && !(s === 'q' && (FREE.test(x.l?.[0] || '') || COURSEWORK.test(x.l?.[0] || '')))) (x.l || []).forEach((_, j) => c(tk(`${src}/${s}/${j}`))); }
  for (const l of lsOf(date, 'j')) c(got(l));
  (y.al || []).forEach((_, j) => c(tk(`${date}/a/${j}`))); ownOn(date).forEach(([k]) => c(tk(`${date}/a/${k}`)));
  (X.r[date]?.r || []).forEach((_, j) => c(tk(`${date}/x/${j}`)));
  if (classes(date).length) (X.w[dow(date)] || []).forEach((_, j) => c(tk(`${date}/k/${j}`))); if (!dow(date) && eight(add(date, 1))) c(tk(date + '/k/0'));
  if (second(date)) c(played(w, 1));
  if (lightOn(date)) { if (date === roundDay(w)) c(played(w)); if (y.rv && !dow(date)) c(tk(date + '/rv')); return [d, n]; }
  (y.e || []).forEach((_, j) => c(tk(`${date}/e/${j}`)));
  if (y.co) c(tk(date + '/co')); if (y.m) c(S.m[y.m]?.r); if (y.f) c(tk(date + '/f/0')); if (y.rv) c(tk(date + '/rv')); if (y.c != null) c(S.c['c' + y.c]?.r);
  if (date === roundDay(w)) c(played(w)); if (w.z?.c && date === w.b && roundDay(w) < date) c(tk(`r/${w.n}/up`));
  if (hasSay(date)) c(tk(date + '/say'));
  return [d, n];
}
const extra = s => s.startsWith('**Extra');       // nice to have: never counted, never carried over
const stepIds = w => w.pr ? [...w.pr.s.flatMap((s, j) => extra(s) ? [] : `p/${w.n}/${j}`), `p/${w.n}/d`] : [];
const inWeek = w => { const o = []; for (let d = w.a; d <= w.b; d = add(d, 1)) o.push(d); return o; };
function weekFill(w) { let d = 0, n = 0; for (const x of inWeek(w)) { const [a, b] = tally(x); d += a; n += b; } for (const s of stepIds(w)) { n++; if (tk(s)) d++; } return n ? d / n : 0; }
const weekOf = d => D.wk[D.day[clampDay(d)].w];
const clampDay = d => d < FIRST ? FIRST : d > LAST ? LAST : d;
const weekNo = d => clamp(Math.floor(diff('2026-12-21', clampDay(d)) / 7), 0, 52);

const lateLs = t => LS.filter(l => l.d < t && !got(l));
const lateReps = t => LS.filter(l => l.r && l.d < t && repsDone(l) < l.r.length);
const late = t => { const w = D.wk[D.day[t].w], mv = movedTo(w), held = mv && dow(t) ? D.day[mv].z?.i || [] : []; return lateList(t).filter(id => !held.includes(id)); };      // not what a weekday round moved to Saturday

/* ------------------------------------------------------------ the blocks themselves */
const PN = {f: 'Football platform', d: 'Your own database', r: 'Cache research', c: 'AI data analyst', g: 'GitHub', a: 'All four projects'};
const hh = h => h < 1 ? `${Math.max(5, Math.round(h * 12) * 5)} min` : (x => `${Math.floor(x)}${x % 1 ? '½' : ''} ${x > 1 ? 'hours' : 'hour'}`)(Math.round(h * 2) / 2);
/* which steps fall on which day: a step needs so many hours, and a day has so many minutes for the project */
function projDays(w) {
  const H = w.pr?.h; if (!H) return null;
  const days = inWeek(w).map(d => [d, blocks(d).reduce((n, b) => n + (b.k === 'proj' ? b.len || (b.z ? b.z - b.a : 60) : 0), 0)]).filter(x => x[1]), all = days.reduce((n, x) => n + x[1], 0), sum = H.reduce((n, h) => n + h, 0);
  if (!all) return null;
  const o = {}, at = []; let a = 0, t = 0; for (const h of H) { at.push([a, a += h / sum * all]); }
  for (const [d, m] of days) { o[d] = at.flatMap(([f, z], j) => Math.min(z, t + m) - Math.max(f, t) >= Math.min(20, (z - f) / 2, m / 2) ? [j] : []); t += m; }
  return o;
}
const PG = {g: 'f', a: 'c'};
function openSteps(w) {        // boxes left over from earlier weeks of the same project
  const o = []; for (const x of D.wk) { if (x.n >= w.n || !x.pr || x.b >= today() || x.pr.p !== w.pr.p) continue; x.pr.s.forEach((s, j) => { if (!extra(s) && !tk(`p/${x.n}/${j}`)) o.push([x, s, j]); }); }
  return o;
}
const step1 = (w, j, note = '') => tick(`p/${w.n}/${j}`, `${md(w.pr.s[j])}${w.pr.h || note ? `<span class="hrs">${(t => t[0].toUpperCase() + t.slice(1))([w.pr.h ? hh(w.pr.h[j]) : '', note].filter(Boolean).join(', '))}</span>` : ''}`) + lk(w.pr.x?.[j]);
const doneWhen = w => tick(`p/${w.n}/d`, `<b>Done when:</b> ${md(lower(w.pr.d))}`);
function stepsHtml(w, date) {
  const old = date ? openSteps(w) : [], more = old.length > 2 ? `<p class="sm mut" style="margin-top:8px">${pl(old.length - 2, 'older step')} still open on the ${ext('#projects-' + (PG[w.pr.p] || w.pr.p), 'project page')}.</p>` : '';
  const from = old.slice(0, 2).map(([x, s, j]) => step1(x, j, `left from week ${x.n}`)).join(''), P = date ? projDays(w) : null, mine = P?.[date];
  if (!mine) return `<div class="tks">${from}${w.pr.s.map((_, j) => step1(w, j)).join('')}${doneWhen(w)}</div>${more}`;
  const D_ = Object.keys(P), last = j => D_.filter(d => P[d].includes(j)).pop(), open = j => !extra(w.pr.s[j]) && !tk(`p/${w.n}/${j}`), all = w.pr.s.map((_, j) => j);
  const left = date === today() ? all.filter(j => !mine.includes(j) && last(j) < date && open(j)) : [], rest = all.filter(j => !mine.includes(j) && !left.includes(j)), end = date === D_[D_.length - 1];
  const next = date === today() && !left.length && !mine.some(open) ? rest.find(open) : undefined;
  return `<div class="tks">${from}${left.map(j => step1(w, j, `left from ${DN[dow(last(j))]}`)).join('')}${mine.map(j => step1(w, j, last(j) > date ? `carries on until ${DN[dow(last(j))]}` : '')).join('')}${end ? doneWhen(w) : ''}</div>${next !== undefined ? `<p class="sub" style="margin-top:8px">Ahead already? Next: ${md(lower(w.pr.s[next]))}.</p>` : ''}${more}${rest.length || !end ? `<details class="wkr" data-k="wkr"><summary>The whole week, ${pl(w.pr.s.length, 'step')}</summary><div class="tks">${rest.map(j => step1(w, j, last(j) ? DN[dow(last(j))] : '')).join('')}${end ? '' : doneWhen(w)}</div></details>` : ''}`;
}
const KEEPCAP = /^(Saturday|Friday|Postgres|Python|React|Kafka|Docker|OOP|C\+\+|StatsBomb|DSA|JWT|Nielsen|Tata|Visa|Euclid|Pairs of|I )/;
const lower = s => KEEPCAP.test(s) || /^[A-Z][A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
function mockCard(id, o = {}) {
  const m = D.mk[id], r = S.m[id] || {}, open = r.o || r.r || m.d < today() || o.show;
  const body = open ? m.b : m.b.replace(/\[LeetCode (\d+)\]\([^)]+\)/g, 'LeetCode $1');
  return `<div class="mock" data-k="mock:${id}"><p>${md(body)}</p><p><b>Pass:</b> ${esc(m.ok)}.</p>
  <div class="row">${m.sg.map((s, j) => `<button class="btn${j ? ' line' : ''}" data-a="mstart" data-i="${id}" data-j="${j}">${m.sg.length > 1 ? esc(s[0]) + ', ' : 'Start '}${hm(s[1])}</button>`).join('')}</div>
  ${!open ? '<p class="sm mut">The problem links open when you start the clock. Use a plain editor and leave your phone in another room.</p>' : m.i.length ? `<div>${legend}${list(m.i, {k: 'm', blind: !r.r})}</div>` : ''}
  ${m.pl ? `<details class="fold"><summary>The ten hours, hour by hour</summary><ul class="pl" style="list-style:none;padding:0;margin-left:0">${m.pl.map(x => `<li><b>${x[0]}</b><span>${esc(x[1])}</span></li>`).join('')}</ul><p class="sm mut">Then defend it for an hour with a friend.</p></details>` : ''}
  <div class="res"><div class="row" role="group" aria-label="Mock result"><button class="btn line${r.r === 'pass' ? ' on' : ''}" data-a="mres" data-i="${id}" data-s="pass" aria-pressed="${r.r === 'pass'}">Passed</button><button class="btn line${r.r === 'miss' ? ' on' : ''}" data-a="mres" data-i="${id}" data-s="miss" aria-pressed="${r.r === 'miss'}">Missed</button></div><input class="inp" aria-label="Score" placeholder="Score, e.g. 2 of 3" data-a="text" data-m="m" data-i="${id}" data-f="sc" value="${esc(r.sc || '')}">${r.r ? `<textarea class="inp" rows="2" aria-label="What went wrong" placeholder="What went wrong, in a line" data-a="text" data-m="m" data-i="${id}" data-f="n">${esc(r.n || '')}</textarea>` : ''}</div></div>`;
}
function checkBtns(i) { const r = S.c['c' + i]?.r;
  return `<div class="row" role="group" aria-label="Checkpoint result"><button class="btn line${r === 'pass' ? ' on' : ''}" data-a="cres" data-i="${i}" data-s="pass" aria-pressed="${r === 'pass'}">Passed</button><button class="btn line${r === 'miss' ? ' on' : ''}" data-a="cres" data-i="${i}" data-s="miss" aria-pressed="${r === 'miss'}">Missed</button></div>`; }
/* three questions a day from what's been covered so far: the ones that went badly first, then new ones, then the oldest */
const BANK = D.qg.flatMap(g => g.q.map((q, j) => ({k: `${g.id}-${j}`, g, j, u: g.u[j]})));
const fair = d => BANK.filter(x => x.u <= d);
const hasSay = d => { const y = D.day[d]; return dow(d) !== 0 && !y.h && !['learn', 'pre', ...QUIET].includes(y.k) && !lightOn(d) && d !== roundDay(D.wk[y.w]) && !(y.k === 'work' && y.p?.m && dow(d) === 5) && fair(d).length > 2; };
const mix = (d, k) => { let h = 7; for (const c of d + k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function picks(d) {                       // once you answer one, the three stay put for the day
  const kept = S.s.say?.d === d && typeof S.s.say.v === 'string' ? S.s.say.v.split(' ').map(k => BANK.find(x => x.k === k)).filter(Boolean) : []; if (kept.length) return kept;
  const L = fair(d).map(x => { const r = S.q[x.k] || {}; return {x, n: !r.r ? 1 : r.d === d ? -1 : r.r === 'again' ? 0 : 2, d: r.d || '', h: mix(d, x.k)}; }).sort((a, b) => a.n - b.n || (a.n > 1 ? a.d.localeCompare(b.d) : 0) || a.h - b.h);
  const o = L.filter(x => x.n < 0), g = new Set(o.map(x => x.x.g.id));
  for (const same of [false, true]) for (const x of L) if (o.length < 3 && !o.includes(x) && (same || !g.has(x.x.g.id))) { o.push(x); g.add(x.x.g.id); }
  return o.map(x => x.x);
}
const answer = (g, j) => `<div class="ans"><p>${md(g.a[j])}</p>${lk(g.x[j])}</div>`;
function sayBlock(date) {
  const t = today(), head = '<h3>Three questions aloud</h3>';
  if (date !== t) return `${head}<p class="sub">${date < t ? (tk(date + '/say') ? 'Done.' : 'Not marked that day.') : 'From everything you’ve covered by then, chosen on the day. Whatever went badly comes back first.'}</p>`;
  return `${head}<p class="sub">A minute each, out loud, then check yourself. If you had to think, it comes back tomorrow.</p><ul class="says">${picks(t).map(({k, g, j}) => { const r = S.q[k]?.d === t ? S.q[k].r : '', o = ui.ans.has(k); return `<li data-k="s:${k}"><p>${md(g.q[j])} <a class="tagw" href="#interviews-say-${g.id}">${esc(g.t)}</a></p><div class="row"><button class="btn line${r === 'ok' ? ' on' : ''}" data-a="qres" data-i="${k}" data-s="ok" aria-pressed="${r === 'ok'}">Clear</button><button class="btn line${r === 'again' ? ' on' : ''}" data-a="qres" data-i="${k}" data-s="again" aria-pressed="${r === 'again'}">Had to think</button><button class="txt" data-a="ans" data-i="${k}" aria-expanded="${o}">${o ? 'Hide' : 'Answer'}</button></div>${o ? answer(g, j) : ''}</li>`; }).join('')}</ul>`;
}
function dueBlock(date, b, w) {
  const t = today(), show = date === t, y = D.day[date], up = y.r ? redsFor(y.r, date) : [], ids = show ? dueList(t).filter(id => !up.includes(id)) : date > t ? known().filter(id => dueOn(id) === date).sort(byDue) : [];
  const next = known().map(dueOn).filter(d => d > t).sort()[0], nn = next ? known().filter(id => dueOn(id) === next).length : 0;
  let h = '';
  if (ids.length) h = again(ids, 'due');
  else h = `<p class="sub">${date < t ? 'Whatever was still due then is on today’s page.' : show ? 'Nothing is due.' + (next ? ` Next up: ${pl(nn, 'problem')} ${when(next)}.` : ' Yellows and reds come back here on their own.') : 'Nothing is due then yet.'}</p>`;
  if (date >= '2027-08-01' && dow(date) === 6 && w.k === 'work') h += `<p class="sub" style="margin-top:10px">Then any <a href="#interviews-companies">applications</a> that are open.</p>`;
  return `<h3>Solve again${ids.length ? `, ${ids.length} due` : ''}</h3>${h}`;
}
const hrs = m => m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : pl(m / 60, 'hour');
const RC = (w, two) => two ? w.z.c2 : w.z.c, rec = (w, two) => S.r['w' + w.n + (two ? 'b' : '')] || {}, played = (w, two) => rec(w, two).n !== undefined && rec(w, two).n !== '';
const cUrl = (w, two) => 'https://codeforces.com/contest/' + RC(w, two).i;
const nights = w => `<div class="seg" role="group" aria-label="Night of the round in week ${w.n}">${[1, 2, 3, 4, 5, 6, 0].filter(n => canPlay(w, n)).map(n => `<button data-a="night" data-i="${w.n}" data-s="${n}" aria-pressed="${nightOf(w) === n}" aria-label="${DN[n]}">${DN[n].slice(0, 3)}</button>`).join('')}</div>`;
const liveNote = d => d < '2027-01-18' ? '' : `<b>Is there a live one this week?</b> Look at the ${ext('https://codeforces.com/contests', 'contest list')} for a ${d < '2027-03-01' ? 'Div. 3 or Div. 4' : 'round you’re rated for'}, and move this to its night. `;
function roundLog(w, two) {
  const r = rec(w, two), id = 'w' + w.n + (two ? 'b' : ''), done = played(w, two);
  return `<div class="rlog"><div class="row"><span class="sm mut" id="sv${id}">Solved</span><div class="seg num" role="group" aria-labelledby="sv${id}">${[0, 1, 2, 3, 4, 5, 6, 7].map(n => `<button data-a="rset" data-i="${id}" data-f="n" data-s="${n}" aria-pressed="${done && +r.n === n}">${n}</button>`).join('')}</div></div>
  ${done ? `<div class="row"><div class="seg" role="group" aria-label="Kind of round">${[['v', 'Past contest'], ['l', 'Live and rated']].map(([k, n]) => `<button data-a="rset" data-i="${id}" data-f="k" data-s="${k}" aria-pressed="${(r.k || 'v') === k}">${n}</button>`).join('')}</div>${r.k === 'l' ? `<label class="row sm mut">New rating <input class="inp" style="width:96px" type="number" inputmode="numeric" min="0" max="4000" data-a="text" data-m="r" data-i="${id}" data-f="a" value="${esc(r.a ?? '')}"></label>` : ''}</div>${r.k === 'l' ? `<input class="inp" aria-label="Which round" placeholder="Which round, e.g. Round 1150 (Div. 3)" maxlength="80" data-a="text" data-m="r" data-i="${id}" data-f="c" value="${esc(r.c || '')}">` : ''}<input class="inp" aria-label="The first one you missed, and why" placeholder="The first one you missed, and why" maxlength="300" data-a="text" data-m="r" data-i="${id}" data-f="f" value="${esc(r.f || '')}">` : ''}</div>`;
}
function roundHtml(w, date, two) {
  const c = RC(w, two);
  if (two) return `<h3>Tuesday’s Codeforces round</h3><p class="sub">Open it, choose Virtual participation, and play it as if it were live. Tomorrow, before the set, solve the first one you missed.</p>
  <p class="rn">${ext(cUrl(w, 1), esc(c.n))} <span class="tagw">${hrs(c.m)}. Aim for ${c.a}</span></p>
  <div class="row"><button class="btn" data-a="clock" data-m="${c.m}" data-t="${esc(c.n)}">Start ${hrs(c.m)}</button></div>${roundLog(w, 1)}`;
  return `<h3>Codeforces round</h3><p class="sub">${liveNote(date)}${date < '2027-01-18' ? 'Open this one, choose Virtual participation, and play it as if it were live.' : 'If not, play this one as a virtual contest.'}</p>
  <p class="rn">${ext(cUrl(w), esc(c.n))} <span class="tagw">${hrs(c.m)}. Aim for ${c.a}</span></p>
  <div class="row"><button class="btn" data-a="clock" data-m="${c.m}" data-t="${esc(c.n)}">Start ${hrs(c.m)}</button>${ext('#codeforces-how', 'How to play a round', ' class="txt"')}</div>${roundLog(w)}
  <div class="row pick"><span class="sm mut">Playing on</span>${nights(w)}</div>`;
}
const probs = w => rec(w).k === 'l' ? '' : `<div class="lk"><p><b>Solve</b><span>${w.z.c.p.slice(0, 6).map(([i, r]) => `<span>${ext(`${cUrl(w)}/problem/${i}`, i, ` aria-label="Problem ${i} of ${esc(w.z.c.n)}, rated ${r}"`)} ${r}</span>`).join('')}</span></p></div>`;
function upsolve(b, w) {
  const r = rec(w), n = b.i.length;
  return `<h3>${b.up ? 'After the round' : `Codeforces, rated ${I[b.i[0]].r}`}</h3>${b.up ? `<p class="sub">Open the tutorial, under Contest materials on ${ext(cUrl(w), 'the contest’s page')}, and solve the first problem you missed. Then write it yourself, without looking.${r.f ? ` You wrote: “${esc(r.f)}”` : ''}</p>${probs(w)}<div class="tks">${tick(`r/${w.n}/up`, 'Solved the first one I missed')}${lk([['Video solutions to recent rounds', D.cf.sv]])}</div>` : ''}${n ? `${b.up ? `<p class="sub" style="margin-top:14px"><b>Then ${n === 1 ? 'one' : 'two'} from the ladder</b>, ${mins(b.i[0])} minutes${n > 1 ? ' each' : ''}.</p>` : ''}${list(b.i, {start: 1})}` : ''}`;
}
/* the line your rating should follow, straight from one target to the next, and what happens when you're under it */
const CFL = [['2027-01-31', 800], ...D.cf.tg.filter(x => x[1]).map(x => [x[0], x[1]])];
function lineAt(d) { const i = CFL.findIndex(x => x[0] >= d); if (i < 1) return i ? CFL[CFL.length - 1][1] : CFL[0][1]; const [a, u] = CFL[i - 1], [z, v] = CFL[i]; return Math.round(u + (v - u) * diff(a, d) / diff(a, z)); }
const behind = d => { const R = ratings().filter(r => r[0] <= d), n = R.length; if (n < 6) return 0; const g = lineAt(d) - R[n - 1][1]; return g > 75 ? g : 0; };      // the first six ratings of a new account say nothing yet
function extras(d) {
  if (!behind(d)) return []; const R = ratings(), lv = clamp(Math.floor(R[R.length - 1][1] / 100) * 100 + 100, 800, 1700), here = id => S.i[id]?.d === d && solved(id);
  return D.cf.sp.filter(id => st(id) !== 'x' && (!solved(id) || here(id))).sort((a, b) => here(b) - here(a) || Math.abs(I[a].r - lv) - Math.abs(I[b].r - lv) || I[b].r - I[a].r).slice(0, 2);
}
function cfSet(b) {
  const w = D.wk[D.day[b.d].w], z = w.z, n = b.i.length, first = inWeek(w).find(d => D.day[d].z) === b.d, up = b.d === today() && !b.mv ? extras(b.d) : [];
  return `<h3>${b.mv ? `From ${DN[dow(b.d)]}: ` : ''}${ext('#codeforces-' + w.n, 'Codeforces')}${n ? `, rated ${[...new Set(b.i.map(id => I[id].r))].join(' and ')}` : ''}</h3>${n ? `<p class="sub"><b>${esc(z.t)}.</b> ${esc(z.g)} ${mins(b.i[0])} minutes${n > 1 ? ' each' : ''}, then the tags, then the ${(v => v.every(x => x === 'Video') ? 'video' : v.every(x => x === 'Tutorial') ? 'tutorial, under Contest materials on the contest’s page' : v.includes('Tutorial') ? 'video, or the tutorial under Contest materials' : 'solution')(b.i.map(id => (I[id].x || []).map(x => x[0]).find(x => x === 'Video' || x === 'Tutorial')))}.</p>${first ? lk(z.le) : ''}${up.length ? `<div class="xt"><p><b>Two extra first.</b> You’re ${behind(b.d)} points under <a href="#codeforces-rounds">the line</a>, so take this half-hour from ${w.pr ? 'the project' : 'the end of the evening'}.</p>${list(up, {start: 1, k: 'x'})}</div>` : ''}${list(b.i, {start: 1, nr: 1})}` : ''}${b.l.length ? `<div class="tks">${b.l.map((s, j) => tick(`${b.d}/z/${j}`, md(s))).join('')}</div>` : ''}`;
}
function review(date, w) {
  const days = inWeek(w), ids = days.flatMap(d => ['p', 'q', 's'].flatMap(s => D.day[d][s]?.i || [])), g = ids.filter(id => st(id) === 'g').length, y = ids.filter(id => st(id) === 'y').length, r = ids.filter(id => st(id) === 'r').length;
  const reds = [...new Set([...ids.filter(isRed), ...(date === today() ? dueList(today()) : [])])].filter(id => !(S.i[id].k || []).includes(date)), nx = D.wk[D.day[date].w + 1], bk = set('bk', 0);
  return `<h3>Weekly review</h3><p class="sub">${!ids.length ? 'No new problems this week.' : g + y + r ? `${g + y + r} of ${ids.length} solved this week: ${g} green, ${y} yellow, ${r} red.` : `None of this week’s ${ids.length} problems is marked yet.`}</p>
  <div class="tks">${reds.length ? `<p style="margin-top:6px"><b>Solve this week’s reds again.</b></p>${again(reds, 'rev', 6)}` : ''}
  ${w.pr && w.pr.p !== 'g' && w.pr.p !== 'a' ? `<p><b>Say it aloud.</b> Close the code and explain one part of ${{f: 'the football platform', d: 'your database', r: 'your study', c: 'your analyst'}[w.pr.p]}, for two minutes. If you can’t, that’s Monday’s work.</p>` : ''}
  <div class="row" style="margin:14px 0 6px">${hoursField(w)}</div>
  ${nx ? `<p><b>Next week:</b> ${ext('#plan-' + nx.n, esc(nx.t))}. ${esc(nx.g)}</p>` : ''}
  ${nx?.z?.c ? `<p style="margin-top:12px"><b>Next Codeforces round.</b> ${liveNote(nx.b) ? `Check the ${ext('https://codeforces.com/contests', 'contest list')} for a live one and pick its night.` : 'Which night suits you?'}</p><div class="row" style="margin-top:8px">${nights(nx)}</div>` : ''}
  ${SYNC ? '' : `<div class="row" style="margin-top:12px"><button class="btn line" data-a="backup">Save a backup</button><span class="sm mut">${bk ? 'Last saved ' + when(studyDay(bk)) + '.' : 'You haven’t saved one yet.'}</span></div>`}
  <div style="margin-top:10px">${tick(date + '/rv', 'Review done')}</div></div>`;
}
const hoursField = w => `<label class="fld">Hours you worked in week ${w.ns ? w.ns.join(' and ') : w.n}<span class="row"><input class="inp" style="width:110px" type="number" inputmode="decimal" min="0" max="150" step="0.5" data-a="hours" data-i="${w.n}" value="${esc(S.h[w.n]?.v ?? '')}"><span class="sm">of ${w.h} planned</span></span></label>`;
function blockHtml(b, date, w, first) {     // the lesson sits right under the heading of the work it's for
  const h = blockBody(b, date, w, first), d = b.d || date, bk = D.day[d].bk?.[b.ls], L = !b.ls ? '' : cards(d, b.ls) || (bk ? `<div class="lk bk"><p><b>Lesson${bk.length > 1 ? 's' : ''}</b><span>${bk.map(id => `<a href="#lessons-${id}">${esc(LS[LI[id]].t)}</a>`).join('')}</span></p></div>` : '');
  return L ? h.replace('</h3>', '</h3>' + L) : h;
}
function blockBody(b, date, w, first) {
  const y = D.day[date];
  switch (b.k) {
    case 'shop': { const v = y.v, l = LS[LI[v.id]]; return `<h3>Workshop</h3><p class="sub">${l.w ? `Asked by ${esc(l.w)}.` : ''} Read it first, then do these.</p><div class="tks">${v.l.map((s, j) => tick(`${date}/v/${j}`, md(s)) + lk(v.x?.[j])).join('')}</div>`; }
    case 'cses': return `<h3>${ext('https://cses.fi/problemset/', 'CSES')}</h3><p class="sub">${md(y.b.g)} ${mins(b.i[0])} minutes${b.i.length > 1 ? ' each' : ''}.${date < '2027-01-04' ? ` You’ll need a free ${ext('https://cses.fi/register', 'CSES account')} to submit.` : ''}</p>${list(b.i, {start: 1})}`;
    case 'catch': { const now = date === today(), n = now ? late(date).length : 0, L = now ? lateLs(date) : [], o = w.pr && now ? openSteps(w).length : 0;
      return `<h3>Catch up</h3>${!now ? `<p class="sub">For whatever the week left open. If a week gets too full, drop ${D.day[w.b]?.b ? 'Sunday’s CSES set first, then the workshop' : 'the workshop first'}.</p>` : !n && !L.length && !o ? '<p class="sub">Nothing is open. Take the break.</p>' : `<p class="sub">Oldest first. What you don’t get to can wait for next Saturday.</p><ul class="ctu">${L.length ? `<li><a href="#lessons-${L[0].id}">${pl(L.length, 'lesson')} to read</a></li>` : ''}${n ? `<li><button class="txt" data-a="jump" data-i="late">${pl(n, 'problem')} to solve</button></li>` : ''}${o ? `<li><a href="#projects-${PG[w.pr.p] || w.pr.p}">${pl(o, 'project step')} to finish</a></li>` : ''}</ul>`}`; }
    case 'lines': { const d = b.d || date, mv = d !== date; return `<h3>${mv ? `From ${DN[dow(d)]}: ` : ''}${esc(b.t)}</h3>${b.i?.length ? list(b.i, {start: 1}) : ''}${b.l?.length ? `<div class="tks">${b.l.map((s, j) => tick(`${d}/${b.sec}/${j}`, md(s)) + lk(b.x?.[j])).join('')}</div>` : ''}`; }
    case 'cf': return cfSet({...b, mv: b.d !== date});
    case 'round': return roundHtml(w, date, b.two);
    case 'ups': return upsolve(b, w);
    case 'say': return sayBlock(date);
    case 'lesson': { const l = LS[LI[b.id]]; return `<h3><a href="#lessons-${l.id}">${esc(l.t)}</a>${aka(l)}</h3>${lessonCard(l, true)}${reps(l, b.how)}`; }
    case 'solve': return `<h3>${esc(b.t)}</h3>${b.i.every(id => I[id].k === 'u') ? `<p class="sub">You haven’t seen ${b.i.length === 1 ? 'this one' : 'these'}, so no video first.</p>` : b.a ? `<p class="sub">${b.i.some(id => (I[id].x || []).some(x => x[0] === 'Video')) ? 'Watch one video, 25 minutes at most, then solve.' : 'Try each one yourself first, for 25 minutes.'}</p>` : ''}${first ? legend : ''}${list(b.i, {start: 1})}`;
    case 'clock': return `<h3>Against the clock</h3><p class="sub">25 minutes each, or 35 for a hard one. Before you type, say your idea and its running time aloud, as you would to an interviewer. No hints until time runs out.</p>${list(b.i, {start: 1})}`;
    case 'pair': return `<h3>${b.u ? ext(b.u, esc(b.t)) : esc(b.t)}</h3><p class="sub">${b.i.length === 1 ? 'One problem' : b.i.length === 2 ? 'Two problems' : 'Three problems'} you’ve never seen, ${hm(b.m)}, no hints. ${b.i.length > 1 ? 'Read them all first, and start with the one you’re surest of.' : 'Every test has to pass, so plan it on paper first.'}</p><div class="row">${(b.sg || [['', b.m]]).map((s, j) => `<button class="btn${j ? ' line' : ''}" data-a="clock" data-m="${s[1]}" data-t="${esc(s[0] || plain(b.t))}">${s[0] ? esc(s[0]) + ', ' : 'Start '}${hm(s[1])}</button>`).join('')}</div>${first ? legend : ''}${list(b.i, {blind: 1})}`;
    case 'broke': { const left = b.i.filter(id => st(id) !== 'g'); return `<h3>Solve whatever broke</h3>${left.length ? `<p class="sub">Read the solution, close it, and write it from a blank file.</p>${list(left, {nomark: 1, k: 'b'})}` : `<p class="sub">${b.i.length === 1 ? 'Solved' : b.i.length === 2 ? 'Both solved' : 'All solved'}. Take the break.</p>`}`; }
    case 'reds': { const ids = redsFor(y.r, date), [a, z] = b.t.split(/ None left\? /); return `<h3>${md(a.replace(/\.$/, ''))}</h3>${b.sub ? `<p class="sub">${b.sub}</p>` : ''}${ids.length ? again(ids, 'reds', 12) : '<p class="sub">You have none, so there’s nothing to repair here.</p>'}${z ? `<p class="sub" style="margin-top:12px">${ids.length ? 'None left?' : 'Instead,'} ${md(ids.length ? z : lower(z))}</p>` : ''}`; }
    case 'proj': { const id = PG[w.pr.p] || w.pr.p, nx = b.more && [...openSteps(w).map(x => x[1]), ...[...(projDays(w)?.[date] || []), ...w.pr.s.keys()].filter(i => !extra(w.pr.s[i]) && !tk(`p/${w.n}/${i}`)).map(i => w.pr.s[i])][0];
      if (b.more) return `<h3>${ext('#projects-' + id, esc(PN[w.pr.p]))}</h3><p class="sub">${nx ? `Carry on from earlier. Next: ${md(lower(nx))}.` : w.pr.s.some((s, i) => extra(s) && !tk(`p/${w.n}/${i}`)) ? 'This week’s boxes are ticked. Try the extra, or stop early.' : 'This week’s boxes are all ticked. Stop early, or start on the next one.'}</p>`;
      return `<h3>${ext('#projects-' + id, esc(PN[w.pr.p]))}</h3><p class="sub">${w.pr.n ? esc(w.pr.n[0].toUpperCase() + w.pr.n.slice(1)) + '. ' : ''}${!projDays(w)?.[date] ? 'Do the next box that isn’t ticked.' : openSteps(w).length ? 'What’s left over comes first, then today’s part.' : 'Today’s part, then the rest of the week underneath.'}</p>${stepsHtml(w, date)}${PG[w.pr.p] === 'f' || w.pr.p === 'a' ? '' : '<p class="sub" style="margin-top:10px">Before you stop, one dated line in <code>notes.md</code>: what broke, and what it turned out to be.</p>'}`; }
    case 'due': return dueBlock(date, b, w);
    case 'mock': return `<h3>${esc(D.mk[b.m].n)} mock</h3>${mockCard(b.m)}`;
    case 'check': { const c = D.ch[y.c], r = S.c['c' + y.c]?.r; return `<h3>Checkpoint: ${esc(c.t)}</h3>${b.body ? `<p class="sub" style="color:inherit">${md(b.body)}.</p>` : ''}<p class="sub"><b>You pass if:</b> ${esc(lower(c.ok))}.</p><div style="margin-top:12px">${checkBtns(y.c)}</div>${r === 'miss' ? `<p class="hint" style="margin-left:0;margin-top:12px"><b>What changes:</b> ${esc(c.no)}.</p>` : ''}`; }
    case 'contest': return `<h3>${ext('https://leetcode.com/contest/', 'LeetCode weekly contest')}</h3><div class="tks">${tick(date + '/co', 'Contest done, plus an hour on what I missed')}</div>`;
    case 'review': return review(date, w);
    case 'also': { const L = [...(y.al || []).map((t, j) => [j, md(t)]), ...ownOn(date).map(([k, v]) => [k, esc(v)])]; return `<h3>${X.o[date] && !L.length ? `No classes: ${X.o[date]}` : 'Also today'}</h3>${X.o[date] && L.length ? `<p class="sub">No classes: ${X.o[date]}.</p>` : ''}${L.length ? `<div class="tks">${L.map(([k, h]) => tick(`${date}/a/${k}`, h)).join('')}</div>` : ''}`; }
    case 'class': return `<h3>Classes</h3><ul class="cls">${b.c.map(([t, c, k]) => `<li><b>${t}</b> ${esc(nm(c))}${k ? `, ${k}` : ''}</li>`).join('')}</ul>`;
    case 'course': return `<h3>Coursework</h3><div class="tks">${tick(`${date}/k/${b.j}`, fillH(b.t))}</div>`;
    case 'rev': { const m = /^\{(\w\w)\}: (.+)$/.exec(b.t), t = m ? m[2][0].toUpperCase() + m[2].slice(1) : b.t; return `<h3>${m ? esc(nm(m[1])) : 'Revision'}</h3><div class="tks">${tick(`${date}/x/${b.j}`, fillH(t))}</div>`; }
    case 'paper': return `<h3>${esc(nm(b.o.c))} ${b.o.k.toLowerCase()}</h3><p class="sub">${b.o.open ? 'Open book. Take your tabbed notes. ' : ''}<a href="#plan-year">Not the right time? Change it here</a></p>`;
    case 'plain': return `<h3>${md(b.t)}</h3>${b.sub ? `<p class="sub">${esc(b.sub)}</p>` : ''}`;
    case 'note': return `<h3>${fillH(b.t)}</h3>`;
    case 'stop': return `<h3>${esc(b.t)}</h3>`;
  }
  return '';
}
function blockDone(b, date, w) {
  if (b.ls && !lsOf(b.d || date, b.ls).every(got)) return false;
  if (b.k === 'lesson') { const l = LS[LI[b.id]]; return got(l) && repsDone(l) === (l.r || []).length; }
  if (b.k === 'shop') return D.day[date].v.l.every((_, j) => tk(`${date}/v/${j}`));
  if (b.k === 'solve' || b.k === 'clock' || b.k === 'pair' || b.k === 'cses') return b.i.every(st);
  if (b.k === 'lines' || b.k === 'cf') return (b.i || []).every(st) && (b.l || []).every((_, j) => tk(`${b.d || date}/${b.sec || 'z'}/${j}`));
  if (b.k === 'round') return played(w, b.two);
  if (b.k === 'course') return tk(`${date}/k/${b.j}`);
  if (b.k === 'rev') return tk(`${date}/x/${b.j}`);
  if (b.k === 'also') return [...(D.day[date].al || []).map((_, j) => j), ...ownOn(date).map(x => x[0])].every(j => tk(`${date}/a/${j}`));
  if (b.k === 'ups') return b.i.every(st) && (!b.up || tk(`r/${w.n}/up`));
  if (b.k === 'say') return tk(date + '/say');
  if (b.k === 'due') return date === today() && !dueList(date).length && known().some(id => (S.i[id].k || []).includes(date));
  if (b.k === 'proj') return stepIds(w).every(tk);
  if (b.k === 'mock') return !!S.m[b.m]?.r;
  if (b.k === 'check') return !!S.c['c' + D.day[date].c]?.r;
  if (b.k === 'contest') return tk(date + '/co');
  if (b.k === 'review') return tk(date + '/rv');
  return false;
}

/* ------------------------------------------------------------ pages */
const CHEV = d => `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d < 0 ? 'M11.5 3.5 6 9l5.5 5.5' : 'M6.5 3.5 12 9l-5.5 5.5'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const dayHref = d => d === today() ? '#tonight' : '#day-' + d;
function dayTitle(date) {
  const y = D.day[date], P = papersOn(date), V = X.r[date];
  if (P.length) return and(P.map(p => nm(p.c))) + (P.length > 1 ? ` ${P[0].k.toLowerCase()}s` : ` ${P[0].k.toLowerCase()}`);
  if (V?.r.length && (y.k !== 'pre' || !y.p?.t && !y.m)) return (y.k === 'pre' ? 'One problem, then ' : 'Revise ') + and([...new Set(V.r.map(x => /\{(\w\w)\}/.exec(x[2])?.[1]).filter(Boolean))].map(nm));
  if (lightOn(date)) return 'Light day';
  if (y.k === 'final') return y.v ? plain(LS[LI[y.v.id]].t) : y.q.f;
  if (y.n) return y.n; if (y.m) return D.mk[y.m].n + ' mock'; if (y.c != null) return 'Checkpoint: ' + D.ch[y.c].t;
  const t = y.p?.t && !/^Mock at/.test(y.p.t) ? y.p.t : plain(y.p?.l?.[0] || '').split(/\. /)[0];
  if (t || y.f || y.co) return t || (y.f ? plain(y.f) : 'Contest and review');
  const l = lsOf(date, 'q'); return l.length ? plain(l[0].t) : plain(y.q?.t || y.q?.f || '') || (pn => pn ? y.z ? `Codeforces, then the ${pn}` : pn[0].toUpperCase() + pn.slice(1) : 'Codeforces')(D.wk[y.w].pr && ({f: 'football platform', d: 'database', r: 'cache study', c: 'AI analyst'}[D.wk[y.w].pr.p] || 'project'));
}
const subjects = d => { const y = D.day[d], v = y.v ? ['Workshop'] : [], L = y.k === 'learn' || QUIET.includes(y.k) ? [] : parts(d).filter(([a, s]) => (s === 's' || s === 'q') && !FREE.test(D.day[a][s].l?.[0] || '') && !COURSEWORK.test(D.day[a][s].l?.[0] || '')).sort((a, b) => b[1].localeCompare(a[1])).map(([a, s]) => D.day[a][s].f);
  return [...v, ...new Set(L), d === roundDay(D.wk[y.w]) ? 'Codeforces round' : ''].filter(Boolean).map((x, i) => i && /^(Machine|Class|Stat|Net|Oper|Sys|Apt|Cases|Inter|Mock|Conc|The|Catch|Course)/.test(x) ? x[0].toLowerCase() + x.slice(1) : x).join(', '); };
/* everything for the day in one line: each part, how far along it is, and a jump to it */
function fronts(B, date, w) {
  const F = [], add = (n, k, d, t, say) => { let f = F.find(x => x.n === n); if (!f) F.push(f = {n, k, d: 0, t: 0}); f.d += d; f.t += t; if (say) f.say = say; };
  const y = D.day[date], cnt = b => { const src = b.d || date, i = (b.i || []).filter(id => st(id) !== 'x'), l = b.l || []; return [i.filter(solved).length + l.filter((_, j) => tk(`${src}/${b.sec || 'z'}/${j}`)).length, i.length + l.length]; };
  B.forEach((b, i) => {
    const k = `b${i}:${b.k}`, L = b.ls ? lsOf(b.d || date, b.ls) : [];
    if (L.length) add('Lessons', k, L.filter(got).length, L.length);
    if (b.k === 'lesson') { const l = LS[LI[b.id]]; add('Lessons', k, got(l) ? 1 : 0, 1); if (l.r) add('Small programs', k, repsDone(l), l.r.length); }
    if (b.k === 'shop') add('Workshop', k, y.v.l.filter((_, j) => tk(`${date}/v/${j}`)).length, y.v.l.length);
    else if (b.k === 'cses') add('CSES', k, ...cnt(b));
    else if (['solve', 'clock', 'pair'].includes(b.k)) add('Problems', k, ...cnt(b));
    else if (b.k === 'cf') add('Codeforces', k, ...cnt(b));
    else if (b.k === 'ups') add('Codeforces', k, cnt(b)[0] + (b.up && tk(`r/${w.n}/up`) ? 1 : 0), cnt(b)[1] + (b.up ? 1 : 0));
    else if (b.k === 'lines') add(b.own_ ? 'Watch' : b.sec === 'p' ? 'Problems' : b.sec === 'e' ? 'Done when' : ['Learn', 'After the contest'].includes(b.t) || b.sec === 'f' ? b.t : D.day[b.d || date][b.sec]?.f || b.t, k, ...cnt(b));
    else if (b.k === 'reds') { const n = redsFor(y.r, date).length; add('Re-solve day', k, n ? 0 : 1, 1, n ? `${n} left` : 'none left'); }
    else if (b.k === 'round') add('Round', k, played(w, b.two) ? 1 : 0, 1, played(w, b.two) ? `${+rec(w, b.two).n} solved` : 'to play');
    else if (b.k === 'course') add('Coursework', k, tk(`${date}/k/${b.j}`) ? 1 : 0, 1);
    else if (b.k === 'rev') add('Revision', k, tk(`${date}/x/${b.j}`) ? 1 : 0, 1);
    else if (b.k === 'also') { const L = [...(y.al || []).map((_, j) => j), ...ownOn(date).map(x => x[0])]; add('One-offs', k, L.filter(j => tk(`${date}/a/${j}`)).length, L.length); }
    else if (b.k === 'say') add('Out loud', k, tk(date + '/say') ? 1 : 0, 1, tk(date + '/say') ? 'done' : '3 questions');
    else if (b.k === 'proj' && !b.more) { const L = stepIds(w); add(w.pr.p === 'g' ? 'GitHub' : 'Project', k, L.filter(tk).length, L.length); }
    else if (b.k === 'due' && date === today()) { const n = dueList(date).length; add('Solve again', k, n ? 0 : 1, 1, n ? `${n} due` : 'nothing due'); }
    else if (['contest', 'mock', 'check', 'review'].includes(b.k)) { const ok = blockDone(b, date, w); add({contest: 'LeetCode contest', mock: 'Mock test', check: 'Checkpoint', review: 'Weekly review'}[b.k], k, ok ? 1 : 0, 1, ok ? 'done' : 'to do'); }
  });
  return F.filter(f => f.t);
}
const frontsHtml = F => !F.length ? '' : `<nav class="fr" aria-label="Everything for this day">${F.map(f => { const ok = f.d >= f.t; return `<button data-a="jump" data-i="${esc(f.k)}" class="${ok ? 'ok' : ''}" style="--f:${(f.t ? f.d / f.t : 0).toFixed(3)}"><b>${esc(f.n)}</b><span>${ok && !f.say ? 'done' : f.say || `${f.d} of ${f.t}`}</span></button>`; }).join('')}</nav>`;
const QUICK = [['#plan-year', 'The year: papers, summer and PS'], ['#lessons', 'All the lessons, in order'], ['#interviews-asked', 'What gets asked, and where it’s covered'], ['#problems-templates', 'C++ templates'], ['#codeforces-how', 'How Codeforces works'], ['#interviews-say', 'Question bank, with answers'], ['#interviews-log', 'Log a mock interview'], ['#interviews-companies', 'Company sheets'], ['https://leetcode.com/contest/', 'LeetCode contests'], ['https://codeforces.com/contests', 'Codeforces contests'], ['https://github.com/', 'GitHub']];
function tonight(date) {
  const t = today(), cur = date === t;
  if (date > LAST) return `<h1>The plan is finished</h1><p class="lead">Season opens in January. Your ${ext('#interviews-companies', 'company sheets')}, ${ext('#interviews-say', 'questions')} and ${ext('#progress', 'progress')} are all still here.</p>`;
  const y = D.day[date], w = D.wk[y.w], B = blocks(date), now = minutes(), timed = B.filter(b => b.a), loose = !B.some(b => b.a || b.len), at = !cur ? null : timed.length ? timed.filter(b => b.a <= now).pop() : B.find(b => b.len && !blockDone(b, date, w) && !(b.k === 'due' && !dueList(date).length));
  let seen = 0;
  const rows = B.map((b, i) => {
    const f = !seen && ['solve', 'pair'].includes(b.k); if (f) seen = 1;
    const isNow = b === at, nx = timed[timed.indexOf(b) + 1], end = nx?.a || b.z || b.a + 60, p = isNow ? b.a ? clamp((now - b.a) / (end - b.a), .02, 1) : 1 : 0;
    const [c, ap] = clock(b.a), slim = b.k === 'stop' || b.k === 'note' || b.k === 'class';
    return `<li class="bl${loose ? ' free' : ''}${slim ? ' slim' : ''}${b.own ? ' own' : ''}${b.k === 'paper' ? ' ppr' : ''}${isNow ? ' now' : ''}${blockDone(b, date, w) ? ' done' : ''}" data-k="b${i}:${b.k}"${isNow ? ` style="--p:${p.toFixed(3)}" aria-current="${b.a ? 'time' : 'step'}"` : ''}><div class="at">${b.a ? `<span class="t">${c}<small> ${ap}</small></span>${b.z && !slim ? `<span class="to">to ${clock(b.z)[0]}${clock(b.z)[1] === ap ? '' : ' ' + clock(b.z)[1]}</span>` : ''}` : b.len ? `<span class="t">${span(b.len)[0]}<small> ${span(b.len)[1]}</small></span>` : ''}</div><div class="bd">${blockHtml(b, date, w, f)}</div></li>`;
  }).join('');
  const nc = D.ch.findIndex((c, i) => c.d >= (cur ? t : date) && !(cur && S.c['c' + i]?.r)), ck = D.ch[nc], np = papers().filter(p => p.d >= date && diff(date, p.d) <= 45).sort((a, b) => a.d.localeCompare(b.d) || a.a - b.a)[0];
  const lsn = cur ? lateLs(t) : [], still = d => and([lsn.length ? pl(lsn.length, 'lesson') : '', lrp.length ? pl(lrp.reduce((n, l) => n + l.r.length - repsDone(l), 0), 'small program') : '', d.length ? pl(d.length, 'problem') : ''].filter(Boolean));
  const lrp = cur ? lateReps(t) : [], late_ = cur ? late(t) : [], cap = ui.all.has('late') || late_.length <= 12 ? late_.length : 10;
  return `${cur && !set('seen') && store?.state !== 'wait' ? `<section class="intro"><h2>How this works</h2><ol><li><b>Everything for the day is on this page.</b> The row at the top shows each part and jumps to it. Work down the line. The yellow marker shows where you should be.</li><li><b>Read the lesson, then do the work under it.</b> Each one teaches a single idea, in order from the beginning. ${ext('#lessons', 'See them all')}.</li><li><b>Show every problem a card.</b> Green if you solved it alone in time, yellow for a hint or overtime, red if you needed the solution.</li><li><b>Let it remind you.</b> Yellows come back after 7 days. Reds come back after 3, 7 and 21.</li><li><b>It follows your semester.</b> Papers, summer and PS each change the day’s shape. ${ext('#plan-year', 'See the year')}, and correct a date there if one moves.</li><li><b>Codeforces comes first every evening.</b> If your rating falls behind the line, two extra problems show up until you’re back on it.</li></ol><div class="row"><button class="btn" data-a="seen">Got it</button><span class="sm mut">${SAY.first}</span></div></section>` : ''}
  <div class="night"><header class="hd"><div class="date"><h1>${DN[dow(date)]} ${toD(date).getUTCDate()} <span class="ml">${MN[toD(date).getUTCMonth()]}</span><span class="ms">${MN[toD(date).getUTCMonth()].slice(0, 3)}</span></h1><nav class="hop" aria-label="Days">${date > FIRST ? `<a href="${dayHref(add(date, -1))}" aria-label="Previous day, ${long(add(date, -1))}">${CHEV(-1)}</a>` : ''}${date < LAST ? `<a href="${dayHref(add(date, 1))}" aria-label="Next day, ${long(add(date, 1))}">${CHEV(1)}</a>` : ''}</nav>${cur ? '' : '<a class="btn line" href="#tonight">Back to today</a>'}</div>
  <p class="wk"><a href="#plan-${w.n}">Week ${weekNo(date)} of 52</a>: ${esc(w.t)}</p><p class="goal">${esc(w.g)}</p>${w.i || w.le ? `<p class="idea">${w.i ? `<b>The idea.</b> ${esc(w.i)} ` : ''}${w.le ? `<b>Learn it from:</b> ${w.le.map(x => ext(x[1], esc(x[0]))).join(' and ')}.` : ''}</p>` : ''}${w.no ? `<p class="idea">${md(w.no)}</p>` : ''}${y.k === 'learn' ? `<p class="idea"><b>About ${hrs(quarter(B.reduce((n, b) => n + (b.len || 0), 0)))} today, in this order.</b> Slower is fine: the times are a guide, and what’s left over waits for you tomorrow.</p>` : ''}${frontsHtml(fronts(B, date, w))}${date >= t && canLight(date) ? `<p class="ltd">${lightOn(date) ? '<b>Light day.</b> Codeforces and re-solves only. The rest waits under “Still open from earlier”. ' : ''}<button class="txt" data-a="light" data-i="${date}">${lightOn(date) ? 'Put the full day back' : 'Quiz tomorrow, or a bad day? Make it a light one'}</button></p>` : ''}</header>
  <div><ol class="line">${rows}</ol>
  ${late_.length || lsn.length || lrp.length ? `<details class="late" data-k="late"${dow(t) === 6 || late_.length < 4 ? ' open' : ''}><summary>Still open from earlier: ${still(late_)}</summary>${lsn.length ? `<p class="mut" style="margin:2px 0 6px">Read these first, in this order.</p><div class="tks">${lsn.slice(0, 5).map(l => tick('l/' + l.id, `<a href="#lessons-${l.id}">${esc(l.t)}</a> <span class="tagw">${l.m} min</span>`)).join('')}</div>${lsn.length > 5 ? `<p class="row" style="margin:6px 0 18px"><a class="btn line" href="#lessons">All ${lsn.length} are in Lessons</a><button class="btn line" data-a="lsall">Mark all ${lsn.length} as read</button></p>` : ''}` : ''}${lrp.length ? `<p class="mut" style="margin:${lsn.length ? 14 : 2}px 0 6px">Small programs you haven’t ticked. Do the ones you’d find hard, and tick the rest.</p><p style="margin-bottom:14px">${lrp.map(l => `<a href="#lessons-${l.id}">${esc(l.t)}</a> (${l.r.length - repsDone(l)})`).join(', ')}</p>` : ''}${late_.length ? `<p class="mut" style="margin:${lsn.length ? 14 : 2}px 0 12px">Saturday is for catching up. If a problem no longer matters, open its note and skip it.</p>${list(late_.slice(0, cap), {start: 1, k: 'l'})}<div class="row" style="margin-top:12px">${late_.length > cap ? `<button class="btn line" data-a="all" data-i="late">Show all ${late_.length}</button>` : ''}${late_.length > 5 ? `<button class="btn line" data-a="skipall">Skip all ${late_.length}</button>` : ''}</div>` : ''}</details>` : ''}</div>
  <aside class="rail"><section><h2>This week</h2><nav class="wkd" aria-label="Days of this week">${inWeek(w).map(d => { const [a, n] = tally(d), x = toD(d); return `<a href="${d === t ? '#tonight' : '#day-' + d}"${d === date ? ' aria-current="date"' : ''}><span>${DN[x.getUTCDay()].slice(0, 3)} ${x.getUTCDate()}</span><span>${esc(dayTitle(d))}${subjects(d) ? `<small>${esc(subjects(d))}</small>` : ''}</span><span class="ct${n && a === n ? ' full' : ''}">${n ? `${a}/${n}` : ''}</span></a>`; }).join('')}</nav></section>
  ${np ? `<section><h2>Next paper</h2><p><b>${esc(nm(np.c))} ${np.k.toLowerCase()}</b>, ${long(np.d)}${cur ? `, ${np.d === t ? 'today' : `in ${pl(diff(t, np.d), 'day')}`}` : ''}.</p><p class="mut" style="margin-top:4px"><a href="#plan-year">All your papers</a></p></section>` : ''}
  ${ck ? `<section><h2>Next checkpoint</h2><p><b>${esc(ck.t)}</b>, ${long(ck.d)}${cur ? `, ${ck.d === t ? 'today' : `in ${pl(diff(t, ck.d), 'day')}`}` : ''}.</p><p class="mut" style="margin-top:4px">${esc(ck.ok)}.</p></section>` : ''}
  <section><h2>Always handy</h2><ul class="qk">${QUICK.map(([u, n]) => `<li>${ext(u, n)}</li>`).join('')}</ul></section></aside></div>`;
}
const MO = [['Dec–Jan', 0, 6], ['Feb', 6, 10], ['Mar', 10, 14], ['Apr', 14, 18], ['May', 18, 23], ['Jun', 23, 27], ['Jul', 27, 32], ['Aug', 32, 36], ['Sep', 36, 40], ['Oct', 40, 45], ['Nov', 45, 49], ['Dec', 49, 53]];
const PHS = [['Basics', 0, 2, 'l'], ['Semester 2', 2, 10, ''], ['Midsems', 10, 13, 'x'], ['Semester 2', 13, 18, ''], ['Compres', 18, 22, 'x'], ['Summer', 22, 28, 's'], ['PS', 28, 52, 'p'], ['', 52, 53, 'l']];
const planTabs = y => `<nav class="subn" aria-label="Plan">${[['#plan', 'Week by week'], ['#plan-year', 'The year']].map(([h, n], i) => `<a href="${h}"${i === +y ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
function strip(sel) {
  const cur = weekNo(today()), out = today() > LAST;
  return `<div class="scroll"><nav class="strip" aria-label="Weeks">${MO.map(([m, a, b]) => `<span class="mo" style="grid-column:span ${b - a}">${m}</span>`).join('')}${PHS.map(([m, a, b, c]) => `<span class="ph ${c}" style="grid-column:span ${b - a}">${m}</span>`).join('')}${Array.from({length: 53}, (_, n) => { const w = D.wk[D.ix[n]], ck = D.ch.find(c => c.w === n), f = weekFill(w); return `<a href="#plan-${n}" class="${n === cur && !out ? 'cur ' : ''}${ck ? 'ck' : ''}"${(w.ns || [w.n]).includes(sel) ? ' aria-current="page"' : ''} style="--f:${f.toFixed(3)}" title="Week ${n}: ${esc(w.t)}, ${Math.round(f * 100)}% done${ck ? '. Checkpoint' : ''}" aria-label="Week ${n}, ${esc(w.t)}, ${Math.round(f * 100)}% done"><span>${n}</span></a>`; }).join('')}</nav></div><p class="sm mut" style="margin-top:4px">Each week fills up as you finish it. A red dot marks a checkpoint.</p>`;
}
function plan(n) {
  const w = D.wk[D.ix[n]], i = D.ix[n], t = today(), prev = D.wk[i - 1], next = D.wk[i + 1];
  const months = [...new Set(D.wk.map(x => x.mo))];
  const days = inWeek(w).map(d => {
    const y = D.day[d], x = toD(d), its = y.p?.i || [], more = [...(y.s?.i || []), ...(y.q?.i || [])], ls = [], top = [];      // top: what the day's title is about
    const R = roundDay(w), zs = y.z?.i || [], ups = w.z?.c && d === w.b && R < d;
    const less = 'vpqszj'.split('').flatMap(s => lsOf(d, s));
    if (y.co) ls.push(tick(d + '/co', `${ext('https://leetcode.com/contest/', 'LeetCode weekly contest')}, 8:00 am, then an hour on what you missed`));
    const V = X.r[d], pre = [...papersOn(d).map((o, _, P) => `<p class="tk ppl">${P.length > 1 ? `<b>${esc(nm(o.c))}</b>` : ''}${tm12(o.a)} to ${tm12(o.z)}${o.open ? ', open book' : ''}</p>`), ...(X.o[d] ? [`<p class="tk ppl">No classes: ${X.o[d]}</p>`] : []), ...(V ? V.r.map((v, j) => tick(`${d}/x/${j}`, fillH(v[2]))) : []), ...(y.al || []).map((v, j) => tick(`${d}/a/${j}`, md(v))), ...ownOn(d).map(([k, v]) => tick(`${d}/a/${k}`, esc(v)))];
    if (V?.h && y.r && !(y.q && !COURSEWORK.test(y.q.l?.[0] || ''))) top.push(`<p class="tk" style="display:block">${md(y.p.l[0])}, an hour at ${tm12(V.h[0] + (y.z ? 45 : 0))}</p>`);
    for (const s of ['s', 'p', 'q']) if (!['exam', 'off', 'light'].includes(y.k) || (s === 'q' && V?.h)) (y[s]?.l || []).filter(q => !COURSEWORK.test(q)).forEach((q, j) => { const to = s === 'p' ? top : ls; to.push(s === 'p' && y.r || /^(Off|Nothing tonight|Then sleep)/.test(q) ? `<p class="tk" style="display:block">${md(q)}</p>` : tick(`${d}/${s}/${j}`, md(q)) + lk(y[s].x?.[j])); });
    const stop = (y.e || []).map((q, j) => tick(`${d}/e/${j}`, md(q))), cs = y.b ? `<h4>CSES</h4>${list(y.b.i, {k: 'w'})}` : '', lc = its.length ? (y.b && y.k !== 'learn' ? '<h4>LeetCode</h4>' : '') + list(its, {k: 'w'}) : '';
    if (y.m) top.unshift(`<p class="tk" style="display:block">${md(D.mk[y.m].b.replace(/\[LeetCode (\d+)\]\([^)]+\)/g, 'LeetCode $1'))} <b>Pass:</b> ${esc(D.mk[y.m].ok)}.</p>`);
    if (y.f) ls.push(tick(d + '/f/0', md(y.f)) + lk(y.fx));
    if (y.c != null) ls.push(`<p class="tk" style="display:block"><b>Checkpoint.</b> ${y.cb ? md(y.cb) + '. ' : ''}${esc(D.ch[y.c].ok)}. <b>If you miss it:</b> ${esc(lower(D.ch[y.c].no))}.</p>`);
    if (y.rv) ls.push(tick(d + '/rv', 'Weekly review, 7:00 pm'));
    return `<section class="dayr${d === t ? ' td' : ''}" data-k="${d}"><a href="${d === t ? '#tonight' : '#day-' + d}">${DN[x.getUTCDay()].slice(0, 3)}<small> ${x.getUTCDate()} ${MN[x.getUTCMonth()].slice(0, 3)}</small></a><div><h3>${esc(dayTitle(d))}</h3>${pre.length ? `<div class="tks">${pre.join('')}</div>` : ''}${less.length ? `<div class="tks tl">${less.map(l => tick('l/' + l.id, `${l.k === 'v' ? 'Workshop' : 'Lesson'}: <a href="#lessons-${l.id}">${esc(l.t)}</a>`)).join('')}</div>` : ''}${y.v ? `<h4>In the workshop</h4><div class="tks">${y.v.l.map((q, j) => tick(`${d}/v/${j}`, md(q)) + lk(y.v.x?.[j])).join('')}</div>` : ''}${top.length ? `<div class="tks">${top.join('')}</div>` : ''}${y.k === 'learn' ? lc + cs : cs + lc}${zs.length || y.z?.l || ups ? `<h4>Codeforces</h4>${zs.length ? list(zs, {k: 'w'}) : ''}<div class="tks">${(y.z?.l || []).map((q, j) => tick(`${d}/z/${j}`, md(q))).join('')}${ups ? tick(`r/${w.n}/up`, `After the round: the first problem you missed in ${ext(cUrl(w), esc(w.z.c.n))}`) : ''}</div>` : ''}${d === R ? `<h4>The round, 8:05 pm</h4><p>${ext(cUrl(w), esc(w.z.c.n))}, or a live one. ${played(w) ? `${+rec(w).n} solved.` : `Aim for ${w.z.c.a}.`}</p>` : ''}${second(d) ? `<h4>A second round, 5:00 pm</h4><p>${ext(cUrl(w, 1), esc(w.z.c2.n))}. ${played(w, 1) ? `${+rec(w, 1).n} solved.` : `Aim for ${w.z.c2.a}.`}</p>` : ''}${more.length ? `<h4>${esc(y.s?.i ? 'Concurrency' : y.q.t || 'SQL')}</h4>${list(more, {k: 'w'})}` : ''}${ls.length ? `<h4>${esc([...new Set(['s', 'q'].map(x => y[x]?.l && y[x].f).filter(Boolean))].join(', then ') || 'Also')}</h4><div class="tks">${ls.join('')}</div>` : ''}${stop.length ? `<h4>Before you stop</h4><div class="tks">${stop.join('')}</div>` : ''}</div></section>`;
  }).join('');
  return `<h1>The plan</h1>${planTabs(0)}${strip(n)}
  <div class="weekp"><nav class="weeks" aria-label="All weeks">${months.map(m => `<h3>${m === 'January' ? 'December and January' : m === 'December' ? 'December 2027' : m}</h3>${D.wk.filter(x => x.mo === m).map(x => `<a href="#plan-${x.n}"${x === w ? ' aria-current="page"' : ''}><span>${x.n}</span><span>${esc(x.t)}</span></a>`).join('')}`).join('')}</nav>
  <article><div class="wh"><h2>${esc(w.l)}: ${esc(w.t)}</h2><nav class="hop" aria-label="Weeks before and after">${prev ? `<a href="#plan-${prev.n}" aria-label="${prev.l}">${CHEV(-1)}</a>` : ''}${next ? `<a href="#plan-${next.n}" aria-label="${next.l}">${CHEV(1)}</a>` : ''}</nav></div>
  <p class="mut" style="margin-top:4px">${esc(w.dt)}, ${w.h} hours planned</p><p class="goal" style="margin-top:12px">${esc(w.g)}</p>${w.i || w.le ? `<p class="idea">${w.i ? `<b>The idea.</b> ${esc(w.i)} ` : ''}${w.le ? `<b>Learn it from:</b> ${w.le.map(x => ext(x[1], esc(x[0]))).join(' and ')}.` : ''}</p>` : ''}${w.no ? `<p class="idea">${md(w.no)}</p>` : ''}
  <div style="margin-top:24px">${days}</div>
  ${w.pr ? `<section class="sec"><h2>${ext('#projects-' + (PG[w.pr.p] || w.pr.p), esc(PN[w.pr.p]))}</h2>${stepsHtml(w)}</section>` : ''}
  <section class="sec">${hoursField(w)}</section></article></div>`;
}
/* ------------------------------------------------------------ the year: what each stretch is for, papers, PS, and dates of your own */
const tm12 = m => clock(m).join(' '), dmr = (a, b) => `${dm(a)} to ${dm(b)}`;
function year() {
  const t = today(), P = allPapers().sort((a, b) => a.d.localeCompare(b.d) || a.a - b.a), own = Object.entries(S.s).filter(([k, r]) => /^od/.test(k) && r.v && !r.x && isDate(r.dt)).sort((a, b) => a[1].dt.localeCompare(b[1].dt)), ps = psAt();
  return `<h1>The plan</h1>${planTabs(1)}${strip(-1)}
  <section class="sec"><h2>What each stretch is for</h2><ol class="ckl yr">${X.ph.map(([n, a, z, h, o]) => `<li data-k="ph${a}"${t >= a && t <= z ? ' class="cur"' : ''}><a class="dt" href="#plan-${weekNo(a)}">${dmr(a, z)}</a><div><b>${esc(n)}.</b> ${esc(o)}.<p class="mut sm">${esc(h)}</p></div></li>`).join('')}</ol></section>
  <section class="sec"><h2>Papers</h2><p class="mut yrn">From the timetable as it stood on 23 December. Check them after registration on 6 January. A paper you move here moves in the plan too, but the revision days around it stay where they are.</p><ol class="ckl yr">${P.map(o => { const e = ui.pp === o.id, i = 'xp' + o.id; return `<li data-k="pp${o.id}"${o.off ? ' class="off"' : ''}><a class="dt" href="${dayHref(clampDay(o.d))}">${dm(o.d)}</a><div><b>${esc(nm(o.c))}</b> <span class="tagw">${o.k.toLowerCase()}${o.open ? ', open book' : ''}</span><p class="mut sm">${o.off ? 'Not one of your papers' : `${DN[dow(o.d)]}, ${tm12(o.a)} to ${tm12(o.z)}`}</p>${e ? `<div class="form pp"><label>Course<input class="inp" maxlength="60" data-a="text" data-m="s" data-i="xn${o.c}" data-f="v" value="${esc(nm(o.c))}"></label><label>Date<input class="inp" type="date" min="${FIRST}" max="${LAST}" data-a="text" data-m="s" data-i="${i}" data-f="dt" value="${o.d}"></label><label>Starts at<input class="inp" type="time" data-a="text" data-m="s" data-i="${i}" data-f="at" value="${o.at}"></label><button class="btn line" data-a="ppoff" data-i="${o.id}">${o.off ? 'Put it back' : 'I don’t have this one'}</button></div>` : ''}</div><button class="txt" data-a="pp" data-i="${o.id}" aria-expanded="${e}" aria-label="${e ? 'Done with' : 'Change'} ${esc(nm(o.c))} ${o.k.toLowerCase()}">${e ? 'Done' : 'Change'}</button></li>`; }).join('')}</ol></section>
  <section class="sec"><h2>Classes</h2><div class="cwk">${[1, 2, 3, 4, 5].map(d => `<div><h3>${DN[d]}</h3><ul>${X.c[d].map(([h, c, k]) => `<li><b>${h}</b> ${esc(nm(c))}${k ? `, ${k}` : ''}</li>`).join('')}</ul></div>`).join('')}</div><p class="mut yrn" style="margin-top:14px">The evening starts at 5:00, or after your last class on Fridays. Tuesdays and Sundays end early, because of the 8:00 tutorial the next morning.</p><div class="tks"><div class="tk"><input type="checkbox" id="hc" data-a="hc"${set('hc') ? '' : ' checked'}><label for="hc">Show my classes and coursework on each day</label></div></div></section>
  <section class="sec"><h2>Practice School</h2><p class="yrn">The plan assumes PS-II from early July to mid-December, with placements from January. Those were its dates in both 2025 and 2026. Yours come with the allotment.</p><ul class="pl pst">${X.ps.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul>
  <h3 id="psh" style="margin-top:22px">When can you sit down after work?</h3><div class="row" style="margin-top:8px"><div class="seg pick" role="group" aria-labelledby="psh" style="margin:0">${[1110, 1140, 1170, 1200, 1230, 1260].map(m => `<button data-a="ps" data-i="${m}" aria-pressed="${ps === m}">${tm12(m)}</button>`).join('')}</div></div><p class="mut sm" style="margin-top:8px">Every PS weekday starts then and takes about four hours.${ps > 1200 ? ' Weekday Codeforces rounds start at 8:05 pm, so they stay on weekends for you.' : ''}</p></section>
  <section class="sec"><h2>Your own dates</h2><p class="mut yrn">Quizzes, trips, project reviews, a deadline at PS. Each one shows at the top of its day.</p><form class="form" data-a="addo" style="margin-top:12px"><label>Date<input class="inp" type="date" name="d" required min="${FIRST}" max="${LAST}" value="${clampDay(t)}"></label><label class="wide2">What<input class="inp" name="v" maxlength="140" required placeholder="Analog quiz 2"></label><button class="btn">Add date</button></form>${own.length ? `<ol class="ckl yr">${own.map(([k, o]) => `<li data-k="${esc(k)}"><a class="dt" href="${dayHref(clampDay(o.dt))}">${dm(o.dt)}</a><div>${esc(o.v)}</div><button class="txt" data-a="del" data-m="s" data-i="${esc(k)}" data-n="Date">Delete</button></li>`).join('')}</ol>` : ''}</section>`;
}
/* ------------------------------------------------------------ all the lessons, in order, and one page for each */
const BACK = {}; for (const [d, y] of Object.entries(D.day)) for (const L of Object.values(y.bk || {})) for (const id of L) (BACK[id] ??= []).push(d);
const and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const LGR = LG => LS.filter(l => l.g === LG), rdg = m => m < 60 ? `${m} minutes` : `${Math.round(m / 60)} hours`;
const lRow = l => `<li class="${got(l) ? 'ok' : ''}" data-k="lr:${l.id}">${tick('l/' + l.id, `<a href="#lessons-${l.id}">${esc(l.t)}</a> <span class="tagw">${l.n ? esc(l.n) + ', ' : ''}${short(l.d).replace(/^\w+ /, '')}, ${l.m} min</span><span class="li">${md(l.i)}</span>`)}</li>`;
function lessonPage(l) {
  const G = LGR(l.g), i = G.indexOf(l), pv = G[i - 1], nx = G[i + 1], y = D.day[l.d], ids = l.k === 'v' ? [] : y[l.k]?.i || [];
  const nav = `<nav class="hop" aria-label="Lessons before and after">${pv ? `<a href="#lessons-${pv.id}" aria-label="Before this: ${esc(plain(pv.t))}">${CHEV(-1)}</a>` : ''}${nx ? `<a href="#lessons-${nx.id}" aria-label="Next: ${esc(plain(nx.t))}">${CHEV(1)}</a>` : ''}</nav>`;
  return `<p class="crumb"><a href="#lessons">Lessons</a><span aria-hidden="true">/</span><button class="txt" data-a="track" data-i="${esc(l.g)}" style="font-size:inherit">${esc(l.g)}</button></p><div class="wh lh"><h1>${esc(l.t)}</h1>${nav}</div>
  <p class="lead">${md(l.i)}</p><p class="mut" style="margin-top:8px">${l.n ? `<b>Also called:</b> ${esc(l.n)}. ` : ''}Lesson ${i + 1} of ${G.length}, about ${l.m} minutes. On the plan for <a href="${dayHref(l.d)}">${long(l.d)}</a>${BACK[l.id] ? `, and you’ll need it again on ${and(BACK[l.id].slice(0, 6).map(d => `<a href="${dayHref(d)}">${dm(d)}</a>`))}` : ''}.${l.w ? ` Asked by ${esc(l.w)}.` : ''}</p>
  <article class="lp">${lessonBody(l)}<div class="tks" style="margin-top:16px">${gotIt(l)}</div>${reps(l, 1)}</article>
  ${l.k === 'v' ? `<section class="sec"><h2>Now do it</h2><div class="tks">${y.v.l.map((s, j) => tick(`${l.d}/v/${j}`, md(s)) + lk(y.v.x?.[j])).join('')}</div></section>` : ids.length ? `<section class="sec"><h2>Use it on</h2>${list(ids, {k: 'lw', start: 1})}</section>` : ''}
  ${nx ? `<p class="nx"><a class="btn" href="#lessons-${nx.id}">Next: ${esc(nx.t)}</a></p>` : `<p class="nx"><a class="btn line" href="#lessons">All the lessons</a></p>`}`;
}
function lessons(arg) {
  if (LI[arg] !== undefined) return lessonPage(LS[LI[arg]]);
  const t = today(), n = LS.filter(got).length, q = ui.lq.trim().toLowerCase(), open = LS.filter(l => l.d <= t && !got(l)), next = LS.find(l => !got(l));
  const hit = q ? LS.filter(l => [l.t, l.n || '', l.i, l.g, l.w || '', l.b.join(' ')].join(' ').toLowerCase().includes(q)) : [];
  return `<h1>Lessons</h1><p class="lead">${LS.length} short lessons that start from your first program. Each one teaches a single idea, sits on the day you need it, and leads into the next.</p><p class="mut" style="margin-top:8px">${n} of ${LS.length} read. ${open.length ? `${pl(open.length, 'lesson')} so far ${open.length === 1 ? 'is' : 'are'} still open.` : 'You’re up to date.'}${next ? ` Next: <a href="#lessons-${next.id}">${esc(next.t)}</a>.` : ''}</p>
  <div class="filt" style="margin-top:18px"><input class="inp" type="search" placeholder="Search the lessons" aria-label="Search the lessons" data-a="findl" value="${esc(ui.lq)}"></div>
  ${q ? `<p class="mut" style="margin-bottom:10px">${hit.length ? pl(hit.length, 'lesson') : 'No lesson matches. Try a shorter word.'}</p><ol class="lsl">${hit.slice(0, 60).map(lRow).join('')}</ol>`
  : D.lp.map(([part, G]) => `<section class="sec part"><h2>${esc(part)}</h2>${G.map(g => { const L = LGR(g), k = 'L:' + g, o = ui.open.has(k), d = L.filter(got).length; return `<details class="grp" data-k="g:${esc(k)}" data-g="${esc(k)}"${o ? ' open' : ''}><summary><span>${esc(g)} <small>${from(L)}</small></span><span class="bar" role="img" aria-label="${d} of ${L.length} read">${d ? `<i class="g" style="width:${d / L.length * 100}%"></i>` : ''}</span><span class="ct">${d} of ${L.length}</span></summary><div>${o ? `<ol class="lsl">${L.map(lRow).join('')}</ol>` : ''}</div></details>`; }).join('')}</section>`).join('')}`;
}
const from = L => { const a = toD(L[0].d), b = toD(L[L.length - 1].d), m = x => MN[x.getUTCMonth()], s = m(a) === m(b) ? m(a) : `${m(a)} to ${m(b)}`; return s; };
const SRC = [['all', 'Everything', () => true], ['c', 'Core 445', x => x.k === 'c'], ['s', 'SQL', x => x.k === 's'], ['u', 'Unseen', x => x.k === 'u'], ['e', 'Classics', x => x.k === 'e' || x.k === 'j'], ['z', 'Codeforces', x => x.k === 'z'], ['k', 'CSES', x => x.k === 'k']];
const STS = [['all', 'All'], ['todo', 'To do'], ['g', 'Green'], ['y', 'Yellow'], ['r', 'Red'], ['due', 'Due now'], ['n', 'With a note'], ['x', 'Skipped']];
const bar = ids => { const n = ids.length || 1, c = s => ids.filter(id => st(id) === s).length; const g = c('g'), y = c('y'), r = c('r'); return `<span class="bar" role="img" aria-label="${g} green, ${y} yellow, ${r} red, ${ids.length - g - y - r} to do" title="${g} green, ${y} yellow, ${r} red, ${ids.length - g - y - r} to do">${[['g', g], ['y', y], ['r', r]].map(([k, v]) => v ? `<i class="${k}" style="width:${v / n * 100}%"></i>` : '').join('')}</span>`; };
function problems(sub) {
  const tabs = `<nav class="subn" aria-label="Problems">${[['', 'Problem list'], ['templates', 'C++ templates']].map(([k, t]) => `<a href="#problems${k ? '-' + k : ''}"${(sub || '') === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (sub === 'templates') return `<h1>C++ templates</h1>${tabs}<p class="lead" style="margin:0 0 8px">Twelve patterns behind the harder weeks. Type each one out, then write your own version from memory the next day. Every snippet assumes <code>#include &lt;bits/stdc++.h&gt;</code> and <code>using namespace std;</code>.</p>${D.tp.map((x, i) => `<section class="sec" data-k="tp${i}"><h2>${esc(x.t)}</h2><p class="mut">${esc(x.n)}</p><div class="code"><button data-a="copy" data-i="${i}">Copy</button><pre tabindex="0">${esc(x.c)}</pre></div></section>`).join('')}`;
  const src = SRC.find(x => x[0] === ui.src), q = ui.q.trim().toLowerCase(), t = today(), base = ALL.filter(id => src[2](I[id]));
  const hit = id => { const x = I[id], s = st(id); if (q && !(x.t.toLowerCase().includes(q) || String(x.n || '') === q || (x.c || '').toLowerCase() === q || (TOP[x.p] || '').toLowerCase().includes(q) || (S.i[id]?.n || '').toLowerCase().includes(q))) return false;
    return ui.st === 'all' ? true : ui.st === 'todo' ? !s : ui.st === 'due' ? !!dueOn(id) && dueOn(id) <= t : ui.st === 'n' ? !!S.i[id]?.n : s === ui.st; };
  const narrow = q || ui.st !== 'all', found = base.filter(hit).sort((a, b) => I[a].d.localeCompare(I[b].d) || (I[a].n || 0) - (I[b].n || 0)), cap = ui.all.has('find') || found.length <= 70 ? found.length : 60;
  const groups = D.top.filter(([k]) => k !== 'M0').map(([k, n]) => [k, n, found.filter(id => I[id].p === k)]).filter(x => x[2].length);
  const done = base.filter(solved).length;
  return `<h1>Problems</h1>${tabs}<div class="filt"><input class="inp" type="search" placeholder="Search by name, number or topic" aria-label="Search problems" data-a="find" value="${esc(ui.q)}"><div class="seg" role="group" aria-label="Which problems">${SRC.map(([k, l]) => `<button data-a="src" data-i="${k}" aria-pressed="${ui.src === k}">${l}</button>`).join('')}</div><div class="seg" role="group" aria-label="Which results">${STS.map(([k, l]) => `<button data-a="fst" data-i="${k}" aria-pressed="${ui.st === k}">${l}</button>`).join('')}</div></div>
  ${narrow ? `<p class="mut" style="margin-bottom:10px">${found.length ? pl(found.length, 'problem') : 'No problem matches. Clear the search or pick another filter.'}</p>${found.length ? list(found.slice(0, cap), {k: 'f', start: 1}) : ''}${found.length > cap ? `<p style="margin-top:14px"><button class="btn line" data-a="all" data-i="find">Show all ${found.length}</button></p>` : ''}`
  : `<p class="mut" style="margin-bottom:10px">${done} of ${base.length} solved. Open a topic to see its problems.</p>${groups.map(([k, n, ids]) => { const o = ui.open.has(k), d = ids.filter(solved).length; return `<details class="grp" data-k="g:${k}" data-g="${k}"${o ? ' open' : ''}><summary><span>${esc(n)}</span>${bar(ids)}<span class="ct">${d} of ${ids.length}</span></summary><div>${o ? list(ids, {k: 'g', start: 1}) : ''}</div></details>`; }).join('')}`}`;
}
/* ------------------------------------------------------------ Codeforces: this week, the ladder, rounds and rating, how it works */
const liveR = () => Object.entries(S.r).filter(([, r]) => !r.x && r.n !== undefined && r.n !== '').sort((a, b) => (b[1].d || '').localeCompare(a[1].d || '') || b[1].u - a[1].u);
const ratings = () => liveR().filter(([, r]) => r.k === 'l' && +r.a > 0 && isDate(r.d)).map(([k, r]) => [r.d, +r.a, k]).reverse();
const LADDER = D.wk.filter(w => w.z).flatMap(w => w.z.i);
const CFT = {'': 'This week', ladder: 'Ladder', rounds: 'Rounds and rating', how: 'How it works'};
const rName = k => { const m = /^w(\d+)(b?)$/.exec(k), w = m && D.wk[D.ix[+m[1]]], c = w?.z && RC(w, m[2]); return S.r[k]?.c || (c && S.r[k]?.k !== 'l' ? c.n : 'Live round'); };
const dm = d => `${toD(d).getUTCDate()} ${MN[toD(d).getUTCMonth()].slice(0, 3)}`;
const target = d => D.cf.tg.find(x => x[0] >= d) || D.cf.tg[D.cf.tg.length - 1];
function codeforces(arg) {
  const num = /^\d+$/.test(arg) ? clamp(+arg, 0, 52) : -1, sub = num < 0 && CFT[arg] ? arg : '', t = today(), R = ratings(), now = R.length ? R[R.length - 1][1] : 0, best = Math.max(0, ...R.map(x => x[1]));
  const head = `<h1>Codeforces</h1><nav class="subn" aria-label="Codeforces">${Object.entries(CFT).map(([k, n]) => `<a href="#codeforces${k ? '-' + k : ''}"${k === sub ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  if (sub === 'how') return head + D.cf.hw.map(([h, o, L]) => `<section class="sec how"><h2>${esc(h)}</h2><${o ? 'ol' : 'ul'}>${L.map(x => `<li>${md(x)}</li>`).join('')}</${o ? 'ol' : 'ul'}></section>`).join('') +
    `<section class="sec"><h2>Starter file</h2><p class="mut">Copy it once, then begin every problem from it.</p><div class="code"><button data-a="copy" data-i="cf">Copy</button><pre tabindex="0">${esc(D.cf.code)}</pre></div></section>` +
    D.cf.lk.map(([h, L]) => `<section class="sec"><h2>${esc(h)}</h2><ul class="lks">${L.map(([n, u, x]) => `<li>${Array.isArray(u) ? `<span>${esc(n)}</span><span class="row">${u.map(([a, b]) => ext(b, esc(a))).join('')}</span>` : ext(u, esc(n))}${x ? `<span class="mut">${esc(x)}</span>` : ''}</li>`).join('')}</ul></section>`).join('');
  if (sub === 'ladder') {
    const g = (k, name, ids, more) => { const o = ui.open.has(k), d = ids.filter(solved).length; return `<details class="grp" data-k="g:${k}" data-g="${k}"${o ? ' open' : ''}><summary><span>${name}</span>${bar(ids)}<span class="ct">${d} of ${ids.length}</span></summary><div>${o ? more + list(ids, {k: 'z', start: 1}) : ''}</div></details>`; };
    return head + `<p class="lead" style="margin:0 0 20px">${LADDER.filter(solved).length} of ${LADDER.length} solved. It climbs from 800 to 1700, a few problems every weekday, and each week’s problems share one idea.</p>${D.wk.filter(w => w.z).map(w => g('zw' + w.n, `Week ${w.n}. ${esc(w.z.t)} <small>${w.z.r.join(' and ')}</small>`, w.z.i, `<p class="mut">${esc(w.z.g)}</p>${lk(w.z.le)}`)).join('')}<h2 style="margin:34px 0 10px;font-size:26px">Spares, by rating</h2><p class="mut" style="margin-bottom:12px">Two of these come up on their own when your rating is under the line. They’re also good for an evening that ends early, and don’t count towards the plan.</p>${[...new Set(D.cf.sp.map(id => I[id].r))].sort((a, b) => a - b).map(v => g('zs' + v, `Rated ${v}`, D.cf.sp.filter(id => I[id].r === v), '')).join('')}`;
  }
  if (sub === 'rounds') {
    const L = liveR(), P = D.wk.flatMap(w => [...(w.z?.c2 ? [[w, 1, add(w.a, 1)]] : []), ...(w.z?.c ? [[w, 0, roundDay(w)]] : [])]).sort((a, b) => a[2].localeCompare(b[2]));
    return head + `<p class="big" style="max-width:none">${now ? `Rated ${now.toLocaleString('en-IN')}${best > now ? `, best ${best.toLocaleString('en-IN')}` : ''}` : L.length ? pl(L.length, 'round') + ' played' : 'No rounds yet'}</p><p class="lead">${R.length && R.length < 6 ? `${pl(6 - R.length, 'more rated round')} until the number means something. ` : ''}1400 by 5 September is the floor, and 1600 by 19 December is the goal. To get there, Codeforces takes the first hour of every evening and a round every week, two in summer. That’s ${D.cf.hr[0]} hours a week in term and during PS, and ${D.cf.hr[1]} in summer.</p><p class="mut" style="max-width:68ch;margin-top:8px">Nobody can promise you a rating, so the plan checks. After six rated rounds, being more than 75 points under the line adds two problems a night until you’re back.${behind(clampDay(t)) ? ` <b>You’re ${behind(clampDay(t))} under it now.</b>` : ''}</p>
    <div class="fig" id="rating"></div>
    <section class="sec"><h2>Targets</h2><ol class="ckl">${D.cf.tg.map(([d, r, n, look, miss], i) => { const ok = r ? best >= r : R.length > 0; return `<li data-k="tg${i}"><span class="dt">${dm(d)}</span><div><b>${esc(n)}.</b> ${esc(look)}.</div><span class="${ok ? 'okk' : 'mut'} sm">${ok ? 'Reached' : d < t ? 'Not yet' : `in ${pl(diff(t, d), 'day')}`}</span>${!ok && d < t ? `<p class="miss"><b>What changes:</b> ${esc(miss)}.</p>` : ''}</li>`; }).join('')}</ol></section>
    <section class="sec"><h2>Add an extra round</h2><p class="mut" style="margin-bottom:12px">The weekly round is logged on its own evening. This is for any other one you play.</p><form class="form" data-a="addr"><label>Date<input class="inp" type="date" name="d" required value="${t}" max="${t}"></label><label>Round<input class="inp" name="c" maxlength="80" placeholder="Round 1150 (Div. 2)"></label><label>Kind<select class="inp" name="k"><option value="l">Live and rated</option><option value="v">Past contest</option></select></label><label>Solved<input class="inp" type="number" name="n" min="0" max="12" required inputmode="numeric"></label><label>New rating<input class="inp" type="number" name="a" min="0" max="4000" inputmode="numeric"></label><label class="wide">The first one you missed, and why<input class="inp" name="f" maxlength="300"></label><button class="btn">Add round</button></form></section>
    ${L.length ? `<section class="sec"><h2>Rounds played</h2><ol class="ckl rds">${L.map(([k, r]) => `<li data-k="r:${esc(k)}"><span class="dt">${isDate(r.d) ? dm(r.d) : ''}</span><div><b>${esc(rName(k))}</b> <span class="tagw">${r.k === 'l' ? '' : 'past contest, '}${+r.n} solved${r.k === 'l' && +r.a ? ', rated ' + +r.a : ''}</span>${r.f ? `<p class="mut sm">${esc(r.f)}</p>` : ''}</div>${/^w\d+b?$/.test(k) ? '' : `<button class="txt" data-a="del" data-m="r" data-i="${esc(k)}" data-n="Round">Delete</button>`}</li>`).join('')}</ol></section>` : ''}
    <section class="sec"><h2>A contest for every week</h2><p class="mut" style="margin-bottom:10px">Play a live one when there is one. These are for the weeks when there isn’t, and for the second round on summer Tuesdays.</p><ol class="ckl rds">${P.map(([w, two, d]) => { const c = RC(w, two); return `<li data-k="p:${w.n}${two ? 'b' : ''}"><span class="dt">${dm(d)}</span><div>${ext(cUrl(w, two), esc(c.n))} <span class="tagw">${hrs(c.m)}. Aim for ${c.a}</span></div>${played(w, two) ? `<span class="okk sm">${+rec(w, two).n} solved</span>` : `<a class="txt" href="#codeforces-${w.n}">Week ${w.n}</a>`}</li>`; }).join('')}</ol></section>`;
  }
  const n = num < 0 ? weekNo(t) : num, w = D.wk[D.ix[n]], z = w.z, i = D.ix[n], pv = D.wk.slice(0, i).filter(x => x.z).pop(), nx = D.wk.slice(i + 1).find(x => x.z), tg = target(clampDay(t));
  const top = `<div class="wh"><h2>${z ? `Week ${n}: ${esc(z.t)}` : `Week ${n}`}</h2><nav class="hop" aria-label="Weeks before and after">${pv ? `<a href="#codeforces-${pv.n}" aria-label="Week ${pv.n}">${CHEV(-1)}</a>` : ''}${nx ? `<a href="#codeforces-${nx.n}" aria-label="Week ${nx.n}">${CHEV(1)}</a>` : ''}</nav></div><p class="mut" style="margin-top:4px">${esc(w.dt)}</p>`;
  if (!z) return head + top + `<p class="lead">No Codeforces this week. Exams come first.</p>`;
  const days = inWeek(w).filter(d => D.day[d].z);
  return head + top + `<p class="goal" style="margin-top:12px">${esc(z.g)}</p>${lk(z.le)}
  <p class="mut" style="margin-top:14px">${z.i.filter(solved).length} of ${z.i.length} solved, rated ${z.r.join(' and ')}. ${now ? `You’re at ${now}. ` : ''}Next target: ${tg[1] ? `${tg[1]} by ${long(tg[0])}` : `your first live round, by ${long(tg[0])}`}.${R.length > 5 ? (g => g > 75 ? ` <b>You’re ${g} points under <a href="#codeforces-rounds">the line</a></b>, so each evening starts with two extra problems.` : g > 0 ? ` You’re ${g} points under <a href="#codeforces-rounds">the line</a>, which is close enough.` : ` You’re on <a href="#codeforces-rounds">the line</a>${g < -9 ? `, with ${-g} points to spare` : ''}.`)(lineAt(clampDay(t)) - now) : ''}</p>
  <div class="cfw" style="margin-top:20px">${days.map(d => { const x = toD(d); return `<section class="dayr${d === t ? ' td' : ''}" data-k="z${d}"><a href="${dayHref(d)}">${DN[x.getUTCDay()].slice(0, 3)}<small> ${x.getUTCDate()} ${MN[x.getUTCMonth()].slice(0, 3)}</small></a><div>${D.day[d].z.i ? list(D.day[d].z.i, {k: 'zw', start: 1, nr: z.r.length < 2}) : ''}${(D.day[d].z.l || []).length ? `<div class="tks">${D.day[d].z.l.map((q, j) => tick(`${d}/z/${j}`, md(q))).join('')}</div>` : ''}</div></section>`; }).join('')}</div>
  ${z.c2 ? `<section class="sec" style="max-width:720px"><p class="mut" style="margin-bottom:6px">${long(add(w.a, 1))}, 5:00 pm</p>${roundHtml(w, add(w.a, 1), 1)}</section>` : ''}
  <section class="sec" style="max-width:720px">${z.c ? `<p class="mut" style="margin-bottom:6px">${long(roundDay(w))}, 8:05 pm</p>${roundHtml(w, roundDay(w))}` : `<h3>Codeforces round</h3><p class="sub">${esc(z.no)}</p>`}</section>
  ${z.c ? `<section class="sec" style="max-width:720px"><h3>After the round</h3><div class="tks" style="margin-top:8px">${tick(`r/${w.n}/up`, 'Solved the first problem I missed')}</div></section>` : ''}`;
}
function drawRating() {
  const el = $('#rating'); if (!el) return;
  const R = ratings(), W = Math.max(300, el.clientWidth), H = W < 560 ? 250 : 310, L = 44, Rr = 16, Tp = 14, Bt = 28, lo = Math.min(800, ...R.map(x => Math.floor(x[1] / 200) * 200)), hi = Math.max(1700, ...R.map(x => x[1] + 60)), n = diff(FIRST, LAST), x = d => L + clamp(diff(FIRST, d), 0, n) / n * (W - L - Rr), y = v => Tp + (hi - v) / (hi - lo) * (H - Tp - Bt);
  let g = ''; const nm = {1200: 'Pupil', 1400: 'Specialist', 1600: 'Expert'};
  for (let v = lo; v <= hi; v += 200) g += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>${nm[v] ? `<text x="${L + 6}" y="${y(v) - 5}">${nm[v]}</text>` : ''}`;
  for (let m = 1; m <= 12; m++) if (W > 560 || m % 2) g += `<text x="${x(`2027-${two(m)}-01`)}" y="${H - 8}">${MN[m - 1].slice(0, 3)}</text>`;
  const G = D.cf.tg.filter(t => t[1]), pt = t => `${x(t[0]).toFixed(1)} ${y(t[1]).toFixed(1)}`, a = CFL;
  g += `<path d="M${a.map(pt).join('L')}" fill="none" stroke="var(--ink2)" stroke-width="2"/>${G.map(t => `<circle cx="${x(t[0])}" cy="${y(t[1])}" r="4" fill="var(--bg)" stroke="var(--ink2)" stroke-width="2"/>`).join('')}<text class="nm" x="${x(a[2][0]) - 8}" y="${y(a[2][1]) - 10}" text-anchor="end">The line</text>`;
  if (R.length) { const e = R[R.length - 1], side = x(e[0]) > W - 130; g += `<path d="M${R.map(pt).join('L')}" fill="none" stroke="var(--g3)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${R.map(t => `<circle cx="${x(t[0])}" cy="${y(t[1])}" r="${W < 560 ? 4 : 5}" fill="var(--g3)" stroke="var(--bg)" stroke-width="${W < 560 ? 1 : 2}"/>`).join('')}<text class="nm" x="${x(e[0]) + (side ? -10 : 10)}" y="${clamp(y(e[1]) + 20, 14, H - Bt - 4)}" text-anchor="${side ? 'end' : 'start'}">You, ${e[1]}</text>`; }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Your Codeforces rating against the targets: ${and(G.map(t => `${t[1]} in ${MN[toD(t[0]).getUTCMonth()]}`))}. ${R.length ? `You’re at ${R[R.length - 1][1]} after ${pl(R.length, 'rated round')}.` : 'No rated rounds yet.'}">${g}</svg>`;
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; el.append(tip);
  el.onpointermove = e => { const b = el.getBoundingClientRect(), px = (e.clientX - b.left) * W / b.width, c = [...R.map(t => [x(t[0]), `${short(t[0])}<br><b>${t[1]}</b>, ${esc(rName(t[2]))}`]), ...G.map(t => [x(t[0]), `${short(t[0])}<br>Target <b>${t[1]}</b>`])].sort((p, q) => Math.abs(p[0] - px) - Math.abs(q[0] - px))[0]; tip.hidden = false; tip.innerHTML = c[1]; tip.style.left = clamp(c[0] + 12 + tip.offsetWidth > W ? c[0] - tip.offsetWidth - 12 : c[0] + 12, 0, W) + 'px'; tip.style.top = '8px'; };
  el.onpointerleave = () => { tip.hidden = true; };
}
const projWeeks = id => D.wk.filter(w => w.pr && (PG[w.pr.p] || w.pr.p) === id);
const projSteps = id => projWeeks(id).flatMap(w => w.pr.s.flatMap((s, j) => extra(s) ? [] : `p/${w.n}/${j}`));
function projects(id) {
  id = ['all', ...D.pr.map(p => p.id), 'rules'].includes(id) ? id : (() => { const p = weekOf(today()).pr?.p; return p ? PG[p] || p : 'all'; })();
  const tabs = `<nav class="subn" aria-label="Projects">${[['all', 'All four'], ...D.pr.map(p => [p.id, p.t]), ['rules', 'How to build them']].map(([k, t]) => `<a href="#projects-${k}"${k === id ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`, t = today();
  if (id === 'rules') return `<h1>Projects</h1>${tabs}${D.rules.map(([h, L]) => `<section class="sec"><h2>${esc(h)}</h2><ul class="rules">${L.map(r => `<li>${md(r)}</li>`).join('')}</ul></section>`).join('')}`;
  if (id === 'all') return `<h1>Projects</h1>${tabs}<p class="lead">Four, one after another, and each shows something the others can’t.</p><ol class="prs">${D.pr.map(p => { const L = projSteps(p.id), d = L.filter(tk).length; return `<li><h2><a href="#projects-${p.id}">${esc(p.t)}</a></h2><p class="mut">${esc(p.kind)}. ${esc(p.dt)}.</p><p>${md(p.b)}</p><div class="meter" role="img" aria-label="${d} of ${L.length} steps done"><i style="width:${d / L.length * 100}%"></i></div><p class="mut sm">${d} of ${L.length} steps done. Lead with it for ${esc(p.best[0].toLowerCase() === 'a' && p.best[1] === 'I' ? p.best : p.best[0].toLowerCase() + p.best.slice(1))}</p></li>`; }).join('')}</ol>`;
  const p = D.pr.find(x => x.id === id), ws = projWeeks(id), all = projSteps(id), d = all.filter(tk).length;
  return `<h1>Projects</h1>${tabs}<p class="big">${esc(p.t)}</p><p class="mut">${esc(p.kind)}</p><p class="lead">${md(p.b)}</p><div class="meter" role="img" aria-label="${d} of ${all.length} steps done"><i style="width:${d / all.length * 100}%"></i></div><p class="mut">${d} of ${all.length} steps done, ${p.dt}</p>
  <section class="sec"><h2>Why it stands out</h2><ul class="why">${p.why.map(s => `<li>${md(s)}</li>`).join('')}</ul><p class="mut" style="margin-top:10px"><b>Lead with it for:</b> ${esc(p.best)}</p></section>
  <section class="sec"><h2>The line on your resume</h2>${p.early ? `<p class="mut">By 28 February:</p><p class="rl" style="margin:6px 0 16px">${md(p.early)}</p><p class="mut" style="margin-bottom:6px">Once it predicts matches:</p>` : ''}<p class="rl">${md(p.line)}</p><p class="mut" style="margin-top:10px">Fill these in as you go:</p><ul class="why" style="margin-top:6px">${p.nums.map(s => `<li>${md(s)}</li>`).join('')}</ul></section>
  <section class="sec"><h2>If you fall behind</h2><p style="max-width:68ch">${md(p.fall)}</p></section>
  <section class="sec"><h2>Build order</h2><div class="steps">${ws.map(w => `<div class="stp${t >= w.a && t <= w.b ? ' cur' : ''}" data-k="s${w.n}"><div><h3>${ext('#plan-' + w.n, 'Week ' + w.n)}</h3><p class="sm mut">${esc(w.dt)}</p></div><div>${w.pr.p !== id ? `<p><b>${PN[w.pr.p]}</b></p>` : ''}${stepsHtml(w)}</div></div>`).join('')}</div></section>
  <section class="sec">${p.x.map(([h, L]) => `<details class="fold"><summary>${esc(h)}</summary><ul>${L.map(s => `<li>${md(s)}</li>`).join('')}</ul></details>`).join('')}<details class="fold"><summary>Questions you’ll get on it</summary><ul>${D.qg.find(g => g.t === p.t).q.map(s => `<li>${md(s)}</li>`).join('')}</ul></details></section>`;
}
const STG = ['To apply', 'Applied', 'Test', 'Interview', 'Offer', 'Closed'], TYP = ['DSA', 'Design', 'Project', 'Case', 'HR'];
const liveV = () => Object.entries(S.v).filter(([, r]) => !r.x && r.d).sort((a, b) => b[1].d.localeCompare(a[1].d) || b[1].u - a[1].u);
const liveA = () => Object.entries(S.a).filter(([, r]) => !r.x && r.co !== undefined);
const nice = {mocks: 'Mock tests', say: 'Say it aloud', log: 'Mock interviews', companies: 'Companies', asked: 'What gets asked'};
const RN = {'#projects-f': 'Football platform', '#projects-d': 'Your own database', '#projects-r': 'Cache research', '#projects-c': 'AI data analyst', '#projects': 'All four projects', '#codeforces': 'Codeforces', '#interviews-log': 'Mock interviews', '#problems-templates': 'C++ templates'};
const refName = r => RN[r] || (r.startsWith('#interviews-mocks-') ? D.mk[r.slice(18)].n + ' mock' : r.startsWith('#interviews-say-') ? 'Questions: ' + D.qg.find(g => g.id === r.slice(16)).t.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) : r.startsWith('#day-') ? short(r.slice(5)) : r);
const refs = R => R.length ? R.map(r => r[0] === '#' ? `<a href="${r}">${esc(refName(r))}</a>` : (l => `<a href="#lessons-${r}"${got(l) ? ' class="rd"' : ''}>${esc(l.t)} <small>${got(l) ? 'read' : short(l.d).replace(/^\w+ /, '')}</small></a>`)(LS[LI[r]])).join('') : '<span class="mut">Not in the plan. If you apply for that role, revise your maths courses the week before.</span>';
function interviews(sub, arg) {
  sub = nice[sub] ? sub : 'mocks'; const t = today();
  const head = `<h1>Interviews</h1><nav class="subn" aria-label="Interviews">${Object.entries(nice).map(([k, n]) => `<a href="#interviews-${k}"${k === sub ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  if (sub === 'mocks') {
    const L = Object.entries(D.mk), done = L.filter(([k]) => S.m[k]?.r).length, pass = L.filter(([k]) => S.m[k]?.r === 'pass').length, nx = L.find(([k, m]) => m.d >= t && !S.m[k]?.r);
    return head + `<p class="lead" style="margin:0 0 20px">22 tests that copy the timing and mix of a real one, with problems you won’t have seen. ${done ? `${pass} passed out of ${done} taken.` : ''}${nx ? ` Next: <a href="#interviews-mocks-${nx[0]}">${esc(nx[1].n)}</a> on ${long(nx[1].d)}.` : ''}</p>${L.map(([k, m]) => { const r = S.m[k] || {}, open = arg === k; return `<section class="mkc" id="mock-${k}" data-k="mk:${k}"><div>${short(m.d)}</div><div><h3>${open ? esc(m.n) : `<a href="#interviews-mocks-${k}" style="color:inherit">${esc(m.n)}</a>`}${r.r ? `<span class="tagw">${r.r === 'pass' ? 'passed' : 'missed'}${r.sc ? ', ' + esc(r.sc) : ''}</span>` : ''}</h3>${open ? `<div style="margin-top:10px">${mockCard(k)}</div>` : `<p class="mut">${esc(plain(m.b).split('. ')[0])}. Pass: ${esc(m.ok)}.</p>`}</div></section>`; }).join('')}`;
  }
  if (sub === 'say') {
    const g = D.qg.find(x => x.id === arg);
    if (ui.quiz && g && ui.quiz.g === g.id) return head + quiz(g);
    const stat = k => ({ok: 'clear', again: 'had to think'}[S.q[k]?.r] || '');
    if (g) return head + `<p><a href="#interviews-say">All subjects</a></p><h2 style="margin-top:14px;font-size:34px">${esc(g.t)}</h2><p class="lead">${esc(g.n || 'Under a minute each. If you stop to think, it comes back the next evening.')}</p><p style="margin:16px 0 20px"><button class="btn" data-a="quiz" data-i="${g.id}">Ask me one at a time</button></p><ul class="says">${g.q.map((q, j) => { const k = `${g.id}-${j}`, o = ui.ans.has(k); return `<li data-k="a:${k}"><p>${md(q)}${stat(k) ? ` <span class="tagw">${stat(k)}</span>` : ''}</p><div class="row"><button class="txt" data-a="ans" data-i="${k}" aria-expanded="${o}">${o ? 'Hide' : 'Answer'}</button></div>${o ? answer(g, j) : ''}</li>`; }).join('')}</ul>`;
    return head + `<p class="lead" style="margin:0 0 20px">Under a minute each, out loud. If you stop to think, the question comes back the next evening.</p><table class="tbl"><thead><tr><th>Subject</th><th class="n">Clear</th><th class="n">Had to think</th></tr></thead><tbody>${D.qg.map(g => { const c = s => g.q.filter((_, j) => S.q[`${g.id}-${j}`]?.r === s).length; return `<tr><td><a href="#interviews-say-${g.id}">${esc(g.t)}</a></td><td class="n">${c('ok')} of ${g.q.length}</td><td class="n">${c('again') || ''}</td></tr>`; }).join('')}</tbody></table><section class="sec"><h2>How each round runs</h2><ul class="pl">${D.how.map(([a, b]) => `<li style="grid-template-columns:minmax(110px,190px) minmax(0,1fr)"><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul></section>`;
  }
  if (sub === 'asked') return head + `<p class="lead" style="margin:0 0 20px">What the software, data, analytics and product interviews in your Chronicles asked, and where you learn each thing here. The numbers show how many of the 278 write-ups mention it. The last group goes past them: AI work that newer job descriptions ask for.</p>${D.cv.map(([g, L]) => { const k = 'C:' + g, o = ui.open.has(k); return `<details class="grp two" data-k="g:${esc(k)}" data-g="${esc(k)}"${o ? ' open' : ''}><summary><span>${esc(g)}</span><span class="ct">${pl(L.length, 'topic')}</span></summary><div>${o ? `<ul class="cv">${L.map(([t, w, n, R]) => `<li><p><b>${esc(t)}</b>${n ? ` <span class="tagw">${n} write-ups</span>` : ''}</p><p class="mut sm">${esc(w[0].toUpperCase() + w.slice(1))}</p><p class="rf">${refs(R)}</p></li>`).join('')}</ul>` : ''}</div></details>`; }).join('')}`;
  if (sub === 'log') {
    const L = liveV();
    return head + `<p class="lead" style="margin:0 0 20px">${L.length ? `${L.length} of 15 done.` : 'None yet.'} Five by 31 October and 15 by 24 December.</p>
    <form class="form" data-a="addv"><label>Date<input class="inp" type="date" name="d" required value="${t}"></label><label>With<input class="inp" name="w" maxlength="80" placeholder="A friend or a senior"></label><label>Type<select class="inp" name="t">${TYP.map(x => `<option>${x}</option>`).join('')}</select></label><label>Score out of 5<input class="inp" type="number" name="s" min="0" max="5" step="0.5" inputmode="decimal"></label><label class="wide">One thing to fix<input class="inp" name="f" maxlength="300"></label><button class="btn">Add interview</button></form>
    ${L.length ? `<table class="tbl stack"><thead><tr><th>Date</th><th>With</th><th>Type</th><th class="n">Score</th><th>One thing to fix</th><th></th></tr></thead><tbody>${L.map(([k, r]) => `<tr data-k="${k}"><td>${isDate(r.d) ? short(r.d) : ''}</td><td>${esc(r.w)}</td><td>${esc(r.t)}</td><td class="n">${r.s === '' || r.s == null ? '' : esc(r.s) + ' of 5'}</td><td>${esc(r.f)}</td><td><button class="txt" data-a="del" data-m="v" data-i="${k}" data-n="Interview">Delete</button></td></tr>`).join('')}</tbody></table>` : ''}`;
  }
  const L = liveA().sort((a, b) => STG.indexOf(a[1].st) - STG.indexOf(b[1].st) || (a[1].by || '9').localeCompare(b[1].by || '9') || a[1].co.localeCompare(b[1].co)), ready = L.filter(([, r]) => D.sheet.every((_, j) => r['q' + j])).length;
  return head + `<p class="lead" style="margin:0 0 20px">One line for each company, and a one-page sheet behind it. ${L.length ? `${ready} of ${L.length} sheets filled in.` : 'Aim for 20 sheets between 17 and 31 December.'}</p>
  <form class="form" data-a="adda"><label>Company<input class="inp" name="co" maxlength="80" required></label><label>Role<input class="inp" name="ro" maxlength="80"></label><label>Apply by<input class="inp" type="date" name="by"></label><button class="btn">Add company</button></form>
  ${L.map(([k, r]) => { const o = ui.co === k; return `<section class="mkc" data-k="co:${k}"><div>${isDate(r.by) ? 'By ' + short(r.by) : ''}</div><div><div class="row" style="justify-content:space-between"><h3><button data-a="cop" data-i="${k}" aria-expanded="${o}" style="text-align:left;text-decoration:underline;text-decoration-color:var(--chalk);text-underline-offset:3px">${esc(r.co || 'No name')}</button>${r.ro ? `<span class="tagw">${esc(r.ro)}</span>` : ''}</h3><label class="row sm mut">Stage <select class="inp" style="width:auto;height:36px" data-a="sel" data-m="a" data-i="${k}" data-f="st">${STG.map(x => `<option${x === r.st ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>${o ? `<div class="mock" style="margin-top:14px"><div class="form" style="margin:0"><label>Company<input class="inp" data-a="text" data-m="a" data-i="${k}" data-f="co" value="${esc(r.co)}"></label><label>Role<input class="inp" data-a="text" data-m="a" data-i="${k}" data-f="ro" value="${esc(r.ro)}"></label><label>Apply by<input class="inp" type="date" data-a="text" data-m="a" data-i="${k}" data-f="by" value="${esc(r.by)}"></label><label>Test on<input class="inp" type="date" data-a="text" data-m="a" data-i="${k}" data-f="te" value="${esc(r.te)}"></label></div>${D.sheet.map((q, j) => `<label class="fld">${esc(q)}<textarea class="inp" rows="2" data-a="text" data-m="a" data-i="${k}" data-f="q${j}">${esc(r['q' + j] || '')}</textarea></label>`).join('')}<p><button class="txt" data-a="del" data-m="a" data-i="${k}" data-n="Company">Delete this company</button></p></div>` : ''}</div></section>`; }).join('')}`;
}
function quiz(g) {
  const z = ui.quiz, id = z.order[z.pos];
  if (id == null) { const a = z.order.filter(j => S.q[`${g.id}-${j}`]?.r === 'again').length; return `<div class="quiz"><p class="q">${a ? `${z.order.length - a} clear, ${a} to say again tomorrow` : `All ${z.order.length} clear`}</p><div class="row"><button class="btn" data-a="quiz" data-i="${g.id}">Go again</button><button class="btn line" data-a="quizend">Back to the list</button></div></div>`; }
  return `<div class="quiz"><p class="mut">${esc(g.t)}, ${z.pos + 1} of ${z.order.length}</p><p class="q" id="ask" tabindex="-1">${md(g.q[id])}</p><p class="cl" id="qclock" role="timer">${qclock()}</p>${ui.ans.has(`${g.id}-${id}`) ? answer(g, id) : `<button class="txt" data-a="ans" data-i="${g.id}-${id}">Show the answer</button>`}<div class="row"><button class="btn" data-a="qres" data-i="${g.id}-${id}" data-s="ok" data-q="1">Said it clearly</button><button class="btn line" data-a="qres" data-i="${g.id}-${id}" data-s="again" data-q="1">Had to think</button><button class="txt" data-a="quizend">Stop</button></div></div>`;
}
const qclock = () => { const s = Math.floor((Date.now() - ui.quiz.t) / 1000), lim = ui.quiz.g === 'stories' ? 90 : 60; return s <= lim ? `0:${two(s)}`.replace(/^0:(6\d|7\d|8\d|90)$/, (_, x) => `1:${two(x - 60)}`) : `${Math.floor(s / 60)}:${two(s % 60)}, over`; };

/* ------------------------------------------------------------ progress */
function activity() {
  const m = {}; const hit = d => { if (isDate(d)) m[d] = (m[d] || 0) + 1; };
  for (const id of known()) { const r = S.i[id]; if (solved(id)) hit(r.d); (r.k || []).forEach(hit); }
  for (const r of Object.values(S.t)) if (r.v) hit(isDate(r.d) ? r.d : studyDay(r.u));
  for (const r of Object.values(S.m)) if (r.r && r.d) hit(r.d);
  for (const [, r] of liveV()) hit(r.d);
  for (const [, r] of liveR()) hit(r.d);
  return m;
}
function progress() {
  const t = clampDay(today()), on = id => st(id) !== 'x', done = ALL.filter(solved), due = ALL.filter(id => I[id].d <= t && on(id)), gap = done.length - due.length, act = activity();
  const nights = Object.keys(act).filter(d => d >= FIRST && d <= t).length, bk = set('bk', 0), hw = D.wk.filter(w => S.h[w.n]?.v > 0), rate = ['work', 'final'].includes(weekOf(t).k) ? 2 : 4;
  const say = !done.length ? `${pl(due.length, 'problem')} planned so far. Mark your first one tonight.` : gap >= 0 ? (gap ? `${pl(gap, 'problem')} ahead of the plan.` : 'Exactly on plan.') : `${pl(-gap, 'problem')} behind the plan, about ${pl(Math.ceil(-gap / rate), 'evening')} of work.`;
  return `<h1>Progress</h1><p class="big" style="margin-top:14px;max-width:none">${done.length ? `${pl(done.length, 'problem')} solved, and ${due.length} planned by today` : 'Nothing solved yet'}</p><p class="lead">${say} You’ve put something in on ${pl(nights, 'day')} out of ${diff(FIRST, t) + 1}.</p><p style="margin-top:8px"><a href="#problems">See it by topic</a>, or ${ratings().length ? `your Codeforces rating, <a href="#codeforces-rounds">${ratings()[ratings().length - 1][1]} so far</a>` : 'your <a href="#codeforces-rounds">Codeforces rounds</a>'}.</p>
  <section class="sec"><h2>Problems solved against the plan</h2><div class="fig" id="chart"></div>${chartTable()}</section>
  <section class="sec"><h2>Checkpoints</h2><ol class="ckl">${D.ch.map((c, i) => { const r = S.c['c' + i]?.r; return `<li data-k="ck${i}"><span class="dt">${toD(c.d).getUTCDate()} ${MN[toD(c.d).getUTCMonth()].slice(0, 3)}</span><div><b>${esc(c.t)}.</b> ${esc(c.ok)}.</div>${c.d <= t || r ? checkBtns(i) : `<span class="mut sm">in ${pl(diff(t, c.d), 'day')}</span>`}${r === 'miss' ? `<p class="miss"><b>What changes:</b> ${esc(c.no)}.</p>` : ''}</li>`; }).join('')}</ol></section>
  <section class="sec"><h2>Every day of the year</h2><p class="mut">One column a week, Monday at the top. The stronger the green, the more you did.</p><div class="scroll" style="margin-top:12px"><div class="grid" role="img" aria-label="Work done on ${nights} days so far">${grid(act, t)}</div></div><p class="lg"><span><i style="background:var(--empty)"></i>nothing</span><span><i style="background:var(--g1)"></i>1 to 3</span><span><i style="background:var(--g2)"></i>4 to 7</span><span><i style="background:var(--g3)"></i>8 or more</span></p></section>
  ${hw.length ? `<section class="sec"><h2>Hours</h2><table class="tbl"><thead><tr><th>Week</th><th class="n">Worked</th><th class="n">Planned</th></tr></thead><tbody>${hw.map(w => `<tr><td>${ext('#plan-' + w.n, esc(w.l))}, ${esc(w.dt)}</td><td class="n">${S.h[w.n].v}</td><td class="n">${w.h}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${hw.reduce((s, w) => s + S.h[w.n].v, 0)}</b></td><td class="n"><b>${hw.reduce((s, w) => s + w.h, 0)}</b></td></tr></tbody></table></section>` : ''}
  ${devices()}<section class="sec" id="backup"><h2>Backup and settings</h2><p style="max-width:68ch">${SAY.about}</p>
  ${SYNC ? `<p class="sm mut" id="sync" style="margin-top:8px">${syncLine()}</p>` : ''}<div class="row" style="margin-top:14px">${LINK && !dl ? '' : `<button class="btn${SYNC ? ' line' : ''}" data-a="backup">Save a backup</button>`}<label class="btn line" style="cursor:pointer">Load a backup<input class="vh" type="file" accept=".json,application/json" data-a="restore"></label><span class="sm mut">${bk ? 'Last saved ' + when(studyDay(bk)) + '.' : 'You haven’t saved one yet.'}</span></div>
  <div class="row" style="margin-top:26px"><span id="th">Colours</span><div class="seg" role="group" aria-labelledby="th">${[['dark', 'Dark'], ['light', 'Light']].map(([k, l]) => `<button data-a="theme" data-i="${k}" aria-pressed="${(set('theme') === 'light' ? 'light' : 'dark') === k}">${l}</button>`).join('')}</div></div>
  <div class="tks" style="margin-top:12px"><div class="tk"><input type="checkbox" id="snd" data-a="sound"${set('snd', 1) ? ' checked' : ''}><label for="snd">Play a sound when the timer ends</label></div></div>
  <div style="margin-top:22px">${ui.wipe ? `<p><b>This deletes everything you’ve entered${SYNC ? ', on every device' : ' in this browser'}.</b> A backup you saved earlier still works.</p><div class="row" style="margin-top:10px"><button class="btn bad" data-a="wipe2">Delete everything</button><button class="btn line" data-a="wipe0">Keep it</button></div>` : '<button class="txt" data-a="wipe1">Delete my progress</button>'}</div><p class="sm mut" style="margin-top:22px">Version of 27 December 2026</p></section>`;
}
const devices = () => !OWN?.sync ? '' : `<section class="sec" id="devices"><h2>Your phone and other devices</h2><p style="max-width:68ch">This planner only opens with your private link. Open the link once on each device. After that, the short address works there too.</p>
  <div class="row" style="margin-top:14px"><button class="btn" data-a="qr" aria-expanded="${!!ui.qr}">${ui.qr ? 'Hide the code' : 'Show a code for my phone'}</button><button class="btn line" data-a="lk" data-i="1">Copy my private link</button><button class="btn line" data-a="lk" data-i="">Copy a link for a friend</button></div>
  ${ui.qr ? `<div class="qr">${OWN.qr(OWN.link(true))}<p>Point your phone’s camera at this and open the link. Whoever opens it can see and change your ticks, so keep it to yourself.</p></div>` : ''}<p class="sm mut" style="margin-top:12px;max-width:68ch">A friend’s link opens the plan only. Their ticks stay on their device, and they never see yours.</p></section>
  `;
function grid(act, t) {
  let h = ''; for (let i = 0; i < 53 * 7; i++) { const d = add('2026-12-21', i); if (d < FIRST || d > LAST) { h += '<i style="visibility:hidden"></i>'; continue; } const n = act[d] || 0; h += `<i class="${d > t ? 'f' : n > 7 ? 'c' : n > 3 ? 'b' : n ? 'a' : ''}${d === t ? ' t' : ''}" title="${short(d)}: ${d > t ? 'to come' : n ? n + ' done' : 'nothing marked'}"></i>`; }
  return h;
}
function series() {
  const n = diff(FIRST, LAST) + 1, plan = Array(n).fill(0), you = Array(n).fill(0), t = diff(FIRST, clampDay(today()));
  for (const id of ALL) { if (st(id) !== 'x') plan[diff(FIRST, I[id].d)]++; if (solved(id)) { const k = clamp(diff(FIRST, S.i[id].d), 0, n - 1); you[k]++; } }
  for (let i = 1; i < n; i++) { plan[i] += plan[i - 1]; you[i] += you[i - 1]; }
  return {n, plan, you, t};
}
function chartTable() {
  const {plan, you, t} = series(), ends = [];
  for (let m = 0; m < 13; m++) { const e = new Date(Date.UTC(2026, 12 + m, 0)), d = clampDay(iso(e)); if (m && d === ends[ends.length - 1]) continue; ends.push(d); }
  return `<details class="fold" style="border:0;margin-top:8px"><summary style="font-size:17px">Show the numbers</summary><table class="tbl"><thead><tr><th>By</th><th class="n">Plan</th><th class="n">You</th></tr></thead><tbody>${ends.map(d => { const k = diff(FIRST, d); return `<tr><td>${short(d)}</td><td class="n">${plan[k]}</td><td class="n">${k <= t ? you[k] : ''}</td></tr>`; }).join('')}</tbody></table></details>`;
}
function drawChart() {
  const el = $('#chart'); if (!el) return;
  const W = Math.max(300, el.clientWidth), H = W < 560 ? 230 : 290, L = 40, R = 14, Tp = 16, Bt = 28, {n, plan, you, t} = series(), max = Math.ceil(plan[n - 1] / 200) * 200, x = i => L + i / (n - 1) * (W - L - R), y = v => Tp + (1 - v / max) * (H - Tp - Bt);
  const path = (a, to) => a.slice(0, to + 1).map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  let g = ''; for (let v = 0; v <= max; v += 200) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  for (let m = 1; m <= 12; m++) { const i = diff(FIRST, `2027-${two(m)}-01`); if (W > 560 || m % 2) g += `<text x="${x(i)}" y="${H - 8}">${MN[m - 1].slice(0, 3)}</text>`; }
  const yl = clamp(y(you[t]) + (you[t] <= plan[t] ? 20 : -12), 12, H - Bt - 6), mid = Math.round((n - 1) * .62), side = x(t) > W - 120;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planned and solved problems over the year. By today the plan has ${plan[t]} and you have ${you[t]}.">${g}<path d="${path(plan, n - 1)}" fill="none" stroke="var(--ink2)" stroke-width="2" stroke-linejoin="round"/><path d="${path(you, t)}" fill="none" stroke="var(--g3)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(t)}" cy="${y(you[t])}" r="5" fill="var(--g3)" stroke="var(--bg)" stroke-width="2"/><text class="nm" x="${x(t) + (side ? -10 : 10)}" y="${yl}" text-anchor="${side ? 'end' : 'start'}">You, ${you[t]}</text><text class="nm" x="${x(mid) - 8}" y="${y(plan[mid]) - 10}" text-anchor="end">Plan</text><line id="xh" y1="${Tp}" y2="${H - Bt}" stroke="var(--ink)" stroke-width="1" visibility="hidden"/></svg>`;
  const xh = $('#xh', el), tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; el.append(tip);
  el.onpointermove = e => { const b = el.getBoundingClientRect(), i = clamp(Math.round(((e.clientX - b.left) * W / b.width - L) / (W - L - R) * (n - 1)), 0, n - 1), d = add(FIRST, i); xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible'); tip.hidden = false; tip.innerHTML = `${short(d)}<br><b>${plan[i]}</b> planned${i <= t ? `<br><b>${you[i]}</b> solved` : ''}`; tip.style.left = clamp(x(i) + 12, 0, W - tip.offsetWidth - 4) + 'px'; tip.style.top = '8px'; if (x(i) + 12 + tip.offsetWidth > W) tip.style.left = x(i) - tip.offsetWidth - 12 + 'px'; };
  el.onpointerleave = () => { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); };
}

/* ------------------------------------------------------------ drawing: change only what changed */
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.id === 'chart' || a.id === 'rating') return;
  const skip = a.nodeName === 'DETAILS' && a.dataset.g === undefined ? 'open' : '';
  for (const {name} of [...a.attributes]) if (!b.hasAttribute(name) && name !== skip) a.removeAttribute(name);
  for (const {name, value} of [...b.attributes]) if (name !== skip && a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (a.name && a.form) return;                               // a form that hasn't been sent yet belongs to whoever is typing
  const act = a === document.activeElement;
  if (a.nodeName === 'INPUT') { if (a.type === 'checkbox') a.checked = b.hasAttribute('checked'); else if (!act && a.type !== 'file') a.value = b.getAttribute('value') ?? ''; return; }
  if (a.nodeName === 'TEXTAREA') { if (!act) a.value = b.value; return; }
  if (a.nodeName === 'SELECT') { if (!act) a.value = b.value; return; }
  const keyed = new Map(); for (const c of a.children) if (c.dataset?.k) keyed.set(c.dataset.k, c);
  let cur = a.firstChild;
  for (const n of [...b.childNodes]) {
    const k = n.nodeType === 1 ? n.dataset?.k : undefined; let m = null;
    if (k) { m = keyed.get(k) || null; keyed.delete(k); if (m && m.nodeName !== n.nodeName) m = null; }
    else { let c = cur; while (c && c.nodeType === 1 && c.dataset?.k) c = c.nextSibling; if (c && c.nodeName === n.nodeName) m = c; }
    if (!m) { a.insertBefore(n, cur); continue; }
    if (m === cur) cur = cur.nextSibling; else a.insertBefore(m, cur);
    morph(m, n);
  }
  while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
}
let here = '';
function route(h) {                       // #tonight, #day-2027-01-18, #plan-4, #problems-templates, #interviews-say-oop
  here = h && h !== '#' ? h : '#tonight';
  let s = here.slice(1), m; try { s = decodeURIComponent(s); } catch (e) {}
  s = s.replace(/^\/+/, '').replace(/\//g, '-'); view.name = 'tonight'; view.arg = view.arg2 = '';
  if ((m = /^day-(.+)$/.exec(s)) && isDate(m[1])) view.arg = m[1];
  else if ((m = /^(plan|lessons|problems|codeforces|projects|progress)(?:-(.+))?$/.exec(s))) { view.name = m[1]; view.arg = m[2] || ''; }
  else if ((m = /^interviews(?:-(mocks|say|log|companies|asked)(?:-(.+))?)?$/.exec(s))) { view.name = 'interviews'; view.arg = m[1] || ''; view.arg2 = m[2] || ''; }
}
const viewDate = () => view.name === 'tonight' ? (view.arg ? clampDay(view.arg) : today() < FIRST ? FIRST : today()) : '';
let drawn = '';
function page() {
  switch (view.name) {
    case 'plan': { if (view.arg === 'year') return [year(), 'The year']; const n = /^\d+$/.test(view.arg) && +view.arg <= 52 ? +view.arg : weekNo(today()); return [plan(n), `Week ${n}`]; }
    case 'lessons': return [lessons(view.arg), LI[view.arg] !== undefined ? plain(LS[LI[view.arg]].t) : 'Lessons'];
    case 'problems': return [problems(view.arg), view.arg === 'templates' ? 'C++ templates' : 'Problems'];
    case 'codeforces': return [codeforces(view.arg), 'Codeforces'];
    case 'projects': return [projects(view.arg), 'Projects'];
    case 'interviews': return [interviews(view.arg, view.arg2), nice[view.arg] || 'Interviews'];
    case 'progress': return [progress(), 'Progress'];
  }
  const d = viewDate(); return [tonight(d), d === today() ? 'Today' : short(d)];
}
let title = 'Placement plan';
function render(fresh) {
  const main = $('#main'), key = [view.name, view.name === 'problems' ? view.arg : view.name === 'interviews' ? view.arg : view.arg].join('/'), [h, tt] = page();
  title = tt + ', placement plan'; if (!tm || tm.over) document.title = title;
  if (fresh || key !== drawn) { main.innerHTML = `<div class="wrap">${h}</div>`; } else { const t = document.createElement('template'); t.innerHTML = `<div class="wrap">${h}</div>`; morph(main.firstElementChild, t.content.firstElementChild); }
  const changed = key !== drawn; drawn = key;
  for (const a of $$('.tabs a')) { const on = a.dataset.v === view.name; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (view.name === 'progress') drawChart(); if (view.name === 'codeforces') drawRating();
  if (changed && view.name === 'plan') for (const s of [view.arg === 'year' ? '.strip a.cur' : '.strip a[aria-current]', '.weeks a[aria-current]']) { const e = $(s), box = e?.closest('.scroll,.weeks'); if (box) { if (box.matches('.scroll')) box.scrollLeft = e.offsetLeft - box.clientWidth / 2; else box.scrollTop = e.offsetTop - box.clientHeight / 2; } }
  if (changed && view.name === 'progress') { const g = $('.grid .t'), box = g?.closest('.scroll'); if (box) box.scrollLeft = g.offsetLeft - box.clientWidth / 2; }
  notice();
}
const syncLine = () => ({wait: 'Getting your progress…', ok: store?.busy() ? 'Saving…' : 'Everything is saved.', ...SAY.line}[store?.state] || '');
function notice() {
  const keep = !canSave ? ' Leave this page open until then.' : LINK ? ' It’s kept on this device until then.' : '';
  const t = !SYNC ? (canSave ? '' : 'This browser isn’t saving your progress. Save a backup from the Progress page before you close it.')
    : store.state === 'late' ? SAY.late + keep
    : store.state === 'full' ? SAY.full + (!LINK ? '' : canSave ? ' They’re kept on this device.' : ' Save a backup from the Progress page.')
    : store.state === 'off' ? (canSave ? SAY.off : SAY.none) : '';
  const w = $('#warn'); w.hidden = !t; if (w.textContent !== t) w.textContent = t;
  const s = $('#sync'); if (s && s.textContent !== syncLine()) s.textContent = syncLine();
}
function visit(h) {
  const was = drawn; route(h); ui.note = ''; if (view.name !== 'interviews' || view.arg !== 'say') ui.quiz = null;
  render(); if (drawn !== was) { scrollTo(0, 0); $('#main').focus({preventScroll: true}); }
  toMock();
}
function toMock() { if (view.name === 'interviews' && view.arg === 'mocks' && view.arg2) $('#mock-' + CSS.escape(view.arg2))?.scrollIntoView({block: 'start'}); }
const go = h => { visit(h); try { if (location.hash !== h) location.hash = h; } catch (e) {} };
document.addEventListener('click', e => { const a = e.target.closest('.tabs a, a.brand'); if (a && a.getAttribute('href') === (location.hash || '#tonight') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); } });
addEventListener('hashchange', () => { if ((location.hash || '#tonight') !== here) visit(location.hash); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.matches('.skip') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(a.getAttribute('href')); });

function clip(b, t) {
  const was = b.textContent, ok = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = was; }, 1500); }; if (was === 'Copied') return;
  (navigator.clipboard?.writeText(t) || Promise.reject()).then(ok, () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); ok(); } catch (x) {} a.remove(); });
}

/* ------------------------------------------------------------ messages, with undo */
let toastT = 0, undo = null;
function say(msg, back) {
  const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s); undo = back || null;
  if (back) { const b = document.createElement('button'); b.textContent = 'Undo'; b.dataset.a = 'undo'; t.append(b); }
  clearTimeout(toastT); toastT = setTimeout(() => { t.textContent = ''; undo = null; }, back ? 7000 : 4500);
}
const revert = (map, id, old) => () => { S[map][id] = {...(old || {}), u: stamp()}; save(); render(); };

/* ------------------------------------------------------------ timer */
let tm = null, ac = null;
const TK = KEY + '.timer', storeT = () => { try { tm ? localStorage.setItem(TK, JSON.stringify(tm)) : localStorage.removeItem(TK); } catch (e) {} };
try { const r = JSON.parse(localStorage.getItem(TK) || 'null'); if (r && typeof r.t === 'string' && typeof r.tot === 'number' && Date.now() - (r.end || 0) < 6 * 36e5) tm = r; } catch (e) {}
const leftMs = () => tm.run ? tm.end - Date.now() : tm.left;
function begin(o) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); } catch (e) {} tm = {id: '', ...o, tot: o.min * 6e4, end: Date.now() + o.min * 6e4, run: true, left: 0, over: false}; storeT(); timerHtml(); }
function chime() { if (!set('snd', 1) || !ac) return; try { [0, .22, .44].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [660, 880, 990][i]; g.gain.setValueAtTime(0, ac.currentTime + d); g.gain.linearRampToValueAtTime(.18, ac.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d + .5); o.connect(g).connect(ac.destination); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .55); }); } catch (e) {} }
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return h ? `${h}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`; };
function timerHtml() {
  const el = $('#timer'); document.body.classList.toggle('has-timer', !!tm);
  if (!tm) { el.hidden = true; el.innerHTML = ''; document.title = title; return; }
  const x = tm.id && I[tm.id]; el.hidden = false; el.className = 'timer' + (tm.over ? ' over' : '');
  el.innerHTML = `<div class="cl" role="timer">${mmss(leftMs())}</div><div><p class="nm">${esc(tm.t)}</p><p class="hn" aria-live="polite">${tm.over ? (x?.h && x.k !== 'u' ? `Time’s up. ${x.k === 'z' ? 'Tags' : 'Hint'}: ${esc(x.h)}` : 'Time’s up.') : tm.run ? `of ${hm(Math.round(tm.tot / 6e4))}` : 'Paused'}</p></div><div class="row">${x ? ['g', 'y', 'r'].map((c, i) => `<button class="tb" data-a="mark" data-i="${esc(tm.id)}" data-s="${c}" aria-label="${LAB[c]}"><i class="${c}"></i>${['Alone', 'Hint', 'Solution'][i]}</button>`).join('') : ''}${tm.over ? '<button class="tb" data-a="tmore">10 more minutes</button>' : `<button class="tb" data-a="tpause">${tm.run ? 'Pause' : 'Go on'}</button>`}<button class="tb" data-a="tstop">Stop</button></div>`;
  tickT();
}
function tickT() {
  if (ui.quiz && $('#qclock')) $('#qclock').textContent = qclock();
  if (!tm) return;
  const l = leftMs(); if (tm.run && l <= 0 && !tm.over) { const late = -l > 5000; tm.over = true; tm.run = false; tm.left = 0; storeT(); if (!late) chime(); timerHtml(); document.title = 'Time’s up: ' + tm.t; return; }
  const c = $('#timer .cl'), s = mmss(l); if (c && c.textContent !== s) c.textContent = s; $('#timer').style.setProperty('--p', clamp(1 - l / tm.tot, 0, 1).toFixed(4));
  if (!tm.over) document.title = `${s} ${tm.t}`;
}
setInterval(tickT, 500);
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),1000)'], {type: 'text/javascript'}))); w.onmessage = tickT; w.onerror = e => e.preventDefault(); } catch (e) {}
setInterval(() => { if (view.name === 'tonight' && !view.arg && !document.hidden) render(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tickT(); render(); } });

/* ------------------------------------------------------------ actions */
const back = {g: () => 'Green. It won’t come back.', y: id => dueOn(id) ? `Yellow. It comes back ${when(dueOn(id))}.` : 'Yellow. On Codeforces only reds come back.', r: id => `Red. It comes back ${when(dueOn(id))}.`};
function mark(id, s) {
  const r = S.i[id] || {}, vd = viewDate(), d = vd && vd < today() ? vd : today(); let m = 0;
  if (tm && tm.id === id) { m = Math.max(1, Math.round((tm.tot - Math.max(0, leftMs())) / 6e4)); tm = null; storeT(); timerHtml(); }
  if (r.s === s && !m) { const old = put('i', id, {s: '', d: '', k: [], m: 0}); say('Result cleared.', revert('i', id, old)); }
  else { const old = put('i', id, {s, d, k: [], m}); say(back[s](id) + (d < today() ? ` Solved on ${short(d)}.` : ''), revert('i', id, old)); }
}
const DO = {
  mark: e => mark(e.dataset.i, e.dataset.s),
  les: e => { const k = e.dataset.i; ui.les.has(k) ? ui.les.delete(k) : ui.les.add(k); },
  track: e => { ui.open.add('L:' + e.dataset.i); go('#lessons'); setTimeout(() => $(`[data-g="${CSS.escape('L:' + e.dataset.i)}"]`)?.scrollIntoView({block: 'start'})); return 0; },
  hint: e => { const k = e.dataset.i; ui.hint.has(k) ? ui.hint.delete(k) : ui.hint.add(k); },
  note: e => { ui.note = ui.note === e.dataset.i ? '' : e.dataset.i; if (ui.note) setTimeout(() => $('.det textarea')?.focus({preventScroll: true})); },
  start: e => { const id = e.dataset.i; begin({id, t: I[id].t, min: mins(id)}); return 0; },
  clock: e => { begin({t: e.dataset.t, min: +e.dataset.m}); return 0; },
  mstart: e => { const m = D.mk[e.dataset.i], s = m.sg[+e.dataset.j]; put('m', e.dataset.i, {o: 1}); begin({t: `${m.n} mock: ${s[0].toLowerCase()}`, min: s[1]}); },
  mres: e => { const id = e.dataset.i, on = S.m[id]?.r === e.dataset.s; put('m', id, {r: on ? '' : e.dataset.s, d: on ? '' : today()}); },
  cres: e => { const id = 'c' + e.dataset.i, on = S.c[id]?.r === e.dataset.s; put('c', id, {r: on ? '' : e.dataset.s, d: today()}); },
  again: e => { const id = e.dataset.i, r = S.i[id], old = put('i', id, {k: [...(r.k || []), today()]}), n = dueOn(id); say(n ? `Solved again. Next time: ${when(n).replace(/^on /, '')}.` : 'Solved again. That one’s finished.', revert('i', id, old)); },
  redo: e => { const id = e.dataset.i, old = put('i', id, {s: 'r', d: today(), k: [], f: (S.i[id].f || 0) + 1}); say(`Back to red. It returns ${when(dueOn(id))}.`, revert('i', id, old)); },
  skip: e => { const id = e.dataset.i, off = st(id) === 'x', old = put('i', id, {s: off ? '' : 'x', d: '', k: []}); ui.note = ''; say(off ? 'Back on the plan.' : 'Skipped. It no longer counts.', revert('i', id, old)); },
  skipall: () => { const L = lateList(today()), old = L.map(id => [id, S.i[id]]), u = stamp(); for (const id of L) S.i[id] = {...(S.i[id] || {}), s: 'x', d: '', k: [], u}; save(); say(`Skipped ${pl(L.length, 'problem')}.`, () => { const v = stamp(); for (const [id, o] of old) S.i[id] = {...(o || {}), u: v}; save(); render(); }); },
  lsall: () => { const L = lateLs(today()).map(l => 'l/' + l.id), old = L.map(id => [id, S.t[id]]), u = stamp(); for (const id of L) S.t[id] = {v: 1, d: today(), u}; save(); say(`${pl(L.length, 'lesson')} marked as read.`, () => { const v = stamp(); for (const [id, o] of old) S.t[id] = {...(o || {v: 0}), u: v}; save(); render(); }); },
  jump: e => { const b = $(`[data-k="${CSS.escape(e.dataset.i)}"]`); if (b) { b.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); b.tabIndex = -1; b.focus({preventScroll: true}); } return 0; },
  ans: e => { const k = e.dataset.i; ui.ans.has(k) ? ui.ans.delete(k) : ui.ans.add(k); },
  night: e => { const w = D.wk[D.ix[+e.dataset.i]], n = +e.dataset.s, old = put('s', 'rn' + w.n, {v: n}), mv = movedTo(w); say(n === 6 ? 'The round is on Saturday.' : `The round is on ${DN[n]}.${mv ? ` ${DN[n]}’s theory and Codeforces set move to Saturday.` : ''}`, revert('s', 'rn' + w.n, old)); },
  rset: e => { const {i, f} = e.dataset, r = S.r[i] || {}, v = f === 'n' ? +e.dataset.s : e.dataset.s, vd = viewDate(), on = f === 'n' && r.n === v, old = put('r', i, {[f]: on ? '' : v, d: r.d || (vd && vd < today() ? vd : today()), k: f === 'k' ? v : r.k || 'v'}); if (f === 'n') say(on ? 'Result cleared.' : `${pl(v, 'problem')} solved.`, revert('r', i, old)); },
  all: e => { ui.all.add(e.dataset.i); }, seen: () => { put('s', 'seen', {v: 1}); },
  light: e => { const d = e.dataset.i, on = lightOn(d), old = put('s', 'lt' + d, {v: on ? 0 : 1}); say(on ? 'The full day is back.' : 'A light day it is.', revert('s', 'lt' + d, old)); scrollTo(0, 0); },
  pp: e => { ui.pp = ui.pp === e.dataset.i ? '' : e.dataset.i; }, ppoff: e => { const k = 'xp' + e.dataset.i, old = put('s', k, {gone: S.s[k]?.gone ? 0 : 1}); say(old?.gone ? 'It’s back.' : 'Taken out of the plan.', revert('s', k, old)); },
  ps: e => { const old = put('s', 'ps', {v: +e.dataset.i}); say(`PS evenings start at ${tm12(+e.dataset.i)}.`, revert('s', 'ps', old)); },
  src: e => { ui.src = e.dataset.i; ui.all.delete('find'); }, fst: e => { ui.st = e.dataset.i; ui.all.delete('find'); },
  copy: e => { const i = e.dataset.i; clip(e, i === 'cf' ? D.cf.code : i.startsWith('l:') ? LS[LI[i.slice(2)]].c : D.tp[+i].c); return 0; },
  qr: () => { ui.qr = !ui.qr; }, lk: e => { clip(e, OWN.link(!!e.dataset.i)); return 0; },
  quiz: e => { const g = D.qg.find(x => x.id === e.dataset.i), rank = j => ({again: 0}[S.q[`${g.id}-${j}`]?.r] ?? (S.q[`${g.id}-${j}`]?.r ? 2 : 1)); ui.quiz = {g: g.id, order: g.q.map((_, j) => [rank(j) + Math.random() * .9, j]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pos: 0, t: Date.now()}; setTimeout(() => $('#ask')?.focus({preventScroll: true})); },
  quizend: () => { ui.quiz = null; },
  qres: e => { const t = today(); if (hasSay(t) && S.s.say?.d !== t) put('s', 'say', {v: picks(t).map(x => x.k).join(' '), d: t}); put('q', e.dataset.i, {r: e.dataset.s, d: t}); if (hasSay(t) && !tk(t + '/say') && Object.values(S.q).filter(r => r.d === t && r.r).length > 2) put('t', t + '/say', {v: 1, d: t}); if (e.dataset.q && ui.quiz) { ui.quiz.pos++; ui.quiz.t = Date.now(); setTimeout(() => $('#ask')?.focus({preventScroll: true})); } },
  cop: e => { ui.co = ui.co === e.dataset.i ? '' : e.dataset.i; },
  del: e => { const {m, i, n} = e.dataset, old = put(m, i, {x: 1}); say(`${n} deleted.`, revert(m, i, old)); },
  backup: () => {
    const {wipe, ...s} = S.s, text = JSON.stringify({app: 'placement-plan', saved: new Date().toISOString(), ...S, s}), name = `placement-backup-${today()}.json`, done = () => { put('s', 'bk', {v: Date.now()}); say('Backup saved to your downloads.'); render(); };
    if (LINK) { dl?.save({filename: name, data: text}).then(done, e => { if (e?.code !== 'declined') say('This app can’t save files. Open the page in a browser to save a backup.'); }); return 0; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'})); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); done();
  },
  theme: e => { put('s', 'theme', {v: e.dataset.i}); theme(); }, wipe1: () => { ui.wipe = true; }, wipe0: () => { ui.wipe = false; },
  wipe2: () => { const v = stamp(); S = blank(); if (SYNC) S.s.wipe = {v, u: stamp()}; ui.wipe = false; tm = null; storeT(); timerHtml(); save(); say('Progress deleted.'); },
  undo: () => { const u = undo; $('#toast').textContent = ''; undo = null; u?.(); return 0; },
  tpause: () => { if (tm.run) { tm.left = leftMs(); tm.run = false; } else { tm.end = Date.now() + tm.left; tm.run = true; } storeT(); timerHtml(); return 0; },
  tmore: () => { tm.tot += 6e5; tm.end = Date.now() + 6e5; tm.run = true; tm.over = false; storeT(); timerHtml(); return 0; },
  tstop: () => { tm = null; storeT(); timerHtml(); return 0; },
};
for (const t of ['click', 'auxclick']) document.addEventListener(t, e => { const a = e.target.closest('a[data-a]'); if (a && e.button < 2) DO[a.dataset.a]?.(a); });
document.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || !DO[b.dataset.a]) return; const y = scrollY; if (DO[b.dataset.a](b) !== 0) { render(); if (document.activeElement === document.body && !b.isConnected) $('#main').focus({preventScroll: true}); if (Math.abs(scrollY - y) > 2 && b.isConnected) scrollTo(0, y); } });
document.addEventListener('change', e => { const x = e.target, a = x.dataset.a;
  if (a === 'tick') { put('t', x.dataset.i, {v: x.checked ? 1 : 0, d: today()}); render(); }
  else if (a === 'hc') { put('s', 'hc', {v: x.checked ? 0 : 1}); render(); }
  else if (a === 'sound') { put('s', 'snd', {v: x.checked ? 1 : 0}); }
  else if (a === 'date') { if (isDate(x.value) && x.value <= today()) { put('i', x.dataset.i, {d: x.value}); render(); } }
  else if (a === 'hours') { const v = parseFloat(x.value); put('h', x.dataset.i, {v: isFinite(v) ? clamp(v, 0, 150) : 0}); }
  else if (a === 'sel') { put(x.dataset.m, x.dataset.i, {[x.dataset.f]: x.value}); render(); }
  else if (a === 'restore' && x.files[0]) { const f = x.files[0], r = new FileReader(); r.onload = () => { try { const n = merge(clean(JSON.parse(r.result))); theme(); render(); say(n ? `Backup loaded. ${pl(n, 'entry', 'entries')} added or updated.` : 'Nothing in that backup is newer than what’s here.'); } catch (err) { say('That file isn’t a placement backup. Pick the .json file this page saved.'); } }; r.readAsText(f); x.value = ''; }
});
document.addEventListener('input', e => { const x = e.target, a = x.dataset.a; if (a === 'text') put(x.dataset.m, x.dataset.i, {[x.dataset.f]: x.value}); else if (a === 'find') { ui.q = x.value; ui.all.delete('find'); render(); } else if (a === 'findl') { ui.lq = x.value; render(); } });
document.addEventListener('focusout', e => { if (e.target.dataset?.a === 'text') setTimeout(() => { if (!document.activeElement?.dataset?.a?.startsWith('text')) render(); }); });
document.addEventListener('toggle', e => { const g = e.target.dataset?.g; if (g === undefined) return; const has = ui.open.has(g); if (e.target.open !== has) { e.target.open ? ui.open.add(g) : ui.open.delete(g); render(); } }, true);
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (f.dataset.a === 'addv') { put('v', id, {d: v.d, w: v.w.trim(), t: v.t, s: v.s === '' ? '' : +v.s, f: v.f.trim()}); f.reset(); say('Interview added.'); }
  if (f.dataset.a === 'addr') { put('r', id, {d: v.d, c: v.c.trim(), k: v.k, n: +v.n || 0, a: v.a, f: v.f.trim()}); f.reset(); say('Round added.'); }
  if (f.dataset.a === 'addo' && isDate(v.d) && v.v.trim()) { put('s', 'od' + id, {v: v.v.trim(), dt: v.d}); f.reset(); say('Date added.'); }
  if (f.dataset.a === 'adda') { put('a', id, {co: v.co.trim(), ro: v.ro.trim(), by: v.by, st: 'To apply'}); f.reset(); ui.co = id; say('Company added. Fill in its sheet below.'); }
  render(); });
document.addEventListener('keydown', e => { if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey || view.name !== 'tonight') return; const d = viewDate(); if (e.key === 'ArrowLeft' && d > FIRST) go(add(d, -1) === today() ? '#tonight' : '#day-' + add(d, -1)); if (e.key === 'ArrowRight' && d < LAST) go(add(d, 1) === today() ? '#tonight' : '#day-' + add(d, 1)); });
addEventListener('storage', e => { if (e.key === KEY) { try { S = read(); theme(); render(); } catch (x) {} } if (e.key === TK) { try { tm = JSON.parse(e.newValue || 'null'); } catch (x) { tm = null; } timerHtml(); } });
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (view.name === 'progress') drawChart(); if (view.name === 'codeforces') drawRating(); }, 150); });
function theme() { const v = set('theme') === 'light' ? 'light' : 'dark'; document.documentElement.dataset.look = v; const m = $('meta[name=theme-color]'); if (m) m.content = v === 'light' ? '#0b3b2d' : '#07150f'; }

/* ------------------------------------------------------------ saving between devices, and picking up after an update */
let dl = null;
if (SYNC) store = (LINK ? accountStore : OWN.store)({
  entries: () => each(S), since: wiped,
  take: list => { const raw = blank(); for (const [m, id, r] of list) if (raw[m]) raw[m][id] = r; let n = 0; try { n = adopt(clean(raw), true); } catch (e) {} if (n) render(); },
  who: id => { try { const k = KEY + '.who', w = localStorage.getItem(k); if (w && w !== id) { localStorage.setItem(`${KEY}.${w}`, JSON.stringify(S)); S = read(`${KEY}.${id}`); save(); render(); } localStorage.setItem(k, id); } catch (e) {} },
  changed: () => { notice(); if (view.name === 'tonight' && !view.arg && !set('seen')) render(); },
});
if (LINK) {
  self.claude?.use?.('downloads').then(x => { dl = x; if (x && view.name === 'progress') render(); }, () => {});
  self.claude?.hot?.snapshot?.(() => ({y: scrollY, tm, ui: {...ui, hint: [...ui.hint], les: [...ui.les], ans: [...ui.ans], all: [...ui.all], open: [...ui.open]}, f: $$('form.form').map(f => [f.dataset.a, [...new FormData(f)].filter(([, v]) => typeof v === 'string')])}));
  if (was.ui) Object.assign(ui, was.ui, {hint: new Set(was.ui.hint), les: new Set(was.ui.les || []), ans: new Set(was.ui.ans), all: new Set(was.ui.all), open: new Set(was.ui.open)});
  if (was.tm && !tm) tm = was.tm;
}
theme(); route(location.hash); render(true); timerHtml(); toMock();
if (LINK) {
  for (const [a, L] of was.f || []) for (const [k, v] of L) { const x = $(`form[data-a="${a}"]`)?.elements[k]; if (x) x.value = v; }
  if (was.y) scrollTo(0, was.y);
}
if (SYNC) { store.open(); for (const t of ['pagehide', 'online']) addEventListener(t, () => store.push()); document.addEventListener('visibilitychange', () => { if (document.hidden) store.push(); }); }
if (!LINK && 'serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* ------------------------------------------------------------ load the plan, then start */
if (document.getElementById('plan')) start(JSON.parse(document.getElementById('plan').textContent));
else if (self.Own) self.Own.open().then(D => start(D));
else (function load() {              // plan.json is one list: [section, value] or [section, key, value]
  const hot = self.claude?.hot, was = new Promise(r => { hot?.ready ? hot.ready(r) : r(hot?.data); setTimeout(r, 1500); });
  fetch('plan.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(async rows => {
    const D = {}; for (const r of rows) r.length === 3 ? (D[r[0]] ??= {})[r[1]] = r[2] : (D[r[0]] ??= []).push(r[1]);
    return [D, await was];
  }).then(([D, w]) => start(D, w || {}), () => {
    const m = document.getElementById('main'); m.innerHTML = '<div class="wrap"><h1>The plan didn’t load</h1><p class="lead">Check your connection, then try again. Your progress is safe.</p><p style="margin-top:16px"><button class="btn">Try again</button></p></div>';
    m.querySelector('button').onclick = () => { m.innerHTML = '<div class="wrap"><p class="lead">Opening your plan…</p></div>'; load(); };
  });
})();
