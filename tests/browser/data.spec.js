'use strict';
// People's saved information: it has to survive closing, damage, a full phone, backups and older versions.
const fs = require('node:fs'), { test, expect, KEY, saved, sheet, tab, setting } = require('./site.js'), { data, food, CODE } = require('../samples.js');
const press = (page, name) => sheet(page).getByRole('button', { name, exact: true }).click(), raw = page => page.evaluate(k => localStorage.getItem(k), KEY);
const pick = (page, text) => page.locator('#restore').setInputFiles({ name: 'file.json', mimeType: 'application/json', buffer: Buffer.from(text) });
const addShop = async (page, name) => { await tab(page, 'Shopping'); await page.getByLabel('Add something to buy').fill(name); await page.keyboard.press('Enter'); };

test('opening and changing the app keeps every part of what was saved', async ({ page, site }) => { await site.open(page); expect(await saved(page)).toEqual(data()); await addShop(page, 'Tea'); const now = await saved(page); expect(now.shop.pop().name).toBe('Tea'); expect(now).toEqual(data()); });

test('information from the first version, with parts missing, opens with sensible choices', async ({ page, site }) => {
  const bare = { id: 'a', name: 'Toast', qty: 2 }, rice = { id: 'b', kind: 'leftover', name: 'Rice', qty: 1, effort: 'quick', when: 'meal', made: '2027-01-05' }; await site.open(page, { foods: [bare, rice], picks: [{ id: 'p', foodId: 'a', name: 'Toast', at: '2027-01-01T12:00:00.000Z' }], shop: [], seen: data().seen, settings: { days: 2, autoShop: false } }); await tab(page, 'Foods'); await expect(page.locator('.ledger li')).toHaveCount(2); await addShop(page, 'Tea');
  const d = await saved(page); expect(d.foods[0]).toMatchObject({ ...bare, kind: 'food', effort: 'ready', when: 'any', steps: [] }); expect(d.foods[1]).toMatchObject(rice); expect(d.picks).toHaveLength(1); expect(d.settings).toMatchObject({ days: 2, runOut: 'off', look: 'diner', text: 'normal' }); expect(d.settings.autoShop).toBeUndefined();
});

test('the version note from before 2.3.0 is found and moved', async ({ page, site }) => { await site.open(page, data(), { more: { 'foodroulette.version': '2.2.0' } }); await expect(page.locator('#update')).toContainText(`Updated to version ${site.app.version}`); expect(await saved(page, 'food-roulette.version')).toBe(site.app.version); expect(await page.evaluate(() => localStorage.getItem('foodroulette.version'))).toBeNull(); });

test('only one food is ever the usual, and nothing is added to the others', async ({ page, site }) => {
  await site.open(page, data({ foods: [food('l', 'Rice', { kind: 'leftover', made: '2027-01-05', usual: true }), food('x', 'Tea', { usual: 'yes' }), food('a', 'Toast', { usual: true }), food('b', 'Soup', { usual: true })] })); await addShop(page, 'Milk'); const { foods } = await saved(page); expect(foods.map(f => f.usual)).toEqual([undefined, undefined, true, undefined]); expect(foods.map(f => 'usual' in f)).toEqual([false, false, true, false]);
});

test('damaged information is put aside whole', async ({ page, site }) => { const bad = JSON.stringify(data()).slice(0, 400); await site.open(page, bad); await expect(page.locator('main')).toBeVisible(); expect(await page.evaluate(k => localStorage.getItem(`${k}.damaged`), KEY)).toBe(bad); });

test('a backup file brings everything back exactly', async ({ page, site }) => {
  const all = data({ names: { [CODE]: { name: 'Tomato soup', brand: 'Red & Co', nut: null, pkg: null, steps: [], stepsFrom: '', maker: '', noDirs: true } } }); await site.open(page, all); await setting(page, 'Backup and erase'); const [file] = await Promise.all([page.waitForEvent('download'), press(page, 'Save a backup file')]), text = fs.readFileSync(await file.path(), 'utf8'); expect(file.suggestedFilename()).toBe('food-roulette-backup-2027-01-06.json'); expect(JSON.parse(text)).toEqual(all);
  await press(page, 'Erase everything'); await press(page, 'Go back'); expect(await saved(page)).toEqual(all); await page.locator('main').getByRole('button', { name: 'Backup and erase' }).click(); await press(page, 'Erase everything'); await press(page, 'Erase everything'); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Food Roulette'); expect((await saved(page)).foods).toEqual([]);
  await press(page, 'Skip setup'); await page.locator('#tour').getByRole('button', { name: 'Close' }).click(); await press(page, 'Not now'); await setting(page, 'Backup and erase'); await pick(page, text); await expect(sheet(page)).toContainText('It has 7 foods and 3 picks.'); await press(page, 'Restore'); await expect.poll(() => saved(page)).toEqual(all);
});

test('files that aren’t a backup are refused, and nothing changes', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Backup and erase'); const before = await raw(page), good = JSON.stringify(data());
  for (const bad of ['', 'hello', good.slice(0, 500), '{}', 'null', '{"foods":"x","picks":[]}', '{"app":"needs-list","data":{"people":[]}}']) { await page.locator('#toast').evaluate(e => { e.textContent = ''; }); await pick(page, bad); await expect(page.locator('#toast')).toContainText('That isn\'t a Food Roulette backup file.'); expect(await raw(page)).toBe(before); }
});

test('two open windows stay in step', async ({ page, context, site }) => { await site.open(page); await tab(page, 'Shopping'); const other = await context.newPage(); await other.clock.install({ time: new Date('2027-01-06T08:00:00') }); await other.goto(site.url); await addShop(other, 'Tea'); await expect(page.locator('main')).toContainText('Tea'); await addShop(page, 'Milk'); await expect(other.locator('main')).toContainText('Milk'); expect((await saved(page)).shop.map(s => s.name)).toEqual(['Crackers', 'Dish soap', 'Tea', 'Milk']); });

test('a phone that won’t save says so', async ({ page, site }) => { await site.open(page); const before = await raw(page); await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); }; }); await addShop(page, 'Tea'); await expect(page.locator('.banner')).toContainText('isn\'t letting the app save'); expect(await raw(page)).toBe(before); });

test('erasing leaves our other apps alone', async ({ page, site }) => { await site.open(page, data(), { more: { 'needs-list.data': 'keep me', 'fun-roulette.data': 'me too' } }); await setting(page, 'Backup and erase'); await press(page, 'Erase everything'); await press(page, 'Erase everything'); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Food Roulette'); expect(await page.evaluate(() => [localStorage.getItem('needs-list.data'), localStorage.getItem('fun-roulette.data')])).toEqual(['keep me', 'me too']); });

// Saved information that is damaged or edited, but still readable as JSON. It may never leave the app stuck, and every food has to stay.
const ODD = {
  'an unknown theme': { settings: { look: 'neon' } }, 'a theme named after something built in': { settings: { look: 'constructor' } }, 'an odd text size': { settings: { text: 'toString' } }, 'odd choices everywhere': { settings: { mode: 5, font: null, motion: 'full spin', steps: {}, wake: 'constructor', runOut: 'valueOf', days: 'x' } },
  'nothing where "seen" should be': { seen: null }, 'a word where "seen" should be': { seen: 'yes' }, 'nothing where "skip" should be': { skip: null }, 'a skip list that isn’t a list': { skip: { day: '2027-01-06', ids: 'x' } }, 'settings that aren’t settings': { settings: 'x' }, 'empty settings': { settings: null }, 'lists that aren’t lists': { picks: {}, shop: 'x', ideas: null, names: null }
};
const works = async page => { await expect(page.locator('main h1')).toBeVisible(); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result').or(page.locator('h1', { hasText: 'Spinning' }))).toBeVisible(); };
// Closes what the app shows by itself. The walkthrough is followed by "Put it on your phone", so wait until both are remembered as seen.
const settle = page => expect(async () => { if (await page.locator('dialog[open]').count()) await page.keyboard.press('Escape'); const { seen } = await saved(page); expect(seen?.all2 && seen.setup).toBe(true); expect(await page.locator('dialog[open]').count()).toBe(0); }).toPass({ timeout: 15_000 });
const names = async page => (await saved(page)).foods.map(f => f.name);

for (const [what, odd] of Object.entries(ODD)) test(`an app already holding ${what} opens again, with every food`, async ({ page, site }) => {
  await site.open(page, { ...data(), ...odd }); await settle(page); await tab(page, 'Foods'); await expect(page.locator('.ledger li')).toHaveCount(7); await tab(page, 'Spin'); await works(page); expect(await names(page)).toEqual(data().foods.map(f => f.name));
});

for (const [what, odd] of Object.entries(ODD).filter(([, o]) => !('picks' in o))) test(`restoring a file with ${what} works`, async ({ page, site }) => {
  await site.open(page, data({ foods: [food('mine', 'Mine')] })); await setting(page, 'Backup and erase'); await pick(page, JSON.stringify({ ...data(), ...odd })); await press(page, 'Restore'); await expect(page.locator('#toast')).toContainText('Restored.'); expect(await names(page)).toEqual(data().foods.map(f => f.name)); await page.reload(); await settle(page); await tab(page, 'Spin'); await works(page);
});

test('examples are never mixed into someone’s own foods', async ({ page, site }) => { await site.open(page, { ...data(), seen: null }); expect((await saved(page)).foods.some(f => f.sample)).toBe(false); await expect(page.locator('#sheet')).toBeHidden(); });

test('foods with odd parts are kept when they have a name', async ({ page, site }) => { await site.open(page, data({ foods: [food('a', 'Toast', { steps: 'x', qty: 'many', made: 'soon', nut: 7, pkg: [], where: 5, way: {} }), null, 5, { id: 'n' }, food('b', 7)], picks: [{ id: 'p', name: 7, at: 'x' }, { id: 'q', name: { a: 1 }, at: 5 }], shop: [{ id: 's', name: 9 }] })); for (const name of ['Foods', 'Shopping', 'Spin']) { await tab(page, name); await expect(page.locator('main h1')).toBeVisible(); } await tab(page, 'Foods'); await expect(page.locator('.ledger h2')).toHaveText(['7', 'Toast']); });

test('a restore that can’t be shown changes nothing, and says so', async ({ page, site }) => {
  site.edit('app.js', 'foods() {', "foods() { if (D.foods.some(f => f.name === 'Boom')) throw new Error('boom');"); await site.open(page); await tab(page, 'Foods'); await sheet(page).evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<input type="file" id="restore">'); }); const before = await raw(page); await pick(page, JSON.stringify(data({ foods: [food('x', 'Boom')] }))); await press(page, 'Restore');
  await expect(page.locator('#toast')).toContainText('That backup couldn\'t be used. Nothing changed.'); expect(await raw(page)).toBe(before); await expect(page.locator('.ledger li')).toHaveCount(7);
});
