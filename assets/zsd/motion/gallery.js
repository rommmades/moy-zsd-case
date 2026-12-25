(() => {
  const block = document.getElementById('zsd-motion-demos');
  if (!block) return;
  const items = [...block.querySelectorAll('.zsd-motion-item')];
  for (const item of items) {
    const phone = item.querySelector('.zsd-motion-phone'), video = item.querySelector('video');
    const play = item.querySelector('button'), link = item.querySelector('.zsd-motion-fallback');
    const title = item.querySelector('figcaption').textContent.trim();
    const update = () => {
      phone.toggleAttribute('data-running', !video.paused && !video.ended);
      play.setAttribute('aria-label', (video.paused || video.ended ? 'Смотреть: ' : 'Пауза: ') + title);
    };
    video.muted = true;
    video.addEventListener('playing', () => { phone.setAttribute('data-playing',''); update(); });
    video.addEventListener('pause', update);
    video.addEventListener('ended', () => { phone.removeAttribute('data-playing'); update(); });
    const error = () => { phone.removeAttribute('data-playing'); phone.removeAttribute('data-running'); link.hidden=false; };
    video.addEventListener('error', error);
    play.addEventListener('click', () => {
      if (!video.paused && !video.ended) { video.pause(); return; }
      for (const other of items) if (other !== item) other.querySelector('video').pause();
      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      else if (video.ended) video.currentTime = 0;
      video.play().catch(error);
    });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) if (!e.isIntersecting) e.target.pause();
    }, {threshold:0.03});
    for (const item of items) observer.observe(item.querySelector('video'));
  }
  addEventListener('hashchange', () => {if (!location.hash.includes('moy-zsd')) items.forEach(item => item.querySelector('video').pause());});
})();
