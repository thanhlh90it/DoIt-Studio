import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('ảnh của Thanh hiện ở trang chủ và trang giới thiệu, đúng tỉ lệ', () => {
  for (const file of ['dist/index.html', 'dist/profile/index.html']) {
    const img = readFileSync(file, 'utf8').match(/<img[^>]*thanh-le\.webp[^>]*>/)?.[0] ?? '';
    assert.match(img, /alt="Thanh Lê"/, file);
    assert.match(img, /width="320" height="400"/, file);
  }
});

test('ảnh công khai không kèm thông tin máy chụp và vị trí', () => {
  const photo = readFileSync('dist/studio/thanh-le.webp');
  assert.equal(photo.toString('latin1', 8, 12), 'WEBP');
  for (const chunk of ['EXIF', 'XMP ']) assert.equal(photo.includes(chunk), false, chunk);
});
