import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { page, text } from './helpers.ts';

const LANDING_PAGES = ['/thyromate/', '/yopolo/', '/pledgo/', '/tevy/', '/nhata/', '/apps/securevault/', '/noduletrack/'];

test('/apps/ có đúng 7 sản phẩm đã golive', () => {
  const html = page('apps');
  for (const href of LANDING_PAGES) assert.ok(html.includes(`href="${href}"`), href);
  assert.equal(html.match(/data-product=/g)?.length, 7);
  assert.doesNotMatch(text('apps'), /DoTask|MindSpace|Ambient Focus|BudgetLite|React Native|Beta/);
});

test('/games/ hiển thị các trò chơi theo thứ tự trong danh mục', () => {
  const cards = [...page('games').matchAll(/<a class="game-card" href="([^"]+)"( target="_blank" rel="noopener")?/g)];
  assert.deepEqual(
    cards.map(([, href, newTab]) => [href, Boolean(newTab)]),
    [
      ['/games/chibiworld/', false],
      ['/games/phaothu/', false],
      ['/games/recall3/', true],
      ['/games/mochirain/', false],
      ['/games/frogcatch/', false],
    ],
  );
  assert.doesNotMatch(page('games'), /Sắp ra mắt|Shake Duel/);
});

const INTROS = [
  {
    path: 'games/chibiworld',
    name: 'Khu Phố Chibi',
    game: 'https://chibiworld.doitstudio.tech/',
    english: true,
    stores: [
      'https://apps.apple.com/us/app/chibi-town-five-tiny-shops/id6852759668',
      'https://play.google.com/store/apps/details?id=com.doitstudio.chibitown',
    ],
    images: ['tiem-makeup', 'tiem-mochi', 'tiem-ma-hong', 'lo-mochi', 'tiem-do-hop'],
  },
  {
    path: 'games/phaothu',
    name: 'Pháo Thủ Đảo AR',
    game: 'https://phaothu.doitstudio.tech/',
    english: false,
    stores: [],
    images: ['ban-don-dau', 'chon-phao', 'chan-bom'],
  },
  {
    path: 'games/mochirain',
    name: 'Mochi Rain',
    game: 'https://mochirain.doitstudio.tech/',
    english: true,
    stores: [],
    images: ['hung-mochi', 'giu-thap', 'nem-hop'],
  },
  {
    path: 'games/frogcatch',
    name: 'Frog Catch – Ếch Săn Ruồi',
    game: 'https://frogcatch.doitstudio.tech/',
    english: false,
    stores: [],
    images: ['san-ruoi-ao-sen', 'dien-thoai'],
  },
];
const CARDS = ['/games/chibiworld/', '/games/phaothu/', '/games/recall3/', '/games/mochirain/', '/games/frogcatch/'];

for (const { path, name, game, english, stores, images } of INTROS)
  test(`trang ${name} giải thích bằng ảnh, có nút chơi, dẫn sang game và ứng dụng khác`, () => {
    const html = page(path);
    assert.match(html, new RegExp(`<h1[^>]*>${name}</h1>`));
    const play = [...html.matchAll(/<a class="btn"[^>]*href="([^"]+)"[^>]*>\s*Chơi ngay/g)].map(([, href]) => href);
    assert.deepEqual(play, [game, game]);
    const storeLinks = [...html.matchAll(/<a class="store-btn"[^>]*href="([^"]+)"/g)].map(([, href]) => href);
    assert.deepEqual(storeLinks, [...stores, ...stores]);
    assert.equal(html.includes(`href="${game}en/"`), english, 'bản tiếng Anh');
    for (const image of images)
      assert.match(html, new RegExp(`<img src="/studio/${path}/${image}\\.webp" alt="[^"]{20,}"`), image);
    assert.ok(html.includes(`property="og:image" content="https://doitstudio.tech/studio/${path}/og.jpg"`), 'og:image');
    assert.deepEqual(
      [...html.matchAll(/<a class="game-card" href="([^"]+)"/g)].map(([, href]) => href),
      CARDS.filter((href) => href !== `/${path}/`),
    );
    for (const href of LANDING_PAGES) assert.ok(html.includes(`href="${href}"`), href);
    assert.ok(readFileSync('dist/sitemap-0.xml', 'utf8').includes(`https://doitstudio.tech/${path}/`), 'sitemap');
  });

test('Recall3 nằm giữa header và footer của DoIT Studio', () => {
  assert.match(page('games/recall3'), /<header\b[\s\S]*<iframe[^>]*src="\/games\/recall3\/play\.html"[\s\S]*<footer\b/);
  assert.match(readFileSync('dist/games/recall3/play.html', 'utf8'), /<canvas id="game"/);
});
