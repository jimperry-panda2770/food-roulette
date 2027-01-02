// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  id: 'food-roulette',
  name: 'Food Roulette',
  version: '2.12.0',
  url: 'https://jimperry-panda2770.github.io/food-roulette/',
  // The address that receives feedback. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The page that lists all the apps. The menu and About this app link to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  notes: [
    { version: '2.12.0', date: 'January 1, 2027', main: 'Short messages stay off the buttons, and the walkthrough is easier to follow.', items: [
      'Short messages now find a place where they don’t cover a button. Tap one to close it, or have it read aloud.',
      'In the walkthrough, Back and Next stay in the same place, and an X closes it.'
    ] },
    { version: '2.11.0', date: 'December 30, 2026', main: 'Pick your usual in one tap, and hear just one cooking step.', items: [
      'My usual is a new button on the Spin screen. It skips the wheel when you already know what you want.',
      'It’s the food you pick most. To choose it yourself, open Foods, tap a food’s three dots, then Make this my usual.',
      'Each cooking step has its own read aloud button, so you can hear only that step.'
    ] },
    { version: '2.10.0', date: 'December 30, 2026', main: 'Your phone’s Back button works, and Feedback is on every screen.', items: [
      'Your phone’s Back button closes what’s open, or goes back one screen. It asks first if you typed something. On the Spin screen, press it twice to leave.',
      'The Feedback speech bubble is on every screen and pop-up, even during setup. It opens on top, so nothing you typed is lost, and you can send another.',
      'Feedback can say which screen you were on, and include a picture of it. You see both first. Words and photos are covered in the picture.',
      'Light and dark is now System, Light or Dark. System follows your phone, the same as Like my phone did.',
      'The Spin screen fits better: with the largest text, on small phones, and with your phone on its side.',
      'The five rating stars always stay on one row.'
    ] },
    { version: '2.9.1', date: 'December 30, 2026', main: 'A damaged backup can’t lock you out of the app.', items: [
      'Fixed: restoring a backup file that was edited or damaged could leave the app stuck while opening. It now repairs what it can and keeps your foods.',
      'If that already happened to you, the app opens again after this update, with your foods still there.',
      'Fixed: with large text on a small phone, words in some buttons were cut off.'
    ] },
    { version: '2.9.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.'
    ] },
    { version: '2.8.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '2.7.1', date: 'December 29, 2026', main: 'Clearer about what feedback sends.', items: [
      'The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.',
      'Erase everything now also removes a copy of a damaged save, if there was one.'
    ] },
    { version: '2.7.0', date: 'December 26, 2026', main: 'A clear message shows while the app is working.', items: [
      'Sending feedback and checking for updates show a message until they’re finished, so an extra tap can’t do anything by mistake.',
      'It ends by telling you what happened.'
    ] },
    { version: '2.6.0', date: 'December 26, 2026', main: 'Paste cooking directions you find on the web.', items: [
      'Tap Paste or type directions, beside the web search or behind a food\u2019s three dots, and put in what you found.',
      'After you search the web, the paste box is waiting when you come back.',
      'A paragraph is split into steps for you, and every time in it gets its own timer. You check the steps before they\u2019re saved.',
      'If your phone closes the app partway, what you pasted is kept.'
    ] },
    { version: '2.5.0', date: 'December 26, 2026', main: 'Kitchen timers are much harder to miss.', items: [
      'Before a longer timer, the app reminds you to keep it open. While it runs, you see when it will ring.',
      'When time is up, a full screen says so. It rings again every minute until you tap OK, for up to ten minutes.',
      'Turn on alerts, and your phone can show a notification when another app is in front.',
      'Leaving the kitchen? Pick the wake word for your smart speaker, such as Hey Google, Alexa or Amazon, and the app can say the timer command out loud for you.',
      'Starting a second timer asks first, so the one you\u2019re counting on isn\u2019t replaced by accident.',
      'If the app was closed during a timer, it tells you when it ended, up to 12 hours later.'
    ] },
    { version: '2.4.0', date: 'December 26, 2026', main: 'Never run out: the app asks, and the whole list goes back at once.', items: [
      'When you use the last of something, the app asks if you want it on your shopping list. In Settings, you can have it added by itself, or not at all.',
      'For a food that isn’t counted, tap That was the last of it after you pick it.',
      'Bought everything puts your whole shopping list back on the wheel at once. Set how many you got of each.',
      'The timer rings three times, pauses, and does that three times in all, so you can hear it from another room. OK stops it.',
      'If the app closes during a timer, it shows the time left, or when the timer ended, the next time you open it.',
      'Six colors on the wheel in every theme.',
      'More of our apps is now its own choice in the menu. It opens the list of all our apps.',
      'Credits is now called About this app. It still shows who made it.'
    ] },
    { version: '2.3.2', date: 'December 26, 2026', main: 'A clearer read aloud button.', items: [
      'The read aloud button is now a letter A with sound waves, so it doesn\u2019t look like a volume switch.'
    ] },
    { version: '2.3.1', date: 'December 26, 2026', main: 'Search your shopping list.', items: [
      'With more than five things on your shopping list, a search box helps you find one.'
    ] },
    { version: '2.3.0', date: 'December 26, 2026', main: 'Star ratings, searchable Help, and any screen can read itself aloud.', items: [
      'Rate the app from 1 to 5 stars and send a comment, right from the speech bubble. No account, name or email needed.',
      'Wrote feedback before but never sent it? It\u2019s waiting for you there.',
      'Help has a search box, and shows the version at the top.',
      'The speaker button reads any screen aloud, not just the cooking steps.',
      'Share the app with a link or a code to scan.',
      'A fourth, larger text size.',
      'The update message is shorter. It shows which version you have, which one is ready and the main change.',
      'Credits links to all of our apps, and Help says what the app sends and what stays on your phone.'
    ] },
    { version: '2.2.0', date: 'December 26, 2026', items: [
      'The wheel now matches your list: one even slice for each food that can come up.',
      'Slices are plain colors with no numbers, so a long list still looks clean.',
      'Each color theme has a third wheel color, so two slices side by side never match.'
    ] },
    { version: '2.1.0', date: 'December 26, 2026', items: [
      'The app now tells you when a scanned food has no cooking directions on file, right after the scan and under Nutrition and package.',
      'When there are none, one tap snaps the package, and another opens the maker\u2019s page or a web search for the directions.',
      'Foods you scanned before are checked again for directions the next time you scan them.',
      'Search your foods by name or brand.',
      'The photo reader now comes from the app itself. After your first photo, it works without a signal.'
    ] },
    { version: '2.0.0', date: 'December 25, 2026', items: [
      'A new look: the menu at the bottom has icons, and Help, feedback and sound are icons at the top.',
      'Spin and its answer fit on one screen, with a bigger wheel.',
      'Tap Add from any screen to type a food, scan it or add older leftovers.',
      'Foods and Shopping are short lists with one main button each. Everything else is behind the three dots.',
      'Cooking steps show one at a time in large print. Tap All steps for the whole list.',
      'My picks, Settings, What\u2019s new and the rest are under More. Nothing was removed.'
    ] },
    { version: '1.3.1', date: 'December 25, 2026', items: [
      'Fixed: directions could be lost after taking a photo, because some phones close the app while their camera is open. The camera now opens inside the app.',
      'If the app does close partway through a photo, it picks up where you left off.'
    ] },
    { version: '1.3.0', date: 'December 25, 2026', items: [
      'Snap a photo of a package\u2019s cooking directions, and the app turns it into steps with timers. Packages with microwave and oven directions let you choose.',
      'Scanning a barcode now brings in basic nutrition when it\u2019s on file. You can also snap the label or type it in.',
      'A scan also brings in the package\u2019s directions, storage, allergens and ingredients when someone has added them. Always check the package.',
      'Find it all under How to make it. Photos are read on your phone and never sent anywhere.',
      'New Credits screen under Help.'
    ] },
    { version: '1.2.0', date: 'December 25, 2026', items: [
      'Foods turns a sickly green when leftovers need to be cleaned out of the fridge. The ones to throw out are green at the top of the list.'
    ] },
    { version: '1.1.1', date: 'December 25, 2026', items: [
      'Louder clicks while the wheel spins, and a louder ding when it lands.',
      'Shopping is highlighted when there is something on your list. The number is gone, so the word no longer moves.'
    ] },
    { version: '1.1.0', date: 'December 25, 2026', items: [
      'The wheel really spins now: seven turns, blinking lights, and a pause on your number before it shows the food.',
      'If your phone is set to less motion, the app asks whether you want a full spin, a gentle one or none.',
      'Tapping Spin twice no longer skips the spin. You can also tap the wheel itself.',
      'New Help menu with the walkthrough, What\u2019s new, install steps and feedback in one place.',
      'One walkthrough now shows you the whole app.'
    ] },
    { version: '1.0.0', date: 'December 25, 2026', items: [
      'Food Roulette has its own home on the web. Install it on your phone and use it without a signal.',
      'The wheel shows 12 even, numbered slices. You find out the food when it lands.',
      'Six color themes, including Fantastic, plus light, dark and high contrast.',
      'Cooking steps with times, timers and a read aloud button.',
      'Barcode scanning, leftovers, a shopping list and a count of what you pick most.'
    ] }
  ]
};
