(() => {
'use strict';
const APP = window.APP, VERSION = APP.version; // the version and its notes live in version.js
const KEY = 'foodroulette.data', LAST = 'foodroulette.version';
const $ = (s, el = document) => el.querySelector(s);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(APP.id + '.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(APP.id + '.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const app = $('#app'), sheet = $('#sheet'), tour = $('#tour');

/* ---------- Small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newId = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const noon = d => new Date(d + 'T12:00:00');
const ageOf = d => Math.max(0, Math.round((noon(iso()) - noon(d)) / 864e5));
const day = d => { const n = ageOf(d); return n === 0 ? 'today' : n === 1 ? 'yesterday' : noon(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
const ICONS = { close: 'M6 6l12 12M18 6L6 18', note2: 'M8 4h8v3H8zM8 5.5H5V21h14V5.5h-3M8.500 12h7M8.500 16h5', apps: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', info: 'M12 2.8a9.2 9.2 0 1 0 0 18.4a9.2 9.2 0 1 0 0-18.4M12 11v6M12 7.200v.1', aloud: 'M14.6 2.08a1 1 0 0 1 1.32-.49c.26.14 0 0 0 0h.01l.02.02.3.16q.31.15.8.49c.65.43 1.5 1.1 2.32 2.01A10.8 10.8 0 0 1 22 13.13a1 1 0 0 1-1.98-.26 8.8 8.8 0 0 0-2.13-7.27 10 10 0 0 0-2.8-2.19 1 1 0 0 1-.49-1.33M9.92 4.63a1 1 0 0 0-1.86 0l-5.5 14a1 1 0 0 0 1.86.74L6.15 15h5.7l1.72 4.37a1 1 0 0 0 1.86-.74zM11.07 13H6.93L9 7.73zm4.38-7.4a1 1 0 0 0-.9 1.8c.3.14.8.57 1.23 1.26.42.67.72 1.48.72 2.34a1 1 0 0 0 2 0c0-1.31-.45-2.5-1.03-3.41a5.6 5.6 0 0 0-2.02-1.98', speak: 'M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.5 7.5 0 0 1 0 11', stop: 'M7 7h10v10H7z', share: 'M12 15V3m0 0L8 7m4-4l4 4M7 11H5v10h14V11h-2', spin: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4', foods: 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1.5-1.5 1.5-3M13 7c0-1.5 1.5-1.5 1.5-3M8 21h8', plus: 'M12 5v14M5 12h14', shop: 'M3 4h2.5l2 11h10.500l2-8H6.5M9 19.5h.1M16.5 19.5h.1', more: 'M5 12h.1M12 12h.1M19 12h.1', dots: 'M12 5h.1M12 12h.1M12 19h.1',
  help: 'M12 2.8a9.2 9.2 0 1 0 0 18.4a9.2 9.2 0 1 0 0-18.4M9.3 9.4a2.8 2.8 0 1 1 4.1 2.5c-.9.5-1.4 1-1.4 2M12 17v.1', feedback: 'M4 4h16v12h-9l-5 4v-4h-2z', scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M11 8v8M14 8v8M16.5 8v8', pen: 'M4 20l1-5L16 4l4 4L9 19z', box: 'M5 9h14l-1 11H6zM4 6h16v3H4zM9 13h6', star: 'M12 3l2.7 5.8l6.3.8l-4.600 4.300l1.200 6.300L12 17l-5.600 3.200l1.200-6.300L3 9.600l6.300-.8z', gear: 'M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  news: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5', phone: 'M7 2h10v20H7zM11 18.500h2', heart: 'M12 20C2 13 5 5 9 5q2 0 3 2q1-2 3-2c4 0 7 8-3 15z', play: 'M7 4l13 8l-13 8z', check: 'M4 12l6 6L20 6', down: 'M6 9l6 6l6-6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', note: 'M9 18V5h9v3H9M6.500 15.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5' };
// The read aloud icon is from Fluent System Icons, copyright (c) Microsoft Corporation, used under the MIT License: https://github.com/microsoft/fluentui-system-icons
const icon = n => `<svg class="ico${n === 'more' || n === 'dots' ? ' fat' : ''}" viewBox="0 0 24 24" aria-hidden="true" data-safe><path${n === 'aloud' ? ' fill="currentColor" stroke="none"' : ''} d="${ICONS[n]}"/></svg>`;
// One row of a menu: an icon, what it does, and what it's set to now.
const line = (ico, text, act, id = '', now = '', more = '') => `<button class="ln" type="button" data-do="${act}" ${id ? `data-id="${id}"` : ''} ${more}>${icon(ico)}<span data-safe>${text}</span>${now ? `<small>${now}</small>` : ''}</button>`;
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
const same = s => String(s).trim().toLowerCase();
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const say = t => { $('#say').textContent = ''; setTimeout(() => { $('#say').textContent = t; }, 60); };
// A short message. It goes where it covers no button, closes with a tap or Escape, and can be read aloud.
function toast(t) { if (Working.on) { Working.done(t); return; } toastOff(); const el = $('#toast'); el.innerHTML = `<p>${esc(t)}</p>${speakBtn()}`; place(el); requestAnimationFrame(() => place(el)); toastSoon(5000); }
function toastOff() { clearTimeout(toast.t); if ($('#toast .speak.on')) hush(); $('#toast').replaceChildren(); }
// It stays while it is read aloud, or while its button has the focus.
function toastSoon(ms) { clearTimeout(toast.t); toast.t = setTimeout(() => { if ($('#toast :is(.on, :focus-visible)')) toastSoon(1000); else toastOff(); }, ms); }
// Looks upward from the menu for a place without buttons. Where there is none, it takes the place that covers the least.
function place(el) {
  const { left, right, height } = el.getBoundingClientRect(); if (!height) return;
  const floor = ($('nav.tabs')?.getBoundingClientRect().top ?? innerHeight) - 10, roof = ($('header.top')?.getBoundingClientRect().bottom ?? 0) + 6;
  const taps = [...document.querySelectorAll(':is(main, #timer, #update) :is(button, a, input, select, textarea, summary, label)')].map(x => [x.getBoundingClientRect(), x.matches('.btn.main') ? 99 : 1]).filter(([b]) => b.width && b.right > left && b.left < right); // the main button counts most
  let best = floor, least = Infinity;
  for (let low = floor; low - height >= roof && least; low -= 6) { const hidden = taps.reduce((n, [b, much]) => n + much * Math.max(0, Math.min(low, b.bottom - 2) - Math.max(low - height, b.top + 2)) * (Math.min(right, b.right) - Math.max(left, b.left)), 0); if (hidden < least) { least = hidden; best = low; } }
  el.style.bottom = `${Math.round(innerHeight - best)}px`;
}

/* ---------- What is saved on this phone ---------- */
const fresh = () => ({ v: 1, foods: [], picks: [], shop: [], ideas: [], names: {}, seen: {}, skip: { day: '', ids: [] },
  settings: { days: 3, older: true, runOut: 'ask', wake: '', wakeOwn: '', nutrition: true, motion: 'phone', sound: false, text: 'normal', steps: 'one', look: 'diner', mode: 'phone', font: 'plain', contrast: false } });
// Each look has the wheel's colors, in order around the wheel. The rest of its colors are in styles.css.
const LOOKS = {
  diner: ['Diner', ['#c42b14', '#ffffff', '#ff9f1c', '#1f6f78', '#ffe3a3', '#6b2a4a']], ocean: ['Ocean', ['#0b5c86', '#bfe9f2', '#ffb347', '#14857d', '#fff6dc', '#d9604c']], garden: ['Garden', ['#2f6b3a', '#f3e08a', '#d9653b', '#8cc071', '#7b4a8a', '#fff6e0']],
  berry: ['Berry', ['#8a1d5c', '#ffd0e4', '#ef7d3c', '#5b3a8c', '#fff3c4', '#d6457f']], stone: ['Stone', ['#4d5358', '#e3e1dc', '#9aa3a8', '#26343d', '#cdbb9d', '#6d8796']],
  // Rainbow stripes, alternating with the arrow colors of the progress flag.
  fantastic: ['Fantastic', ['#e40303', '#ffffff', '#ff8c00', '#ffafc8', '#ffed00', '#74d7ee', '#008026', '#613915', '#004dff', '#000000', '#750787', '#ffffff']]
};
const WAKE = { '': 'Choose one', 'Hey Google': 'Hey Google', Alexa: 'Alexa', Amazon: 'Amazon', Echo: 'Echo', Computer: 'Computer', Ziggy: 'Ziggy', 'Hey Siri': 'Hey Siri', other: 'Something else', none: 'I don’t have one' };
const RUNOUT = { ask: 'Ask me', auto: 'Add it to my list', off: 'Do nothing' };
const TEXTS = { normal: 'Normal', large: 'Large', xl: 'Larger', xxl: 'Largest' };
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
const FROM = f => ['package', 'db', 'web'].includes(f?.stepsFrom) && f.steps?.length ? f.stepsFrom : '';
let canSave = true, D = read();
function applyLook() {
  const h = document.documentElement, s = D.settings;
  Object.assign(h.dataset, { text: s.text, look: s.look, mode: s.mode, font: s.font, contrast: s.contrast ? 'high' : 'normal' });
  $('meta[name=theme-color]').content = getComputedStyle(h).getPropertyValue('--bar').trim() || '#3b1236';
}
// A backup can be edited or damaged and still open. Every part is checked, so nothing in it can keep the app from starting.
function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); } // a function, because read() runs before this line
function tidy(x) {
  const f = fresh(), d = Object.assign(f, x, { settings: Object.assign(f.settings, isObj(x?.settings) ? x.settings : {}) });
  for (const k of ['foods', 'picks', 'shop', 'ideas']) d[k] = (Array.isArray(d[k]) ? d[k] : []).filter(r => r && typeof r === 'object' && r.id).map(r => ({ ...r, id: String(r.id).replace(/[^\w-]/g, '') }));
  if (!x?.settings?.runOut && x?.settings?.autoShop === false) d.settings.runOut = 'off'; if (!Object.hasOwn(RUNOUT, d.settings.runOut)) d.settings.runOut = 'ask'; delete d.settings.autoShop;
  if (!Object.hasOwn(WAKE, d.settings.wake)) d.settings.wake = ''; d.settings.wakeOwn = String(d.settings.wakeOwn || '').replace(/[<>"&]/g, '').trim().slice(0, 30);
  d.foods = d.foods.filter(r => r.name).map(r => ({ ...r, name: String(r.name), qty: r.qty === null ? null : clamp(Math.round(+r.qty) || 0, 0, 99),
    kind: r.kind === 'leftover' ? 'leftover' : 'food', effort: ['ready', 'quick', 'cook'].includes(r.effort) ? r.effort : 'ready', when: ['any', 'meal', 'snack'].includes(r.when) ? r.when : 'any', steps: Array.isArray(r.steps) && !(r.sample && r.steps[0] === 'Put bread in the toaster.') ? r.steps.map(String) : [], made: /^\d{4}-\d\d-\d\d$/.test(r.made) ? r.made : iso() }));
  let mine = false; d.foods.forEach(f => { if (f.usual === true && f.kind === 'food' && !mine) mine = true; else delete f.usual; f.nut = cleanNut(f.nut); f.pkg = cleanPkg(f.pkg); f.stepsFrom = FROM(f); f.maker = webLink(f.maker); f.noDirs = f.noDirs === true; });
  d.names = Object.fromEntries(Object.entries(d.names && typeof d.names === 'object' ? d.names : {}).filter(([k, v]) => /^\d+$/.test(k) && v?.name).map(([k, v]) => [k, { name: String(v.name), brand: String(v.brand || ''), nut: cleanNut(v.nut), pkg: cleanPkg(v.pkg), steps: Array.isArray(v.steps) ? v.steps.map(String) : [], stepsFrom: FROM(v), maker: webLink(v.maker), noDirs: v.noDirs === true }]));
  d.picks = d.picks.filter(p => p.name && !isNaN(new Date(p.at)));
  if (!isObj(d.seen)) d.seen = d.foods.length ? { samples: true, wizard: true } : {}; // no examples mixed into someone's own foods
  d.skip = { day: String(d.skip?.day || ''), ids: Array.isArray(d.skip?.ids) ? d.skip.ids.map(String) : [] };
  const s = d.settings, pick = (k, ok, or) => { if (!ok.includes(s[k])) s[k] = or; };
  pick('look', Object.keys(LOOKS), 'diner'); pick('text', Object.keys(TEXTS), 'normal'); pick('mode', ['phone', 'light', 'dark'], 'phone'); pick('font', ['plain', 'atkinson', 'lexend'], 'plain'); pick('motion', ['phone', 'full', 'gentle', 'off'], 'phone'); pick('steps', ['one', 'all'], 'one');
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
  for (const t of steps) { const h = how(t); if (h) ways.push({ label: t.replace(/\s*:$/, ''), name: h[0].toUpperCase() + h.slice(1).toLowerCase(), mins: 0, own: true, steps: [] }); else (ways.at(-1)?.steps || before).push(t); }
  const full = ways.filter(w => w.steps.length);
  if (ways.length === 1 && full.length && !before.length) return [{ ...full[0], name: '' }]; // one heading is a label, not a step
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
const timerBtn = (f, t, i) => { const n = secondsIn(t); return n ? `<button data-safe class="btn timer" type="button" data-do="timer" data-sec="${n}" data-key="${f.id}:${wayOf(f).name}:${i}" data-name="${esc(f.name)}">Start ${spell(n)} timer</button>` : ''; };
// Shown wherever directions are missing for a scanned food, with other places to find them.
const seekUrl = f => f.maker || 'https://www.google.com/search?q=' + encodeURIComponent([f.brand, f.name, 'cooking instructions'].filter(Boolean).join(' '));
const seekLink = (f, cls = 'btn big') => `<a class="${cls}" data-do="seekout" data-id="${f.id}" href="${esc(seekUrl(f))}" target="_blank" rel="noopener noreferrer">${f.maker ? 'Open the maker\'s page' : 'Search the web for directions'}</a>`;
const pasteBtn = (f, cls = 'btn big') => `<button class="${cls}" type="button" data-do="paste" data-id="${f.id}">Paste or type directions</button>`;
const lacks = f => !left(f) && f.code && !f.steps.length;
const lackText = f => f.noDirs ? 'Open Food Facts has no cooking directions for this barcode.' : 'The app couldn\'t check for cooking directions yet.';
function howHtml(f) {
  const ways = waysOf(f), w = wayOf(f), cook = !w.own && w.steps.some(t => /microwave|oven|stove|pan\b|pot\b|toast|air fryer/i.test(t)), all = D.settings.steps === 'all', n = w.steps.length;
  stepAt = clamp(stepAt, 0, n - 1);
  const why = cook ? (left(f) ? 'Ovens and microwaves vary, so check before you eat.' : 'If the package gives different directions, follow the package.') : w.own && FROM(f) === 'db' ? 'From Open Food Facts, which volunteers fill in. Check these against the package.' : w.own && FROM(f) === 'package' ? 'From your photo of the package. If a number looks odd, check it.' : w.own && FROM(f) === 'web' ? 'Directions you added. Check them against the package.' : '';
  return `${ways.length > 1 ? `<fieldset><legend class="sr">How do you want to make it?</legend>${seg('way', Object.fromEntries(ways.map(x => [x.name, `<b>${x.name}</b>${x.mins ? `<small>${x.mins} min</small>` : ''}`])), w.name)}</fieldset>` : ''}
  <div class="stephead"><p><b>${all ? `${n} steps` : `Step ${stepAt + 1} of ${n}`}</b>${w.label && (ways.length < 2 || /\(/.test(w.label)) ? `<br><span class="how">${esc(w.label)}</span>` : ''}${ways.length < 2 && w.mins ? `, about ${w.mins} min` : ''}</p><button class="link" type="button" data-do="stepview">${all ? 'One at a time' : 'All steps'}</button></div>
  ${all ? `<ul class="steps">${w.steps.map((t, i) => `<li><div class="stpline"><label><input type="checkbox" id="st${i}"><span>${esc(t)}</span></label>${sayBtn(t, i)}</div>${timerBtn(f, t, i)}</li>`).join('')}</ul>`
    : `<div class="pips" aria-hidden="true">${w.steps.map((_, i) => `<i ${i <= stepAt ? 'class="on"' : ''}></i>`).join('')}</div><div class="stp" id="stp" tabindex="-1"><div class="stpline"><p>${esc(w.steps[stepAt])}</p>${sayBtn(w.steps[stepAt], stepAt)}</div>${timerBtn(f, w.steps[stepAt], stepAt)}</div><div class="pair"><button data-safe class="btn big" type="button" data-do="stepback" ${stepAt ? '' : 'disabled'}>Back</button><button data-safe class="btn main big" type="button" data-do="stepnext">${stepAt === n - 1 ? 'Finished' : 'Done, next'}</button></div>`}
  <p id="clockline" class="soft small" hidden></p>${why || FROM(f) === 'package' ? `<p class="small soft">${why}${FROM(f) === 'package' ? ` <button class="link inline" type="button" data-do="seephoto" data-id="${f.id}">See the photo</button>` : ''}</p><div class="photo"></div>` : ''}${lacks(f) ? `<p class="small soft">${lackText(f)} These are the app's general steps.</p><div class="row"><button data-safe class="btn" type="button" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the package</button>${seekLink(f, 'btn')}${pasteBtn(f, 'btn')}</div>` : ''}`;
}
// Reads only this step. The letter A at the top still reads the whole screen.
const sayBtn = (t, i) => voice ? `<button class="speak" type="button" data-do="saystep" data-label="Read step ${i + 1} aloud" aria-label="Read step ${i + 1} aloud">${icon('aloud')}</button>` : '';
function drawHow(focus) { const box = $('#how'), f = byId(box.dataset.id); hush(); box.innerHTML = howHtml(f); tieClock(); if (focus) (box.querySelector(focus) || box).focus?.({ preventScroll: true }); }
function howSheet(f, good = '') {
  stepAt = 0;
  open(f.name, `${good ? `<p class="good">${good}</p>` : ''}<div id="how" data-id="${f.id}">${howHtml(f)}</div>`, null, 'Close', 'tall'); tieClock();
}
/* ---------- Everything else you can do with a food, behind its three dots ---------- */
function setUsual(f) { D.foods.forEach(x => { delete x.usual; }); if (f) f.usual = true; save(); close(); later('h1'); toast(f ? `${f.name} is your usual.` : 'You have no usual now.'); }
function foodMenu(f) {
  const l = left(f), ok = ready(f), rows = [];
  if (inStock(f) && !tooOld(f)) rows.push(line('play', 'How to make it', 'how', f.id));
  if (!ok && f.paused) rows.push(line('spin', 'Put back on the wheel', 'unpause', f.id));
  rows.push(line('pen', 'Edit', 'edit', f.id));
  if (!l) rows.push(f.usual ? line('heart', 'Stop using as my usual', 'notusual', f.id) : line('heart', 'Make this my usual', 'makeusual', f.id));
  if (!l) rows.push(line('news', D.settings.nutrition ? 'Nutrition and package' : 'Package details', 'info', f.id), line('scan', FROM(f) === 'package' ? 'Snap the directions again' : 'Snap the directions', 'snap', f.id, '', 'data-kind="steps"'), line('note2', 'Paste or type directions', 'paste', f.id));
  if (FROM(f)) rows.push(line('news', 'Use the app\'s directions', 'appsteps', f.id));
  if (!l && f.qty !== 0) rows.push(line('shop', 'Ran out', 'ranout', f.id));
  if (l && !tooOld(f)) rows.push(line('trash', 'Throw out', 'toss', f.id));
  open(f.name, `<p class="soft">${f.sample ? 'An example. ' : ''}${pickedText(f.name)}</p><div class="lines">${rows.join('')}</div>`);
}
function infoSheet(f, good = '') {
  open(f.name, `${good ? `<p class="good">${good}</p>` : ''}${(dirHtml(f) + nutHtml(f) + pkgHtml(f)).replace(/<details>/g, '<details open>') || '<p>Scan this food\'s barcode to bring in its details.</p>'}`);
}
function dirHtml(f) {
  if (left(f)) return '';
  const has = f.steps.length, from = { db: 'From Open Food Facts, which volunteers fill in. Check them against the package.', package: 'From your photo of the package.', web: 'Added by you. Check them against the package.' }[FROM(f)] || 'Typed in by you.';
  return `<details><summary>Cooking directions</summary><div class="in">${has ? `<p>${from}</p><button data-safe class="btn" type="button" data-do="how" data-id="${f.id}">See the directions</button>` : f.code ? `<p class="banner">${lackText(f)}</p>` : '<p>Nothing saved yet.</p>'}<div class="row"><button data-safe class="btn" type="button" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the directions</button>${seekLink(f, 'btn')}${pasteBtn(f, 'btn')}</div></div></details>`;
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
  return `<details><summary>Nutrition</summary><div class="in">${n ? nutTable(n) + `<p class="small soft">${from[n.from]}</p>` : '<p>Nothing saved yet.</p>'}<div class="row"><button data-safe class="btn" type="button" data-do="snap" data-kind="nut" data-id="${f.id}">Snap the label</button><button data-safe class="btn" type="button" data-do="editnut" data-id="${f.id}">${n ? 'Fix the numbers' : 'Type it in'}</button></div></div></details>`;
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
  open(TIPS[kind][0], `<p class="error" role="alert">${esc(problem)}</p><p>${TIPS[kind][1]} Hold it flat, in good light, away from glare.</p><div id="cam" class="whole" data-private><video playsinline muted aria-label="Camera view"></video></div><p id="camsay" role="status">Starting the camera…</p>
  <button data-safe class="btn main big" type="button" data-do="shutter" disabled>Take the photo</button><button data-safe class="btn" type="button" data-do="light" hidden>Light on</button><div id="phonecam" hidden>${file('snapcam', 'Use the phone\'s camera app', 'capture="environment"', 'main big')}</div>${file('snappick', 'Choose a photo I have')}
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
  open('Pick up where you left off', `<p>The app closed while you were ${photo ? 'reading a photo of' : 'taking a photo of'} <b>${esc(f.name)}</b>. ${photo ? 'Your photo is still here.' : 'Nothing was saved.'}</p>${photo ? '<button data-safe class="btn main big" type="button" data-do="reread">Read the photo</button>' : ''}<button data-safe class="btn ${photo ? '' : 'main'} big" type="button" data-do="resnap">${photo ? 'Take another photo' : 'Take the photo again'}</button>`, null, 'Not now');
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
    open('The photo wasn\'t read', `<p class="error" role="alert">${esc(e.message || 'Something went wrong.')}</p>${SNAP.canvas ? '<p>Your photo is still here.</p><button data-safe class="btn main big" type="button" data-do="reread">Try reading it again</button>' : ''}<button data-safe class="btn big" type="button" data-do="resnap">Take another photo</button>${kind === 'steps' ? '<button data-safe class="btn big" type="button" data-do="typesteps">Type the directions</button>' : ''}`, null, 'Not now');
  }
}
const showNumbers = () => { const el = $('#nums'), list = PR.numbers($('#pkg').value); el.innerHTML = list.length ? `<b>Check these against the package:</b> ${list.map(x => `<span class="tag soon">${esc(x)}</span>`).join('')}` : 'No times or temperatures found. Add them if the package has any.'; };
const again = '<div class="row"><button data-safe class="btn" type="button" data-do="turnphoto">Turn it and read again</button><button data-safe class="btn" type="button" data-do="resnap">Take another photo</button></div>';
async function reviewSteps(f, got, kept) {
  const list = kept !== undefined ? kept.split('\n') : PR.steps(got.text), poor = kept === undefined && list.join(' ').length < 25 || got.sure < 60;
  open('Check the directions', `<form>${poor ? `<p class="banner">${list.length ? 'This was hard to read, so look it over closely.' : 'I couldn\'t read any directions.'} You can fix the words here, turn the photo or take another one.</p>` : '<p>Fix anything that isn\'t right. Each line is one step, so delete lines you don\'t need.</p>'}
  <div class="photo"></div>${again}<div><label for="pkg">Directions</label><textarea id="pkg" name="pkg" maxlength="2000" rows="9" required>${esc(list.join('\n'))}</textarea></div><p id="nums"></p><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save these directions</button></form>`, d => {
    const steps = d.get('pkg').split('\n').map(t => t.trim()).filter(Boolean).slice(0, 15), c = SNAP?.canvas; if (!steps.length) throw 'Type at least one step.';
    f.steps = steps; f.stepsFrom = 'package'; if (f.effort === 'ready' && /microwave|oven|stove|boil|bake|heat/i.test(steps.join(' '))) f.effort = guessEffort(f.name, 'food') === 'cook' ? 'cook' : 'quick';
    remember(f); save(); if (c) PR.photos.save(photoKey(f), c).catch(() => toast('The directions are saved, but there was no room for the photo.'));
    endSnap(); draw(); howSheet(f, 'Directions saved. This is how they\'ll look when you cook.'); say('Directions saved.');
  }, 'Cancel');
  showNumbers(); note('check', { text: $('#pkg').value }); const c = SNAP.canvas; if (!c) return; const b = await PR.small(c); if (SNAP?.canvas === c && sheet.querySelector('.photo')) pic(sheet.querySelector('.photo'), b, 'Your photo of the directions');
}
// Directions someone found on the web or knows by heart. Paste them, check the steps, then save.
const PASTING = KEY + '.paste'; let PASTE = null;
const jot = more => { if (!PASTE) return; Object.assign(PASTE, more, { at: Date.now() }); try { localStorage.setItem(PASTING, JSON.stringify(PASTE)); } catch { /* not saving */ } };
function endPaste() { if (!PASTE) return; PASTE = null; try { localStorage.removeItem(PASTING); } catch { /* not saving */ } }
// A whole paragraph dropped into one line is split up. Lines the person already made are left alone.
const ownSteps = t => { const l = t.split('\n').map(s => s.trim()).filter(Boolean); return l.length === 1 ? PR.typed(l[0]) : l; };
function pasteSheet(f, text = '', back = false) {
  PASTE = { id: f.id }; jot({ text, stage: 'paste' });
  open('Paste or type directions', `<form><p>${back ? `Found directions for <b>${esc(f.name)}</b>? Copy them there, then come back and put them here.` : `For <b>${esc(f.name)}</b>. The app splits them into steps for you.`}${f.steps.length ? ' This replaces the directions you have now.' : ''}</p>
  ${navigator.clipboard?.readText ? '<button data-safe class="btn" type="button" data-do="pasteclip">Paste what I copied</button>' : ''}<div><label for="found">Directions</label><textarea id="found" name="found" maxlength="4000" rows="7" required placeholder="Cook on high for 3 minutes, stir, then let stand 1 minute.">${esc(text)}</textarea></div><p class="error" role="alert"></p>${seekLink(f, 'link')}<button data-safe class="btn main big" type="submit">Next: check the steps</button></form>`, d => {
    const list = PR.typed(d.get('found')); if (!list.length) throw 'Paste or type the directions first.';
    checkPaste(f, list.join('\n'));
  }, 'Cancel');
}
function checkPaste(f, text) {
  PASTE ||= { id: f.id }; jot({ text, stage: 'check' });
  open('Check the steps', `<form><p>Each line is one step. Fix anything that isn't right, and delete lines you don't need. A line with a time gets a timer.</p><div><label for="pkg">Directions</label><textarea id="pkg" name="pkg" maxlength="4000" rows="9" required>${esc(text)}</textarea></div><p id="nums"></p><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save these directions</button></form>`, d => {
    const steps = d.get('pkg').split('\n').map(t => t.trim()).filter(Boolean); if (!steps.length) throw 'Type at least one step.';
    if (steps.length > 15) throw `That's ${steps.length} lines, and the most is 15. Delete or join a few.`;
    f.steps = steps; f.stepsFrom = 'web'; if (f.effort === 'ready' && /microwave|oven|stove|boil|bake|heat/i.test(steps.join(' '))) f.effort = guessEffort(f.name, 'food') === 'cook' ? 'cook' : 'quick';
    remember(f); save(); endPaste(); draw(); howSheet(f, 'Directions saved. This is how they\'ll look when you cook.'); say('Directions saved.');
  }, 'Cancel');
  showNumbers();
}
function resumePaste() {
  let p = null; try { p = JSON.parse(localStorage.getItem(PASTING)); } catch { /* nothing to pick up */ }
  const f = p && byId(p.id), text = String(p?.text || ''); if (!f || Date.now() - p.at > (text.trim() ? 864e5 : 36e5)) { try { localStorage.removeItem(PASTING); } catch { /* not saving */ } return false; }
  tab = 'foods'; draw(); if (p.stage === 'check') checkPaste(f, text); else pasteSheet(f, text, true); return true;
}
async function nutSheet(f, v, r) {
  const n = v || f.nut || { per: 'serving' }, flag = k => r?.check.includes(k) && n[k] !== null && n[k] !== undefined ? ' <span class="tag soon">Check this</span>' : '';
  open(r ? 'Check the numbers' : 'Nutrition', `<form>${r ? `<p ${r.found < 4 ? 'class="banner"' : ''}>${r.found ? `I found ${r.found} of 7 numbers. ` : 'I couldn\'t read the label. '}Compare them with the package, and leave blank any you don't want.</p><div class="photo"></div>${again}` : ''}
  <div><label for="n-serving">Serving size</label><input id="n-serving" name="serving" maxlength="60" autocomplete="off" value="${esc(n.serving || '')}"></div><fieldset><legend>These numbers are for</legend>${radios('per', { serving: 'One serving', '100 g': '100 grams' }, n.per)}</fieldset>
  <div class="nutgrid">${Object.entries(NUT).map(([k, [t, u]]) => `<div><label for="n-${k}">${t}${u ? ` (${u})` : ''}${flag(k)}</label><input id="n-${k}" name="${k}" inputmode="decimal" autocomplete="off" maxlength="7" value="${n[k] ?? ''}"></div>`).join('')}</div><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form>`, d => {
    const o = { serving: d.get('serving').trim(), per: d.get('per'), from: r ? 'photo' : 'you' };
    for (const k in NUT) { const t = d.get(k).trim().replace(',', '.'); if (t && !/^\d+(\.\d+)?$/.test(t)) throw `${NUT[k][0]} needs to be a number.`; o[k] = t; }
    f.nut = cleanNut(o); remember(f); save(); endSnap(); draw(); infoSheet(f, f.nut ? 'Nutrition saved.' : 'Nutrition cleared.');
  }, 'Cancel');
  if (r && SNAP?.canvas) { const c = SNAP.canvas, b = await PR.small(c); if (SNAP?.canvas === c && sheet.querySelector('.photo')) pic(sheet.querySelector('.photo'), b, 'Your photo of the label'); }
}
function addedSheet(f) {
  open(`${f.name} is on the wheel`, `${f.nut && D.settings.nutrition ? `<details><summary>Nutrition</summary><div class="in">${nutTable(f.nut)}<p class="small soft">From Open Food Facts, which volunteers fill in. Check the package.</p></div></details>` : ''}${pkgHtml(f)}<div class="stack">${FROM(f) === 'db' ? `<p>Cooking directions came with the barcode. Check them against the package while it's in your hand.</p><button data-safe class="btn main big" data-do="how" data-id="${f.id}">See the directions</button><button data-safe class="btn big" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the package instead</button>` : `<p class="banner"><b>${lackText(f)}</b> While the package is in your hand, you can snap them.</p><button data-safe class="btn main big" data-do="snap" data-kind="steps" data-id="${f.id}">Snap the directions</button>${seekLink(f)}${pasteBtn(f)}`}${f.nut || !D.settings.nutrition ? '' : `<button data-safe class="btn big" data-do="snap" data-kind="nut" data-id="${f.id}">Snap the nutrition label</button>`}<button data-safe class="btn big" data-do="scan">Scan another food</button></div>`, null, 'Done');
}

/* ---------- Read aloud, with the phone's own voices ---------- */
const voice = window.speechSynthesis; let reading = 0;
const talkBtn = () => `<button class="speak" type="button" data-do="feedback" aria-label="Feedback">${icon('feedback')}</button>`;
const speakBtn = () => voice ? `<button class="speak" type="button" data-do="aloud" aria-label="Read this aloud">${icon('aloud')}</button>` : '';
function hush() { reading++; try { voice?.cancel(); } catch { /* nothing to stop */ } document.querySelectorAll('.now-reading').forEach(x => x.classList.remove('now-reading')); const b = $('.speak.on'); if (b) { b.classList.remove('on'); b.innerHTML = icon('aloud'); b.setAttribute('aria-label', b.dataset.label || 'Read this aloud'); } }
function sayStep(b) {
  if (b.classList.contains('on')) return hush();
  hush(); const run = reading, words = b.previousElementSibling, u = new SpeechSynthesisUtterance(words.innerText.trim()), over = () => { if (run === reading) hush(); };
  b.classList.add('on'); b.innerHTML = icon('stop'); b.setAttribute('aria-label', 'Stop reading'); words.classList.add('now-reading'); u.lang = 'en-US'; u.onend = over; u.onerror = over; voice.speak(u);
}
function aloud(b) {
  if (b.classList.contains('on')) return hush();
  hush(); const run = reading, box = b.closest('dialog, #toast') || $('main');
  const parts = [...box.querySelectorAll('h1,h2,h3,p,li,summary,dt,dd,legend,label,.ln')].filter(x => x.offsetParent && !x.classList.contains('sr') && !x.closest('.foot,.tfoot,.tbar,[aria-hidden=true]') && !x.parentElement.closest('p,label,legend,summary') && !(x.tagName === 'LI' && x.querySelector('h2,h3,label')));
  b.classList.add('on'); b.innerHTML = icon('stop'); b.setAttribute('aria-label', 'Stop reading');
  let i = 0; const next = () => {
    if (run !== reading) return; parts[i - 1]?.classList.remove('now-reading'); const p = parts[i++]; if (!p) return hush();
    const t = p.innerText.trim(); if (!t) return next();
    p.classList.add('now-reading'); p.scrollIntoView({ block: 'nearest' });
    const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.onend = next; u.onerror = () => { if (run === reading) hush(); }; voice.speak(u);
  }; next();
}

/* ---------- Kitchen timer: one at a time, and it keeps going when the steps are closed ----------
   A web app can only ring while it's open. So the timer says to keep it open, holds the screen on, plays a sound too faint
   to hear while another app is in front (so the phone doesn't put this one to sleep), and can send a notification. */
let clock = null, awake = null, ringing = null, noWake = false;
const alarm = $('#alarm'), LONG = 300;
const mmss = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
const atTime = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const canAsk = () => 'Notification' in window && Notification.permission === 'default';
// A smart speaker or the phone's own helper can keep a timer that rings with this app closed. The app can say the words for you.
const wakeWord = () => D.settings.wake === 'other' ? D.settings.wakeOwn : D.settings.wake === 'none' ? '' : D.settings.wake;
const wakePick = () => `<div><label for="wake">What do you say to wake your smart speaker or phone?</label><select id="wake">${Object.entries(WAKE).map(([k, t]) => `<option value="${k}" ${k === D.settings.wake ? 'selected' : ''}>${t}</option>`).join('')}</select></div>${D.settings.wake === 'other' ? `<div><label for="wakeown">Type your wake word</label><input id="wakeown" maxlength="30" autocomplete="off" value="${esc(D.settings.wakeOwn)}"></div>` : ''}`;
const command = (sec, name) => `${wakeWord()}, set a ${spell(sec).replace('-', ' ')} timer for ${name}`;
const wakeSay = (sec, name) => wakeWord() ? `<p class="sayit">“${esc(command(sec, name))}”</p>${voice ? `<button data-safe class="btn" type="button" data-do="saycmd" data-sec="${sec}" data-name="${esc(name)}">${icon('aloud')}Say it for me</button><p class="small">Hold your phone near the speaker with the volume up, and wait for it to answer. If it doesn't, say it yourself. This app can't tell if it heard.</p>` : '<p class="small">Wait for it to answer, so you know the timer is set.</p>'}` : D.settings.wake === 'none' ? '<p class="small">Set a timer in your phone\'s clock app too.</p>' : '';
const wakeBox = (sec, name) => `<div class="wakebox" data-sec="${sec}" data-name="${esc(name)}">${wakePick()}<div class="wakesay" aria-live="polite">${wakeSay(sec, name)}</div></div>`;
function drawWake(focus) { const b = sheet.querySelector('.wakebox'); if (!b) return; b.outerHTML = wakeBox(+b.dataset.sec, b.dataset.name); if (focus) $(focus)?.focus({ preventScroll: true }); }
function sayCommand(b) {
  hush(); const u = new SpeechSynthesisUtterance(command(+b.dataset.sec, b.dataset.name)); u.lang = 'en-US'; u.rate = .95; u.volume = 1;
  u.onerror = e => { if (!/interrupted|canceled/.test(e.error)) toast('Your phone couldn\'t say it. Say it yourself.'); }; voice.speak(u);
}
function tapTimer(b) {
  if (clock && clock.btn === b) return stopTimer();
  sheet.querySelector('.tcard')?.previousElementSibling?.removeAttribute('hidden'); sheet.querySelector('.tcard')?.remove();
  const sec = +b.dataset.sec; if (!clock && sec < LONG && D.seen.timer) return startTimer(b);
  const n = clock ? Math.max(0, Math.ceil((clock.end - Date.now()) / 1000)) : 0;
  b.insertAdjacentHTML('afterend', `<div class="tcard" role="group" aria-label="Before you start">${clock ? `<p><b>Your ${esc(clock.name)} timer still has ${mmss(n)} left.</b> There's only one timer at a time.</p>` : ''}<p>${clock ? '' : '<b>Keep Food Roulette open until it rings.</b> '}You can set your phone down. The screen stays on.</p>
    ${canAsk() ? '<label class="check"><input type="checkbox" id="tell" checked><span>Also alert me if I switch to another app<span class="hint">Your phone will ask you to allow notifications.</span></span></label>' : ''}
    <button data-safe class="btn main" type="button" data-do="timergo">${clock ? 'Stop that one and start' : 'Start'} ${spell(sec)} timer</button>${clock ? '<button data-safe class="btn" type="button" data-do="timerno">Keep the first one</button>' : ''}
    <p class="small"><b>Leaving the kitchen or closing the app?</b> Set a timer on your smart speaker or phone too. It rings even if this app is closed.</p>${wakeBox(sec, b.dataset.name)}</div>`);
  b.hidden = true; sheet.querySelector('.tcard .btn').focus({ preventScroll: true }); sheet.querySelector('.tcard').scrollIntoView({ block: 'nearest' });
}
function closeCard(go) {
  const c = sheet.querySelector('.tcard'), b = c?.previousElementSibling; if (!b) return; const want = c.querySelector('#tell')?.checked; b.hidden = false; c.remove();
  if (!go) return; startTimer(b);
  if (want) Notification.requestPermission().then(() => { if (clock) tellRunning(); }).catch(() => {});
}
function startTimer(b) {
  stopTimer();
  try { audio ||= new AudioContext(); audio.resume(); } catch { /* it will only show and buzz */ }
  clock = { name: b.dataset.name, sec: +b.dataset.sec, key: b.dataset.key, end: Date.now() + b.dataset.sec * 1000, btn: b, tick: setInterval(tickTimer, 250) };
  if (!D.seen.timer) { D.seen.timer = true; save(); }
  showTimer(); tellRunning(); say(`Timer started, ${spell(clock.sec).replace('-', ' ')}. Keep the app open.`);
}
function stayOn() { // some phones say no, such as on Battery Saver
  if (awake && !awake.released) return;
  if (!navigator.wakeLock) { noWake = true; return; }
  navigator.wakeLock.request('screen').then(w => { noWake = false; if (clock || ringing) awake = w; else w.release(); paintNote(); }).catch(() => { noWake = !document.hidden; paintNote(); });
}
function letGo() { awake?.release().catch(() => {}); awake = null; }
const keepText = () => noWake ? `Rings at ${atTime(clock.end)}. Your screen may turn off, so set your phone's own timer too.` : `Rings at ${atTime(clock.end)}. Keep this app open.`;
function showTimer() {
  store.set('clock', { name: clock.name, sec: clock.sec, key: clock.key, end: clock.end }); stayOn();
  $('#timer').innerHTML = '<span><b></b> <span id="tleft"></span><small id="tkeep"></small></span><button data-safe class="btn" data-do="stoptimer">Stop timer</button>';
  $('#timer b').textContent = clock.name; tickTimer(); paintNote();
}
function paintNote() {
  sheet.querySelector('.keepnote')?.remove(); if (!clock) return; const k = $('#tkeep'); if (k) k.textContent = keepText();
  if (clock.btn?.isConnected) { clock.btn.insertAdjacentHTML('afterend', '<p class="keepnote small"></p>'); clock.btn.nextElementSibling.textContent = keepText(); }
}
// When the app was closed during a timer, it picks the timer up again, or says when it ended.
function wakeTimer() {
  const c = store.get('clock'); if (!c || !(c.sec > 0) || !(c.end > Date.now() - 432e5) || c.end > Date.now() + c.sec * 1000 + 1000) return store.set('clock', null);
  clock = { name: String(c.name), sec: +c.sec, key: String(c.key), end: +c.end, btn: null, tick: setInterval(tickTimer, 250) }; showTimer();
}
function tickTimer() {
  if (!clock) return;
  const n = Math.max(0, Math.ceil((clock.end - Date.now()) / 1000)); if (!n) return timeUp();
  $('#tleft').textContent = mmss(n) + ' left'; clockLine(n); if (clock.btn?.isConnected) clock.btn.textContent = `${mmss(n)} left. Tap to stop`;
}
function timeUp() {
  const c = clock; endClock(); stayOn();
  ringing = { name: c.name, end: c.end, sets: 0, later: [] };
  $('#alarmname').textContent = c.name; agoText(); if (!alarm.open) alarm.showModal(); $('#alarm .btn').focus();
  say(`Time's up for ${c.name}`); if (document.hidden) { background(); tell(`Time's up: ${c.name}`, { body: 'Check your food. Tap to stop the timer.', renotify: true, requireInteraction: true, vibrate: [400, 500, 400, 500, 400] }); }
  ringSet(); ringing.again = setInterval(() => { agoText(); if (ringing.sets < 10) ringSet(); }, 60000);
}
// Three rings, a pause just as long, and again, three times over. Then once a minute until someone taps OK, for up to ten minutes.
function ringSet() {
  const r = ringing; r.sets++; r.later = [];
  for (let k = 0; k < 3; k++) { r.later.push(setTimeout(() => navigator.vibrate?.([400, 500, 400, 500, 400]), k * 5400)); for (let i = 0; i < 3; i++) r.later.push(setTimeout(() => { if (!document.hidden) ding(true); }, k * 5400 + i * 900)); }
  if (r.sets >= 10) r.later.push(setTimeout(() => { quiet(); letGo(); }, 14000));
}
const agoText = () => { const m = Math.floor((Date.now() - ringing.end) / 60000), h = Math.floor(m / 60); $('#alarmago').textContent = m < 1 ? 'Check your food.' : `It ended ${h ? `${h} ${h === 1 ? 'hour' : 'hours'}` : `${m} ${m === 1 ? 'minute' : 'minutes'}`} ago. Check your food, and check that the stove or oven is off.`; };
function endClock() { clearInterval(clock.tick); const b = clock.btn; clock = null; if (b?.isConnected) b.textContent = `Start ${spell(+b.dataset.sec)} timer`; store.set('clock', null); $('#timer').innerHTML = ''; paintNote(); const c = $('#clockline'); if (c) c.hidden = true; }
function stopTimer() {
  if (ringing) { clearInterval(ringing.again); ringing.later.forEach(clearTimeout); ringing = null; navigator.vibrate?.(0); if (alarm.open) alarm.close(); }
  if (clock) endClock(); store.set('clock', null); quiet(); letGo(); untell();
}
alarm.addEventListener('close', () => { if (ringing) stopTimer(); });

// While another app is in front: a faint sound keeps this one awake, and the ring is a sound file that repeats by itself.
let bg = null; const tunes = {};
function tune(kind) {
  if (tunes[kind]) return tunes[kind];
  const rate = 8000, n = rate * (kind === 'ring' ? 60 : 10), v = new DataView(new ArrayBuffer(44 + n * 2)), put = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const t = i / rate; let y = .0012 * Math.sin(2 * Math.PI * 40 * t);
    if (kind === 'ring' && t < 14) for (const [hz, at] of [[880, 0], [1320, .12]]) { const u = (t % 5.4) % .9 - at; if (t % 5.4 < 2.7 && u >= 0 && u < .6) y += .45 * Math.sin(2 * Math.PI * hz * u) * Math.exp(-u * 9); }
    v.setInt16(44 + i * 2, Math.round(y * 32767), true);
  }
  return tunes[kind] = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
}
function background() {
  if (!clock && !ringing) return;
  bg ||= new Audio(); bg.loop = true; const src = tune(ringing ? 'ring' : 'hush'); if (bg.src !== src) bg.src = src; bg.play().catch(() => { /* the notification still shows */ });
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: ringing ? `Time's up: ${ringing.name}` : `${clock.name} timer`, artist: ringing ? 'Open Food Roulette to stop it' : `Rings at ${atTime(clock.end)}. Don't close the app.` });
}
function quiet() { if (!bg) return; bg.pause(); if ('mediaSession' in navigator) navigator.mediaSession.metadata = null; }
document.addEventListener('visibilitychange', () => { if (!clock && !ringing) return; if (document.hidden) return background(); quiet(); stayOn(); if (clock) tickTimer(); else agoText(); });
addEventListener('beforeunload', e => { if (clock && !updating) e.preventDefault(); }); // asks before a browser tab is closed
function tell(t, o) { if (!('Notification' in window) || Notification.permission !== 'granted' || !reg) return; reg.showNotification(t, { icon: 'icon-192.png', tag: 'timer', ...o }).catch(() => {}); }
const tellRunning = () => tell(`${clock.name} timer`, { body: `Rings at ${atTime(clock.end)}. Don't close Food Roulette, or it can't ring.`, silent: true });
const untell = () => reg?.getNotifications?.({ tag: 'timer' }).then(l => l.forEach(x => x.close())).catch(() => {});
const clockLine = n => { const c = $('#clockline'); if (c) { c.hidden = clock.btn?.isConnected; c.textContent = `${clock.name} timer: ${mmss(n)} left. Keep this app open.`; } };
function tieClock() { if (!clock) return; clock.btn = [...sheet.querySelectorAll('.timer')].find(b => b.dataset.key === clock.key) || null; tickTimer(); paintNote(); }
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
let tab = 'spin', landed = null, seenNow = [], spins = 0, spinning = false, angle = 0, period = 'all', show = 'all', seek = '';
const title = (t, talk) => talk ? `<div class="hd"><h1 tabindex="-1" data-safe>${t}</h1>${speakBtn()}</div>` : `<h1 tabindex="-1" data-safe>${t}</h1>`;
const topBtn = (act, name, ico, more = '') => `<button ${more} data-do="${act}" aria-label="${name}">${ico}</button>`;
function draw(focus) {
  if (tab === 'spin') trail.length = 0; Back.need(depth());
  applyLook(); document.documentElement.dataset.tab = tab;
  const n = D.shop.length, bad = D.foods.filter(f => inStock(f) && tooOld(f)).length, here = tab === 'picks' || tab === 'settings' ? 'more' : tab;
  const flag = { shop: n && [`, ${n} ${n === 1 ? 'item' : 'items'} to buy`, 'has', '<i></i>'], foods: bad && [`, ${bad} old ${bad === 1 ? 'leftover' : 'leftovers'} to throw out`, 'has yuck', '<i>!</i>'] };
  app.innerHTML = `<header class="top" data-safe><b>Food Roulette</b><span class="tools">${topBtn('sound', 'Sound', `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.note}${D.settings.sound ? '' : 'M3 3l18 18'}"/></svg>`, `id="sound" aria-pressed="${D.settings.sound}"`)}${topBtn('feedback', 'Feedback', icon('feedback'))}${topBtn('help', 'Help', icon('help'), `data-id="${tab}"`)}</span></header>
  ${canSave ? '' : '<p class="banner">This browser isn\'t letting the app save. Your foods will be gone when you close it.</p>'}
  <main class="${tab}${landed && tab === 'spin' ? ' landed' : ''}">${SCREENS[tab]()}</main>
  <nav class="tabs" data-safe aria-label="Main menu">${TABS.map(([k, t, ico]) => { const x = flag[k] || null, menu = k === 'add' || k === 'more'; return `<button data-do="${menu ? k + 'sheet' : 'tab'}" data-id="${k}" class="${k === 'add' ? 'add ' : ''}${x ? x[1] : ''}" ${k === here ? 'aria-current="page"' : ''} ${menu ? 'aria-haspopup="dialog"' : ''}><span class="pill">${icon(ico || k)}${x ? x[2].replace('<i', '<i aria-hidden="true"') : ''}</span><span>${t}</span>${x ? `<span class="sr">${x[0]}</span>` : ''}</button>`; }).join('')}</nav>`;
  if (focus) (app.querySelector(focus) || app.querySelector('h1'))?.focus({ preventScroll: true });
}
// The phone's Back button. Spin is the first screen. trail holds the screens passed on the way to this one.
const trail = [];
const depth = () => tab === 'spin' ? (landed || spinning ? 2 : 1) : 2 + trail.length;
function stepBack() {
  if (tab === 'spin' && !landed) return false;
  hush(); if (tab === 'spin') landed = null; else { tab = trail.pop() || 'spin'; landed = null; seek = ''; }
  lastTap = 'h1'; draw('h1'); scrollTo(0, 0); return true;
}
function goBack() {
  if (spinning) { spin.reveal?.(); return true; }
  if (Back.dirty(app)) { Back.ask(stepBack); return true; }
  return stepBack();
}
const go = t => { if (spinning) return; if (t !== tab) { const i = trail.indexOf(t); if (i >= 0) trail.length = i; else if (tab !== 'spin') trail.push(tab); } tab = t; seek = ''; landed = null; lastTap = 'h1'; close(); draw('h1'); scrollTo(0, 0); maybeTour(); };

// One even slice for each food that can come up, with nothing written on it. The food is a surprise until it lands.
const pt = (a, r) => { const x = (a - 90) * Math.PI / 180; return (r * Math.cos(x)).toFixed(2) + ' ' + (r * Math.sin(x)).toFixed(2); };
const GRAYS = ['#000000', '#ffffff', '#8a8a8a', '#3d3d3d', '#d0d0d0', '#666666'];
// The last slice sits beside the first, so it takes another color when the two would match.
const sliceColor = (c, i, n) => c[i === n - 1 && i && i % c.length === 0 ? (c.length > 3 ? 2 : 1) : i % c.length];
function wheel() {
  const colors = D.settings.contrast ? GRAYS : LOOKS[D.settings.look][1], n = wheelFoods().length, size = 360 / n, edge = Math.max(.15, Math.min(1.5, size * .06)).toFixed(2);
  const parts = n < 2 ? `<circle r="100" fill="${n ? colors[0] : 'var(--band)'}"/>` : Array.from({ length: n }, (_, i) => `<path d="M0 0L${pt(i * size - size / 2, 100)}A100 100 0 0 1 ${pt(i * size + size / 2, 100)}Z" fill="${sliceColor(colors, i, n)}" stroke="var(--rim)" stroke-width="${edge}"/>`).join('');
  return `<div class="wheelbox" data-safe ${!landed && !spinning && wheelFoods().length ? 'data-do="spin"' : ''}><svg viewBox="-112 -118 224 232" aria-hidden="true"><circle r="110" fill="var(--rim)"/><g id="disc" style="transform:rotate(${angle}deg)">${parts}</g>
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
const MOTION = { phone: 'System', full: 'Full spin', gentle: 'Gentle spin', off: 'Off: just show the food' };
const swatch = k => { const c = LOOKS[k][1], n = c.length > 3 ? c : [...c, ...c, ...c]; return `<i class="swatch" style="background:conic-gradient(${n.map((x, i) => `${x} ${i * 360 / n.length}deg ${(i + 1) * 360 / n.length}deg`).join(',')})"></i>`; };
const themePick = p => `<fieldset><legend>Color theme</legend><div class="looks">${radios(p + 'look', Object.fromEntries(Object.keys(LOOKS).map(k => [k, swatch(k) + LOOKS[k][0]])), D.settings.look)}</div></fieldset><fieldset><legend>Light or dark</legend>${seg(p + 'mode', { phone: 'System', light: 'Light', dark: 'Dark' }, D.settings.mode)}</fieldset>`;
const textPick = p => `<fieldset><legend>Text size</legend>${seg(p + 'text', TEXTS, D.settings.text)}</fieldset><fieldset><legend>Lettering</legend>${seg(p + 'font', { plain: 'Standard', atkinson: 'Atkinson', lexend: 'Lexend' }, D.settings.font)}<span class="hint">Atkinson is made for low vision. Lexend is made for easier reading.</span></fieldset>`;
const pickRow = (name, sub, main, dots, cls = '') => `<li ${cls ? `class="${cls}"` : ''}><div class="who">${name}<p>${sub}</p></div>${main}${dots}</li>`;
const dotsBtn = (act, id, name) => `<button class="dots" data-do="${act}" data-id="${id}" aria-haspopup="dialog" aria-label="More for ${esc(name)}">${icon('dots')}</button>`;
const SCREENS = {
  spin() {
    const list = wheelFoods(), off = skipped().filter(id => byId(id) && ready(byId(id))).length;
    if (landed) {
      const f = landed, usual = usualFood();
      return `<div class="hero">${speakBtn()}${wheel()}<div><p class="num">The wheel picked</p><h1 tabindex="-1" class="result">${esc(f.name)}</h1><p>${metaOf(f)}</p><p>${pickedText(f.name)}</p></div>
      <button data-safe class="btn main big" data-do="eat" data-id="${f.id}">Eat this</button><div class="pair"><button data-safe class="btn" data-do="spin">Spin again</button><button data-safe class="btn" data-do="nottoday" data-id="${f.id}">Not today</button></div>
      <div class="links"><button class="link" data-safe data-do="how" data-id="${f.id}">See how to make it</button>${spins > 3 && usual && usual !== f ? `<button class="link" data-do="usual">My usual: ${esc(usual.name)}</button>` : ''}</div></div>`;
    }
    const mine = usualFood(), some = D.foods.some(ready), why = some ? 'Nothing fits right now. Foods may be filtered out or set to Not today.' : D.foods.length ? 'Everything is out, paused or too old.' : 'Add a few foods, and the wheel will pick for you.';
    return `<div class="hero">${hasSamples() && !D.seen.exnote ? '<div class="once"><p>These are <b>example foods</b> to try.</p><button data-safe class="btn" data-do="clearsamples">Remove</button><button data-safe class="btn" data-do="keepsamples">Keep</button></div>' : ''}<div class="hrow"><i></i>${title(list.length ? 'What should I eat?' : 'The wheel is empty')}${speakBtn()}</div>${wheel()}
      ${list.length ? '<button data-safe class="btn main big" data-do="spin">Spin</button>' : `<p>${why}</p>${some ? '<button data-safe class="btn main big" data-do="clearfilters">Put everything back</button>' : '<button data-safe class="btn main big" data-do="addsheet">Add food</button>'}`}
      <div class="chiprow"><button class="chip" data-safe data-do="filtersheet" aria-haspopup="dialog"><span class="sr">Choose from: </span>${filterText()}${off ? `, ${off} off today` : ''}${icon('down')}</button>${mine ? `<button class="usual" data-do="usual" aria-haspopup="dialog"><span><span data-safe>My usual:</span> ${esc(mine.name)}</span></button>` : ''}</div></div>`;
  },
  foods() {
    const KINDS = { all: 'All', leftover: 'Leftovers', food: 'Other food', out: 'Out or paused' };
    const q = same(seek), list = D.foods.filter(f => !q || same(f.name + ' ' + (f.brand || '')).includes(q)).filter(f => show === 'all' || (show === 'out' ? !ready(f) : f.kind === show)).sort((a, b) => (tooOld(b) - tooOld(a)) || (ready(b) - ready(a)) || (left(b) - left(a)) || (left(a) && left(b) ? (a.made < b.made ? -1 : 1) : a.name.localeCompare(b.name)));
    const sub = f => tooOld(f) ? ageText(f) : [f.qty === 0 ? 'Out' : f.paused ? 'Paused' : '', ageText(f), shortTime(f), f.qty ? f.qty + ' left' : ''].filter(Boolean).join(' · ') || 'Ready to eat';
    return `<div class="bar2">${title('Foods', true)}${D.foods.length ? `<select id="show" class="pick" aria-label="Show">${Object.entries(KINDS).map(([k, t]) => `<option value="${k}" ${k === show ? 'selected' : ''}>Show: ${t}</option>`).join('')}</select>` : ''}</div>
    ${D.foods.length > 5 || seek ? `<label class="sr" for="seek">Search your foods</label><input id="seek" type="search" autocomplete="off" placeholder="Search your foods" value="${esc(seek)}">` : ''}
    ${list.length ? `<ul class="ledger rows">${list.map(f => pickRow(`<h2>${esc(f.name)}</h2>`, sub(f), tooOld(f) && inStock(f) ? btn('toss', f, 'Throw out', 'main') : ready(f) ? btn('eat', f, 'Eat') : f.qty === 0 ? btn('restock', f, 'Add more') : btn('unpause', f, 'Put back'), dotsBtn('foodmenu', f.id, f.name), inStock(f) && tooOld(f) ? 'yuck' : '')).join('')}</ul>`
    : `<p class="empty">${seek ? 'No food matches that.' : D.foods.length ? 'Nothing here right now.' : 'No foods yet. Tap Add to scan a package or type in what you have.'}</p>`}`;
  },
  shop() {
    const q = same(seek), rows = D.shop.filter(x => !q || same(x.name).includes(q));
    return `<div class="bar2">${title('Shopping', true)}${D.shop.length ? '<button class="link" data-do="copyshop">Send the list</button>' : ''}</div>
    <form id="shopform" class="inline"><label class="sr" for="need">Add something to buy</label><input id="need" name="need" maxlength="60" autocomplete="off" placeholder="Add something to buy" required><button data-safe class="btn main" type="submit">Add</button></form>
    ${D.shop.length > 1 && !seek ? '<button data-safe class="btn" data-do="boughtall">Bought everything</button>' : ''}
    ${D.shop.length > 5 || seek ? `<label class="sr" for="seek">Search your shopping list</label><input id="seek" type="search" autocomplete="off" placeholder="Search your list" value="${esc(seek)}">` : ''}
    ${rows.length ? `<ul class="ledger rows">${rows.map(x => pickRow(`<h2>${esc(x.name)}</h2>`, byId(x.foodId)?.qty === 0 ? 'Ran out' : 'Added by you', `<button data-safe class="btn" data-do="bought" data-id="${x.id}" aria-label="Bought it: ${esc(x.name)}">Bought it</button>`, dotsBtn('shopmenu', x.id, x.name))).join('')}</ul>`
    : `<p class="empty">${seek ? 'Nothing on the list matches that.' : `Nothing to buy. ${D.settings.runOut === 'ask' ? 'When a food runs out, the app asks if you want it here.' : D.settings.runOut === 'auto' ? 'When a food runs out, it shows up here.' : ''}`}</p>`}`;
  },
  picks() {
    const from = period === 'all' ? 0 : Date.now() - period * 864e5, list = D.picks.filter(p => new Date(p.at) >= from), g = {};
    list.forEach(p => { const k = same(p.name); (g[k] ||= { name: p.name, n: 0, last: '' }).n++; if (p.at > g[k].last) { g[k].last = p.at; g[k].name = p.name; } });
    const top = Object.values(g).sort((a, b) => b.n - a.n || (a.last < b.last ? 1 : -1)), most = top[0]?.n || 1;
    return `<div class="bar2">${title('My picks', true)}${D.picks.length ? `<select id="period" class="pick" aria-label="Show">${[['all', 'All time'], ['30', 'Last 30 days'], ['7', 'Last 7 days']].map(([v, t]) => `<option value="${v}" ${v === period ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}</div>
    ${D.picks.length ? `${top.length ? `<ol class="ledger rows" id="top">${top.map(t => `<li><div class="who"><h2>${esc(t.name)}</h2><div class="bar" style="width:${100 * t.n / most}%"></div></div><p class="much"><b>${t.n} ${t.n === 1 ? 'time' : 'times'}</b><br><span class="soft small">${day(iso(new Date(t.last)))}</span></p></li>`).join('')}</ol>` : '<p class="empty">No picks in this time.</p>'}${list.length ? '<button data-safe class="btn" data-do="history">See every pick</button>' : ''}`
    : '<p class="empty">Each time you choose a food, it\'s counted here. Over time you\'ll see what you really like.</p>'}`;
  },
  settings() {
    return `${title('Settings', true)}<div class="lines">${Object.entries(SET).map(([k, x]) => line(x.icon, x.name, 'set', k, x.now())).join('')}</div>`;
  }
};
const check = (k, t, h) => `<label class="check"><input type="checkbox" data-set="${k}" ${D.settings[k] ? 'checked' : ''}><span>${t}${h ? `<span class="hint">${h}</span>` : ''}</span></label>`;
// Each setting opens in its own panel. now() is the short answer shown beside its name.
const SET = {
  look: { icon: 'star', name: 'Colors', now: () => LOOKS[D.settings.look][0], html: () => themePick('set-') + check('contrast', 'High contrast', 'Black, white and strong outlines. The wheel turns black, white and gray.') },
  text: { icon: 'pen', name: 'Text', now: () => TEXTS[D.settings.text], html: () => textPick('set-') },
  sound: { icon: 'note', name: 'Sound and motion', now: () => D.settings.sound ? 'Sound on' : 'Sound off', html: () => `${check('sound', 'Sound', 'Clicks and a ding when you spin. Kitchen timers always ring.')}<fieldset><legend>Wheel motion</legend>${radios('set-motion', MOTION, D.settings.motion)}</fieldset>` },
  left: { icon: 'box', name: 'Leftovers', now: () => D.settings.days + (D.settings.days === 1 ? ' day' : ' days'), html: () => `<div><label for="days">Keep leftovers on the wheel for</label><select id="days">${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === D.settings.days ? 'selected' : ''}>${n} ${n === 1 ? 'day' : 'days'}</option>`).join('')}</select><span class="hint">USDA advice is 3 to 4 days in the fridge, so 4 is the most you can set.</span></div>${check('older', 'Older leftovers come up more often', 'So less gets wasted. Every food still gets one even slice.')}` },
  shop: { icon: 'shop', name: 'Shopping list', now: () => RUNOUT[D.settings.runOut], html: () => `<fieldset><legend>When a food runs out</legend>${radios('set-runOut', RUNOUT, D.settings.runOut)}<span class="hint">Leftovers are never added.</span></fieldset>` },
  wake: { icon: 'aloud', name: 'Voice helper', now: () => wakeWord() || 'Not set', html: () => `<p>With a long timer, the app can say the words that set one on your smart speaker or phone. That one rings even if this app is closed.</p>${wakeBox(120, 'Food')}` },
  nut: { icon: 'news', name: 'Nutrition', now: () => D.settings.nutrition ? 'Showing' : 'Hidden', html: () => check('nutrition', 'Show nutrition facts', 'They\'re behind the three dots on a food. They never show on the wheel.') },
  samples: { icon: 'foods', name: 'Examples', now: () => hasSamples() ? 'Loaded' : 'Removed', html: () => `<p>Made-up foods, picks and a shopping item to try the app with. Edit an example to keep it as your own.</p><div class="row"><button data-safe class="btn" data-do="loadsamples">${hasSamples() ? 'Reset the examples' : 'Add examples'}</button>${hasSamples() ? '<button data-safe class="btn" data-do="clearsamples">Remove the examples</button>' : ''}</div>` },
  tour: { icon: 'play', name: 'Setup and walkthroughs', now: () => '', html: () => `<div class="lines">${line('gear', 'Setup wizard', 'wizard')}${Object.keys(TOURS).map(k => line('play', TOURS[k].name, 'tour', k)).join('')}</div>` },
  back: { icon: 'phone', name: 'Backup and erase', now: () => '', html: () => `<p>Your foods and picks are only on this phone. Save a backup now and then, or to move to a new phone. Package photos aren't in the backup, but the directions read from them are.</p><button data-safe class="btn" data-do="backup">Save a backup file</button><div><label for="restore">Restore from a backup file</label><input type="file" id="restore" accept=".json,application/json"></div><h3>Start over</h3><p>Removes every food, pick, list and setting from this phone.</p><button data-safe class="btn danger" data-do="erase">Erase everything</button>` }
};
const setSheet = k => { open(SET[k].name, SET[k].html(), null, 'Done'); sheet.dataset.what = 'Settings, ' + SET[k].name; if (k !== 'wake') allSafe(); };
const moreSheet = () => open('More', `<div class="lines">${line('star', 'My picks', 'tab', 'picks')}${line('gear', 'Settings', 'tab', 'settings')}${line('play', 'Walkthrough', 'tour', 'all')}${line('news', 'What\'s new', 'news', '', 'Version ' + VERSION)}${line('share', 'Share this app', 'share')}${installed() ? '' : line('phone', 'Put it on your phone', 'setup')}${line('feedback', 'Feedback and rating', 'feedback')}${Vote.mark(line('feedback', 'Vote on ideas', 'vote'))}${APP.more ? line('apps', 'More of our apps', 'apps') : ''}${line('info', 'About this app', 'credits')}</div>`);
const addSheet = (good = '') => open('Add food', `${good ? `<p class="good" role="status">${esc(good)}</p>` : ''}<form id="quickform"><div><label for="have">Type what you have</label><input id="have" name="have" maxlength="60" autocomplete="off" required></div><div class="pair"><button data-safe class="btn main" type="submit" value="leftover">Add as leftovers</button><button data-safe class="btn" type="submit" value="food">Add as a food</button></div></form>
  <div class="tiles"><button data-safe class="btn" data-do="scan">${icon('scan')}Scan a barcode</button><button data-safe class="btn" data-do="add" data-id="leftover">${icon('box')}Leftovers from another day</button></div><button class="link" data-do="add" data-id="food">Add a food with more details</button>`);
function filterSheet() {
  const off = skipped().filter(id => byId(id) && ready(byId(id))).length;
  open('Choose from', `<fieldset><legend>What for?</legend>${seg('f-when', { any: 'Anything', meal: 'Meal', snack: 'Snack' }, filter.when)}</fieldset><fieldset><legend>How much effort?</legend>${seg('f-effort', { any: 'Any', quick: SHORT.quick, ready: 'No cooking' }, filter.effort)}</fieldset><p id="fits" role="status">${fitText()}</p>${off ? `<button data-safe class="btn" data-do="unskip">Bring back ${off} set to Not today</button>` : ''}`, null, 'Done');
}
const fitText = () => { const n = wheelFoods().length; return `${n} ${n === 1 ? 'food' : 'foods'} on the wheel`; };
function shopMenu(x) { open(x.name, `<div class="lines">${line('check', 'Bought it', 'bought', x.id)}${line('trash', 'Remove from the list', 'unshop', x.id)}</div>`); }
function historySheet() {
  const from = period === 'all' ? 0 : Date.now() - period * 864e5, list = D.picks.filter(p => new Date(p.at) >= from).sort((a, b) => a.at < b.at ? 1 : -1);
  open('Every pick, newest first', list.length ? `<ul class="ledger rows">${list.slice(0, 200).map(p => pickRow(`<h3>${esc(p.name)}</h3>`, when(p.at), `<button data-safe class="btn" data-do="unpick" data-id="${esc(p.id)}" aria-label="Remove ${esc(p.name)} from ${when(p.at)}">Remove</button>`, '')).join('')}</ul>` : '<p>No picks in this time.</p>');
}
const btn = (d, f, t, cls = '') => `<button data-safe class="btn ${cls}" data-do="${d}" data-id="${f.id}" aria-label="${t}: ${esc(f.name)}">${t}</button>`;
const when = at => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
// The food marked as the usual one. Until there is one, it's the food picked most, once it has been picked twice. A usual food that's out, paused or off today isn't offered.
function usualFood() {
  const ok = f => ready(f) && !skipped().includes(f.id), mine = D.foods.find(f => f.usual); if (mine) return ok(mine) ? mine : undefined;
  return D.foods.filter(ok).map(f => [f, picksOf(f.name).length]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1])[0]?.[0];
}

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
  open('Want to see the wheel spin?', '<p>Your phone is set to show less motion, which Battery Saver can also do. You decide for this app, and you can change it in Settings.</p><button data-safe class="btn main big" data-do="motion" data-id="full">Yes, spin it</button><button data-safe class="btn big" data-do="motion" data-id="gentle">Yes, but gently</button><button data-safe class="btn big" data-do="motion" data-id="off">No, just show the food</button>', null, 'Go back');
}
function spin() {
  if (spinning) return;
  if (D.settings.motion === 'phone' && calmPhone()) return askMotion();
  const c = choose();
  if (!c) { landed = null; draw('h1'); return; }
  landed = null; tab = 'spin'; spins++; $('#toast').textContent = ''; seenNow.push(c.f.id);
  const on = wheelFoods(), size = 360 / on.length; // land inside this food's own slice, clear of its edges
  const target = 360 - on.indexOf(c.f) * size + (Math.random() - .5) * Math.min(size * .6, 40), how = motionNow();
  const reveal = () => {
    if (!spinning) return;
    clearTimeout(spin.t);
    spinning = false; angle = target; landed = c.f; draw('h1'); scrollTo(0, 0);
    say(`The wheel picked ${c.f.name}. ${pickedText(c.f.name)}`); if (c.around) toast('You\'ve seen them all, so it\'s starting over.');
  };
  spinning = true;
  if (how === 'off') { reveal(); return ding(); }
  angle = angle % 360; draw();
  // The big button stays put but does nothing, so a double tap can't skip the spin.
  app.querySelector('.hero').innerHTML = `${title('Spinning…')}${wheel()}<button data-safe class="btn main big" disabled>Here it goes…</button><p><button class="link" data-do="skipspin">Skip to the answer</button></p>`;
  app.querySelector('.hero').classList.add('going', how); app.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0); say('Spinning');
  spin.reveal = () => { ding(); reveal(); };
  const turns = how === 'gentle' ? 1 : 7, time = how === 'gentle' ? 3500 : 4600, end = target + 360 * turns;
  $('#disc').animate([{ transform: `rotate(${angle}deg)` }, { transform: `rotate(${end}deg)` }], { duration: time, easing: how === 'gentle' ? 'cubic-bezier(.35,.1,.25,1)' : 'cubic-bezier(.12,.62,.12,1)', fill: 'forwards' });
  if (how === 'full') { $('#pointer').animate([0, 1, 0].map(k => ({ transform: `rotate(${k * -14}deg)` })), { duration: 170, iterations: 19 }); ticks(); }
  clearTimeout(spin.t);
  spin.t = setTimeout(() => { // stop on the slice for a moment, then show the food
    if (!spinning) return;
    const hero = app.querySelector('.hero'); hero.classList.remove('going'); hero.classList.add('stopped');
    hero.querySelector('h1').textContent = 'It stopped!'; hero.querySelector('.btn.main').textContent = 'And it\'s…'; ding();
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
// A picture for feedback covers every word and photo, except parts marked data-safe. Mark only words the app wrote itself, never anything people type.
// SAFE: pop-ups with nothing personal in them. PLAIN: only the title is safe to show.
const SAFE = new Set(['More', 'Choose from', 'Want to see the wheel spin?', 'Help', 'What\'s new', 'About this app', 'Put it on your phone', 'Share this app', 'Restore this backup?', 'Remove the examples?', 'Erase everything?', 'Scan a barcode', 'Looking it up…', 'Use the app\'s directions?']);
const PLAIN = new Set(['Vote on ideas', 'Add food', 'Add a food', 'Add leftovers', 'Bought everything', 'Every pick, newest first', 'Snap the directions', 'Snap the nutrition label', 'Pick up where you left off', 'Reading the photo…', 'The photo wasn\'t read', 'Check the directions', 'Paste or type directions', 'Check the steps', 'Check the numbers', 'Nutrition']);
const allSafe = () => sheet.setAttribute('data-safe', '');
let submit = null, onClose = null;
function open(t, html, onSubmit, closeText = 'Close', size = '') {
  hush(); sheet.className = size; sheet.toggleAttribute('data-safe', SAFE.has(t)); sheet.dataset.what = SAFE.has(t) || PLAIN.has(t) ? t : 'One food';
  sheet.innerHTML = `<div class="shead"><h2 id="sheet-title" tabindex="-1" ${PLAIN.has(t) ? 'data-safe' : ''}>${esc(t)}</h2>${speakBtn()}${talkBtn()}</div>${html}<div class="foot" data-safe>${closeText ? `<button data-safe class="btn" type="button" data-do="close">${closeText}</button>` : ''}</div>`;
  const form = sheet.querySelector('form'), main = form?.querySelector('.btn.main.big[type=submit]') || sheet.querySelector(':scope > .btn[data-foot]');
  if (main) { if (form?.contains(main)) { form.id ||= 'sheetform'; main.setAttribute('form', form.id); } main.classList.remove('big'); sheet.querySelector('.foot').append(main); }
  submit = onSubmit || null;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
}
const close = () => { if (sheet.open) sheet.close(); };
Vote.host({ open: (t, html) => open(t, html), toast });
let lastTap = null;
sheet.addEventListener('close', () => { if (sheet.open) return; /* already showing the next thing */ hush(); stopCamera(); endSnap(); endPaste(); sheet.innerHTML = ''; submit = null; const f = onClose; onClose = null; f?.();
  if (lastTap && !tour.open) (app.querySelector(lastTap) || app.querySelector('h1'))?.focus({ preventScroll: true }); });
const ask = (t, text, yes, go, cls = 'main', no = 'Go back') => open(t, `<form><p>${text}</p><button data-safe class="btn ${cls} big" type="submit">${yes}</button></form>`, () => { close(); go(); }, no);

function eatSheet(f) {
  open(`Have ${f.name}?`, `<form><p style="font-size:1.15rem"><b>${pickedText(f.name)}</b></p>${f.qty === null ? '' : `<p>${f.qty} left now. This uses one.</p>`}<button data-safe class="btn main big" type="submit">Yes, I'm having this</button></form>`, () => {
    const before = f.qty, pick = { id: newId(), sample: !!f.sample, foodId: f.id, name: f.name, at: new Date().toISOString() };
    D.picks.push(pick); if (f.qty !== null) f.qty = Math.max(0, f.qty - 1);
    const was = f.wasUncounted, list = { on: false };
    save(); landed = null; spins = 0; seenNow = [];
    const n = picksOf(f.name).length;
    doneSheet.undo = () => { D.picks = D.picks.filter(p => p !== pick && p.id !== pick.id); const x = byId(f.id); if (x) { x.qty = before; if (was === undefined) delete x.wasUncounted; } if (list.on) D.shop = D.shop.filter(s => s.foodId !== f.id); save(); close(); draw('h1'); toast('Undone.'); };
    doneSheet.list = list; doneSheet.n = n;
    if (f.qty === 0) askShop(f, on => { list.on = on; doneSheet(f, n, on); }); else doneSheet(f, n, false);
  }, 'Go back');
}
// A food just ran out. Asks once, or does what Settings says, then carries on with whether it went on the list.
function askShop(f, then) {
  const mode = D.settings.runOut;
  if (left(f) || mode === 'off' || D.shop.some(x => same(x.name) === same(f.name))) return then(false);
  const add = () => { const on = toShop(f); save(); return on; };
  if (mode === 'auto') return then(add());
  open(`That was the last of the ${f.name}`, '<p style="font-size:1.15rem"><b>Add it to your shopping list?</b></p><button data-safe class="btn main big" type="button" data-do="shopyes">Yes, add it</button><button data-safe class="btn big" type="button" data-do="shopno">No thanks</button>', null, '');
  const answer = yes => { onClose = null; then(yes && add()); }; askShop.answer = answer; onClose = () => answer(false);
}
function doneSheet(f, n, listed) {
  lastTap = null; stepAt = 0;
  open(`${f.name} it is`, `<p><b>Picked ${times(n)} so far.</b> ${f.qty === null ? '' : f.qty ? `${f.qty} left.` : `That was the last one.${listed ? ' It\'s on your shopping list.' : ''}`} <button class="link inline" data-do="undoeat">Undo</button>${f.qty === null ? ` <button class="link inline" data-do="lastone" data-id="${f.id}">That was the last of it</button>` : ''}</p>
  <div id="how" data-id="${f.id}">${howHtml(f)}</div>`, null, 'Close', 'tall');
  onClose = () => draw('h1');
}

const stepper = (id, label, n, hint = '') => `<div><label for="${id}">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</label><div class="stepper"><button type="button" class="btn" data-do="less" data-id="${id}" aria-label="One less">−</button><input id="${id}" name="${id}" type="number" inputmode="numeric" min="0" max="99" value="${n}"><button type="button" class="btn" data-do="more" data-id="${id}" aria-label="One more">+</button></div></div>`;
function foodSheet(f, kind = f?.kind || 'food', pre = {}) {
  const x = f || { name: '', brand: '', qty: kind === 'leftover' ? 2 : 1, effort: guessEffort(pre.name || '', kind), when: 'any', steps: [], made: iso(), where: 'fridge', ...pre }, lo = kind === 'leftover';
  open(f ? 'Edit ' + f.name : lo ? 'Add leftovers' : 'Add a food', `<form data-safe>${pre.message ? `<p class="${pre.found ? '' : 'banner'}" id="lookup">${esc(pre.message)}</p>` : ''}
  <div><label for="name">What is it?</label><input id="name" name="name" value="${esc(x.name)}" maxlength="60" autocomplete="off" required></div>
  ${lo ? `<div class="two">${stepper('qty', 'Portions', x.qty ?? 1)}<div><label for="made">Made on</label><input id="made" name="made" type="date" value="${x.made}" max="${iso()}" required></div></div><fieldset><legend>Where is it?</legend>${seg('where', { fridge: 'Fridge', freezer: 'Freezer' }, x.where || 'fridge')}<span class="hint">When you thaw it, change this to Fridge and set the date to that day.</span></fieldset>`
    : `${stepper('qty', 'How many times could you eat it?', x.qty ?? 1)}<label class="check"><input type="checkbox" name="uncounted" ${x.qty === null ? 'checked' : ''}><span>Don't count this one<span class="hint">For things like cereal. You'll tap Ran out instead.</span></span></label>`}
  <fieldset><legend>How much effort is it?</legend>${seg('effort', SHORT, x.effort)}</fieldset>
  <details><summary>More choices</summary><div class="in"><fieldset><legend>Good for</legend>${seg('when', { any: 'Either', meal: 'Meal', snack: 'Snack' }, x.when)}</fieldset>
  <div><label for="guide">Directions to use <span class="hint">Change this if the app guesses wrong.</span></label><select id="guide" name="guide"><option value="">Match the name for me</option>${GUIDES.filter(g => g.kind === kind).map(g => `<option value="${g.key}" ${g.key === x.guide ? 'selected' : ''}>${g.name}</option>`).join('')}</select></div>
  <div><label for="steps">Your own steps <span class="hint">One on each line. Leave empty to use the app's directions. A step that says 3 minutes gets a timer.</span></label><textarea id="steps" name="steps" maxlength="2000">${esc(x.steps.join('\n'))}</textarea><button data-safe class="btn" type="button" data-do="fillsteps" data-id="${kind}" style="margin-top:.5rem">Copy the app's directions here to edit</button></div>
  ${f ? `<label class="check"><input type="checkbox" name="paused" ${f.paused ? 'checked' : ''}><span>Pause: keep it, but off the wheel</span></label>` : ''}</div></details>
  <p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button>${pre.code ? '<button data-safe class="btn" type="submit" value="again">Save and scan another</button>' : ''}
  ${f ? '<button data-safe class="btn danger" type="button" data-do="remove" data-id="' + f.id + '">Remove this food</button>' : ''}</form>`, (d, form, again) => {
    const name = d.get('name').trim(), qty = d.get('uncounted') ? null : +d.get('qty');
    if (!name) throw 'Type a name first.';
    if (qty !== null && (!Number.isInteger(qty) || qty < (f ? 0 : 1) || qty > 99)) throw `Use a whole number from ${f ? 0 : 1} to 99.`;
    if (lo && d.get('made') > iso()) throw 'That date hasn\'t happened yet.';
    const n = { name, qty, effort: d.get('effort'), when: d.get('when'), steps: ownSteps(d.get('steps')).slice(0, 15), guide: d.get('guide') || '' };
    if (lo) { n.made = d.get('made'); n.where = d.get('where'); }
    n.stepsFrom = n.steps.length && (f ? f.stepsFrom : FROM(pre)) || ''; let made = null;
    if (f) { if (name !== f.name) D.picks.forEach(p => { if (p.foodId === f.id) p.name = name; }); Object.assign(f, n, { paused: !!d.get('paused'), sample: false }); }
    else {
      const twin = !lo && D.foods.find(y => !left(y) && same(y.name) === same(name) && (!y.code || !pre.code || y.code === pre.code));
      if (twin) made = twin, Object.assign(twin, n, { nut: pre.nut || twin.nut || null, pkg: pre.pkg || twin.pkg || null, steps: n.steps.length ? n.steps : twin.steps, stepsFrom: n.steps.length ? n.stepsFrom : twin.stepsFrom || '',  qty: qty === null || twin.qty === null ? null : Math.min(99, twin.qty + qty), code: twin.code || pre.code, maker: pre.maker || twin.maker || '', noDirs: !!pre.noDirs, paused: false, sample: false });
      else D.foods.push(made = { id: newId(), kind, nut: pre.nut || null, pkg: pre.pkg || null, brand: x.brand || '', maker: pre.maker || '', noDirs: !!pre.noDirs, code: pre.code || '', paused: false, ...n });
      if (!lo) D.shop = D.shop.filter(s => same(s.name) !== same(name));
    }
    landed = null; if (made) remember(made); save(); draw(); if (again) { toast(name + ' saved.'); scanSheet(); } else if (made && pre.code && !['package', 'web'].includes(FROM(made))) { addedSheet(made); toast(name + ' saved.'); } else { close(); toast(name + ' saved.'); }
  }, 'Cancel');
}
function restockSheet(f, shopId) {
  open('Add more ' + f.name, `<form>${stepper('qty', 'How many did you get?', 1, f.qty === null ? '' : `You have ${f.qty} now.`)}<p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Add</button>${shopId ? '' : '<button data-safe class="btn" type="submit" value="again">Add and scan another</button>'}</form>`, (d, form, again) => {
    const n = +d.get('qty'); if (!Number.isInteger(n) || n < 1 || n > 99) throw 'Use a whole number from 1 to 99.';
    if (f.qty !== null) f.qty = Math.min(99, f.qty + n); f.paused = false;
    if (left(f)) f.made = iso();
    D.shop = D.shop.filter(s => s.id !== shopId && s.foodId !== f.id && same(s.name) !== same(f.name)); landed = null; save(); draw();
    if (again) scanSheet(); else close(); toast(`${f.name}: ${amount(f)}.`);
  }, 'Cancel');
}

const foodOf = s => byId(s.foodId) || D.foods.find(x => !left(x) && same(x.name) === same(s.name));
// The whole shopping list at once: how many of each, then back on the wheel. Anything left at 0 stays on the list.
function boughtAllSheet() {
  const all = D.shop.map(s => ({ s, f: foodOf(s) })), loose = f => f && (f.qty === null || (f.wasUncounted && f.qty === 0));
  open('Bought everything', `<form><p>Set how many you got of each. Use 0 for anything you didn't get, and it stays on the list.</p>${all.map(({ s, f }, i) => `<div class="got">${loose(f) ? `<label class="check"><input type="checkbox" name="g${i}" checked><span>${esc(s.name)}<span class="hint">Not counted. Untick it if you didn't get it.</span></span></label>` : stepper('n' + i, esc(s.name), 1, f?.qty ? `You have ${f.qty} now.` : '')}${f ? '' : `<label class="check"><input type="checkbox" name="w${i}" checked><span>Put it on the wheel<span class="hint">Untick for things you don't eat, like soap.</span></span></label>`}</div>`).join('')}<p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Add it all</button></form>`, d => {
    const n = all.map(({ f }, i) => loose(f) ? (d.get('g' + i) ? 1 : 0) : d.get('n' + i) === '' ? NaN : +d.get('n' + i)); if (n.some(x => !Number.isInteger(x) || x < 0 || x > 99)) throw 'Use whole numbers from 0 to 99.';
    const done = new Set(); all.forEach(({ s, f }, i) => {
      if (!n[i]) return; done.add(s.id);
      if (loose(f)) { f.qty = null; delete f.wasUncounted; f.paused = false; }
      else if (f) { f.qty = Math.min(99, f.qty + n[i]); f.paused = false; }
      else if (d.get('w' + i)) D.foods.push({ id: newId(), kind: 'food', name: s.name, brand: '', code: '', qty: n[i], effort: guessEffort(s.name, 'food'), when: 'any', steps: [], made: iso(), where: 'fridge', paused: false });
    });
    D.shop = D.shop.filter(s => !done.has(s.id)); landed = null; close(); later('h1');
    toast(done.size ? `${done.size} ${done.size === 1 ? 'thing' : 'things'} bought.${D.shop.length ? ` ${D.shop.length} still on the list.` : ' Your list is empty.'}` : 'Nothing changed.');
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
  open('Scan a barcode', `<div id="cam" data-private><video playsinline muted aria-label="Camera view"></video></div><p id="camsay" role="status">Starting the camera…</p><button data-safe class="btn" type="button" data-do="light" hidden>Light on</button>
  <form><div><label for="code">Or type the numbers under the barcode</label><input id="code" name="code" inputmode="numeric" autocomplete="off" maxlength="16"></div><p class="error" role="alert"></p><button data-safe class="btn" type="submit">Look it up</button></form>`, d => {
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
    ['Leftovers and shopping', `<div><label for="w-days">Keep leftovers on the wheel for</label><select id="w-days" name="days">${[1, 2, 3, 4].map(d => `<option value="${d}" ${d === s.days ? 'selected' : ''}>${d} ${d === 1 ? 'day' : 'days'}</option>`).join('')}</select><span class="hint">After that, the app says to throw them out.</span></div><fieldset><legend>When a food runs out</legend>${radios('runOut', RUNOUT, s.runOut)}<span class="hint">This is for your shopping list.</span></fieldset>`, 'Next'],
    ['Pick your colors', `<p>Tap one to see it. You can change it any time in Settings.</p>${themePick('set-')}`, 'Next'],
    ['Make it comfortable', `${textPick('set-')}<fieldset><legend>Wheel motion</legend>${radios('motion', MOTION, s.motion)}</fieldset><label class="check"><input type="checkbox" name="sound" ${s.sound ? 'checked' : ''}><span>Play sounds when the wheel spins</span></label>`, 'Finish']][n];
  open(P[0], `${bar}<form>${P[1]}<button data-safe class="btn main big" type="submit">${P[2]}</button>${n ? '<button data-safe class="btn" type="button" data-do="wizback">Back</button>' : ''}</form>`, d => {
    if (n === 1) d.getAll('food').forEach(x => { const c = COMMON.find(y => y[0] === x); D.foods.push({ id: newId(), kind: 'food', name: c[0], brand: '', code: '', qty: null, effort: c[1], when: 'any', steps: [], made: iso(), paused: false }); });
    if (n === 2) { s.days = +d.get('days'); s.runOut = d.get('runOut') || 'ask'; }
    if (n === 4) { s.motion = d.get('motion'); s.sound = !!d.get('sound'); }
    save(); if (n < end) return wizard(n + 1);
    close();
  }, n ? 'Finish later' : 'Skip setup');
  allSafe(); sheet.dataset.what = 'Setup';
  onClose = () => { D.seen.wizard = true; save(); tab = 'spin'; draw('h1'); maybeTour(); };
}

/* ---------- Walkthroughs ---------- */
const TOURS = {
  all: { name: 'The whole app', steps: [
    ['h1', 'Can\'t decide what to eat?', 'Let the wheel decide. Every food you have gets one plain slice, so there\'s nothing to weigh up first.', 'spin'],
    ['.hero .btn.main', 'Tap Spin', 'The wheel stops on a slice, then shows you one food you already have. Spin again as often as you like.', 'spin'],
    ['nav [data-id=add]', 'Add food from anywhere', 'Type what you have, like last night\'s dinner, or scan a barcode. It goes on the wheel right away.', 'spin'],
    ['.ledger > :first-child, .empty', 'See what you have', 'Tap Eat to have something without spinning. The three dots hold the rest, like how to make it.', 'foods'],
    ['#shopform', 'Never run out', 'When you eat the last one, the app asks if you want it on your shopping list.', 'shop'],
    ['nav [data-id=more]', 'The rest is under More', 'My picks shows what you like most. Settings has themes, text size and sounds.', 'spin'],
    ['header .tools', 'Help is always here', 'The question mark has Help. The speech bubble is for feedback, and the music note turns sound on. More has a vote on new ideas.', 'spin']] },
  spin: { name: 'Spinning', steps: [
    ['h1', 'Let the wheel decide', 'The slices are only colors, so there\'s nothing to weigh up. Tap one button and you have an answer.'],
    ['.hero .btn.main', 'One big button', 'Tap Spin and it shows you one food. Not today keeps a food off the wheel until tomorrow.'],
    ['.chip', 'Only if you want to', 'Choose just meals, snacks or no cooking. Leave it alone and every food has a chance.']] },
  foods: { name: 'Your foods', steps: [
    ['h1', 'Everything you could eat', 'If it\'s on this screen and not out, it can come up on the wheel.'],
    ['.ledger > :first-child, .empty', 'One main button each', 'Tap Eat to have it. Sickly green means throw it out. The three dots have directions, nutrition and Edit. You can paste in directions you find on the web.'],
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
function maybeTour() { if (sheet.open || tour.open || !D.seen.wizard) return; if (!D.seen.all2) startTour('all'); }
function showTour() {
  hush();
  const whole = T.k === 'all', list = whole ? TOURS.all.steps : TOURS[T.k].steps.filter(s => app.querySelector(s[0])), s = list[T.i];
  if (whole) tourTab(s[3]);
  document.querySelectorAll('.spot').forEach(e => e.classList.remove('spot'));
  const el = app.querySelector(s[0]) || app.querySelector('h1'); el.classList.add('spot');
  scrollTo(0, el.closest('nav, header') ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY - 90));
  tour.className = el.getBoundingClientRect().top > innerHeight * .45 ? 'up' : ''; // never cover what it's pointing at
  const last = T.i === list.length - 1;
  tour.innerHTML = `<div class="tbar" data-safe><h2>Walkthrough</h2>${speakBtn()}${talkBtn()}<button class="speak" type="button" data-do="tourend" aria-label="Close">${icon('close')}</button></div><progress max="${list.length}" value="${T.i + 1}" aria-hidden="true"></progress><div class="tstep"><h3 id="tour-title" tabindex="-1">${s[1]}</h3><p id="tour-text">${s[2]}</p></div><div class="tfoot" data-safe><button class="btn" type="button" data-do="tourback" ${T.i ? '' : 'disabled'}>Back</button><p>${T.i + 1} of ${list.length}</p><button class="btn main" type="button" data-do="tournext">${last ? 'Finish' : 'Next'}</button></div>`;
  if (!tour.open) tour.showModal(); $('#tour-title').focus(); T.last = last;
}
// A tap on a short message closes it, and never reaches what is behind it. So does Escape.
$('#toast').addEventListener('click', e => { if (!e.target.closest('button')) { e.stopPropagation(); toastOff(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) toastOff(); });
// "Press back again to leave" finds its place the same way. back.js makes it the first time it is needed.
const noteWatch = new MutationObserver(() => { const note = $('#backnote'); if (!note) return; noteWatch.disconnect(); const put = () => { if (note.className) place(note); }; new MutationObserver(put).observe(note, { attributeFilter: ['class'] }); put(); });
noteWatch.observe(document.body, { childList: true });
tour.addEventListener('close', () => { hush(); const whole = T?.k === 'all'; if (T) { D.seen[T.k] = true; if (whole) D.seen.all2 = true; save(); T = null; } document.querySelectorAll('.spot').forEach(e => e.classList.remove('spot')); if (whole) tourTab('spin'); scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true });
  if (whole && !D.seen.setup && !installed() && !window.claude) { D.seen.setup = true; save(); installSheet(); } });

/* ---------- Help ---------- */
const HELP = {
  spin: ['Spin', ['Tap <b>Spin</b> and the wheel lands on one food you have.', 'To add something fast, tap <b>Add</b> at the bottom, type it, then tap <b>Add as leftovers</b> or <b>Add as a food</b>. Leftovers go in as 1 portion made today.', 'For older leftovers, tap <b>Add</b>, then <b>Leftovers from another day</b>.', 'The button under Spin narrows the wheel to meals, snacks or no cooking.', '<b>Eat this</b> asks you to confirm and shows how many times you\'ve picked it. Then it takes one off your count and shows you how to make it, step by step.', '<b>See how to make it</b> shows the steps, heat and minutes before you decide. Pick microwave, stove or oven where there\'s a choice.', '<b>Keep the app open while a timer runs.</b> You can set your phone down, and the screen stays on. The app can\'t ring after it\'s closed.', 'A timer rings three times, pauses, and does that three times. Then it rings again every minute until you tap <b>OK, I heard it</b>, for up to ten minutes.', 'Leaving the kitchen or closing the app? Choose the word that wakes your smart speaker or phone, such as Hey Google, Alexa or Amazon. Then <b>Say it for me</b> says the whole command out loud. Wait for the speaker to answer, because the app can\'t tell if it heard. Change the word in Settings, under <b>Voice helper</b>.', 'If you allow notifications, the app can alert you when another app is in front. If the app was closed, it says when the timer ended the next time you open it.', 'Steps show one at a time. Tap <b>All steps</b> to see the whole list, and the app remembers which you like.', 'The <b>letter A with sound waves</b> beside a step reads only that step. The one at the top reads the whole screen.', 'Tap a <b>timer</b> button in the steps to count down. It keeps going if you close the steps, but keep the app open so it can ring.', 'Directions are general. If a package says something different, follow the package.', 'If the wheel doesn\'t turn, your phone may be set to less motion. Choose Full spin or Gentle spin in Settings, under Sound and motion.', '<b>Spin again</b> has no limit. You won\'t see the same food twice until you\'ve seen them all.', '<b>Not today</b> takes a food off the wheel until tomorrow.', '<b>My usual</b> skips the wheel. It\'s the food you pick most, once you\'ve picked it twice. To choose it yourself, open <b>Foods</b>, tap a food\'s three dots, then <b>Make this my usual</b>. It hides while that food is out, paused or set to Not today.', 'The wheel has one even slice for each food that can come up. Add a food and it gains a slice. Run out, pause one or tap Not today and it loses one.', 'Slices are only colors. The food is a surprise until it lands, so there\'s nothing to worry over first, and no color is better than another.', 'Older leftovers come up more often so they\'re eaten in time. You can turn that off in Settings.', 'The <b>music note</b> at the top turns sound on or off.', '<b>Read aloud</b> reads the steps to you.']],
  foods: ['Foods', ['Tap <b>Eat</b> to have a food without spinning. Its <b>three dots</b> have how to make it, Edit, nutrition and the rest.', 'Scanned foods show whether cooking directions came with the barcode, under <b>Nutrition and package</b>. If none did, snap the package, or tap the link to look on the maker\'s page or the web.', 'Found directions on the web? Copy them, come back, and tap <b>Paste what I copied</b>. The app splits them into steps, and each time gets a timer. <b>Paste or type directions</b> is also behind the three dots. If the phone closes the app partway, your words are kept.', 'Tap <b>Add</b>, then <b>Scan a barcode</b>, to add a package. The name is looked up online. If it isn\'t found, type it once and the app remembers.', 'Scan a food you already have to add more of it.', 'Behind the three dots, tap <b>Snap the directions</b> to use the package\'s own steps. Check the numbers before you save, because a photo can be misread. If the app closes partway, open it again and it picks up where you left off.', '<b>Nutrition and package</b> is there too. Nutrition comes from the barcode when it\'s on file, or you can snap the label.', 'It also shows allergens, storage and ingredients for scanned foods, when someone has filled them in. Always read the package if an allergy matters.', 'When leftovers need to be cleaned out of the fridge, <b>Foods</b> turns a sickly green with an exclamation mark at the bottom of the screen. Those leftovers are green at the top of this list.', 'Leftovers past your limit come off the wheel. Throw them out, even if they look fine.', 'If a food isn\'t worth counting, choose <b>Don\'t count this one</b> and tap <b>Ran out</b>, behind the three dots, when it\'s gone.', 'Open <b>Edit</b>, then <b>More choices</b>, to pick different directions, write your own steps or pause a food.', 'The app doesn\'t keep foods with allergens off the wheel, and it doesn\'t check package dates. Read the label.']],
  shop: ['Shopping list', ['When a food runs out, the app asks if you want it on this list. Settings can add it by itself instead, or do nothing.', 'For a food that isn\'t counted, tap <b>That was the last of it</b> after you pick it, or <b>Ran out</b> behind its three dots.', 'When there\'s something to buy, <b>Shopping</b> turns yellow with a red dot at the bottom of the screen.', 'Type anything else you need to buy. With more than five things on the list, a search box shows up too.', '<b>Bought it</b> asks how many you got and puts the food back on the wheel.', '<b>Bought everything</b> does the whole list at once. Set how many you got of each, and leave 0 for anything you didn\'t get.', '<b>Send the list</b> shares it, or copies it for a message. The three dots remove one item.']],
  picks: ['My picks', ['Every time you confirm a food, it counts as one pick.', 'Longer bars are foods you pick more.', 'Leftovers with the same name are counted together.', '<b>See every pick</b> lets you remove one if you didn\'t eat it after all. That doesn\'t change how many you have left.']],
  settings: ['Settings', ['Tap a setting to open it. The word beside it shows how it\'s set now.', '<b>Colors</b> has six themes, light and dark, and high contrast. <b>System</b> follows your phone. <b>Text</b> has four sizes and three kinds of lettering.', 'The <b>letter A with sound waves</b> reads a screen aloud in your phone\'s own voice. Tap it again to stop. To change the voice or speed, use your phone\'s text-to-speech settings.', '<b>Sound and motion</b> turns sound on, or stops the wheel from spinning.', '<b>Setup and walkthroughs</b> in Settings runs the setup wizard or any walkthrough again.', 'Open <b>Examples</b> to add or remove the made-up foods.', 'Save a backup file. Your foods are only on this phone, so clearing your browser data erases them.']],
  vote: Vote.topic('Open <b>More</b>, then <b>Vote on ideas</b>.'),
  back: ['The Back button', ['Your phone\'s <b>Back</b> button closes what\'s open, or goes back one screen. If you typed something, it asks first. On the Spin screen, press it twice to leave.']],
  feedback: ['Feedback', ['Tap the <b>speech bubble</b> on any screen or pop-up. It opens on top, so you don\'t lose your place.', 'It can say which screen you were on, and include a picture of it. Tap the picture to see all of it first. Words and photos are covered, and it goes only if you tick its box.']],
  privacy: ['Privacy', ['Your foods, picks and photos stay on this phone. There are no accounts, ads or tracking.', 'When you scan a barcode, its number is sent to Open Food Facts to look up the food.', 'If you send feedback, it includes your stars, your comment, the app\'s version and a random number that stays the same for this app on this phone. It also says which screen you were on and your colors, text and sound settings, unless you untick that. A picture of the screen goes only if you tick its box, with words and photos covered. Feedback doesn\'t include your name or email.', Vote.privacy]],
  updates: ['Installing and updates', ['Open <b>More</b>, then <b>Put it on your phone</b>. It then works without a signal.', 'When there\'s an update, a message shows your version, the new one and the main change. It installs when you tap <b>Update now</b>, and your foods and picks stay as they are.']]
};
function helpSheet(k) {
  const first = HELP[k] ? k : 'spin', topics = [first, ...Object.keys(HELP).filter(x => x !== first)];
  const list = topics.map((x, i) => `<details name="help"><summary>${HELP[x][0]}${i ? '' : ' (this screen)'}</summary><div class="in">${helpList(HELP[x][1])}${TOURS[x] ? `<button data-safe class="btn" data-do="tour" data-id="${x}">Walk me through it</button>` : ''}</div></details>`).join('');
  open('Help', `<p class="soft">Version ${VERSION}</p><button data-safe class="btn main big" data-do="tour" data-id="all">Show me around</button><label class="sr" for="hs">Search Help</label><input id="hs" type="search" autocomplete="off" placeholder="Search Help"><div id="hl">${list}</div><div class="menu" id="hm"><button data-safe class="btn" data-do="news">What's new</button><button data-safe class="btn" data-do="setup">Put it on your phone</button><button data-safe class="btn" data-do="feedback">Feedback</button><button data-safe class="btn" data-do="credits">About this app</button></div>`);
  const plain = t => t.replace(/<[^>]+>/g, '').toLowerCase();
  $('#hs').oninput = e => {
    const q = same(e.target.value); $('#hm').hidden = !!q; if (!q) { $('#hl').innerHTML = list; return; }
    const hits = [...topics.map(x => [HELP[x][0], HELP[x][1].filter(t => plain(HELP[x][0] + ' ' + t).includes(q))]), ...APP.notes.map(n => ['Version ' + n.version, n.items.filter(t => plain(t).includes(q)).map(esc)])].filter(h => h[1].length);
    $('#hl').innerHTML = hits.map(h => `<h3>${h[0]}</h3>${helpList(h[1])}`).join('') || '<p>Nothing found. Try a different word.</p>'; say(hits.length ? 'Results shown' : 'Nothing found');
  };
}
const helpList = l => `<ul class="tips">${l.map(t => `<li>${t}</li>`).join('')}</ul>`;
const creditsHtml = () => `<p style="font-size:1.15rem"><b>Made by Jim Perry and Claude.</b></p><dl class="facts"><div><dt>Jim Perry</dt><dd>The idea, the decisions and the testing</dd></div><div><dt>Claude</dt><dd>The design, code and writing. Claude is an AI made by Anthropic.</dd></div></dl>
  <p class="small">With thanks to <a href="https://world.openfoodfacts.org">Open Food Facts</a> and its volunteers for food information, ZXing for barcode reading, Tesseract for photo reading, and the makers of the Atkinson Hyperlegible and Lexend fonts. Food safety temperatures follow USDA guidance. Read aloud icon by Microsoft, from Fluent System Icons.</p>${APP.more ? `<p><a class="btn" href="${esc(APP.more)}" target="_blank" rel="noopener">See all our apps</a></p>` : ''}<p class="soft small">Food Roulette, version ${VERSION}</p>`;
function installSheet() { open('Put it on your phone', installHtml().replace(/<(\/?)h2>/g, '<$1h3>'), null, installed() ? 'Close' : 'Not now'); }

/* ---------- Feedback and ratings: kept on the phone until they have been received ---------- */
const phoneId = () => { let p = store.get('phone'); if (!p) store.set('phone', p = newId()); return p; };
const WORDS5 = ['', 'Not good', 'Could be better', 'It’s okay', 'Good', 'Love it'];
// It has a window of its own, on top of everything, so nothing half typed underneath is lost.
const feed = $('#kfeed'), LEFT_OUT = '#update, #toast, #say, #kfeed, #leave, #backnote, .working, .sr';
let about = '', shot = ''; // from the screen Feedback was opened on, and kept for Send another
// Words about the app, never about the person: no names and nothing people typed.
function whereText() {
  const s = D.settings, at = tour.open ? 'Walkthrough' : sheet.open ? sheet.dataset.what : tab === 'spin' && landed ? 'The answer' : { foods: 'Foods', shop: 'Shopping', picks: 'My picks', settings: 'Settings' }[tab] || 'Spin';
  return `Screen: ${at}. Theme: ${LOOKS[s.look][0]}, ${{ phone: 'System', light: 'Light', dark: 'Dark' }[s.mode]}${s.contrast ? ', high contrast' : ''}. Text: ${TEXTS[s.text]}, ${{ plain: 'Standard', atkinson: 'Atkinson', lexend: 'Lexend' }[s.font]}. Wheel motion: ${MOTION[s.motion]}. Sound ${s.sound ? 'on' : 'off'}.`;
}
function fillFeed(html, closeText, extra = '') {
  feed.innerHTML = `<div class="shead"><h2 id="kfeed-title" tabindex="-1">Feedback</h2>${speakBtn()}</div>${html}<div class="foot"><button class="btn" type="button" data-do="feedclose">${closeText}</button>${extra}</div>`;
  if (!feed.open) feed.showModal(); feed.scrollTop = 0; $('#kfeed-title').focus({ preventScroll: true });
}
function feedbackSheet() {
  if (Working.on) return; hush();
  if (!feed.open) { about = whereText(); shot = Snapshot.take(LEFT_OUT) ? Snapshot.data() : ''; }
  const had = store.get('stars') || 0, waiting = (store.get('outbox') || []).length;
  fillFeed(`${D.ideas.length ? '<p>Here\'s what you wrote before but hadn\'t sent.</p>' : ''}<form id="fb"><fieldset class="stars"><legend>How do you like it?</legend>${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="stars" value="${n}" ${n === had ? 'checked' : ''}><span class="sr">${n} ${n === 1 ? 'star' : 'stars'}: ${WORDS5[n]}</span>${icon('star')}</label>`).join('')}<output>${had ? WORDS5[had] : 'Tap a star'}</output></fieldset>
    <fieldset><legend>What would you like to tell us?</legend>${seg('kind', { Idea: 'Idea', Problem: 'Problem', Question: 'Question', Comment: 'Comment' }, 'Idea')}</fieldset>
    <label>Comment <span class="soft">(optional)</span><textarea name="comment" rows="3" maxlength="1000">${esc(D.ideas.map(i => i.text).join('\n').slice(0, 1000))}</textarea></label>
    <label class="check"><input type="checkbox" name="about" checked><span>Include where I was in the app<span class="hint">${esc(about)}</span></span></label>
    ${shot ? `<div class="snapped"><label class="check"><input type="checkbox" name="picture"><span>Add this picture of the screen<span class="hint">Tap the picture to see all of it. Words and photos are covered.</span></span></label><button class="peek" type="button" aria-label="Show the whole picture" aria-expanded="false"><img src="${shot}" alt="The screen you were on"></button></div><p class="soft small">Add the picture only if it helps show what you’re telling us about.</p>` : ''}
    <p class="error" role="alert"></p><p class="soft small">Sends your stars, comment, the app’s version and a random number for this phone. No name or email.${waiting ? ` ${waiting} waiting to be sent.` : ''}</p></form>`, 'Cancel', '<button class="btn main" type="submit" form="fb">Send</button>');
  const peek = $('.peek', feed); peek?.addEventListener('click', () => { const big = peek.classList.toggle('big'); feed.scrollTop = 0; peek.setAttribute('aria-expanded', big); peek.setAttribute('aria-label', big ? 'Make the picture small again' : 'Show the whole picture'); });
}
feed.addEventListener('close', () => { if (!feed.open) { hush(); feed.innerHTML = ''; } });
feed.addEventListener('input', e => { if (e.target.name === 'stars') $('output', feed).textContent = WORDS5[e.target.value]; });
feed.addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation(); // the listener for the other forms isn't for this one
  const d = new FormData(e.target), tell = t => { const p = $('.error', feed); p.textContent = t; p.scrollIntoView({ block: 'nearest' }); }, had = store.get('stars') || 0, stars = +d.get('stars') || 0, comment = d.get('comment').trim();
  if (!comment && (!stars || stars === had)) return tell(stars ? 'Change your stars or add a comment.' : 'Tap a star or write a comment.');
  const m = { app: APP.id, id: newId(), phone: phoneId(), version: APP.version, stars: stars === had ? 0 : stars, kind: comment ? d.get('kind') : 'Rating', comment, admin: false, ...(d.get('about') ? { details: about } : {}) };
  const box = store.get('outbox') || [], keep = x => store.set('outbox', [...box, x].slice(-20)), wants = shot && d.get('picture'), whole = wants && keep({ ...m, picture: shot });
  if (!whole && !keep(m)) return tell('This phone wouldn’t save it. Check that private browsing is off.'); // when space is low, the words are kept without the picture
  if (stars) store.set('stars', stars); D.ideas = []; save();
  Working.show('Sending…'); const left = await sendBox();
  fillFeed('<p>Is there anything else you’d like to tell us?</p><button class="btn main big" type="button" data-do="feedback">Send another</button>', 'Done');
  Working.done(left ? 'Saved. It will be sent later, by itself.' : wants && !whole ? 'Sent, but without the picture. This phone is low on space.' : 'Sent. Thank you!');
});
let sending = null;
const sendBox = () => sending ||= (async () => {
  let box = store.get('outbox') || [];
  while (APP.inbox && box.length) {
    let ok = false, reply = null; try { const r = await fetch(APP.inbox, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(box[0]), signal: AbortSignal.timeout(20000) }); reply = await r.json(); ok = reply.ok === true; } catch { /* no signal */ }
    if (!ok && box[0].picture && /too long/i.test(reply?.error || '')) { delete box[0].picture; store.set('outbox', box); continue; } // the words matter more than the picture
    if (!ok) break; const id = box[0].id; box = (store.get('outbox') || []).filter(m => m.id !== id); store.set('outbox', box);
  }
  return box.length;
})().finally(() => { sending = null; });
addEventListener('online', () => sendBox());

/* ---------- Installing ---------- */
let offerInstall = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function installHtml() {
  if (installed()) return '<p>It\'s already installed. You\'re using it now.</p>';
  if (window.claude) return '<p>Installing works once the app is on its own web address.</p>';
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const W = [['Android phone', ['Open this page in Chrome.', 'Tap the three dots at the top right.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.', 'Tap <b>Install</b>.'], android], ['iPhone or iPad', ['Open this page in Safari.', 'Tap the Share button, the square with an arrow pointing up.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'], ios], ['Computer', ['Open this page in Chrome or Edge.', 'Click the install icon at the right end of the address bar.', 'Click <b>Install</b>.'], !ios && !android]];
  return `<p>It opens from its own icon and works without a signal.${ios ? ' Do this before you add your foods, because the installed app keeps its own list.' : ''}</p>${offerInstall ? '<button data-safe class="btn main big" data-do="install">Install now</button>' : ''}${W.sort((a, b) => b[2] - a[2]).map(w => `<h2>${w[0]}</h2><ol class="tips">${w[1].map(t => `<li>${t}</li>`).join('')}</ol>`).join('')}`;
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
const shareSheet = () => open('Share this app', '<img class="qr" src="qr.svg" alt="QR code that opens Food Roulette" width="230" height="230"><p class="center">Someone nearby can point their camera at this. Your foods and picks aren\'t shared.</p><button data-safe class="btn main big" data-foot data-do="sharelink">Send the link</button>');
function backup() {
  if (window.claude) return toast('Backups work once the app is on your own web address.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })); a.download = `food-roulette-backup-${iso()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast('Backup saved to your downloads.');
}
async function restore(file) {
  try {
    const x = JSON.parse(await file.text()); if (!x || !Array.isArray(x.foods) || !Array.isArray(x.picks)) throw 0;
    const d = tidy(x); ask('Restore this backup?', `It has ${d.foods.length} foods and ${d.picks.length} picks. They replace what's on this phone now.`, 'Restore', () => {
      const old = D, was = landed; D = d; D.seen.samples = true; landed = null;
      try { draw('h1'); } catch { D = old; landed = was; draw('h1'); toast('That backup couldn\'t be used. Nothing changed.'); return; } // shown first, saved only if that works
      save(); toast('Restored.');
    });
  } catch { toast('That isn\'t a Food Roulette backup file.'); }
}

/* ---------- Taps ---------- */
const later = f => { save(); draw(f); };
const DO = {
  tab: b => go(b.dataset.id), spin, saystep: sayStep, skipspin: () => spin.reveal?.(), motion: b => { D.settings.motion = b.dataset.id; save(); lastTap = null; onClose = spin; close(); }, eat: b => eatSheet(byId(b.dataset.id)), usual: () => eatSheet(usualFood()), makeusual: b => setUsual(byId(b.dataset.id)), notusual: () => setUsual(null),
  nottoday: b => { D.skip = { day: iso(), ids: [...skipped(), b.dataset.id] }; const n = byId(b.dataset.id).name; landed = null; save(); if (wheelFoods().length) { spin(); toast(n + ' is off until tomorrow.'); } else draw('h1'); },
  unskip: () => { D.skip = { day: '', ids: [] }; close(); later('h1'); }, clearfilters: () => { filter = { when: 'any', effort: 'any' }; D.skip = { day: '', ids: [] }; later('h1'); },
  scan: scanSheet, add: b => foodSheet(null, b.dataset.id), edit: b => foodSheet(byId(b.dataset.id)), restock: b => restockSheet(byId(b.dataset.id)),
  unpause: b => { byId(b.dataset.id).paused = false; close(); later('h1'); },
  ranout: b => { const f = byId(b.dataset.id); f.wasUncounted = f.qty === null; f.qty = 0; save(); askShop(f, on => { close(); later('h1'); toast(f.name + (on ? ' is on your shopping list.' : ' is marked out.')); }); },
  lastone: b => { const f = byId(b.dataset.id); f.wasUncounted = true; f.qty = 0; save(); askShop(f, on => { doneSheet.list.on = on; doneSheet(f, doneSheet.n, on); }); },
  shopyes: () => askShop.answer(true), shopno: () => askShop.answer(false), boughtall: () => boughtAllSheet(),
  toss: b => { const f = byId(b.dataset.id); ask(`Throw out ${f.name}?`, `It was made ${day(f.made)}. This takes it off your list. Your past picks stay.`, 'Yes, it\'s gone', () => { D.foods = D.foods.filter(x => x !== f); later('h1'); toast(f.name + ' is gone.'); }); },
  remove: b => { const f = byId(b.dataset.id); ask(`Remove ${f.name}?`, 'It comes off your list. Your past picks stay.', 'Remove', () => { D.foods = D.foods.filter(x => x !== f); if (!f.code) PR.photos.drop(f.id).catch(() => {}); landed = null; later('h1'); }, 'danger'); },
  bought: b => { const s = D.shop.find(x => x.id === b.dataset.id), f = foodOf(s);
    if (f?.wasUncounted && f.qty === 0) { close(); f.qty = null; delete f.wasUncounted; D.shop = D.shop.filter(x => x !== s); later('h1'); return toast(f.name + ' is back on the wheel.'); }
    f ? restockSheet(f, s.id) : foodSheet(null, 'food', { name: s.name }); },
  unshop: b => { close(); D.shop = D.shop.filter(x => x.id !== b.dataset.id); later('h1'); }, copyshop: () => send('Shopping list', D.shop.map(s => '- ' + s.name).join('\n')),
  unpick: b => { D.picks = D.picks.filter(p => p.id !== b.dataset.id); save(); draw(); historySheet(); }, undoeat: () => doneSheet.undo(),
  help: b => helpSheet(b.dataset.id), news: () => newsSheet(), setup: installSheet, credits: () => open('About this app', creditsHtml()), apps: () => { const a = document.createElement('a'); a.href = APP.more; a.target = '_blank'; a.rel = 'noopener'; a.click(); }, feedback: feedbackSheet, feedclose: () => feed.close(), vote: () => Vote.show(), share: shareSheet, sharelink: () => send('Food Roulette', 'Can\'t decide what to eat? Spin for it: ' + APP.url),
  moresheet: moreSheet, addsheet: () => { if (!spinning) addSheet(); }, filtersheet: filterSheet, foodmenu: b => foodMenu(byId(b.dataset.id)), shopmenu: b => shopMenu(D.shop.find(x => x.id === b.dataset.id)), info: b => infoSheet(byId(b.dataset.id)), set: b => setSheet(b.dataset.id), history: historySheet,
  stepnext: () => { const f = byId($('#how').dataset.id); if (stepAt >= wayOf(f).steps.length - 1) return close(); stepAt++; drawHow('#stp'); }, stepback: () => { stepAt--; drawHow('#stp'); }, stepview: () => { D.settings.steps = D.settings.steps === 'all' ? 'one' : 'all'; save(); drawHow('[data-do=stepview]'); }, keepsamples: () => { D.seen.exnote = true; later('h1'); toast('You can remove them later in Settings.'); },
  tour: b => startTour(b.dataset.id), tournext: () => { if (T.last) tour.close(); else { T.i++; showTour(); } }, tourback: () => { T.i--; showTour(); }, tourend: () => tour.close(),
  loadsamples: () => { close(); loadSamples(); landed = null; later('h1'); toast('Examples added.'); },
  clearsamples: () => ask('Remove the examples?', 'Your own foods and picks stay.', 'Remove the examples', () => { clearSamples(); D.seen.exnote = true; landed = null; seenNow = []; later('h1'); toast('Examples removed.'); }),
  how: b => howSheet(byId(b.dataset.id)), timer: tapTimer, saycmd: sayCommand, timergo: () => closeCard(true), timerno: () => closeCard(false), stoptimer: stopTimer,
  fillsteps: b => { const q = k => sheet.querySelector(`[name=${k}]:checked`)?.value; $('#steps').value = wayOf({ name: $('#name').value, kind: b.dataset.id, guide: $('#guide').value, effort: q('effort'), where: q('where'), steps: [] }).steps.join('\n'); $('#steps').focus(); },
  aloud, install,
  sound: () => { const s = D.settings; s.sound = !s.sound; save(); const y = scrollY; if (!spinning) { draw('#sound'); scrollTo(0, y); } if (s.sound) ding(); else { if (!clock) try { audio?.suspend(); } catch { /* already quiet */ } $('#sound').classList.add('flash'); } toast(s.sound ? 'Sound is on.' : 'Sound is off.'); },
  later: () => { $('#update').innerHTML = ''; },
  paste: b => pasteSheet(byId(b.dataset.id)),
  // The page opens in the browser. The paste box is waiting when they come back, with anything already typed.
  seekout: b => { const f = byId(b.dataset.id), t = PASTE?.id === f.id ? PASTE.text : ''; setTimeout(() => pasteSheet(f, t, true)); },
  pasteclip: async () => { const err = sheet.querySelector('.error'); try { const t = (await navigator.clipboard.readText()).slice(0, 4000), box = $('#found'); if (!box) return; if (!t.trim()) throw 0; box.value = t; jot({ text: t }); err.textContent = ''; box.focus(); say('Pasted.'); } catch { if (err) err.textContent = 'Nothing came through. Hold your finger on the box, then choose Paste.'; } },
  snap: b => snapSheet(byId(b.dataset.id), b.dataset.kind), editnut: b => nutSheet(byId(b.dataset.id)), resnap: () => snapSheet(SNAP.f, SNAP.kind), turnphoto: () => readPhoto(null, PR.turn(SNAP.canvas)), shutter, reread: () => readPhoto(null, SNAP.canvas), typesteps: () => reviewSteps(SNAP.f, { text: '', sure: 100 }, ''),
  appsteps: b => { const f = byId(b.dataset.id); ask('Use the app\'s directions?', 'This removes the directions and photo you saved for this food.', 'Use the app\'s directions', () => { f.steps = []; f.stepsFrom = ''; remember(f); PR.photos.drop(photoKey(f)).catch(() => {}); later('h1'); toast('Switched to the app\'s directions.'); }); },
  seephoto: async b => { const box = b.closest('#how').querySelector('.photo'); if (box.firstChild) { box.replaceChildren(); b.textContent = 'See the photo'; return; } let p = null; try { p = await PR.photos.get(photoKey(byId(b.dataset.id))); } catch { /* storage is off */ } if (!p) return toast('The photo isn\'t on this phone anymore.'); pic(box, p, 'Your photo of the directions'); b.textContent = 'Hide the photo'; },
  wizard: () => wizard(0), wizback: () => wizard(wiz - 1), close, backup, checkupdate: () => checkUpdate(true), update: applyUpdate,
  less: b => { const i = $('#' + b.dataset.id); i.value = Math.max(0, (+i.value || 0) - 1); say(i.value); }, more: b => { const i = $('#' + b.dataset.id); i.value = Math.min(99, (+i.value || 0) + 1); say(i.value); },
  light: async b => { const on = b.textContent === 'Light on'; try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: on }] }); b.textContent = on ? 'Light off' : 'Light on'; } catch { b.hidden = true; } },
 
  erase: () => ask('Erase everything?', 'Every food, pick and list on this phone will be gone. This can\'t be undone unless you saved a backup.', 'Erase everything', () => { PR.photos.clear().catch(() => {}); try { localStorage.removeItem(KEY + '.damaged'); } catch { /* not saving */ } D = fresh(); D.seen.samples = true; landed = null; save(); tab = 'spin'; draw(); wizard(0); }, 'danger')
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  if (app.contains(b)) lastTap = `[data-do="${b.dataset.do}"]` + (b.dataset.id ? `[data-id="${b.dataset.id}"]` : '');
  DO[b.dataset.do](b);
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.id === 'quickform') {
    const n = d.get('have').trim(), lo = e.submitter?.value === 'leftover'; if (!n) return;
    const twin = !lo && D.foods.find(x => !left(x) && same(x.name) === same(n));
    if (twin) { if (twin.qty !== null) twin.qty = Math.min(99, twin.qty + 1); twin.paused = false; twin.sample = false; D.shop = D.shop.filter(s => same(s.name) !== same(n)); }
    else D.foods.push({ id: newId(), kind: lo ? 'leftover' : 'food', name: n, brand: '', code: '', qty: 1, effort: guessEffort(n, lo ? 'leftover' : 'food'), when: 'any', steps: [], made: iso(), where: 'fridge', paused: false });
    save(); draw(); addSheet(lo ? `${n} is on the wheel: 1 portion, made today.` : `${n} is on the wheel.`); say(n + ' is on the wheel'); $('#have').focus(); return;
  }
  if (f.id === 'shopform') { const n = d.get('need').trim(); if (!n) return; if (D.shop.some(s => same(s.name) === same(n))) return toast(n + ' is already on the list.'); D.shop.push({ id: newId(), foodId: D.foods.find(x => !left(x) && same(x.name) === same(n))?.id || '', name: n }); seek = ''; later('#need'); return toast(n + ' added.'); }
  if (!submit) return;
  const er = f.querySelector('.error'); if (er) er.textContent = '';
  try { await Working.run('Saving…', () => submit(d, f, e.submitter?.value === 'again'), 120); } catch (x) { if (typeof x !== 'string') throw x; er.textContent = x; }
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
  else if (t.id === 'wake') { s.wake = t.value; save(); drawWake(s.wake === 'other' ? '#wakeown' : '#wake'); if (tab === 'settings') draw(); }
  else if (t.id === 'wakeown') { s.wakeOwn = t.value.replace(/[<>"&]/g, '').trim(); save(); drawWake(); if (tab === 'settings') draw(); }
  else if (t.id === 'days') { s.days = +t.value; save(); draw(); }
  else if (t.id === 'show') { show = t.value; draw('#show'); } else if (t.id === 'period') { period = t.value; draw('#period'); }
  else if (t.id === 'restore' && t.files[0]) { restore(t.files[0]); t.value = ''; }
});
document.addEventListener('input', e => { if (e.target.id === 'seek') { seek = e.target.value; const at = e.target.selectionStart; draw('#seek'); try { $('#seek').setSelectionRange(at, at); } catch { /* fine */ } return; } if (e.target.id === 'pkg') { showNumbers(); if (SNAP) note('check', { text: e.target.value }); else jot({ text: e.target.value }); } if (e.target.id === 'found') jot({ text: e.target.value }); });
// Another tab changed something, or the app was left open overnight.
addEventListener('storage', e => { if (e.key === KEY && !sheet.open && !spinning) { D = read(); landed = null; draw(); } });
let shownDay = iso();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (shownDay !== iso()) { shownDay = iso(); if (!sheet.open && !spinning && !tour.open) { landed = null; draw(); } } checkUpdate(); });

/* ---------- App updates: a new version downloads quietly, then waits for a yes ---------- */
const SW = navigator.serviceWorker;
let reg = null, checkedAt = 0, updating = false, waiting = null, cameFrom = null;
const newer = (a, b) => { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) if ((+x[i] || 0) !== (+y[i] || 0)) return (+x[i] || 0) > (+y[i] || 0); return false; };
const notesHtml = (list, from) => list.map(n => `<details ${n === list[0] || (from && newer(n.version, from)) ? 'open' : ''}><summary>Version ${esc(n.version)}, ${esc(n.date)}${from && newer(n.version, from) ? ' <span class="tag soon">New</span>' : ''}</summary><div class="in">${helpList(n.items.map(esc))}</div></details>`).join('');
function newsSheet() {
  const next = waiting ? waiting.notes.filter(n => newer(n.version, VERSION)) : [];
  open('What\'s new', `<p>You have version ${VERSION}.</p>${waiting ? `<h3>Ready to install</h3><div>${notesHtml(next, VERSION)}</div><h3>Already installed</h3>` : ''}<div>${notesHtml(APP.notes, cameFrom)}</div><button data-safe class="btn main big" data-foot data-do="${waiting ? 'update' : 'checkupdate'}">${waiting ? 'Update now' : 'Check for updates'}</button>`);
}
const banner = (html, btns) => { $('#update').innerHTML = `<p>${html}</p><div class="row">${btns}<button data-safe class="btn" data-do="news">What's new</button><button data-safe class="btn" data-do="later">${waiting ? 'Later' : 'OK'}</button></div>`; };
async function offerUpdate() {
  const w = reg?.waiting; if (!w || !SW.controller || waiting?.w === w) return;
  const about = await new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data); w.postMessage('about', [c.port2]); setTimeout(() => ok(null), 3000); });
  if (!about) return; if (about.version === VERSION) { w.postMessage('update'); return; }
  waiting = { w, version: about.version, notes: about.notes || [] };
  banner(`<b>Update ready: ${VERSION} to ${esc(about.version)}</b><br>${esc(waiting.notes[0]?.main || 'Small fixes.')}`, '<button data-safe class="btn" data-do="update">Update now</button>');
}
async function startUpdates() {
  const last = store.get('version') || (() => { try { const v = localStorage.getItem(LAST); localStorage.removeItem(LAST); localStorage.removeItem(LAST + '.told'); return v; } catch { return null; } })(); if (last && newer(VERSION, last)) { cameFrom = last; banner(`<b>Updated to version ${VERSION}</b>`, ''); }
  store.set('version', VERSION); sendBox();
  if (!SW || window.claude) return;
  SW.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  try {
    reg = await SW.register('sw.js', { updateViaCache: 'none' }); checkedAt = Date.now(); offerUpdate();
    const watch = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') offerUpdate(); });
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
  } catch { /* the app still works without a saved copy */ }
}
async function checkUpdate(asked) {
  if (!reg) { if (asked) toast('Updates work once the app is on its own web address.'); return; }
  if (!asked && Date.now() - checkedAt < 60000) return;
  checkedAt = Date.now(); sendBox();
  if (asked) Working.show('Checking for updates…');
  try { await reg.update(); if (asked) Working.done(reg.installing || reg.waiting ? 'An update is on its way. Watch for the message at the top.' : 'You have the newest version.'); offerUpdate(); }
  catch { if (asked) Working.fail('Can\'t check right now. Try again when you\'re online.'); }
}
function applyUpdate(b) { updating = true; b.disabled = true; Working.show('Updating…'); if (reg?.waiting) reg.waiting.postMessage('update'); else location.reload(); setTimeout(() => location.reload(), 6000); }

/* ---------- Start ---------- */
const localStorageHas = k => { try { return !!localStorage.getItem(k); } catch { return false; } };
navigator.storage?.persist?.().catch(() => {});
if (!D.seen.samples) { loadSamples(); save(); }
draw(); wakeTimer(); startUpdates();
if (!D.seen.wizard) wizard(0);
else if (location.hash === '#scan') scanSheet(); else if (location.hash === '#leftovers') foodSheet(null, 'leftover'); else if (localStorageHas(PENDING)) resumeSnap(); else if (!(localStorageHas(PASTING) && resumePaste())) maybeTour();
if (location.hash) try { history.replaceState(history.state, '', location.pathname); } catch { /* fine */ }
Back.start({ back: goBack, depth });
})();
