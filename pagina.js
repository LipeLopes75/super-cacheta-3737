(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = document.querySelector('#total');
  function count() {
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / 2000);
      total.textContent = Math.round(50 * (1 - Math.cos(Math.PI * t)) / 2);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        observer.unobserve(el);
        el.classList.remove('aguardando');
        el.classList.add('animado');
        el.style.animationName = el.dataset.efeito;
        if (el.contains(total)) count();
      }
    });
    document.querySelectorAll('[data-efeito]').forEach(el => {
      el.classList.add('aguardando');
      observer.observe(el);
    });
  }

  const carousel = document.querySelector('.carrossel');
  const track = carousel.querySelector('.faixa');
  const slides = [...track.children];
  const size = slides.length;
  for (const slide of slides.slice(0, 3)) {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    track.appendChild(copy);
  }
  let index = 0, timer, endTimer, touchStart;
  function render(animate) {
    track.style.transition = animate ? 'transform .4s ease' : 'none';
    track.style.transform = 'translateX(' + (-index * 100 / 3) + '%)';
  }
  function wrap() {
    if (index === size) { index = 0; render(false); }
  }
  function move(step) {
    clearTimeout(endTimer);
    wrap();
    if (!index && step < 0) { index = size; render(false); }
    void track.offsetWidth;
    index += step;
    render(!reduced);
    endTimer = setTimeout(wrap, reduced ? 0 : 410);
  }
  function restart() {
    clearInterval(timer);
    if (!reduced && !document.hidden) timer = setInterval(() => move(1), 3000);
  }
  carousel.querySelector('.anterior').addEventListener('click', () => { move(-1); restart(); });
  carousel.querySelector('.proximo').addEventListener('click', () => { move(1); restart(); });
  track.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; clearInterval(timer); }, {passive:true});
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(dx) > 35) move(dx > 0 ? -1 : 1);
    restart();
  }, {passive:true});
  track.addEventListener('touchcancel', restart);
  document.addEventListener('visibilitychange', restart);
  restart();
})();
