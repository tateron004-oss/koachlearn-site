// Puts koachlearn.com together as ONE site: the front website at the root, the course list at /courses.
//   node assemble-site.js <front dir> <catalogue site dir> <out dir>
const fs = require("fs"), path = require("path");
const [front, catalogue, out] = process.argv.slice(2);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(front, out, { recursive: true });
fs.cpSync(catalogue, path.join(out, "courses"), { recursive: true });
// the website changes pages without reloading, so any address it knows must open the same page file (GitHub Pages serves 404.html for addresses with no file)
fs.copyFileSync(path.join(out, "index.html"), path.join(out, "404.html"));
console.log("assembled", out);
