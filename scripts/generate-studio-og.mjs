// Tạo ảnh chia sẻ 1200×630 của DoIT Studio: node scripts/generate-studio-og.mjs
import { chromium } from 'playwright-core';

const html = `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&family=Lexend:wght@600&display=swap" rel="stylesheet">
<style>
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:#12284C;font-family:'Be Vietnam Pro';
background:radial-gradient(circle at 1010px 90px,#FFE48F 0,rgba(255,228,143,.55) 200px,rgba(255,228,143,0) 440px),linear-gradient(180deg,#B5DEFF,#DDF0FF 62%,#fff)}
.in{padding:64px 80px}.logo{display:flex;gap:14px;align-items:center;font:600 32px Lexend}
h1{font:600 92px/1.14 Lexend;letter-spacing:-.025em;margin:62px 0 22px}p{font-size:32px;margin:0;color:#365078;max-width:820px;line-height:1.5}
</style><div class="in"><div class="logo"><svg width="52" height="55" viewBox="100 90 312 332"><path fill="#2563EB" d="M130 140c0-12 10-22 24-22h66c65 0 110 44 110 138s-45 138-110 138h-66c-14 0-24-10-24-22Zm56 34v164h32c37 0 56-30 56-82s-19-82-56-82Z"/><circle cx="360" cy="336" r="34" fill="#FFB800"/></svg>DoIT Studio</div>
<h1>Bạn muốn AI<br>giúp việc gì?</h1><p>Học dùng AI bằng chính việc bạn đang làm, không cần biết công nghệ.</p></div>`;

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/studio/og.jpg', type: 'jpeg', quality: 86 });
await browser.close();
