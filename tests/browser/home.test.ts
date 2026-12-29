import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Browser, BrowserContextOptions } from 'playwright-core';
import { fakePingSell, launch, openPage, startSite } from './helpers.ts';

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

const REPORT = 'Thứ sáu nào mình cũng mất hai tiếng gom số liệu để viết báo cáo tuần.';
const CUSTOMER = 'Khách nhắn cả ngày toàn câu giống nhau, mình trả lời không kịp.';

async function openHome(options?: BrowserContextOptions) {
  const { page } = await openPage(browser, site.url, options);
  const api = await fakePingSell(page);
  await page.goto(site.url);
  const form = page.locator('form[data-contact-form="hero"]');
  return { page, api, form, need: form.locator('[name=need]'), submit: form.locator('button[type=submit]') };
}

describe('trang chủ', { concurrency: 4 }, () => {
  test('bấm "Trả lời khách" điền câu ví dụ vào ô, sửa được', async () => {
    const { page, need } = await openHome();
    await page.getByRole('button', { name: 'Trả lời khách' }).click();
    assert.equal(await need.inputValue(), CUSTOMER);
    await need.press('End');
    await need.pressSequentially(' Cứu!');
    assert.match(await need.inputValue(), /Cứu!/);
  });

  test('nút ví dụ không xoá chữ người dùng tự viết', async () => {
    const { page, need } = await openHome();
    await need.fill('Việc của riêng mình');
    await page.getByRole('button', { name: 'Trả lời khách' }).click();
    assert.equal(await need.inputValue(), 'Việc của riêng mình');

    await need.fill('');
    await page.getByRole('button', { name: 'Trả lời khách' }).click();
    await page.getByRole('button', { name: 'Viết báo cáo' }).click();
    assert.equal(await need.inputValue(), REPORT);
  });

  test('chạm vào ô thì ví dụ tự gõ dừng lại', async () => {
    const { page, need } = await openHome({ reducedMotion: 'no-preference' });
    const typing = (await need.getAttribute('placeholder')) ?? '';
    assert.ok(typing.length < REPORT.length, 'lúc mới mở phải đang gõ dở');
    await need.focus();
    const stopped = await need.getAttribute('placeholder');
    await page.waitForTimeout(500);
    assert.equal(await need.getAttribute('placeholder'), stopped);
    assert.equal(stopped, REPORT);
  });

  test('gửi khi ô trống', async () => {
    const { page, form, submit } = await openHome();
    await submit.click();
    assert.ok(await page.getByText('Bạn kể một việc nhé.').first().isVisible());
    assert.equal(await form.getByLabel('Tên của bạn').isVisible(), false);
  });

  test('gửi lần đầu mở thêm tên và liên hệ, gửi lần hai tới PingSell', async () => {
    const { page, api, form, need, submit } = await openHome();
    await need.fill('Viết báo cáo tuần');
    assert.equal(await form.getByLabel('Tên của bạn').isVisible(), false);
    await submit.click();
    const name = form.getByLabel('Tên của bạn');
    assert.ok(await name.isVisible());
    assert.ok(await name.evaluate((el) => el === document.activeElement));
    assert.equal(api.sessions.length, 0);

    await name.fill('An');
    await form.getByLabel('Số Zalo hoặc email').fill('ten@example.com');
    await submit.click();
    await page.getByText('Mình sẽ nhắn lại cho bạn qua ten@example.com.').waitFor();
    assert.equal(api.messages.length, 1);
    assert.match(String(api.messages[0].content), /Email: ten@example\.com\nViệc muốn AI giúp: Viết báo cáo tuần\nGửi từ: \/$/);
  });

  test('giảm chuyển động', async () => {
    const { page, need } = await openHome({ reducedMotion: 'reduce' });
    assert.equal(await need.getAttribute('placeholder'), REPORT);
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.querySelector('.sky')!, '::before').animationName),
      'none',
    );
  });

  test('câu ví dụ hiện đủ trong ô trên điện thoại nhỏ', async () => {
    const { page, need } = await openHome({ viewport: { width: 360, height: 740 } });
    for (const name of ['Viết báo cáo', 'Trả lời khách', 'Làm bài luận', 'Kèm con học']) {
      await page.getByRole('button', { name }).click();
      const [content, box] = await need.evaluate((el) => [el.scrollHeight, el.clientHeight]);
      assert.ok(content <= box, `${name}: cần ${content}px, ô cao ${box}px`);
    }
  });

  for (const width of [360, 390, 768, 1440])
    test(`không cuộn ngang ở ${width}px`, async () => {
      const { page } = await openHome({ viewport: { width, height: 800 } });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    });
});
