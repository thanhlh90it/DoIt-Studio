import assert from 'node:assert/strict';
import { test } from 'node:test';
import { page, text } from './helpers.ts';

test('trang giới thiệu chỉ có điều đã xác nhận', () => {
  const html = page('profile');
  assert.match(html, /<h1>Chào bạn, mình là Thanh Lê<\/h1>/);
  assert.match(html, /<meta name="author" content="Thanh Lê"/);
  assert.match(html, /"founder":\s*\{\s*"@type":\s*"Person",\s*"name":\s*"Thanh Lê"/);
  assert.match(html, /tư vấn và làm phần mềm/);
  assert.doesNotMatch(text('profile'), /Senior Frontend|hàng triệu|2020|2022|1-on-1/);
  assert.doesNotMatch(html, /https:\/\/github\.com|"Course"/);
});

test('/about/ chuyển tới /profile/', () => assert.match(page('about'), /url=\/profile\//));

test('không trang Studio nào còn khung tối hoặc tên cũ', () => {
  for (const path of ['', 'coaching', 'bai-viet', 'bai-viet/goc-ky-thuat', 'apps', 'games', 'profile', 'quyen-rieng-tu'])
    assert.doesNotMatch(page(path), /Thành Lê|Về Thành|Gửi cho Thành|Justin Le|glass-card|hud-corners|1-on-1|một kèm một/i, path);
});
