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

test('/games/ xếp Recall3 thứ ba, Mochi Rain thứ tư', () => {
  const cards = [...page('games').matchAll(/<a class="game-card" href="([^"]+)"( target="_blank" rel="noopener")?/g)];
  assert.deepEqual(
    cards.map(([, href, newTab]) => [href, Boolean(newTab)]),
    [
      ['https://chibiworld.doitstudio.tech/', true],
      ['https://phaothu.doitstudio.tech/', true],
      ['/games/recall3/', true],
      ['/games/mochirain/', false],
    ],
  );
  assert.doesNotMatch(page('games'), /Sắp ra mắt|Shake Duel/);
});

test('trang Mochi Rain giải thích bằng ảnh, có nút chơi, dẫn sang game và ứng dụng khác', () => {
  const html = page('games/mochirain');
  assert.match(html, /<h1[^>]*>Mochi Rain<\/h1>/);
  assert.match(html, /<a class="btn"[^>]*href="https:\/\/mochirain\.doitstudio\.tech\/"[^>]*>\s*Chơi ngay/);
  assert.match(html, /href="https:\/\/mochirain\.doitstudio\.tech\/en\/"/);
  for (const image of ['hung-mochi', 'giu-thap', 'nem-hop'])
    assert.match(html, new RegExp(`<img src="/studio/games/mochirain/${image}\\.webp" alt="[^"]{20,}"`), image);
  assert.match(html, /property="og:image" content="https:\/\/doitstudio\.tech\/studio\/games\/mochirain\/og\.jpg"/);
  assert.deepEqual(
    [...html.matchAll(/<a class="game-card" href="([^"]+)"/g)].map(([, href]) => href),
    ['https://chibiworld.doitstudio.tech/', 'https://phaothu.doitstudio.tech/', '/games/recall3/'],
  );
  for (const href of LANDING_PAGES) assert.ok(html.includes(`href="${href}"`), href);
  assert.match(readFileSync('dist/sitemap-0.xml', 'utf8'), /\/games\/mochirain\//);
});

test('Recall3 nằm giữa header và footer của DoIT Studio', () => {
  assert.match(page('games/recall3'), /<header\b[\s\S]*<iframe[^>]*src="\/games\/recall3\/play\.html"[\s\S]*<footer\b/);
  assert.match(readFileSync('dist/games/recall3/play.html', 'utf8'), /<canvas id="game"/);
});
