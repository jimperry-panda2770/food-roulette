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

test('damaged information is put aside whole', async ({ page, site }) => { const bad = JSON.stringify(data()).slice(0, 400); await site.open(page, bad); await expect(page.locator('main')).toBeVisible(); expect(await page.evaluate(k => localStorage.getItem(`${k}.damaged`), KEY)).toBe(bad); });

test('a backup file brings everything back exactly', async ({ page, site }) => {
  const all = data({ names: { [CODE]: { name: 'Tomato soup', brand: 'Red & Co', nut: null, pkg: null, steps: [], stepsFrom: '', maker: '', noDirs: true } } }); await site.open(page, all); await setting(page, 'Backup and erase'); const [file] = await Promise.all([page.waitForEvent('download'), press(page, 'Save a backup file')]), text = fs.readFileSync(await file.path(), 'utf8'); expect(file.suggestedFilename()).toBe('food-roulette-backup-2027-01-06.json'); expect(JSON.parse(text)).toEqual(all);
  await press(page, 'Erase everything'); await press(page, 'Go back'); expect(await saved(page)).toEqual(all); await page.locator('main').getByRole('button', { name: 'Backup and erase' }).click(); await press(page, 'Erase everything'); await press(page, 'Erase everything'); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Food Roulette'); expect((await saved(page)).foods).toEqual([]);
  await press(page, 'Skip setup'); await page.locator('#tour').getByRole('button', { name: 'Skip' }).click(); await press(page, 'Not now'); await setting(page, 'Backup and erase'); await pick(page, text); await expect(sheet(page)).toContainText('It has 7 foods and 3 picks.'); await press(page, 'Restore'); await expect.poll(() => saved(page)).toEqual(all);
});

test('files that aren’t a backup are refused, and nothing changes', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Backup and erase'); const before = await raw(page), good = JSON.stringify(data());
  for (const bad of ['', 'hello', good.slice(0, 500), '{}', 'null', '{"foods":"x","picks":[]}', '{"app":"needs-list","data":{"people":[]}}']) { await page.locator('#toast').evaluate(e => { e.textContent = ''; }); await pick(page, bad); await expect(page.locator('#toast')).toContainText('That isn\'t a Food Roulette backup file.'); expect(await raw(page)).toBe(before); }
});

test('two open windows stay in step', async ({ page, context, site }) => { await site.open(page); await tab(page, 'Shopping'); const other = await context.newPage(); await other.clock.install({ time: new Date('2027-01-06T08:00:00') }); await other.goto(site.url); await addShop(other, 'Tea'); await expect(page.locator('main')).toContainText('Tea'); await addShop(page, 'Milk'); await expect(other.locator('main')).toContainText('Milk'); expect((await saved(page)).shop.map(s => s.name)).toEqual(['Crackers', 'Dish soap', 'Tea', 'Milk']); });

test('a phone that won’t save says so', async ({ page, site }) => { await site.open(page); const before = await raw(page); await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); }; }); await addShop(page, 'Tea'); await expect(page.locator('.banner')).toContainText('isn\'t letting the app save'); expect(await raw(page)).toBe(before); });

test('erasing leaves our other apps alone', async ({ page, site }) => { await site.open(page, data(), { more: { 'needs-list.data': 'keep me', 'fun-roulette.data': 'me too' } }); await setting(page, 'Backup and erase'); await press(page, 'Erase everything'); await press(page, 'Erase everything'); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Food Roulette'); expect(await page.evaluate(() => [localStorage.getItem('needs-list.data'), localStorage.getItem('fun-roulette.data')])).toEqual(['keep me', 'me too']); });

// Files edited by hand or damaged in ways that are still JSON. Opening one may never leave the app stuck.
const ODD = { 'an unknown theme': { settings: { look: 'neon' } }, 'a theme named after something built in': { settings: { look: 'constructor' } }, 'an odd text size': { settings: { text: 'toString' } }, 'nothing where "seen" should be': { seen: null }, 'nothing where "skip" should be': { skip: null }, 'settings that aren’t settings': { settings: 'x' }, 'foods with odd parts': { foods: [food('a', 'Toast', { steps: 'x', qty: 'many', made: 'soon', nut: 7, pkg: [] }), null, 5, { id: 'n' }] }, 'names that aren’t words': { foods: [food('a', { x: 1 })], picks: [{ id: 'p', name: 7, at: 'x' }], shop: [{ id: 's', name: null }] } };
// Known and not fixed yet: the first and last leave the app stuck, even after closing it, and the middle one stops without a word. They are expected to fail. Once app.js is fixed, the tests will say
// "expected to fail, but passed". Then take the names out. Nothing else may be added here without Jim's yes.
const KNOWN = ['a theme named after something built in', 'nothing where "seen" should be', 'nothing where "skip" should be'];
for (const [what, odd] of Object.entries(ODD)) test(`restoring a file with ${what} never leaves the app stuck`, async ({ page, site }) => {
  test.fail(KNOWN.includes(what), 'Known and not fixed yet');
  await site.open(page); await setting(page, 'Backup and erase'); await pick(page, JSON.stringify({ ...data(), ...odd })); await Promise.race([sheet(page).getByRole('button', { name: 'Restore', exact: true }).waitFor(), page.locator('#toast', { hasText: 'That isn\'t' }).waitFor()]); if (await sheet(page).getByRole('button', { name: 'Restore', exact: true }).count()) { await press(page, 'Restore'); await expect(page.locator('#toast'), 'it says how it ended').toContainText('Restored.'); }
  await page.reload(); if (await sheet(page).isVisible()) await page.keyboard.press('Escape'); if (await page.locator('#tour').isVisible()) await page.keyboard.press('Escape'); await expect(page.locator('main h1')).toBeVisible();
});
