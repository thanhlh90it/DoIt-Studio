import { AUTHOR_GIVEN_NAME, PINGSELL_ORIGIN, PINGSELL_WIDGET_KEY } from '../config/studio';
import { parseContact, type Lead } from '../lib/contact/lead.ts';
import { prepareSubmission, sendLead, type Submission } from '../lib/contact/pingsell.ts';

type State = 'idle' | 'sending' | 'error' | 'sent';
type Field = HTMLInputElement | HTMLTextAreaElement;

const LABELS: Record<State, string> = {
  idle: `Gửi cho ${AUTHOR_GIVEN_NAME}`,
  sending: 'Đang gửi…',
  error: 'Thử lại',
  sent: 'Đã gửi',
};

function setup(form: HTMLFormElement) {
  const field = (name: string) => form.elements.namedItem(name) as Field;
  const need = field('need');
  const name = field('name');
  const contact = field('contact');
  const who = form.querySelector<HTMLElement>('[data-who]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const status = form.querySelector<HTMLElement>('[role=status]')!;
  const message = (kind: 'error' | 'sent') => status.querySelector<HTMLElement>(`[data-message=${kind}]`)!;

  let state: State;
  let submission: Submission | undefined;

  function setState(next: State) {
    state = next;
    form.dataset.state = next;
    button.disabled = next === 'sending' || next === 'sent';
    button.textContent = LABELS[next];
    message('error').hidden = next !== 'error';
    message('sent').hidden = next !== 'sent';
  }

  function setValid(input: Field, valid: boolean) {
    const error = document.getElementById(`${input.id}-error`)!;
    error.hidden = valid;
    // Chỉ gắn câu báo lỗi khi ô sai, nếu không trình đọc màn hình sẽ đọc nó ngay từ đầu.
    if (valid) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    } else {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    }
  }

  /** Báo lỗi các ô đang hiện, đưa con trỏ về ô sai đầu tiên. */
  function check(rules: [Field, boolean][]): boolean {
    for (const [input, valid] of rules) setValid(input, valid);
    const wrong = rules.find(([, valid]) => !valid);
    wrong?.[0].focus();
    return !wrong;
  }

  function thank(via: string) {
    message('sent').textContent = `Mình nhận được rồi. Mình sẽ nhắn lại cho bạn qua ${via}.`;
    setState('sent');
    status.focus();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state === 'sending' || state === 'sent') return;

    if (who.hidden) {
      if (!check([[need, need.value.trim() !== '']])) return;
      who.hidden = false;
      form.dataset.step = 'contact';
      name.focus();
      return;
    }

    const parsed = parseContact(contact.value);
    const valid = check([
      [need, need.value.trim() !== ''],
      [name, name.value.trim() !== ''],
      [contact, parsed !== null],
    ]);
    if (!valid || !parsed) return;
    if (field('website').value) return thank(parsed.value);

    const lead: Lead = { name: name.value, contact: parsed, need: need.value, page: location.pathname };
    submission = prepareSubmission(lead, submission);
    setState('sending');
    try {
      await sendLead(lead, submission, { origin: PINGSELL_ORIGIN, widgetKey: PINGSELL_WIDGET_KEY });
    } catch {
      setState('error');
      button.focus();
      return;
    }
    thank(parsed.value);
    (window as Window & { gtag?: (...args: unknown[]) => void }).gtag?.('event', 'generate_lead', {
      page: location.pathname,
    });
  });

  for (const input of [need, name, contact]) input.addEventListener('input', () => setValid(input, true));

  form.addEventListener('studio:need', (event) => {
    need.value = (event as CustomEvent<string>).detail;
    setValid(need, true);
  });

  setState('idle');
}

document.querySelectorAll<HTMLFormElement>('form[data-contact-form]').forEach(setup);
