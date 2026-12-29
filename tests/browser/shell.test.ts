import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser } from 'playwright-core';
import { launch, openPage, startSite } from './helpers.ts';

let site: Awaited<ReturnType<typeof startSite>>;
let browser: Browser;
before(async () => {
  site = await startSite('dist-test');
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await site?.close();
});

const PATH = '/quyen-rieng-tu/';
const ITEMS = ['Coaching AI', 'Bài viết', 'Sản phẩm', 'Game', 'Về Thành'];

test('menu điện thoại có đủ năm mục và đóng bằng Escape', async () => {
  const { page } = await openPage(browser, site.url, { viewport: { width: 390, height: 844 } });
  await page.goto(site.url + PATH);
  const toggle = page.getByRole('button', { name: 'Mở menu' });
  const menu = page.getByRole('navigation', { name: 'Menu chính' });
  assert.equal(await menu.getByRole('link', { name: 'Game' }).count(), 0);

  await toggle.click();
  for (const name of ITEMS) assert.ok(await menu.getByRole('link', { name, exact: true }).isVisible(), name);

  await page.keyboard.press('Escape');
  assert.equal(await menu.getByRole('link', { name: 'Game' }).count(), 0);
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Mở menu');
});

test('widget bị chặn thì nút Nhắn cho mình dẫn tới form', async () => {
  const { page, external } = await openPage(browser, site.url);
  await page.goto(site.url + PATH);
  assert.ok(external.includes('https://app.pingsell.vn/widget.js'), 'trang phải thử tải widget');
  await page.locator('header [data-open-chat]').click();
  await page.waitForURL(`${site.url}/#lien-he`);
});

test('widget có mặt thì nút Nhắn cho mình mở chat', async () => {
  const { page } = await openPage(browser, site.url);
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    w.PingSellWidget = { open: () => (w.__opened = true), close() {} };
  });
  await page.goto(site.url + PATH);
  await page.locator('header [data-open-chat]').click();
  assert.equal(await page.evaluate(() => (window as unknown as Record<string, unknown>).__opened), true);
  assert.equal(page.url(), site.url + PATH);
});

test('bản xem thử không tải Analytics và AdSense, không cho lập chỉ mục', async () => {
  const { page, external } = await openPage(browser, site.url);
  await page.goto(site.url + PATH, { waitUntil: 'load' });
  assert.deepEqual(external.filter((url) => /googletagmanager|googlesyndication/.test(url)), []);
  assert.match((await page.locator('meta[name=robots]').getAttribute('content')) ?? '', /noindex/);
});
