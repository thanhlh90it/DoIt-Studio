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

const PHONE_LABEL = /^(?:số\s+)?(?:zalo|sđt|sdt|đt|điện thoại)[\s:]*/i;
/** Cùng quy tắc nhận diện số điện thoại của PingSell. */
const PHONE = /^(?:\+84|84|0)([35789]\d{8}|2\d{9})$/;
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/;

export function parseContact(input: string): Contact | null {
  const text = input.normalize('NFC').trim();
  if (text.length <= 254 && EMAIL.test(text)) return { kind: 'email', value: text.toLowerCase() };

  const digits = text.replace(PHONE_LABEL, '').replace(/[\s.()-]/g, '');
  const phone = PHONE.exec(digits);
  return phone ? { kind: 'phone', value: `0${phone[1]}` } : null;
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
