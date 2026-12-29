// Ô "Bạn muốn AI giúp việc gì?": tự gõ một ví dụ lúc mở trang và điền câu khi bấm nút ví dụ.
const form = document.querySelector<HTMLFormElement>('form[data-contact-form="hero"]');
const need = form?.querySelector<HTMLTextAreaElement>('[name=need]');
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-ask]')];

if (form && need) {
  const example = need.dataset.example ?? '';
  let timer: number | undefined;

  const stopTyping = () => {
    clearInterval(timer);
    need.placeholder = example;
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stopTyping();
  } else {
    let length = 0;
    timer = window.setInterval(() => {
      need.placeholder = example.slice(0, ++length);
      if (length >= example.length) stopTyping();
    }, 35);
  }
  need.addEventListener('focus', stopTyping, { once: true });

  const examples = new Set(chips.map((chip) => chip.dataset.ask));
  const mark = () => {
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.ask === need.value));
  };
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      // Chữ người dùng tự viết thì giữ nguyên, chỉ đưa con trỏ về ô.
      if (need.value.trim() && !examples.has(need.value)) return need.focus();
      form.dispatchEvent(new CustomEvent('studio:need', { detail: chip.dataset.ask }));
      mark();
    });
  }
  need.addEventListener('input', mark);
}
