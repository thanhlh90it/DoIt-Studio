import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const PATH = '/bai-viet/bat-dau-voi-ai/giao-viec-cho-ai/';

test('nhãn Bản nháp khớp với trạng thái của bài, có bài trước và bài sau', async () => {
  const { page } = await openPage(browser, site.url);
  await page.goto(site.url + PATH);
  const source = readFileSync('src/content/articles/bat-dau-voi-ai/giao-viec-cho-ai.mdx', 'utf8');
  assert.equal(await page.getByText('Bản nháp', { exact: true }).isVisible(), /^draft:\s*true/m.test(source));
  assert.ok(await page.locator('a[rel=prev]').isVisible());
  assert.ok(await page.locator('a[rel=next]').isVisible());
});

test('sao chép câu lệnh mẫu', async () => {
  const { page } = await openPage(browser, site.url, { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.goto(site.url + PATH);
  const prompt = (await page.locator('.prose pre code').first().textContent()) ?? '';
  assert.ok(prompt.length > 80, prompt);
  await page.getByRole('button', { name: 'Sao chép' }).first().click();
  await page.getByRole('button', { name: 'Đã chép' }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), prompt.trim());
});

test('trình duyệt không cho chép thì bôi đen sẵn câu lệnh', async () => {
  const { page } = await openPage(browser, site.url);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto(site.url + PATH);
  const prompt = (await page.locator('.prose pre code').first().textContent()) ?? '';
  await page.getByRole('button', { name: 'Sao chép' }).first().click();
  assert.equal((await page.evaluate(() => String(getSelection()))).trim(), prompt.trim());
});
