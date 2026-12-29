# Thiết kế lại doitstudio.tech Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Biến doitstudio.tech thành trang sáng, dẫn người xem tới việc liên hệ tư vấn coaching AI, kèm series bài viết cho người mới, 7 sản phẩm đã golive, trang game và trang giới thiệu.

**Architecture:** Giữ Astro tĩnh. Các trang của Studio dùng `StudioLayout` và `studio.css` mới, không đụng `MainLayout` và `global.css` mà landing page cũ đang dùng. Dữ liệu sản phẩm, game, series nằm trong file TypeScript dùng chung. Logic liên hệ và bài viết là hàm thuần trong `src/lib`, form gọi thẳng API widget công khai của PingSell.

**Tech Stack:** Astro 7.2, MDX, CSS thuần, TypeScript, `node:test` (Node 22.18 trở lên tự chạy file `.ts`), `playwright-core` dùng Chrome cài sẵn trên máy.

**Spec:** `docs/superpowers/specs/2026-12-29-doitstudio-redesign-design.md`. Mẫu giao diện: `docs/superpowers/specs/2026-12-29-doitstudio-redesign-mockup.html` (tab A) và ảnh `...-mockup-a.png` cùng thư mục.

## Global Constraints

- Không push và không merge vào `main` khi chủ dự án chưa đồng ý: push `main` là deploy ngay.
- `docs/` bị `.gitignore` bỏ qua trên macOS. Thêm file trong đó bằng `git add -f`.
- Không sửa `src/layouts/MainLayout.astro`, `src/styles/global.css`, và các trang `nhata`, `apps/securevault`, `tevy`, `pledgo`, `recall3`, `yopolo`, `thyromate`, `noduletrack`.
- 51 URL đang có phải còn nguyên. Link nội bộ mới viết có dấu `/` cuối.
- Không bịa số học viên, lời khen, kết quả, giá, hình thức học. Không dùng "một kèm một", "1-on-1", "1-1" trên trang Studio.
- Không đăng ba mốc nghề nghiệp cũ ở `/profile`. Không viết thay lý do mở coaching hay công cụ AI chủ dự án đang dùng.
- Tên hiển thị: "DoIT Studio" và "Thành Lê". Không để "Justin Le" trên trang Studio.
- Giọng văn: "mình" và "bạn", câu ngắn, không từ kỹ thuật trên trang cho người mới.
- Màu: `#12284C` chữ, `#456083` chữ phụ, `#2563EB` thương hiệu, `#B5DEFF` → `#DDF0FF` → trắng, `#FFE48F` nắng, `#FFB800` chấm logo, `#EFF8FF` nền nhạt. Chữ: Lexend (tiêu đề), Be Vietnam Pro (nội dung).
- Chuyển động phải tắt khi `prefers-reduced-motion: reduce`.
- Widget và API chỉ dùng `https://app.pingsell.vn`. Không dùng `cdn.pingsell.vn`.
- Email dự phòng: `thanhlh.developer@gmail.com`.
- AdSense giữ trên mọi trang ở bản production. Không tự gắn khối quảng cáo.
- Chạy dev server bằng `astro dev --background` (xem `CLAUDE.md`).

## Review Focus

1. Gửi bị quá giờ, khách sửa chữ rồi gửi lại: tin đã sửa phải tới nơi, không bị PingSell coi là tin trùng (Task 3).
2. Khách gõ liên hệ theo thói quen, như `zalo 0912 345 678`, `+84 912.345.678`, `Ten@Example.com `: phải được chấp nhận (Task 3).
3. Khách dán đoạn rất dài: form giới hạn trước khi gửi, tin không vượt 2.000 ký tự và không mất phần liên hệ (Task 3).
4. Trình chặn quảng cáo chặn widget, hoặc JavaScript không chạy: nút "Nhắn cho mình" vẫn dẫn tới form, và luôn thấy email (Task 1, 4).
5. Bấm gửi hai lần liên tiếp trên mạng chậm: chỉ có một cuộc trò chuyện và một tin (Task 4).

## Cấu trúc file

| File | Trách nhiệm |
|---|---|
| `src/config/studio.ts` | Tên, tác giả, email, địa chỉ và key PingSell, cờ xem thử |
| `src/styles/studio.css` | Token và style của trang Studio |
| `src/layouts/StudioLayout.astro` | Khung HTML, SEO, header, footer, widget |
| `src/components/studio/*.astro` | Header, Footer, ChatWidget, ContactForm, ProductGrid, GameCard, ArticleRows, ArticlePage |
| `src/data/products.ts`, `games.ts`, `series.ts` | Dữ liệu dùng chung |
| `src/lib/contact/lead.ts`, `pingsell.ts` | Đọc liên hệ, dựng tin, gửi |
| `src/lib/articles.ts`, `articles-source.ts` | Gom series, bài trước và sau; đọc content collection |
| `src/content/articles/<series>/<bai>.mdx` | Bài viết mới |
| `tests/unit`, `tests/build`, `tests/browser`, `tests/launch` | Kiểm thử |

---

### Task 1: Khung giao diện sáng và trang quyền riêng tư

**Files:**
- Create: `src/config/studio.ts`, `src/styles/studio.css`, `src/layouts/StudioLayout.astro`, `src/components/studio/Header.astro`, `Footer.astro`, `ChatWidget.astro`, `src/pages/quyen-rieng-tu.astro`, `public/studio/og.jpg` (1200×630)
- Create: `tests/fixtures/urls-before.txt`, `tests/build/helpers.ts`, `tests/build/site.test.ts`, `tests/browser/helpers.ts`, `tests/browser/shell.test.ts`
- Modify: `package.json`, `astro.config.mjs`, `.gitignore`, `src/components/SEO.astro:78`, `src/components/AdSense.astro`

**Interfaces:**
- Produces, `src/config/studio.ts`:
  ```ts
  export const SITE_NAME = 'DoIT Studio';
  export const AUTHOR = 'Thành Lê';
  export const CONTACT_EMAIL = 'thanhlh.developer@gmail.com';
  export const PINGSELL_ORIGIN = 'https://app.pingsell.vn';
  export const PINGSELL_WIDGET_KEY: string; // PUBLIC_PINGSELL_WIDGET_KEY, mặc định ''
  export const IS_PREVIEW: boolean;         // PUBLIC_PREVIEW === 'true'
  export const SHOW_DRAFTS: boolean;        // IS_PREVIEW hoặc import.meta.env.DEV
  ```
- Produces, `StudioLayout` props: `{ title: string; description: string; ogImage?: string; ogType?: 'website' | 'article'; publishedTime?: string; schema?: object | object[] }`. Slot mặc định là nội dung.
- Produces: phần tử có `data-open-chat` mở widget, luôn là thẻ `<a href="/#lien-he">`.
- Produces, `tests/build/helpers.ts`: `page(path: string): string` đọc HTML của `dist/<path>/index.html`; `text(path: string): string` là phần chữ người đọc thấy (bỏ thẻ, `<script>`, `<style>`, `<svg>`).
- Produces, `tests/browser/helpers.ts`: `startSite(dir: string): Promise<{ url: string; close(): Promise<void> }>` và `launch(): Promise<Browser>` (`chromium.launch({ channel: 'chrome' })`).

- [ ] **Step 1: Chụp mốc so sánh trước khi sửa**

```bash
npm run build && mkdir -p tests/fixtures && (cd dist && find . -name '*.html' | sort) > tests/fixtures/urls-before.txt && cp -R dist dist-before && wc -l tests/fixtures/urls-before.txt
```
Expected: `51`. Thêm `dist-before/`, `dist-preview/`, `dist-test/`, `.superpowers/` vào `.gitignore`.

- [ ] **Step 2: Thêm công cụ chạy**

`npm i -D playwright-core`. Trong `astro.config.mjs`: `outDir: process.env.DOIT_OUT_DIR ?? './dist'`. Scripts trong `package.json`:

```json
"test": "node --test \"tests/unit/*.test.ts\"",
"test:build": "npm run build && node --test \"tests/build/*.test.ts\"",
"test:browser": "DOIT_OUT_DIR=./dist-test PUBLIC_PREVIEW=true PUBLIC_PINGSELL_WIDGET_KEY=pk_test_doitstudio astro build && node --test \"tests/browser/*.test.ts\"",
"test:launch": "npm run build && node --test \"tests/launch/*.test.ts\"",
"preview:studio": "DOIT_OUT_DIR=./dist-preview PUBLIC_PREVIEW=true astro build && DOIT_OUT_DIR=./dist-preview astro preview --host"
```

- [ ] **Step 3: Viết test thất bại**

`tests/build/site.test.ts` đọc `dist/`:

```ts
test('mọi URL cũ còn nguyên', () => {
  for (const f of readFileSync('tests/fixtures/urls-before.txt', 'utf8').trim().split('\n'))
    assert.ok(existsSync(join('dist', f)), f);
});
test('trang quyền riêng tư dùng khung mới', () => {
  const html = page('quyen-rieng-tu');
  assert.match(html, /<title>[^<]*DoIT Studio<\/title>/);
  assert.match(html, /adsbygoogle\.js/);
  assert.doesNotMatch(html, /cdn\.pingsell\.vn|class="dark/);
});
```

`tests/browser/shell.test.ts` chạy trên `dist-test`, chặn mọi request ra ngoài bằng `page.route`:

```ts
test('menu điện thoại có đủ năm mục và đóng bằng Escape', ...);
  // 390×844: bấm nút aria-label "Mở menu" → thấy Coaching AI, Bài viết, Sản phẩm, Game, Về Thành; Escape → ẩn, focus về nút
test('widget bị chặn thì nút Nhắn cho mình dẫn tới form', ...);
  // route **/widget.js → abort; bấm [data-open-chat] → URL kết thúc bằng /#lien-he
test('widget có mặt thì nút Nhắn cho mình mở chat', ...);
  // addInitScript gán window.PingSellWidget = { open(){ window.__opened = true }, close(){} }; bấm → __opened true, URL không đổi
test('bản xem thử không tải Analytics và AdSense', ...);
  // không request nào tới googletagmanager.com hoặc googlesyndication.com
```

- [ ] **Step 4: Chạy để thấy thất bại**

Run: `npm run test:build; npm run test:browser`. Expected: FAIL vì chưa có `quyen-rieng-tu`.

- [ ] **Step 5: Viết `studio.ts`, tắt đo lường ở bản xem thử**

`SEO.astro` và `AdSense.astro` thêm điều kiện `PUBLIC_PREVIEW !== 'true'`. Kết quả ở bản production không đổi.

- [ ] **Step 6: Viết `studio.css` và `StudioLayout.astro`**

Chuyển style tab A của mockup sang class không tiền tố `.a`, màu thành biến CSS. Font qua Fonts API của Astro (đọc https://docs.astro.build/en/guides/fonts/ trước), nếu phiên bản này không hỗ trợ thì dùng thẻ `<link>` Google Fonts như mockup. Chuyển trang êm bằng CSS `@view-transition { navigation: auto; }`. Layout truyền `siteName={SITE_NAME}`, `author={AUTHOR}` cho `SEO.astro`, `noindex` khi `IS_PREVIEW`, ảnh chia sẻ mặc định `/studio/og.jpg`. Không import `global.css`.

- [ ] **Step 7: Viết Header, Footer, ChatWidget**

Header: logo chữ D không nền đen (SVG trong mockup), năm mục Coaching AI `/coaching/`, Bài viết `/bai-viet/`, Sản phẩm `/apps/`, Game `/games/`, Về Thành `/profile/`, mục đang xem có `aria-current="page"`, nút "Nhắn cho mình" có `data-open-chat`. Footer: năm mục trên, "Quyền riêng tư", email. ChatWidget: gắn `<script is:inline defer src="https://app.pingsell.vn/widget.js" data-store-key={KEY}>` chỉ khi key khác rỗng.

- [ ] **Step 8: Viết `/quyen-rieng-tu/` và ảnh chia sẻ**

Trang nói rõ: form nhận tên, số Zalo hoặc email, nội dung bạn kể; dữ liệu được lưu trong PingSell; chỉ dùng để liên hệ tư vấn; muốn xoá thì gửi email; trang có dùng Google Analytics và AdSense. Ảnh `og.jpg` theo phần đầu mẫu A.

- [ ] **Step 9: Chạy test, rồi commit**

Run: `npm run test:build && npm run test:browser`. Expected: PASS.

```bash
git add -A && git add -f docs/superpowers/specs/2026-12-29-* docs/superpowers/plans/2026-12-29-*
git commit -m "feat(studio): thêm khung giao diện sáng và trang quyền riêng tư"
```

---

### Task 2: Trang Sản phẩm và Game

**Files:**
- Create: `src/data/products.ts`, `src/data/games.ts`, `src/components/studio/ProductGrid.astro`, `GameCard.astro`, `src/pages/games.astro`, `public/studio/games/khu-pho-chibi.webp`, `public/studio/games/phao-thu-dao-ar.webp`
- Modify: `src/pages/apps/index.astro` (viết lại)
- Test: `tests/build/catalog.test.ts`

**Interfaces:**
- Consumes: `StudioLayout`, `getSoftwareAppSchema` trong `src/utils/seoSchemas.ts`.
- Produces:
  ```ts
  export interface Product { name: string; href: string; icon: string; tagline: string; description: string; category: string; stores: { label: string; url: string }[] }
  export const products: Product[];
  export interface Game { name: string; url: string; image: string; tagline: string }
  export const games: Game[];
  export const upcomingGames: { name: string; href: string; icon: string; tagline: string }[];
  ```
- Produces: `<ProductGrid variant="compact" | "full" />` và `<GameCard game={Game} />`.

- [ ] **Step 1: Viết test thất bại**

```ts
const landing = ['/thyromate/','/yopolo/','/pledgo/','/tevy/','/nhata/','/apps/securevault/','/noduletrack/'];
test('/apps/ có đúng 7 sản phẩm đã golive', () => {
  const html = page('apps');
  for (const href of landing) assert.ok(html.includes(`href="${href}"`), href);
  assert.equal(html.match(/data-product=/g)?.length, 7);
  assert.doesNotMatch(html, /DoTask|MindSpace|Ambient Focus|BudgetLite|React Native|Beta/);
});
test('/games/ mở đúng web chơi game ở tab mới', () => {
  const html = page('games');
  for (const url of ['https://chibiworld.doitstudio.tech/', 'https://phaothu.doitstudio.tech/'])
    assert.match(html, new RegExp(`<a[^>]*href="${url}"[^>]*target="_blank"[^>]*rel="noopener`));
  assert.match(html, /Sắp ra mắt[\s\S]*href="\/recall3\/vi\/"/);
  assert.doesNotMatch(html, /Shake Duel/);
});
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm run test:build`. Expected: FAIL ở `catalog.test.ts`.

- [ ] **Step 3: Viết `products.ts`** theo bảng này. Link App Store dạng `https://apps.apple.com/app/<id>`, Google Play dạng `https://play.google.com/store/apps/details?id=<id>`. `description` viết lại từ mô tả đang có ở `/apps`, bỏ nhãn kỹ thuật. `category` giữ như schema hiện tại.

| Tên | Icon | Câu mô tả | App Store | Google Play |
|---|---|---|---|---|
| ThyroMate | `/thyromate/assets/icons/app-icon.svg` | Nhắc uống thuốc tuyến giáp | id6834292501 | com.doitstudio.thyromate.app |
| Yopolo | `/yopolo/assets/yopolo-icon.svg` | Luyện nói ngoại ngữ với AI | id6829576014 | com.doitstudio.yopolo |
| Pledgo | `/pledgo/assets/brand/app-icon.svg` | Mục tiêu và thói quen 365 ngày | id6824138142 | com.doitstudio.pledgo |
| Tevy | `/tevy/assets/tevy-app-icon.svg` | Quản lý giờ xem TV của bé | không có | com.doitstudio.tevy.parent (điện thoại), com.doitstudio.tevy.app (TV) |
| NhàTa | `/nhata/icons/app-icon.svg` | Việc nhà, lịch, sức khoẻ cả nhà | id6804749534 | com.doitstudio.nhata.app |
| SecureVault | `/securevault/app-icon.webp` | Khoá ảnh và mật khẩu trên máy | id6800250737 | com.thanhle.securevault |
| NoduleTrack | `/noduletrack/assets/brand/app-icon.svg` | Theo dõi hồ sơ siêu âm | không có | com.doitstudio.noduletrack.app |

- [ ] **Step 4: Viết `games.ts` và ảnh.** Tải `https://chibiworld.doitstudio.tech/img/vi/share.jpg` và `https://phaothu.doitstudio.tech/assets/share.jpg`, đổi bằng `cwebp -q 82`. Mô tả: "Trang điểm, làm bánh mochi với ảnh của bạn" và "Bắn máy bay 3D bằng camera điện thoại". Recall3 ở `upcomingGames`: href `/recall3/vi/`, icon `/recall3/images/icon.webp`, "Luyện trí nhớ 3 phút mỗi ngày".

- [ ] **Step 5: Viết hai component và hai trang.** Mỗi thẻ sản phẩm có `data-product`, bấm vào thẻ là sang landing page, link cửa hàng tách riêng bên dưới (không lồng thẻ `<a>`). `/games/` để `<div data-ad-slot-area hidden></div>` giữa danh sách game và "Sắp ra mắt". `/apps/` giữ schema `SoftwareApplication` cho cả 7.

- [ ] **Step 6: Chạy test, rồi commit.** Run: `npm run test:build`. Expected: PASS. Commit: `feat(studio): làm lại trang sản phẩm và thêm trang game`.

---

### Task 3: Gửi liên hệ vào PingSell

**Files:**
- Create: `src/lib/contact/lead.ts`, `src/lib/contact/pingsell.ts`
- Test: `tests/unit/lead.test.ts`, `tests/unit/pingsell.test.ts`

**Interfaces:**
- Produces, `lead.ts` (không import gì từ Astro):
  ```ts
  export type Contact = { kind: 'phone' | 'email'; value: string };
  export interface Lead { name: string; contact: Contact; need: string; page: string }
  export const LIMITS = { name: 100, need: 1500 } as const;
  export function parseContact(input: string): Contact | null;
  export function buildLeadMessage(lead: Lead): string;
  ```
- Produces, `pingsell.ts`:
  ```ts
  export interface Submission { signature: string; clientMessageId: string; visitorToken?: string }
  export function prepareSubmission(lead: Lead, previous?: Submission): Submission;
  export function sendLead(lead: Lead, submission: Submission, options: { origin: string; widgetKey: string; fetch?: typeof fetch; timeoutMs?: number }): Promise<void>;
  export class LeadError extends Error {}
  ```

- [ ] **Step 1: Viết test thất bại**

```ts
// lead.test.ts
const phone = (value: string) => ({ kind: 'phone', value });
for (const s of ['0912345678', '0912 345 678', '0912.345.678', '+84 912.345.678', '84912345678', 'zalo 0912 345 678', 'Zalo: 0912-345-678', 'SĐT 0912345678'])
  test(`nhận số: ${s}`, () => assert.deepEqual(parseContact(s), phone('0912345678')));
test('nhận email', () => assert.deepEqual(parseContact(' Ten@Example.com '), { kind: 'email', value: 'ten@example.com' }));
for (const s of ['', 'abc', '12345', '091234567', 'ten@', 'ten@example', '0912345678 0987654321'])
  test(`từ chối: "${s}"`, () => assert.equal(parseContact(s), null));
test('tin đúng mẫu để PingSell nhận ra', () => assert.equal(
  buildLeadMessage({ name: 'An', contact: phone('0912345678'), need: 'Viết báo cáo', page: '/coaching/' }),
  'Đăng ký coaching\nSĐT: 0912345678\nViệc muốn AI giúp: Viết báo cáo\nGửi từ: /coaching/'));
test('email dùng nhãn Email', ...); // dòng 2: 'Email: ten@example.com'
test('nội dung dài nhất vẫn dưới 2.000 ký tự và còn liên hệ', ...); // need 1.500 ký tự, email 100 ký tự

// pingsell.test.ts, fetch giả ghi lại request
test('tạo session rồi gửi tin', ...);
  // 2 request: POST {origin}/api/v1/public/widget/session body { widgetKey, customerName: 'An' };
  // POST .../messages header X-PingSell-Visitor-Token = token, body { clientMessageId, content }
test('thử lại cùng nội dung: giữ clientMessageId và không tạo session mới', ...);
test('sửa nội dung rồi gửi lại: clientMessageId mới, giữ visitorToken', ...);
test('HTTP lỗi, mất mạng, quá giờ đều ném LeadError', ...);
test('tên có xuống dòng hoặc ký tự điều khiển được làm sạch, cắt 100 ký tự', ...);
test('clientMessageId khớp /^[0-9a-f]{32}$/', ...);
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm test`. Expected: FAIL, không tìm thấy module.

- [ ] **Step 3: Viết `parseContact` và `buildLeadMessage`.** Bỏ tiền tố zalo, sđt, đt, số điện thoại, rồi bỏ khoảng trắng và `. - ( )`. Số hợp lệ theo đúng quy tắc của PingSell: `/^(?:\+84|84|0)(?:[35789]\d{8}|2\d{9})$/`, đổi về dạng bắt đầu bằng `0`.

- [ ] **Step 4: Viết `prepareSubmission` và `sendLead`.** `signature` là `buildLeadMessage(lead)` cộng tên. Trùng `signature` thì trả lại lần trước, khác thì sinh `clientMessageId` mới và giữ `visitorToken`. `sendLead` ghi `visitorToken` vào `submission` ngay khi có. Sinh id bằng `crypto.getRandomValues` (trình duyệt trong app Zalo, Facebook đời cũ có thể thiếu `randomUUID`). Thời gian chờ mặc định 10.000 ms cho mỗi request.

- [ ] **Step 5: Chạy test, rồi commit.** Run: `npm test`. Expected: PASS. Commit: `feat(contact): gửi liên hệ coaching vào PingSell`.

---

### Task 4: Form liên hệ và trang Coaching

**Files:**
- Create: `src/components/studio/ContactForm.astro`, `src/scripts/contact-form.ts`, `src/pages/coaching.astro`
- Modify: `src/utils/seoSchemas.ts` (thêm `getCoachingServiceSchema()`)
- Test: `tests/browser/contact.test.ts`, `tests/build/coaching.test.ts`

**Interfaces:**
- Consumes: Task 1 (`studio.ts`, `StudioLayout`), Task 3 (toàn bộ hàm).
- Produces: `<ContactForm variant="hero" | "full" />`. `full` hiện sẵn ba trường. `hero` hiện ô kể việc, bấm gửi lần đầu mới hiện tên và liên hệ. Ô kể việc có `name="need"`, hai trường kia là `name` và `contact`, trường chống bot là `website`.
- Produces: form nhận sự kiện `CustomEvent('studio:need', { detail: string })` để điền ô kể việc.

- [ ] **Step 1: Viết test thất bại.** Trên `dist-test`, dùng `page.route('https://app.pingsell.vn/api/**')` để giả API:

```ts
test('gửi thành công', ...);            // điền ba trường → thấy "Mình nhận được rồi. Mình sẽ nhắn lại cho bạn qua 0912345678."
test('liên hệ sai', ...);               // "abc" → "Bạn kiểm tra lại số Zalo hoặc email nhé.", aria-invalid, không có request
test('messages trả 500', ...);          // chữ đã nhập còn nguyên, có nút "Thử lại" và email; bấm Thử lại → chỉ 1 request session tổng cộng
test('bấm gửi hai lần liên tiếp', ...); // API trễ 500 ms → đúng 1 session và 1 message
test('bot điền trường ẩn', ...);        // không có request, vẫn hiện lời cảm ơn
test('gửi xong thì báo Analytics', ...); // window.gtag giả nhận ('event', 'generate_lead', { page: '/coaching/' }) đúng một lần
```

`tests/build/coaching.test.ts`:

```ts
test('trang coaching không hứa điều chưa chốt', () => {
  const html = page('coaching');
  for (const t of ['Người đi làm', 'Chủ kinh doanh', 'Sinh viên', 'Gia đình', 'Liên hệ tư vấn', 'id="lien-he"']) assert.ok(html.includes(t), t);
  assert.doesNotMatch(text('coaching'), /một kèm một|1-on-1|1-1|học viên đã|VNĐ|\d+ buổi/i);
});
test('có widget key thì có form, chưa có thì chỉ hiện email', () => {
  const html = page('coaching');
  assert.match(html, /mailto:thanhlh\.developer@gmail\.com/);
  assert.equal(html.includes('<form'), html.includes('data-store-key='));
});
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm run test:build; npm run test:browser`. Expected: FAIL.

- [ ] **Step 3: Viết `ContactForm.astro` và script.** Ô kể việc `maxlength` 1500, tên `maxlength` 100, có nhãn thật cho mọi trường. Trạng thái: `idle`, `sending` (khoá nút), `sent`, `error`. Thông báo nằm trong vùng `role="status"`. Ô trống báo "Bạn kể một việc nhé." Dưới nút: "Thông tin chỉ dùng để mình liên hệ lại với bạn." kèm link `/quyen-rieng-tu/`. Bên trong form có `<noscript>` hiện email. Gọi `gtag` chỉ khi hàm này tồn tại.

- [ ] **Step 4: Viết `coaching.astro`** theo mục 6.2 của spec. Tiêu đề: "Học dùng AI bằng chính việc của bạn". Nút chính "Liên hệ tư vấn" tới `#lien-he`, nút phụ "Chat hỏi thử" có `data-open-chat`. Mỗi nhóm 2 đến 3 ví dụ. Một dòng cho đội nhóm hoặc công ty, một dòng cho dân IT. Học phí: "Tuỳ nhu cầu của bạn, liên hệ để mình tư vấn." Schema `Service`, không có `offers`.

- [ ] **Step 5: Chạy test, rồi commit.** Run: `npm run test:build && npm run test:browser`. Expected: PASS. Commit: `feat(studio): thêm trang coaching và form liên hệ`.

---

### Task 5: Hệ thống bài viết theo series

**Files:**
- Create: `src/data/series.ts`, `src/lib/articles.ts`, `src/lib/articles-source.ts`, `src/components/studio/ArticleRows.astro`, `ArticlePage.astro`, `src/pages/bai-viet/index.astro`, `src/pages/bai-viet/[series]/index.astro`, `src/pages/bai-viet/[series]/[slug].astro`
- Modify: `src/content.config.ts`, `src/pages/philosophy/[slug].astro`, `src/pages/philosophy/index.astro`, `astro.config.mjs`, ba file trong `src/content/philosophy/`
- Delete: `src/components/BlogCard.astro`
- Test: `tests/unit/articles.test.ts`, `tests/build/articles.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // series.ts
  export interface Series { slug: string; title: string; description: string; forNewcomers: boolean }
  export const series: Series[];           // theo thứ tự hiển thị
  export const legacyOrder: string[];      // id ba bài cũ, theo thứ tự đọc
  // articles.ts (không import từ Astro)
  export interface ArticleSummary { title: string; description: string; url: string; date: string; readTime: string; seriesSlug: string; order: number; draft: boolean }
  export interface SeriesGroup { series: Series; articles: ArticleSummary[] }
  export function groupBySeries(all: Series[], articles: ArticleSummary[], options: { includeDrafts: boolean }): SeriesGroup[];
  export function neighbors(articles: ArticleSummary[], url: string): { prev?: ArticleSummary; next?: ArticleSummary };
  // articles-source.ts
  export function loadSeriesGroups(): Promise<SeriesGroup[]>; // dùng SHOW_DRAFTS
  ```
- Collection `articles`: `src/content/articles/<series>/<bai>.mdx`, frontmatter `title`, `description`, `date`, `readTime`, `order: number`, `draft: boolean` (mặc định `true`), `ogImage?`. Series lấy từ tên thư mục.

- [ ] **Step 1: Viết test thất bại**

```ts
// unit
test('bỏ bài nháp và bỏ series rỗng', ...);          // includeDrafts false: series chỉ có bài nháp không xuất hiện
test('includeDrafts hiện bài nháp', ...);
test('bài xếp theo order, series xếp theo thứ tự khai báo', ...);
test('neighbors ở đầu, giữa, cuối', ...);
// build
const legacy = ['tu-duy-ship-to-production-ai-augmented-developer','ky-nghe-zero-bloat-tu-duy-phan-mem-toi-gian','kien-truc-local-first-privacy-trong-ky-nguyen-ai'];
test('ba bài cũ giữ URL, có khung mới, dẫn về coaching', () => {
  for (const id of legacy) {
    const html = page(`philosophy/${id}`);
    assert.match(html, /href="\/coaching\/"/);
    assert.doesNotMatch(html, /1-on-1|Justin Le|class="dark/i);
  }
});
test('sitemap giữ ba bài cũ, bỏ hai trang chuyển hướng', () => {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  for (const id of legacy) assert.ok(xml.includes(`/philosophy/${id}/`));
  assert.ok(!xml.includes('<loc>https://doitstudio.tech/philosophy/</loc>'));
  assert.ok(!xml.includes('<loc>https://doitstudio.tech/about/</loc>'));
});
test('/philosophy/ chuyển tới /bai-viet/', () => assert.match(page('philosophy'), /url=\/bai-viet\//));
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm test; npm run test:build`. Expected: FAIL.

- [ ] **Step 3: Viết dữ liệu và hàm.** Hai series:
  - `bat-dau-voi-ai`, "Bắt đầu với AI từ con số 0", "Dành cho người chưa từng dùng hoặc mới thử vài lần.", `forNewcomers: true`
  - `goc-ky-thuat`, "Góc kỹ thuật", "Dành cho người làm phần mềm.", `forNewcomers: false`

  `legacyOrder` theo đúng thứ tự mảng `legacy` ở trên.

- [ ] **Step 4: Viết các trang và `ArticlePage`.** `ArticlePage` dùng cho cả bài mới và bài cũ: đường dẫn về series, tiêu đề, ngày, thời gian đọc, tác giả `AUTHOR`, mục lục, nội dung, bài trước và bài sau, lời mời liên hệ tới `/coaching/`. Bài nháp ở bản xem thử có nhãn "Bản nháp". `getStaticPaths` lấy từ `loadSeriesGroups()` nên bản production không sinh trang nháp. Schema qua `getArticleSchema` với `author: AUTHOR`.

- [ ] **Step 5: Sửa nội dung cũ và sitemap.** Trong ba bài cũ chỉ sửa đoạn mời ở cuối: bỏ "IT & AI Coaching 1-on-1", đổi link `/profile` ở đoạn đó thành `/coaching/`; đổi `author` thành "Thành Lê". `/philosophy` dùng `Astro.redirect('/bai-viet/', 301)`. Trong `astro.config.mjs` thêm danh sách loại trừ khớp chính xác `['/philosophy', '/about']`, tách khỏi danh sách khớp tiền tố.

- [ ] **Step 6: Chạy test, rồi commit.** Run: `npm test && npm run test:build`. Expected: PASS. Commit: `feat(studio): thêm mục bài viết theo series`.

---

### Task 6: Ba bài nháp cho người mới

**Files:**
- Create: `src/content/articles/bat-dau-voi-ai/chon-cong-cu-ai.mdx`, `giao-viec-cho-ai.mdx`, `kiem-tra-ket-qua-ai.mdx`
- Test: thêm vào `tests/build/articles.test.ts`

**Interfaces:** Consumes collection `articles` của Task 5. `order` là 1, 2, 3, `draft: true`.

- [ ] **Step 1: Viết test thất bại**

```ts
test('bài nháp không lọt vào bản production', () => {
  for (const f of readdirSync('src/content/articles/bat-dau-voi-ai')) {
    const draft = /^draft:\s*true/m.test(readFileSync(join('src/content/articles/bat-dau-voi-ai', f), 'utf8'));
    assert.equal(existsSync(`dist/bai-viet/bat-dau-voi-ai/${f.replace('.mdx', '')}/index.html`), !draft, f);
  }
});
test('có đủ ba bài', () => assert.equal(readdirSync('src/content/articles/bat-dau-voi-ai').length, 3));
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm run test:build`. Expected: FAIL vì chưa có thư mục.

- [ ] **Step 3: Viết ba bài.** Tiêu đề: "Chọn công cụ AI nào khi mới bắt đầu", "Giao việc cho AI thế nào để kết quả dùng được", "AI hay sai ở đâu và cách kiểm tra lại". Mỗi bài 800 đến 1.200 từ, mở bằng một việc thật, có ít nhất một câu lệnh mẫu trong khối mã để sao chép, kết bằng mục `## Thử ngay`. Không kể trải nghiệm cá nhân của Thành. Bài 1 so sánh trung lập, mọi thông tin về gói và tính năng phải tra trang chính thức của từng công cụ ngay lúc viết và ghi "Thông tin tại tháng 12/2026".

- [ ] **Step 4: Chạy test, rồi commit.** Run: `npm run test:build`. Expected: PASS. Commit: `content: viết nháp series Bắt đầu với AI từ con số 0`. Báo chủ dự án các nguồn đã tra và những câu cần họ xác nhận. **Chỉ đổi `draft: false` cho bài chủ dự án đã duyệt.**

---

### Task 7: Trang chủ

**Files:**
- Modify: `src/pages/index.astro` (viết lại), `src/utils/seoSchemas.ts` (`getOrganizationSchema`, `getWebSiteSchema`)
- Create: `src/scripts/home-hero.ts`
- Delete: `src/components/ProjectCard.astro`
- Test: `tests/browser/home.test.ts`, `tests/build/home.test.ts`

**Interfaces:** Consumes `ContactForm`, `ProductGrid` (`compact`), `GameCard`, `ArticleRows`, `loadSeriesGroups`, sự kiện `studio:need`.

- [ ] **Step 1: Viết test thất bại**

```ts
// browser
test('bấm "Trả lời khách" điền câu ví dụ vào ô, sửa được', ...);
  // giá trị ô = 'Khách nhắn cả ngày toàn câu giống nhau, mình trả lời không kịp.'
test('chạm vào ô thì ví dụ tự gõ dừng lại', ...);      // placeholder không đổi trong 500 ms sau khi focus
test('gửi khi ô trống', ...);                          // "Bạn kể một việc nhé."
test('gửi lần đầu mở thêm tên và liên hệ, gửi lần hai tới PingSell', ...); // nội dung có 'Gửi từ: /'
test('giảm chuyển động', ...);                         // reducedMotion: 'reduce' → placeholder đủ câu ngay, quầng nắng không có animation
test('không cuộn ngang', ...);                         // 360, 390, 768, 1440: scrollWidth <= innerWidth
// build
test('trang chủ đủ các phần', () => {
  const html = page('');
  for (const t of ['Bạn muốn AI giúp việc gì?', 'data-product=', 'chibiworld.doitstudio.tech', 'phaothu.doitstudio.tech', 'id="lien-he"']) assert.ok(html.includes(t), t);
  assert.equal(html.match(/data-product=/g)?.length, 7);
  assert.doesNotMatch(html, /SYS\.|CYBERNETIC|github\.com\/thanhle|Outsourcing/i);
});
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm run test:build; npm run test:browser`. Expected: FAIL.

- [ ] **Step 3: Viết trang** theo thứ tự ở mục 6.1 của spec và chữ trong tab A của mockup, với hai thay đổi sau. Phần bài viết dùng series `forNewcomers`. Nếu có dưới 3 series cho người mới thì liệt kê bài của series đầu, từ 3 trở lên thì liệt kê series. Chưa có bài công khai thì bỏ cả phần này. Phần ảnh của Thành: có file `public/studio/thanh-le.webp` thì dùng, không có thì bố cục một cột không khung trống. Bốn câu ví dụ lấy từ biến `asks` trong mockup.

- [ ] **Step 4: Sửa schema.** Organization: tên "DoIT Studio", `alternateName` "DoIT-Studio", mô tả mới nói về coaching ứng dụng AI, sản phẩm và game; bỏ `https://github.com/thanhle` khỏi `sameAs`.

- [ ] **Step 5: Chạy test, rồi commit.** Run: `npm run test:build && npm run test:browser`. Expected: PASS. Commit: `feat(studio): làm lại trang chủ`.

---

### Task 8: Về Thành và dọn trang cũ

**Files:**
- Modify: `src/pages/profile.astro` (viết lại), `src/pages/about.astro`, `src/utils/seoSchemas.ts` (bỏ `getCourseAndServiceSchema`)
- Test: `tests/build/profile.test.ts`

**Interfaces:** Consumes `StudioLayout`, `ProductGrid`, `ContactForm`.

- [ ] **Step 1: Viết test thất bại**

```ts
test('trang giới thiệu chỉ có điều đã xác nhận', () => {
  const html = page('profile');
  assert.match(html, /Thành Lê/);
  assert.match(html, /tư vấn và làm phần mềm/);
  assert.doesNotMatch(text('profile'), /Senior Frontend|hàng triệu|2020|2022|1-on-1/);
  assert.doesNotMatch(html, /https:\/\/github\.com|"Course"/);
});
test('/about/ chuyển tới /profile/', () => assert.match(page('about'), /url=\/profile\//));
test('không trang Studio nào còn khung tối hoặc tên cũ', () => {
  for (const p of ['', 'coaching', 'bai-viet', 'apps', 'games', 'profile', 'quyen-rieng-tu'])
    assert.doesNotMatch(page(p), /Justin Le|glass-card|hud-corners|1-on-1|một kèm một/i, p);
});
```

- [ ] **Step 2: Chạy để thấy thất bại.** Run: `npm run test:build`. Expected: FAIL.

- [ ] **Step 3: Viết lại trang** theo mục 6.6 của spec, chỗ ảnh xử lý như Task 7. `/about` dùng `Astro.redirect('/profile/', 301)`.

- [ ] **Step 4: Chạy test, rồi commit.** Run: `npm test && npm run test:build && npm run test:browser`. Expected: PASS. Commit: `feat(studio): viết lại trang giới thiệu`.

---

### Task 9: Kiểm tra toàn site và bàn giao

**Files:**
- Create: `tests/launch/launch.test.ts`, `docs/pingsell-setup.md`, `tests/browser/pages.test.ts`

**Interfaces:** Consumes toàn bộ task trước, `dist-before/` của Task 1.

- [ ] **Step 1: Viết `pages.test.ts`.** Với 7 trang Studio, một trang series và một bài viết, ở 360, 390, 768, 1440 px: không cuộn ngang, đúng một `<h1>`, không lỗi console, Tab đầu tiên thấy được viền focus.

- [ ] **Step 2: Viết cổng ra mắt `launch.test.ts`.** Thất bại khi thiếu widget key trong `dist/coaching/index.html`, hoặc `dist/bai-viet/bat-dau-voi-ai/` có dưới 3 bài. Run: `npm run test:launch`. Expected lúc này: FAIL cả hai, đúng như mong đợi cho tới khi chủ dự án gửi key và duyệt bài.

- [ ] **Step 3: So trang cũ.** Chụp `dist-before` và `dist` ở 390 và 1440 px cho `/nhata/`, `/nhata/phap-ly-an-toan/`, `/apps/securevault/`, `/apps/securevault/privacy/`, `/tevy/`, `/pledgo/`, `/recall3/vi/`, `/yopolo/`, `/thyromate/`, `/noduletrack/`. Expected: không khác nhau, trừ phần có chuyển động. Xem tận mắt mọi trang lệch.

- [ ] **Step 4: Đo Lighthouse** di động cho trang chủ trên bản production chạy nội bộ (`npx lighthouse`). Expected: Performance từ 90, Accessibility từ 95. Nếu dưới 90 thì đo lại khi chặn AdSense, Analytics và widget, báo chủ dự án cả hai số, không tự gỡ mã nào.

- [ ] **Step 5: Viết `docs/pingsell-setup.md`** cho chủ dự án: bốn bước ở mục 7.4 của spec, kèm lời chào, câu xác nhận sau khi nhận liên hệ, và 5 cặp từ khoá và câu trả lời sẵn để dán (học phí, không biết công nghệ, cần chuẩn bị gì, học cho công ty, gặp Thành). Không nêu giá hay hình thức học. Thêm bằng `git add -f`.

- [ ] **Step 6: Commit và bàn giao bản xem thử.** Commit: `test(studio): kiểm tra toàn site và hướng dẫn PingSell`. Chạy `npm run preview:studio`, gửi chủ dự án địa chỉ trên máy và trong mạng Wi-Fi.

- [ ] **Step 7: Sau khi có key và duyệt bài.** Điền key vào `src/config/studio.ts`, đổi `draft: false` cho bài đã duyệt, gửi thử một liên hệ bằng số điện thoại và một bằng email vào cửa hàng thật, chủ dự án xác nhận cả hai có trong hộp thư và có báo. Run: `npm run test:launch`. Expected: PASS. Chỉ merge vào `main` khi chủ dự án đồng ý.
