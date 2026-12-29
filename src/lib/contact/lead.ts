export type Contact = { kind: 'phone' | 'email'; value: string };

export interface Lead {
  name: string;
  contact: Contact;
  need: string;
  /** Đường dẫn trang người dùng đang đứng khi gửi. */
  page: string;
}

/** PingSell nhận tối đa 2.000 ký tự một tin, chừa chỗ cho liên hệ và đường dẫn. */
export const LIMITS = { name: 100, need: 1500 } as const;

/** Đầu số theo quy tắc của PingSell, chấp nhận thêm kiểu gõ `+84 0912...` và `0084 912...`. */
const PHONE = /^(?:(?:\+|00)?840?|0)([35789]\d{8}|2\d{9})$/;
const EMAIL = /^[^@]+@[^@]+\.[^@.]{2,}$/;
const HAS_AT = /[^\s,;:()<>"']*@[^\s,;:()<>"']*/g;

/**
 * Tìm số điện thoại hoặc email trong câu người dùng gõ, ví dụ "zalo mình 0912 345 678 nhé".
 * Có cả hai thì lấy số. Có hai số hoặc hai email khác nhau thì trả về null để hỏi lại.
 */
export function parseContact(input: string): Contact | null {
  const text = input.normalize('NFC');

  const phones = new Set<string>();
  for (const [run] of text.replace(HAS_AT, ',').matchAll(/[+\d(][\d\s.()-]*/g)) {
    const match = PHONE.exec(run.replace(/[^+\d]/g, ''));
    if (match) phones.add(`0${match[1]}`);
  }
  if (phones.size > 0) return phones.size === 1 ? { kind: 'phone', value: [...phones][0] } : null;

  const emails = new Set(
    (text.match(HAS_AT) ?? [])
      .map((word) => word.replace(/^\.+|\.+$/g, '').toLowerCase())
      .filter((word) => word.length <= 254 && EMAIL.test(word)),
  );
  return emails.size === 1 ? { kind: 'email', value: [...emails][0] } : null;
}

/** Dòng đầu là từ khoá để PingSell báo có khách, đừng đổi khi chưa sửa cài đặt bên đó. */
export function buildLeadMessage({ contact, need, page }: Lead): string {
  return [
    'Đăng ký coaching',
    `${contact.kind === 'phone' ? 'SĐT' : 'Email'}: ${contact.value}`,
    `Việc muốn AI giúp: ${need.trim().slice(0, LIMITS.need)}`,
    `Gửi từ: ${page}`,
  ].join('\n');
}
