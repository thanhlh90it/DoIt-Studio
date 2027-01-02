import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { page } from './helpers.ts';

// Hai địa chỉ này ghi trong hồ sơ App Store và Google Play của DoIT AR Games, không được đổi hay xoá.
// Trang là bản chép từ kho GameAR-App (store/web/argames), muốn sửa thì sửa ở đó rồi chép lại.
for (const path of ['games/argames', 'games/argames/privacy'])
  test(`/${path}/ có đủ hai thứ tiếng, email liên hệ, và mọi file nó cần`, () => {
    const html = page(path);
    for (const lang of ['vi', 'en']) assert.ok(html.includes(`<section lang="${lang}" id="${lang}">`), lang);
    assert.match(html, /mailto:thanhlh\.developer@gmail\.com/);
    assert.match(html, /© 2027 DoIT Studio/);
    assert.doesNotMatch(html, /<script/, 'chính sách nói app không theo dõi, nên trang cũng không có mã đo lường');
    const missing = [...html.matchAll(/(?:src="|href="|url\()([^"#):]+)["#)]/g)].map(([, url]) => join('dist', path, url))
      .filter((file) => !existsSync(statSync(file, { throwIfNoEntry: false })?.isDirectory() ? join(file, 'index.html') : file));
    assert.deepEqual(missing, []);
  });
