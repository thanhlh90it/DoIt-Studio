export interface Game {
  name: string;
  url: string;
  image: string;
  tagline: string;
}

/** Game chơi ngay trên trình duyệt. */
export const games: Game[] = [
  {
    name: 'Recall3',
    url: '/games/recall3/',
    image: '/studio/games/recall3.webp',
    tagline: 'Luyện trí nhớ 3 phút mỗi ngày',
  },
  {
    name: 'Khu Phố Chibi',
    url: 'https://chibiworld.doitstudio.tech/',
    image: '/studio/games/khu-pho-chibi.webp',
    tagline: 'Trang điểm, làm bánh mochi với ảnh của bạn',
  },
  {
    name: 'Pháo Thủ Đảo AR',
    url: 'https://phaothu.doitstudio.tech/',
    image: '/studio/games/phao-thu-dao-ar.webp',
    tagline: 'Bắn máy bay 3D bằng camera điện thoại',
  },
];
