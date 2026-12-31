import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import sharp from 'sharp';
import { products } from '../../src/data/products.ts';
import { page } from './helpers.ts';

const SITE = 'https://doitstudio.tech';
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, xml]) => ({
  path: xml.match(/<loc>([^<]+)<\/loc>/)![1].replace(SITE, ''),
  lastmod: xml.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].slice(0, 10),
}));

// Trang giới thiệu của mọi ứng dụng, kể cả bản ngôn ngữ khác (/tevy/en/, /recall3/vi/...).
// Recall3 nằm trong danh sách game nhưng cũng có trang giới thiệu riêng.
const landings = [...products.map((product) => product.href), '/recall3/']
  .flatMap((url) => [url, `${url}en/`, `${url}vi/`])
  .filter((url) => existsSync(join('dist', url, 'index.html')));

test('chân trang của mọi trang ứng dụng dẫn về trang chủ và trang coaching', () => {
  assert.ok(landings.length >= 11, landings.join(' '));
  const missing: string[] = [];
  for (const url of landings) {
    const html = page(url);
    const footer = html.slice(html.lastIndexOf('<footer'), html.lastIndexOf('</footer>'));
    for (const target of ['/', '/coaching/'])
      if (!footer.includes(`href="${target}"`)) missing.push(`${url} → ${target}`);
  }
  assert.deepEqual(missing, []);
});

test('NoduleTrack có chữ cho link chân trang ở cả hai ngôn ngữ', () => {
  const i18n = readFileSync('dist/noduletrack/scripts/i18n.js', 'utf8');
  for (const key of ['footer.studio', 'footer.coaching']) {
    assert.ok(page('noduletrack').includes(`data-i18n="${key}"`), key);
    assert.equal(i18n.split(`"${key}":`).length - 1, 2, key);
  }
});

test('trang game, trang ứng dụng và mỗi bài mới có ảnh chia sẻ riêng, đúng cỡ 1200×630', async () => {
  const seen = new Set<string>();
  const articles = entries.filter(({ path }) => /^\/bai-viet\/[^/]+\/[^/]+\/$/.test(path));
  assert.ok(articles.length > 0);
  for (const { path } of [{ path: '/games/' }, { path: '/games/frogcatch/' }, { path: '/apps/' }, ...articles]) {
    const image = page(path).match(/property="og:image" content="([^"]+)"/)![1].replace(SITE, '');
    assert.notEqual(image, '/studio/og.jpg', path);
    assert.ok(!seen.has(image), `${path} dùng lại ${image}`);
    seen.add(image);
    const { width, height, format } = await sharp(join('dist', image)).metadata();
    assert.deepEqual({ width, height, format }, { width: 1200, height: 630, format: 'jpeg' }, image);
  }
});

test('sitemap ghi ngày của từng bài viết, không tự đặt ngày cho trang khác', () => {
  const dates = new Map<string, string>();
  const read = (file: string) => readFileSync(file, 'utf8').match(/^date:\s*"([^"]+)"/m)![1];
  for (const file of readdirSync('src/content/philosophy'))
    dates.set(`/philosophy/${file.replace(/\.mdx?$/, '')}/`, read(join('src/content/philosophy', file)));
  for (const series of readdirSync('src/content/articles'))
    for (const file of readdirSync(join('src/content/articles', series)))
      dates.set(`/bai-viet/${series}/${file.replace(/\.mdx?$/, '')}/`, read(join('src/content/articles', series, file)));

  assert.ok(entries.some(({ path }) => dates.has(path)));
  for (const { path, lastmod } of entries) assert.equal(lastmod, dates.get(path), path);
});

test('canonical của mọi trang trong sitemap trùng với địa chỉ trong sitemap', () => {
  const wrong = entries.flatMap(({ path }) => {
    const canonical = page(path).match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    return canonical === SITE + path ? [] : [`${path} → ${canonical}`];
  });
  assert.deepEqual(wrong, []);
});
