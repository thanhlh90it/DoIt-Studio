import assert from 'node:assert/strict';
import { test } from 'node:test';
import { page, text } from './helpers.ts';

const LANDING_PAGES = ['/thyromate/', '/yopolo/', '/pledgo/', '/tevy/', '/nhata/', '/apps/securevault/', '/noduletrack/'];

test('/apps/ có đúng 7 sản phẩm đã golive', () => {
  const html = page('apps');
  for (const href of LANDING_PAGES) assert.ok(html.includes(`href="${href}"`), href);
  assert.equal(html.match(/data-product=/g)?.length, 7);
  assert.doesNotMatch(text('apps'), /DoTask|MindSpace|Ambient Focus|BudgetLite|React Native|Beta/);
});

test('/games/ mở đúng web chơi game ở tab mới', () => {
  const html = page('games');
  for (const url of ['/games/recall3/', 'https://chibiworld.doitstudio.tech/', 'https://phaothu.doitstudio.tech/'])
    assert.match(html, new RegExp(`<a[^>]*href="${url}"[^>]*target="_blank"[^>]*rel="noopener`));
  assert.doesNotMatch(html, /Sắp ra mắt/);
  assert.match(page('games/recall3'), /<canvas id="game"/);
  assert.doesNotMatch(html, /Shake Duel/);
});
