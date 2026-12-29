import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLeadMessage, type Lead } from '../../src/lib/contact/lead.ts';
import { LeadError, prepareSubmission, sendLead } from '../../src/lib/contact/pingsell.ts';

const lead: Lead = {
  name: 'An',
  contact: { kind: 'phone', value: '0912345678' },
  need: 'Viết báo cáo',
  page: '/coaching/',
};
const origin = 'https://pingsell.test';
const API = `${origin}/api/v1/public/widget`;

interface Call {
  url: string;
  method?: string;
  headers: Headers;
  body: Record<string, unknown>;
}

/** fetch giả: trả lần lượt từng câu trả lời theo đường dẫn, hết thì trả thành công. */
function fakeApi(answers: { session?: (Response | Error)[]; messages?: (Response | Error)[] } = {}) {
  const calls: Call[] = [];
  let sessions = 0;
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const url = String(input);
    calls.push({
      url,
      method: init?.method,
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body)),
    });
    const kind = url.endsWith('/session') ? 'session' : 'messages';
    const answer = answers[kind]?.shift();
    if (answer instanceof Error) throw answer;
    if (answer) return answer;
    return kind === 'session'
      ? Response.json({ visitorToken: `token-${++sessions}` }, { status: 201 })
      : Response.json({ message: { id: 'm1' } }, { status: 201 });
  };
  return { fetch, calls, count: (path: string) => calls.filter((call) => call.url.endsWith(path)).length };
}

test('tạo session rồi gửi tin', async () => {
  const api = fakeApi();
  const submission = prepareSubmission(lead);
  await sendLead(lead, submission, { origin, widgetKey: 'pk_x', fetch: api.fetch });

  assert.equal(api.calls.length, 2);
  const [session, message] = api.calls;
  assert.equal(session.url, `${API}/session`);
  assert.equal(session.method, 'POST');
  assert.equal(session.headers.get('content-type'), 'application/json');
  assert.deepEqual(session.body, { widgetKey: 'pk_x', customerName: 'An' });
  assert.equal(message.url, `${API}/messages`);
  assert.equal(message.method, 'POST');
  assert.equal(message.headers.get('x-pingsell-visitor-token'), 'token-1');
  assert.deepEqual(message.body, {
    clientMessageId: submission.clientMessageId,
    content: buildLeadMessage(lead),
  });
});

test('thử lại cùng nội dung: giữ clientMessageId và không tạo session mới', async () => {
  const api = fakeApi({ messages: [new Response(null, { status: 500 })] });
  const first = prepareSubmission(lead);
  await assert.rejects(sendLead(lead, first, { origin, widgetKey: 'pk_x', fetch: api.fetch }), LeadError);

  const second = prepareSubmission({ ...lead }, first);
  await sendLead(lead, second, { origin, widgetKey: 'pk_x', fetch: api.fetch });
  assert.equal(api.count('/session'), 1);
  assert.equal(api.count('/messages'), 2);
  assert.equal(api.calls[1].body.clientMessageId, api.calls[2].body.clientMessageId);
});

test('sửa nội dung rồi gửi lại: clientMessageId mới, giữ visitorToken', async () => {
  const api = fakeApi();
  const first = prepareSubmission(lead);
  await sendLead(lead, first, { origin, widgetKey: 'pk_x', fetch: api.fetch });

  const second = prepareSubmission({ ...lead, need: 'Làm slide' }, first);
  assert.notEqual(second.clientMessageId, first.clientMessageId);
  assert.equal(second.visitorToken, 'token-1');
});

test('phiên hết hạn (401): lần thử lại tạo session mới', async () => {
  const api = fakeApi({ messages: [new Response(null, { status: 401 })] });
  const submission = prepareSubmission(lead);
  const options = { origin, widgetKey: 'pk_x', fetch: api.fetch };
  await assert.rejects(sendLead(lead, submission, options), LeadError);
  await sendLead(lead, prepareSubmission(lead, submission), options);
  assert.equal(api.count('/session'), 2);
  assert.equal(api.calls.at(-1)?.headers.get('x-pingsell-visitor-token'), 'token-2');
});

test('HTTP lỗi, mất mạng, trả về lạ đều ném LeadError', async () => {
  for (const session of [
    new Response(null, { status: 429 }),
    new TypeError('Failed to fetch'),
    new Response('<html>', { status: 200 }),
    Response.json({}, { status: 200 }),
  ]) {
    const api = fakeApi({ session: [session] });
    await assert.rejects(
      sendLead(lead, prepareSubmission(lead), { origin, widgetKey: 'pk_x', fetch: api.fetch }),
      LeadError,
    );
    assert.equal(api.count('/messages'), 0);
  }
});

test('quá giờ thì ngắt request và ném LeadError', async () => {
  let aborted = false;
  const hang: typeof globalThis.fetch = (_input, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        aborted = true;
        reject(init.signal?.reason);
      });
    });
  await assert.rejects(
    sendLead(lead, prepareSubmission(lead), { origin, widgetKey: 'pk_x', fetch: hang, timeoutMs: 20 }),
    LeadError,
  );
  assert.ok(aborted);
});

test('tên có xuống dòng hoặc ký tự điều khiển được làm sạch, cắt 100 ký tự', async () => {
  const api = fakeApi();
  const messy = { ...lead, name: `  An\n\u0007Nguyễn\t${'x'.repeat(200)}` };
  await sendLead(messy, prepareSubmission(messy), { origin, widgetKey: 'pk_x', fetch: api.fetch });
  const name = String(api.calls[0].body.customerName);
  assert.ok(name.startsWith('An Nguyễn x'), name);
  assert.equal(name.length, 100);
});

test('clientMessageId khớp /^[0-9a-f]{32}$/ và mỗi lần một khác', () => {
  const ids = Array.from({ length: 20 }, () => prepareSubmission(lead).clientMessageId);
  for (const id of ids) assert.match(id, /^[0-9a-f]{32}$/);
  assert.equal(new Set(ids).size, 20);
});
