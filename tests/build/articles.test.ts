import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { page, text } from './helpers.ts';

const legacy = [
  'tu-duy-ship-to-production-ai-augmented-developer',
  'ky-nghe-zero-bloat-tu-duy-phan-mem-toi-gian',
  'kien-truc-local-first-privacy-trong-ky-nguyen-ai',
];

test('ba bài cũ giữ URL, có khung mới, dẫn về coaching', () => {
  for (const id of legacy) {
    const html = page(`philosophy/${id}`);
    assert.match(html, /href="\/coaching\/"/);
    assert.doesNotMatch(html, /1-on-1|Justin Le|class="dark/i);
    assert.match(html, /<link rel="canonical" href="https:\/\/doitstudio\.tech\/philosophy\//);
    assert.ok(text(`philosophy/${id}`).includes('Thành Lê'));
    assert.match(html, /<a href="\/bai-viet\/" aria-current="page"/);
  }
});

test('sitemap giữ ba bài cũ, bỏ hai trang chuyển hướng', () => {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  for (const id of legacy) assert.ok(xml.includes(`/philosophy/${id}/`), id);
  assert.ok(!xml.includes('<loc>https://doitstudio.tech/philosophy/</loc>'));
  assert.ok(!xml.includes('<loc>https://doitstudio.tech/about/</loc>'));
});

test('/philosophy/ chuyển tới /bai-viet/', () => assert.match(page('philosophy'), /url=\/bai-viet\//));

test('trang series xếp bài theo thứ tự đọc, bài giữa có bài trước và bài sau', () => {
  const html = page('bai-viet/goc-ky-thuat');
  const positions = legacy.map((id) => html.indexOf(`href="/philosophy/${id}/"`));
  assert.ok(positions.every((position) => position > 0), String(positions));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));

  const middle = page(`philosophy/${legacy[1]}`);
  assert.match(middle, new RegExp(`<a[^>]*href="/philosophy/${legacy[0]}/"[^>]*rel="prev"`));
  assert.match(middle, new RegExp(`<a[^>]*href="/philosophy/${legacy[2]}/"[^>]*rel="next"`));
});
