import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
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

const PATHS = [
  '/',
  '/coaching/',
  '/bai-viet/',
  '/bai-viet/bat-dau-voi-ai/',
  '/bai-viet/bat-dau-voi-ai/chon-cong-cu-ai/',
  '/philosophy/ky-nghe-zero-bloat-tu-duy-phan-mem-toi-gian/',
  '/apps/',
  '/games/',
  '/profile/',
  '/quyen-rieng-tu/',
];

describe('mọi trang Studio', { concurrency: 4 }, () => {
  for (const path of PATHS)
    test(path, async () => {
      const { page } = await openPage(browser, site.url);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        // Request ra ngoài bị test chặn thì trình duyệt báo lỗi tải, không phải lỗi của trang.
        if (message.type() === 'error' && message.location().url.startsWith(site.url)) errors.push(message.text());
      });
      await page.goto(site.url + path);

      assert.equal(await page.locator('h1').count(), 1, 'đúng một h1');
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(extra <= 0, `cuộn ngang ${extra}px ở ${width}px`);
      }

      await page.keyboard.press('Tab');
      const focus = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const box = el.getBoundingClientRect();
        return { tag: el.tagName, outline: getComputedStyle(el).outlineStyle, top: box.top };
      });
      assert.equal(focus.tag, 'A');
      assert.notEqual(focus.outline, 'none');
      assert.ok(focus.top >= 0, 'phần tử đang focus phải nằm trong màn hình');
      assert.deepEqual(errors, []);
    });
});
