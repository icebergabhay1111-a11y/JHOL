import { copyFile, lstat, mkdir, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'netlify-dist');
const publicFiles = [
  'src/ui/model.js', ...'ABC'.split('').flatMap(c=>[0,1,2].map(i=>'model'+c+i+'.webp')), 'index.html', 'kiosk.html', 'dashboard.html', 'lab.html',
  'style.css', 'retail.css', 'atelier.svg', 'orbit.webp', 'jersey.webp', 'src/ui/showroom.js', 'build-report.pdf',
  'src/data/charts.js', 'src/data/specimens.js',
  'src/engine/match.js', 'src/engine/retail.js',
  'src/ui/app.js', 'src/ui/hero.js', 'src/ui/camera.js', 'src/ui/dashboard.js',
  'src/ui/kiosk.js', 'src/ui/lab.js', 'src/ui/metrics.js',
  'src/ui/pose.js', 'src/ui/state.js', 'src/ui/visuals.js',
  'vendor/jsQR.js', 'vendor/jsQR-LICENSE.txt',
  'docs/demo-qr.pdf', 'docs/technical-report.pdf', 'docs/test-summary.json',
  'docs/validation.txt', 'docs/provenance.md', 'docs/architecture.md',
  'docs/browser-validation.md',
];
const fileMap = new Map(publicFiles.map(file => [file, file]));
for (const name of ['_headers', '_redirects']) fileMap.set(name, 'deploy/' + name);

await mkdir(output, { recursive: true });
if (!(await lstat(output)).isDirectory()) throw new Error('Publish folder must be a real directory.');

// Stop if an old output directory contains anything outside the publish list.
async function checkOutput(directory = '') {
  for (const entry of await readdir(join(output, directory), { withFileTypes: true })) {
    const path = directory ? directory + '/' + entry.name : entry.name;
    if (entry.isDirectory() && [...fileMap.keys()].some(file => file.startsWith(path + '/'))) {
      await checkOutput(path);
    } else if (!entry.isFile() || !fileMap.has(path)) {
      throw new Error('Unexpected publish folder entry: ' + path);
    }
  }
}
await checkOutput();

for (const [target, source] of fileMap) {
  const input = join(root, source);
  if (!(await lstat(input)).isFile()) throw new Error('Expected an ordinary publish file: ' + source);
  const destination = join(output, target);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(input, destination);
}
console.log('Netlify publish folder contains ' + fileMap.size + ' allowlisted files.');
