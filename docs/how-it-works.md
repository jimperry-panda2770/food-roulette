# How Food Roulette works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this app.

## What is saved, and where

Everything is on this device. There are no accounts and no copy anywhere else. **Only a backup file survives clearing the browser's data.**

| Name | Holds |
| --- | --- |
| `foodroulette.data` | Everything people enter: foods, picks, the shopping list, barcodes they've scanned, settings |
| `foodroulette.data.damaged` | A copy of information that couldn't be read, so it isn't lost |
| `foodroulette.data.snap`, `foodroulette.data.paste` | A photo or pasted directions that weren't finished, so they can be picked up again |
| `foodroulette-photos` (IndexedDB) | Photos of packages. They aren't in the backup |
| `food-roulette.version` | The version last opened, to say "Updated to version X" once. Before 2.3.0 it was `foodroulette.version` |
| `food-roulette.clock` | A running kitchen timer |
| `food-roulette.stars`, `food-roulette.phone`, `food-roulette.outbox` | The last rating, a random number for this device, and feedback waiting to be sent |
| `food-roulette.voter`, `food-roulette.votes`, `food-roulette.votes.draft`, `food-roulette.votes.wait`, `food-roulette.ideas` | Voting |

**Some names have a hyphen and some don't.** The ones without came first. Never "fix" this. A renamed place looks empty to the app, and people would lose sight of their information.

All our apps share one web address and one storage area, so the beginning of each name keeps them apart.

### The shape

```
{ v: 1, foods, picks, shop, ideas, names, seen, skip, settings }
```

- `foods` holds foods and leftovers. `qty: null` means it isn't counted. `made` decides when leftovers are too old.
- `usual: true` marks the one food offered by **My usual**. No other food has the part at all.
- `picks` is every food someone chose, with the time.
- `names` remembers scanned barcodes, so they aren't looked up twice.
- `v` has always been 1. Nothing reads it yet.

### Changing it is high risk

There are no upgrade steps. Each time the app opens, `tidy()` in `app.js` cleans everything and fills in what is missing. It also checks each part, so an edited or damaged backup can't stop the app from starting. A new part or setting needs a check there too. Before any change here:

1. Add a test that opens information saved by the published version, and see it fail.
2. Teach `tidy()` the new part. Keep reading the old one.
3. Compare every food, pick and list item afterward, not just how many there are.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| Open Food Facts | When someone scans or types a barcode the app hasn't finished learning | The barcode number |
| The App Feedback script (Google) | When someone presses Send | Stars, kind, comment, the app's version, a random number for the device, and a random number for the message. Unless unticked, the screen and the look and sound settings. Only when ticked, a picture of the screen with words and photos covered |
| The App Feedback script (Google) | When someone opens or sends Vote on ideas | To open it, only the app's name. To vote, the thumbs and the same random numbers |
| Google, or the maker's page | When someone taps a link to look for directions | The food's name and brand, in the address of the search |

Photos people take are never sent. The tests check the first three, and that names and lists aren't included. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`.

## Offline use and updates

`sw.js` keeps a copy of the app under its version. A new version downloads in the background and waits for **Update now**. If the app is fully closed first, the update may finish then, and the app says so. A download that fails is dropped, and the old version keeps working.

The photo reader in `reader/` is about 14 MB, so it is kept separately, the first time a photo is read. Its copy is named `food-roulette-reader-7.0.0`, and updates leave it alone. Raise that number when the reader itself changes.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## How it differs from the template

- Its own saving code, in place of `data.js` and `model.js`, and storage names that don't match its id.
- No shared `kit.js` yet, only `working.js`, `working.css`, `vote.js`, `vote.css`, `back.js`, `back.css` and `snapshot.js`.
- The security policy allows inline styles, and `'wasm-unsafe-eval'` and `blob:` for the photo reader.
- `icon-maskable-512.png` and `reader/` aren't in the offline list.
