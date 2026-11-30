// Tiny static server for local testing. `node tools/serve.mjs [port] [prefix]`
// prefix lets you mimic GitHub Pages, e.g. `node tools/serve.mjs 8080 /Dionysty`
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const port = +(process.argv[2] || 8080), prefix = process.argv[3] || '';
const T = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.webp':'image/webp', '.svg':'image/svg+xml', '.css':'text/css', '.json':'application/json', '.png':'image/png' };
http.createServer((q, s) => {
  let u = decodeURIComponent(q.url.split('?')[0]);
  if (prefix) { if (!u.startsWith(prefix)) { s.writeHead(404); return s.end('outside prefix'); } u = u.slice(prefix.length) || '/'; }
  let f = path.join(process.cwd(), u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end('404'); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(b); });
}).listen(port, () => console.log(`http://localhost:${port}${prefix}/`));
