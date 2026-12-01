/**
 * Renders the share images of every written page, council and state (src/content/covers.ts) to web/public/covers/*.png, by
 * photographing each one with headless Chrome. Run after adding or renaming a guide, item or page:
 * `npm run build:covers`. Needs Google Chrome or Chromium installed; set CHROME to its path if it
 * isn't `google-chrome`. Only pages whose image is missing are drawn, unless you pass `--all`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ARTICLES } from '../src/content/articles.js';
import {
  articleCover,
  councilCover,
  coverHtml,
  coverPath,
  stateCover,
} from '../src/content/covers.js';
import { binsOf } from '../src/councils/bins.js';
import { ALL_COUNCILS } from '../src/councils/index.js';

const chrome = process.env.CHROME ?? 'google-chrome';
const all = process.argv.includes('--all');
const font = pathToFileURL(
  resolve('node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2'),
).href;
const scratch = mkdtempSync(join(tmpdir(), 'bin-days-covers-'));
mkdirSync('web/public/covers', { recursive: true });

const covers = [
  ...[...ARTICLES.values()].map(articleCover),
  ...ALL_COUNCILS.map((council) => councilCover(council, binsOf(council.id))),
  ...[...new Set(ALL_COUNCILS.map((council) => council.state))].map(stateCover),
];

let drawn = 0;
try {
  for (const cover of covers) {
    const out = resolve('web/public', coverPath(cover).slice(1));
    if (!all && existsSync(out)) continue;
    const page = join(scratch, 'cover.html');
    writeFileSync(page, coverHtml(cover, font));
    const result = spawnSync(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--window-size=1200,630',
        `--screenshot=${out}`,
        pathToFileURL(page).href,
      ],
      { stdio: 'pipe', timeout: 30_000 },
    );
    if (result.status !== 0 || !existsSync(out)) {
      console.error(`Couldn't draw ${cover.path}: ${result.stderr?.toString() || result.error}`);
      process.exitCode = 1;
      break;
    }
    drawn++;
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
console.log(`Drew ${drawn} share image${drawn === 1 ? '' : 's'}.`);
