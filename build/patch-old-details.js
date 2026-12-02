// Koach Learn, 2 December 2026 (owner: "Yes, fix them"): the website still carried SanshTech's old details. This patches its compiled code (front/assets/index-*.js), in place, so that:
//   - the footer's contact list on every page shows only koachlearn@gmail.com (the old 1800 phone number and the Milpitas address are gone; info@koachlearn.com has no mailbox);
//   - the Help page shows koachlearn@gmail.com and no longer offers "Contact Us By Phone";
//   - the Individuals page's three old monthly plans (Basic $19.90, Advance $29.99, Enhance $49.99) become one card: pay per course, with a link to the Prices page.
// The words (the FAQ answers, the card's lines) are in build/lang/fix-<code>.json. Run patch-languages.js first; this refuses to patch twice.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "front", "assets");
const file = fs.readdirSync(dir).find(f => /^index-.*\.js$/.test(f));
const p = path.join(dir, file);
let s = fs.readFileSync(p, "utf8");
if (s.includes("kl_price_title")) { console.log(`${file}: already patched`); process.exit(0); }
const swap = (from, to, what) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(`${what}: expected 1 match, found ${n}`); s = s.replace(from, () => to); };

// 1. the footer's contact list
swap('u.jsx("li",{className:"mb-2",children:e("phone")}),u.jsx("li",{className:"mb-2",children:e("email")}),u.jsx("li",{children:e("address")})',
  'u.jsx("li",{className:"mb-2",children:u.jsx("a",{href:"mailto:koachlearn@gmail.com",className:"hover:underline",children:"koachlearn@gmail.com"})})', "the footer");

// 2. the Help page
swap('contactInfo:"Email: info@koachlearn.com"', 'contactInfo:"Email: koachlearn@gmail.com"', "the Help page email");
swap('{heading:"Contact Us By Phone",icon:u.jsx(u9,{className:"h-12 w-12 text-red-600"}),text:"Contact Us By Phone_text",contactInfo:"Phone: 1800-262-0756"},', "", "the Help page phone");

// 3. the Individuals page's plans
const rowStart = 'u.jsxs("div",{className:"mt-12 flex flex-col md:flex-row items-center gap-6 justify-evenly lg:items-center",children:[u.jsxs(jl,{className:"w-full max-w-[300px] mb-12",children:[u.jsxs(Nl,{className:"text-center pb-2",children:[u.jsx(Al,{className:"mb-7",children:e("basic")})';
const a = s.indexOf(rowStart), tail = "]})})},IG=", b = s.indexOf(tail, a);
if (a < 0 || s.indexOf(rowStart, a + 1) >= 0 || b < 0) throw new Error("the plans: not found");
const row = s.slice(a, b);
if (!row.includes('e("$49.99")') || !row.endsWith("]})")) throw new Error("the plans: unexpected shape");
const card = 'u.jsx("div",{className:"mt-12 flex justify-center",children:u.jsxs(jl,{className:"w-full max-w-[440px] mb-12 border-red-600",children:[' +
  'u.jsx(Nl,{className:"text-center pb-2",children:u.jsx(Al,{className:"mb-2",children:e("kl_price_title")})}),' +
  'u.jsx(Rl,{children:u.jsx("ul",{className:"mt-4 space-y-2.5 text-sm",children:["kl_price_1","kl_price_2","kl_price_3","kl_price_4"].map(k=>u.jsxs("li",{className:"flex gap-2",children:[u.jsx(ir,{className:"flex-shrink-0 mt-0.5 h-4 w-4"}),u.jsx("span",{className:"text-muted-foreground",children:e(k)})]},k))})}),' +
  'u.jsx(Ll,{children:u.jsx("a",{href:"/courses/prices.html",className:"w-full inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-black/90",children:e("kl_price_button")})})]})})';
s = s.slice(0, a) + card + s.slice(b);

fs.writeFileSync(p, s);
console.log(`${file}: old details replaced`);
