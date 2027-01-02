# Changelog

What changed in each version, for developers. People using the app see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 2.9.0 were copied from `version.js` when this file was started.

## [2.12.0] - 2027-01-01

### Added
- Short messages close with a tap or Escape, and can be read aloud.
- `npm run check:standards`, with this app's answers in `scripts/standards-here.json`. It only warns. The workflow and skills use it.

### Changed
- The walkthrough still points at the real parts of the screen. Its box keeps one height, with Back, the step number and Next at the bottom, and read aloud, Feedback and an X at the top.
- `back.js`, `back.css` and `snapshot.js` are the ones from shared kit 2.3.1.

### Fixed
- Short messages covered My usual, and with the largest text also Spin. `place()` in `app.js` now looks for a place without buttons, also for "Press back again to leave".

### Saved data
- No change.

## [2.11.0] - 2026-12-30

### Added
- **My usual** on the Spin screen. It was only offered after four spins.
- **Make this my usual** and **Stop using as my usual** behind a food's three dots.
- A read aloud button beside each cooking step.

### Changed
- Without a chosen usual, the food picked most is offered only after two picks, and Choose from no longer hides it.

### Saved data
- A food can hold `usual: true`. `tidy()` keeps it on one food only, never on leftovers, and adds nothing to the others. Older versions ignore it.

## [2.10.0] - 2026-12-30

### Added
- `back.js` and `back.css` from the shared kit. Spin is the first screen, and `trail` in `app.js` keeps the screens passed on the way.
- `snapshot.js` from the shared kit, for a picture of the screen with feedback. Everything in it is covered, except parts marked `data-safe`.
- Feedback sends `details`: the screen, colors, text, motion and sound settings. People see it and can untick it.
- Tests for Back, Feedback, the picture with made-up private details, and how the Spin screen fits.

### Changed
- Feedback has its own window, `#kfeed`, on top of any other, with **Send another**.
- "Like my phone" and "Same as my phone" are now "System". The saved value is still `phone`.
- The Spin screen fits at the largest text sizes, on the smallest phones and with the phone on its side.
- The rating stars never wrap.
- `scripts/check-kit.js` also checks `back`, `vote` and `snapshot` files in an app without `kit.js`.

### Saved data
- No change.

## [2.9.1] - 2026-12-30

### Fixed
- `tidy()` checks `seen`, `skip` and every setting with a fixed list of choices. Before, a theme named after something built into JavaScript, or nothing where `skip` should be, stopped the app from starting.
- Restoring shows the backup before saving it. If that fails, the old information stays.
- With the two largest text sizes on a narrow phone, buttons stack or wrap, so no word is cut off.

### Changed
- Removed three unused names in `app.js`, and their exceptions in `eslint.config.js`.

### Saved data
- The shape didn't change. Information saved by 2.9.0 opens as it was.

## [2.9.0] - 2026-12-30

### Changed
- Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.
- Rules, automatic checks and tests for the people and tools that work on this app. Nothing that phones download changed for this.

## [2.8.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [2.7.1] - 2026-12-29

### Changed
- The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.
- Erase everything now also removes a copy of a damaged save, if there was one.

## [2.7.0] - 2026-12-26

### Changed
- Sending feedback and checking for updates show a message until they’re finished, so an extra tap can’t do anything by mistake.
- It ends by telling you what happened.

## [2.6.0] - 2026-12-26

### Changed
- Tap Paste or type directions, beside the web search or behind a food’s three dots, and put in what you found.
- After you search the web, the paste box is waiting when you come back.
- A paragraph is split into steps for you, and every time in it gets its own timer. You check the steps before they’re saved.
- If your phone closes the app partway, what you pasted is kept.

## [2.5.0] - 2026-12-26

### Changed
- Before a longer timer, the app reminds you to keep it open. While it runs, you see when it will ring.
- When time is up, a full screen says so. It rings again every minute until you tap OK, for up to ten minutes.
- Turn on alerts, and your phone can show a notification when another app is in front.
- Leaving the kitchen? Pick the wake word for your smart speaker, such as Hey Google, Alexa or Amazon, and the app can say the timer command out loud for you.
- Starting a second timer asks first, so the one you’re counting on isn’t replaced by accident.
- If the app was closed during a timer, it tells you when it ended, up to 12 hours later.

## [2.4.0] - 2026-12-26

### Changed
- When you use the last of something, the app asks if you want it on your shopping list. In Settings, you can have it added by itself, or not at all.
- For a food that isn’t counted, tap That was the last of it after you pick it.
- Bought everything puts your whole shopping list back on the wheel at once. Set how many you got of each.
- The timer rings three times, pauses, and does that three times in all, so you can hear it from another room. OK stops it.
- If the app closes during a timer, it shows the time left, or when the timer ended, the next time you open it.
- Six colors on the wheel in every theme.
- More of our apps is now its own choice in the menu. It opens the list of all our apps.
- Credits is now called About this app. It still shows who made it.

## [2.3.2] - 2026-12-26

### Changed
- The read aloud button is now a letter A with sound waves, so it doesn’t look like a volume switch.

## [2.3.1] - 2026-12-26

### Changed
- With more than five things on your shopping list, a search box helps you find one.

## [2.3.0] - 2026-12-26

### Changed
- Rate the app from 1 to 5 stars and send a comment, right from the speech bubble. No account, name or email needed.
- Wrote feedback before but never sent it? It’s waiting for you there.
- Help has a search box, and shows the version at the top.
- The speaker button reads any screen aloud, not just the cooking steps.
- Share the app with a link or a code to scan.
- A fourth, larger text size.
- The update message is shorter. It shows which version you have, which one is ready and the main change.
- Credits links to all of our apps, and Help says what the app sends and what stays on your phone.

## [2.2.0] - 2026-12-26

### Changed
- The wheel now matches your list: one even slice for each food that can come up.
- Slices are plain colors with no numbers, so a long list still looks clean.
- Each color theme has a third wheel color, so two slices side by side never match.

## [2.1.0] - 2026-12-26

### Changed
- The app now tells you when a scanned food has no cooking directions on file, right after the scan and under Nutrition and package.
- When there are none, one tap snaps the package, and another opens the maker’s page or a web search for the directions.
- Foods you scanned before are checked again for directions the next time you scan them.
- Search your foods by name or brand.
- The photo reader now comes from the app itself. After your first photo, it works without a signal.

## [2.0.0] - 2026-12-25

### Changed
- A new look: the menu at the bottom has icons, and Help, feedback and sound are icons at the top.
- Spin and its answer fit on one screen, with a bigger wheel.
- Tap Add from any screen to type a food, scan it or add older leftovers.
- Foods and Shopping are short lists with one main button each. Everything else is behind the three dots.
- Cooking steps show one at a time in large print. Tap All steps for the whole list.
- My picks, Settings, What’s new and the rest are under More. Nothing was removed.

## [1.3.1] - 2026-12-25

### Changed
- Fixed: directions could be lost after taking a photo, because some phones close the app while their camera is open. The camera now opens inside the app.
- If the app does close partway through a photo, it picks up where you left off.

## [1.3.0] - 2026-12-25

### Changed
- Snap a photo of a package’s cooking directions, and the app turns it into steps with timers. Packages with microwave and oven directions let you choose.
- Scanning a barcode now brings in basic nutrition when it’s on file. You can also snap the label or type it in.
- A scan also brings in the package’s directions, storage, allergens and ingredients when someone has added them. Always check the package.
- Find it all under How to make it. Photos are read on your phone and never sent anywhere.
- New Credits screen under Help.

## [1.2.0] - 2026-12-25

### Changed
- Foods turns a sickly green when leftovers need to be cleaned out of the fridge. The ones to throw out are green at the top of the list.

## [1.1.1] - 2026-12-25

### Changed
- Louder clicks while the wheel spins, and a louder ding when it lands.
- Shopping is highlighted when there is something on your list. The number is gone, so the word no longer moves.

## [1.1.0] - 2026-12-25

### Changed
- The wheel really spins now: seven turns, blinking lights, and a pause on your number before it shows the food.
- If your phone is set to less motion, the app asks whether you want a full spin, a gentle one or none.
- Tapping Spin twice no longer skips the spin. You can also tap the wheel itself.
- New Help menu with the walkthrough, What’s new, install steps and feedback in one place.
- One walkthrough now shows you the whole app.

## [1.0.0] - 2026-12-25

### Changed
- Food Roulette has its own home on the web. Install it on your phone and use it without a signal.
- The wheel shows 12 even, numbered slices. You find out the food when it lands.
- Six color themes, including Fantastic, plus light, dark and high contrast.
- Cooking steps with times, timers and a read aloud button.
- Barcode scanning, leftovers, a shopping list and a count of what you pick most.
