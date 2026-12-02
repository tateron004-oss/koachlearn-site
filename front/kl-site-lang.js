// Koach Learn (2 December 2026): the website in the same 10 languages as the courses.
// Loaded before the website itself: it says which languages there are, picks the reader's language (the one chosen before, or else the browser's own if it is one of the 10, or else English),
// and loads that language's words (lang/<code>.js) so the very first page is already in it. Choosing another language later loads its words then (kl-courses.js).
window.KL_SITE_LANGS = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "pt", name: "Português" },
  { code: "ar", name: "العربية", rtl: true },
  { code: "sw", name: "Kiswahili" },
  { code: "ha", name: "Hausa" },
  { code: "yo", name: "Yorùbá" },
  { code: "ig", name: "Igbo" },
  { code: "am", name: "አማርኛ" }
];
window.KL_SITE_TEXT = window.KL_SITE_TEXT || {};   // the website's words, per language (added to its own English, Spanish and Arabic)
window.KL_ADDON_TEXT = window.KL_ADDON_TEXT || {}; // the words of our own additions (kl-courses.js), per language
(function () {
  var codes = window.KL_SITE_LANGS.map(function (l) { return l.code; });
  var lang = null;
  try { lang = localStorage.getItem("lang"); } catch (e) {}
  if (codes.indexOf(lang) < 0) {
    lang = "en";
    var asks = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
    for (var i = 0; i < asks.length; i++) { var c = String(asks[i] || "").toLowerCase().split("-")[0]; if (codes.indexOf(c) >= 0) { lang = c; break; } }
  }
  window.KL_START_LANG = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = window.KL_SITE_LANGS.some(function (l) { return l.code === lang && l.rtl; }) ? "rtl" : "ltr"; // Arabic reads right to left: the whole page turns
  document.write('<script src="/lang/en.js"><\/script>'); // corrections to the website's own English (the old SanshTech details), which every language falls back on
  if (lang !== "en") document.write('<script src="/lang/' + lang + '.js"><\/script>');
})();
