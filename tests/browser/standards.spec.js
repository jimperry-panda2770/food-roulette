'use strict';
// What every one of our apps does the same way: the Back button, System, Feedback everywhere, and a picture that shows nothing private.
const { test, expect, saved, sheet, feed, tab, more, setting, answer } = require('./site.js'), { data, set, food } = require('../samples.js'), { watch, picture } = require('./private.js');
const INBOX = 'https://script.google.com/', NOTE = 'Press back again to leave.';
const press = page => page.evaluate(() => history.back()), here = (page, site) => page.url().startsWith(site.url), h1 = page => page.locator('main h1'), btn = (page, name) => sheet(page).getByRole('button', { name, exact: true }).click();

test('Back closes a pop-up, then goes back one screen at a time', async ({ page, site }) => {
  await site.open(page); for (const name of ['Foods', 'Shopping']) await tab(page, name); await more(page, 'My picks'); await expect(h1(page)).toHaveText('My picks'); await page.getByRole('button', { name: 'See every pick' }).click(); await press(page); await expect(sheet(page)).toBeHidden(); await expect(h1(page)).toHaveText('My picks');
  for (const name of ['Shopping', 'Foods', 'What should I eat?']) { await press(page); await expect(h1(page)).toHaveText(name); } await expect(page.locator('#backnote.on')).toHaveCount(0); await press(page); await expect(page.locator('#backnote')).toHaveText(NOTE); expect(here(page, site)).toBe(true); await press(page); await expect.poll(() => page.url()).toContain('icon-192.png');
});

test('Back from the answer shows the wheel again, and uses nothing up', async ({ page, site }) => {
  await site.open(page); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result')).toBeVisible(); await press(page); await expect(h1(page)).toHaveText('What should I eat?'); expect((await saved(page)).foods).toEqual(data().foods); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result')).toBeVisible();
});

test('Back during a spin shows the answer', async ({ page, site }) => { await site.open(page, set({ motion: 'full' })); await page.locator('main .btn.main').click(); await expect(h1(page)).toHaveText('Spinning…'); await press(page); await expect(page.locator('h1.result')).toBeVisible(); expect(here(page, site)).toBe(true); });

for (const way of ['Back', 'Escape']) test(`${way} asks before something typed in a pop-up is lost`, async ({ page, site }) => {
  const go = () => (way === 'Back' ? press(page) : page.keyboard.press('Escape')); await site.open(page); await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Cereal' }).click(); await btn(page, 'Edit'); await go(); await expect(sheet(page)).toBeHidden(); // nothing changed, so no question
  await page.getByRole('button', { name: 'More for Cereal' }).click(); await btn(page, 'Edit'); const name = sheet(page).getByLabel('What is it?'); await name.fill('Oat rings'); await go(); await page.getByRole('button', { name: 'Keep going' }).click(); await expect(name).toHaveValue('Oat rings'); await go(); await page.getByRole('button', { name: 'Leave without saving' }).click(); await expect(sheet(page)).toBeHidden(); expect((await saved(page)).foods).toEqual(data().foods);
});

test('Back asks before something typed on the shopping screen is lost', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Shopping'); await page.locator('#need').fill('Oranges'); await press(page); await page.getByRole('button', { name: 'Keep going' }).click(); await expect(page.locator('#need')).toHaveValue('Oranges'); await press(page); await page.getByRole('button', { name: 'Leave without saving' }).click(); await expect(h1(page)).toHaveText('What should I eat?');
  await tab(page, 'Shopping'); await page.locator('#need').fill('Oranges'); await page.locator('#shopform button').click(); await press(page); await expect(h1(page)).toHaveText('What should I eat?'); expect((await saved(page)).shop.map(s => s.name)).toContain('Oranges');
});

test('Back in setup and the walkthrough stays in the app', async ({ page, site }) => { await site.open(page, null); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Food Roulette'); await press(page); await expect(page.locator('#tour')).toBeVisible(); await press(page); await expect(page.locator('#tour')).toBeHidden(); expect(here(page, site)).toBe(true); expect((await saved(page)).seen.all2).toBe(true); });

test('a timer survives Back', async ({ page, site }) => { await site.open(page); await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Tomato soup' }).click(); await btn(page, 'How to make it'); await btn(page, 'Done, next'); await sheet(page).locator('.timer').click(); await press(page); await expect(sheet(page)).toBeHidden(); await expect(page.locator('#timer')).toContainText('Tomato soup'); await press(page); await expect(page.locator('#timer')).toContainText('Tomato soup'); });

test('light and dark says System, and an earlier choice is kept', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Colors'); await expect(sheet(page).locator('.seg span')).toHaveText(['System', 'Light', 'Dark']); await expect(sheet(page).getByRole('radio', { name: 'System' })).toBeChecked(); await sheet(page).getByRole('radio', { name: 'Dark' }).check(); expect((await saved(page)).settings.mode).toBe('dark'); await btn(page, 'Done'); await setting(page, 'Sound and motion'); await expect(sheet(page).getByRole('radio', { name: 'System' })).toBeVisible();
});

/* ---------- Feedback ---------- */
const sendIt = page => feed(page).getByRole('button', { name: 'Send', exact: true }).click();

test('feedback opens over a half-filled form without losing it, and can send another', async ({ page, site }) => {
  const got = await answer(page, INBOX, () => ({ ok: true })); await site.open(page); await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Cereal' }).click(); await btn(page, 'Edit'); await sheet(page).getByLabel('What is it?').fill('Half typed'); await sheet(page).getByRole('button', { name: 'Feedback' }).click();
  for (const words of ['One', 'Two']) { await feed(page).getByRole('textbox').fill(words); await sendIt(page); await expect(page.locator('dialog.working')).toContainText('Sent. Thank you!'); await page.locator('dialog.working').click(); if (words === 'One') await feed(page).getByRole('button', { name: 'Send another' }).click(); }
  await feed(page).getByRole('button', { name: 'Done' }).click(); await expect(feed(page)).toBeHidden(); await expect(sheet(page).getByLabel('What is it?')).toHaveValue('Half typed'); const sent = got.map(g => JSON.parse(g.body)); expect(sent.map(m => m.comment)).toEqual(['One', 'Two']); for (const m of sent) { expect(m.details).toMatch(/^Screen: One food\. /); expect(m.details).not.toMatch(/cereal|half/i); expect(m).not.toHaveProperty('picture'); }
  await btn(page, 'Save'); expect((await saved(page)).foods[2].name).toBe('Half typed');
});

test('feedback can be reached in setup and the walkthrough', async ({ page, site }) => { await site.open(page, null); await sheet(page).getByRole('button', { name: 'Feedback' }).click(); await expect(feed(page)).toContainText('Screen: Setup.'); await page.keyboard.press('Escape'); await expect(feed(page)).toBeHidden(); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Food Roulette'); await btn(page, 'Skip setup'); await page.locator('#tour').getByRole('button', { name: 'Feedback' }).click(); await expect(feed(page)).toContainText('Screen: Walkthrough.'); await page.keyboard.press('Escape'); await expect(page.locator('#tour')).toBeVisible(); });

test('the picture and details go only if their boxes are ticked, and never hold up the words', async ({ page, site }) => {
  const got = await answer(page, INBOX, n => (n === 2 ? { ok: false, error: 'That message is too long.' } : { ok: true })); await site.open(page); const open = () => page.locator('header').getByRole('button', { name: 'Feedback' }).click(), last = () => JSON.parse(got.at(-1).body);
  await open(); const box = feed(page).getByRole('checkbox', { name: /Add this picture/ }); await expect(box).not.toBeChecked(); await expect(feed(page)).toContainText('Words and photos are covered.'); await feed(page).getByRole('checkbox', { name: /Include where/ }).uncheck(); await feed(page).getByRole('textbox').fill('Plain'); await sendIt(page); await expect.poll(() => got.length).toBe(1); expect(last()).not.toHaveProperty('details'); expect(last()).not.toHaveProperty('picture');
  await page.locator('dialog.working').click(); await feed(page).getByRole('button', { name: 'Send another' }).click(); await box.check(); await feed(page).getByRole('textbox').fill('With a picture'); await sendIt(page); await expect.poll(() => got.length).toBe(3); expect(JSON.parse(got[1].body).picture).toMatch(/^data:image\/jpeg;base64,/); expect(last()).toMatchObject({ comment: 'With a picture' }); expect(last()).not.toHaveProperty('picture'); await expect.poll(() => saved(page, 'food-roulette.outbox')).toEqual([]);
});

for (const text of ['normal', 'large', 'xl', 'xxl']) test(`the five stars stay on one row, ${text} text`, async ({ page, site }) => { await page.setViewportSize({ width: 320, height: 568 }); await site.open(page, set({ text, font: 'lexend' })); await page.locator('header').getByRole('button', { name: 'Feedback' }).click(); const at = await feed(page).locator('.stars label').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => [Math.round(r.top), r.right <= innerWidth])); expect(at).toHaveLength(5); expect(new Set(at.map(a => a[0])).size).toBe(1); expect(at.every(a => a[1])).toBe(true); });

/* ---------- The picture shows nothing private. Everything here is made up ---------- */
const SECRETS = ['Zelda', 'Quimby', 'Marmalade', '$482.17', 'DUCK42'], none = (got, where) => { for (const s of SECRETS) expect(got.words, `${where}: ${s}`).not.toContain(s); expect(got.photos, `${where}: photos`).toBe(0); expect(got.shot, `${where}: a picture was made`).toMatch(/^data:image\/jpeg/); };
const secret = () => {
  const d = data(), words = 'Zelda Quimby Marmalade $482.17 DUCK42'; for (const f of d.foods) Object.assign(f, { name: `${words} ${f.id}`, brand: 'Quimby', steps: f.kind === 'food' ? [`Zelda heats it 2 minutes`, 'Marmalade on top'] : [], stepsFrom: f.kind === 'food' ? 'web' : '' }); Object.assign(d.foods[0], { pkg: { storage: words, warning: words, ingredients: words, quantity: 'Zelda', allergens: ['quimby Zelda'], traces: ['Marmalade'] }, nut: { ...d.foods[0].nut, serving: 'Quimby' } });
  for (const p of d.picks) p.name = `${words} pick`; for (const x of d.shop) x.name = `${words} ${x.id}`; d.ideas = [{ id: 'old', text: words }]; Object.assign(d.settings, { wake: 'other', wakeOwn: 'Zelda' }); return d;
};

// While a message covers the screen, such as Getting the ideas, Feedback does nothing. So this waits for each screen to open.
test('no screen shows a made-up private detail in the picture', async ({ page, site }) => {
  test.setTimeout(150_000); await watch(page); await answer(page, INBOX, () => ({ ok: true, ideas: { limit: 1, now: [], planned: [], live: [] } })); await site.open(page, secret()); const see = async (where, words) => { const got = await picture(page); none(got, where); if (words) expect(got.words, where).toContain(words); }, shut = () => page.keyboard.press('Escape');
  await see('Spin', 'What should I eat?'); await page.locator('.chip').click(); await see('Choose from', 'How much effort?'); await shut(); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result')).toBeVisible(); await see('the answer', 'Eat this'); await page.getByRole('button', { name: 'Eat this' }).click(); await see('eating', 'having this'); await btn(page, 'Yes, I\'m having this'); await see('done'); while (await page.locator('dialog[open]').count()) await shut(); // using the last one asks about shopping first
  for (const [name, words] of [['Foods', 'Eat'], ['Shopping', 'Bought it']]) { await tab(page, name); await see(name, words); }
  await page.locator('main .dots').first().click(); await see('a shopping item', 'Remove from the list'); await shut(); await page.getByRole('button', { name: 'Bought everything' }).click(); await see('Bought everything'); await shut(); await page.locator('#need').fill('Zelda'); await see('something typed'); await page.locator('#need').fill('');
  await tab(page, 'Foods'); await page.locator('#seek').fill('Quimby'); await see('a search'); await page.locator('#seek').fill('');
  for (const row of ['How to make it', 'Edit', 'Nutrition and package', 'Snap the package again', 'Snap the directions', 'Paste or type directions']) { await page.locator('.ledger li', { hasText: 'f-soup' }).locator('.dots').click(); await see('a food', 'Edit'); const b = sheet(page).getByRole('button', { name: row, exact: true }); if (await b.count()) { await b.click(); await see(row); } await shut(); if (await page.locator('#leave').isVisible()) await page.getByRole('button', { name: 'Leave without saving' }).click(); await expect(sheet(page)).toBeHidden(); }
  await page.locator('.ledger').getByRole('button', { name: /^Throw out/ }).first().click(); await see('Throw out'); await shut(); await tab(page, 'Add'); await see('Add', 'Scan a barcode'); await sheet(page).locator('#have').fill('Zelda'); await btn(page, 'Add as a food'); await expect(sheet(page)).toContainText('Zelda is on the wheel'); await see('added'); await btn(page, 'Leftovers from another day'); await see('Leftovers', 'Portions'); await shut();
  await more(page, 'My picks'); await see('My picks'); await page.getByRole('button', { name: 'See every pick' }).click(); await see('every pick'); await shut(); await tab(page, 'More'); await see('More', 'Vote on ideas'); await shut(); await more(page, 'Settings'); await see('Settings', 'Voice helper');
  for (const name of ['Colors', 'Text', 'Sound and motion', 'Leftovers', 'Shopping list', 'Voice helper', 'Nutrition', 'Examples', 'Setup and walkthroughs', 'Backup and erase']) { await page.locator('main .ln', { hasText: name }).first().click(); await see(`Settings, ${name}`); await shut(); }
  await page.locator('header').getByRole('button', { name: 'Help' }).click(); await see('Help', 'The Back button'); await sheet(page).locator('#hs').fill('Zelda'); await see('a Help search'); await sheet(page).locator('#hs').fill(''); await shut(); for (const name of ['What\'s new', 'Share this app', 'Put it on your phone', 'Vote on ideas', 'About this app']) { await more(page, name); await expect(page.locator('#sheet-title')).toHaveText(name); await see(name); await shut(); }
});

test('a photo and a running timer are covered in the picture', async ({ page, site }) => {
  await watch(page); await site.open(page, { ...secret(), foods: [food('a', 'Zelda', { steps: ['Quimby heats it 2 minutes.'], stepsFrom: 'web' })] }); await tab(page, 'Foods'); await page.locator('main .dots').click(); await btn(page, 'How to make it'); await sheet(page).locator('.timer').click(); await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 40; const i = new Image(); i.src = c.toDataURL(); await i.decode(); document.querySelector('#how').append(i); }); none(await picture(page), 'steps'); await page.keyboard.press('Escape'); none(await picture(page), 'the timer bar');
});

for (const [row, title] of [['Scan a barcode', 'Scan a barcode'], ['Snap the directions', 'Snap the directions']]) test(`the live camera view is covered in the picture: ${title}`, async ({ page, site }) => {
  await watch(page); await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'); setInterval(() => { g.fillStyle = '#f00'; g.fillRect(0, 0, 320, 240); }, 30); g.fillRect(0, 0, 320, 240); return c.captureStream(30); }; });
  await site.open(page); if (row === 'Scan a barcode') { await tab(page, 'Add'); await btn(page, row); } else { await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Tomato soup' }).click(); await btn(page, row); }
  await expect(page.locator('#sheet-title')).toHaveText(title); await expect.poll(() => page.locator('#cam video').evaluate(v => v.videoWidth)).toBe(320); none(await picture(page), title);
});

/* ---------- The Spin screen fits ---------- */
const room = page => page.evaluate(() => { const nav = document.querySelector('nav.tabs').getBoundingClientRect().top, low = l => Math.max(0, ...[...document.querySelectorAll(l)].map(b => b.getBoundingClientRect().bottom)); return { main: low('.hero .btn.main') <= nav, all: low('.hero button') <= nav + 1 }; });
for (const [width, height] of [[320, 568], [360, 640], [390, 844], [667, 375], [740, 360]]) for (const text of ['normal', 'xxl']) test(`the buttons fit on the Spin screen, ${width} by ${height}, ${text} text`, async ({ page, site }) => {
  await page.setViewportSize({ width, height }); await site.open(page, set({ text })); expect(await room(page), 'before a spin').toEqual({ main: true, all: true });
  // Every food in turn, because the wheel's choice is up to chance (Old stew is too old to come up), and one with the longest name and details anyone can type
  const long = food('f-long', 'Extra cheesy chicken and broccoli casserole with breadcrumbs', { brand: 'The Very Long Made-Up Kitchen Company', qty: 12 });
  for (const f of [...data().foods.filter(x => x.qty !== 0 && x.name !== 'Old stew'), long]) {
    await page.evaluate(([key, d]) => localStorage.setItem(key, JSON.stringify(d)), [site.key, { ...set({ text }), foods: [f] }]); await page.reload(); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result')).toHaveText(f.name); const got = await room(page); expect(got.main, `the answer, ${f.name}`).toBe(true); if (text === 'normal' && f !== long) expect(got.all, `the answer, every button, ${f.name}`).toBe(true);
    if (width > height) expect(await page.evaluate(() => document.querySelector('.wheelbox').getBoundingClientRect().right <= document.querySelector('.hero .btn.main').getBoundingClientRect().left)).toBe(true);
  }
});
