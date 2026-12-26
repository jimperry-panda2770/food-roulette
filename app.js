(() => {
'use strict';
const APP = window.APP, VERSION = APP.version; // the version and its notes live in version.js
const KEY = 'foodroulette.data', LAST = 'foodroulette.version';
const $ = s => document.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), tour = $('#tour');

/* ---------- Small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const noon = d => new Date(d + 'T12:00:00');
const ageOf = d => Math.max(0, Math.round((noon(iso()) - noon(d)) / 864e5));
const day = d => { const n = ageOf(d); return n === 0 ? 'today' : n === 1 ? 'yesterday' : noon(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
const ICONS = { spin: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4', foods: 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1.5-1.5 1.5-3M13 7c0-1.5 1.5-1.5 1.5-3M8 21h8', plus: 'M12 5v14M5 12h14', shop: 'M3 4h2.5l2 11h10.500l2-8H6.5M9 19.5h.1M16.5 19.5h.1', more: 'M5 12h.1M12 12h.1M19 12h.1', dots: 'M12 5h.1M12 12h.1M12 19h.1',
  help: 'M12 2.8a9.2 9.2 0 1 0 0 18.4a9.2 9.2 0 1 0 0-18.4M9.3 9.4a2.8 2.8 0 1 1 4.1 2.5c-.9.5-1.4 1-1.4 2M12 17v.1', feedback: 'M4 4h16v12h-9l-5 4v-4h-2z', scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M11 8v8M14 8v8M16.5 8v8', pen: 'M4 20l1-5L16 4l4 4L9 19z', box: 'M5 9h14l-1 11H6zM4 6h16v3H4zM9 13h6', star: 'M12 3l2.7 5.8l6.3.8l-4.600 4.300l1.200 6.300L12 17l-5.600 3.200l1.200-6.300L3 9.600l6.300-.8z', gear: 'M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  news: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5', phone: 'M7 2h10v20H7zM11 18.500h2', heart: 'M12 20C2 13 5 5 9 5q2 0 3 2q1-2 3-2c4 0 7 8-3 15z', play: 'M7 4l13 8l-13 8z', check: 'M4 12l6 6L20 6', down: 'M6 9l6 6l6-6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', note: 'M9 18V5h9v3H9M6.500 15.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5' };
const icon = n => `<svg class="ico${n === 'more' || n === 'dots' ? ' fat' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
// One row of a menu: an icon, what it does, and what it's set to now.
const line = (ico, text, act, id = '', now = '', more = '') => `<button class="ln" type="button" data-do="${act}" ${id ? `data-id="${id}"` : ''} ${more}>${icon(ico)}<span>${text}</span>${now ? `<small>${now}</small>` : ''}</button>`;
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
const same = s => String(s).trim().toLowerCase();
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const say = t => { $('#say').textContent = ''; setTimeout(() => { $('#say').textContent = t; }, 60); };
function toast(t) { const el = $('#toast'); el.textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => { el.textContent = ''; }, 5000); }

/* ---------- What is saved on this phone ---------- */
const fresh = () => ({ v: 1, foods: [], picks: [], shop: [], ideas: [], names: {}, seen: {}, skip: { day: '', ids: [] },
  settings: { days: 3, older: true, autoShop: true, nutrition: true, motion: 'phone', sound: false, text: 'normal', steps: 'one', look: 'diner', mode: 'phone', font: 'plain', contrast: false } });
// Each look has the wheel's colors, in order around the wheel. The rest of its colors are in styles.css.
const LOOKS = {
  diner: ['Diner', ['#c42b14', '#ffffff']], ocean: ['Ocean', ['#0b5c86', '#bfe9f2']], garden: ['Garden', ['#2f6b3a', '#f3e08a']],
  berry: ['Berry', ['#8a1d5c', '#ffd0e4']], stone: ['Stone', ['#4d5358', '#e3e1dc']],
  // Rainbow stripes, alternating with the arrow colors of the progress flag.
  fantastic: ['Fantastic', ['#e40303', '#ffffff', '#ff8c00', '#ffafc8', '#ffed00', '#74d7ee', '#008026', '#613915', '#004dff', '#000000', '#750787', '#ffffff']]
};
const NUT = { cal: ['Calories', ''], protein: ['Protein', 'g'], carbs: ['Carbs', 'g'], sugar: ['Sugar', 'g'], fat: ['Fat', 'g'], fiber: ['Fiber', 'g'], sodium: ['Sodium', 'mg'] };
function cleanNut(n) { // keeps only real numbers
  if (!n || typeof n !== 'object') return null;
  const o = { serving: String(n.serving || '').slice(0, 60), per: n.per === '100 g' ? '100 g' : 'serving', from: ['db', 'photo'].includes(n.from) ? n.from : 'you' }; let any = false;
  for (const k in NUT) { const v = n[k] === null || n[k] === '' || n[k] === undefined ? NaN : +n[k]; if (v >= 0 && v < 100000) { o[k] = k === 'cal' || k === 'sodium' ? Math.round(v) : Math.round(v * 10) / 10; any = true; } }
  return any ? o : null;
}
const list = x => [...new Set((Array.isArray(x) ? x : []).map(t => String(t).replace(/^[a-z]{2}:/, '').replace(/-/g, ' ').trim().slice(0, 40)).filter(Boolean))].slice(0, 20);
function cleanPkg(p) { // storage, allergens and the like, as plain text
  if (!p || typeof p !== 'object') return null;
  const t = (k, n) => String(p[k] || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const o = { storage: t('storage', 500), warning: t('warning', 500), ingredients: t('ingredients', 1500), quantity: t('quantity', 40), allergens: list(p.allergens), traces: list(p.traces) };
  return Object.values(o).some(v => v.length) ? o : null;
}
const webLink = u => { try { const x = new URL(String(u || '').trim()); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href.slice(0, 500) : ''; } catch { return ''; } };
const FROM = f => ['package', 'db'].includes(f?.stepsFrom) && f.steps?.length ? f.stepsFrom : '';
let canSave = true, D = read();
function applyLook() {
  const h = document.documentElement, s = D.settings;
  Object.assign(h.dataset, { text: s.text, look: s.look, mode: s.mode, font: s.font, contrast: s.contrast ? 'high' : 'normal' });
  $('meta[name=theme-color]').content = getComputedStyle(h).getPropertyValue('--bar').trim() || '#3b1236';
}
function tidy(x) {
  const f = fresh(), d = Object.assign(f, x, { settings: Object.assign(f.settings, x?.settings) });
  for (const k of ['foods', 'picks', 'shop', 'ideas']) d[k] = (Array.isArray(d[k]) ? d[k] : []).filter(r => r && typeof r === 'object' && r.id).map(r => ({ ...r, id: String(r.id).replace(/[^\w-]/g, '') }));
  d.foods = d.foods.filter(r => r.name).map(r => ({ ...r, name: String(r.name), qty: r.qty === null ? null : clamp(Math.round(+r.qty) || 0, 0, 99),
    kind: r.kind === 'leftover' ? 'leftover' : 'food', effort: ['ready', 'quick', 'cook'].includes(r.effort) ? r.effort : 'ready', when: ['any', 'meal', 'snack'].includes(r.when) ? r.when : 'any', steps: Array.isArray(r.steps) && !(r.sample && r.steps[0] === 'Put bread in the toaster.') ? r.steps.map(String) : [], made: /^\d{4}-\d\d-\d\d$/.test(r.made) ? r.made : iso() }));
  d.foods.forEach(f => { f.nut = cleanNut(f.nut); f.pkg = cleanPkg(f.pkg); f.stepsFrom = FROM(f); f.maker = webLink(f.maker); f.noDirs = f.noDirs === true; });
  d.names = Object.fromEntries(Object.entries(d.names && typeof d.names === 'object' ? d.names : {}).filter(([k, v]) => /^\d+$/.test(k) && v?.name).map(([k, v]) => [k, { name: String(v.name), brand: String(v.brand || ''), nut: cleanNut(v.nut), pkg: cleanPkg(v.pkg), steps: Array.isArray(v.steps) ? v.steps.map(String) : [], stepsFrom: FROM(v), maker: webLink(v.maker), noDirs: v.noDirs === true }]));
  d.picks = d.picks.filter(p => p.name && !isNaN(new Date(p.at)));
  if (!LOOKS[d.settings.look]) d.settings.look = 'diner';
  d.settings.days = clamp(Math.round(+d.settings.days) || 3, 1, 4);
  return d;
}
function read() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { canSave = false; }
  if (!raw) return fresh();
  try { return tidy(JSON.parse(raw)); } catch { try { localStorage.setItem(KEY + '.damaged', raw); } catch { /* nothing more to do */ } return fresh(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); canSave = true; } catch { canSave = false; } }

/* ---------- Food ---------- */
const byId = id => D.foods.find(f => f.id === id);
const left = f => f.kind === 'leftover';
const daysLeft = f => left(f) && f.where !== 'freezer' ? D.settings.days - ageOf(f.made) : null; // below 0 means too old
const tooOld = f => daysLeft(f) !== null && daysLeft(f) < 0;
const inStock = f => f.qty === null || f.qty > 0;
const ready = f => inStock(f) && !f.paused && !tooOld(f);
const picksOf = name => D.picks.filter(p => same(p.name) === same(name));
const lastPick = list => list.reduce((a, p) => !a || p.at > a.at ? p : a, null);
const pickedText = name => { const l = picksOf(name); return l.length ? `You've picked this ${times(l.length)}. Last time: ${day(iso(new Date(lastPick(l).at)))}.` : 'You haven\'t picked this one before.'; };
const skipped = () => D.skip.day === iso() ? D.skip.ids : [];
const weight = f => D.settings.older && left(f) && f.where !== 'freezer' ? 1 + Math.min(3, ageOf(f.made)) : 1;
const EFFORT = { ready: 'Ready to eat', quick: '10 minutes or less', cook: 'Takes cooking' };
const WHEN = { any: 'Meal or snack', meal: 'Meal', snack: 'Snack' };
const amount = f => f.qty === null ? 'Not counted' : f.qty === 0 ? 'Out' : f.qty + ' left';
const LEVEL = { ready: 0, quick: 1, cook: 2 };
let filter = { when: 'any', effort: 'any' };
const fits = f => (filter.when === 'any' || f.when === 'any' || f.when === filter.when) && (filter.effort === 'any' || LEVEL[f.effort] <= LEVEL[filter.effort]);
const wheelFoods = () => D.foods.filter(f => ready(f) && fits(f) && !skipped().includes(f.id));
/* ---------- How to make it: the directions themselves are in guides.js ---------- */
const GUIDES = window.FOOD_GUIDES || [];
function guideFor(name, kind, key) {
  const mine = GUIDES.filter(g => g.kind === kind), n = same(name);
  return (key && mine.find(g => g.key === key)) || mine.find(g => g.yes && g.yes.test(n) && !(g.no && g.no.test(n))) || (kind === 'leftover' ? mine.find(g => g.key === 'l-any') : null) || null;
}
const guessEffort = (name, kind) => guideFor(name, kind)?.effort || (kind === 'leftover' ? 'quick' : 'ready');
const BASIC = {
  ready: { name: '', mins: 2, steps: ['Get a plate, bowl or napkin.', 'Take out one serving.', 'Sit down and take one bite.'] },
  quick: { name: '', mins: 0, steps: ['Find the directions on the package. Look for the word Microwave.', 'Get out a microwave-safe plate or bowl.', 'Heat it for the time on the package. Stir or turn it halfway.', 'Let it sit for 1 minute.', 'Check that it\'s hot all the way through, then take one bite.'] },
  cook: { name: '', mins: 0, steps: ['Find the directions on the package. Read only the first one.', 'Get out the pot or pan it asks for.', 'If it needs the oven, turn the oven on now.', 'Do the next direction. Set a timer for the time it gives.', 'Turn off the stove or oven.', 'Check that it\'s hot all the way through, then take one bite.'] }
};
// Directions with headings like MICROWAVE and OVEN become a choice, so nobody follows both.
function ownWays(steps) {
  const how = t => t.length < 50 && !/[.!]$/.test(t) && (/:$/.test(t) || !/[a-z]/.test(t) || /directions|instructions|method/i.test(t)) && /microwave|air ?fry(?:er)?|toaster oven|oven|stove ?top|stove|skillet|grill/i.exec(t)?.[0];
  const before = [], ways = [];
  for (const t of steps) { const h = how(t); if (h) ways.push({ name: h[0].toUpperCase() + h.slice(1).toLowerCase(), mins: 0, own: true, steps: [] }); else (ways.at(-1)?.steps || before).push(t); }
  const full = ways.filter(w => w.steps.length);
  if (full.length < 2 || new Set(full.map(w => w.name)).size < full.length) return [{ name: '', mins: 0, own: true, steps }];
  return full.map(w => ({ ...w, steps: [...before, ...w.steps] }));
}
function waysOf(f) {
  if (f.steps.length) return ownWays(f.steps);
  const g = guideFor(f.name, f.kind, f.guide);
  // Marked ready to eat, but the name sounds like something to cook: believe the person.
  if (!g || (!left(f) && !f.guide && f.effort === 'ready' && g.effort !== 'ready')) return [BASIC[f.effort]];
  if (left(f) && f.where === 'freezer') { const w = (g.ways.some(x => x.frozen) ? g : GUIDES.find(x => x.key === 'l-any')).ways.filter(x => x.frozen); return w.map(x => ({ ...x, mins: x.mins + (/pot/.test(x.frozen) ? 10 : 4), steps: [x.frozen, ...x.steps] })); }
  if (left(f) && f.effort === 'ready') return g.ways.slice().sort((a, b) => (b.name === 'Cold') - (a.name === 'Cold'));
  if (left(f)) return g.ways.slice().sort((a, b) => (a.name === 'Cold') - (b.name === 'Cold'));
  return g.ways;
}
const wayOf = f => { const w = waysOf(f); return w.find(x => x.name === f.way) || w[0]; };
const timeOf = f => { const m = wayOf(f).mins; return m ? `About ${m} ${m === 1 ? 'minute' : 'minutes'}` : EFFORT[f.effort]; };
const UNIT = { s: 1, m: 60, h: 3600 }, FRAC = { '½': .5, '¼': .25, '¾': .75, '1/2': .5, '1/4': .25, '3/4': .75 };
const TIME = /(\d+(?:\.\d+)?)?\s?(1\/2|1\/4|3\/4|[½¼¾])?(?:\s?(?:to|-|–)\s?\d+(?:\.\d+)?\s?(?:1\/2|1\/4|3\/4|[½¼¾])?)?[\s-]?(sec|min|hour|hr)[a-z]*\.?/i;
// The first time in a step, using the lower number of a range. "1 minute 30 seconds" and "1 1/2 minutes" are both 90 seconds.
function secondsIn(t) {
  const m = TIME.exec(t); if (!m || (!m[1] && !m[2])) return 0;
  const u = UNIT[m[3][0].toLowerCase()]; let n = ((+m[1] || 0) + (FRAC[m[2]] || 0)) * u;
  const more = u > 1 && /^,?\s*(?:and\s+)?(\d+)\s?(sec|min)[a-z]*/i.exec(t.slice(m.index + m[0].length)); if (more && UNIT[more[2][0].toLowerCase()] < u) n += more[1] * UNIT[more[2][0].toLowerCase()];
  return Math.min(14400, Math.round(n));
}
const spell = n => n % 60 ? `${n}-second` : `${n / 60}-minute`;
const shortTime = f => { const m = wayOf(f).mins; return m ? m + ' min' : f.effort === 'ready' ? '' : EFFORT[f.effort]; };
let stepAt = 0;
const timerBtn = (f, t, i) => { const n = secondsIn(t); return n ? `<button class="btn timer" type="button" data-do="timer" data-sec="${n}" data-key="${f.id}:${wayOf(f).name}:${i}" data-name="${esc(f.name)}">Start ${spell(n)} timer</button>` : ''; };
// Shown wherever directions are missing for a scanned food, with other places to find them.
const seekUrl = f => f.maker || 'https://www.google.com/search?q=' + encodeURIComponent([f.brand, f.name, 'cooking instructions'].filter(Boolean).join(' '));
const seekLink = (f, cls = 'btn big') => `<a class="${cls}" href="${esc(seekUrl(f))}" target="_blank" rel="noopener noreferrer">${f.maker ? 'Open the maker\'s page' : 'Search the web for directions'}</a>`;
const lacks = f => !left(f) && f.code && !f.steps.length;
const lackText = f => f.noDirs ? 'Open Food Facts has no cooking directions for this barcode.' : 'The app couldn\'t check for cooking directions yet.';
function howHtml(f) {
  const ways = waysOf(f), w = wayOf(f), cook = !w.own && w.steps.some(t => /microwave|oven|stove|pan\b|pot\b|toast|air fryer/i.test(t)), all = D.settings.steps === 'all', n = w.steps.length;
  stepAt = clamp(stepAt, 0, n - 1);
  const why = cook ? (left(f) ? 'Ovens and microwaves vary, so check before you eat.' : 'If the package gives different directions, follow the package.') : w.own && FROM(f) === 'db' ? 'From Open Food Facts, which volunteers fill in. Check these against the package.' : w.own && FROM(f) === 'package' ? 'From your photo of the package. If a number looks odd, check it.' : '';
  return `${ways.length > 1 ? `<fieldset><legend class="sr">How do you want to make it?</legend>${seg('way', Object.fromEntries(ways.map(x => [x.name, `<b>${x.name}</b>${x.mins ? `<small>${x.mins} min</small>` : ''}`])), w.name)}</fieldset>` : ''}
  <div class="stephead"><p><b>${all ? `${n} steps` : `Step ${stepAt + 1} of ${n}`}</b>${ways.length < 2 && w.mins ? `, about ${w.mins} min` : ''}</p>${aloudBtn()}<button class="link" type="button" data-do="stepview">${all ? 'One at a time' : 'All steps'}</button></div>
  ${all ? `<ul class="steps">${w.steps.map((t, i) => `<li><label><input type="checkbox" id="st${i}"><span>${esc(t)}</span></label>${timerBtn(f, t, i)}</li>`).join('')}</ul>`
    : `<div class="pips" aria-hidden="true">${w.steps.map((_, i) => `<i ${i <= stepAt ? 'class="on"' : ''}></i>`).join('')}</div><div class="stp" id="stp" tabindex="-1"><p>${esc(w.steps[stepAt])}</p>${timerBtn(f, w.steps[stepAt], stepAt)}</div><div class="pair"><button class="btn big" type="button" data-do="stepback" ${stepAt ? '' : 'disabled'}>Back</button><button class="btn main big" type="button" data-do="stepnext">${stepAt === n - 1 ? 'Finished' : 'Done, next'}</button></div>`}
  <p id="clockline" class="soft small" hidden></p>${why || FROM(f) === 'package' ? `<p class="small soft">${why}${FROM(f) === 'package' ? ` <button class="link inline" type="button" data-do="seephoto" data-id="${f.id}">See the photo</button>` : ''}</p><div class="photo"></div>` : ''}${lacks(f) ? `<p class="small soft">${lackText(f)} These are the app's general steps.</p><div class="row"><button class="btn" type="button" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the package</button>${seekLink(f, 'btn')}</div>` : ''}`;
}
function drawHow(focus) { const box = $('#how'), f = byId(box.dataset.id); hush(); box.innerHTML = howHtml(f); tieClock(); if (focus) (box.querySelector(focus) || box).focus?.({ preventScroll: true }); }
function howSheet(f, good = '') {
  stepAt = 0;
  open(f.name, `${good ? `<p class="good">${good}</p>` : ''}<div id="how" data-id="${f.id}">${howHtml(f)}</div>`, null, 'Close', 'tall'); tieClock();
}
/* ---------- Everything else you can do with a food, behind its three dots ---------- */
function foodMenu(f) {
  const l = left(f), ok = ready(f), rows = [];
  if (inStock(f) && !tooOld(f)) rows.push(line('play', 'How to make it', 'how', f.id));
  if (!ok && f.paused) rows.push(line('spin', 'Put back on the wheel', 'unpause', f.id));
  rows.push(line('pen', 'Edit', 'edit', f.id));
  if (!l) rows.push(line('news', D.settings.nutrition ? 'Nutrition and package' : 'Package details', 'info', f.id), line('scan', FROM(f) === 'package' ? 'Snap the directions again' : 'Snap the directions', 'snap', f.id, '', 'data-kind="steps"'));
  if (FROM(f)) rows.push(line('news', 'Use the app\'s directions', 'appsteps', f.id));
  if (!l && f.qty !== 0) rows.push(line('shop', `Ran out${D.settings.autoShop ? ': add to shopping' : ''}`, 'ranout', f.id));
  if (l && !tooOld(f)) rows.push(line('trash', 'Throw out', 'toss', f.id));
  open(f.name, `<p class="soft">${f.sample ? 'An example. ' : ''}${pickedText(f.name)}</p><div class="lines">${rows.join('')}</div>`);
}
function infoSheet(f, good = '') {
  open(f.name, `${good ? `<p class="good">${good}</p>` : ''}${(dirHtml(f) + nutHtml(f) + pkgHtml(f)).replace(/<details>/g, '<details open>') || '<p>Scan this food\'s barcode to bring in its details.</p>'}`);
}
function dirHtml(f) {
  if (left(f)) return '';
  const has = f.steps.length, from = { db: 'From Open Food Facts, which volunteers fill in. Check them against the package.', package: 'From your photo of the package.' }[FROM(f)] || 'Typed in by you.';
  return `<details><summary>Cooking directions</summary><div class="in">${has ? `<p>${from}</p><button class="btn" type="button" data-do="how" data-id="${f.id}">See the directions</button>` : f.code ? `<p class="banner">${lackText(f)}</p>` : '<p>Nothing saved yet.</p>'}<div class="row"><button class="btn" type="button" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the directions</button>${seekLink(f, 'btn')}</div></div></details>`;
}
function pkgHtml(f) {
  const p = f.pkg; if (!p && !f.code) return '';
  const row = (t, v) => v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
  return `<details><summary>Package details</summary><div class="in"><p class="banner"><b>${p?.allergens.length ? 'Always read the package for allergens.' : 'No allergens are listed, but that doesn\'t mean there are none.'}</b> ${p?.allergens.length ? 'Volunteers fill this in, and it can be wrong or incomplete.' : 'Maybe nobody typed them in. Read the package.'}</p>
  ${p ? `<dl class="facts">${row('Contains', p.allergens.join(', '))}${row('May contain', p.traces.join(', '))}${row('Warning', p.warning)}${row('Storage', p.storage)}${row('Size', p.quantity)}${row('Ingredients', p.ingredients)}</dl><p class="small soft">From Open Food Facts.</p>` : `<p>Nothing on file for this barcode.</p>`}</div></details>`;
}
const nutTable = n => `<table class="nut"><caption>${n.per === 'serving' ? 'Per serving' + (n.serving ? ': ' + esc(n.serving) : '') : 'Per 100 g'}</caption><tbody>${Object.entries(NUT).filter(([k]) => n[k] !== undefined).map(([k, [t, u]]) => `<tr><th scope="row">${t}</th><td>${n[k]}${u ? ' ' + u : ''}</td></tr>`).join('')}</tbody></table>`;
function nutHtml(f) {
  if (!D.settings.nutrition) return '';
  const n = f.nut, from = { db: 'From Open Food Facts, which volunteers fill in. Check the package.', photo: 'Read from your photo of the label.', you: 'Entered by you.' };
  return `<details><summary>Nutrition</summary><div class="in">${n ? nutTable(n) + `<p class="small soft">${from[n.from]}</p>` : '<p>Nothing saved yet.</p>'}<div class="row"><button class="btn" type="button" data-do="snap" data-kind="nut" data-id="${f.id}">Snap the label</button><button class="btn" type="button" data-do="editnut" data-id="${f.id}">${n ? 'Fix the numbers' : 'Type it in'}</button></div></div></details>`;
}

/* ---------- Photos of the package. Reading them happens in label.js, on the phone ---------- */
const PR = window.PackageReader, photoKey = f => f.code || f.id;
let SNAP = null, picUrl = '';
const pic = async (box, blob, alt) => { URL.revokeObjectURL(picUrl); picUrl = URL.createObjectURL(blob); const i = new Image(); i.alt = alt; i.src = picUrl; box.replaceChildren(i); };
const remember = f => { if (f.code) D.names[f.code] = { name: f.name, brand: f.brand || '', nut: f.nut || null, pkg: f.pkg || null, steps: FROM(f) ? f.steps : [], stepsFrom: FROM(f), maker: f.maker || '', noDirs: !!f.noDirs }; };
const TIPS = { steps: ['Snap the directions', 'Fill the picture with just the cooking directions.'], nut: ['Snap the nutrition label', 'Fill the picture with just the nutrition label.'] };
// What's in progress is written down as it happens. If the phone closes the app partway, it picks up from here next time.
const PENDING = KEY + '.snap'; let snapCount = 0;
const note = (stage, more = {}) => { try { localStorage.setItem(PENDING, JSON.stringify({ id: SNAP.f.id, kind: SNAP.kind, stage, at: Date.now(), ...more })); } catch { /* not saving */ } };
function endSnap() { if (!SNAP) return; SNAP = null; try { localStorage.removeItem(PENDING); } catch { /* not saving */ } PR.photos.drop('draft').catch(() => {}); }
async function snapSheet(f, kind, problem = '') {
  stopCamera(); SNAP = { f, kind, n: ++snapCount }; note('photo');
  const file = (id, text, extra = '', cls = '') => `<div class="snap"><input class="sr" type="file" id="${id}" accept="image/*" ${extra}><label class="btn ${cls}" for="${id}">${text}</label></div>`;
  open(TIPS[kind][0], `<p class="error" role="alert">${esc(problem)}</p><p>${TIPS[kind][1]} Hold it flat, in good light, away from glare.</p><div id="cam" class="whole"><video playsinline muted aria-label="Camera view"></video></div><p id="camsay" role="status">Starting the camera…</p>
  <button class="btn main big" type="button" data-do="shutter" disabled>Take the photo</button><button class="btn" type="button" data-do="light" hidden>Light on</button><div id="phonecam" hidden>${file('snapcam', 'Use the phone\'s camera app', 'capture="environment"', 'main big')}</div>${file('snappick', 'Choose a photo I have')}
  <p class="small soft">The photo is read on your phone and isn't sent anywhere. The first one takes longer and needs internet, because the text reader has to download.</p>`, null, 'Not now');
  const run = scanRun, tell = t => { const el = $('#camsay'); if (el && run === scanRun) el.textContent = t; };
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw { name: 'None' };
    const cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 2560 }, height: { ideal: 1920 } } });
    if (run !== scanRun || !sheet.open) { cam.getTracks().forEach(t => t.stop()); return; }
    stream = cam; const v = sheet.querySelector('video'); v.srcObject = cam; await v.play(); if (run !== scanRun) return;
    if (cam.getVideoTracks()[0].getCapabilities?.().torch) sheet.querySelector('[data-do=light]').hidden = false;
    const b = sheet.querySelector('[data-do=shutter]'); b.disabled = false; b.focus({ preventScroll: true }); tell('Hold still, then tap Take the photo.');
  } catch (e) {
    if (run !== scanRun) return;
    $('#cam')?.remove(); sheet.querySelector('[data-do=shutter]')?.remove(); const p = $('#phonecam'); if (p) p.hidden = false;
    tell(e.name === 'NotAllowedError' ? 'The camera is blocked for this app. Allow it in your browser\'s site settings, or use one of these.' : 'The camera didn\'t start here. Use one of these instead.');
  }
}
async function shutter(b) {
  const v = sheet.querySelector('video'), track = stream?.getVideoTracks()[0]; if (!v || !track) return;
  const n = SNAP.n; b.disabled = true; $('#camsay').textContent = 'Taking the photo. Hold still.';
  const frame = document.createElement('canvas'); frame.width = v.videoWidth; frame.height = v.videoHeight; frame.getContext('2d').drawImage(v, 0, 0);
  let c = frame;
  if (window.ImageCapture) try { // the sharper still picture, if this phone can take one quickly
    const blob = await Promise.race([new ImageCapture(track).takePhoto(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 5000))]); c = await PR.openPhoto(blob);
  } catch { /* the video picture is good enough */ }
  if (SNAP?.n !== n || !sheet.open) return;
  stopCamera(); readPhoto(null, c);
}
async function resumeSnap() {
  let p = null; try { p = JSON.parse(localStorage.getItem(PENDING)); } catch { /* nothing to pick up */ }
  const f = p && byId(p.id); if (!f || !TIPS[p.kind] || Date.now() - p.at > 36e5) { try { localStorage.removeItem(PENDING); } catch { /* not saving */ } return false; }
  tab = 'foods'; draw(); SNAP = { f, kind: p.kind, n: ++snapCount };
  let photo = null; if (p.stage !== 'photo') try { photo = await PR.photos.get('draft'); } catch { /* no photo */ }
  if (photo) try { SNAP.canvas = await PR.openPhoto(photo, 1500); } catch { photo = null; }
  if (photo && p.stage === 'check' && p.kind === 'steps' && p.text) { reviewSteps(f, { text: '', sure: 100 }, p.text); return true; }
  open('Pick up where you left off', `<p>The app closed while you were ${photo ? 'reading a photo of' : 'taking a photo of'} <b>${esc(f.name)}</b>. ${photo ? 'Your photo is still here.' : 'Nothing was saved.'}</p>${photo ? '<button class="btn main big" type="button" data-do="reread">Read the photo</button>' : ''}<button class="btn ${photo ? '' : 'main'} big" type="button" data-do="resnap">${photo ? 'Take another photo' : 'Take the photo again'}</button>`, null, 'Not now');
  return true;
}
async function readPhoto(file, canvas) {
  stopCamera(); const { f, kind } = SNAP, n = SNAP.n = ++snapCount, on = () => SNAP?.n === n && sheet.open && $('#reading');
  open('Reading the photo…', '<div id="reading"><progress max="1" aria-label="Reading the photo"></progress><p role="status">Opening the photo…</p></div>', null, 'Cancel');
  try {
    const c = canvas || await PR.openPhoto(file); if (!on()) return;
    SNAP.canvas = c; try { await PR.photos.save('draft', c); } catch { /* no room: carry on without a copy */ } if (!on()) return; note('reading');
    const got = await PR.read(c, (what, p) => { if (!on()) return; const t = what === 'load' ? 'Getting the text reader ready. The first time can take a minute.' : 'Reading the words…', el = sheet.querySelector('#reading p'); if (el.textContent !== t) el.textContent = t; if (what === 'read') sheet.querySelector('#reading progress').value = p; });
    if (!on()) return;
    if (kind === 'steps') reviewSteps(f, got); else { const r = PR.nutrition(got.text); nutSheet(f, { ...r.values, from: 'photo' }, r); }
  } catch (e) {
    if (SNAP?.n !== n || !sheet.open) return;
    open('The photo wasn\'t read', `<p class="error" role="alert">${esc(e.message || 'Something went wrong.')}</p>${SNAP.canvas ? '<p>Your photo is still here.</p><button class="btn main big" type="button" data-do="reread">Try reading it again</button>' : ''}<button class="btn big" type="button" data-do="resnap">Take another photo</button>${kind === 'steps' ? '<button class="btn big" type="button" data-do="typesteps">Type the directions</button>' : ''}`, null, 'Not now');
  }
}
const showNumbers = () => { const el = $('#nums'), list = PR.numbers($('#pkg').value); el.innerHTML = list.length ? `<b>Check these against the package:</b> ${list.map(x => `<span class="tag soon">${esc(x)}</span>`).join('')}` : 'No times or temperatures found. Add them if the package has any.'; };
const again = '<div class="row"><button class="btn" type="button" data-do="turnphoto">Turn it and read again</button><button class="btn" type="button" data-do="resnap">Take another photo</button></div>';
async function reviewSteps(f, got, kept) {
  const list = kept !== undefined ? kept.split('\n') : PR.steps(got.text), poor = kept === undefined && list.join(' ').length < 25 || got.sure < 60;
  open('Check the directions', `<form>${poor ? `<p class="banner">${list.length ? 'This was hard to read, so look it over closely.' : 'I couldn\'t read any directions.'} You can fix the words here, turn the photo or take another one.</p>` : '<p>Fix anything that isn\'t right. Each line is one step, so delete lines you don\'t need.</p>'}
  <div class="photo"></div>${again}<div><label for="pkg">Directions</label><textarea id="pkg" name="pkg" maxlength="2000" rows="9" required>${esc(list.join('\n'))}</textarea></div><p id="nums"></p><p class="error" role="alert"></p><button class="btn main big" type="submit">Save these directions</button></form>`, d => {
    const steps = d.get('pkg').split('\n').map(t => t.trim()).filter(Boolean).slice(0, 15), c = SNAP?.canvas; if (!steps.length) throw 'Type at least one step.';
    f.steps = steps; f.stepsFrom = 'package'; if (f.effort === 'ready' && /microwave|oven|stove|boil|bake|heat/i.test(steps.join(' '))) f.effort = guessEffort(f.name, 'food') === 'cook' ? 'cook' : 'quick';
    remember(f); save(); if (c) PR.photos.save(photoKey(f), c).catch(() => toast('The directions are saved, but there was no room for the photo.'));
    endSnap(); draw(); howSheet(f, 'Directions saved. This is how they\'ll look when you cook.'); say('Directions saved.');
  }, 'Cancel');
  showNumbers(); note('check', { text: $('#pkg').value }); const c = SNAP.canvas; if (!c) return; const b = await PR.small(c); if (SNAP?.canvas === c && sheet.querySelector('.photo')) pic(sheet.querySelector('.photo'), b, 'Your photo of the directions');
}
async function nutSheet(f, v, r) {
  const n = v || f.nut || { per: 'serving' }, flag = k => r?.check.includes(k) && n[k] !== null && n[k] !== undefined ? ' <span class="tag soon">Check this</span>' : '';
  open(r ? 'Check the numbers' : 'Nutrition', `<form>${r ? `<p ${r.found < 4 ? 'class="banner"' : ''}>${r.found ? `I found ${r.found} of 7 numbers. ` : 'I couldn\'t read the label. '}Compare them with the package, and leave blank any you don't want.</p><div class="photo"></div>${again}` : ''}
  <div><label for="n-serving">Serving size</label><input id="n-serving" name="serving" maxlength="60" autocomplete="off" value="${esc(n.serving || '')}"></div><fieldset><legend>These numbers are for</legend>${radios('per', { serving: 'One serving', '100 g': '100 grams' }, n.per)}</fieldset>
  <div class="nutgrid">${Object.entries(NUT).map(([k, [t, u]]) => `<div><label for="n-${k}">${t}${u ? ` (${u})` : ''}${flag(k)}</label><input id="n-${k}" name="${k}" inputmode="decimal" autocomplete="off" maxlength="7" value="${n[k] ?? ''}"></div>`).join('')}</div><p class="error" role="alert"></p><button class="btn main big" type="submit">Save</button></form>`, d => {
    const o = { serving: d.get('serving').trim(), per: d.get('per'), from: r ? 'photo' : 'you' };
    for (const k in NUT) { const t = d.get(k).trim().replace(',', '.'); if (t && !/^\d+(\.\d+)?$/.test(t)) throw `${NUT[k][0]} needs to be a number.`; o[k] = t; }
    f.nut = cleanNut(o); remember(f); save(); endSnap(); draw(); infoSheet(f, f.nut ? 'Nutrition saved.' : 'Nutrition cleared.');
  }, 'Cancel');
  if (r && SNAP?.canvas) { const c = SNAP.canvas, b = await PR.small(c); if (SNAP?.canvas === c && sheet.querySelector('.photo')) pic(sheet.querySelector('.photo'), b, 'Your photo of the label'); }
}
function addedSheet(f) {
  open(`${f.name} is on the wheel`, `${f.nut && D.settings.nutrition ? `<details><summary>Nutrition</summary><div class="in">${nutTable(f.nut)}<p class="small soft">From Open Food Facts, which volunteers fill in. Check the package.</p></div></details>` : ''}${pkgHtml(f)}<div class="stack">${FROM(f) === 'db' ? `<p>Cooking directions came with the barcode. Check them against the package while it's in your hand.</p><button class="btn main big" data-do="how" data-id="${f.id}">See the directions</button><button class="btn big" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the package instead</button>` : `<p class="banner"><b>${lackText(f)}</b> While the package is in your hand, you can snap them.</p><button class="btn main big" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the directions</button>${seekLink(f)}`}${f.nut || !D.settings.nutrition ? '' : `<button class="btn big" data-do="snap" data-kind="nut" data-id="${f.id}">Snap the nutrition label</button>`}<button class="btn big" data-do="scan">Scan another food</button></div>`, null, 'Done');
}

/* ---------- Read aloud ---------- */
const voice = window.speechSynthesis;
const hush = () => { try { voice?.cancel(); } catch { /* nothing to stop */ } document.querySelectorAll('[data-do=aloud]').forEach(b => { b.textContent = 'Read aloud'; }); };
const aloudBtn = () => voice ? '<button class="btn" type="button" data-do="aloud">Read aloud</button>' : '';
function aloud(b) {
  const on = b.textContent === 'Stop reading'; hush(); if (on) return;
  const box = b.closest('dialog'), text = [...box.querySelectorAll('#tour-title, #tour-text, .steps label span, .stp > p')].map(e => e.textContent.replace(/([^.!?])$/, '$1.')).join(' ');
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .92; u.onend = u.onerror = () => { if (b.isConnected) b.textContent = 'Read aloud'; };
  b.textContent = 'Stop reading'; voice.speak(u);
}

/* ---------- Kitchen timer: one at a time, and it keeps going when the steps are closed ---------- */
let clock = null, awake = null;
const mmss = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
function startTimer(b) {
  stopTimer();
  try { audio ||= new AudioContext(); audio.resume(); } catch { /* it will only show and buzz */ }
  clock = { name: b.dataset.name, sec: +b.dataset.sec, key: b.dataset.key, end: Date.now() + b.dataset.sec * 1000, btn: b, tick: setInterval(tickTimer, 250) };
  navigator.wakeLock?.request('screen').then(w => { if (clock) awake = w; else w.release(); }).catch(() => {});
  $('#timer').innerHTML = '<span><b></b> <span id="tleft"></span></span><button class="btn" data-do="stoptimer">Stop timer</button>';
  $('#timer b').textContent = clock.name; say(`Timer started, ${spell(clock.sec).replace('-', ' ')}`); tickTimer();
}
function tickTimer() {
  const n = Math.max(0, Math.ceil((clock.end - Date.now()) / 1000));
  $('#tleft').textContent = n ? mmss(n) + ' left' : 'Time\'s up!';
  clockLine(n); if (clock.btn?.isConnected) clock.btn.textContent = n ? `${mmss(n)} left. Tap to stop` : 'Time\'s up! Start again';
  if (n) return;
  clearInterval(clock.tick); const c = clock; clock = null; awake?.release().catch(() => {}); awake = null;
  $('#timer button').textContent = 'OK'; say(`Time's up for ${c.name}`); navigator.vibrate?.([400, 200, 400, 200, 400]);
  [0, 900, 1800].forEach(t => setTimeout(() => ding(true), t));
}
function stopTimer() {
  if (clock) { clearInterval(clock.tick); if (clock.btn?.isConnected) clock.btn.textContent = `Start ${spell(clock.sec)} timer`; clock = null; awake?.release().catch(() => {}); awake = null; }
  $('#timer').innerHTML = ''; const c = $('#clockline'); if (c) c.hidden = true;
}
const clockLine = n => { const c = $('#clockline'); if (c) { c.hidden = clock.btn?.isConnected; c.textContent = n ? `${clock.name} timer: ${mmss(n)} left` : `Time's up for ${clock.name}!`; } };
function tieClock() { if (!clock) return; clock.btn = [...sheet.querySelectorAll('.timer')].find(b => b.dataset.key === clock.key) || null; tickTimer(); }
function toShop(f) { if (!left(f) && !D.shop.some(s => same(s.name) === same(f.name))) { D.shop.push({ id: newId(), foodId: f.id, name: f.name, sample: !!f.sample }); return true; } return false; }

/* ---------- Examples ---------- */
const daysAgo = (n, h = 12) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, 0, 0, 0); return d; };
const isSample = x => x.sample;
const hasSamples = () => D.foods.some(isSample) || D.picks.some(isSample) || D.shop.some(isSample);
function loadSamples() {
  clearSamples();
  // kind, name, how many, effort, good for, days since made, times picked, where
  [['leftover', 'Spaghetti and meatballs', 2, 'quick', 'meal', 1, 4], ['leftover', 'Chicken and rice', 1, 'quick', 'meal', Math.min(3, D.settings.days), 2], ['leftover', 'Pizza slices', 3, 'ready', 'any', 0, 6],
    ['leftover', 'Vegetable chili', 2, 'quick', 'meal', 20, 1, 'freezer'], ['leftover', 'Taco meat', 1, 'quick', 'meal', 7, 0],
    ['food', 'Granola bars', 5, 'ready', 'snack', 0, 5], ['food', 'Apples', 4, 'ready', 'snack', 0, 2], ['food', 'Frozen burritos', 3, 'quick', 'meal', 0, 3], ['food', 'Tomato soup', 2, 'quick', 'meal', 0, 0],
    ['food', 'Popcorn', null, 'quick', 'snack', 0, 1], ['food', 'Peanut butter toast', null, 'quick', 'any', 0, 3], ['food', 'Boxed pasta', 1, 'cook', 'meal', 0, 1], ['food', 'Applesauce cups', 0, 'ready', 'snack', 0, 2]
  ].forEach(([kind, name, qty, effort, when, ago, n, where]) => {
    if (D.foods.some(f => same(f.name) === same(name))) return;
    const id = newId();
    D.foods.push({ id, sample: true, kind, name, qty, effort, when, brand: '', code: '', paused: false, made: iso(daysAgo(ago)), where: where || 'fridge',
      steps: [] });
    for (let i = 0; i < n; i++) D.picks.push({ id: newId(), sample: true, foodId: id, name, at: daysAgo(1 + i * 4 + name.length % 4, 8 + (i * 5) % 11).toISOString() });
    if (qty === 0) D.shop.push({ id: newId(), sample: true, foodId: id, name });
  });
  D.seen.samples = true;
}
function clearSamples() { for (const k of ['foods', 'picks', 'shop']) D[k] = D[k].filter(x => !x.sample); }

/* ---------- Screens ---------- */
const TABS = [['spin', 'Spin'], ['foods', 'Foods'], ['add', 'Add', 'plus'], ['shop', 'Shopping'], ['more', 'More']];
let tab = 'spin', landed = null, seenNow = [], spins = 0, spinning = false, angle = 0, number = 0, period = 'all', show = 'all', seek = '';
const title = t => `<h1 tabindex="-1">${t}</h1>`;
const topBtn = (act, name, ico, more = '') => `<button ${more} data-do="${act}" aria-label="${name}">${ico}</button>`;
function draw(focus) {
  applyLook(); document.documentElement.dataset.tab = tab;
  const n = D.shop.length, bad = D.foods.filter(f => inStock(f) && tooOld(f)).length, here = tab === 'picks' || tab === 'settings' ? 'more' : tab;
  const flag = { shop: n && [`, ${n} ${n === 1 ? 'item' : 'items'} to buy`, 'has', '<i></i>'], foods: bad && [`, ${bad} old ${bad === 1 ? 'leftover' : 'leftovers'} to throw out`, 'has yuck', '<i>!</i>'] };
  app.innerHTML = `<header class="top"><b>Food Roulette</b><span class="tools">${topBtn('sound', 'Sound', `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.note}${D.settings.sound ? '' : 'M3 3l18 18'}"/></svg>`, `id="sound" aria-pressed="${D.settings.sound}"`)}${topBtn('feedback', 'Feedback', icon('feedback'))}${topBtn('help', 'Help', icon('help'), `data-id="${tab}"`)}</span></header>
  ${canSave ? '' : '<p class="banner">This browser isn\'t letting the app save. Your foods will be gone when you close it.</p>'}
  <main class="${tab}${landed && tab === 'spin' ? ' landed' : ''}">${SCREENS[tab]()}</main>
  <nav class="tabs" aria-label="Main menu">${TABS.map(([k, t, ico]) => { const x = flag[k] || null, menu = k === 'add' || k === 'more'; return `<button data-do="${menu ? k + 'sheet' : 'tab'}" data-id="${k}" class="${k === 'add' ? 'add ' : ''}${x ? x[1] : ''}" ${k === here ? 'aria-current="page"' : ''} ${menu ? 'aria-haspopup="dialog"' : ''}><span class="pill">${icon(ico || k)}${x ? x[2].replace('<i', '<i aria-hidden="true"') : ''}</span><span>${t}</span>${x ? `<span class="sr">${x[0]}</span>` : ''}</button>`; }).join('')}</nav>`;
  if (focus) (app.querySelector(focus) || app.querySelector('h1'))?.focus({ preventScroll: true });
}
const go = t => { if (spinning) return; tab = t; seek = ''; landed = null; lastTap = 'h1'; close(); draw('h1'); scrollTo(0, 0); maybeTour(t); };

// The wheel always has 12 even, numbered slices. The food behind a number is a surprise until it lands.
const SLICES = 12;
const pt = (a, r) => { const x = (a - 90) * Math.PI / 180; return (r * Math.cos(x)).toFixed(2) + ' ' + (r * Math.sin(x)).toFixed(2); };
const inkOn = hex => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b > .18 ? '#000000' : '#ffffff'; };
function wheel() {
  const colors = D.settings.contrast ? ['#000000', '#ffffff'] : LOOKS[D.settings.look][1], size = 360 / SLICES;
  const parts = Array.from({ length: SLICES }, (_, i) => {
    const c = colors[i % colors.length], n = i + 1, ink = inkOn(c);
    return `<path d="M0 0L${pt(i * size - size / 2, 100)}A100 100 0 0 1 ${pt(i * size + size / 2, 100)}Z" fill="${c}" stroke="var(--rim)" stroke-width="1.5"/><g transform="rotate(${i * size}) translate(0 -76)"><text text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="800" fill="${ink}">${n}</text>${n === 6 || n === 9 ? `<path d="M-6 12H6" stroke="${ink}" stroke-width="2.5"/>` : ''}</g>`;
  }).join('');
  return `<div class="wheelbox" ${!landed && !spinning && wheelFoods().length ? 'data-do="spin"' : ''}><svg viewBox="-112 -118 224 232" aria-hidden="true"><circle r="110" fill="var(--rim)"/><g id="disc" style="transform:rotate(${angle}deg)">${parts}</g>
  ${Array.from({ length: 24 }, (_, i) => `<circle cx="${pt(i * 15 + 7.5, 105).split(' ')[0]}" cy="${pt(i * 15 + 7.5, 105).split(' ')[1]}" r="2.6" class="stud"/>`).join('')}
  <circle r="17" fill="var(--rim)"/><g stroke="var(--stud)" stroke-width="2" stroke-linecap="round" fill="none"><path d="M-4 -8V8M-7 -8V-3a3 3 0 0 0 6 0V-8"/><path d="M5 8V-8c-3 2-3 7 0 9"/></g>
  <path id="pointer" d="M-10 -117H10L0 -92Z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg></div>`;
}
const seg = (name, list, now) => `<div class="seg">${Object.entries(list).map(([v, t]) => `<label><input type="radio" name="${name}" value="${esc(v)}" ${v === now ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const SHORT = { ready: 'Ready', quick: '10 min or less', cook: 'Takes cooking' };
const radios = (name, list, now) => `<div class="choices">${Object.entries(list).map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${v === now ? 'checked' : ''}>${t}</label>`).join('')}</div>`;
const filterText = () => [filter.when === 'any' ? '' : WHEN[filter.when], filter.effort === 'any' ? '' : filter.effort === 'ready' ? 'No cooking' : EFFORT[filter.effort]].filter(Boolean).join(', ') || 'Any food';
const metaOf = f => [left(f) ? 'Leftovers' : f.brand, wayOf(f).mins ? wayOf(f).mins + (wayOf(f).mins === 1 ? ' minute' : ' minutes') : EFFORT[f.effort], f.qty === null ? '' : amount(f)].filter(Boolean).map(esc).join(' · ');
const ageText = f => { if (!left(f)) return ''; if (f.where === 'freezer') return 'Leftovers, frozen'; const n = daysLeft(f); return n < 0 ? `Too old, ${ageOf(f.made)} days` : n === 0 ? 'Leftovers, last day' : `Leftovers, ${n} ${n === 1 ? 'day' : 'days'} left`; };
const MOTION = { phone: 'Same as my phone', full: 'Full spin', gentle: 'Gentle spin', off: 'Off: just show the food' };
const swatch = k => { const c = LOOKS[k][1], n = c.length > 2 ? c : [...c, ...c, ...c, ...c]; return `<i class="swatch" style="background:conic-gradient(${n.map((x, i) => `${x} ${i * 360 / n.length}deg ${(i + 1) * 360 / n.length}deg`).join(',')})"></i>`; };
const themePick = p => `<fieldset><legend>Color theme</legend><div class="looks">${radios(p + 'look', Object.fromEntries(Object.keys(LOOKS).map(k => [k, swatch(k) + LOOKS[k][0]])), D.settings.look)}</div></fieldset><fieldset><legend>Light or dark</legend>${seg(p + 'mode', { phone: 'Like my phone', light: 'Light', dark: 'Dark' }, D.settings.mode)}</fieldset>`;
const textPick = p => `<fieldset><legend>Text size</legend>${seg(p + 'text', { normal: 'Normal', large: 'Large', xl: 'Extra large' }, D.settings.text)}</fieldset><fieldset><legend>Lettering</legend>${seg(p + 'font', { plain: 'Standard', atkinson: 'Atkinson', lexend: 'Lexend' }, D.settings.font)}<span class="hint">Atkinson is made for low vision. Lexend is made for easier reading.</span></fieldset>`;
const pickRow = (name, sub, main, dots, cls = '') => `<li ${cls ? `class="${cls}"` : ''}><div class="who">${name}<p>${sub}</p></div>${main}${dots}</li>`;
const dotsBtn = (act, id, name) => `<button class="dots" data-do="${act}" data-id="${id}" aria-haspopup="dialog" aria-label="More for ${esc(name)}">${icon('dots')}</button>`;
const SCREENS = {
  spin() {
    const list = wheelFoods(), off = skipped().filter(id => byId(id) && ready(byId(id))).length;
    if (landed) {
      const f = landed, usual = usualFood();
      return `<div class="hero">${wheel()}<div><p class="num">Number ${number}</p><h1 tabindex="-1" class="result">${esc(f.name)}</h1><p>${metaOf(f)}</p><p>${pickedText(f.name)}</p></div>
      <button class="btn main big" data-do="eat" data-id="${f.id}">Eat this</button><div class="pair"><button class="btn" data-do="spin">Spin again</button><button class="btn" data-do="nottoday" data-id="${f.id}">Not today</button></div>
      <div class="links"><button class="link" data-do="how" data-id="${f.id}">See how to make it</button>${spins > 3 && usual && usual !== f ? `<button class="link" data-do="usual">My usual: ${esc(usual.name)}</button>` : ''}</div></div>`;
    }
    const some = D.foods.some(ready), why = some ? 'Nothing fits right now. Foods may be filtered out or set to Not today.' : D.foods.length ? 'Everything is out, paused or too old.' : 'Add a few foods, and the wheel will pick for you.';
    return `<div class="hero">${hasSamples() && !D.seen.exnote ? '<div class="once"><p>These are <b>example foods</b> to try.</p><button class="btn" data-do="clearsamples">Remove</button><button class="btn" data-do="keepsamples">Keep</button></div>' : ''}${title(list.length ? 'What should I eat?' : 'The wheel is empty')}${wheel()}
      ${list.length ? '<button class="btn main big" data-do="spin">Spin</button>' : `<p>${why}</p>${some ? '<button class="btn main big" data-do="clearfilters">Put everything back</button>' : '<button class="btn main big" data-do="addsheet">Add food</button>'}`}
      <button class="chip" data-do="filtersheet" aria-haspopup="dialog"><span class="sr">Choose from: </span>${filterText()}${off ? `, ${off} off today` : ''}${icon('down')}</button></div>`;
  },
  foods() {
    const KINDS = { all: 'All', leftover: 'Leftovers', food: 'Other food', out: 'Out or paused' };
    const q = same(seek), list = D.foods.filter(f => !q || same(f.name + ' ' + (f.brand || '')).includes(q)).filter(f => show === 'all' || (show === 'out' ? !ready(f) : f.kind === show)).sort((a, b) => (tooOld(b) - tooOld(a)) || (ready(b) - ready(a)) || (left(b) - left(a)) || (left(a) && left(b) ? (a.made < b.made ? -1 : 1) : a.name.localeCompare(b.name)));
    const sub = f => tooOld(f) ? ageText(f) : [f.qty === 0 ? 'Out' : f.paused ? 'Paused' : '', ageText(f), shortTime(f), f.qty ? f.qty + ' left' : ''].filter(Boolean).join(' · ') || 'Ready to eat';
    return `<div class="bar2">${title('Foods')}${D.foods.length ? `<select id="show" class="pick" aria-label="Show">${Object.entries(KINDS).map(([k, t]) => `<option value="${k}" ${k === show ? 'selected' : ''}>Show: ${t}</option>`).join('')}</select>` : ''}</div>
    ${D.foods.length > 5 || seek ? `<label class="sr" for="seek">Search your foods</label><input id="seek" type="search" autocomplete="off" placeholder="Search your foods" value="${esc(seek)}">` : ''}
    ${list.length ? `<ul class="ledger rows">${list.map(f => pickRow(`<h2>${esc(f.name)}</h2>`, sub(f), tooOld(f) && inStock(f) ? btn('toss', f, 'Throw out', 'main') : ready(f) ? btn('eat', f, 'Eat') : f.qty === 0 ? btn('restock', f, 'Add more') : btn('unpause', f, 'Put back'), dotsBtn('foodmenu', f.id, f.name), inStock(f) && tooOld(f) ? 'yuck' : '')).join('')}</ul>`
    : `<p class="empty">${seek ? 'No food matches that.' : D.foods.length ? 'Nothing here right now.' : 'No foods yet. Tap Add to scan a package or type in what you have.'}</p>`}`;
  },
  shop() {
    return `<div class="bar2">${title('Shopping')}${D.shop.length ? '<button class="link" data-do="copyshop">Send the list</button>' : ''}</div>
    <form id="shopform" class="inline"><label class="sr" for="need">Add something to buy</label><input id="need" name="need" maxlength="60" autocomplete="off" placeholder="Add something to buy" required><button class="btn main" type="submit">Add</button></form>
    ${D.shop.length ? `<ul class="ledger rows">${D.shop.map(x => pickRow(`<h2>${esc(x.name)}</h2>`, byId(x.foodId)?.qty === 0 ? 'Ran out' : 'Added by you', `<button class="btn" data-do="bought" data-id="${x.id}" aria-label="Bought it: ${esc(x.name)}">Bought it</button>`, dotsBtn('shopmenu', x.id, x.name))).join('')}</ul>`
    : `<p class="empty">Nothing to buy. ${D.settings.autoShop ? 'When a food runs out, it shows up here.' : ''}</p>`}`;
  },
  picks() {
    const from = period === 'all' ? 0 : Date.now() - period * 864e5, list = D.picks.filter(p => new Date(p.at) >= from), g = {};
    list.forEach(p => { const k = same(p.name); (g[k] ||= { name: p.name, n: 0, last: '' }).n++; if (p.at > g[k].last) { g[k].last = p.at; g[k].name = p.name; } });
    const top = Object.values(g).sort((a, b) => b.n - a.n || (a.last < b.last ? 1 : -1)), most = top[0]?.n || 1;
    return `<div class="bar2">${title('My picks')}${D.picks.length ? `<select id="period" class="pick" aria-label="Show">${[['all', 'All time'], ['30', 'Last 30 days'], ['7', 'Last 7 days']].map(([v, t]) => `<option value="${v}" ${v === period ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}</div>
    ${D.picks.length ? `${top.length ? `<ol class="ledger rows" id="top">${top.map(t => `<li><div class="who"><h2>${esc(t.name)}</h2><div class="bar" style="width:${100 * t.n / most}%"></div></div><p class="much"><b>${t.n} ${t.n === 1 ? 'time' : 'times'}</b><br><span class="soft small">${day(iso(new Date(t.last)))}</span></p></li>`).join('')}</ol>` : '<p class="empty">No picks in this time.</p>'}${list.length ? '<button class="btn" data-do="history">See every pick</button>' : ''}`
    : '<p class="empty">Each time you choose a food, it\'s counted here. Over time you\'ll see what you really like.</p>'}`;
  },
  settings() {
    return `${title('Settings')}<div class="lines">${Object.entries(SET).map(([k, x]) => line(x.icon, x.name, 'set', k, x.now())).join('')}</div>`;
  }
};
const check = (k, t, h) => `<label class="check"><input type="checkbox" data-set="${k}" ${D.settings[k] ? 'checked' : ''}><span>${t}${h ? `<span class="hint">${h}</span>` : ''}</span></label>`;
// Each setting opens in its own panel. now() is the short answer shown beside its name.
const SET = {
  look: { icon: 'star', name: 'Colors', now: () => LOOKS[D.settings.look][0], html: () => themePick('set-') + check('contrast', 'High contrast', 'Black, white and strong outlines. The wheel turns black and white.') },
  text: { icon: 'pen', name: 'Text', now: () => ({ normal: 'Normal', large: 'Large', xl: 'Extra large' })[D.settings.text], html: () => textPick('set-') },
  sound: { icon: 'note', name: 'Sound and motion', now: () => D.settings.sound ? 'Sound on' : 'Sound off', html: () => `${check('sound', 'Sound', 'Clicks and a ding when you spin. Kitchen timers always ring.')}<fieldset><legend>Wheel motion</legend>${radios('set-motion', MOTION, D.settings.motion)}</fieldset>` },
  left: { icon: 'box', name: 'Leftovers', now: () => D.settings.days + (D.settings.days === 1 ? ' day' : ' days'), html: () => `<div><label for="days">Keep leftovers on the wheel for</label><select id="days">${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === D.settings.days ? 'selected' : ''}>${n} ${n === 1 ? 'day' : 'days'}</option>`).join('')}</select><span class="hint">USDA advice is 3 to 4 days in the fridge, so 4 is the most you can set.</span></div>${check('older', 'Older leftovers come up more often', 'So less gets wasted. The slices on the wheel stay even.')}` },
  shop: { icon: 'shop', name: 'Shopping list', now: () => D.settings.autoShop ? 'Automatic' : 'By hand', html: () => check('autoShop', 'Add a food to the list when it runs out', 'Leftovers are never added.') },
  nut: { icon: 'news', name: 'Nutrition', now: () => D.settings.nutrition ? 'Showing' : 'Hidden', html: () => check('nutrition', 'Show nutrition facts', 'They\'re behind the three dots on a food. They never show on the wheel.') },
  samples: { icon: 'foods', name: 'Examples', now: () => hasSamples() ? 'Loaded' : 'Removed', html: () => `<p>Made-up foods, picks and a shopping item to try the app with. Edit an example to keep it as your own.</p><div class="row"><button class="btn" data-do="loadsamples">${hasSamples() ? 'Reset the examples' : 'Add examples'}</button>${hasSamples() ? '<button class="btn" data-do="clearsamples">Remove the examples</button>' : ''}</div>` },
  tour: { icon: 'play', name: 'Setup and walkthroughs', now: () => '', html: () => `<div class="lines">${line('gear', 'Setup wizard', 'wizard')}${Object.keys(TOURS).map(k => line('play', TOURS[k].name, 'tour', k)).join('')}</div>` },
  back: { icon: 'phone', name: 'Backup and erase', now: () => '', html: () => `<p>Your foods and picks are only on this phone. Save a backup now and then, or to move to a new phone. Package photos aren't in the backup, but the directions read from them are.</p><button class="btn" data-do="backup">Save a backup file</button><div><label for="restore">Restore from a backup file</label><input type="file" id="restore" accept=".json,application/json"></div><h3>Start over</h3><p>Removes every food, pick, list and setting from this phone.</p><button class="btn danger" data-do="erase">Erase everything</button>` }
};
const setSheet = k => open(SET[k].name, SET[k].html(), null, 'Done');
const moreSheet = () => open('More', `<div class="lines">${line('star', 'My picks', 'tab', 'picks')}${line('gear', 'Settings', 'tab', 'settings')}${line('play', 'Walkthrough', 'tour', 'all')}${line('news', 'What\'s new', 'news', '', 'Version ' + VERSION)}${installed() ? '' : line('phone', 'Put it on your phone', 'setup')}${line('feedback', 'Send feedback', 'feedback')}${line('heart', 'Credits', 'credits')}</div>`);
const addSheet = (good = '') => open('Add food', `${good ? `<p class="good" role="status">${esc(good)}</p>` : ''}<form id="quickform"><div><label for="have">Type what you have</label><input id="have" name="have" maxlength="60" autocomplete="off" required></div><div class="pair"><button class="btn main" type="submit" value="leftover">Add as leftovers</button><button class="btn" type="submit" value="food">Add as a food</button></div></form>
  <div class="tiles"><button class="btn" data-do="scan">${icon('scan')}Scan a barcode</button><button class="btn" data-do="add" data-id="leftover">${icon('box')}Leftovers from another day</button></div><button class="link" data-do="add" data-id="food">Add a food with more details</button>`);
function filterSheet() {
  const off = skipped().filter(id => byId(id) && ready(byId(id))).length;
  open('Choose from', `<fieldset><legend>What for?</legend>${seg('f-when', { any: 'Anything', meal: 'Meal', snack: 'Snack' }, filter.when)}</fieldset><fieldset><legend>How much effort?</legend>${seg('f-effort', { any: 'Any', quick: SHORT.quick, ready: 'No cooking' }, filter.effort)}</fieldset><p id="fits" role="status">${fitText()}</p>${off ? `<button class="btn" data-do="unskip">Bring back ${off} set to Not today</button>` : ''}`, null, 'Done');
}
const fitText = () => { const n = wheelFoods().length; return `${n} ${n === 1 ? 'food' : 'foods'} on the wheel`; };
function shopMenu(x) { open(x.name, `<div class="lines">${line('check', 'Bought it', 'bought', x.id)}${line('trash', 'Remove from the list', 'unshop', x.id)}</div>`); }
function historySheet() {
  const from = period === 'all' ? 0 : Date.now() - period * 864e5, list = D.picks.filter(p => new Date(p.at) >= from).sort((a, b) => a.at < b.at ? 1 : -1);
  open('Every pick, newest first', list.length ? `<ul class="ledger rows">${list.slice(0, 200).map(p => pickRow(`<h3>${esc(p.name)}</h3>`, when(p.at), `<button class="btn" data-do="unpick" data-id="${esc(p.id)}" aria-label="Remove ${esc(p.name)} from ${when(p.at)}">Remove</button>`, '')).join('')}</ul>` : '<p>No picks in this time.</p>');
}
const feedbackSheet = (good = '') => open('Feedback', `${good ? `<p class="good" role="status">${good}</p>` : ''}<p>Write down an idea or a problem. Nothing is sent until you choose how.</p><form id="ideaform"><fieldset><legend class="sr">What is it?</legend>${seg('kind', { Idea: 'An idea', Problem: 'A problem' }, 'Idea')}</fieldset><div><label for="idea">Tell them about it</label><textarea id="idea" name="idea" maxlength="1000" required></textarea></div><button class="btn main big" type="submit">Save feedback</button></form>${D.ideas.length ? `<ul class="ledger">${D.ideas.map(i => `<li><b>${esc(i.kind)}</b><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(i.text)}</p><p class="small soft">${day(i.date)}</p><div class="row"><button class="btn" data-do="github" data-id="${esc(i.id)}">Send with GitHub</button><button class="btn" data-do="unidea" data-id="${esc(i.id)}">Remove</button></div></li>`).join('')}</ul><p class="hint">GitHub needs a free account, and anyone can read what's posted there. Leave out names and private details.</p><button class="btn" data-do="sendideas">Share or copy it instead</button>` : ''}`);
const btn = (d, f, t, cls = '') => `<button class="btn ${cls}" data-do="${d}" data-id="${f.id}" aria-label="${t}: ${esc(f.name)}">${t}</button>`;
const when = at => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
function usualFood() { return wheelFoods().map(f => [f, picksOf(f.name).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]?.[0]; }

/* ---------- Spinning ---------- */
const calmPhone = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionNow = () => D.settings.motion === 'phone' ? (calmPhone() ? 'off' : 'full') : D.settings.motion;
function choose() {
  let list = wheelFoods(), around = false;
  if (!list.length) return null;
  const unseen = list.filter(f => !seenNow.includes(f.id));
  if (unseen.length) list = unseen; else { around = seenNow.length > 1; const last = landed; seenNow = []; if (list.length > 1) list = list.filter(f => f !== last); }
  let r = Math.random() * list.reduce((t, f) => t + weight(f), 0);
  const f = list.find(x => (r -= weight(x)) < 0) || list[0];
  return { f, around };
}
function askMotion() {
  open('Want to see the wheel spin?', '<p>Your phone is set to show less motion, which Battery Saver can also do. You decide for this app, and you can change it in Settings.</p><button class="btn main big" data-do="motion" data-id="full">Yes, spin it</button><button class="btn big" data-do="motion" data-id="gentle">Yes, but gently</button><button class="btn big" data-do="motion" data-id="off">No, just show the food</button>', null, 'Go back');
}
function spin() {
  if (spinning) return;
  if (D.settings.motion === 'phone' && calmPhone()) return askMotion();
  const c = choose();
  if (!c) { landed = null; draw('h1'); return; }
  landed = null; tab = 'spin'; spins++; $('#toast').textContent = ''; seenNow.push(c.f.id);
  const was = number; do number = 1 + Math.floor(Math.random() * SLICES); while (number === was);
  const target = 360 - (number - 1) * 360 / SLICES + (Math.random() - .5) * 16, how = motionNow();
  const reveal = () => {
    if (!spinning) return;
    clearTimeout(spin.t);
    spinning = false; angle = target; landed = c.f; draw('h1'); scrollTo(0, 0);
    say(`Number ${number} is ${c.f.name}. ${pickedText(c.f.name)}`); if (c.around) toast('You\'ve seen them all, so it\'s starting over.');
  };
  spinning = true;
  if (how === 'off') { reveal(); return ding(); }
  angle = angle % 360; draw();
  // The big button stays put but does nothing, so a double tap can't skip the spin.
  app.querySelector('.hero').innerHTML = `${title('Spinning…')}${wheel()}<button class="btn main big" disabled>Here it goes…</button><p><button class="link" data-do="skipspin">Skip to the answer</button></p>`;
  app.querySelector('.hero').classList.add('going', how); app.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0); say('Spinning');
  spin.reveal = () => { ding(); reveal(); };
  const turns = how === 'gentle' ? 1 : 7, time = how === 'gentle' ? 3500 : 4600, end = target + 360 * turns;
  $('#disc').animate([{ transform: `rotate(${angle}deg)` }, { transform: `rotate(${end}deg)` }], { duration: time, easing: how === 'gentle' ? 'cubic-bezier(.35,.1,.25,1)' : 'cubic-bezier(.12,.62,.12,1)', fill: 'forwards' });
  if (how === 'full') { $('#pointer').animate([0, 1, 0].map(k => ({ transform: `rotate(${k * -14}deg)` })), { duration: 170, iterations: 19 }); ticks(); }
  clearTimeout(spin.t);
  spin.t = setTimeout(() => { // stop on the number for a moment, then show the food
    if (!spinning) return;
    const hero = app.querySelector('.hero'); hero.classList.remove('going'); hero.classList.add('stopped');
    hero.querySelector('h1').textContent = `Number ${number}!`; hero.querySelector('.btn.main').textContent = 'And it\'s…'; ding();
    spin.t = setTimeout(reveal, 1100);
  }, time + 50);
}
let audio;
function ticks() {
  if (!D.settings.sound) return;
  try {
    audio ||= new AudioContext(); audio.resume();
    for (let k = 0; k < 34; k++) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + .03 + 4.2 * (1 - (1 - k / 34) ** .36); o.type = 'square'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(500, t + .03); g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .045); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .05); }
  } catch { /* no sound on this phone */ }
}
function ding(always) {
  if (!always && !D.settings.sound) return;
  try {
    audio ||= new AudioContext(); audio.resume();
    [[880, 0], [1320, .12]].forEach(([hz, at]) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.frequency.value = hz; g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .5); });
  } catch { /* no sound on this phone */ }
}

/* ---------- Sheets ---------- */
let submit = null, onClose = null;
function open(t, html, onSubmit, closeText = 'Close', size = '') {
  sheet.className = size;
  sheet.innerHTML = `<h2 id="sheet-title" tabindex="-1">${esc(t)}</h2>${html}<div class="foot">${closeText ? `<button class="btn" type="button" data-do="close">${closeText}</button>` : ''}</div>`;
  const form = sheet.querySelector('form'), main = form?.querySelector('.btn.main.big[type=submit]') || sheet.querySelector(':scope > .btn[data-foot]');
  if (main) { if (form?.contains(main)) { form.id ||= 'sheetform'; main.setAttribute('form', form.id); } main.classList.remove('big'); sheet.querySelector('.foot').append(main); }
  submit = onSubmit || null;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
}
const close = () => { if (sheet.open) sheet.close(); };
let lastTap = null;
sheet.addEventListener('close', () => { if (sheet.open) return; /* already showing the next thing */ hush(); stopCamera(); endSnap(); sheet.innerHTML = ''; submit = null; const f = onClose; onClose = null; f?.();
  if (lastTap && !tour.open) (app.querySelector(lastTap) || app.querySelector('h1'))?.focus({ preventScroll: true }); });
const ask = (t, text, yes, go, cls = 'main', no = 'Go back') => open(t, `<form><p>${text}</p><button class="btn ${cls} big" type="submit">${yes}</button></form>`, () => { close(); go(); }, no);

function eatSheet(f) {
  open(`Have ${f.name}?`, `<form><p style="font-size:1.15rem"><b>${pickedText(f.name)}</b></p>${f.qty === null ? '' : `<p>${f.qty} left now. This uses one.</p>`}<button class="btn main big" type="submit">Yes, I'm having this</button></form>`, () => {
    const before = f.qty, pick = { id: newId(), sample: !!f.sample, foodId: f.id, name: f.name, at: new Date().toISOString() };
    D.picks.push(pick); if (f.qty !== null) f.qty = Math.max(0, f.qty - 1);
    let listed = false; if (f.qty === 0 && D.settings.autoShop) listed = toShop(f);
    save(); landed = null; spins = 0; seenNow = [];
    const n = picksOf(f.name).length;
    doneSheet.undo = () => { D.picks = D.picks.filter(p => p !== pick && p.id !== pick.id); const x = byId(f.id); if (x) x.qty = before; if (listed) D.shop = D.shop.filter(s => s.foodId !== f.id); save(); close(); draw('h1'); toast('Undone.'); };
    doneSheet(f, n, listed);
  }, 'Go back');
}
function doneSheet(f, n, listed) {
  lastTap = null; stepAt = 0;
  open(`${f.name} it is`, `<p><b>Picked ${times(n)} so far.</b> ${f.qty === null ? '' : f.qty ? `${f.qty} left.` : `That was the last one.${listed ? ' It\'s on your shopping list.' : ''}`} <button class="link inline" data-do="undoeat">Undo</button></p>
  <div id="how" data-id="${f.id}">${howHtml(f)}</div>`, null, 'Close', 'tall');
  onClose = () => draw('h1');
}

const stepper = (id, label, n, hint = '') => `<div><label for="${id}">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</label><div class="stepper"><button type="button" class="btn" data-do="less" data-id="${id}" aria-label="One less">−</button><input id="${id}" name="${id}" type="number" inputmode="numeric" min="0" max="99" value="${n}"><button type="button" class="btn" data-do="more" data-id="${id}" aria-label="One more">+</button></div></div>`;
function foodSheet(f, kind = f?.kind || 'food', pre = {}) {
  const x = f || { name: '', brand: '', qty: kind === 'leftover' ? 2 : 1, effort: guessEffort(pre.name || '', kind), when: 'any', steps: [], made: iso(), where: 'fridge', ...pre }, lo = kind === 'leftover';
  open(f ? 'Edit ' + f.name : lo ? 'Add leftovers' : 'Add a food', `<form>${pre.message ? `<p class="${pre.found ? '' : 'banner'}" id="lookup">${esc(pre.message)}</p>` : ''}
  <div><label for="name">What is it?</label><input id="name" name="name" value="${esc(x.name)}" maxlength="60" autocomplete="off" required></div>
  ${lo ? `<div class="two">${stepper('qty', 'Portions', x.qty ?? 1)}<div><label for="made">Made on</label><input id="made" name="made" type="date" value="${x.made}" max="${iso()}" required></div></div><fieldset><legend>Where is it?</legend>${seg('where', { fridge: 'Fridge', freezer: 'Freezer' }, x.where || 'fridge')}<span class="hint">When you thaw it, change this to Fridge and set the date to that day.</span></fieldset>`
    : `${stepper('qty', 'How many times could you eat it?', x.qty ?? 1)}<label class="check"><input type="checkbox" name="uncounted" ${x.qty === null ? 'checked' : ''}><span>Don't count this one<span class="hint">For things like cereal. You'll tap Ran out instead.</span></span></label>`}
  <fieldset><legend>How much effort is it?</legend>${seg('effort', SHORT, x.effort)}</fieldset>
  <details><summary>More choices</summary><div class="in"><fieldset><legend>Good for</legend>${seg('when', { any: 'Either', meal: 'Meal', snack: 'Snack' }, x.when)}</fieldset>
  <div><label for="guide">Directions to use <span class="hint">Change this if the app guesses wrong.</span></label><select id="guide" name="guide"><option value="">Match the name for me</option>${GUIDES.filter(g => g.kind === kind).map(g => `<option value="${g.key}" ${g.key === x.guide ? 'selected' : ''}>${g.name}</option>`).join('')}</select></div>
  <div><label for="steps">Your own steps <span class="hint">One on each line. Leave empty to use the app's directions. A step that says 3 minutes gets a timer.</span></label><textarea id="steps" name="steps" maxlength="2000">${esc(x.steps.join('\n'))}</textarea><button class="btn" type="button" data-do="fillsteps" data-id="${kind}" style="margin-top:.5rem">Copy the app's directions here to edit</button></div>
  ${f ? `<label class="check"><input type="checkbox" name="paused" ${f.paused ? 'checked' : ''}><span>Pause: keep it, but off the wheel</span></label>` : ''}</div></details>
  <p class="error" role="alert"></p><button class="btn main big" type="submit">Save</button>${pre.code ? '<button class="btn" type="submit" value="again">Save and scan another</button>' : ''}
  ${f ? '<button class="btn danger" type="button" data-do="remove" data-id="' + f.id + '">Remove this food</button>' : ''}</form>`, (d, form, again) => {
    const name = d.get('name').trim(), qty = d.get('uncounted') ? null : +d.get('qty');
    if (!name) throw 'Type a name first.';
    if (qty !== null && (!Number.isInteger(qty) || qty < (f ? 0 : 1) || qty > 99)) throw `Use a whole number from ${f ? 0 : 1} to 99.`;
    if (lo && d.get('made') > iso()) throw 'That date hasn\'t happened yet.';
    const n = { name, qty, effort: d.get('effort'), when: d.get('when'), steps: d.get('steps').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 15), guide: d.get('guide') || '' };
    if (lo) { n.made = d.get('made'); n.where = d.get('where'); }
    n.stepsFrom = n.steps.length && (f ? f.stepsFrom : FROM(pre)) || ''; let made = null;
    if (f) { if (name !== f.name) D.picks.forEach(p => { if (p.foodId === f.id) p.name = name; }); Object.assign(f, n, { paused: !!d.get('paused'), sample: false }); }
    else {
      const twin = !lo && D.foods.find(y => !left(y) && same(y.name) === same(name) && (!y.code || !pre.code || y.code === pre.code));
      if (twin) made = twin, Object.assign(twin, n, { nut: pre.nut || twin.nut || null, pkg: pre.pkg || twin.pkg || null, steps: n.steps.length ? n.steps : twin.steps, stepsFrom: n.steps.length ? n.stepsFrom : twin.stepsFrom || '',  qty: qty === null || twin.qty === null ? null : Math.min(99, twin.qty + qty), code: twin.code || pre.code, maker: pre.maker || twin.maker || '', noDirs: !!pre.noDirs, paused: false, sample: false });
      else D.foods.push(made = { id: newId(), kind, nut: pre.nut || null, pkg: pre.pkg || null, brand: x.brand || '', maker: pre.maker || '', noDirs: !!pre.noDirs, code: pre.code || '', paused: false, ...n });
      if (!lo) D.shop = D.shop.filter(s => same(s.name) !== same(name));
    }
    landed = null; if (made) remember(made); save(); draw(); if (again) { toast(name + ' saved.'); scanSheet(); } else if (made && pre.code && FROM(made) !== 'package') { addedSheet(made); toast(name + ' saved.'); } else { close(); toast(name + ' saved.'); }
  }, 'Cancel');
}
function restockSheet(f, shopId) {
  open('Add more ' + f.name, `<form>${stepper('qty', 'How many did you get?', 1, f.qty === null ? '' : `You have ${f.qty} now.`)}<p class="error" role="alert"></p><button class="btn main big" type="submit">Add</button>${shopId ? '' : '<button class="btn" type="submit" value="again">Add and scan another</button>'}</form>`, (d, form, again) => {
    const n = +d.get('qty'); if (!Number.isInteger(n) || n < 1 || n > 99) throw 'Use a whole number from 1 to 99.';
    if (f.qty !== null) f.qty = Math.min(99, f.qty + n); f.paused = false;
    if (left(f)) f.made = iso();
    D.shop = D.shop.filter(s => s.id !== shopId && s.foodId !== f.id && same(s.name) !== same(f.name)); landed = null; save(); draw();
    if (again) scanSheet(); else close(); toast(`${f.name}: ${amount(f)}.`);
  }, 'Cancel');
}

/* ---------- Barcodes ---------- */
let stream = null, scanRun = 0;
function stopCamera() { scanRun++; stream?.getTracks().forEach(t => t.stop()); stream = null; }
const checkOk = c => { let t = 0; for (let i = c.length - 2, w = 3; i >= 0; i--, w = 4 - w) t += c[i] * w; return (10 - t % 10) % 10 === +c.at(-1); };
function longE(c) { // the short 8-digit code on small US packages, written out in full
  const [s, a, b, d, e, f, x, k] = c;
  return s + (x < 3 ? a + b + x + '0000' + d + e + f : x === '3' ? a + b + d + '00000' + e + f : x === '4' ? a + b + d + e + '00000' + f : a + b + d + e + f + '0000' + x) + k;
}
function cleanCode(raw, format = '') {
  let c = String(raw).replace(/[\s-]/g, '');
  if (!/^\d+$/.test(c)) return '';
  if (c.length === 8 && (/upc_?e/i.test(format) || (!checkOk(c) && '01'.includes(c[0])))) c = longE(c);
  if (![8, 12, 13].includes(c.length) || !checkOk(c)) return '';
  return c.length === 12 ? '0' + c : c;
}
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
async function makeReader() {
  try {
    if ('BarcodeDetector' in window) {
      const have = await BarcodeDetector.getSupportedFormats(), want = ['ean_13', 'ean_8', 'upc_a', 'upc_e'].filter(f => have.includes(f));
      if (want.includes('ean_13')) { const d = new BarcodeDetector({ formats: want }); return async v => (await d.detect(v)).map(r => cleanCode(r.rawValue, r.format)).find(Boolean); }
    }
  } catch { /* use the built-in reader below */ }
  if (!window.ZXing) await loadScript('scanner.js');
  const Z = window.ZXing, r = new Z.MultiFormatReader(), canvas = document.createElement('canvas'), F = Z.BarcodeFormat;
  r.setHints(new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E]], [Z.DecodeHintType.TRY_HARDER, true]]));
  return async v => {
    const w = v.videoWidth, h = v.videoHeight; if (!w) return '';
    canvas.width = Math.min(w, 960); canvas.height = Math.round(h * canvas.width / w);
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(v, 0, 0, canvas.width, canvas.height);
    try { const x = r.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)))); return cleanCode(x.getText(), F[x.getBarcodeFormat()]); } catch { return ''; }
  };
}
async function scanSheet() {
  stopCamera();
  open('Scan a barcode', `<div id="cam"><video playsinline muted aria-label="Camera view"></video></div><p id="camsay" role="status">Starting the camera…</p><button class="btn" type="button" data-do="light" hidden>Light on</button>
  <form><div><label for="code">Or type the numbers under the barcode</label><input id="code" name="code" inputmode="numeric" autocomplete="off" maxlength="16"></div><p class="error" role="alert"></p><button class="btn" type="submit">Look it up</button></form>`, d => {
    const c = cleanCode(d.get('code')); if (!c) throw 'Those numbers don\'t add up to a food barcode. Check them and try again.'; gotCode(c);
  }, 'Cancel');
  const run = scanRun, tell = t => { const el = $('#camsay'); if (el && run === scanRun) el.textContent = t; };
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw { name: 'None' };
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (run !== scanRun || !sheet.open) { s.getTracks().forEach(t => t.stop()); return; }
    stream = s; const v = sheet.querySelector('video'); v.srcObject = s; await v.play();
    const track = s.getVideoTracks()[0], light = sheet.querySelector('[data-do=light]');
    if (track.getCapabilities?.().torch) light.hidden = false;
    const look = await makeReader(); tell('Point the camera at the barcode. It reads by itself.');
    let last = '';
    while (run === scanRun && stream) {
      let c = ''; try { c = await look(v); } catch { /* try the next picture */ }
      if (run !== scanRun) return;
      if (c && c === last) { navigator.vibrate?.(80); return gotCode(c); }
      if (c) last = c;
      await new Promise(r => setTimeout(r, 120));
    }
  } catch (e) {
    if (run !== scanRun) return;
    $('#cam')?.remove();
    tell(e.name === 'NotAllowedError' ? (window.claude ? 'The camera can\'t be used in this preview. It works once the app is on your own web address. For now, type the numbers.' : 'The camera is blocked. Allow it for this site in your browser settings, or type the numbers.') : e.name === 'NotFoundError' || e.name === 'None' ? 'No camera here. Type the numbers instead.' : 'The camera didn\'t start. Close other apps using it, or type the numbers.');
  }
}
async function gotCode(code) {
  stopCamera();
  const have = D.foods.find(f => f.code === code);
  if (have) { if (!have.nut || !have.pkg || (!have.steps.length && !have.noDirs)) lookUp(code).then(r => { if (r.nut || r.pkg || r.steps?.length || r.noDirs) { have.maker ||= r.maker || ''; have.noDirs = !!r.noDirs; have.nut ||= r.nut || null; have.pkg ||= r.pkg || null; if (!have.steps.length && r.steps?.length) { have.steps = r.steps; have.stepsFrom = 'db'; } remember(have); save(); } }); return restockSheet(have); }
  const old = D.names[code];
  if (old && (old.steps?.length || (old.noDirs && (old.nut || old.pkg)))) return foodSheet(null, 'food', { ...old, code, found: true, message: `You've scanned this before. ${old.steps?.length ? 'Its directions are saved.' : 'It has no cooking directions on file.'}` });
  const ticket = scanRun;
  open('Looking it up…', '<progress aria-label="Looking up the barcode"></progress><p>Asking Open Food Facts what it knows.</p>', null, 'Cancel');
  const r = await lookUp(code);
  if (ticket !== scanRun || !sheet.open) return;
  if (old) { r.name = old.name; r.brand = old.brand; r.nut ||= old.nut; r.pkg ||= old.pkg; }
  if (r.name) { D.names[code] = { name: r.name, brand: r.brand, nut: r.nut || null, pkg: r.pkg || null, steps: r.steps || [], stepsFrom: r.steps?.length ? 'db' : '', maker: r.maker || '', noDirs: !!r.noDirs }; save(); }
  foodSheet(null, 'food', { name: r.name || '', brand: r.brand || '', nut: r.nut || null, pkg: r.pkg || null, steps: r.steps || [], stepsFrom: r.steps?.length ? 'db' : '', maker: r.maker || '', noDirs: !!r.noDirs, code, found: !!r.name, message: r.name ? `Found it${r.nut && r.steps?.length ? ', with nutrition and directions' : r.nut ? ', with nutrition' : r.steps?.length ? ', with directions' : ''}.${r.noDirs ? ' It has no cooking directions on file.' : ''} Fix the name if it isn't right.` : r.missing ? 'No name on file for this barcode. Type one, and the app will remember it.' : 'Couldn\'t look it up right now. Type a name, and the app will remember it.' });
  say(r.name ? 'Found ' + r.name : 'No name found. Type one.');
}
async function lookUp(code) {
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=link,product_name,product_name_en,brands,serving_size,nutriments,lang,quantity,allergens_tags,traces_tags,${['preparation', 'conservation_conditions', 'warning', 'ingredients_text'].flatMap(k => [k, k + '_en']).join()}`, { signal: AbortSignal.timeout(8000), credentials: 'omit' });
    if (r.status === 404) return { missing: true, noDirs: true };
    if (!r.ok) return {};
    const p = (await r.json()).product || {}, name = String(p.product_name_en || p.product_name || '').trim().slice(0, 60);
    const n = p.nutriments || {}, per = ['energy-kcal', 'proteins', 'carbohydrates', 'fat'].some(k => n[k + '_serving'] !== undefined) ? '_serving' : '_100g', g = k => n[k + per];
    const nut = cleanNut({ from: 'db', per: per === '_serving' ? 'serving' : '100 g', serving: p.serving_size, cal: g('energy-kcal'), protein: g('proteins'), carbs: g('carbohydrates'), sugar: g('sugars'), fat: g('fat'), fiber: g('fiber'), sodium: g('sodium') === undefined ? null : g('sodium') * 1000 });
    // Only show text that's in English, since volunteers add products in many languages.
    const en = k => String(p[k + '_en'] || ((p.lang || 'en') === 'en' && p[k]) || ''), prep = en('preparation').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, ' ').slice(0, 2000);
    const pkg = cleanPkg({ storage: en('conservation_conditions'), warning: en('warning'), ingredients: en('ingredients_text'), quantity: p.quantity, allergens: p.allergens_tags, traces: p.traces_tags }), steps = prep.trim().length > 12 ? PR.steps(prep) : [];
    const maker = webLink(p.link), noDirs = !steps.length;
    return name ? { name, nut, pkg, steps, maker, noDirs, brand: String(p.brands || '').split(',')[0].trim().slice(0, 40) } : { missing: true, nut, pkg, steps, maker, noDirs };
  } catch { return {}; }
}

/* ---------- Setup wizard ---------- */
const COMMON = [['Cereal', 'ready'], ['Toast', 'quick'], ['Eggs', 'quick'], ['Yogurt', 'ready'], ['Banana', 'ready'], ['Sandwich', 'ready'], ['Mac and cheese', 'cook'], ['Frozen pizza', 'cook'], ['Soup', 'quick'], ['Ramen', 'quick'], ['Cheese and crackers', 'ready'], ['Oatmeal', 'quick']];
let wiz = 0;
function wizard(n = 0) {
  wiz = n;
  const s = D.settings, end = 4, bar = `<p class="soft small">Step ${n + 1} of ${end + 1}</p><progress max="${end + 1}" value="${n + 1}" aria-hidden="true"></progress>`;
  const have = COMMON.filter(c => !D.foods.some(f => same(f.name) === same(c[0])));
  const P = [
    ['Welcome to Food Roulette', `<p>Hungry, but can't decide? Tap Spin and the app picks one food you already have, then shows you how to make it.</p><ul class="tips"><li>Less deciding when you're already tired or hungry.</li><li>Leftovers get eaten before they go bad.</li><li>You find out what you really like over time.</li></ul>`, 'Set it up'],
    ['What do you have right now?', `<p>Tap any that are in your kitchen. You can scan packages and add leftovers after this.</p><fieldset><legend class="sr">Common foods</legend><div class="choices">${have.map(c => `<label><input type="checkbox" name="food" value="${c[0]}">${c[0]}</label>`).join('')}</div></fieldset><p class="hint">These aren't counted. When one is gone, tap Ran out.</p>`, 'Next'],
    ['Leftovers and shopping', `<div><label for="w-days">Keep leftovers on the wheel for</label><select id="w-days" name="days">${[1, 2, 3, 4].map(d => `<option value="${d}" ${d === s.days ? 'selected' : ''}>${d} ${d === 1 ? 'day' : 'days'}</option>`).join('')}</select><span class="hint">After that, the app says to throw them out.</span></div><label class="check"><input type="checkbox" name="autoShop" ${s.autoShop ? 'checked' : ''}><span>When a food runs out, put it on my shopping list</span></label>`, 'Next'],
    ['Pick your colors', `<p>Tap one to see it. You can change it any time in Settings.</p>${themePick('set-')}`, 'Next'],
    ['Make it comfortable', `${textPick('set-')}<fieldset><legend>Wheel motion</legend>${radios('motion', MOTION, s.motion)}</fieldset><label class="check"><input type="checkbox" name="sound" ${s.sound ? 'checked' : ''}><span>Play sounds when the wheel spins</span></label>`, 'Finish']][n];
  open(P[0], `${bar}<form>${P[1]}<button class="btn main big" type="submit">${P[2]}</button>${n ? '<button class="btn" type="button" data-do="wizback">Back</button>' : ''}</form>`, d => {
    if (n === 1) d.getAll('food').forEach(x => { const c = COMMON.find(y => y[0] === x); D.foods.push({ id: newId(), kind: 'food', name: c[0], brand: '', code: '', qty: null, effort: c[1], when: 'any', steps: [], made: iso(), paused: false }); });
    if (n === 2) { s.days = +d.get('days'); s.autoShop = !!d.get('autoShop'); }
    if (n === 4) { s.motion = d.get('motion'); s.sound = !!d.get('sound'); }
    save(); if (n < end) return wizard(n + 1);
    close();
  }, n ? 'Finish later' : 'Skip setup');
  onClose = () => { D.seen.wizard = true; save(); tab = 'spin'; draw('h1'); maybeTour('spin'); };
}

/* ---------- Walkthroughs ---------- */
const TOURS = {
  all: { name: 'The whole app', steps: [
    ['h1', 'Can\'t decide what to eat?', 'Let the wheel decide. It only shows numbers, so there\'s nothing to weigh up first.', 'spin'],
    ['.hero .btn.main', 'Tap Spin', 'The wheel lands on a number, then shows you one food you already have. Spin again as often as you like.', 'spin'],
    ['nav [data-id=add]', 'Add food from anywhere', 'Type what you have, like last night\'s dinner, or scan a barcode. It goes on the wheel right away.', 'spin'],
    ['.ledger > :first-child, .empty', 'See what you have', 'Tap Eat to have something without spinning. The three dots hold the rest, like how to make it.', 'foods'],
    ['#shopform', 'Never run out', 'When you eat the last one, it goes on your shopping list by itself.', 'shop'],
    ['nav [data-id=more]', 'The rest is under More', 'My picks shows what you like most. Settings has themes, text size and sounds.', 'spin'],
    ['header .tools', 'Help is always here', 'The question mark has Help. The speech bubble is for feedback, and the music note turns sound on.', 'spin']] },
  spin: { name: 'Spinning', steps: [
    ['h1', 'Let the wheel decide', 'There are only numbers, so there\'s nothing to weigh up. Tap one button and you have an answer.'],
    ['.hero .btn.main', 'One big button', 'Tap Spin to land on a number, and it shows you one food. Not today keeps a food off the wheel until tomorrow.'],
    ['.chip', 'Only if you want to', 'Choose just meals, snacks or no cooking. Leave it alone and every food has a chance.']] },
  foods: { name: 'Your foods', steps: [
    ['h1', 'Everything you could eat', 'If it\'s on this screen and not out, it can come up on the wheel.'],
    ['.ledger > :first-child, .empty', 'One main button each', 'Tap Eat to have it. Sickly green means throw it out. The three dots have directions, nutrition and Edit.'],
    ['nav [data-id=add]', 'Add more', 'Scan a package, or type leftovers. Scan the same food again to add to your count.']] },
  shop: { name: 'Shopping', steps: [
    ['h1', 'It builds itself', 'When you eat the last one, it goes on this list, so you don\'t have to remember.'],
    ['.ledger > :first-child, .empty', 'Bought it', 'Tap Bought it when you get home, and it goes back on the wheel.']] },
  picks: { name: 'My picks', steps: [
    ['h1', 'See what you really like', 'Every food you say yes to is counted here. Spins you skip aren\'t.'],
    ['#top, .empty', 'Favorites rise to the top', 'Use this to decide what to buy more of.']] }
};
let T = null;
function tourTab(t) { if (tab !== t || landed) { tab = t; landed = null; draw(); } }
function startTour(k) { close(); if (spinning) return; tourTab(TOURS[k].steps[0][3] || k); T = { k, i: 0 }; showTour(); }
function maybeTour(k) { if (sheet.open || tour.open || !D.seen.wizard) return; if (!D.seen.all2) startTour('all'); }
function showTour() {
  hush();
  const whole = T.k === 'all', list = whole ? TOURS.all.steps : TOURS[T.k].steps.filter(s => app.querySelector(s[0])), s = list[T.i];
  if (whole) tourTab(s[3]);
  document.querySelectorAll('.spot').forEach(e => e.classList.remove('spot'));
  const el = app.querySelector(s[0]) || app.querySelector('h1'); el.classList.add('spot');
  scrollTo(0, el.closest('nav, header') ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY - 90));
  tour.className = el.getBoundingClientRect().top > innerHeight * .45 ? 'up' : ''; // never cover what it's pointing at
  tour.innerHTML = `<p class="soft small">${T.i + 1} of ${list.length}</p><progress max="${list.length}" value="${T.i + 1}" aria-hidden="true"></progress><h2 id="tour-title" tabindex="-1">${s[1]}</h2><p id="tour-text">${s[2]}</p><div class="row"><button class="btn main" data-do="tournext">${T.i === list.length - 1 ? 'Got it' : 'Next'}</button>${T.i ? '<button class="btn" data-do="tourback">Back</button>' : ''}${T.i < list.length - 1 ? '<button class="btn" data-do="tourend">Skip</button>' : ''}${aloudBtn()}</div>`;
  if (!tour.open) tour.showModal(); $('#tour-title').focus(); T.last = T.i === list.length - 1;
}
tour.addEventListener('close', () => { hush(); const whole = T?.k === 'all'; if (T) { D.seen[T.k] = true; if (whole) D.seen.all2 = true; save(); T = null; } document.querySelectorAll('.spot').forEach(e => e.classList.remove('spot')); if (whole) tourTab('spin'); scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true });
  if (whole && !D.seen.setup && !installed() && !window.claude) { D.seen.setup = true; save(); installSheet(); } });

/* ---------- Help ---------- */
const HELP = {
  spin: ['Spin', ['Tap <b>Spin</b> and the wheel lands on one food you have.', 'To add something fast, tap <b>Add</b> at the bottom, type it, then tap <b>Add as leftovers</b> or <b>Add as a food</b>. Leftovers go in as 1 portion made today.', 'For older leftovers, tap <b>Add</b>, then <b>Leftovers from another day</b>.', 'The button under Spin narrows the wheel to meals, snacks or no cooking.', '<b>Eat this</b> asks you to confirm and shows how many times you\'ve picked it. Then it takes one off your count and shows you how to make it, step by step.', '<b>See how to make it</b> shows the steps, heat and minutes before you decide. Pick microwave, stove or oven where there\'s a choice.', 'Steps show one at a time. Tap <b>All steps</b> to see the whole list, and the app remembers which you like.', 'Tap a <b>timer</b> button in the steps to count down. It keeps going if you close the steps, but keep the app open so it can ring.', 'Directions are general. If a package says something different, follow the package.', 'If the wheel doesn\'t turn, your phone may be set to less motion. Choose Full spin or Gentle spin in Settings, under Sound and motion.', '<b>Spin again</b> has no limit. You won\'t see the same food twice until you\'ve seen them all.', '<b>Not today</b> takes a food off the wheel until tomorrow.', 'After a few spins, the app may offer your usual, which is the food you pick most.', 'The wheel always has 12 even, numbered slices. The food behind the number is a surprise until it lands, so there\'s nothing to worry over first.', 'Numbers are shuffled every spin. No number is better than another.', 'Older leftovers come up more often so they\'re eaten in time. You can turn that off in Settings.', 'The <b>music note</b> at the top turns sound on or off.', '<b>Read aloud</b> reads the steps to you.']],
  foods: ['Foods', ['Tap <b>Eat</b> to have a food without spinning. Its <b>three dots</b> have how to make it, Edit, nutrition and the rest.', 'Scanned foods show whether cooking directions came with the barcode, under <b>Nutrition and package</b>. If none did, snap the package, or tap the link to look on the maker\'s page or the web.', 'Tap <b>Add</b>, then <b>Scan a barcode</b>, to add a package. The name is looked up online. If it isn\'t found, type it once and the app remembers.', 'Scan a food you already have to add more of it.', 'Behind the three dots, tap <b>Snap the directions</b> to use the package\'s own steps. Check the numbers before you save, because a photo can be misread. If the app closes partway, open it again and it picks up where you left off.', '<b>Nutrition and package</b> is there too. Nutrition comes from the barcode when it\'s on file, or you can snap the label.', 'It also shows allergens, storage and ingredients for scanned foods, when someone has filled them in. Always read the package if an allergy matters.', 'When leftovers need to be cleaned out of the fridge, <b>Foods</b> turns a sickly green with an exclamation mark at the bottom of the screen. Those leftovers are green at the top of this list.', 'Leftovers past your limit come off the wheel. Throw them out, even if they look fine.', 'If a food isn\'t worth counting, choose <b>Don\'t count this one</b> and tap <b>Ran out</b>, behind the three dots, when it\'s gone.', 'Open <b>Edit</b>, then <b>More choices</b>, to pick different directions, write your own steps or pause a food.', 'The app doesn\'t keep foods with allergens off the wheel, and it doesn\'t check package dates. Read the label.']],
  shop: ['Shopping list', ['Foods land here when they run out. You can turn that off in Settings.', 'When there\'s something to buy, <b>Shopping</b> turns yellow with a red dot at the bottom of the screen.', 'Type anything else you need to buy.', '<b>Bought it</b> asks how many you got and puts the food back on the wheel.', '<b>Send the list</b> shares it, or copies it for a message. The three dots remove one item.']],
  picks: ['My picks', ['Every time you confirm a food, it counts as one pick.', 'Longer bars are foods you pick more.', 'Leftovers with the same name are counted together.', '<b>See every pick</b> lets you remove one if you didn\'t eat it after all. That doesn\'t change how many you have left.']],
  settings: ['Settings', ['Tap a setting to open it. The word beside it shows how it\'s set now.', '<b>Colors</b> has six themes, light and dark, and high contrast. <b>Text</b> has sizes and lettering.', '<b>Sound and motion</b> turns sound on, or stops the wheel from spinning.', '<b>Setup and walkthroughs</b> in Settings runs the setup wizard or any walkthrough again.', 'Open <b>Examples</b> to add or remove the made-up foods.', 'Save a backup file. Your foods are only on this phone, so clearing your browser data erases them.', '<b>Feedback</b> is for ideas and problems. Nothing is sent until you choose how.', '<b>Put it on your Home Screen</b> has steps for each kind of phone.', '<b>What\'s new and updates</b> lists every change.']]
};
function helpSheet(k) {
  const topics = [k, ...Object.keys(HELP).filter(x => x !== k)];
  open('Help', `<button class="btn main big" data-do="tour" data-id="all">Show me the walkthrough</button>
  <div>${topics.map((x, i) => `<details><summary>${HELP[x][0]}${i ? '' : ' (this screen)'}</summary><div class="in">${helpList(x)}${TOURS[x] ? `<button class="btn" data-do="tour" data-id="${x}">Walk me through this screen</button>` : ''}</div></details>`).join('')}
  <details><summary>Updates</summary><div class="in"><p>The app looks for updates when you open it online. When one is ready, a message says what it brings. Nothing changes until you tap Update now, and your foods stay as they are.</p></div></details></div>
  <div class="menu"><button class="btn" data-do="news">What's new</button><button class="btn" data-do="setup">Put it on your phone</button><button class="btn" data-do="feedback">Send feedback</button><button class="btn" data-do="credits">Credits</button></div><p class="soft small">Food Roulette, version ${VERSION}</p>`);
}
function newsSheet(just) {
  open(just ? 'You\'re up to date' : 'What\'s new', `<p>You have version ${VERSION}.</p>${notesHtml(just ? APP.notes.slice(0, 1) : APP.notes)}${just ? '' : '<button class="btn main big" data-do="checkupdate">Check for updates</button>'}`, null, just ? 'Got it' : 'Close');
}
const creditsHtml = () => `<p style="font-size:1.15rem"><b>Made by Jim Perry and Claude.</b></p><dl class="facts"><div><dt>Jim Perry</dt><dd>The idea, the decisions and the testing</dd></div><div><dt>Claude</dt><dd>The design, code and writing. Claude is an AI made by Anthropic.</dd></div></dl>
  <p class="small">With thanks to <a href="https://world.openfoodfacts.org">Open Food Facts</a> and its volunteers for food information, ZXing for barcode reading, Tesseract for photo reading, and the makers of the Atkinson Hyperlegible and Lexend fonts. Food safety temperatures follow USDA guidance.</p><p class="soft small">Food Roulette, version ${VERSION}</p>`;
function installSheet() { open('Put it on your phone', installHtml().replace(/<(\/?)h2>/g, '<$1h3>'), null, installed() ? 'Close' : 'Not now'); }
const helpList = k => `<ul class="tips">${HELP[k][1].map(t => `<li>${t}</li>`).join('')}</ul>`;

/* ---------- Installing ---------- */
let offerInstall = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function installHtml() {
  if (installed()) return '<p>It\'s already installed. You\'re using it now.</p>';
  if (window.claude) return '<p>Installing works once the app is on its own web address.</p>';
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const W = [['Android phone', ['Open this page in Chrome.', 'Tap the three dots at the top right.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.', 'Tap <b>Install</b>.'], android], ['iPhone or iPad', ['Open this page in Safari.', 'Tap the Share button, the square with an arrow pointing up.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'], ios], ['Computer', ['Open this page in Chrome or Edge.', 'Click the install icon at the right end of the address bar.', 'Click <b>Install</b>.'], !ios && !android]];
  return `<p>It opens from its own icon and works without a signal.${ios ? ' Do this before you add your foods, because the installed app keeps its own list.' : ''}</p>${offerInstall ? '<button class="btn main big" data-do="install">Install now</button>' : ''}${W.sort((a, b) => b[2] - a[2]).map(w => `<h2>${w[0]}</h2><ol class="tips">${w[1].map(t => `<li>${t}</li>`).join('')}</ol>`).join('')}`;
}
async function install() { const o = offerInstall; if (!o) return; offerInstall = null; o.prompt(); try { await o.userChoice; } catch { /* closed */ } draw('h1'); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offerInstall = e; });
addEventListener('appinstalled', () => { offerInstall = null; toast('Installed. Look for Food Roulette on your Home Screen.'); });

/* ---------- Sharing and backup ---------- */
async function send(t, text) {
  if (navigator.share && !window.claude) { try { await navigator.share({ title: t, text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into a message.'); }
  catch { open(t, `<p>Select this and copy it.</p><textarea readonly aria-label="${esc(t)}">${esc(text)}</textarea>`); }
}
function backup() {
  if (window.claude) return toast('Backups work once the app is on your own web address.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })); a.download = `food-roulette-backup-${iso()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast('Backup saved to your downloads.');
}
async function restore(file) {
  try {
    const x = JSON.parse(await file.text()); if (!x || !Array.isArray(x.foods) || !Array.isArray(x.picks)) throw 0;
    const d = tidy(x); ask('Restore this backup?', `It has ${d.foods.length} foods and ${d.picks.length} picks. They replace what's on this phone now.`, 'Restore', () => { D = d; D.seen.samples = true; save(); draw('h1'); toast('Restored.'); });
  } catch { toast('That isn\'t a Food Roulette backup file.'); }
}

/* ---------- Taps ---------- */
const later = f => { save(); draw(f); };
const DO = {
  tab: b => go(b.dataset.id), spin, skipspin: () => spin.reveal?.(), motion: b => { D.settings.motion = b.dataset.id; save(); lastTap = null; onClose = spin; close(); }, eat: b => eatSheet(byId(b.dataset.id)), usual: () => eatSheet(usualFood()),
  nottoday: b => { D.skip = { day: iso(), ids: [...skipped(), b.dataset.id] }; const n = byId(b.dataset.id).name; landed = null; save(); if (wheelFoods().length) { spin(); toast(n + ' is off until tomorrow.'); } else draw('h1'); },
  unskip: () => { D.skip = { day: '', ids: [] }; close(); later('h1'); }, clearfilters: () => { filter = { when: 'any', effort: 'any' }; D.skip = { day: '', ids: [] }; later('h1'); },
  scan: scanSheet, add: b => foodSheet(null, b.dataset.id), edit: b => foodSheet(byId(b.dataset.id)), restock: b => restockSheet(byId(b.dataset.id)),
  unpause: b => { byId(b.dataset.id).paused = false; close(); later('h1'); },
  ranout: b => { const f = byId(b.dataset.id); f.wasUncounted = f.qty === null; f.qty = 0; close(); const l = D.settings.autoShop && toShop(f); later('h1'); toast(f.name + (l ? ' is on your shopping list.' : ' is marked out.')); },
  toss: b => { const f = byId(b.dataset.id); ask(`Throw out ${f.name}?`, `It was made ${day(f.made)}. This takes it off your list. Your past picks stay.`, 'Yes, it\'s gone', () => { D.foods = D.foods.filter(x => x !== f); later('h1'); toast(f.name + ' is gone.'); }); },
  remove: b => { const f = byId(b.dataset.id); ask(`Remove ${f.name}?`, 'It comes off your list. Your past picks stay.', 'Remove', () => { D.foods = D.foods.filter(x => x !== f); if (!f.code) PR.photos.drop(f.id).catch(() => {}); landed = null; later('h1'); }, 'danger'); },
  bought: b => { const s = D.shop.find(x => x.id === b.dataset.id), f = byId(s.foodId) || D.foods.find(x => !left(x) && same(x.name) === same(s.name));
    if (f?.wasUncounted && f.qty === 0) { close(); f.qty = null; delete f.wasUncounted; D.shop = D.shop.filter(x => x !== s); later('h1'); return toast(f.name + ' is back on the wheel.'); }
    f ? restockSheet(f, s.id) : foodSheet(null, 'food', { name: s.name }); },
  unshop: b => { close(); D.shop = D.shop.filter(x => x.id !== b.dataset.id); later('h1'); }, copyshop: () => send('Shopping list', D.shop.map(s => '- ' + s.name).join('\n')),
  unpick: b => { D.picks = D.picks.filter(p => p.id !== b.dataset.id); save(); draw(); historySheet(); }, undoeat: () => doneSheet.undo(),
  help: b => helpSheet(b.dataset.id), news: () => newsSheet(), setup: installSheet, credits: () => open('Credits', creditsHtml()), feedback: () => feedbackSheet(),
  moresheet: moreSheet, addsheet: () => { if (!spinning) addSheet(); }, filtersheet: filterSheet, foodmenu: b => foodMenu(byId(b.dataset.id)), shopmenu: b => shopMenu(D.shop.find(x => x.id === b.dataset.id)), info: b => infoSheet(byId(b.dataset.id)), set: b => setSheet(b.dataset.id), history: historySheet,
  stepnext: () => { const f = byId($('#how').dataset.id); if (stepAt >= wayOf(f).steps.length - 1) return close(); stepAt++; drawHow('#stp'); }, stepback: () => { stepAt--; drawHow('#stp'); }, stepview: () => { D.settings.steps = D.settings.steps === 'all' ? 'one' : 'all'; save(); drawHow('[data-do=stepview]'); }, keepsamples: () => { D.seen.exnote = true; later('h1'); toast('You can remove them later in Settings.'); },
  tour: b => startTour(b.dataset.id), tournext: () => { if (T.last) tour.close(); else { T.i++; showTour(); } }, tourback: () => { T.i--; showTour(); }, tourend: () => tour.close(),
  loadsamples: () => { close(); loadSamples(); landed = null; later('h1'); toast('Examples added.'); },
  clearsamples: () => ask('Remove the examples?', 'Your own foods and picks stay.', 'Remove the examples', () => { clearSamples(); D.seen.exnote = true; landed = null; seenNow = []; later('h1'); toast('Examples removed.'); }),
  how: b => howSheet(byId(b.dataset.id)), timer: b => { if (clock && clock.btn === b) stopTimer(); else startTimer(b); }, stoptimer: stopTimer,
  fillsteps: b => { const q = k => sheet.querySelector(`[name=${k}]:checked`)?.value; $('#steps').value = wayOf({ name: $('#name').value, kind: b.dataset.id, guide: $('#guide').value, effort: q('effort'), where: q('where'), steps: [] }).steps.join('\n'); $('#steps').focus(); },
  aloud, install,
  sound: () => { const s = D.settings; s.sound = !s.sound; save(); const y = scrollY; if (!spinning) { draw('#sound'); scrollTo(0, y); } if (s.sound) ding(); else { if (!clock) try { audio?.suspend(); } catch { /* already quiet */ } $('#sound').classList.add('flash'); } toast(s.sound ? 'Sound is on.' : 'Sound is off.'); },
  github: b => { const i = D.ideas.find(x => x.id === b.dataset.id), a = document.createElement('a'); a.href = `${APP.feedback}?title=${encodeURIComponent(`${i.kind}: ${i.text.replace(/\s+/g, ' ').slice(0, 60)}`)}&body=${encodeURIComponent(`${i.text}\n\nFood Roulette, version ${VERSION}`)}`; a.target = '_blank'; a.rel = 'noopener'; a.click(); },
  seenew: () => waiting && updateSheet(), later: () => { close(); toast('OK. The message will stay at the top until you\'re ready.'); },
  snap: b => snapSheet(byId(b.dataset.id), b.dataset.kind), editnut: b => nutSheet(byId(b.dataset.id)), resnap: () => snapSheet(SNAP.f, SNAP.kind), turnphoto: () => readPhoto(null, PR.turn(SNAP.canvas)), shutter, reread: () => readPhoto(null, SNAP.canvas), typesteps: () => reviewSteps(SNAP.f, { text: '', sure: 100 }, ''),
  appsteps: b => { const f = byId(b.dataset.id); ask('Use the app\'s directions?', 'This removes the directions and photo you saved for this food.', 'Use the app\'s directions', () => { f.steps = []; f.stepsFrom = ''; remember(f); PR.photos.drop(photoKey(f)).catch(() => {}); later('h1'); toast('Switched to the app\'s directions.'); }); },
  seephoto: async b => { const box = b.closest('#how').querySelector('.photo'); if (box.firstChild) { box.replaceChildren(); b.textContent = 'See the photo'; return; } let p = null; try { p = await PR.photos.get(photoKey(byId(b.dataset.id))); } catch { /* storage is off */ } if (!p) return toast('The photo isn\'t on this phone anymore.'); pic(box, p, 'Your photo of the directions'); b.textContent = 'Hide the photo'; },
  wizard: () => wizard(0), wizback: () => wizard(wiz - 1), close, backup, checkupdate: () => checkUpdate(true), update: applyUpdate,
  less: b => { const i = $('#' + b.dataset.id); i.value = Math.max(0, (+i.value || 0) - 1); say(i.value); }, more: b => { const i = $('#' + b.dataset.id); i.value = Math.min(99, (+i.value || 0) + 1); say(i.value); },
  light: async b => { const on = b.textContent === 'Light on'; try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: on }] }); b.textContent = on ? 'Light off' : 'Light on'; } catch { b.hidden = true; } },
  unidea: b => { D.ideas = D.ideas.filter(i => i.id !== b.dataset.id); save(); feedbackSheet(); }, sendideas: () => send('Food Roulette requests', `Food Roulette version ${VERSION}\n\n` + D.ideas.map(i => `${i.kind} (${i.date}): ${i.text}`).join('\n\n')),
  erase: () => ask('Erase everything?', 'Every food, pick and list on this phone will be gone. This can\'t be undone unless you saved a backup.', 'Erase everything', () => { PR.photos.clear().catch(() => {}); D = fresh(); D.seen.samples = true; landed = null; save(); tab = 'spin'; draw(); wizard(0); }, 'danger')
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  if (app.contains(b)) lastTap = `[data-do="${b.dataset.do}"]` + (b.dataset.id ? `[data-id="${b.dataset.id}"]` : '');
  DO[b.dataset.do](b);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.id === 'quickform') {
    const n = d.get('have').trim(), lo = e.submitter?.value === 'leftover'; if (!n) return;
    const twin = !lo && D.foods.find(x => !left(x) && same(x.name) === same(n));
    if (twin) { if (twin.qty !== null) twin.qty = Math.min(99, twin.qty + 1); twin.paused = false; twin.sample = false; D.shop = D.shop.filter(s => same(s.name) !== same(n)); }
    else D.foods.push({ id: newId(), kind: lo ? 'leftover' : 'food', name: n, brand: '', code: '', qty: 1, effort: guessEffort(n, lo ? 'leftover' : 'food'), when: 'any', steps: [], made: iso(), where: 'fridge', paused: false });
    save(); draw(); addSheet(lo ? `${n} is on the wheel: 1 portion, made today.` : `${n} is on the wheel.`); say(n + ' is on the wheel'); $('#have').focus(); return;
  }
  if (f.id === 'shopform') { const n = d.get('need').trim(); if (!n) return; if (D.shop.some(s => same(s.name) === same(n))) return toast(n + ' is already on the list.'); D.shop.push({ id: newId(), foodId: D.foods.find(x => !left(x) && same(x.name) === same(n))?.id || '', name: n }); later('#need'); return toast(n + ' added.'); }
  if (f.id === 'ideaform') { const t = d.get('idea').trim(); if (!t) return; D.ideas.unshift({ id: newId(), kind: d.get('kind'), text: t, date: iso() }); save(); return feedbackSheet('Saved. Send it when you\'re ready.'); }
  if (!submit) return;
  const er = f.querySelector('.error'); if (er) er.textContent = '';
  try { submit(d, f, e.submitter?.value === 'again'); } catch (x) { if (typeof x !== 'string') throw x; er.textContent = x; }
});
document.addEventListener('change', e => {
  const t = e.target, s = D.settings;
  if (t.name === 'f-when' || t.name === 'f-effort') { filter[t.name.slice(2)] = t.value; landed = null; draw(); $('#fits').textContent = fitText(); }
  else if (/^set-/.test(t.name)) { s[t.name.slice(4)] = t.value; save(); applyLook(); if (sheet.open) draw(); }
  else if (t.name === 'way') { const box = $('#how'), f = byId(box.dataset.id); f.way = t.value; save(); stepAt = 0; drawHow('[name=way]:checked'); if (!landed || landed === f) draw(); }
  else if (t.name === 'effort') t.form.dataset.effort = 'set';
  else if (t.id === 'name' && sheet.contains(t) && !t.form.dataset.effort && !sheet.querySelector('[data-do=remove]')) { const r = sheet.querySelector(`[name=effort][value=${guessEffort(t.value, sheet.querySelector('#made') ? 'leftover' : 'food')}]`); if (r) r.checked = true; }
  else if (t.dataset.set) { s[t.dataset.set] = t.checked; save(); draw(); if (t.dataset.set === 'sound') { ding(); if (!s.sound) $('#sound').classList.add('flash'); } }
  else if ((t.id === 'snapcam' || t.id === 'snappick') && t.files[0]) readPhoto(t.files[0]);
  else if (t.id === 'days') { s.days = +t.value; save(); draw(); }
  else if (t.id === 'show') { show = t.value; draw('#show'); } else if (t.id === 'period') { period = t.value; draw('#period'); }
  else if (t.id === 'restore' && t.files[0]) { restore(t.files[0]); t.value = ''; }
});
document.addEventListener('input', e => { if (e.target.id === 'seek') { seek = e.target.value; const at = e.target.selectionStart; draw('#seek'); try { $('#seek').setSelectionRange(at, at); } catch { /* fine */ } return; } if (e.target.id === 'pkg') { showNumbers(); if (SNAP) note('check', { text: e.target.value }); } });
// Another tab changed something, or the app was left open overnight.
addEventListener('storage', e => { if (e.key === KEY && !sheet.open && !spinning) { D = read(); landed = null; draw(); } });
let shownDay = iso();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (shownDay !== iso()) { shownDay = iso(); if (!sheet.open && !spinning && !tour.open) { landed = null; draw(); } } checkUpdate(); });

/* ---------- App updates ---------- */
// A new version downloads in the background and waits. "Update now" switches to it, and sw.js then deletes the old saved copy.
const SW = navigator.serviceWorker;
let reg = null, checkedAt = 0, updating = false;
let waiting = null; // the version that's waiting, with its notes
const newer = (a, b) => { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) if ((+x[i] || 0) !== (+y[i] || 0)) return (+x[i] || 0) > (+y[i] || 0); return false; };
const notesHtml = (list, all) => list.map(n => `<h${all ? 2 : 3}>Version ${esc(n.version)}${all ? `<span class="hint">${esc(n.date)}</span>` : ''}</h${all ? 2 : 3}><ul class="tips">${n.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('');
async function offerUpdate() {
  const w = reg?.waiting;
  if (!w || !SW.controller || waiting?.w === w) return;
  const about = await new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data); w.postMessage('about', [c.port2]); setTimeout(() => ok(null), 3000); });
  waiting = { w, app: about || { version: '', notes: [] } };
  $('#update').innerHTML = '<p><b>An update is ready.</b></p><button class="btn" data-do="seenew">See what\'s new</button>';
}
function updateSheet() {
  const a = waiting.app, list = a.notes.filter(n => newer(n.version, VERSION));
  open('An update is ready', `<p>You have version ${VERSION}. Your foods and picks stay as they are.</p>${notesHtml(list.length ? list : a.notes.slice(0, 1))}<button class="btn main big" data-do="update">Update now</button>`, null, 'Later');
}
async function startUpdates() {
  if (!SW || window.claude) return;
  SW.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  try {
    reg = await SW.register('sw.js', { updateViaCache: 'none' }); checkedAt = Date.now(); offerUpdate();
    const watch = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') offerUpdate(); });
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
  } catch { /* the app still works without a saved copy */ }
}
async function checkUpdate(asked) {
  if (!reg) { if (asked) toast('Updates work once the app is on your own web address.'); return; }
  if (!asked && Date.now() - checkedAt < 60000) return;
  checkedAt = Date.now();
  try { await reg.update(); if (asked) toast(reg.installing || reg.waiting ? 'An update is on its way. Watch for the message at the top.' : 'You have the newest version.'); offerUpdate(); }
  catch { if (asked) toast('Can\'t check right now. Try again when you\'re online.'); }
}
function applyUpdate(b) { updating = true; try { localStorage.setItem(LAST + '.told', waiting?.app.version || ''); } catch { /* not saving */ } b.disabled = true; b.textContent = 'Updating…'; if (reg?.waiting) reg.waiting.postMessage('update'); else location.reload(); }

/* ---------- Start ---------- */
const localStorageHas = k => { try { return !!localStorage.getItem(k); } catch { return false; } };
let showNews = false;
try { const v = localStorage.getItem(LAST); showNews = !!v && v !== VERSION && localStorage.getItem(LAST + '.told') !== VERSION; if (v && v !== VERSION && !showNews) toast(`Food Roulette is now version ${VERSION}.`); localStorage.setItem(LAST, VERSION); } catch { /* not saving */ }
navigator.storage?.persist?.().catch(() => {});
if (!D.seen.samples) { loadSamples(); save(); }
startUpdates(); draw();
if (!D.seen.wizard) wizard(0);
else if (location.hash === '#scan') scanSheet(); else if (location.hash === '#leftovers') foodSheet(null, 'leftover'); else if (localStorageHas(PENDING)) resumeSnap(); else if (showNews) { newsSheet(true); onClose = () => maybeTour('spin'); } else maybeTour('spin');
if (location.hash) try { history.replaceState(null, '', location.pathname); } catch { /* fine */ }
})();
