// Tạo ảnh chia sẻ 1200×630 của trang game, trang ứng dụng và từng bài viết:
//   node scripts/generate-studio-og.mjs            tạo các ảnh trên
//   node scripts/generate-studio-og.mjs --home     tạo cả ảnh chung public/studio/og.jpg
// Thêm game hoặc ứng dụng: chạy lại script để ảnh có đủ hình mới.
// Bài mới: chạy lại script rồi thêm `ogImage: "/studio/bai-viet/<bai>.jpg"` vào đầu bài.
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium } from 'playwright-core';
import { games } from '../src/data/games.ts';
import { products } from '../src/data/products.ts';
import { series } from '../src/data/series.ts';

const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Nhúng thẳng ảnh trong `public` vào HTML. */
const embed = (url) =>
  `data:image/${extname(url) === '.svg' ? 'svg+xml' : extname(url).slice(1)};base64,${readFileSync(`public${url}`, 'base64')}`;

/** Hàng hình ở cuối ảnh: `game` là ảnh chụp cắt vừa khung, `app` là biểu tượng vuông. */
const row = (kind, urls) => `<div class="row ${kind}">${urls.map((url) => `<img src="${embed(url)}">`).join('')}</div>`;

const html = ({ title, subtitle, size, pictures = '' }) => `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&family=Lexend:wght@600&display=swap" rel="stylesheet">
<style>
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:#12284C;font-family:'Be Vietnam Pro';
background:radial-gradient(circle at 1010px 90px,#FFE48F 0,rgba(255,228,143,.55) 200px,rgba(255,228,143,0) 440px),linear-gradient(180deg,#B5DEFF,#DDF0FF 62%,#fff)}
.in{padding:64px 80px}.logo{display:flex;gap:14px;align-items:center;font:600 32px Lexend}
h1{font:600 ${size}px/1.14 Lexend;letter-spacing:-.025em;margin:62px 0 22px;text-wrap:balance}p{font-size:32px;margin:0;color:#365078;max-width:820px;line-height:1.5}
.row{position:absolute;left:80px;right:80px;bottom:56px;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:20px}
.row img{display:block;width:100%;object-fit:cover;box-shadow:0 14px 32px rgba(18,40,76,.2)}
.game img{height:214px;border-radius:22px}.app img{aspect-ratio:1;border-radius:24%}
.in:has(.row) h1{margin:34px 0 10px}
</style><div class="in"><div class="logo"><svg width="52" height="55" viewBox="100 90 312 332"><path fill="#2563EB" d="M130 140c0-12 10-22 24-22h66c65 0 110 44 110 138s-45 138-110 138h-66c-14 0-24-10-24-22Zm56 34v164h32c37 0 56-30 56-82s-19-82-56-82Z"/><circle cx="360" cy="336" r="34" fill="#FFB800"/></svg>DoIT Studio</div>
<h1>${title}</h1><p>${subtitle}</p>${pictures}</div>`;

// Dùng ảnh trong game khi khung hẹp dễ cắt mất chữ trên ảnh thẻ.
const crop = {
  '/studio/games/phao-thu-dao-ar.webp': '/studio/games/phaothu/ban-ha.webp',
  '/studio/games/frog-catch.webp': '/studio/games/frogcatch/san-ruoi-ao-sen.webp',
};

const images = [
  {
    path: 'public/studio/og-games.jpg',
    size: 76,
    title: 'Nghỉ tay chơi một ván',
    subtitle: 'Mở trình duyệt là chơi, không cần cài đặt.',
    pictures: row('game', games.map(({ image }) => crop[image] ?? image)),
  },
  {
    path: 'public/studio/og-apps.jpg',
    size: 76,
    title: 'Sản phẩm đã ra mắt',
    subtitle: 'Đang có trên App Store và Google Play.',
    pictures: row('app', products.map((product) => product.icon)),
  },
];
if (process.argv.includes('--home'))
  images.push({
    path: 'public/studio/og.jpg',
    size: 92,
    title: 'Bạn muốn AI<br>giúp việc gì?',
    subtitle: 'Học dùng AI bằng chính việc bạn đang làm, không cần biết công nghệ.',
  });

for (const { slug, title: seriesTitle } of series) {
  const dir = `src/content/articles/${slug}`;
  let files = [];
  try {
    files = readdirSync(dir);
  } catch {
    continue; // Series chỉ gồm bài cũ, không có thư mục riêng.
  }
  for (const file of files) {
    const source = readFileSync(`${dir}/${file}`, 'utf8');
    const title = source.match(/^title:\s*"(.+)"$/m)[1];
    const order = source.match(/^order:\s*(\d+)$/m)[1];
    images.push({
      path: `public/studio/bai-viet/${file.replace(/\.mdx?$/, '')}.jpg`,
      size: 80,
      title: escape(title),
      subtitle: escape(`Bài ${order} · ${seriesTitle}`),
    });
  }
}

mkdirSync('public/studio/bai-viet', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const image of images) {
  await page.setContent(html(image), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: image.path, type: 'jpeg', quality: 86 });
  console.log(image.path);
}
await browser.close();
