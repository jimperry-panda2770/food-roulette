'use strict';
// Barcode lookups and feedback. Both are pretend here. These tests also prove what is sent, and what isn't.
const { test, expect, saved, sheet, feed, tab, answer } = require('./site.js'), { data, food, CODE } = require('../samples.js');
const FACTS = 'https://world.openfoodfacts.org/', INBOX = 'https://script.google.com/', press = (page, name) => sheet(page).getByRole('button', { name, exact: true }).click();
const product = { product: { product_name: 'Bean soup', brands: 'Green Co, Other', serving_size: '1 cup', quantity: '15 oz', lang: 'en', link: 'https://example.com/soup', allergens_tags: ['en:soy-beans'], traces_tags: ['en:milk'], conservation_conditions: 'Keep cool', ingredients_text: 'Beans, water', preparation: 'Microwave on high for 3 minutes. Stir and serve.', nutriments: { 'energy-kcal_serving': 120, proteins_serving: 7, sodium_serving: 0.4 } } };
const look = async (page, code = CODE) => { await tab(page, 'Add'); await press(page, 'Scan a barcode'); await sheet(page).getByLabel(/type the numbers/).fill(code); await press(page, 'Look it up'); };

test('nothing is sent just by using the app', async ({ page, site }) => { await site.open(page); for (const name of ['Foods', 'Shopping', 'Spin']) await tab(page, name); await page.waitForTimeout(400); expect(site.outside).toEqual([]); });

test('a barcode brings in the name, nutrition, allergens and directions, and only its number is sent', async ({ page, site }) => {
  const got = await answer(page, FACTS, () => product); await site.open(page, data({ foods: [food('a', 'Secret stew')] })); await look(page); await expect(sheet(page)).toContainText('Found it, with nutrition and directions.'); await press(page, 'Save'); await expect(page.locator('#sheet-title')).toHaveText('Bean soup is on the wheel'); expect(got).toHaveLength(1); expect(new URL(got[0].url).pathname).toBe(`/api/v2/product/${CODE}.json`); expect(got[0].url).not.toMatch(/Secret|stew/); expect(got[0].body).toBeNull();
  const f = (await saved(page)).foods.at(-1); expect(f).toMatchObject({ name: 'Bean soup', brand: 'Green Co', code: CODE, steps: ['Microwave on high for 3 minutes.', 'Stir and serve.'], stepsFrom: 'db', maker: 'https://example.com/soup' }); expect(f.nut).toMatchObject({ cal: 120, protein: 7, sodium: 400, per: 'serving' }); expect(f.pkg).toMatchObject({ allergens: ['soy beans'], traces: ['milk'], storage: 'Keep cool' });
});

test('scanning a food again adds to the count', async ({ page, site }) => { await site.open(page); await look(page); await expect(page.locator('#sheet-title')).toHaveText('Add more Tomato soup'); await press(page, 'Add'); expect((await saved(page)).foods[0].qty).toBe(3); });
test('a wrong number is caught before anything is sent', async ({ page, site }) => { await site.open(page); await look(page, '0000000000018'); await expect(sheet(page).getByRole('alert')).toContainText('don\'t add up to a food barcode'); expect(site.outside).toEqual([]); });
test('without a signal, the food can still be added, and the name is remembered', async ({ page, site, errors }) => {
  await answer(page, FACTS, () => 'offline'); await site.open(page, data({ foods: [] })); await look(page); await expect(sheet(page)).toContainText('Couldn\'t look it up right now.'); await sheet(page).getByLabel('What is it?').fill('Mystery can'); await press(page, 'Save'); expect((await saved(page)).foods[0]).toMatchObject({ name: 'Mystery can', code: CODE }); expect((await saved(page)).names[CODE].name).toBe('Mystery can'); errors.length = 0;
});
test('no camera still leaves a way to type the numbers', async ({ page, site }) => { await site.open(page); await tab(page, 'Add'); await press(page, 'Scan a barcode'); await expect(page.locator('#camsay')).toContainText('ype the numbers'); await expect(sheet(page).getByLabel(/type the numbers/)).toBeVisible(); });

const write = async (page, words) => { await page.getByRole('button', { name: 'Feedback', exact: true }).click(); await feed(page).getByRole('radio', { name: 'Comment', exact: true }).check(); await feed(page).getByRole('textbox').fill(words); await sendIt(page); };
const sendIt = page => feed(page).getByRole('button', { name: 'Send', exact: true }).click();
test('feedback sends what the form says, and no foods', async ({ page, site }) => {
  const got = await answer(page, INBOX, () => ({ ok: true })); await site.open(page); await page.getByRole('button', { name: 'Feedback', exact: true }).click(); await sendIt(page); await expect(feed(page).getByRole('alert')).toHaveText('Tap a star or write a comment.'); await expect(feed(page).locator('.seg span')).toHaveText(['Idea', 'Problem', 'Question', 'Comment']); await feed(page).getByRole('radio', { name: '5 stars: Love it' }).check(); await sendIt(page); await expect(page.locator('dialog.working')).toContainText('Sent. Thank you!');
  expect(got).toHaveLength(1); const m = JSON.parse(got[0].body); expect(Object.keys(m).sort()).toEqual(['admin', 'app', 'comment', 'details', 'id', 'kind', 'phone', 'stars', 'version']); expect(m).toMatchObject({ app: 'food-roulette', version: site.app.version, stars: 5, kind: 'Rating', comment: '', admin: false, details: 'Screen: Spin. Theme: Diner, System. Text: Normal, Standard. Wheel motion: Off: just show the food. Sound off.' }); expect(got[0].body).not.toMatch(/Zo|soup|stew/i);
});
test('feedback waits without a signal, and is sent once later', async ({ page, site, errors }) => {
  let signal = false; const got = await answer(page, INBOX, () => (signal ? { ok: true } : 'offline')); await site.open(page); await write(page, 'Later'); await expect(page.locator('dialog.working')).toContainText('It will be sent later'); const box = () => saved(page, 'food-roulette.outbox'), [waiting] = await box(); expect(waiting).toMatchObject({ kind: 'Comment', comment: 'Later' }); const before = got.length;
  signal = true; await page.reload(); await expect.poll(box).toEqual([]); expect(got).toHaveLength(before + 1); expect(JSON.parse(got.at(-1).body)).toEqual(waiting); await page.reload(); await page.waitForTimeout(400); expect(got).toHaveLength(before + 1); errors.length = 0;
});
