// Koach Learn's own additions to the koachlearn.com front website (owner, 30 Nov 2026: "nothing matters more than having the potential users see the courses").
// The website itself is the one SanshTech built, unchanged; this script adds, on top of it:
//   - on every category page (/categories/1 ... /categories/10): that topic's real courses, in any of the 10 languages, with "Start this course" and "Study with Kyro";
//   - on the home and Catalog pages: a band that opens the full course list, and the prices;
//   - "Courses" and "Prices" in the menu.
// The courses come from the course catalogue (rebuilt every hour from Koach Learn's own course list), so new courses appear here by themselves.
(() => {
  const CATALOGUE = "/courses/"; // the course list lives on this same website, at koachlearn.com/courses
  const SIGNIN = "https://www.dashboard.koachlearn.com";
  const KYRO = "https://nexus-genesis-certified.onrender.com/";
  const PAGE = 12;
  const ABOUT_LIVE = false; // the founder page (/about/) goes live with the PO box address; until then no links point to it
  // the website's 10 categories -> the course topics (Koach Learn category ids) they hold
  const TOPICS = { 1: [9], 2: [10], 3: [14], 4: [43, 13], 5: [12], 6: [11, 13], 7: [16], 8: [17], 9: [15], 10: [23] };
  const LANGS = () => window.KL_LANGS || [{ code: "en", name: "English" }];
  const words = lang => (window.KL_TEXT && (window.KL_TEXT[lang] || window.KL_TEXT.en)) || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
  const cache = {};
  let state = { path: "", lang: store.get("kl-site-lang") || "en", shown: PAGE };

  async function courses(lang) {
    if (!cache[lang]) cache[lang] = fetch(`${CATALOGUE}data/${lang}.json`, { cache: "no-cache" }).then(r => (r.ok ? r.json() : [])).catch(() => []);
    return cache[lang];
  }
  const catName = (id, lang) => (window.KL_CATS && window.KL_CATS[id] && (window.KL_CATS[id][lang] || window.KL_CATS[id].en)) || "";

  // ---- styles (scoped to our own blocks) ----
  const css = `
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
  .klc-video{max-width:1000px;margin:8px auto 48px;padding:0 24px;text-align:center;box-sizing:border-box}
  .klc-video h2{font-size:34px;font-weight:700;color:#c81e1e;margin:0 0 8px}
  .klc-video p{color:#5b5b66;font-size:18px;margin:0 0 20px}
  .klc-video video{display:block;width:100%;aspect-ratio:16/9;background:#1f4d36;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.18)}
  .klc-video-act{margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
  .klc-video-act a{display:inline-block;padding:12px 20px;border-radius:10px;background:#c81e1e;color:#fff;font-weight:700;text-decoration:none;min-height:44px;box-sizing:border-box}
  .klc-video-act a.klc-alt{background:transparent;color:#c81e1e;border:2px solid #c81e1e}
  .klc-kyro-box{margin-top:44px;padding:30px 26px;background:#fdf8ee;border:1px solid #e7e1d4;border-radius:18px;text-align:left}
  .klc-kyro-box h2{text-align:center}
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
  @media (max-width:640px){.klc-video{padding:0 16px;margin-bottom:32px}.klc-video h2{font-size:26px}.klc-video p{font-size:16px}.klc-video video{border-radius:12px}}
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
    const list = (await courses(lang)).filter(c => (c.cats || [c.c]).some(id => ids.includes(id)));
    if (state.path !== location.pathname || state.lang !== lang) return; // the page moved on while loading
    const title = ids.map(id => catName(id, lang)).filter(Boolean).join(" · ");
    const count = (W.count || "{n} courses").replace("{n}", list.length.toLocaleString(lang));
    const shown = list.slice(0, state.shown);
    box.className = "klc"; box.lang = lang; box.dir = (LANGS().find(l => l.code === lang) || {}).rtl ? "rtl" : "ltr";
    box.innerHTML = `
      <h2>${esc(title)}</h2>
      <p class="klc-sub">${esc(count)}</p>
      <div class="klc-bar"><label>${esc(W.change || "Language")} <select data-klc-lang>${LANGS().map(l => `<option value="${l.code}"${l.code === lang ? " selected" : ""}>${esc(l.name)}</option>`).join("")}</select></label></div>
      <div class="klc-grid">${shown.map(c => `
        <article class="klc-card">
          <h3>${esc(c.n)}</h3>
          ${c.s ? `<p class="klc-learn"><b>${esc(W.learn || "You will learn")}:</b> ${esc(c.s)}</p>` : ""}
          <div class="klc-act"><a class="klc-go" href="${SIGNIN}" target="_blank" rel="noopener">${esc(W.start || "Start this course")}</a>${c.g ? `<a class="klc-kyro" href="${KYRO}?study=${lang}:${encodeURIComponent(c.g)}" target="_blank" rel="noopener">${esc(W.study || "Study with Kyro")}</a>` : ""}</div>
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
    box.innerHTML = `<div><strong>Browse every Koach Learn course</strong><span>332 courses, each in 10 languages (over 3,300 in all), each with Kyro, a tutor who talks with you in your language.</span></div>
      <div><a href="${CATALOGUE}" target="_blank" rel="noopener">See the courses</a><a class="klc-alt" href="${CATALOGUE}prices.html" target="_blank" rel="noopener">Prices</a></div>`;
  }

  // ---- home: the Koach Learn video, right under the opening section ----
  function renderVideo() {
    const hero = document.querySelector("#root .homepage-body > header");
    if (!hero) return;
    if (document.getElementById("klc-video")) { if (hero.nextElementSibling && hero.nextElementSibling.id === "klc-video") return; unmount("klc-video"); }
    const box = document.createElement("section");
    box.id = "klc-video"; box.className = "klc-video";
    box.innerHTML = `<h2>Learn the play. Win the game.</h2>
      <p>See how Koach Learn works: a real skill, in your own language, one step at a time with Kyro.</p>
      <video controls playsinline preload="none" poster="/media/koachlearn-intro-poster.jpg" aria-label="Koach Learn introduction video, 66 seconds">
        <source src="/media/koachlearn-intro.mp4" type="video/mp4"></video>
      <div class="klc-video-act"><a href="${CATALOGUE}">See the courses</a><a class="klc-alt" href="${KYRO}" target="_blank" rel="noopener">Talk with Kyro</a></div>
      <div class="klc-kyro-box" id="meet-kyro">
        <h2>Meet Kyro, your voice tutor</h2>
        <p>Kyro is the tutor inside Koach Learn. You talk, Kyro listens and answers out loud, in your language. No typing needed.</p>
        <video controls playsinline preload="none" poster="/media/koachlearn-how-it-works-poster.jpg" aria-label="How Koach Learn works, and meet Kyro: a 68-second video with real Kyro screens">
          <source src="/media/koachlearn-how-it-works.mp4" type="video/mp4"></video>
        <p class="klc-kyro-cap">How it works, in 68 seconds, with real Kyro screens.</p>
        <div class="klc-kyro-grid">
          <div><span aria-hidden="true">🎧</span><b>Finds your course</b>Say what you want to learn, and Kyro finds the courses in your language.</div>
          <div><span aria-hidden="true">👣</span><b>Teaches step by step</b>Kyro walks you through each lesson, one small step at a time.</div>
          <div><span aria-hidden="true">💬</span><b>Explains it again, simpler</b>Say "explain it more simply", or "show it in English", and Kyro does.</div>
          <div><span aria-hidden="true">✅</span><b>Checks what you learned</b>Kyro asks you questions as you go, so you are ready for the test and your certificate.</div>
          <div><span aria-hidden="true">🔁</span><b>Remembers your place</b>Say "continue my course" any time, and Kyro picks up where you stopped.</div>
          <div><span aria-hidden="true">🌍</span><b>Speaks 10 languages</b>English, Spanish, French, Portuguese, Arabic, Swahili, Hausa, Yoruba, Igbo and Amharic.</div>
        </div>
        <p class="klc-kyro-try">Try saying: <q>Find me a course on farming.</q> Then: <q>Help me study number 1.</q></p>
        <div class="klc-video-act"><a href="${KYRO}" target="_blank" rel="noopener">Talk with Kyro now</a><a class="klc-alt" href="${ABOUT_LIVE ? "/about/#pilot" : `${CATALOGUE}prices.html`}">For organizations</a></div>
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
  function renderMenu() {
    for (const catalog of [...document.querySelectorAll("#root a")].filter(a => a.textContent.trim() === "Catalog")) {
      const model = catalog.closest("li") || catalog; // the item copied for each new link: the list item, or the link itself in the phone menu
      const holder = model.parentElement;
      if (!holder || holder.querySelector("[data-klc-nav]")) continue;
      let after = model;
      for (const [label, href] of [["Courses", CATALOGUE], ["Prices", `${CATALOGUE}prices.html`], ...(ABOUT_LIVE ? [["About Ron", "/about/"]] : [])]) {
        const item = model.cloneNode(true);
        item.setAttribute("data-klc-nav", "");
        const a = item.tagName === "A" ? item : item.querySelector("a");
        a.textContent = label; a.href = href; a.removeAttribute("target");
        a.removeAttribute("aria-current");
        a.className = a.className.replace(/(^|\s)(border-\S*red\S*|text-red\S*|active)(?=\s|$)/g, " ");
        holder.insertBefore(item, after.nextSibling); after = item; // (in order: Courses, then Prices, right after Catalog)
      }
    }
  }

  // ---- follow the website's page changes (it changes pages without reloading) ----
  // the footer's "About Us" link went nowhere (back to the home page): point it at the founder page
  function renderFooterLinks() {
    if (!ABOUT_LIVE) return;
    for (const a of document.querySelectorAll("#root footer a")) if (a.textContent.trim() === "About Us" && a.getAttribute("href") !== "/about/") a.setAttribute("href", "/about/");
  }

  function route() {
    const path = location.pathname;
    renderMenu();
    renderFooterLinks();
    if (path !== state.path) { state.path = path; state.shown = PAGE; }
    const m = /^\/categories\/(\d+)\/?$/.exec(path);
    if (m) { unmount("klc-band"); renderCategory(Number(m[1])); return; }
    unmount("klc-courses");
    if (path === "/" || path === "/catalog" || path === "/catalog/") renderBand(); else unmount("klc-band");
    if (path === "/") renderVideo(); else unmount("klc-video");
  }
  document.addEventListener("change", e => {
    const sel = e.target.closest && e.target.closest("[data-klc-lang]");
    if (sel) { state.lang = sel.value; state.shown = PAGE; store.set("kl-site-lang", state.lang); route(); }
  });
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("[data-klc-more]")) { state.shown += PAGE; route(); }
  });
  let last = "";
  setInterval(() => {
    // (the page, whether the footer is there yet, whether our block is still in place, and whether a menu opened since: the phone menu draws its links only when tapped)
    const catalogLinks = [...document.querySelectorAll("#root a")].filter(a => a.textContent.trim() === "Catalog").length;
    const key = location.pathname + "|" + Boolean(document.querySelector("#root footer")) + "|" + Boolean(document.getElementById("klc-courses") || document.getElementById("klc-band")) + "|" + Boolean(document.getElementById("klc-video")) +"|" + catalogLinks + "|" + document.querySelectorAll("[data-klc-nav]").length;
    if (key !== last) { last = key; route(); }
  }, 400);
})();
