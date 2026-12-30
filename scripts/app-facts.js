'use strict';
/* What is different about Food Roulette, so the shared checks fit it. Each line is a decision, with its reason.
   Changing one changes what the checks allow, so say why in the pull request. */
module.exports = {
  // Every outside address the app may contact. It must match the policy in index.html exactly.
  // Barcode lookups, and feedback, which Apps Script answers from a second address.
  hosts: ['https://world.openfoodfacts.org', 'https://script.google.com', 'https://script.googleusercontent.com'],
  // The photo reader (Tesseract) is WebAssembly, and it starts parts of itself from memory. Nothing else may be added.
  scripts: ["'self'", "'wasm-unsafe-eval'", 'blob:'],
  // The app sets colors with style="…", such as the wheel and each theme's sample. Scripts are still never allowed inline.
  inlineStyles: true,
  // Used by the phone only while installing, when there is a signal.
  notOffline: ['icon-maskable-512.png'],
  // The photo reader is about 14 MB, so sw.js keeps it the first time a photo is read, and not before.
  later: ['reader/tesseract.min.js', 'reader/worker.min.js', 'reader/eng.traineddata.gz', 'reader/tesseract-core-lstm.wasm.js', 'reader/tesseract-core-simd-lstm.wasm.js', 'reader/tesseract-core-relaxedsimd-lstm.wasm.js'],
  // Notes this old were written before each version had a main line.
  noMainUpTo: '2.2.0'
};
