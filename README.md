# Food Roulette

Can't decide what to eat? Spin. Scan packages, add leftovers, and a numbered wheel picks one food you already have. Then it shows you how to make it.

**Open it:** https://jimperry-panda2770.github.io/food-roulette/

## Install it

- **Android:** open the link in Chrome, tap the three dots, then **Add to Home screen** or **Install app**.
- **iPhone or iPad:** open the link in Safari, tap Share, then **Add to Home Screen**.
- **Computer:** open it in Chrome or Edge and click the install icon in the address bar.

## Privacy

Each phone keeps its own foods and picks. There are no accounts. Only a barcode number leaves the phone, sent to [Open Food Facts](https://world.openfoodfacts.org) to get the food's name, nutrition and package details. Photos of packages are read on the phone and never sent. Clearing the browser's data erases everything, so save a backup in Settings now and then.

## Updating it

Change `version` and add a note at the top of the list in `version.js`. Phones then show "An update is ready" with those notes, and people choose when to install it.

## Files

- `index.html`, `styles.css`, `app.js`: the app
- `version.js`: the version number, the What's new notes and the feedback address
- `guides.js`: cooking directions, times and the words that match each food
- `label.js`: reads photos of cooking directions and nutrition labels, on the phone
- `scanner.js`: reads barcodes on phones that can't do it by themselves
- `reader/`: reads the words in package photos, on the phone
- `sw.js`: opens the app without a signal and handles updates
- `manifest.webmanifest`, the `icon-` files: Home Screen install

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic.

Food names: Open Food Facts, under the Open Database License. Barcode reader: ZXing 0.21.3, MIT license. Photo reader: Tesseract.js 7.0.0, Apache 2.0, kept in the `reader` folder and downloaded the first time it's used. Lettering: Atkinson Hyperlegible and Lexend, under the SIL Open Font License (`fonts-license.txt`). Cooking times are general. Follow the package if it says something different.
