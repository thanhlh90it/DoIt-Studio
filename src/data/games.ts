export interface GameStore {
  icon: 'apple' | 'play';
  label: string;
  url: string;
}

export interface Game {
  name: string;
  url: string;
  /** Trang giới thiệu trong site. Có thì thẻ game mở trang này trước, nút chơi nằm trên trang đó. */
  intro?: string;
  image: string;
  tagline: string;
  stores?: GameStore[];
}

/** Game chơi ngay trên trình duyệt. */
export const games: Game[] = [
  {
    name: 'Khu Phố Chibi',
    url: 'https://chibiworld.doitstudio.tech/',
    intro: '/games/chibiworld/',
    image: '/studio/games/khu-pho-chibi.webp',
    tagline: 'Trang điểm, làm bánh mochi với ảnh của bạn',
    stores: [
      {
        icon: 'apple',
        label: 'App Store',
        url: 'https://apps.apple.com/us/app/chibi-town-five-tiny-shops/id6852759668',
      },
      {
        icon: 'play',
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.doitstudio.chibitown',
      },
    ],
  },
  {
    name: 'Pháo Thủ Đảo AR',
    url: 'https://phaothu.doitstudio.tech/',
    intro: '/games/phaothu/',
    image: '/studio/games/phao-thu-dao-ar.webp',
    tagline: 'Bắn máy bay 3D bằng camera điện thoại',
  },
  {
    name: 'Recall3',
    url: '/games/recall3/',
    image: '/studio/games/recall3.webp',
    tagline: 'Luyện trí nhớ 3 phút mỗi ngày',
  },
  {
    name: 'Mochi Rain',
    url: 'https://mochirain.doitstudio.tech/',
    intro: '/games/mochirain/',
    image: '/studio/games/mochi-rain.webp',
    tagline: 'Hứng mochi. Giữ tháp. Ném trúng hộp.',
  },
  {
    name: 'Frog Catch – Ếch Săn Ruồi',
    url: 'https://frogcatch.doitstudio.tech/',
    intro: '/games/frogcatch/',
    image: '/studio/games/frog-catch.webp',
    tagline: 'Phóng lưỡi chộp ruồi qua camera AR hoặc trên nền ao sen 3D.',
  },
];
