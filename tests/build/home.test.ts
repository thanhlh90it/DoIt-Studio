import assert from 'node:assert/strict';
import { test } from 'node:test';
import { page } from './helpers.ts';

test('trang chủ đủ các phần', () => {
  const html = page('');
  for (const t of ['Bạn muốn AI giúp việc gì?', 'data-product=', '/games/chibiworld/', '/games/phaothu/', '/games/mochirain/', '/games/frogcatch/', 'id="lien-he"'])
    assert.ok(html.includes(t), t);
  assert.equal(html.match(/data-product=/g)?.length, 7);
  assert.doesNotMatch(html, /SYS\.|CYBERNETIC|github\.com\/thanhle|Outsourcing/i);
});

test('schema Organization dùng tên mới', () => {
  const html = page('');
  assert.match(html, /"@type":\s*"Organization"/);
  assert.match(html, /"name":\s*"DoIT Studio"/);
  assert.match(html, /"alternateName":\s*"DoIT-Studio"/);
});

test('phần bài viết chỉ có khi series cho người mới đã có bài công khai', () => {
  const published = page('bai-viet').includes('/bai-viet/bat-dau-voi-ai/');
  assert.equal(page('').includes('Đọc trước, thử luôn hôm nay'), published);
});
