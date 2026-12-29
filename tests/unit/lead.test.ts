import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIMITS, buildLeadMessage, parseContact } from '../../src/lib/contact/lead.ts';

const phone = (value: string) => ({ kind: 'phone' as const, value });

for (const input of [
  '0912345678',
  '0912 345 678',
  '0912.345.678',
  '+84 912.345.678',
  '84912345678',
  '(+84) 912-345-678',
  'zalo 0912 345 678',
  'Zalo: 0912-345-678',
  'SĐT 0912345678',
  'sdt: 0912345678',
  'ĐT 0912345678',
  'Số điện thoại: 0912345678',
  '0912345678 (zalo)',
  'zalo mình 0912345678',
  'số mình là 0912345678 nhé',
  'Zalo: 0912345678.',
  '+84 0912345678',
  '0084 912 345 678',
  'Lan sinh 1990, zalo 0912345678',
  '0912345678, 0912 345 678',
])
  test(`nhận số: ${input}`, () => assert.deepEqual(parseContact(input), phone('0912345678')));

test('nhận số máy bàn', () => assert.deepEqual(parseContact('024 3825 1234'), phone('02438251234')));

test('nhận email', () =>
  assert.deepEqual(parseContact(' Ten@Example.com '), { kind: 'email', value: 'ten@example.com' }));

for (const input of ['email: ten@example.com', 'email:ten@example.com', 'ten@example.com.', 'mail mình là ten@example.com nhé', '<ten@example.com>'])
  test(`nhận email trong câu: ${input}`, () =>
    assert.deepEqual(parseContact(input), { kind: 'email', value: 'ten@example.com' }));

test('có cả số và email thì lấy số', () =>
  assert.deepEqual(parseContact('0912345678, ten@example.com'), phone('0912345678')));

test('số nằm trong email không bị coi là số điện thoại', () =>
  assert.deepEqual(parseContact('lan0912345678@example.com'), { kind: 'email', value: 'lan0912345678@example.com' }));

for (const input of [
  '',
  'abc',
  '12345',
  '091234567',
  'ten@',
  'ten@example',
  '0912345678 0987654321',
  '0912345678, 0987654321',
  'ten@example.com, ban@example.com',
  `${'a'.repeat(300)}@example.com`,
])
  test(`từ chối: "${input.slice(0, 40)}"`, () => assert.equal(parseContact(input), null));

test('tin đúng mẫu để PingSell nhận ra', () =>
  assert.equal(
    buildLeadMessage({ name: 'An', contact: phone('0912345678'), need: 'Viết báo cáo', page: '/coaching/' }),
    'Đăng ký coaching\nSĐT: 0912345678\nViệc muốn AI giúp: Viết báo cáo\nGửi từ: /coaching/',
  ));

test('email dùng nhãn Email', () => {
  const message = buildLeadMessage({
    name: 'An',
    contact: { kind: 'email', value: 'ten@example.com' },
    need: 'Viết báo cáo',
    page: '/',
  });
  assert.equal(message.split('\n')[1], 'Email: ten@example.com');
});

test('nội dung dài nhất vẫn dưới 2.000 ký tự và còn liên hệ', () => {
  const email = `${'a'.repeat(88)}@example.com`;
  const message = buildLeadMessage({
    name: 'An',
    contact: { kind: 'email', value: email },
    need: 'á'.repeat(LIMITS.need + 700),
    page: '/bai-viet/chon-cong-cu-ai-cho-nguoi-moi/',
  });
  assert.ok(message.length <= 2000, String(message.length));
  assert.ok(message.includes(`Email: ${email}\n`));
  assert.ok(message.endsWith('Gửi từ: /bai-viet/chon-cong-cu-ai-cho-nguoi-moi/'));
});
