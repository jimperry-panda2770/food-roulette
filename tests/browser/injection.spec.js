'use strict';
// Script and HTML injection: words from people, files and other services must be shown as words. They may never become part of the page.
const { test, expect, saved, sheet, tab, more, setting, answer } = require('./site.js'), { CODE, data, food, ideas } = require('../samples.js');
const FACTS = 'https://world.openfoodfacts.org/', INBOX = 'https://script.google.com/', press = (page, name) => sheet(page).getByRole('button', { name, exact: true }).click();
// Each one would leave "data-evil" behind.
const TAG = '<img src=x data-evil onerror="window.evil=1">', SHORT = '<i data-evil>x</i>', QUOTE = '" data-evil x="';
const AWFUL = { 'a picture that runs code': TAG, 'a short tag': SHORT, 'breaking out of a label': QUOTE, 'breaking out of a label with the other quote': "' data-evil x='" };
const harmless = async (page, where) => { expect(await page.evaluate(() => [...document.querySelectorAll('[data-evil], #app script, dialog script, iframe, object, embed')].map(e => e.outerHTML)), where).toEqual([]); expect(await page.evaluate(() => window.evil), where).toBeUndefined(); };

// Harmful words in every place that holds words.
const poison = bad => {
  const d = data(); for (const f of d.foods) Object.assign(f, { name: `${bad} ${f.id}`, brand: bad, steps: f.kind === 'food' ? [bad, `${bad} 2 minutes`] : [], stepsFrom: f.kind === 'food' ? 'web' : '', where: f.where, way: bad, guide: bad }); Object.assign(d.foods[0], { stepsFrom: 'db', noDirs: true, nut: { ...d.foods[0].nut, serving: bad }, pkg: { storage: bad, warning: bad, ingredients: bad, quantity: bad, allergens: [bad], traces: [bad] } });
  for (const p of d.picks) p.name = bad; for (const x of d.shop) x.name = `${bad} ${x.id}`; d.ideas = [{ id: 'old', text: bad }]; Object.assign(d.settings, { wake: 'other', wakeOwn: bad }); return d;
};
async function everyScreen(page) {
  for (const name of ['Spin', 'Foods', 'Shopping']) { await tab(page, name); await harmless(page, name); const rows = page.locator('main .dots'); for (let i = 0, n = await rows.count(); i < n; i++) { await rows.nth(i).click(); await harmless(page, `${name}, dots ${i + 1}`); for (const b of ['Edit', 'Nutrition and package', 'How to make it', 'Paste or type directions']) if (await sheet(page).getByRole('button', { name: b, exact: true }).count()) { await press(page, b); await harmless(page, `${name} ${i + 1}, ${b}`); await page.keyboard.press('Escape'); await rows.nth(i).click(); } await page.keyboard.press('Escape'); await expect(sheet(page)).toBeHidden(); } }
  await page.getByRole('button', { name: 'Bought everything' }).click(); await harmless(page, 'bought everything'); await page.keyboard.press('Escape'); await page.getByRole('button', { name: /^Bought it/ }).first().click(); await harmless(page, 'bought it'); await page.keyboard.press('Escape');
  await tab(page, 'Foods'); await page.locator('.ledger').getByRole('button', { name: /^Throw out/ }).first().click(); await harmless(page, 'throw out'); await page.keyboard.press('Escape'); await tab(page, 'Spin'); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result')).toBeVisible(); await harmless(page, 'the answer'); await page.getByRole('button', { name: 'Eat this' }).click(); await harmless(page, 'eating'); await page.keyboard.press('Escape');
  await more(page, 'My picks'); await harmless(page, 'my picks'); await page.getByRole('button', { name: 'See every pick' }).click(); await harmless(page, 'every pick'); await page.keyboard.press('Escape'); await setting(page, 'Voice helper'); await harmless(page, 'voice helper'); await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Feedback', exact: true }).click(); await harmless(page, 'feedback'); await page.keyboard.press('Escape');
}

for (const [how, bad] of Object.entries(AWFUL)) test(`harmful words are only words on every screen (${how})`, async ({ page, site }) => { test.setTimeout(90_000); await site.open(page, poison(bad)); await tab(page, 'Foods'); await expect(page.locator('.ledger h2').first()).toContainText(bad.trim()); await everyScreen(page); });

for (const [how, bad] of Object.entries(AWFUL)) test(`a harmful backup does nothing (${how})`, async ({ page, site }) => {
  const d = poison(bad); Object.assign(d.foods[0], { id: bad, qty: bad, kind: bad, effort: bad, when: bad, made: bad, code: bad, maker: 'javascript:window.evil=1', nut: { cal: bad, serving: bad, per: bad, from: bad } }); d.names = { [bad]: { name: bad }, [CODE]: { name: bad, brand: bad, steps: [bad], stepsFrom: 'db', maker: bad } }; d.settings.days = bad; d.settings.runOut = bad; await site.open(page); await setting(page, 'Backup and erase');
  await page.locator('#restore').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) }); await press(page, 'Restore'); await harmless(page, 'after restoring'); const now = await saved(page), f = now.foods[0]; expect(f.id).toMatch(/^[\w-]*$/); expect(f.maker).toBe(''); expect([f.kind, f.effort, f.when, f.qty]).toEqual(['food', 'ready', 'any', 0]); expect(f.made).toMatch(/^\d{4}-\d\d-\d\d$/); expect(now.settings.days).toBe(3); expect(Object.keys(now.names)).toEqual([CODE]); await page.reload(); await expect(page.locator('main h1')).toBeVisible(); await harmless(page, 'after reloading');
});

for (const [how, bad] of Object.entries(AWFUL)) test(`a harmful barcode answer does nothing (${how})`, async ({ page, site }) => {
  await answer(page, FACTS, () => ({ product: { product_name: bad, brands: bad, serving_size: bad, quantity: bad, lang: 'en', link: 'javascript:window.evil=1', allergens_tags: [bad], traces_tags: [bad], conservation_conditions: bad, warning: bad, ingredients_text: bad, preparation: `Heat it ${bad} for 3 minutes. ${bad}`, nutriments: { 'energy-kcal_serving': bad, proteins_serving: 5 } } })); await site.open(page, data({ foods: [food('a', 'Toast')] }));
  await tab(page, 'Add'); await press(page, 'Scan a barcode'); await sheet(page).getByLabel(/type the numbers/).fill(CODE); await press(page, 'Look it up'); await expect(sheet(page)).toContainText('Found it'); await harmless(page, 'the food'); await press(page, 'Save'); await expect(page.locator('#sheet-title')).toContainText('is on the wheel'); await harmless(page, 'added'); expect((await saved(page)).foods.at(-1).maker).toBe('');
  await press(page, 'See the directions'); await harmless(page, 'directions'); await page.keyboard.press('Escape'); await tab(page, 'Foods'); await page.locator('main .dots').first().click(); await press(page, 'Nutrition and package'); await harmless(page, 'details'); for (const a of await page.locator('a[href]').all()) expect(await a.getAttribute('href')).toMatch(/^https?:/);
});

test('harmful pasted directions do nothing', async ({ page, site }) => { await site.open(page); await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Crackers' }).click(); await press(page, 'Paste or type directions'); await page.locator('#found').fill(`Heat ${TAG} for 3 minutes.\n${SHORT} stir it`); await press(page, 'Next: check the steps'); await harmless(page, 'check'); await press(page, 'Save these directions'); await harmless(page, 'saved'); await expect(page.locator('#stp')).toContainText(TAG); });

test('a harmful message from the voting script does nothing', async ({ page, site }) => { await answer(page, INBOX, n => (n === 1 ? ideas() : { ok: false, error: TAG })); await site.open(page); await more(page, 'Vote on ideas'); await sheet(page).getByRole('button', { name: 'Thumbs up' }).first().click(); await sheet(page).getByRole('button', { name: 'Send my votes' }).click(); await expect(page.locator('dialog.working')).toContainText(TAG); await harmless(page, 'the message'); });

test('the address can’t add anything to the page', async ({ page, site }) => { await site.open(page); await page.goto(`${site.url}?from=${encodeURIComponent(TAG)}#${encodeURIComponent(QUOTE)}`); await expect(page.locator('main h1')).toBeVisible(); await harmless(page, 'the address'); });

// The second safety net. If a screen ever forgets to protect its words, the policy in index.html still has to stop the code.
// 'wasm-unsafe-eval' and blob: are allowed for the photo reader, so this also proves that they don't let ordinary code in.
test('code that gets onto the page anyway is blocked from running', async ({ page, site, errors }) => {
  await site.open(page); const blocked = await page.evaluate(async () => {
    const ways = ['ev' + 'al', 'Func' + 'tion'], seen = []; document.addEventListener('securitypolicyviolation', e => seen.push(e.effectiveDirective)); const add = make => { const e = make(); document.body.append(e); };
    document.body.insertAdjacentHTML('beforeend', '<img src="data:," onerror="window.evil=1"><button id="t" onclick="window.evil=1">x</button><a id="j" href="javascript:window.evil=1">x</a>'); document.querySelector('#t').click(); document.querySelector('#j').click();
    add(() => Object.assign(document.createElement('script'), { textContent: 'window.evil = 1' })); add(() => Object.assign(document.createElement('script'), { src: 'https://example.com/x.js' })); setTimeout(() => { for (const run of [() => window[ways[0]]('window.evil = 1'), () => Reflect.construct(window[ways[1]], ['window.evil = 1'])()]) try { run(); } catch { /* blocked */ } }); // later, because the test tool itself is allowed to do this
    add(() => Object.assign(document.createElement('iframe'), { src: 'https://example.com/' }));
    await fetch('https://example.com/', { method: 'POST', body: 'x' }).catch(() => {}); await new Promise(done => setTimeout(done, 300)); return { evil: window.evil, seen };
  }); expect(blocked.evil).toBeUndefined(); for (const rule of ['script-src-attr', 'script-src-elem', 'connect-src', 'frame-src']) expect(blocked.seen, rule).toContain(rule); expect(site.outside).toEqual([]); errors.length = 0; // the browser reports each one it blocks as an error
});
