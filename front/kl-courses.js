// Koach Learn's own additions to the koachlearn.com front website (owner, 30 Nov 2026: "nothing matters more than having the potential users see the courses").
// The website itself is the one SanshTech built, unchanged; this script adds, on top of it:
//   - on every category page (/categories/1 ... /categories/10): that topic's real courses, in any of the 10 languages, with "Start this course" and "Study with Kyro";
//   - on the home and Catalog pages: a band that opens the full course list, and the prices;
//   - "Courses" and "Prices" in the menu;
//   - (2 December 2026) one language for everything: the website's language menu, the course lists, the catalogue and the prices all follow the reader's one choice (kept as "lang"), and our own words are in that language too.
// The courses come from the course catalogue (rebuilt every hour from Koach Learn's own course list), so new courses appear here by themselves.
(() => {
  const CATALOGUE = "/courses/"; // the course list lives on this same website, at koachlearn.com/courses
  const SIGNIN = `${CATALOGUE}account.html`; // Koach Learn's own sign-in (27 December 2026)
  // The courses a new learner starts with get a "Start here" mark. The ONE list lives in koachlearn-catalog's starters.json (served at /courses/starters.json; also read by the course list and Kyro's "help me choose" quiz);
  // if it cannot be read, no course is marked.
  let STARTERS = new Set(); let startersRead = null;
  function loadStarters() {
    if (!startersRead) startersRead = fetch(`${CATALOGUE}starters.json`, { cache: "no-cache" }).then(r => (r.ok ? r.json() : null)).then(body => { STARTERS = new Set(Object.values((body && body.start) || {}).flat().filter(slug => typeof slug === "string")); }).catch(() => {});
    return startersRead;
  }
  const pickWord = lang => (words(lang).pick || words("en").pick || "Not sure which course? Answer 3 questions");
  const careerWord = lang => (words(lang).career || words("en").career || "Lost work or changing careers? Find new skills to build");
  // Someone browsing asks on this website (courses/chat.js), never in Kyro, which only teaches (owner, 22 Dec 2026).
  const askWord = () => (window.KL_CHAT_TEXT && (window.KL_CHAT_TEXT[state.lang] || window.KL_CHAT_TEXT.en).open) || "Ask a question";
  const PAGE = 12;
  const ABOUT_LIVE = false; // the founder page (/about/) goes live with the PO box address; until then no links point to it
  // the website's 10 categories -> the course topics (Koach Learn category ids) they hold
  const TOPICS = { 1: [9], 2: [10], 3: [14], 4: [43, 13], 5: [12], 6: [11, 13], 7: [16], 8: [17], 9: [15], 10: [23] };
  const LANGS = () => window.KL_LANGS || [{ code: "en", name: "English" }];
  const words = lang => (window.KL_TEXT && (window.KL_TEXT[lang] || window.KL_TEXT.en)) || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
  const cache = {};
  const I18N = () => window.KL_I18N || null; // the website's own translator (exposed by build/patch-languages.js)
  const siteLang = () => { const i = I18N(); const l = (i && i.language) || window.KL_START_LANG || "en"; return LANGS().some(x => x.code === l) ? l : "en"; };
  let state = { path: "", lang: siteLang(), shown: PAGE };
  // our own words: English here, the other languages from lang/<code>.js (built from build/lang/addon-<code>.json)
  const EN = {
   "nav_courses": "Courses",
   "nav_about": "About us",
   "band_title": "Browse every Koach Learn course",
   "band_text": "332 courses, each in 10 languages (over 3,300 in all), each with Toni, an AI teacher who talks with you in your language.",
   "see_courses": "See the courses",
   "tagline": "No one should be left behind because no one showed them how.", // Ron's tagline, chosen 5 Dec 2026
   "video_title": "Learn the play. Win the game.",
   "video_text": "See how Koach Learn works: a real skill, in your own language, one step at a time with Toni.",
   "video_label": "Koach Learn introduction video, 66 seconds",
   "talk_kyro": "Talk to Toni",
   "kyro_title": "Meet Toni, your AI teacher",
   "kyro_text": "Toni is the teacher inside Koach Learn. Stop Toni at any time to ask a question. Toni answers out loud, in your language. She is an AI and can make mistakes.",
   "kyro_video_label": "How Koach Learn works, and meet Toni: a 68-second video with real Koach Learn screens",
   "kyro_caption": "How it works, in 68 seconds, with real Koach Learn screens.",
   "card1_title": "Finds your course",
   "card1_text": "Say what you want to learn, and find the courses in your language.",
   "card2_title": "Teaches step by step",
   "card2_text": "Toni takes you through each lesson, one small step at a time.",
   "card3_title": "Stop and ask any time",
   "card3_text": "Just talk, or tap “Ask a question”. Toni helps, in simpler words if you need. Say “go on” to continue.",
   "card4_title": "Checks what you learned",
   "card4_text": "Toni asks you quick questions, so you are ready for the test and your certificate.",
   "card5_title": "Remembers your place",
   "card5_text": "You can stop and come back. You start again at the same lesson.",
   "card6_title": "Speaks 10 languages",
   "card6_text": "English, Spanish, French, Portuguese, Arabic, Swahili, Hausa, Yoruba, Igbo and Amharic.",
   "try_saying": "Try saying:",
   "try_1": "Find me a course on farming.",
   "try_then": "Then:",
   "try_2": "Help me study number 1.",
   "talk_kyro_now": "Talk to Toni",
   "for_orgs": "For organizations"
  };
  const T = key => ((window.KL_ADDON_TEXT && window.KL_ADDON_TEXT[state.lang]) || {})[key] || EN[key];
  const isRtl = lang => Boolean((LANGS().find(l => l.code === lang) || {}).rtl);

  // ---- one language for the whole site ----
  const loaded = { en: true };
  function loadWords(lang) {
    if (loaded[lang]) return Promise.resolve();
    if (window.KL_SITE_TEXT && window.KL_SITE_TEXT[lang] && window.KL_ADDON_TEXT && window.KL_ADDON_TEXT[lang]) { loaded[lang] = true; return Promise.resolve(); }
    return new Promise(done => { const tag = document.createElement("script"); tag.src = `/lang/${lang}.js`; tag.onload = tag.onerror = () => done(); document.head.appendChild(tag); })
      .then(() => { loaded[lang] = true; });
  }
  function useLang(lang) {
    state.lang = lang; state.shown = PAGE;
    store.set("lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
    route(true);
    queueLoose();
  }
  // a language chosen anywhere (the website's menu, or ours) is used everywhere; its words are loaded first if they are not here yet
  function chooseLang(lang) {
    if (!LANGS().some(l => l.code === lang)) return;
    loadWords(lang).then(() => {
      const i = I18N();
      if (i && window.KL_SITE_TEXT && window.KL_SITE_TEXT[lang]) i.addResourceBundle(lang, "translation", window.KL_SITE_TEXT[lang], true, true);
      if (i && i.language !== lang) i.changeLanguage(lang); // (the website then tells us, below)
      else { if (i) i.changeLanguage(lang); useLang(lang); }
    });
  }
  (function follow() {
    const i = I18N();
    if (!i) { setTimeout(follow, 100); return; }
    if (window.KL_START_LANG && window.KL_SITE_TEXT && window.KL_SITE_TEXT[window.KL_START_LANG]) loaded[window.KL_START_LANG] = true;
    i.on("languageChanged", lang => {
      if (!loaded[lang]) { chooseLang(lang); return; } // the website's own menu picked a language whose words are not here yet: load them, then show them
      if (lang !== state.lang || document.documentElement.lang !== lang) useLang(lang);
    });
    if (i.language !== state.lang) useLang(siteLang());
  })();

  async function courses(lang) {
    if (!cache[lang]) cache[lang] = fetch(`${CATALOGUE}data/${lang}.json`, { cache: "no-cache" }).then(r => (r.ok ? r.json() : [])).catch(() => []);
    return cache[lang];
  }
  const catName = (id, lang) => (window.KL_CATS && window.KL_CATS[id] && (window.KL_CATS[id][lang] || window.KL_CATS[id].en)) || "";

  // ---- styles (scoped to our own blocks) ----
  const css = `
  #root h1,#root h2,#root h3{overflow-wrap:break-word} /* a long word in another language (Hausa "Rukunoninmu") wraps instead of running past a phone screen */
  .klc{max-width:1200px;margin:24px auto 40px;padding:0 24px;font-family:inherit;color:#1d1d1f}
  .klc h2{font-size:28px;font-weight:700;color:#c81e1e;margin:0 0 6px}
  .klc .klc-sub{color:#5b5b66;margin:0 0 16px}
  .klc .klc-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:0 0 18px}
  .klc select{font:inherit;padding:10px 12px;border:1px solid #e7e1d4;border-radius:10px;background:#fff;min-height:44px}
  .klc .klc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
  .klc .klc-card{display:flex;flex-direction:column;gap:8px;padding:16px;background:#fff;border:1px solid #e7e1d4;border-radius:14px}
  .klc .klc-card h3{font-size:18px;line-height:1.35;margin:0}
  .klc .klc-learn{font-size:14px;color:#5b5b66;margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .klc .klc-learn b{color:#1d1d1f}
  .klc .klc-badge{display:inline-block;margin-inline-start:8px;padding:2px 8px;border-radius:999px;background:#e8f3ec;color:#1d5c34;font-weight:700;font-size:12px;vertical-align:middle}
  .klc .klc-facts{font-size:13px;margin:0;color:#1d1d1f}
  .klc .klc-price{margin:0 0 14px;font-size:15px}
  .klc .klc-price a{color:#c81e1e;font-weight:600;text-underline-offset:2px}
  .klc .klc-act{margin-top:auto;display:flex;flex-wrap:wrap;gap:8px}
  .klc .klc-go,.klc .klc-btn{display:inline-block;padding:10px 16px;border-radius:10px;background:#c81e1e;color:#fff;font-weight:600;text-decoration:none;min-height:44px;box-sizing:border-box;border:0;cursor:pointer;font:inherit;font-weight:600}
  .klc .klc-kyro{display:inline-block;padding:10px 16px;border-radius:10px;border:2px solid #c81e1e;color:#c81e1e;font-weight:600;text-decoration:none;min-height:44px;box-sizing:border-box}
  .klc .klc-more{text-align:center;margin:18px 0 0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
  .klc .klc-ghost{display:inline-block;padding:10px 18px;border-radius:10px;border:1px solid #1d1d1f;color:#1d1d1f;background:transparent;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;min-height:44px}
  .klc-band{max-width:1200px;margin:24px auto;padding:22px 24px;background:#c81e1e;color:#fff;border-radius:16px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;box-sizing:border-box}
  .klc-band strong{display:block;font-size:24px;line-height:1.3}
  .klc-band span{opacity:.92}
  .klc-band a{display:inline-block;padding:12px 18px;border-radius:10px;background:#fff;color:#c81e1e;font-weight:700;text-decoration:none;margin:4px 4px 4px 0}
  .klc-band a.klc-alt{background:transparent;color:#fff;border:2px solid #fff}
  .klc-biz{max-width:1200px;margin:16px auto 24px;padding:24px;box-sizing:border-box;width:calc(100% - 32px);background:#fff;border:2px solid #c81e1e;border-radius:18px;display:grid;grid-template-columns:3fr 2fr;gap:24px;align-items:center;color:#1d1d1f;text-align:start}
  .klc-biz h2{font-size:30px;font-weight:900;line-height:1.2;color:#c81e1e;margin:0 0 10px}
  .klc-biz p{margin:0 0 10px;font-size:17px;line-height:1.55}
  .klc-biz ul{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:700}
  .klc-biz li::before{content:"\\2713  ";color:#c81e1e;white-space:pre}
  .klc-biz .klc-biz-price b{font-size:26px;color:#c81e1e}
  .klc-biz .klc-biz-offer{font-size:15px;color:#5b5b66}
  .klc-biz-act{display:flex;flex-wrap:wrap;gap:10px}
  .klc-biz-act a{display:inline-block;padding:12px 24px;border-radius:10px;background:#c81e1e;color:#fff;font-weight:700;text-decoration:none;min-height:44px;box-sizing:border-box}
  .klc-biz-act a.klc-alt{background:transparent;color:#c81e1e;border:2px solid #c81e1e}
  .klc-biz-video{width:100%;align-self:center;border-radius:14px;background:#141414;aspect-ratio:16/9}
  .klc-biz-chat{background:#fdf8ee;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px}
  .klc-biz-chat small{color:#5b5b66;font-size:13px}
  .klc-biz-chat p{margin:0;padding:9px 14px;border-radius:14px;max-width:90%;font-size:15px}
  .klc-biz-chat .q{align-self:flex-end;background:#c81e1e;color:#fff}
  .klc-biz-chat .a{align-self:flex-start;background:#fff;border:1px solid #e7e1d4}
  @media (max-width:760px){.klc-biz{grid-template-columns:1fr;padding:16px;gap:12px}.klc-biz h2{font-size:21px}.klc-biz p{font-size:15px;line-height:1.45;margin-bottom:8px}.klc-biz ul{font-size:14px;margin-bottom:8px}.klc-biz .klc-biz-price b{font-size:22px}.klc-biz-chat{padding:12px}.klc-biz-chat p.first{display:none}}
  .klc-video{max-width:1000px;margin:8px auto 48px;padding:0 24px;text-align:center;box-sizing:border-box}
  .klc-video p.klc-tagline{font-size:28px;font-weight:900;line-height:1.3;color:#1d1d1f;margin:0 auto 22px;max-width:820px}
  .klc-video h2{font-size:34px;font-weight:700;color:#c81e1e;margin:0 0 8px}
  .klc-video p{color:#5b5b66;font-size:18px;margin:0 0 20px}
  .klc-video video{display:block;width:100%;aspect-ratio:16/9;background:#1f4d36;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.18)}
  .klc-pick.klc-career{background:#1f2a44}
  button.klc-pick{border:0;cursor:pointer;font:inherit;font-weight:700;text-align:start}
  .klc-pick{display:block;width:fit-content;max-width:100%;margin:0 0 14px;padding:12px 18px;border-radius:10px;background:#c81e1e;color:#fff;font-weight:700;text-decoration:none;line-height:1.3}
  .klc-video-act{margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
  .klc-video-act a{display:inline-block;padding:12px 20px;border-radius:10px;background:#c81e1e;color:#fff;font-weight:700;text-decoration:none;min-height:44px;box-sizing:border-box}
  .klc-video-act a.klc-alt{background:transparent;color:#c81e1e;border:2px solid #c81e1e}
  .klc-kyro-box{margin-top:44px;padding:30px 26px;background:#fdf8ee;border:1px solid #e7e1d4;border-radius:18px;text-align:left}
  .klc-kyro-box h2{text-align:center}
  .klc-toni{display:block;width:160px;height:160px;margin:0 auto 14px;border-radius:50%;object-fit:cover;object-position:50% 20%;border:5px solid #c81e1e;background:#d9d3cb}
  .klc-kyro-box>p{text-align:center;max-width:720px;margin-left:auto;margin-right:auto}
  .klc-kyro-box video{margin:8px auto 6px;max-width:860px}
  .klc-kyro-box .klc-kyro-cap{font-size:14px;margin:0 auto 22px}
  .klc-kyro-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-top:6px}
  .klc-kyro-grid div{background:#fff;border:1px solid #e7e1d4;border-radius:14px;padding:16px 18px;color:#5b5b66;font-size:15px;line-height:1.5}
  .klc-kyro-grid span{font-size:26px;display:block;margin-bottom:6px}
  .klc-kyro-grid b{display:block;color:#1d1d1f;font-size:17px;margin-bottom:4px}
  .klc-kyro-box .klc-kyro-try{margin:22px auto 0;font-size:17px;color:#1d1d1f}
  .klc-kyro-try q{font-weight:700;color:#c81e1e}
  @media (max-width:640px){.klc-kyro-box{padding:22px 16px}}
  @media (max-width:640px){.klc-video p.klc-tagline{font-size:22px}.klc-video{padding:0 16px;margin-bottom:32px}.klc-video h2{font-size:26px}.klc-video p{font-size:16px}.klc-video video{border-radius:12px}}
  @media (max-width:640px){.klc{padding:0 16px}.klc-band{margin:16px;width:auto}.klc .klc-grid{grid-template-columns:1fr}.klc h2{font-size:24px}}
  `;
  const style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  // ---- where our blocks go: inside the page body, just above the website's footer ----
  function mount(id) {
    const root = document.getElementById("root");
    const footer = root && root.querySelector("footer");
    if (!footer) return null;
    let box = document.getElementById(id);
    if (!box) { box = document.createElement("div"); box.id = id; }
    if (box.nextElementSibling !== footer || box.parentNode !== footer.parentNode) footer.parentNode.insertBefore(box, footer);
    return box;
  }
  function unmount(id) { const el = document.getElementById(id); if (el) el.remove(); }

  // ---- a category page: its courses ----
  async function renderCategory(siteCat) {
    const box = mount("klc-courses");
    if (!box) return;
    const lang = state.lang;
    const W = words(lang);
    const ids = TOPICS[siteCat] || [];
    await loadStarters();
    const list = (await courses(lang)).filter(c => (c.cats || [c.c]).some(id => ids.includes(id)));
    if (state.path !== location.pathname || state.lang !== lang) return; // the page moved on while loading
    const title = ids.map(id => catName(id, lang)).filter(Boolean).join(" · ");
    const count = (W.count || "{n} courses").replace("{n}", list.length.toLocaleString(lang));
    const shown = list.slice(0, state.shown);
    box.className = "klc"; box.lang = lang; box.dir = (LANGS().find(l => l.code === lang) || {}).rtl ? "rtl" : "ltr";
    box.innerHTML = `
      <h2>${esc(title)}</h2>
      <p class="klc-sub">${esc(count)}</p>
      <p class="klc-price">${esc(W.band || "From $9 a course. No subscription. Retake the final test free.")} <a href="${CATALOGUE}prices.html#lang=${lang}" target="_blank" rel="noopener">${esc(W.bandLink || "Prices for your country")}</a></p>
      <button type="button" class="klc-pick" data-ask="choose">${esc(pickWord(lang))}</button>
      <button type="button" class="klc-pick klc-career" data-ask="career">${esc(careerWord(lang))}</button>
      <div class="klc-bar"><label>${esc(W.change || "Language")} <select data-klc-lang>${LANGS().map(l => `<option value="${l.code}"${l.code === lang ? " selected" : ""}>${esc(l.name)}</option>`).join("")}</select></label></div>
      <div class="klc-grid">${shown.map(c => `
        <article class="klc-card">
          <h3>${esc(c.n)}${STARTERS.has(c.g) ? `<span class="klc-badge">${esc(W.starter || "Start here")}</span>` : ""}</h3>
          ${c.s ? `<p class="klc-learn"><b>${esc(W.learn || "You will learn")}:</b> ${esc(c.s)}</p>` : ""}
          <p class="klc-facts">${esc(W.facts || "Taught by voice in your language · Certificate when you pass")}</p>
          <div class="klc-act"><a class="klc-go" href="${SIGNIN}">${esc(W.start || "Start this course")}</a>${c.g ? `<a class="klc-kyro" href="${CATALOGUE}learn.html#lang=${lang}&course=${encodeURIComponent(c.g)}">${esc(W.study || "Open the lessons")}</a>` : ""}</div>
        </article>`).join("")}</div>
      <div class="klc-more">
        ${list.length > state.shown ? `<button type="button" class="klc-ghost" data-klc-more>${esc(W.more || "Show more")}</button>` : ""}
        <a class="klc-ghost" href="${CATALOGUE}#lang=${lang}&cat=${ids[0]}" >${esc(allCourses(lang))}</a>
        <a class="klc-ghost" href="${CATALOGUE}prices.html#lang=${lang}" target="_blank" rel="noopener">${esc(pricesWord(lang))}</a>
      </div>`;
  }
  const allCourses = lang => ({ en: "See every course", es: "Ver todos los cursos", fr: "Voir tous les cours", ar: "عرض كل الدورات", sw: "Tazama kozi zote", ha: "Duba duk kwasa-kwasai", am: "ሁሉንም ኮርሶች ይመልከቱ", yo: "Wo gbogbo ẹ̀kọ́", ig: "Lee ọmụmụ ihe niile", pt: "Ver todos os cursos" }[lang] || "See every course");
  const pricesWord = lang => (window.KL_PRICE_TEXT && window.KL_PRICE_TEXT[lang] && window.KL_PRICE_TEXT[lang].nav) || "Prices";

  // ---- home and Catalog: a band that opens the full course list ----
  function renderBand() {
    const box = mount("klc-band");
    if (!box) return;
    box.className = "klc-band";
    if (box.dataset.lang === state.lang && box.firstChild) return;
    box.dataset.lang = state.lang; box.lang = state.lang; box.dir = isRtl(state.lang) ? "rtl" : "ltr";
    box.innerHTML = `<div><strong>${esc(T("band_title"))}</strong><span>${esc(T("band_text"))}</span></div>
      <div><a href="${CATALOGUE}#lang=${state.lang}" target="_blank" rel="noopener">${esc(T("see_courses"))}</a><a class="klc-alt" href="${CATALOGUE}prices.html#lang=${state.lang}" target="_blank" rel="noopener">${esc(pricesWord(state.lang))}</a><a class="klc-alt" href="#ask" data-ask="choose">${esc(pickWord(state.lang))}</a><a class="klc-alt" href="#ask" data-ask="career">${esc(careerWord(state.lang))}</a></div>`;
  }

  // ---- home: Kyro for Business, above the opening section, so a business owner sees it without clicking (owner, 28 December 2026) ----
  // Its words are the business page's own (kyro-for-business/words.js has the other nine languages), so the two never say different things.
  const BIZ_EN = { h1: "Kyro for Business: your front desk, marketing help and office helper",
    intro: "Kyro answers your customers by chat and phone, takes their messages, brings in new customers, books them and keeps your office work in order. Your customers never need an app or a password.",
    c1t: "Answers chats and calls", c2t: "Takes phone and chat messages", c3t: "Flyers, social posts and offers", c4t: "Online booking and customer list", c5t2: "Quotes, invoices and business plans",
    perMonth: " / month", from: "From", phoneFrom: "With phone answering: from $99 / month.", plansSub: "Monthly, no long contract. Cancel any time.",
    offerB: "Chamber of commerce members: your first month is free.", signUp: "Sign up", faqH: "Common questions" };
  let bizLoading = null;
  function renderBusiness() {
    const hero = document.querySelector("#root .homepage-body > header");
    if (!hero) return;
    const lang = state.lang;
    if (lang !== "en" && !window.BUSINESS_WORDS) {
      if (!bizLoading) bizLoading = new Promise(done => { const tag = document.createElement("script"); tag.src = "/kyro-for-business/words.js"; tag.onload = () => done(true); tag.onerror = () => done(false); document.head.appendChild(tag); })
        .then(ok => { if (ok) route(); else bizLoading = null; });
      return;
    }
    const old = document.getElementById("klc-business");
    if (old) { if (old.nextElementSibling === hero && old.dataset.lang === lang) return; unmount("klc-business"); }
    const W = key => (((window.BUSINESS_WORDS || {})[lang]) || {})[key] || BIZ_EN[key];
    const box = document.createElement("section");
    box.id = "klc-business"; box.className = "klc-biz"; box.dataset.lang = lang; box.lang = lang; box.dir = isRtl(lang) ? "rtl" : "ltr";
    box.innerHTML = `<div>
        <h2>${esc(W("h1"))}</h2>
        <p>${esc(W("intro"))}</p>
        <ul>${["c1t", "c2t", "c3t", "c4t", "c5t2"].map(k => `<li>${esc(W(k))}</li>`).join("")}</ul>
        <p class="klc-biz-price">${esc(W("from"))} <b>$29${esc(W("perMonth"))}</b> · ${esc(W("phoneFrom"))} ${esc(W("plansSub"))}</p>
        <p class="klc-biz-offer">${esc(W("offerB"))}</p>
        <div class="klc-biz-act"><a href="https://learn.koachlearn.com/business/start?lang=${lang}">${esc(W("signUp"))}</a><a class="klc-alt" href="/kyro-for-business/#questions">${esc(W("faqH"))}</a></div>
      </div>
      <video class="klc-biz-video" controls playsinline preload="none" poster="/media/${lang}/kyro-business-poster.jpg" aria-label="${esc(W("h1"))}"><source src="/media/${lang}/kyro-business.mp4" type="video/mp4"><track kind="subtitles" srclang="${lang}" src="/media/${lang}/kyro-business.vtt" default></video>`;
    hero.parentNode.insertBefore(box, hero);
  }

  // ---- home: the Koach Learn video, right under the opening section ----
  function renderVideo() {
    const hero = document.querySelector("#root .homepage-body > header");
    if (!hero) return;
    const old = document.getElementById("klc-video");
    if (old) { if (hero.nextElementSibling === old && old.dataset.lang === state.lang) return; unmount("klc-video"); }
    const box = document.createElement("section");
    box.id = "klc-video"; box.className = "klc-video"; box.dataset.lang = state.lang; box.lang = state.lang; box.dir = isRtl(state.lang) ? "rtl" : "ltr";
    // (2 December 2026) both videos come in the reader's language: its narrator, its words on screen, and subtitles of what is said (media/<lang>/, built in KoachLearn-Promo-Video\languages)
    const film = (name, label) => {
      const dir = `/media/${state.lang}/`, langName = ((LANGS().find(l => l.code === state.lang) || {}).name) || state.lang;
      return `<video controls playsinline preload="none" poster="${dir}${name}-poster.jpg?v=2" aria-label="${esc(label)}">
          <source src="${dir}${name}.mp4?v=2" type="video/mp4"><track kind="subtitles" srclang="${state.lang}" label="${esc(langName)}" src="${dir}${name}.vtt?v=2" default></video>`;
    };
    // each language's videos have their own length (the words take longer to say in some): the "66 seconds" / "68 seconds" in the words is that language's
    const SECONDS = { en: [70, 83], es: [74, 93], fr: [71, 93], pt: [74, 94], ar: [76, 97], sw: [74, 100], ha: [77, 76], yo: [80, 80], ig: [79, 84], am: [70, 104] }[state.lang] || [70, 83];
    const timed = (key, from, n) => T(key).replace(String(from), String(n));
    box.innerHTML = `<p class="klc-tagline">${esc(T("tagline"))}</p>
      <h2>${esc(T("video_title"))}</h2>
      <p>${esc(T("video_text"))}</p>
      ${film("koachlearn-intro", timed("video_label", 66, SECONDS[0]))}
      <div class="klc-video-act"><a href="${CATALOGUE}#lang=${state.lang}">${esc(T("see_courses"))}</a><a class="klc-alt" href="#ask" data-ask="">${esc(askWord())}</a></div>
      <div class="klc-kyro-box" id="meet-kyro">
        <img class="klc-toni" src="/media/toni.webp" alt="Toni" width="160" height="160">
        <h2>${esc(T("kyro_title"))}</h2>
        <p>${esc(T("kyro_text"))}</p>
        ${film("koachlearn-how-it-works", timed("kyro_video_label", 68, SECONDS[1]))}
        <p class="klc-kyro-cap">${esc(timed("kyro_caption", 68, SECONDS[1]))}</p>
        <div class="klc-kyro-grid">
          <div><span aria-hidden="true">👣</span><b>${esc(T("card2_title"))}</b>${esc(T("card2_text"))}</div>
          <div><span aria-hidden="true">💬</span><b>${esc(T("card3_title"))}</b>${esc(T("card3_text"))}</div>
          <div><span aria-hidden="true">✅</span><b>${esc(T("card4_title"))}</b>${esc(T("card4_text"))}</div>
          <div><span aria-hidden="true">🔁</span><b>${esc(T("card5_title"))}</b>${esc(T("card5_text"))}</div>
          <div><span aria-hidden="true">🌍</span><b>${esc(T("card6_title"))}</b>${esc(T("card6_text"))}</div>
        </div>
        <div class="klc-video-act"><a href="#ask" data-ask="">${esc(askWord())}</a><a class="klc-alt" href="${ABOUT_LIVE ? "/about/#pilot" : `${CATALOGUE}prices.html#lang=${state.lang}`}">${esc(T("for_orgs"))}</a></div>
      </div>`;
    hero.parentNode.insertBefore(box, hero.nextSibling);
    fitVideo();
  }
  // the website's next block (the red cards) is pulled up to overlap whatever is above it; leave it room so it never covers the video
  function fitVideo() {
    const box = document.getElementById("klc-video");
    const next = box && box.nextElementSibling;
    if (!next) return;
    box.style.marginBottom = "0px";
    const bottom = box.getBoundingClientRect().bottom;
    let top = next.getBoundingClientRect().top;
    for (const el of next.querySelectorAll("*")) { const t = el.getBoundingClientRect().top; if (t < top && el.getBoundingClientRect().height > 0) top = t; }
    box.style.marginBottom = Math.max(48, Math.ceil(bottom - top) + 40) + "px";
  }
  window.addEventListener("resize", () => fitVideo());
  window.addEventListener("load", () => fitVideo());

  // ---- the menu: "Courses" and "Prices" next to the website's own links ----
  // Both menus: the wide-screen one (a list) and the phone one (links in a column, shown when the menu button is tapped).
  // the website's "Catalog" links, found by where they go (their word changes with the language: "Catálogo", "Katalogi" ...)
  const catalogLinks = () => [...document.querySelectorAll("#root a")].filter(a => /^\/catalog\/?$/.test(new URL(a.href, location.href).pathname) && !a.closest("[data-klc-nav]") && !a.closest("footer"));
  function renderMenu() {
    const labels = [[T("nav_courses"), `${CATALOGUE}#lang=${state.lang}`], [pricesWord(state.lang), `${CATALOGUE}prices.html#lang=${state.lang}`], ["Kyro for Business", "/kyro-for-business/"], ...(ABOUT_LIVE ? [[T("nav_about"), "/about/"]] : [])];
    // already added: keep their words and addresses in the reader's language
    for (const item of document.querySelectorAll("[data-klc-nav]")) {
      const a = item.tagName === "A" ? item : item.querySelector("a"); const n = Number(item.getAttribute("data-klc-nav"));
      if (a && labels[n] && (a.textContent !== labels[n][0] || a.getAttribute("href") !== labels[n][1])) { a.textContent = labels[n][0]; a.setAttribute("href", labels[n][1]); }
    }
    for (const catalog of catalogLinks()) {
      const model = catalog.closest("li") || catalog; // the item copied for each new link: the list item, or the link itself in the phone menu
      const holder = model.parentElement;
      if (!holder || holder.querySelector("[data-klc-nav]")) continue;
      let after = model;
      for (const [n, [label, href]] of labels.entries()) {
        const item = model.cloneNode(true);
        item.setAttribute("data-klc-nav", String(n));
        const a = item.tagName === "A" ? item : item.querySelector("a");
        a.textContent = label; a.href = href; a.removeAttribute("target");
        a.removeAttribute("aria-current");
        a.className = a.className.replace(/(^|\s)(border-\S*red\S*|text-red\S*|active)(?=\s|$)/g, " ");
        holder.insertBefore(item, after.nextSibling); after = item; // (in order: Courses, then Prices, right after Catalog)
      }
    }
  }

  // ---- words the website wrote straight into its pages, not through its translator (the whole Training page, "Page Not Found" ...) ----
  // They are swapped for the reader's language as the page draws them (lang/<code>.js: KL_PAGE_TEXT), and put back when the reader returns to English. A text the website itself changes later is taken as new.
  const ORIGINAL = new WeakMap(), WRITTEN = new WeakMap();
  function translateLoose() {
    const root = document.getElementById("root");
    if (!root) return;
    const words = state.lang !== "en" && window.KL_PAGE_TEXT ? window.KL_PAGE_TEXT[state.lang] : null;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement && n.parentElement.closest("#klc-business,#klc-video,#klc-band,#klc-courses,[data-klc-nav],select")) continue;
      const now = n.textContent;
      const orig = WRITTEN.get(n) === now ? ORIGINAL.get(n) : now;
      const key = orig.trim();
      if (!key || (!words && !ORIGINAL.has(n))) continue;
      const tr = words && Object.prototype.hasOwnProperty.call(words, key) ? words[key] : null;
      const want = tr !== null ? orig.replace(key, () => tr) : orig; // (an empty translation is allowed: "Programs" after a heading whose language put the word first)
      if (now !== want) n.textContent = want;
      ORIGINAL.set(n, orig); WRITTEN.set(n, want);
    }
  }
  let looseQueued = false;
  const queueLoose = () => { if (looseQueued) return; looseQueued = true; setTimeout(() => { looseQueued = false; translateLoose(); }, 30); }; // (a timer, not the next screen paint: a page in a hidden tab gets no paints)
  new MutationObserver(queueLoose).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  queueLoose(); // the page may already be drawn

  // ---- follow the website's page changes (it changes pages without reloading) ----
  // the footer's "About Us" link went nowhere (back to the home page): point it at the founder page
  function renderFooterLinks() {
    if (!ABOUT_LIVE) return;
    for (const a of document.querySelectorAll("#root footer a")) if ((a.textContent.trim() === "About Us" || (I18N() && a.textContent.trim() === I18N().t("About Us"))) && a.getAttribute("href") !== "/about/") a.setAttribute("href", "/about/");
  }

  // (27 December 2026) the old course and checkout pages had buttons that did nothing ("Make Payment" took card numbers and went nowhere): the real course list instead
  const RETIRED = /^\/(enroll(\/.*)?|courses\/[^./]+\/?)$/;
  // "How to work?" in the footer: the home page's how-it-works part, which is drawn after the page opens
  let toHow = location.hash === "#meet-kyro";
  window.addEventListener("hashchange", () => { toHow = location.hash === "#meet-kyro"; route(); });
  function showHow() {
    const how = toHow && document.getElementById("meet-kyro");
    if (how) { toHow = false; setTimeout(() => how.scrollIntoView(), 300); }
  }

  function route(force) {
    const path = location.pathname;
    if (RETIRED.test(path)) { location.replace(CATALOGUE); return; }
    if (force) { const band = document.getElementById("klc-band"); if (band) band.dataset.lang = ""; }
    renderMenu();
    renderFooterLinks();
    if (path !== state.path) { state.path = path; state.shown = PAGE; }
    const m = /^\/categories\/(\d+)\/?$/.exec(path);
    if (m) { unmount("klc-band"); renderCategory(Number(m[1])); return; }
    unmount("klc-courses");
    if (path === "/" || path === "/catalog" || path === "/catalog/") renderBand(); else unmount("klc-band");
    if (path === "/") { renderBusiness(); renderVideo(); showHow(); } else { unmount("klc-video"); unmount("klc-business"); }
  }
  document.addEventListener("change", e => {
    const sel = e.target.closest && e.target.closest("[data-klc-lang]");
    if (sel) chooseLang(sel.value);
  });
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("[data-klc-more]")) { state.shown += PAGE; route(); }
  });
  let last = "";
  setInterval(() => {
    // (the page, whether the footer is there yet, whether our block is still in place, and whether a menu opened since: the phone menu draws its links only when tapped)
    const key = state.lang + "|" + catalogLinks().length + "|" + location.pathname + "|" + Boolean(document.querySelector("#root footer")) + "|" + Boolean(document.getElementById("klc-courses") || document.getElementById("klc-band")) + "|" + Boolean(document.getElementById("klc-video")) + "|" + Boolean(document.getElementById("klc-business")) + "|" + document.querySelectorAll("[data-klc-nav]").length;
    if (key !== last) { last = key; route(); }
  }, 400);
})();
