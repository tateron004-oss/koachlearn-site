// Koach Learn, 3 December 2026 (owner sent the mailing address and the business phone): the website's contact details, in place in its compiled code (front/assets/index-*.js):
//   - the footer's contact list on every page: koachlearn@gmail.com, the phone +1 (209) 565-3329 (Google Voice), and the mailing address 4245 West Lane #9202, Stockton, CA 95208, USA;
//   - the Help page: a "Contact Us By Phone" card again, with the new number.
// The words (the phone card's line, the FAQ's support answer) are in build/lang/fix-<code>.json. Run after patch-old-details.js; this refuses to patch twice.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "front", "assets");
const file = fs.readdirSync(dir).find(f => /^index-.*\.js$/.test(f));
const p = path.join(dir, file);
let s = fs.readFileSync(p, "utf8");
if (s.includes("tel:+12095653329")) { console.log(`${file}: already patched`); process.exit(0); }
const swap = (from, to, what) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(`${what}: expected 1 match, found ${n}`); s = s.replace(from, () => to); };

// 1. the footer's contact list
const email = 'u.jsx("li",{className:"mb-2",children:u.jsx("a",{href:"mailto:koachlearn@gmail.com",className:"hover:underline",children:"koachlearn@gmail.com"})})';
swap(email + "]", email +
  ',u.jsx("li",{className:"mb-2",children:u.jsx("a",{href:"tel:+12095653329",className:"hover:underline",dir:"ltr",children:"+1 (209) 565-3329"})})' +
  ',u.jsxs("li",{className:"mb-2",dir:"ltr",children:["Koach Learn",u.jsx("br",{}),"4245 West Lane #9202",u.jsx("br",{}),"Stockton, CA 95208, USA"]})]', "the footer");

// 2. the Help page's phone card (u9 is the website's own phone icon)
swap('contactInfo:"Email: koachlearn@gmail.com"},',
  'contactInfo:"Email: koachlearn@gmail.com"},{heading:"Contact Us By Phone",icon:u.jsx(u9,{className:"h-12 w-12 text-red-600"}),text:"Contact Us By Phone_text",contactInfo:"kl_phone_line"},', "the Help page phone");

fs.writeFileSync(p, s);
console.log(`${file}: contact details added`);
