// Builds the WebGL bundles from src/ into the site folders.
// Every import of 'three' or '/fx/...' stays external and is written as a RELATIVE path,
// so the site works both at the root (dionysty.pages.dev) and under a sub-path (GitHub Pages /Dionysty/).
import * as esbuild from 'esbuild';
import path from 'node:path';

const jobs = [
  { src: 'src/sky.js',          out: 'fx/sky.mjs' },        // One Sky: the homepage background
  { src: 'src/starlab-lab2.js', out: 'starlab/lab2.mjs' },  // Star Lab II (illustrated) — sliders
  { src: 'src/starlab-lab1.js', out: 'starlab/lab.mjs' },   // Star Lab v1 (photographic)
];

for (const j of jobs) {
  const dir = path.posix.dirname(j.out);
  const rel = (p) => { let r = path.posix.relative(dir, p.replace(/^\//, '')); return r.startsWith('.') ? r : './' + r; };
  await esbuild.build({
    entryPoints: [j.src], bundle: true, minify: true, format: 'esm',
    target: ['es2020', 'safari15'], outfile: j.out, logLevel: 'warning',
    plugins: [{ name: 'site-externals', setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ path: rel('/fx/three.module.js'), external: true }));
      b.onResolve({ filter: /^\/fx\// }, (a) => ({ path: rel(a.path), external: true }));
    } }],
  });
  console.log('built', j.out);
}
