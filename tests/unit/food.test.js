'use strict';
// The cooking guides, and turning words from a package or a web page into steps.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), { ROOT } = require('./helpers.js');
const box = { document: { baseURI: 'https://example.com/' }, URL }; box.window = box; vm.createContext(box);
for (const name of ['guides.js', 'label.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, name), 'utf8'), box, { filename: name });
const guides = box.FOOD_GUIDES, reader = box.PackageReader, plain = x => JSON.parse(JSON.stringify(x));

test('every guide can be used: a name, an effort, and steps in every way', () => {
  assert.ok(guides.length > 10);
  for (const g of guides) { assert.ok(['food', 'leftover'].includes(g.kind) && g.key && g.name, g.name); assert.ok(['ready', 'quick', 'cook'].includes(g.effort), g.name); assert.ok(g.ways.length, g.name); for (const w of g.ways) assert.ok(w.steps.length && w.steps.every(s => typeof s === 'string' && s.length > 3), `${g.name}, ${w.name}`); assert.equal(new Set(g.ways.map(w => w.name)).size, g.ways.length, `${g.name} has two ways with the same name`); }
  assert.equal(new Set(guides.map(g => g.key)).size, guides.length, 'no key is used twice');
});
test('leftovers always have a guide to fall back on, with a way to heat them from frozen', () => { const any = guides.find(g => g.key === 'l-any'); assert.ok(any && any.ways.some(w => w.frozen)); });
test('heated leftovers say to check that they’re hot enough', () => { for (const g of guides.filter(x => x.kind === 'leftover')) for (const w of g.ways.filter(x => x.name !== 'Cold')) assert.match(w.steps.join(' '), /165|hot|full boil/i, `${g.name}, ${w.name}`); });
test('a pasted paragraph becomes steps', () => assert.deepEqual(plain(reader.typed('Cook on high for 3 minutes. Stir well. Let stand 1 minute.')), ['Cook on high for 3 minutes.', 'Stir well.', 'Let stand 1 minute.']));
test('numbered lines lose their numbers but keep their amounts', () => assert.deepEqual(plain(reader.steps('1. Heat oven to 400°F.\n2. Bake for 20 minutes.\n3. Cool 5 minutes.')), ['Heat oven to 400°F.', 'Bake for 20 minutes.', 'Cool 5 minutes.']));
test('microwave and oven directions stay apart', () => { const s = plain(reader.steps('Microwave: Heat 2 minutes. Oven: Bake 30 minutes.')); assert.ok(s.findIndex(x => /^Microwave:?$/.test(x)) < s.indexOf('Heat 2 minutes.') && s.indexOf('Heat 2 minutes.') < s.findIndex(x => /^Oven:?$/.test(x)), s.join(' | ')); });
test('times and temperatures are pointed out', () => assert.deepEqual(plain(reader.numbers('Bake at 400°F for 20 minutes, then rest 45 seconds.')), ['400°F', '20 minutes', '45 seconds']));
test('a nutrition label is read, and doubtful numbers are marked', () => { const r = plain(reader.nutrition('Serving size 1 cup (240g)\nCalories 90\nTotal Fat 2g\nSodium 480mg\nTotal Carbohydrate 20g\nDietary Fiber 3g\nTotal Sugars 129\nProtein 4g')); assert.equal(r.found, 7); assert.equal(r.values.cal, 90); assert.equal(r.values.sodium, 480); assert.equal(r.values.sugar, 12); assert.ok(r.check.includes('sugar')); assert.equal(r.values.serving, '1 cup (240g)'); });
