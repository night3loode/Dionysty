// Copies ONLY the public website into dist/ (never worker/, src/, tools/, docs).
// Used by both deploy targets: GitHub Pages (test) and Cloudflare Pages (live).
import fs from 'node:fs';
const SITE = ['index.html', 'app', 'house', 'assets', 'fx', 'starlab'];
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
for (const p of SITE) fs.cpSync(p, 'dist/' + p, { recursive: true });
fs.writeFileSync('dist/.nojekyll', '');
console.log('staged', SITE.join(', '), '-> dist/');
