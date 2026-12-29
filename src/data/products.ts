export interface Product {
  name: string;
  href: string;
  icon: string;
  tagline: string;
  description: string;
  featured?: boolean;
  /** `applicationCategory` trong schema SoftwareApplication. */
  category: string;
  stores: { label: string; url: string }[];
}

const appStore = (id: string) => ({ label: 'App Store', url: `https://apps.apple.com/app/${id}` });
const googlePlay = (id: string, label = 'Google Play') => ({
  label,
  url: `https://play.google.com/store/apps/details?id=${id}`,
});

/** Các sản phẩm đã phát hành theo thứ tự hiển thị. */
export const products: Product[] = [
  {
    name: 'Pledgo',
    featured: true,
    href: '/pledgo/',
    icon: '/pledgo/assets/brand/app-icon.svg',
    tagline: 'Mục tiêu và thói quen 365 ngày',
    description:
      'Đặt mục tiêu cho cả năm, cam kết giữ nó và nhìn thói quen của bạn lớn dần theo từng ngày.',
    category: 'LifestyleApplication',
    stores: [appStore('id6824138142'), googlePlay('com.doitstudio.pledgo')],
  },
  {
    name: 'Tevy',
    featured: true,
    href: '/tevy/',
    icon: '/tevy/assets/tevy-app-icon.svg',
    tagline: 'Quản lý giờ xem TV của bé',
    description:
      'Bố mẹ dùng điện thoại để khoá màn hình TV, đặt giờ xem và nhắc bé nghỉ mắt.',
    category: 'LifestyleApplication',
    stores: [
      googlePlay('com.doitstudio.tevy.parent', 'Google Play cho điện thoại'),
      googlePlay('com.doitstudio.tevy.app', 'Google Play cho TV'),
    ],
  },
  {
    name: 'NhàTa',
    featured: true,
    href: '/nhata/',
    icon: '/nhata/icons/app-icon.svg',
    tagline: 'Việc nhà, lịch, sức khoẻ cả nhà',
    description:
      'Cả nhà chung một lịch, chia việc nhà, theo dõi sức khoẻ của con và giữ lại album kỷ niệm.',
    category: 'LifestyleApplication',
    stores: [appStore('id6804749534'), googlePlay('com.doitstudio.nhata.app')],
  },
  {
    name: 'ThyroMate',
    href: '/thyromate/',
    icon: '/thyromate/assets/icons/app-icon.svg',
    tagline: 'Nhắc uống thuốc tuyến giáp',
    description:
      'Nhắc uống thuốc lúc bụng đói, đếm ngược tới giờ ăn sáng và vẽ biểu đồ xét nghiệm cho người bệnh tuyến giáp.',
    category: 'HealthApplication',
    stores: [appStore('id6834292501'), googlePlay('com.doitstudio.thyromate.app')],
  },
  {
    name: 'Yopolo',
    href: '/yopolo/',
    icon: '/yopolo/assets/yopolo-icon.svg',
    tagline: 'Luyện nói ngoại ngữ với AI',
    description:
      'Mỗi ngày một chủ đề để trò chuyện với AI, được sửa lỗi ngay khi nói và lưu từ mới thành thẻ ghi nhớ.',
    category: 'EducationalApplication',
    stores: [appStore('id6829576014'), googlePlay('com.doitstudio.yopolo')],
  },
  {
    name: 'SecureVault',
    href: '/apps/securevault/',
    icon: '/securevault/app-icon.webp',
    tagline: 'Khoá ảnh và mật khẩu trên máy',
    description:
      'Két sắt cho ảnh, video và mật khẩu riêng tư. Mọi thứ nằm trên điện thoại của bạn, không gửi lên máy chủ.',
    category: 'SecurityApplication',
    stores: [appStore('id6800250737'), googlePlay('com.thanhle.securevault')],
  },
  {
    name: 'NoduleTrack',
    href: '/noduletrack/',
    icon: '/noduletrack/assets/brand/app-icon.svg',
    tagline: 'Theo dõi hồ sơ siêu âm',
    description:
      'Lưu kết quả siêu âm, so sánh kích thước nang và nhân qua từng lần khám, nhắc lịch tái khám.',
    category: 'HealthApplication',
    stores: [googlePlay('com.doitstudio.noduletrack.app')],
  },
];
