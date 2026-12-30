# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | This app doesn't use the shared kit yet. The check is ready for when it does | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | The cooking guides, turning words into steps, and that the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | About 20 minutes |
| `npm test` | Everything | About 20 minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/food-roulette/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `eating.spec.js` | Spinning, eating, undo, running out, Not today, old leftovers, timers, a new day |
| `foods.spec.js` | Setup on a new phone, foods, leftovers, the shopping list, directions, picks, settings, Help |
| `photo.spec.js` | Really reads a picture of a package, on the device, and sends nothing |
| `data.spec.js` | Saved information, damage, backups, two windows, full storage |
| `services.spec.js` | Barcode lookups and feedback, with pretend answers, and exactly what is sent |
| `vote.spec.js` | Voting on ideas, with a pretend list |
| `injection.spec.js` | Harmful code in names, backups, barcode answers and messages. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, opening without a signal, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, largest text, accessibility in each theme, button size |

The tests never reach Open Food Facts, feedback or voting. Their foods, barcode and dates are made up, in `tests/samples.js`. The clock is set to Wednesday, January 6, 2027, so the results don't depend on today.

`tests/browser/site.js` helps: `site.open()` starts the app with saved information, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('app.js')` makes a download fail.

A new screen that shows words from people, files or a service belongs in `everyScreen` in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The tests name each of these, and will say so once the app is fixed.

- **Restoring an edited or damaged backup can leave the app stuck.** If the file has a theme named after something built into JavaScript, or nothing where `skip` should be, the app saves it and then can't open, even after a reload. With nothing where `seen` should be, it stops without a message. Backups made by the app are never like this. `tidy()` in `app.js` needs to check these parts, and `data.spec.js` has the examples.
- **Add food scrolls 8 pixels sideways** on a 320-pixel screen with the largest text in Lexend.

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone in the family uses an app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] The camera: scan a real barcode, and snap a real package
- [ ] A timer ringing with the screen off, and with another app in front
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.
