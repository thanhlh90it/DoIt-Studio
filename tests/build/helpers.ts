import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** HTML của một trang trong bản build production. `path` rỗng là trang chủ. */
export function page(path: string): string {
  return readFileSync(join('dist', path, 'index.html'), 'utf8');
}

/** Phần chữ người đọc thấy, bỏ thẻ và mọi khối không hiển thị. */
export function text(path: string): string {
  return page(path)
    .replace(/<(script|style|svg|head)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}
