import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const mib = 1024 * 1024;
const images = new Set(['.avif', '.gif', '.jpeg', '.jpg', '.png', '.tif', '.tiff', '.webp']);
const videos = new Set(['.avi', '.m4v', '.mkv', '.mov', '.mp4', '.webm']);

function* filesIn(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* filesIn(path);
    if (entry.isFile()) yield path;
  }
}

function tracksWithLfs(path) {
  try {
    return execFileSync('git', ['check-attr', 'filter', '--', path], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trimEnd().endsWith(': filter: lfs');
  } catch {
    return false;
  }
}

let count = 0;
let errors = 0;
let warnings = 0;

for (const section of ['wiki', 'projects', 'products', 'en']) {
  for (const path of filesIn(join(root, 'content', section))) {
    if (path.endsWith('.gitkeep')) continue;
    count++;
    const size = statSync(path).size / mib;
    const name = relative(root, path).replaceAll('\\', '/');
    const extension = extname(path).toLowerCase();
    const detail = `${name} (${size.toFixed(1)} MiB)`;
    const notices = [];

    if (size > 100 && !tracksWithLfs(name)) {
      console.error(`ERROR ${detail} exceeds GitHub's regular Git limit (100 MiB).`);
      errors++;
      continue;
    }
    if (size > 100) notices.push('verify the staged file is a Git LFS pointer');
    else if (size > 50) notices.push('GitHub warns on regular Git files above 50 MiB');
    else if (size > 25) notices.push('exceeds the GitHub browser upload limit');

    if (images.has(extension) && size > 2) notices.push('consider optimizing the image');
    if (videos.has(extension) && size >= 10) notices.push('consider object storage for the video');
    if (notices.length) {
      console.warn(`WARN  ${detail} · ${notices.join(' · ')}`);
      warnings++;
    }
  }
}

console.log(`Checked ${count} content files · ${warnings} warnings · ${errors} errors.`);
if (errors) process.exitCode = 1;
