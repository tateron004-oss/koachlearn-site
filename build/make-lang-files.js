// Builds front/lang/<code>.js from the translations in build/lang/: site-<code>.json (the website's own lines), addon-<code>.json (our additions), extra-<code>.json (words the website wrote straight
// into its pages, such as the Training page, and words its translator lacked, such as "Training"), es-site-extra.json (a line the website's Spanish lacked),
// fix-<code>.json (2 December 2026: the old SanshTech details corrected: the FAQ's prices, the contact lines; and the Individuals page's price card). English has only these corrections: lang/en.js, always loaded.
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "lang"), out = path.join(__dirname, "..", "front", "lang");
fs.mkdirSync(out, { recursive: true });
const read = f => (fs.existsSync(path.join(src, f)) ? JSON.parse(fs.readFileSync(path.join(src, f), "utf8")) : null);
const fixEn = read("fix-en.json");
fs.writeFileSync(path.join(out, "en.js"), "// Koach Learn website: corrections to its English (built by build/make-lang-files.js from build/lang/fix-en.json; do not edit here)\n" +
  `window.KL_SITE_TEXT=window.KL_SITE_TEXT||{};window.KL_SITE_TEXT.en=Object.assign(window.KL_SITE_TEXT.en||{},${JSON.stringify(fixEn)});\n`);
console.log("en", Object.keys(fixEn).length, "corrected lines");
for (const code of ["es", "fr", "pt", "ar", "sw", "ha", "yo", "ig", "am"]) {
  const extra = read(`extra-${code}.json`) || {};
  if (!Object.keys(extra).length) { if (process.env.PARTIAL) console.log(code, "extra lines not ready"); else throw new Error(`extra-${code}.json is missing`); }
  const fix = read(`fix-${code}.json`);
  if (!fix) { if (process.env.PARTIAL) console.log(code, "corrections not ready"); else throw new Error(`fix-${code}.json is missing`); }
  const missing = Object.keys(fixEn).filter(k => k !== "email" && !(fix && fix[k]));
  if (fix && missing.length) throw new Error(`fix-${code}.json lacks ${missing.join(", ")}`);
  const site = Object.assign({}, read(`site-${code}.json`) || {}, read(`${code}-site-extra.json`) || {}, extra, fix || {}, { email: fixEn.email });
  const addon = read(`addon-${code}.json`);
  if (!addon) { if (process.env.PARTIAL) { console.log(code, "not ready, skipped"); continue; } throw new Error(`addon-${code}.json is missing`); }
  const js = `// Koach Learn website words in ${code} (built by build/make-lang-files.js from build/lang/; do not edit here)\n` +
    `window.KL_SITE_TEXT=window.KL_SITE_TEXT||{};window.KL_SITE_TEXT[${JSON.stringify(code)}]=${JSON.stringify(site)};\n` +
    `window.KL_ADDON_TEXT=window.KL_ADDON_TEXT||{};window.KL_ADDON_TEXT[${JSON.stringify(code)}]=${JSON.stringify(addon)};\n` +
    `window.KL_PAGE_TEXT=window.KL_PAGE_TEXT||{};window.KL_PAGE_TEXT[${JSON.stringify(code)}]=${JSON.stringify(extra)};\n`;
  fs.writeFileSync(path.join(out, `${code}.js`), js);
  console.log(code, Object.keys(site).length, "site lines,", Object.keys(addon).length, "addon lines");
}
