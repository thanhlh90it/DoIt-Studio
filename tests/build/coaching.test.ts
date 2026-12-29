import assert from 'node:assert/strict';
import { test } from 'node:test';
import { page, text } from './helpers.ts';

test('trang coaching không hứa điều chưa chốt', () => {
  const html = page('coaching');
  for (const t of ['Người đi làm', 'Chủ kinh doanh', 'Sinh viên', 'Gia đình', 'Liên hệ tư vấn', 'id="lien-he"'])
    assert.ok(html.includes(t), t);
  assert.doesNotMatch(text('coaching'), /một kèm một|1-on-1|1-1|học viên đã|VNĐ|\d+ buổi/i);
});

test('có widget key thì có form, chưa có thì chỉ hiện email', () => {
  const html = page('coaching');
  assert.match(html, /mailto:thanhlh\.developer@gmail\.com/);
  assert.equal(html.includes('<form'), html.includes('data-store-key='));
});

test('schema Service không ghi giá', () => {
  const html = page('coaching');
  assert.match(html, /"@type":\s*"Service"/);
  assert.doesNotMatch(html, /"offers"/);
});
