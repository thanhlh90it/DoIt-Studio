import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { page } from './helpers.ts';

const children = (dir: string) =>
  readdirSync(join('dist', dir)).filter((name) => statSync(join('dist', dir, name)).isDirectory()).map((name) => join(dir, name));

const series = children('bai-viet');
const PATHS = [
  '', 'coaching', 'apps', 'games', 'games/chibiworld', 'games/phaothu', 'games/mochirain', 'games/frogcatch', 'profile', 'quyen-rieng-tu', 'bai-viet',
  ...series, ...series.flatMap(children), ...children('philosophy'),
];

test('mọi link và ảnh nội bộ trên trang Studio đều tồn tại', () => {
  const broken: string[] = [];
  for (const path of PATHS) {
    const html = page(path);
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(url)) continue;
      const [target, hash] = url.split('#');
      const file = target ? join('dist', decodeURI(target)) : join('dist', path);
      const found = existsSync(file) && (statSync(file).isDirectory() ? join(file, 'index.html') : file);
      if (!found || !existsSync(found)) broken.push(`/${path} → ${url}`);
      else if (hash && !page(target ? target.replace(/^\//, '') : path).includes(`id="${decodeURI(hash)}"`))
        broken.push(`/${path} → ${url} (thiếu neo)`);
    }
  }
  assert.deepEqual([...new Set(broken)], []);
});
