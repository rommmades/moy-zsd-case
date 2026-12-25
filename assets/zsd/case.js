for (const demo of document.querySelectorAll('#page-moy-zsd [data-zsd-mode]')) {
  const slides = [...demo.querySelectorAll('.zsd-slide')];
  const screen = demo.querySelector('.zsd-screen-track');
  const caption = demo.querySelector('[data-zsd-caption]');
  const play = demo.querySelector('[data-zsd-play]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let timer;
  let animation;
  let gesture;

  function show(next, direction) {
    animation?.cancel();
    slides[index].hidden = true;
    index = (next + slides.length) % slides.length;
    const slide = slides[index];
    slide.hidden = false;
    caption.textContent = slide.querySelector('span').textContent;
    if (reduced.matches || !direction) return;
    const mode = demo.dataset.zsdMode;
    const start = mode === 'swipe' ? 'translateX(' + direction * 34 + '%)'
      : mode === 'sheet' ? 'translateY(12%)' : 'scale(1.035)';
    animation = slide.animate(
      [{ transform: start, opacity: .48 }, { transform: 'none', opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(.2,.7,.25,1)' }
    );
  }

  function move(direction) {
    clearTimeout(timer);
    if (play) play.textContent = 'Показать сценарий';
    show(index + direction, direction);
  }

  demo.querySelectorAll('[data-zsd-step]').forEach(button => {
    button.addEventListener('click', () => move(Number(button.dataset.zsdStep)));
  });
  screen.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    gesture = { x: event.clientX, y: event.clientY };
    screen.setPointerCapture(event.pointerId);
  });
  screen.addEventListener('pointerup', event => {
    if (!gesture) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  });
  screen.addEventListener('pointercancel', () => { gesture = undefined; });
  screen.addEventListener('dragstart', event => event.preventDefault());

  play?.addEventListener('click', () => {
    if (play.textContent === 'Пауза') {
      clearTimeout(timer);
      play.textContent = 'Продолжить';
      return;
    }
    if (play.textContent !== 'Продолжить') show(0, 0);
    play.textContent = 'Пауза';
    function advance() {
      show(index + 1, 1);
      if (index < slides.length - 1) timer = setTimeout(advance, 1150);
      else play.textContent = 'Повторить';
    }
    timer = setTimeout(advance, 800);
  });
}

for (const demo of document.querySelectorAll('[data-payment-demo]')) {
  const panels = [...demo.querySelectorAll('[data-pay-panel]')];
  const start = demo.querySelector('[data-pay="amount"]');
  const status = demo.querySelector('[data-pay-status]');
  const reset = demo.querySelector('[data-pay-reset]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const descriptions = {
    home: 'Нажмите «Через СБП» на экране',
    amount: 'Выберите 1 000 ₽',
    selected: 'Нажмите «Перейти в банк»',
    pending: 'Платёж обрабатывается',
    success: 'Счёт пополнен. Нажмите «Готово»',
    done: 'Баланс 1 740 ₽. Пополнение появилось в истории',
  };
  let timer;
  function show(state) {
    clearTimeout(timer);
    demo.dataset.state = state;
    status.textContent = descriptions[state];
    start.hidden = state !== 'home';
    reset.hidden = state !== 'done';
    if (state === 'done') {
      demo.classList.remove('is-open');
      reset.focus();
      timer = setTimeout(() => panels.forEach(panel => { panel.hidden = true; }), reduced.matches ? 0 : 370);
      return;
    }
    demo.classList.toggle('is-open', state !== 'home');
    let active;
    panels.forEach(panel => {
      panel.hidden = panel.dataset.payPanel !== state;
      if (!panel.hidden) active = panel;
    });
    active?.querySelector('button')?.focus({ preventScroll: true });
    if (state === 'pending') timer = setTimeout(() => show('success'), reduced.matches ? 500 : 1550);
  }
  demo.querySelectorAll('[data-pay]').forEach(button => {
    button.addEventListener('click', () => show(button.dataset.pay));
  });
  reset.addEventListener('click', () => {
    show('home');
    start.focus({ preventScroll: true });
  });
}

for (const demo of document.querySelectorAll('.zsd-collapse-demo')) {
  const phone = demo.querySelector('[data-collapse]');
  const control = demo.querySelector('[data-collapse-toggle]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const top = phone.querySelector('.zsd-collapse-top');
  const banner = phone.querySelector('.zsd-collapse-banner');
  const feed = phone.querySelector('.zsd-collapse-feed');
  let compact = false;
  let animating = false;
  function toggle() {
    if (animating) return;
    compact = !compact;
    phone.classList.toggle('is-compact', compact);
    control.textContent = compact ? 'Развернуть главную' : 'Прокрутить главную';
    control.setAttribute('aria-pressed', String(compact));
    if (reduced.matches || !compact) return;
    animating = true;
    phone.classList.add('is-moving');
    const easing = 'cubic-bezier(.27,.75,.22,1)';
    top.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-17%) scale(.56)' }], { duration: 330, easing, fill: 'both' });
    banner.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.68)' }], { duration: 300, easing, fill: 'both' });
    const rising = feed.animate([{ transform: 'translateY(54%)' }, { transform: 'none' }], { delay: 280, duration: 510, easing, fill: 'both' });
    rising.finished.then(() => {
      phone.classList.remove('is-moving');
      animating = false;
      phone.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    });
  }
  control.addEventListener('click', toggle);
}
