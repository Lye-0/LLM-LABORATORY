// Build synthetic articles in an isolated copy of the site. Nothing here is published.
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
const root = process.cwd();
mkdirSync('.cache', { recursive: true });
const fixture = mkdtempSync(path.join(root, '.cache', 'article-benchmark-'));
for (const item of [
  'src',
  'public',
  'tests/fixtures',
  'astro.config.mjs',
  'tsconfig.json',
  'package.json',
])
  cpSync(item, path.join(fixture, item), { recursive: true });
const results = [];
function size(directory) {
  return readdirSync(directory, { withFileTypes: true }).reduce((n, f) => {
    const p = path.join(directory, f.name);
    return n + (f.isDirectory() ? size(p) : statSync(p).size);
  }, 0);
}
let maxRssKiB = 0;
function run(script, args) {
  const probe = "process.on('exit',()=>console.error('peakRSS='+process.resourceUsage().maxRSS))";
  const start = performance.now();
  const result = spawnSync(
    process.execPath,
    [
      '--import',
      'data:text/javascript,' + encodeURIComponent(probe),
      path.resolve(script),
      ...args,
    ],
    {
      cwd: fixture,
      encoding: 'utf8',
      env: { ...process.env, SITE_BASE: '/LLM-LABORATORY/', ASTRO_TELEMETRY_DISABLED: '1' },
      maxBuffer: 64 * 1024 * 1024,
    },
  );
  if (result.status !== 0) throw Error(result.stderr + ' ' + result.stdout?.slice(-4000));
  maxRssKiB = Number(result.stderr.match(/peakRSS=(\d+)/)?.[1]);
  return Math.round(performance.now() - start);
}
const example = readFileSync('src/content/articles/rotary-position.mdx', 'utf8');
const draft = example
  .replace('technology:rotary-position', 'technology:fixture-draft')
  .replace('status: published', 'status: draft');
writeFileSync(path.join(fixture, 'src/content/articles/fixture-draft.mdx'), draft);
let count = 0;
for (const total of [100, 500, 1000, 3000]) {
  for (; count < total; count++) {
    const slug = 'fixture-' + count;
    const metadata = example
      .split('---')[1]
      .replace('technology:rotary-position', 'technology:' + slug)
      .replace(/^title:.*$/m, 'title: 計測用の技術記事 ' + count)
      .replace(/related:[\s\S]*?(?=sources:)/, '');
    writeFileSync(
      path.join(fixture, 'src/content/articles', slug + '.md'),
      '---' + metadata + '---\n\n## 計算例\n\n位置と内積を比較する軽量の性能計測用本文。\n',
    );
  }
  const buildMs = run('node_modules/astro/bin/astro.mjs', ['build']);
  const buildPeakMiB = Math.round(maxRssKiB / 1024);
  const cachedBuildMs = run('node_modules/astro/bin/astro.mjs', ['build']);
  const indexMs = run('node_modules/pagefind/lib/runner/bin.cjs', ['--site', 'dist']);
  const dir = path.join(fixture, 'dist');
  const index = JSON.parse(readFileSync(path.join(dir, 'search-index.json'), 'utf8'));
  if (
    index.some((e) => e.id === 'technology:fixture-draft') ||
    readdirSync(path.join(dir, 'reference/technologies')).includes('fixture-draft')
  )
    throw Error('Draft was published');
  if (index.filter((e) => e.id.startsWith('technology:fixture-')).length !== total)
    throw Error('Fixture count mismatch');
  const result = {
    syntheticArticles: total,
    buildMs,
    cachedBuildMs,
    buildPeakMiB,
    indexMs,
    distBytes: size(dir),
    searchBytes: statSync(path.join(dir, 'search-index.json')).size,
  };
  results.push(result);
  console.log(result);
  writeFileSync(path.join(fixture, 'results.json'), JSON.stringify(results, null, 2));
}
console.log('Results: ' + path.relative(root, path.join(fixture, 'results.json')));
