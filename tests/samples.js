'use strict';
// Made-up information for the tests. Never use a real person's. The day is Wednesday, January 6, 2027.
const DAY = '2027-01-06', NOON = '2027-01-06T08:00:00', CODE = '0000000000017'; // a barcode that adds up but belongs to nothing
const SEEN = { samples: true, wizard: true, all: true, all2: true, setup: true, exnote: true, timer: true };
const settings = { days: 3, older: true, runOut: 'ask', wake: '', wakeOwn: '', nutrition: true, motion: 'off', sound: false, text: 'normal', steps: 'one', look: 'diner', mode: 'phone', font: 'plain', contrast: false };
const food = (id, name, more = {}) => ({ id, kind: 'food', name, brand: '', code: '', qty: 1, effort: 'ready', when: 'any', steps: [], made: '2027-01-01', where: 'fridge', paused: false, nut: null, pkg: null, stepsFrom: '', maker: '', noDirs: false, ...more });
const foods = () => [
  food('f-soup', 'Tomato soup', { brand: 'Red & Co', code: CODE, qty: 2, effort: 'quick', when: 'meal', nut: { serving: '1 cup', per: 'serving', from: 'db', cal: 90, sodium: 480 }, pkg: { storage: 'Keep cool.', warning: '', ingredients: 'Tomatoes, water, salt', quantity: '10 oz', allergens: ['milk'], traces: [] }, steps: ['Pour the soup in a bowl.', 'Microwave for 2 minutes.', 'Stir, then let it stand 1 minute.'], stepsFrom: 'db' }),
  food('f-chips', 'Zoë’s "best" chips', { when: 'snack' }), food('f-cereal', 'Cereal', { qty: null }), food('f-crackers', 'Crackers', { qty: 0, when: 'snack' }),
  food('l-rice', 'Chicken & rice', { kind: 'leftover', qty: 2, effort: 'quick', when: 'meal', made: '2027-01-05' }), food('l-stew', 'Old stew', { kind: 'leftover', effort: 'quick', when: 'meal', made: '2026-12-30' }), food('l-chili', 'Chili', { kind: 'leftover', effort: 'quick', when: 'meal', made: '2026-12-01', where: 'freezer' })
];
const pick = (id, foodId, name, at) => ({ id, sample: false, foodId, name, at });
const picks = () => [pick('p1', 'f-soup', 'Tomato soup', '2027-01-02T17:00:00.000Z'), pick('p2', 'f-soup', 'Tomato soup', '2027-01-04T17:00:00.000Z'), pick('p3', 'f-chips', 'Zoë’s "best" chips', '2027-01-05T17:00:00.000Z')];
const shop = () => [{ id: 's1', foodId: 'f-crackers', name: 'Crackers', sample: false }, { id: 's2', foodId: '', name: 'Dish soap' }];
// Always a separate copy, so that a test that changes its own can't change the next one's.
const data = (over = {}) => structuredClone({ v: 1, foods: foods(), picks: picks(), shop: shop(), ideas: [], names: {}, seen: SEEN, skip: { day: '', ids: [] }, settings, ...over });
const set = change => data({ settings: { ...settings, ...change } });

// A pretend answer to "which ideas can I vote on?"
const ideas = () => ({ ok: true, ideas: { limit: 2, now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', group: 'Today', more: 'Shown at the top.' }, { id: 'c', idea: 'More pictures', group: 'Today' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { DAY, NOON, CODE, SEEN, food, data, set, ideas };
