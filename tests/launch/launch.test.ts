// Cổng ra mắt: phải qua hết thì mới đưa bản mới lên doitstudio.tech.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

test('đã có widget key thật của PingSell', () => {
  const key = /data-store-key="([^"]*)"/.exec(readFileSync('dist/coaching/index.html', 'utf8'))?.[1] ?? '';
  assert.match(key, /^pk_/, 'thêm key vào src/config/studio.ts');
  assert.doesNotMatch(key, /^pk_test_doitstudio$/, 'đây là key giả dùng cho test');
});

test('đủ ba bài đã duyệt trong series cho người mới', () => {
  const dir = 'dist/bai-viet/bat-dau-voi-ai';
  const articles = existsSync(dir) ? readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory()) : [];
  assert.ok(articles.length >= 3, `mới có ${articles.length} bài, đổi draft: false cho bài đã duyệt`);
});

test('bản production không bị đánh dấu là bản xem thử', () => {
  assert.doesNotMatch(readFileSync('dist/index.html', 'utf8'), /noindex/);
});
