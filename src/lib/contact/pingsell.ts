import { LIMITS, buildLeadMessage, type Lead } from './lead.ts';

/** Một lần gửi. Giữ lại để bấm "Thử lại" không tạo thêm tin hay cuộc trò chuyện mới. */
export interface Submission {
  signature: string;
  clientMessageId: string;
  visitorToken?: string;
}

interface SendOptions {
  origin: string;
  widgetKey: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export class LeadError extends Error {
  readonly status?: number;
  constructor(message: string, options?: ErrorOptions & { status?: number }) {
    super(message, options);
    this.status = options?.status;
  }
}

const cleanName = (name: string) =>
  name
    .replace(/[\p{Cc}\s]+/gu, ' ')
    .trim()
    .slice(0, LIMITS.name);

// Không dùng crypto.randomUUID: trình duyệt trong app Zalo, Facebook đời cũ có thể thiếu.
const randomId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');

export function prepareSubmission(lead: Lead, previous?: Submission): Submission {
  const signature = `${cleanName(lead.name)}\n${buildLeadMessage(lead)}`;
  if (previous?.signature === signature) return previous;
  return { signature, clientMessageId: randomId(), visitorToken: previous?.visitorToken };
}

export async function sendLead(lead: Lead, submission: Submission, options: SendOptions): Promise<void> {
  const { origin, widgetKey, timeoutMs = 10_000 } = options;
  const request = options.fetch ?? fetch;

  async function post(path: string, body: object, headers: Record<string, string> = {}): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await request(`${origin}/api/v1/public/widget/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!response.ok) throw new LeadError(`PingSell trả về ${response.status}`, { status: response.status });
      return await response.json();
    } catch (error) {
      if (error instanceof LeadError) throw error;
      throw new LeadError('Không gửi được tới PingSell', { cause: error });
    } finally {
      clearTimeout(timer);
    }
  }

  if (!submission.visitorToken) {
    const session = (await post('session', { widgetKey, customerName: cleanName(lead.name) })) as {
      visitorToken?: unknown;
    } | null;
    if (typeof session?.visitorToken !== 'string') throw new LeadError('PingSell không trả về phiên');
    submission.visitorToken = session.visitorToken;
  }

  try {
    await post(
      'messages',
      { clientMessageId: submission.clientMessageId, content: buildLeadMessage(lead) },
      { 'X-PingSell-Visitor-Token': submission.visitorToken },
    );
  } catch (error) {
    // Phiên hết hạn: bỏ đi để lần thử lại tạo phiên mới.
    if (error instanceof LeadError && error.status === 401) submission.visitorToken = undefined;
    throw error;
  }
}
