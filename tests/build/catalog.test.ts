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

test('/games/ xếp Recall3 thứ ba và mở đúng game ở tab mới', () => {
  const html = page('games');
  assert.deepEqual(
    [...html.matchAll(/<a class="game-card" href="([^"]+)" target="_blank" rel="noopener"/g)].map(([, href]) => href),
    ['https://chibiworld.doitstudio.tech/', 'https://phaothu.doitstudio.tech/', '/games/recall3/'],
  );
  assert.doesNotMatch(html, /Sắp ra mắt/);
  assert.doesNotMatch(html, /Shake Duel/);
});

test('Recall3 nằm giữa header và footer của DoIT Studio', () => {
  assert.match(page('games/recall3'), /<header\b[\s\S]*<iframe[^>]*src="\/games\/recall3\/play\.html"[\s\S]*<footer\b/);
  assert.match(readFileSync('dist/games/recall3/play.html', 'utf8'), /<canvas id="game"/);
});
