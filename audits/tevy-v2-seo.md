# Audit SEO và checklist phát hành Tevy V2

- **Ngày kiểm tra** 18/12/2026
- **Phạm vi** Landing page tiếng Việt `/tevy/`, landing page tiếng Anh `/tevy/en/`, các URL chuyển hướng của Tevy và khả năng khám phá từ trang chủ, danh mục ứng dụng, robots và sitemap.
- **Môi trường** Bản V2 build tĩnh tại máy và bản công khai trên doitstudio.tech tại thời điểm kiểm tra. Tại thời điểm audit ban đầu, bản công khai vẫn đang hiển thị landing page cũ.

## Kết quả chính

| Ưu tiên | Phát hiện | Bằng chứng và xử lý | Trạng thái |
| --- | --- | --- | --- |
| Cao | Bản tiếng Anh chỉ có sau khi JavaScript đọc `?lang=en` hoặc ngôn ngữ trình duyệt | Tạo `/tevy/en/` với HTML tĩnh tiếng Anh, canonical riêng và liên kết HTML từ bản tiếng Việt. Cả hai có hreflang đối ứng `vi`, `en`, `x-default` và đều xuất hiện trong sitemap. URL `?lang=en` cũ vẫn mở đúng trang tiếng Anh khi bật JavaScript. [Hướng dẫn localized versions của Google](https://developers.google.com/search/docs/specialty/international/localized-versions) | Đã kiểm tra bản build |
| Cao | URL HTTP công khai trả nội dung với mã 200 | `http://doitstudio.tech/tevy/` trả 200 trực tiếp trong khi canonical trỏ HTTPS. HTTPS trả 200 và biến thể `www` qua HTTPS trả 301 về domain chính. Cần thiết lập chuyển HTTP sang HTTPS ở lớp Cloudflare và kiểm tra lại đích chuyển hướng. [Cấu hình HTTPS của Cloudflare](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/) | Chờ cấu hình hạ tầng công khai |
| Trung bình | Title cũ nhấn vào khẩu hiệu và thiếu từ khóa về quản lý giờ xem TV | Title hiện dài 49 ký tự tiếng Việt và 53 ký tự tiếng Anh. Mô tả, H1 và nội dung mở đầu ưu tiên trò chơi gia đình và khả năng điều khiển TV từ điện thoại. Hai bản phân biệt tính năng V2 đang xét duyệt với bản đang tải được. [Title links](https://developers.google.com/search/docs/appearance/title-link) · [Search snippets](https://developers.google.com/search/docs/appearance/snippet) | Đã kiểm tra bản build |
| Trung bình | Dữ liệu có cấu trúc cần khớp với nội dung và khả năng hiển thị trên Google | JSON-LD mới dùng `WebPage` và `BreadcrumbList` phù hợp với URL và ngôn ngữ. Google đã ngừng FAQ rich results, còn Software App rich results yêu cầu giá và đánh giá hoặc nhận xét đủ điều kiện. Giữ FAQ trong HTML và bỏ markup enhancement thiếu điều kiện trên hai landing page. [Google Search updates](https://developers.google.com/search/updates) · [Software App structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app) | Đã kiểm tra bản build |
| Trung bình | Alias cũ chuyển tới URL thiếu dấu gạch chéo | Trang `/apps/tevy/` chuyển ngay tới `/tevy/`, có canonical tới đích và `noindex`. GitHub Pages phục vụ file chuyển hướng tĩnh qua meta refresh. Sitemap chỉ liệt kê URL đích. [Canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) | Đã kiểm tra bản build |
| Trung bình | Tài nguyên phông chữ TTF nặng | Chuyển 5 phông chữ sang WOFF2, từ 426 KiB còn 148 KiB, giảm khoảng 65%. Giữ bộ ký tự tiếng Việt, preload phông chữ tiêu đề và đặt lazy loading cho ảnh bên dưới. | Đã kiểm tra bản build |
| Trung bình | Chưa có bằng chứng về trạng thái index hoặc canonical Google chọn cho V2 | Endpoint công khai trả 404 cho `/tevy/en/` tại thời điểm audit ban đầu, trước khi V2 được deploy. Kết quả tìm kiếm công khai không xác minh được tình trạng index. Cần URL Inspection và báo cáo Page Indexing trong property đã xác minh sau deploy. [URL Inspection](https://support.google.com/webmasters/answer/9012289) | Chờ V2 công khai và quyền Search Console |

## Nội dung và mục tiêu tìm kiếm

| Trang | Ý định tìm kiếm | Title |
| --- | --- | --- |
| `/tevy/` | Phụ huynh tìm ứng dụng quản lý hoặc giới hạn giờ xem TV cho trẻ trên Android TV và Google TV | Tevy V2 \| Quản lý giờ xem TV và trò chơi gia đình |
| `/tevy/en/` | Phụ huynh tìm parental controls hoặc screen time limits cho Android TV và Google TV | Tevy V2 \| Android TV Parental Controls & Family Games |

Tìm kiếm theo các cụm trên cho thấy nhiều trang ứng dụng giải thích khả năng tương thích và cách cài trên cả TV lẫn điện thoại. Tevy đáp ứng ý định này bằng hướng dẫn cài, ảnh chụp Android TV, demo phiên xem và FAQ, đồng thời nêu rõ chế độ khung ảnh và trò chơi thuộc bản xem trước V2. [TV Control for Parents](https://www.middlepoint.io/tvcp/) · [FamilyControl TV](https://play.google.com/store/apps/details?id=vn.familycontrol.tv)

## Kiểm tra hiệu năng

Các lượt Lighthouse 13.9.0 của đợt audit ban đầu chạy trên bản build tĩnh phục vụ qua localhost bằng Chrome. Yêu cầu tới Google Tag Manager được chặn để so sánh mã và tài nguyên của landing page trong cùng điều kiện. Chỉ số dưới đây là dữ liệu đo trong phòng thử nghiệm. [Web Vitals](https://web.dev/articles/vitals)

| Bản build | SEO | Performance | Accessibility | Best Practices | LCP | CLS | TBT | Dung lượng tải |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| VI mobile trước audit | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | 501 KiB |
| VI mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.003 | 0 ms | 253 KiB |
| EN mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.001 | 0 ms | 252 KiB |
| VI desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | 405 KiB |
| EN desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | 266 KiB |

Lượt đo VI desktop trên máy chủ thử nghiệm đầu tiên có một kết nối ảnh bị reset. Ảnh trả 200 khi kiểm tra trực tiếp và lượt cuối qua Astro Preview tải thành công. Bảng dùng kết quả của lượt kiểm tra cuối.

## Checklist trước khi deploy

### Crawl và URL

- [x] `npm run build` sinh HTML cho hai URL và cả hai trả 200 trên máy chủ phục vụ bản build.
- [x] Mỗi trang có đúng một canonical HTTPS tự trỏ. Canonical khớp OG URL và sitemap.
- [x] Hreflang có đủ `vi`, `en` và `x-default` trên cả hai trang. Công cụ tìm kiếm và người dùng có liên kết HTML để chuyển ngôn ngữ.
- [x] HTML tiếng Việt và tiếng Anh đúng `lang` và hiển thị nội dung, metadata, FAQ và các nút tải khi tắt JavaScript.
- [x] `robots.txt` cho phép crawl Tevy và tham chiếu sitemap index. Sitemap chứa hai URL đích, loại alias và URL cũ, chỉ dùng URL HTTPS.
- [x] Trang chủ và danh mục Ứng dụng có liên kết tới `/tevy/`. Bản tiếng Anh truy cập qua bộ chọn ngôn ngữ.
- [x] Alias cũ, URL có `?lang=en`, anchor trong trang và các đích pháp lý hoạt động. Chuyển URL ngôn ngữ giữ tham số chiến dịch và fragment.

### Nội dung, chia sẻ và trải nghiệm

- [x] Title, mô tả và H1 riêng theo ngôn ngữ. Mỗi trang có một H1, các heading cấp 2 và 3 theo thứ bậc.
- [x] Nội dung giới thiệu tính năng, nền tảng, cách cài, trạng thái phát hành và FAQ. Các nút tải dẫn tới hai trang ứng dụng chính thức. [Tevy Parent](https://play.google.com/store/apps/details?id=com.doitstudio.tevy.parent) · [Tevy TV](https://play.google.com/store/apps/details?id=com.doitstudio.tevy.app)
- [x] Thông tin nhà phát hành, email hỗ trợ, quyền riêng tư, điều khoản và an toàn trẻ em có trên trang.
- [x] OG và X dùng title, mô tả và banner phù hợp theo ngôn ngữ. Hai banner HTTPS có kích thước 1200 × 630 và alt mô tả.
- [x] JSON-LD đọc được từ DOM. Ngôn ngữ, URL, breadcrumb và mô tả khớp HTML từng trang.
- [x] Tám ảnh chụp WebP mỗi ngôn ngữ có alt và kích thước khai báo. Ảnh chụp tải trì hoãn và ảnh hero ưu tiên tải. Phông WOFF2 phục vụ từ cùng tên miền.
- [x] Chrome kiểm tra ở các chiều rộng 320, 390, 768, 901, 1024 và 1440 px. Đã thử menu bằng bàn phím, chuyển ngôn ngữ, demo và FAQ. Đã xác minh popup phiên bản V2 bằng bàn phím và nút đóng ở cả hai ngôn ngữ.
- [x] Kiểm tra bản build về tài nguyên nội bộ, liên kết, lỗi JavaScript và Lighthouse trên desktop lẫn mobile.

## Checklist sau khi deploy

- [ ] Bật chuyển hướng HTTP sang HTTPS ở Cloudflare và xác minh phản hồi 301 giữ nguyên đường dẫn, query. Kiểm tra lại biến thể `www` và URL thiếu dấu gạch chéo.
- [ ] Kiểm tra công khai cả hai URL trả 200 qua HTTPS, `X-Robots-Tag` cho phép index, robots cho phép crawl và sitemap cập nhật. Mở các ảnh OG và kiểm tra bản xem trước chia sẻ.
- [ ] Kiểm tra `BreadcrumbList` bằng Rich Results Test và xem HTML Google render cho cả hai URL trong Search Console. [Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Kiểm tra trạng thái gửi sitemap index trong Search Console. Dùng URL Inspection để xác nhận canonical Google chọn và gửi yêu cầu lập chỉ mục khi cần.
- [ ] Đối chiếu PageSpeed Insights với dữ liệu thực tế nếu có. Mục tiêu ở phân vị 75 là LCP ≤ 2,5 giây, INP ≤ 200 ms, CLS ≤ 0,1. [Core Web Vitals](https://web.dev/articles/vitals)
- [ ] Theo dõi lượt hiển thị, lượt nhấp, CTR, truy vấn, index theo từng URL và liên kết đến trang từ báo cáo Links. Xác nhận lượt xem và lượt bấm Google Play trong GA4 nếu đo lường chuyển đổi tải app. Tại thời điểm audit chưa có số liệu Search Console, GA4 hoặc backlink để xác lập đường cơ sở.
- [ ] Khi V2 được phát hành, đối chiếu lại trạng thái, quy trình cài và nút tải với hai trang Google Play. Chỉ bổ sung dữ liệu giá và đánh giá khi có thông tin phù hợp hiển thị trên trang.
