import { existsSync } from 'node:fs';

/** Ảnh của Thành. Chưa có file thì các trang dùng bố cục không ảnh, không để khung trống. */
export const PORTRAIT = existsSync('public/studio/thanh-le.webp') ? '/studio/thanh-le.webp' : undefined;
