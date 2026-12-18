const startMinutes = 30;
const slideCount = 3;
const modes = ['watching', 'bedtime', 'frame'] as const;
type Mode = typeof modes[number];

export function mountDemo(demo: HTMLElement) {
  const tabs = Array.from(demo.querySelectorAll<HTMLButtonElement>('[data-demo-tab]'));
  const scenes = demo.querySelectorAll<HTMLElement>('[data-demo-scene]');
  const hints = demo.querySelectorAll<HTMLElement>('[data-demo-hint]');
  const panel = demo.querySelector('#demoPanel')!;
  const controls = demo.querySelector<HTMLElement>('.demo-controls')!;
  const remaining = demo.querySelector('#demoRemaining')!;
  const tvBadge = demo.querySelector('#demoTvBadge')!;
  const photo = demo.querySelector<HTMLImageElement>('#demoFramePhoto')!;
  const clock = demo.querySelector('#demoClock')!;
  const announcement = demo.querySelector('#demoAnnouncement')!;
  const stage = demo.querySelector('.demo-stage')!;
  const remainingFormat = demo.dataset.remainingFormat!;
  const locale = document.documentElement.lang;

  let mode: Mode = 'watching';
  let minutesLeft = startMinutes;
  let slide = 0;
  let visible = false;
  let timer: number | undefined;

  const scene = () => mode === 'watching' && minutesLeft === 0 ? 'break' : mode;

  function render() {
    const active = scene();
    for (const tab of tabs) {
      const selected = tab.dataset.demoTab === mode;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected) panel.setAttribute('aria-labelledby', tab.id);
    }
    for (const element of scenes) element.hidden = element.dataset.demoScene !== active;
    for (const element of hints) element.hidden = element.dataset.demoHint !== active;

    controls.hidden = mode !== 'watching';
    const time = remainingFormat.replace('{n}', String(minutesLeft));
    remaining.textContent = time;
    tvBadge.textContent = time;
    tvBadge.classList.toggle('is-low', minutesLeft <= 5);

    if (mode === 'frame') {
      const nextPhoto = `/tevy/v2/assets/frame-${slide + 1}.svg`;
      if (photo.getAttribute('src') !== nextPhoto) photo.src = nextPhoto;
      clock.textContent = new Date().toLocaleTimeString(locale === 'vi' ? 'vi-VN' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }

  function announceScene() {
    const active = scene();
    const label = demo.querySelector(`[data-demo-scene="${active}"] .scene-title`)
      ?? demo.querySelector(`[data-demo-hint="${active}"]`);
    announcement.textContent = label?.textContent ?? '';
  }

  function tick() {
    if (mode === 'frame') {
      slide = (slide + 1) % slideCount;
    } else {
      minutesLeft -= 1;
      if (minutesLeft === 0) {
        announceScene();
        syncTimer();
      }
    }
    render();
  }

  function syncTimer() {
    window.clearInterval(timer);
    timer = undefined;
    if (visible && !document.hidden && mode !== 'bedtime' && scene() !== 'break') {
      timer = window.setInterval(tick, mode === 'frame' ? 4000 : 1000);
    }
  }

  function selectMode(tab: HTMLButtonElement) {
    mode = tab.dataset.demoTab as Mode;
    render();
    syncTimer();
    announceScene();
  }

  for (const [position, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectMode(tab));
    tab.addEventListener('keydown', (event) => {
      const nextPosition = {
        ArrowLeft: (position - 1 + tabs.length) % tabs.length,
        ArrowRight: (position + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (typeof nextPosition !== 'number') return;

      event.preventDefault();
      const nextTab = tabs[nextPosition];
      selectMode(nextTab);
      nextTab.focus();
    });
  }

  function updateMinutes(minutes: number) {
    minutesLeft = minutes;
    render();
    syncTimer();
    announcement.textContent = remaining.textContent;
  }

  demo.querySelector('#demoAddTime')?.addEventListener('click', () => updateMinutes(minutesLeft + 15));
  demo.querySelector('#demoRestart')?.addEventListener('click', () => updateMinutes(startMinutes));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncTimer();
    });
    observer.observe(stage);
  } else {
    visible = true;
    syncTimer();
  }
  document.addEventListener('visibilitychange', syncTimer);

}
