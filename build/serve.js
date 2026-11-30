// Local preview of the combined koachlearn.com site, served like GitHub Pages (a missing address gets 404.html, which is the website's page file).
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0].split("#")[0]);
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  fs.readFile(f, (err, b) => {
    if (err) return fs.readFile(path.join(ROOT, "404.html"), (e2, b2) => { res.writeHead(404, { "Content-Type": TYPES[".html"] }); res.end(b2); });
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(b);
  });
}).listen(4319, () => console.log("koachlearn.com preview on http://localhost:4319"));
