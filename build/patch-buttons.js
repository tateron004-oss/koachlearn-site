// Koach Learn, 27 December 2026 (owner: "please fix the buttons and make sure all of the buttons are working"). Patches the website's compiled code
// (front/assets/index-*.js), in place:
//   - the footer's About Us, How to work?, Popular Course, Service and Career led nowhere ("#", the home page);
//   - "Login/Sign Up", "Learn More", "Explore More", "Explore Now" and "Join" led to the old SanshTech sign-in, a separate account from Koach Learn's own;
//   - one "Explore More" button did nothing;
//   - the "Stay up to date" email box threw the address away.
// Refuses to patch twice.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "front", "assets");
const file = fs.readdirSync(dir).find(f => /^index-.*\.js$/.test(f));
const p = path.join(dir, file);
let s = fs.readFileSync(p, "utf8");
if (s.includes('"data-ask":"career"')) { console.log(`${file}: already patched`); process.exit(0); }
const swap = (from, to, times, what) => { const n = s.split(from).length - 1; if (n !== times) throw new Error(`${what}: expected ${times} matches, found ${n}`); s = s.split(from).join(to); };

const ACCOUNT = "/courses/account.html", COURSES = "/courses/";

// 1. the footer
const footer = (word, to) => swap(`u.jsx(Be,{to:"#",children:e("${word}")})`, to, 1, `the footer's ${word}`);
footer("About Us", 'u.jsx("a",{href:"/about/",children:e("About Us")})');
footer("How to work?", 'u.jsx("a",{href:"/#meet-kyro",children:e("How to work?")})');
footer("Popular Course", `u.jsx("a",{href:"${COURSES}",children:e("Popular Course")})`);
footer("Service", 'u.jsx(Be,{to:"/businesses",children:e("Service")})');
footer("Career", 'u.jsx("a",{href:"#ask","data-ask":"career",children:e("Career")})');

// 2. Login/Sign Up: Koach Learn's own sign-in, in the same tab (the button inside the link becomes the link)
const OLD = "https://www.dashboard.koachlearn.com";
swap(`u.jsx(Be,{to:"${OLD}",target:"_blank",children:u.jsx("button",{className:"bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-full",children:e("Login/Sign Up")})})`,
  `u.jsx("a",{href:"${ACCOUNT}",className:"bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-full",children:e("Login/Sign Up")})`, 1, "Login/Sign Up (wide screens)");
swap(`u.jsx(Be,{to:"${OLD}",target:"_blank",className:`, `u.jsx("a",{href:"${ACCOUNT}",className:`, 1, "Login/Sign Up (phone menu)");
swap(`"a",{href:"${OLD}/",target:"_blank",`, `"a",{href:"${ACCOUNT}",`, 1, "Join");

// 3. Learn More, Explore More, Explore Now: the courses
const rest = s.split(`u.jsx(Be,{to:"${OLD}",`).length - 1;
if (rest < 6) throw new Error(`the course buttons: found ${rest}`);
s = s.split(`u.jsx(Be,{to:"${OLD}",`).join(`u.jsx("a",{href:"${COURSES}",`);

// 4. the "Explore More" button that did nothing
swap('u.jsx("button",{className:"bg-black text-white py-2 px-6 rounded-full",children:e("Explore More")})',
  `u.jsx("a",{href:"${COURSES}",className:"inline-block bg-black text-white py-2 px-6 rounded-full",children:e("Explore More")})`, 1, "the dead Explore More");

// 5. the email box: one button to make an account
const a = s.indexOf('u.jsxs("form",{className:"flex bg-white rounded-full p-[6px] overflow-hidden w-full"');
const end = 'children:e("Continue")})]})';
const b = s.indexOf(end, a);
if (a < 0 || b < 0 || b - a > 1500) throw new Error("the email box: not found");
s = s.slice(0, a) + `u.jsx("a",{href:"${ACCOUNT}",className:"inline-block bg-black text-white rounded-full px-8 py-3 font-bold text-xl",children:e("Continue")})` + s.slice(b + end.length);

fs.writeFileSync(p, s);
console.log(`${file}: buttons fixed (${rest} course buttons)`);
