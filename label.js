// Reads photos of food packages on the phone itself. The photo is never sent anywhere.
// The text reader (Tesseract) is downloaded the first time a photo is read, then kept on the phone.
window.PackageReader = (() => {
const HERE = new URL('reader/', document.baseURI).href; // everything it needs is in this app's own folder
const PATHS = { workerPath: HERE + 'worker.min.js', corePath: HERE.slice(0, -1), langPath: HERE.slice(0, -1), workerBlobURL: false };
const NOLOAD = 'The text reader didn\'t load. Check your connection and try again.';
let loading = null, tell = () => {};
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(NOLOAD)); }; document.head.append(s); });
function start() {
  return loading ||= (async () => {
    if (!window.Tesseract) await script(HERE + 'tesseract.min.js');
    let heard = Date.now(), timer;
    const slow = new Promise((_, no) => { timer = setInterval(() => { if (Date.now() - heard > 60000) no(new Error(NOLOAD)); }, 1000); });
    try {
      const w = await Promise.race([slow, window.Tesseract.createWorker('eng', 1, { ...PATHS, logger: m => { heard = Date.now(); if (m.status === 'recognizing text') tell(m.progress); }, errorHandler: () => {} })]);
      await w.setParameters({ tessedit_pageseg_mode: '3', preserve_interword_spaces: '1' });
      return w;
    } catch { throw new Error(NOLOAD); } finally { clearInterval(timer); }
  })().catch(e => { loading = null; throw e; });
}
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
async function openPhoto(file, most = 2200) {
  let p; try { p = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('That picture couldn\'t be opened. Try taking a new photo.'); }
  const k = Math.min(1, most / Math.max(p.width, p.height)), c = canvasOf(Math.round(p.width * k), Math.round(p.height * k));
  c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); p.close?.(); return c;
}
function turn(c) { const o = canvasOf(c.height, c.width), x = o.getContext('2d'); x.translate(o.width / 2, o.height / 2); x.rotate(Math.PI / 2); x.drawImage(c, -c.width / 2, -c.height / 2); return o; }
// A gray copy with shadows evened out, by comparing each spot with the brightness around it.
function even(c) {
  const w = c.width, h = c.height, B = Math.max(16, Math.round(w / 50)), bw = Math.ceil(w / B), bh = Math.ceil(h / B);
  const small = canvasOf(bw, bh), sx = small.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high'; sx.drawImage(c, 0, 0, bw, bh);
  const s = sx.getImageData(0, 0, bw, bh).data, o = canvasOf(w, h), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0);
  const im = x.getImageData(0, 0, w, h), d = im.data, lum = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const i = (y * w + q) * 4, near = lum(s, (Math.min(bh - 1, y / B | 0) * bw + Math.min(bw - 1, q / B | 0)) * 4), v = Math.max(0, Math.min(255, 150 + (lum(d, i) - near) * 1.9)); d[i] = d[i + 1] = d[i + 2] = v; }
  x.putImageData(im, 0, 0); return o;
}
async function read(canvas, progress) {
  progress('load', 0);
  const w = await start(); let best = { text: '', score: -1 };
  for (const [n, pic] of [canvas, even(canvas)].entries()) {
    tell = p => progress('read', (n + p) / 2);
    const { data } = await w.recognize(pic), letters = (data.text.match(/[A-Za-z]{3,}/g) || []).length, score = letters * (data.confidence || 0);
    if (score > best.score) best = { text: data.text, score, sure: data.confidence || 0 };
    if (n === 0 && best.sure > 90 && letters > 25) break;
  }
  tell = () => {}; return best;
}
/* ---------- Turning the words into steps ---------- */
function steps(text) {
  // "Microwave: Heat 2 minutes. Oven: Bake 30 minutes." becomes a heading and steps for each.
  text = text.replace(/(^|[.!]\s+|\n)[ \t]*((?:conventional |toaster )?(?:microwave|oven|stove ?top|stove|air fryer|skillet|grill)(?: (?:oven|directions|instructions))?(?:\s?\([^)\n]{1,30}\))?)\s?:[ \t]*/gi, '$1\n$2:\n');
  const lines = text.replace(/[|_~{}\[\]\\]/g, ' ').replace(/(\d{3})\s?[°*º˚"'’]{1,2}\s?([FC])\b/g, '$1°$2').split('\n').map(l => l.replace(/\s+/g, ' ').trim())
    .filter(l => { const a = (l.match(/[A-Za-z0-9]/g) || []).length; return a > 2 && a / l.replace(/ /g, '').length > .6 && /[A-Za-z]{2}|\d/.test(l); });
  const isNum = l => /^(step\s*)?\d{1,2}\s?[.):]\s*[A-Za-z]/i.test(l), isDot = l => /^[•●▪*»-]\s*[A-Za-z]/.test(l), isHead = l => (/:$/.test(l) && l.length < 45) || (/^[^a-z]+$/.test(l) && /[A-Z]{4}/.test(l) && l.length < 45);
  const listed = lines.filter(l => isNum(l) || isDot(l)).length > 1, out = []; let open = false;
  for (const l of lines) {
    if (isHead(l)) { out.push(l); open = false; continue; }
    if (!open || (listed && (isNum(l) || isDot(l)))) { out.push(l); open = true; } else { const last = out.length - 1; out[last] = /[a-z]-$/.test(out[last]) ? out[last].slice(0, -1) + l : out[last] + ' ' + l; }
  }
  return (listed ? out : out.flatMap(l => l.split(/(?<=[a-zA-Z)°][.!])\s+(?=[A-Z])/))).map(l => l.replace(/^(step\s*)?\d{1,2}\s?[.):]\s*(?=[A-Za-z])/i, '').replace(/^[•●▪*»-]\s*/, '').trim()).filter(l => l.length > 3).slice(0, 15);
}
/* Pasted or typed words. Unlike a photo, a new line really is a new line, and one long sentence can hold several times. */
const DO = '(?:cook|heat|microwave|bake|broil|boil|simmer|stir|let|allow|stand|rest|cover|uncover|re-?cover|re-?heat|rotate|turn|flip|remove|return|place|put|add|drain|serve|peel|cut|vent|continue|reduce|toss|mix|season|cool|preheat|air ?fry|wait|check|sprinkle|pour|enjoy)\\b';
const TIMED = /\d\s?(?:[½¼¾]\s?)?-?\s?(?:sec|min|hour|hr)/i;
function splitTimes(t) {
  if ((t.match(new RegExp(TIMED, 'gi')) || []).length < 2) return [t];
  const at = new RegExp(`(?:,\\s*(?:and\\s+)?(?:then\\s+)?|\\s+(?:and\\s+)?then\\s+)(?=${DO})`, 'i'), and = new RegExp(`\\s+and\\s+(?=${DO})`, 'i'), out = [];
  for (const part of t.split(/;\s*(?:and\s+)?(?:then\s+)?/)) {
    const bits = part.split(at).flatMap(b => { const p = b.split(and); return p.length === 2 && p.every(x => TIMED.test(x)) ? p : [b]; });
    // A line that begins with a condition keeps all of it: "If frozen, cook 5 minutes" must never lose the "if".
    if (/\b(?:if|unless|when)\b/i.test(part)) out.push(...part.split(/,\s*(?:and\s+)?(?=(?:if|unless|when)\b)/i)); else out.push(...bits);
  }
  return out.map(b => { b = b.trim().replace(/[,;]$/, ''); b = b[0].toUpperCase() + b.slice(1); return /[.!?)]$/.test(b) ? b : b + '.'; });
}
function typed(text) {
  text = String(text).replace(/\r/g, '').replace(/\*\*|__|\[\d+\]/g, '').replace(/(^|[.!]\s+|\n)[ \t]*((?:conventional |toaster )?(?:microwave|oven|stove ?top|stove|air fryer|skillet|grill)(?: (?:oven|directions|instructions))?(?:\s?\([^)\n]{1,30}\))?)\s?:[ \t]*/gi, '$1\n$2:\n');
  const out = [], mark = /^(?:(?:step\s*)?\d{1,2}\s?[.):]\s*(?=[A-Za-z])|[•●▪*»–-]\s*(?=[A-Za-z]))/i; let open = false;
  for (const raw of text.split('\n')) {
    const l = raw.replace(/\s+/g, ' ').trim(); if (!/[A-Za-z]{2}/.test(l)) { open = false; continue; }
    if (open && !mark.test(l) && /^[a-z]/.test(l) && !/[.!:]$/.test(out.at(-1))) out[out.length - 1] += ' ' + l; else out.push(l.replace(mark, ''));
    open = true;
  }
  return out.flatMap(l => /:$/.test(l) && l.length < 45 ? [l] : l.split(/(?<=[a-zA-Z)°][.!])\s+(?=[A-Z])/).flatMap(splitTimes)).map(t => t.trim()).filter(t => t.length > 2);
}
const numbers = text => [...new Set((text.match(/\d+\s?min[a-z]*\s(?:and\s)?\d+\s?sec[a-z]*|\d+(?:[½¼¾]|\s\d\/\d)?(?:\s?(?:to|-|–)\s?\d+(?:[½¼¾]|\s\d\/\d)?)?\s?(?:°\s?[FC]?|degrees|seconds?|secs?\b|minutes?|mins?\b|hours?|cups?|tablespoons?|tbsp|teaspoons?|tsp|oz\b|ounces?|watts?|%)/gi) || []).map(s => s.trim()))];
/* ---------- Finding the numbers on a nutrition label ---------- */
function nutrition(text) {
  const t = text.replace(/\r/g, ''), check = [], one = (re, key, grams) => {
    const m = re.exec(t); if (!m) return null;
    let v = m[1].replace(/[Oo]/g, '0').replace(/[lI]/g, '1').replace(',', '.');
    // The letter g is often misread as a 9, so "8g" turns into "89".
    if (grams && !m[2] && /^\d+9$/.test(v)) { v = v.slice(0, -1); check.push(key); } else if (!m[2] && key !== 'cal') check.push(key);
    return +v;
  };
  const N = '[^\\dOo\\n]{0,6}([\\dOolI]+(?:[.,]\\d+)?)\\s?(g|mg|m9|mq)?', re = s => new RegExp(s + N, 'i');
  const r = { per: 'serving', cal: one(/calories(?!\s*(?:from|a day))[^\d]{0,12}(\d{1,4})()/i, 'cal'), fat: one(re('total\\s*fat'), 'fat', 1), sodium: one(re('sodium'), 'sodium'), carbs: one(re('total\\s*carb[a-z.]*'), 'carbs', 1), fiber: one(re('fib(?:er|re)'), 'fiber', 1), sugar: one(re('total\\s*sugars?'), 'sugar', 1) ?? one(re('(?:^|\\n)\\s*sugars?'), 'sugar', 1), protein: one(re('protein'), 'protein', 1) };
  const s = /serving size[:\s]*([^\n]{2,40})/i.exec(t); r.serving = s ? s[1].replace(/[|_~]/g, '').replace(/\((\d+)9\)/, '($1g)').trim() : '';
  if (r.cal === 0 || r.cal === null) check.push('cal');
  return { values: r, check: [...new Set(check)], found: ['cal', 'fat', 'sodium', 'carbs', 'fiber', 'sugar', 'protein'].filter(k => r[k] !== null).length };
}
/* ---------- Photos kept on this phone ---------- */
const db = () => new Promise((ok, no) => { const q = indexedDB.open('foodroulette-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('photos'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const act = async (mode, f) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('photos', mode), q = f(t.objectStore('photos')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const small = c => new Promise(ok => { const k = Math.min(1, 1300 / Math.max(c.width, c.height)), o = canvasOf(Math.round(c.width * k), Math.round(c.height * k)); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); o.toBlob(ok, 'image/jpeg', .72); });
const photos = { save: async (key, c) => { const b = await small(c); return act('readwrite', s => s.put(b, key)); }, get: key => act('readonly', s => s.get(key)), drop: key => act('readwrite', s => s.delete(key)), clear: () => act('readwrite', s => s.clear()) };
return { openPhoto, turn, read, steps, typed, numbers, nutrition, photos, small };
})();
