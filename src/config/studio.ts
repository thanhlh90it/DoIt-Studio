export const SITE_NAME = 'DoIT Studio';
export const AUTHOR_GIVEN_NAME = 'Thanh';
export const AUTHOR = `${AUTHOR_GIVEN_NAME} Lê`;
export const CONTACT_EMAIL = 'thanhlh.developer@gmail.com';

export const PINGSELL_ORIGIN = 'https://app.pingsell.vn';
/** Khoá công khai của cửa hàng "DoIT Studio" trong PingSell. Rỗng thì trang chỉ hiện email. */
export const PINGSELL_WIDGET_KEY: string =
  import.meta.env.PUBLIC_PINGSELL_WIDGET_KEY ?? 'pk_b8RcZuP3DtkWvweQ8nO8W2MModw7OnhP';

/** Bản xem thử (`npm run preview:studio`): hiện bài nháp, tắt đo lường và quảng cáo. */
export const IS_PREVIEW: boolean = import.meta.env.PUBLIC_PREVIEW === 'true';
export const SHOW_DRAFTS: boolean = IS_PREVIEW || import.meta.env.DEV;

export const NAV = [
  { label: 'Coaching AI', href: '/coaching/' },
  { label: 'Bài viết', href: '/bai-viet/' },
  { label: 'Sản phẩm', href: '/apps/' },
  { label: 'Game', href: '/games/' },
  { label: `Về ${AUTHOR_GIVEN_NAME}`, href: '/profile/' },
];
