export interface Series {
  /** Trùng tên thư mục trong `src/content/articles` và đoạn URL `/bai-viet/<slug>/`. */
  slug: string;
  title: string;
  description: string;
  forNewcomers: boolean;
}

/** Theo thứ tự hiển thị. Series chưa có bài công khai thì không hiện. */
export const series: Series[] = [
  {
    slug: 'bat-dau-voi-ai',
    title: 'Bắt đầu với AI từ con số 0',
    description: 'Dành cho người chưa từng dùng hoặc mới thử vài lần.',
    forNewcomers: true,
  },
  {
    slug: 'goc-ky-thuat',
    title: 'Góc kỹ thuật',
    description: 'Dành cho người làm phần mềm.',
    forNewcomers: false,
  },
];

/** Ba bài cũ ở `src/content/philosophy`, giữ URL `/philosophy/<id>/`, thuộc series `goc-ky-thuat`. */
export const legacyOrder: string[] = [
  'tu-duy-ship-to-production-ai-augmented-developer',
  'ky-nghe-zero-bloat-tu-duy-phan-mem-toi-gian',
  'kien-truc-local-first-privacy-trong-ky-nguyen-ai',
];
