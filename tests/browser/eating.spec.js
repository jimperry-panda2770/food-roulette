'use strict';
// Choosing something to eat: the wheel, what happens after, leftovers that are too old, and kitchen timers.
const { test, expect, saved, sheet, tab } = require('./site.js'), { data, set, food } = require('../samples.js');
const press = (page, name) => sheet(page).getByRole('button', { name, exact: true }).click(), result = page => page.locator('h1.result'), one = async (page, id) => (await saved(page)).foods.find(f => f.id === id);
const row = (page, name) => page.locator('.ledger li', { hasText: name });
const only = (...foods) => data({ foods, picks: [], shop: [] });

test('the wheel only holds what can be eaten now', async ({ page, site }) => {
  await site.open(page); await expect(page.locator('#disc path')).toHaveCount(5); const seen = new Set(); await page.locator('main .btn.main').click(); for (let i = 0; i < 5; i++) { seen.add(await result(page).innerText()); if (i < 4) await page.getByRole('button', { name: 'Spin again' }).click(); }
  expect([...seen].sort()).toEqual(['Cereal', 'Chicken & rice', 'Chili', 'Tomato soup', 'Zoë’s "best" chips'].sort()); // never the same twice, and never the old stew or the crackers that ran out
});

test('a full spin lands on a food, and an extra tap can’t skip it', async ({ page, site }) => {
  await site.open(page, { ...set({ motion: 'full' }), foods: [food('a', 'Toast'), food('b', 'Soup')] }); await page.locator('main .btn.main').click(); await expect(page.locator('h1')).toHaveText('Spinning…'); await expect(page.locator('main .btn.main')).toBeDisabled(); await expect(page.locator('h1')).toHaveText('It stopped!', { timeout: 9000 }); await expect(result(page)).toHaveText(/Toast|Soup/);
});

test('a phone set to less motion is asked first, and the answer is remembered', async ({ page, site }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await site.open(page, set({ motion: 'phone' })); await page.locator('main .btn.main').click(); await expect(page.locator('#sheet-title')).toHaveText('Want to see the wheel spin?'); await press(page, 'No, just show the food'); await expect(result(page)).toBeVisible(); expect((await saved(page)).settings.motion).toBe('off');
});

test('eating uses one, counts the pick, and can be undone', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Foods'); await row(page, 'Tomato soup').getByRole('button', { name: 'Eat' }).click(); await expect(sheet(page)).toContainText('You\'ve picked this twice.'); await expect(sheet(page)).toContainText('2 left now'); await press(page, 'Yes, I\'m having this'); await expect(sheet(page)).toContainText('Picked 3 times so far.'); expect((await one(page, 'f-soup')).qty).toBe(1); expect((await saved(page)).picks).toHaveLength(4);
  await press(page, 'Undo'); expect(await saved(page)).toEqual(data());
});

test('the last one asks about the shopping list', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Foods'); await row(page, 'chips').getByRole('button', { name: 'Eat' }).click(); await press(page, 'Yes, I\'m having this'); await press(page, 'Yes, add it'); await expect(sheet(page)).toContainText('It\'s on your shopping list.'); const d = await saved(page); expect(d.foods.find(f => f.id === 'f-chips').qty).toBe(0); expect(d.shop.map(s => s.name)).toEqual(['Crackers', 'Dish soap', 'Zoë’s "best" chips']);
  await press(page, 'Undo'); expect(await saved(page)).toEqual(data());
});

for (const [mode, listed] of [['auto', true], ['off', false]]) test(`running out can be set to ${mode === 'auto' ? 'add it by itself' : 'do nothing'}`, async ({ page, site }) => {
  await site.open(page, { ...only(food('a', 'Toast')), settings: set({ runOut: mode }).settings }); await tab(page, 'Foods'); await row(page, 'Toast').getByRole('button', { name: 'Eat' }).click(); await press(page, 'Yes, I\'m having this'); await expect(sheet(page)).toContainText('That was the last one.'); expect((await saved(page)).shop.length > 0).toBe(listed);
});

test('Not today keeps a food off until tomorrow', async ({ page, site }) => {
  await site.open(page, only(food('a', 'Toast'))); await page.locator('main .btn.main').click(); await page.getByRole('button', { name: 'Not today' }).click(); await expect(page.locator('main')).toContainText('The wheel is empty'); await page.reload(); await expect(page.locator('main')).toContainText('The wheel is empty'); await page.clock.setFixedTime(new Date('2027-01-07T08:00:00')); await page.reload(); await expect(page.locator('#disc circle')).toHaveCount(1); await expect(page.locator('main .btn.main')).toHaveText('Spin');
});

test('choosing meals or no cooking narrows the wheel', async ({ page, site }) => { await site.open(page); await page.locator('.chip').click(); await sheet(page).getByRole('radio', { name: 'Snack' }).check(); await expect(page.locator('#fits')).toHaveText('2 foods on the wheel'); await sheet(page).getByRole('radio', { name: 'No cooking' }).check(); await press(page, 'Done'); await expect(page.locator('.chip')).toContainText('Snack, No cooking'); });

test('old leftovers come off the wheel, and are shown to throw out', async ({ page, site }) => {
  await site.open(page); await expect(page.getByRole('navigation')).toContainText('1 old leftover to throw out'); await tab(page, 'Foods'); const old = page.locator('.ledger li').first(); await expect(old).toHaveClass(/yuck/); await expect(old).toContainText('Too old, 7 days'); await expect(old.getByRole('button', { name: 'Eat' })).toHaveCount(0); await expect(row(page, 'Chicken & rice')).toContainText('2 days left'); await expect(row(page, 'Chili')).toContainText('frozen');
  await old.getByRole('button', { name: 'Throw out' }).click(); await press(page, 'Yes, it\'s gone'); expect(await one(page, 'l-stew')).toBeUndefined();
});

test('leftovers become too old overnight, while the app stays open', async ({ page, site }) => {
  await site.open(page, only(food('l', 'Rice', { kind: 'leftover', made: '2027-01-03' })), { at: '2027-01-06T23:59:30' }); await tab(page, 'Foods'); await expect(row(page, 'Rice')).toContainText('last day'); await page.clock.setFixedTime(new Date('2027-01-07T07:00:00')); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await expect(row(page, 'Rice')).toContainText('Too old, 4 days');
});

test('nobody can keep leftovers past four days, even from an edited file', async ({ page, site }) => { await site.open(page, { ...only(food('l', 'Rice', { kind: 'leftover', made: '2027-01-01' })), settings: set({ days: 99 }).settings }); await tab(page, 'Foods'); await expect(row(page, 'Rice')).toContainText('Too old, 5 days'); });

test('steps go one at a time, and a step with a time has a timer that rings', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Tomato soup' }).click(); await press(page, 'How to make it'); await expect(sheet(page)).toContainText('Step 1 of 3'); await press(page, 'Done, next'); await press(page, 'Start 2-minute timer'); await expect(page.locator('#timer')).toContainText('Tomato soup'); await page.clock.runFor(30_000); await expect(page.locator('#tleft')).toHaveText(/1:(30|29|28) left/);
  await page.clock.runFor(95_000); const alarm = page.locator('#alarm'); await expect(alarm).toContainText('Time’s up!'); await expect(alarm).toContainText('Tomato soup'); await page.clock.runFor(120_000); await expect(alarm).toContainText('It ended 2 minutes ago'); await alarm.getByRole('button', { name: 'OK, I heard it' }).click(); await expect(alarm).toBeHidden(); expect(await saved(page, 'food-roulette.clock')).toBeNull();
});

test('a timer that ended while the app was closed says when', async ({ page, site, errors }) => { const end = new Date('2027-01-06T07:20:00').getTime(); await site.open(page, data(), { more: { 'food-roulette.clock': JSON.stringify({ name: 'Boxed pasta', sec: 600, key: 'x', end }) } }); await expect(page.locator('#alarm')).toContainText('Boxed pasta'); await expect(page.locator('#alarm')).toContainText('It ended 40 minutes ago'); expect(errors.filter(e => !/navigator\.vibrate/.test(e))).toEqual([]); errors.length = 0; }); // Chrome won't buzz the phone before the first tap, and says so

test('a second timer asks before replacing the first', async ({ page, site }) => {
  await site.open(page, { ...only(food('a', 'Toast', { steps: ['Heat 10 minutes.', 'Rest 1 minute.'], stepsFrom: 'web' })), settings: set({ steps: 'all' }).settings }); await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Toast' }).click(); await press(page, 'How to make it'); await press(page, 'Start 10-minute timer'); await expect(sheet(page)).toContainText('Keep Food Roulette open until it rings.'); await sheet(page).locator('.tcard .btn.main').click(); await press(page, 'Start 1-minute timer'); await expect(sheet(page)).toContainText('Your Toast timer still has'); await press(page, 'Keep the first one'); expect((await saved(page, 'food-roulette.clock')).sec).toBe(600); await page.locator('#timer').getByRole('button', { name: 'Stop timer' }).click({ force: true }).catch(() => {}); await page.keyboard.press('Escape'); await page.locator('#timer').getByRole('button', { name: 'Stop timer' }).click(); await expect(page.locator('#timer')).toBeEmpty();
});

test('it works from the keyboard', async ({ page, site }) => { await site.open(page); await page.locator('main .btn.main').focus(); await page.keyboard.press('Enter'); await expect(result(page)).toBeFocused(); await page.locator('main .btn.main').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#sheet-title')).toBeFocused(); await page.keyboard.press('Escape'); await expect(sheet(page)).toBeHidden(); });
test('it works by touch', async ({ page, site, hasTouch }) => { test.skip(!hasTouch, 'Only on the phone size.'); await site.open(page); await page.locator('.wheelbox').tap(); await expect(result(page)).toBeVisible(); await page.getByRole('button', { name: 'Eat this' }).tap(); await sheet(page).getByRole('button', { name: 'Yes, I\'m having this' }).tap(); expect((await saved(page)).picks).toHaveLength(4); });
