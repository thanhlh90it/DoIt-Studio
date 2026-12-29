import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Series } from '../../src/data/series.ts';
import { groupBySeries, neighbors, type ArticleSummary } from '../../src/lib/articles.ts';

const makeSeries = (slug: string): Series => ({ slug, title: slug, description: '', forNewcomers: true });
const article = (seriesSlug: string, order: number, draft = false): ArticleSummary => ({
  title: `${seriesSlug} ${order}`,
  description: '',
  url: `/bai-viet/${seriesSlug}/${order}/`,
  date: '2026-12-29',
  readTime: '5 phút đọc',
  seriesSlug,
  order,
  draft,
});
const all = [makeSeries('b'), makeSeries('a')];
const titles = (groups: ReturnType<typeof groupBySeries>) =>
  groups.map((group) => [group.series.slug, ...group.articles.map((item) => item.order)]);

test('bỏ bài nháp và bỏ series rỗng', () => {
  const articles = [article('a', 1), article('a', 2, true), article('b', 1, true)];
  assert.deepEqual(titles(groupBySeries(all, articles, { includeDrafts: false })), [['a', 1]]);
});

test('includeDrafts hiện bài nháp', () => {
  const articles = [article('a', 1), article('b', 1, true)];
  assert.deepEqual(titles(groupBySeries(all, articles, { includeDrafts: true })), [['b', 1], ['a', 1]]);
});

test('bài xếp theo order, series xếp theo thứ tự khai báo', () => {
  const articles = [article('a', 10), article('b', 3), article('a', 2), article('b', 1)];
  assert.deepEqual(titles(groupBySeries(all, articles, { includeDrafts: false })), [
    ['b', 1, 3],
    ['a', 2, 10],
  ]);
});

test('bài ở thư mục không khai báo series thì báo lỗi, không biến mất âm thầm', () => {
  assert.throws(() => groupBySeries(all, [article('go-sai', 1)], { includeDrafts: false }), /go-sai/);
});

test('neighbors ở đầu, giữa, cuối', () => {
  const list = [article('a', 1), article('a', 2), article('a', 3)];
  assert.deepEqual(neighbors(list, list[0].url), { prev: undefined, next: list[1] });
  assert.deepEqual(neighbors(list, list[1].url), { prev: list[0], next: list[2] });
  assert.deepEqual(neighbors(list, list[2].url), { prev: list[1], next: undefined });
});
