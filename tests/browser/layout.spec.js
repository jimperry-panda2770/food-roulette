'use strict';
// Fits every screen, and can be used by everyone. The automatic check finds many problems, but not all of them.
const { AxeBuilder } = require('@axe-core/playwright'), { test, expect, tab, more, sheet, answer } = require('./site.js'), { data, ideas } = require('../samples.js');
const SCREENS = [[320, 568, 'small phone'], [390, 844, 'phone'], [844, 390, 'phone on its side'], [820, 1180, 'tablet'], [1440, 900, 'computer']];
const TABS = ['Spin', 'Foods', 'Shopping'], SHEETS = ['What\'s new', 'Share this app', 'Put it on your phone', 'Feedback and rating', 'Vote on ideas', 'About this app'], SETTINGS = ['Colors', 'Text', 'Sound and motion', 'Leftovers', 'Shopping list', 'Voice helper', 'Nutrition', 'Examples', 'Setup and walkthroughs', 'Backup and erase'];
const looks = change => data({ settings: { ...data().settings, ...change } });
const tooWide = page => page.evaluate(() => { const box = document.querySelector('dialog[open]') || document.documentElement; return [...box.querySelectorAll('*')].filter(e => !e.closest('.sr') && !e.closest('svg') && e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => e.outerHTML.slice(0, 90)).concat(box.scrollWidth > box.clientWidth + 1 ? ['sideways scrolling'] : []); });
async function axe(page) { const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(); return violations.map(v => `${v.id}: ${v.nodes.map(n => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`); }
// Visits every screen and sheet, and runs a check on each.
async function everywhere(page, check) {
  await answer(page, 'https://script.google.com/', () => ideas()); for (const name of TABS) { await tab(page, name); await check(name); } const shut = () => page.keyboard.press('Escape'), press = name => sheet(page).getByRole('button', { name, exact: true }).click();
  await tab(page, 'Spin'); await page.locator('.chip').click(); await check('choose from'); await shut(); await page.locator('main .btn.main').click(); await expect(page.locator('h1.result')).toBeVisible(); await check('the answer');
  for (const row of ['How to make it', 'Edit', 'Nutrition and package', 'Snap the directions', 'Paste or type directions']) { await tab(page, 'Foods'); await page.getByRole('button', { name: 'More for Tomato soup' }).click(); if (row === 'Edit') await check('a food'); await press(row); await check(row); await shut(); }
  await page.locator('.ledger li', { hasText: 'Tomato soup' }).getByRole('button', { name: 'Eat' }).click(); await check('eating'); await shut(); await tab(page, 'Shopping'); await page.getByRole('button', { name: 'Bought everything' }).click(); await check('bought everything'); await shut();
  await tab(page, 'Add'); await check('Add'); await press('Leftovers from another day'); await check('leftovers'); await shut(); await more(page, 'My picks'); await check('My picks'); await page.getByRole('button', { name: 'See every pick' }).click(); await check('every pick'); await shut();
  await tab(page, 'More'); await check('More'); await page.keyboard.press('Escape'); for (const name of SHEETS) { await more(page, name); if (name === 'Vote on ideas') await expect(page.locator('.idea')).toHaveCount(3); await check(name); await page.keyboard.press('Escape'); }
  await more(page, 'Settings'); await check('Settings'); for (const name of SETTINGS) { await page.locator('main .ln', { hasText: name }).first().click(); await check(name); await page.keyboard.press('Escape'); } await page.getByRole('button', { name: 'Help', exact: true }).click(); await check('Help');
}

// Known and not fixed yet: Add food scrolls 8 pixels sideways on the smallest phone, with the largest text in Lexend.
// Once the app is fixed, this test fails until the line is taken out. Nothing else may be added here without Jim's yes.
const KNOWN_WIDE = '320 xxl lexend';

// The two letterings that come with the app, because they look the same on every computer. Standard uses whatever font the device has.
for (const [width, height, name] of SCREENS) for (const text of ['normal', 'xxl']) for (const font of ['atkinson', 'lexend']) test(`nothing is cut off on a ${name}, with ${text === 'xxl' ? 'the largest' : 'standard'} text in ${font}`, async ({ page, site }) => { test.setTimeout(120_000); await page.setViewportSize({ width, height }); await site.open(page, looks({ text, font })); await everywhere(page, async where => { expect(await tooWide(page), where).toEqual(where === 'Add' && KNOWN_WIDE === `${width} ${text} ${font}` ? ['sideways scrolling'] : []); }); });

for (const mode of ['light', 'dark']) for (const theme of ['diner', 'ocean', 'garden', 'berry', 'stone', 'fantastic', 'high contrast']) test(`accessibility: ${theme}, ${mode}`, async ({ page, site }) => { test.setTimeout(120_000); await page.emulateMedia({ reducedMotion: 'reduce' }); await site.open(page, looks({ mode, look: theme === 'high contrast' ? 'diner' : theme, contrast: theme === 'high contrast' })); await everywhere(page, async where => { expect(await axe(page), where).toEqual([]); }); });

test('buttons are big enough for a finger', async ({ page, site }) => { test.setTimeout(120_000);
  await site.open(page); const small = () => page.evaluate(() => [...(document.querySelector('dialog[open]') || document).querySelectorAll('button:not(.link), .btn, select, input:not([type=radio],[type=checkbox])')].filter(e => { const r = e.getBoundingClientRect(), least = 43.5; return e.getClientRects().length && (r.height < least || r.width < least); }).map(e => `${e.outerHTML.slice(0, 70)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`)); await everywhere(page, async where => { expect(await small(), where).toEqual([]); });
  await page.keyboard.press('Escape'); await expect(sheet(page)).toBeHidden();
});
