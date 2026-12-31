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
  '/games/recall3/',
  '/games/mochirain/',
  '/games/frogcatch/',
  '/games/chibiworld/',
  '/games/phaothu/',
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

/** Tỉ lệ tương phản giữa màu chữ `rgb(...)` và nền, theo công thức WCAG. */
function contrast(color: string, background: [number, number, number]): number {
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(color.match(/\d+/g)!.slice(0, 3).map(Number)), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test('link trên nền trời đạt tương phản 4,5', async () => {
  const SKY: [number, number, number] = [0xb5, 0xde, 0xff]; // chỗ đậm nhất của nền trời
  const { page } = await openPage(browser, site.url);
  for (const path of ['/coaching/', '/bai-viet/bat-dau-voi-ai/', '/bai-viet/bat-dau-voi-ai/chon-cong-cu-ai/']) {
    await page.goto(site.url + path);
    const colors = await page
      .locator('.page-head a:not(.btn), .article-head a')
      .evaluateAll((links) => links.map((link) => getComputedStyle(link).color));
    assert.ok(colors.length > 0, path);
    for (const color of colors) assert.ok(contrast(color, SKY) >= 4.5, `${path}: ${color} chỉ đạt ${contrast(color, SKY).toFixed(2)}`);
  }
});
