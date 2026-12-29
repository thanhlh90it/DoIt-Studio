# Thiết kế lại doitstudio.tech

- **Ngày:** 2026-12-29
- **Trạng thái:** Đã duyệt ngày 2026-12-29
- **Mẫu giao diện đã chọn:** A, "Hỏi trước". Ảnh chụp: [2026-12-29-doitstudio-redesign-mockup-a.png](2026-12-29-doitstudio-redesign-mockup-a.png). HTML gốc: [2026-12-29-doitstudio-redesign-mockup.html](2026-12-29-doitstudio-redesign-mockup.html) (tab A).

Ký hiệu trong tài liệu: **[Chủ dự án]** là điều chủ dự án đã nói hoặc đã chọn. **[Đề xuất]** là quyết định của người viết, có thể sửa khi duyệt.

## 1. Mục đích

Trang hiện tại giới thiệu DoIT Studio như một "cyber lab" nền tối, nói chuyện với kỹ sư phần mềm. Trang mới phục vụ một việc chính: người muốn dùng AI trong công việc và đời sống xem trang, thấy tin được, rồi để lại liên hệ hoặc chat để được tư vấn coaching. **[Chủ dự án]**

Sản phẩm đã phát hành và game chơi được trên web vừa là nội dung trưng bày, vừa là bằng chứng rằng người dạy tự làm ra sản phẩm thật.

**Người xem [Chủ dự án]:** mọi đối tượng, gồm người không làm IT, người đi làm, chủ doanh nghiệp, sinh viên. **[Đề xuất]** thêm nhóm "gia đình" vì yêu cầu ban đầu có cả đời sống. Dân IT vẫn có chỗ nhưng không đứng đầu.

## 2. Mục tiêu, ngoài phạm vi, điều phải tránh

**Mục tiêu**
1. Người không biết công nghệ hiểu trang trong vài giây và gửi được liên hệ từ điện thoại.
2. Mọi liên hệ (chat và form) về một hộp thư PingSell.
3. Có series bài viết đầu tiên cho người mới ngay khi ra mắt.
4. Trưng bày đúng 7 sản phẩm đã golive, mỗi sản phẩm dẫn tới landing page của nó.
5. Có trang game, bấm là sang web chơi.
6. Cảm giác tươi sáng, mượt mà. **[Chủ dự án]**

**Ngoài phạm vi**
- Sửa code PingSell. "Chế độ tư vấn" của widget là dự án riêng, làm sau. **[Chủ dự án]**
- Thiết kế lại landing page và trang pháp lý của từng app.
- Giá, gói, số buổi, lịch đặt chỗ, thanh toán. Coaching chưa chốt nên chỉ "Liên hệ tư vấn". **[Chủ dự án]**
- Bản tiếng Anh, CMS, tài khoản người dùng, trợ lý AI trên trang.
- Cập nhật bộ brand guidelines trong `DOCS/` (đang mô tả phong cách tối cũ).

**Phải tránh**
- Bịa số học viên, lời khen, kết quả, giá hoặc hình thức học. Không ghi "một kèm một".
- Từ kỹ thuật trên các trang dành cho người mới.
- Làm hỏng URL cũ hoặc thay đổi giao diện landing page hiện có.
- Nội dung trống: mục nào chưa có bài thì không hiện.

## 3. Hiện trạng và ràng buộc

- Astro 7 xuất tĩnh, Tailwind 4, MDX, deploy lên GitHub Pages. Không có server.
- **Push lên `main` là deploy ngay** (`.github/workflows/deploy.yml`). Làm trên nhánh riêng, chỉ merge khi chủ dự án duyệt bản xem thử.
- `src/layouts/MainLayout.astro` và `src/styles/global.css` (nền tối) đang được dùng bởi `nhata/index`, `nhata/phap-ly-an-toan`, `apps/securevault/index`, `apps/securevault/privacy`. Bốn trang này phải giữ nguyên hình dạng.
- 12 file của các app liên kết về `/apps`. Ba bài viết cũ liên kết tới `/apps`, `/profile`, `/nhata`, `/apps/securevault`.
- Danh sách sản phẩm đang chép tay ở hai nơi (`index.astro`, `apps/index.astro`) và lệch nhau: SecureVault ghi "Beta" ở trang chủ nhưng "Đã phát hành" ở `/apps`. Có link App Store và Google Play trong repo, nên coi là đã phát hành.
- `/apps` còn liệt kê 4 ý tưởng chưa có trang; link `/apps/dotask-minimalist` đang trả về 404.
- Nút GitHub ở `/profile` trỏ về `https://github.com`, chưa phải trang cá nhân.

## 4. Các cách đã cân nhắc

**Phần chat**

| Cách | Đánh đổi |
|---|---|
| **Nhúng widget PingSell hiện có, chỉ cấu hình (đã chọn)** | Nhanh, không sửa PingSell. Tên người gửi vẫn là "Cửa hàng", chưa có câu hỏi gợi ý. |
| Thêm "chế độ tư vấn" vào PingSell | Hợp tư vấn hơn, khách PingSell khác cũng dùng được. Phải theo quy trình riêng của repo đó. Làm sau. |
| Tự làm khung chat, gọi API PingSell | Giao diện tuỳ ý, nhưng phải bảo trì thêm một bản chat. |

**Nền tảng**

| Cách | Đánh đổi |
|---|---|
| **Giữ Astro, thêm layout sáng riêng (đã chọn)** | Trang cũ không bị ảnh hưởng. Tạm thời có hai layout. |
| Sửa thẳng layout chung | Ít file hơn nhưng làm vỡ trang NhàTa và SecureVault. |
| Chuyển nền tảng khác | Phải dời mọi landing page mà không được thêm gì. |

**Bài viết khi ra mắt**

| Cách | Đánh đổi |
|---|---|
| **Một series 3 bài cho người mới (đã chọn)** | Có thứ để đọc và thử ngay. Chủ dự án phải duyệt 3 bài. |
| Ra mắt trước, bài viết sau | Lên sóng sớm hơn nhưng khách ít lý do để tin. |
| Năm series, mỗi series một bài | Nhìn đầy đặn nhưng dở dang, phải duyệt 5 bài cùng lúc. |

## 5. Cấu trúc site

| Mục menu | URL | Nội dung |
|---|---|---|
| (logo) | `/` | Trang chủ theo mẫu A |
| Coaching AI | `/coaching/` | Trang mới |
| Bài viết | `/bai-viet/` | Trang mới, liệt kê series |
| | `/bai-viet/<series>/` | Trang của một series |
| | `/bai-viet/<series>/<bai>/` | Bài viết mới |
| Sản phẩm | `/apps/` | Viết lại, giữ URL |
| Game | `/games/` | Trang mới |
| Về Thành | `/profile/` | Viết lại, giữ URL |
| (chân trang) | `/quyen-rieng-tu/` | Trang ngắn về dữ liệu liên hệ **[Đề xuất]** |

- `/philosophy/<bai>` của ba bài cũ giữ nguyên URL, dùng giao diện sáng mới. Ba bài thuộc series "Góc kỹ thuật" dành cho dân IT.
- `/philosophy` chuyển hướng tới `/bai-viet/`. `/about` chuyển hướng tới `/profile/`. Dùng cách `Astro.redirect` sẵn có trong repo và loại hai URL này khỏi sitemap. Bộ lọc sitemap hiện khớp theo tiền tố (`astro.config.mjs`), nên `/philosophy` phải được loại bằng so khớp chính xác, nếu không ba bài cũ cũng rơi khỏi sitemap.
- Mọi URL khác giữ nguyên.

## 6. Từng trang

### 6.1 Trang chủ

Theo thứ tự của mẫu A:

1. **Đầu trang.** Tiêu đề "Bạn muốn AI giúp việc gì?", một câu dẫn, ô nhập và bốn nút ví dụ: Viết báo cáo, Trả lời khách, Làm bài luận, Kèm con học. Cách hoạt động ở mục 7.
2. **Bài viết.** **[Đề xuất]** Lúc ra mắt mới có một series cho người mới, nên phần này hiện 3 bài của series đó theo thứ tự đọc, kèm link "Xem tất cả bài viết". Khi có từ 3 series cho người mới trở lên thì chuyển sang liệt kê series như trong mẫu.
3. **Sản phẩm.** Đủ 7 icon, tên, một câu mô tả. Bấm vào landing page.
4. **Game.** Hai ảnh lớn. Bấm sang web chơi, mở tab mới.
5. **Về Thành.** Ảnh, hai ba câu, link tới `/profile/`.
6. **Liên hệ.** Form đầy đủ, có neo `#lien-he`.

### 6.2 Coaching

- Mở đầu: học dùng AI bằng chính việc của mình. Nút chính "Liên hệ tư vấn", nút phụ "Chat hỏi thử".
- Bốn nhóm (người đi làm, chủ kinh doanh, sinh viên, gia đình), mỗi nhóm 2 đến 3 ví dụ việc cụ thể AI giúp được. Một dòng riêng cho đội nhóm hoặc công ty muốn training, và một dòng cho dân IT muốn dùng AI khi lập trình.
- Cách bắt đầu, ba bước: bạn kể việc của mình; Thành nhắn lại để hiểu nhu cầu; hai bên thống nhất nội dung và cách học.
- Ai hướng dẫn: ngắn, dẫn chứng bằng sản phẩm đã phát hành.
- Câu hỏi thường gặp: không biết công nghệ có học được không, cần chuẩn bị gì, học phí thế nào ("tuỳ nhu cầu, liên hệ để được tư vấn").
- Form liên hệ.

### 6.3 Bài viết

**Series ra mắt: "Bắt đầu với AI từ con số 0"**
1. Chọn công cụ AI nào khi mới bắt đầu
2. Giao việc cho AI thế nào để kết quả dùng được
3. AI hay sai ở đâu và cách kiểm tra lại

Mỗi bài khoảng 800 đến 1.200 từ, đi từ một việc thật, có câu lệnh mẫu sao chép được, kết bằng mục "Thử ngay". Cuối bài có nút bài trước, bài sau và lời mời liên hệ.

Quy trình: người làm viết nháp, chủ dự án sửa và duyệt từng bài. Bài nháp có `draft: true` và không xuất hiện ở bản production. Bài nháp không kể trải nghiệm cá nhân hay kết quả mà chủ dự án chưa xác nhận. Thông tin về công cụ AI (tên gói, tính năng miễn phí) phải tra lại nguồn chính thức lúc viết.

**Dữ liệu:** thêm collection cho bài mới và danh sách series (tên, mô tả, nhóm người đọc, thứ tự). Ba bài cũ ở `src/content/philosophy` giữ nguyên chỗ, chỉ gắn vào series "Góc kỹ thuật". Series không có bài công khai thì không hiện.

**Ba bài cũ [Đề xuất]:** giữ nguyên nội dung, chỉ sửa đoạn mời ở cuối bài và nút trong `src/pages/philosophy/[slug].astro`. Bỏ "IT & AI Coaching 1-on-1", đổi thành lời mời liên hệ tư vấn và dẫn tới `/coaching/`.

### 6.4 Sản phẩm

Một nguồn dữ liệu dùng chung cho trang chủ và `/apps/`: tên, mô tả một câu, mô tả dài, icon, landing page, link cửa hàng.

ThyroMate (`/thyromate/`), Yopolo (`/yopolo/`), Pledgo (`/pledgo/`), Tevy (`/tevy/`), NhàTa (`/nhata`), SecureVault (`/apps/securevault`), NoduleTrack (`/noduletrack`).

Bỏ khỏi trang: DoTask, MindSpace Notes, Ambient Focus Audio, BudgetLite. Mô tả viết cho người dùng, bỏ các nhãn kỹ thuật như "React Native".

### 6.5 Game

| Game | Link | Ảnh |
|---|---|---|
| Khu Phố Chibi | https://chibiworld.doitstudio.tech/ | `/img/vi/share.jpg` của site đó, chép về repo |
| Pháo Thủ Đảo AR | https://phaothu.doitstudio.tech/ | `/assets/share.jpg` của site đó, chép về repo |

**[Đề xuất]** Cuối trang có mục "Sắp ra mắt" với Recall3, dẫn tới landing page của nó, để trang đó không mất hết liên kết. Shake Duel chưa đưa vào vì cần TV và điện thoại chung mạng, người bấm từ web sẽ không chơi ngay được.

### 6.6 Về Thành

Viết lại cho người không rành kỹ thuật: Thành là ai, các sản phẩm đã tự làm và phát hành, coaching giúp được gì, một dòng "cũng nhận tư vấn và làm phần mềm", liên hệ.

**Chỉ đăng điều đã xác nhận.** Ba mốc nghề nghiệp đang có ở `/profile` (2020–2022, 2022–2024, 2024 đến nay) chưa được chủ dự án xác nhận nên bỏ ra, gồm cả câu "hàng triệu truy cập hàng tháng". Lý do mở coaching và các công cụ AI dùng hằng ngày cũng chưa có thông tin, nên không viết thay. Khi chủ dự án cung cấp thì thêm vào. Bài "Chọn công cụ AI nào" vì vậy so sánh trung lập dựa trên nguồn chính thức, không viết "mình đang dùng".

**Tên hiển thị [Đề xuất]:** "Thành Lê" trên toàn bộ trang của Studio, gồm tác giả của cả bài mới và ba bài cũ (đang ghi "Justin Le"). Giá trị mặc định trong `SEO.astro` giữ nguyên vì trang NhàTa và SecureVault còn dùng; layout mới tự truyền tên tác giả.

Bỏ nút GitHub cho tới khi có link đúng. Link `github.com/thanhle` trong schema Organization cũng khác với chủ repo (`thanhlh90it`), nên bỏ cùng lúc.

Nếu chưa có ảnh khi ra mắt, dùng bố cục không ảnh ở cả trang chủ và trang này, không để khung trống. **[Đề xuất]**

## 7. Liên hệ và chat

### 7.1 Ô ở đầu trang chủ

1. Lần đầu mở trang, ô tự gõ một ví dụ mờ (placeholder). Người xem chạm vào là dừng.
2. Bấm nút ví dụ thì câu đó được điền vào ô, sửa được.
3. Bấm "Gửi cho Thành": nếu ô trống, nhắc "Bạn kể một việc nhé". Nếu có chữ, ngay tại chỗ hiện thêm hai trường: tên, và số Zalo hoặc email.
4. Gửi xong hiện: "Mình nhận được rồi. Mình sẽ nhắn lại cho bạn qua [liên hệ]." Không hứa thời gian.
5. Gửi lỗi: giữ nguyên chữ đã nhập, có nút thử lại và hiện email `thanhlh.developer@gmail.com`.

Form ở cuối trang chủ và ở `/coaching/` dùng chung thành phần này nhưng hiện sẵn ba trường.

Ba trường đều bắt buộc. Trường liên hệ chấp nhận số điện thoại Việt Nam hoặc email. Có trường ẩn chống bot. Dưới nút có một dòng nói thông tin chỉ dùng để liên hệ lại, dẫn tới `/quyen-rieng-tu/`.

### 7.2 Gửi vào PingSell

Dùng API công khai của widget, đã kiểm tra là cho phép gọi từ tên miền khác:

1. `POST https://app.pingsell.vn/api/v1/public/widget/session` với `{ widgetKey, customerName }`, nhận `visitorToken`.
2. `POST https://app.pingsell.vn/api/v1/public/widget/messages` với header `X-PingSell-Visitor-Token` và `{ clientMessageId, content }`.

Chỉ tạo session khi người dùng bấm gửi. `content` tối đa 2.000 ký tự, tên tối đa 100. Bấm thử lại phải dùng lại `clientMessageId` cũ. Nội dung:

```
Đăng ký coaching
SĐT: 0912345678          (hoặc Email: ten@example.com)
Việc muốn AI giúp: ...
Gửi từ: /coaching/
```

Dòng đầu để PingSell nhận ra theo từ khoá, nhờ vậy khách chỉ để email cũng được báo. Form và khung chat tạo hai cuộc trò chuyện riêng, chấp nhận được ở giai đoạn này.

### 7.3 Widget

- Nhúng `https://app.pingsell.vn/widget.js` với `data-store-key`. **Không dùng `cdn.pingsell.vn`**, tên miền này hiện không truy cập được.
- Chỉ có trên các trang dùng layout mới. Landing page của app không gắn, để người dùng app không lẫn với khách coaching. **[Đề xuất]**
- Nút "Nhắn cho mình" trên menu gọi `window.PingSellWidget.open()`. Nếu widget chưa tải được thì cuộn tới form liên hệ.
- Widget key là khoá công khai, đặt trong một file cấu hình. Thiếu key thì không gắn widget và form chỉ hiện email. **Không ra mắt khi chưa có key.**

### 7.4 Việc chủ dự án làm trong PingSell

1. Tạo cửa hàng riêng "DoIT Studio", gửi widget key (`pk_...`).
2. Widget: màu `#2563EB`, lời chào hướng tư vấn, bật kênh web và Zalo nếu muốn công khai số.
3. Tự động hoá: bật nhận diện số điện thoại, thêm từ khoá "đăng ký coaching" loại chốt đơn, bật báo Telegram hoặc app điện thoại.
4. Thêm câu trả lời tự động cho vài câu hay gặp. Người làm soạn sẵn nội dung để dán vào.

## 8. Giao diện

- **Màu:** chữ `#12284C`, chữ phụ `#456083`, xanh thương hiệu `#2563EB`, trời `#B5DEFF` → `#DDF0FF` → trắng, nắng `#FFE48F`, vàng logo `#FFB800`, nền nhạt `#EFF8FF`.
- **Chữ:** Lexend cho tiêu đề, Be Vietnam Pro cho nội dung. Cả hai có đủ dấu tiếng Việt.
- **Logo:** giữ hình chữ D và dấu chấm, bỏ khung nền đen. Tên hiển thị "DoIT Studio".
- **Hình khối:** góc bo lớn, nút dạng viên thuốc, nhiều khoảng trắng.
- **Chuyển động:** quầng nắng trôi chậm, ví dụ tự gõ, ảnh và nút phản hồi nhẹ khi rê chuột, chuyển trang êm. Tắt hết khi máy bật giảm chuyển động.
- **Giọng văn:** xưng "mình", gọi "bạn", câu ngắn, ví dụ đời thường.
- Layout và CSS mới tách riêng khỏi `MainLayout.astro` và `global.css`. Menu điện thoại phải có đủ năm mục (mẫu chưa vẽ phần này).

## 9. SEO, đo lường, quảng cáo

- Viết lại title, description cho mọi trang của Studio. Ảnh chia sẻ mới 1200×630 theo phong cách sáng.
- Schema: cập nhật mô tả Organization; dùng `Service` cho coaching thay cho `Course`; `BlogPosting` hoặc `Article` cho bài mới; giữ `SoftwareApplication` cho 7 sản phẩm.
- Giữ Google Analytics. Thêm sự kiện khi gửi form thành công, kèm trang gửi.
- **AdSense [Chủ dự án]:** giữ mã AdSense trên mọi trang như hiện tại. Sau này chủ dự án bật quảng cáo cho các trang game. Người làm không tự gắn khối quảng cáo nào; `/games/` chừa một vị trí giữa danh sách game và mục "Sắp ra mắt" để thêm sau mà không vỡ bố cục. Chủ dự án chọn trang hiện quảng cáo trong trang quản trị AdSense, nên để `/` và `/coaching/` ngoài danh sách.

## 10. Hoàn thành khi

1. `npm run build` chạy sạch. Mọi URL có trước khi sửa vẫn tồn tại sau khi sửa.
2. Bốn trang dùng `MainLayout` cũ và các landing page nhìn y như trước (so ảnh chụp trước, sau).
3. Không cuộn ngang ở 360, 390, 768, 1440 px. Dùng được bằng bàn phím. Chữ đủ tương phản theo WCAG AA.
4. Lighthouse di động ở trang chủ: Performance từ 90, Accessibility từ 95. Đo sớm, có đủ AdSense, Analytics và widget. Nếu riêng các mã bên ngoài kéo điểm xuống dưới 90 thì báo chủ dự án kèm số đo, không tự gỡ.
5. Gửi thử form bằng số điện thoại và bằng email: cả hai vào hộp thư PingSell và có báo. Ngắt mạng thì hiện đúng trạng thái lỗi, không mất chữ.
6. Ba bài viết đã được chủ dự án duyệt. Không bài nháp nào lọt vào bản build production.
7. Chủ dự án xem bản chạy thử và đồng ý trước khi merge vào `main`.

**Cách xem bản chạy thử [Đề xuất]:** chạy trên máy của chủ dự án, mở thêm trong mạng Wi-Fi nội bộ để xem trên điện thoại. Bản này hiện cả bài nháp và tắt Google Analytics, AdSense. Không dựng host xem thử riêng.

## 11. Để người làm tự quyết

Cách chia component, tên file, dùng Tailwind hay CSS thuần cho giao diện mới, tự lưu font hay dùng Google Fonts, cách tạo ảnh chia sẻ, công cụ kiểm thử, câu chữ nháp của các trang (chủ dự án sửa ở bản xem thử), `/sample-mdx` và `Layout.astro` cũ (có thể để yên).
