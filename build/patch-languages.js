// Koach Learn, 2 December 2026 (owner: "if we are asking for the user to choose courses in their language we should have the site change so they can read it in their language").
// The website's compiled code (front/assets/index-*.js, built by SanshTech) knew 3 languages. This patches it, in place, so that:
//   - the language list comes from window.KL_SITE_LANGS (front/kl-site-lang.js): the same 10 languages as the courses, each written in its own language;
//   - each language's words come from window.KL_SITE_TEXT (front/lang/<code>.js, loaded only for the language chosen), added to the website's own;
//   - the language menu shows the language in use, also when it was changed from outside the menu (our course lists, the catalogue);
//   - our own script can reach the website's translator (window.KL_I18N).
// Run it again on a new copy of the compiled code (it refuses to patch twice, and says which piece it could not find).
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "front", "assets");
const file = fs.readdirSync(dir).find(f => /^index-.*\.js$/.test(f));
const p = path.join(dir, file);
let s = fs.readFileSync(p, "utf8");
if (s.includes("KL_SITE_LANGS")) { console.log(`${file}: already patched`); process.exit(0); }
const swap = (from, to, what) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(`${what}: expected 1 match, found ${n}`); s = s.replace(from, () => to); };
// 1. the words: the website's own 3 languages, with the added languages (and added words) on top
swap("Vee={en:{translation:nZ},es:{translation:GX},ar:{translation:zee}}",
  "Vee=(()=>{const r={en:{translation:nZ},es:{translation:GX},ar:{translation:zee}},x=window.KL_SITE_TEXT||{};for(const k in x)r[k]={translation:Object.assign({},r[k]&&r[k].translation,x[k])};return r})()", "the words");
// 2. start in the reader's language (English for any word not yet translated), and let our script reach the translator
swap('init({resources:Vee,fallbackLng:localStorage.getItem("lang")||"en"});',
  'init({resources:Vee,lng:window.KL_START_LANG||"en",fallbackLng:"en"});window.KL_I18N=At;', "the start");
// 3. the language menu: the 10 languages, and the one in use
const optClass = "flex cursor-default items-center px-3 py-2 text-base data-[highlighted]:bg-slate-100";
const oldOptions = ["", "en", "es", "ar"].map((v, i) => `u.jsx("option",{className:"${optClass}",value:"${v}",children:"${["Select language", "English, en", "Spanish, es", "Arabic, ar"][i]}"})`).join(",");
swap(`value:t,children:[${oldOptions}]`,
  `value:e.language||t,"aria-label":"Language",children:(window.KL_SITE_LANGS||[{code:"en",name:"English"}]).map(l=>u.jsx("option",{className:"${optClass}",value:l.code,lang:l.code,children:l.name},l.code))`, "the language menu");
fs.writeFileSync(p, s);
console.log(`${file}: patched`);
