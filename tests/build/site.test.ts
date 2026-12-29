import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { page } from './helpers.ts';

test('mọi URL cũ còn nguyên', () => {
  for (const file of readFileSync('tests/fixtures/urls-before.txt', 'utf8').trim().split('\n'))
    assert.ok(existsSync(join('dist', file)), file);
});

test('trang quyền riêng tư dùng khung mới', () => {
  const html = page('quyen-rieng-tu');
  assert.match(html, /<title>[^<]*DoIT Studio<\/title>/);
  assert.match(html, /adsbygoogle\.js/);
  assert.doesNotMatch(html, /cdn\.pingsell\.vn|class="dark/);
});
