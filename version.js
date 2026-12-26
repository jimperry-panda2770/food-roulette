// The ONE file to change for every update: bump "version" and add a note at the TOP of the list.
// People see the newest notes when an update is ready, and the whole list in Settings under What's new.
self.APP = {
  id: 'food-roulette',
  version: '1.3.1',
  feedback: 'https://github.com/jimperry-panda2770/food-roulette/issues/new',
  notes: [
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
