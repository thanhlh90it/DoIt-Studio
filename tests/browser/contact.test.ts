import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Browser, Page } from 'playwright-core';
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

const PATH = '/coaching/';
const THANKS = 'Mình nhận được rồi. Mình sẽ nhắn lại cho bạn qua 0912345678.';

interface Api {
  sessions: Record<string, unknown>[];
  messages: Record<string, unknown>[];
}

/** API PingSell giả. `messageStatus` lấy lần lượt, hết thì trả 201. */
async function fakePingSell(page: Page, { messageStatus = [] as number[], delayMs = 0 } = {}): Promise<Api> {
  const api: Api = { sessions: [], messages: [] };
  await page.route('https://app.pingsell.vn/api/**', async (route) => {
    const request = route.request();
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'content-type, x-pingsell-visitor-token',
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    await new Promise((done) => setTimeout(done, delayMs));
    if (request.url().endsWith('/session')) {
      api.sessions.push(request.postDataJSON());
      return route.fulfill({ status: 201, headers, json: { visitorToken: 'token-1' } });
    }
    api.messages.push(request.postDataJSON());
    const status = messageStatus.shift() ?? 201;
    return route.fulfill({ status, headers, json: status === 201 ? { message: { id: 'm1' } } : {} });
  });
  return api;
}

async function openForm(options?: Parameters<typeof fakePingSell>[1]) {
  const { page } = await openPage(browser, site.url);
  const api = await fakePingSell(page, options);
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__events = [];
    w.gtag = (...args: unknown[]) => (w.__events as unknown[]).push(args);
  });
  await page.goto(site.url + PATH);
  const form = page.locator('form[data-contact-form="full"]');
  const fill = async (contact = '0912 345 678') => {
    await form.getByLabel('Bạn muốn AI giúp việc gì?').fill('Viết báo cáo tuần');
    await form.getByLabel('Tên của bạn').fill('An');
    await form.getByLabel('Số Zalo hoặc email').fill(contact);
  };
  const leads = () =>
    page.evaluate(() =>
      ((window as unknown as Record<string, unknown>).__events as unknown[][]).filter((e) => e[1] === 'generate_lead'),
    );
  return { page, api, form, fill, leads, submit: form.locator('button[type=submit]') };
}

// Mỗi test có trang riêng nên chạy song song được.
describe('form liên hệ', { concurrency: 4 }, () => {
  test('gửi thành công', async () => {
    const { page, api, fill, submit, leads } = await openForm();
    await fill();
    await submit.click();
    await page.getByText(THANKS).waitFor();
    assert.deepEqual(api.sessions, [{ widgetKey: 'pk_test_doitstudio', customerName: 'An' }]);
    assert.equal(api.messages.length, 1);
    assert.equal(
      api.messages[0].content,
      'Đăng ký coaching\nSĐT: 0912345678\nViệc muốn AI giúp: Viết báo cáo tuần\nGửi từ: /coaching/',
    );
    assert.deepEqual(await leads(), [['event', 'generate_lead', { page: '/coaching/' }]]);
    assert.equal(await submit.isVisible(), false);
  });

  test('liên hệ sai', async () => {
    const { page, api, form, fill, submit } = await openForm();
    await fill('abc');
    await submit.click();
    await page.getByText('Bạn kiểm tra lại số Zalo hoặc email nhé.').waitFor();
    const contact = form.getByLabel('Số Zalo hoặc email');
    assert.equal(await contact.getAttribute('aria-invalid'), 'true');
    assert.ok(await contact.evaluate((el) => el === document.activeElement));
    assert.equal(api.sessions.length, 0);

    await contact.fill('ten@example.com');
    assert.equal(await contact.getAttribute('aria-invalid'), null);
    await submit.click();
    await page.getByText('Mình sẽ nhắn lại cho bạn qua ten@example.com.').waitFor();
  });

  test('ô trống được nhắc từng ô, con trỏ về ô đầu tiên', async () => {
    const { page, api, form, submit } = await openForm();
    await submit.click();
    for (const message of ['Bạn kể một việc nhé.', 'Bạn cho mình biết tên nhé.', 'Bạn kiểm tra lại số Zalo hoặc email nhé.'])
      assert.ok(await page.getByText(message).isVisible(), message);
    assert.ok(await form.getByLabel('Bạn muốn AI giúp việc gì?').evaluate((el) => el === document.activeElement));
    assert.equal(api.sessions.length, 0);
  });

  test('messages trả 500: giữ chữ, có Thử lại và email, không tạo session thứ hai', async () => {
    const { page, api, form, fill, submit, leads } = await openForm({ messageStatus: [500] });
    await fill();
    await submit.click();
    const retry = form.getByRole('button', { name: 'Thử lại' });
    await retry.waitFor();
    assert.ok(await form.getByRole('link', { name: 'thanhlh.developer@gmail.com' }).isVisible());
    assert.equal(await form.getByLabel('Bạn muốn AI giúp việc gì?').inputValue(), 'Viết báo cáo tuần');
    assert.equal(await form.getByLabel('Số Zalo hoặc email').inputValue(), '0912 345 678');
    assert.deepEqual(await leads(), []);

    await retry.click();
    await page.getByText(THANKS).waitFor();
    assert.equal(api.sessions.length, 1);
    assert.equal(api.messages.length, 2);
    assert.equal(api.messages[0].clientMessageId, api.messages[1].clientMessageId);
  });

  test('bấm gửi hai lần liên tiếp trên mạng chậm chỉ gửi một tin', async () => {
    const { page, api, fill, submit, form } = await openForm({ delayMs: 500 });
    await fill();
    await submit.dblclick();
    await form.evaluate((el: HTMLFormElement) => el.dispatchEvent(new SubmitEvent('submit', { cancelable: true })));
    await page.getByText(THANKS).waitFor();
    assert.equal(api.sessions.length, 1);
    assert.equal(api.messages.length, 1);
  });

  test('bot điền trường ẩn: không gửi gì, vẫn hiện lời cảm ơn', async () => {
    const { page, api, form, fill, submit, leads } = await openForm();
    await fill();
    await form.locator('[name=website]').evaluate((el: HTMLInputElement) => (el.value = 'https://spam.example'));
    await submit.click();
    await page.getByText(THANKS).waitFor();
    assert.equal(api.sessions.length, 0);
    assert.deepEqual(await leads(), []);
  });

  test('sự kiện studio:need điền sẵn ô kể việc', async () => {
    const { form } = await openForm();
    await form.evaluate((el) => el.dispatchEvent(new CustomEvent('studio:need', { detail: 'Làm slide' })));
    assert.equal(await form.getByLabel('Bạn muốn AI giúp việc gì?').inputValue(), 'Làm slide');
  });

  test('widget bị chặn: nút Nhắn cho mình cuộn tới form ngay trên trang', async () => {
    const { page, form } = await openForm();
    await page.locator('header [data-open-chat]').click();
    await page.waitForURL(`${site.url}${PATH}#lien-he`);
    await form.waitFor();
  });

  test('tắt JavaScript: vẫn thấy email, nút gửi không đẩy thông tin lên thanh địa chỉ', async () => {
    const { page } = await openPage(browser, site.url, { javaScriptEnabled: false });
    await page.goto(site.url + PATH);
    assert.ok(await page.locator('#lien-he a[href^="mailto:"]').filter({ visible: true }).isVisible());
    assert.ok(await page.locator('#lien-he button[type=submit]').isDisabled());
  });
});
