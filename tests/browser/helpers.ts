import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

export async function startSite(dir: string): Promise<{ url: string; close(): Promise<void> }> {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname));
    let file = join(dir, path);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () =>
      new Promise((done) => {
        server.closeAllConnections();
        server.close(() => done());
      }),
  };
}

export const launch = (): Promise<Browser> => chromium.launch({ channel: 'chrome' });

/**
 * Trang mới, mọi request ra ngoài site bị chặn và ghi lại trong `external`.
 * Mặc định giảm chuyển động để khỏi chờ cuộn mượt sau mỗi cú bấm.
 */
export async function openPage(
  browser: Browser,
  site: string,
  options: BrowserContextOptions = {},
): Promise<{ page: Page; external: string[] }> {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    ...options,
  });
  context.setDefaultTimeout(5_000);
  const page = await context.newPage();
  const external: string[] = [];
  await page.route(
    (url) => url.origin !== site,
    (route) => {
      external.push(route.request().url());
      return route.abort();
    },
  );
  return { page, external };
}

interface Api {
  sessions: Record<string, unknown>[];
  messages: Record<string, unknown>[];
}

/** API PingSell giả. `messageStatus` lấy lần lượt, hết thì trả 201. */
export async function fakePingSell(page: Page, { messageStatus = [] as number[], delayMs = 0 } = {}): Promise<Api> {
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
