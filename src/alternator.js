export function initAlternator() {
  const root = document.getElementById('inside-an-alternator');
  if (!root) return;
  const range = root.querySelector('#alternator-spread');
  const toggle = root.querySelector('#alternator-toggle');
  const stage = root.querySelector('.alt-stage');
  const labels = [...stage.querySelectorAll('.alt-notes')];
  const pieces = [...stage.querySelectorAll('.alt-piece')].map(element => ({
    element, closed: Number(element.dataset.closed), open: Number(element.dataset.open),
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const { element } of pieces) element.setAttribute('viewBox', '-200 -200 400 400');
  let observer;
  let frame;
  let value = 1;
  let target = 0;

  function draw(position) {
    value = position;
    const amount = Math.min(100, Math.max(0, Math.round(position * 100)));
    // The assembled part is seen closer. Move every piece along the same shaft.
    const zoom = 1 + .27 * (1 - position) ** 2;
    for (const { element, closed, open } of pieces) {
      const x = closed + position * (open - closed);
      element.style.transform = `translate(${x * zoom / 4 - 50}%, -50%) scale(${zoom})`;
    }
    const opacity = String(Math.max(0, Math.min(1, (position - .88) / .12)));
    for (const label of labels) label.style.opacity = opacity;
    range.value = String(amount);
    range.style.setProperty('--offset', amount + '%');
    range.setAttribute('aria-valuetext', amount === 100 ? 'Apart' : amount === 0 ? 'Together' : amount + '% apart');
  }
  function updateLabel(next = value >= .5 ? 0 : 1) {
    const caption = next ? 'Take it apart' : 'Put it back';
    target = next;
    if (toggle.textContent !== caption) toggle.textContent = caption;
  }
  function cancel() {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    stage.classList.remove('alt-moving');
    updateLabel();
  }
  function move(to) {
    cancel();
    const from = value;
    const started = performance.now();
    const duration = (to ? 1450 : 1040) * Math.sqrt(Math.abs(to - from));
    updateLabel(1 - to);
    if (reduced.matches || !duration) return draw(to);
    stage.classList.add('alt-moving');
    function animate(now) {
      const t = Math.max(0, (now - started) / duration);
      if (t >= 1) {
        stage.classList.remove('alt-moving');
        return draw(to);
      }
      // Ease away from the bench, then absorb the last fraction of travel.
      const ease = t * t * (3 - 2 * t);
      const settle = .025 * Math.sin(Math.PI * 3 * t) * t * (to ? 1 : .25);
      draw(from + (to - from) * (ease + settle));
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  root.querySelector('.alt-controls').hidden = false;
  range.addEventListener('pointerdown', cancel);
  range.addEventListener('focus', cancel);
  range.addEventListener('input', () => {
    cancel();
    draw(Number(range.value) / 100);
    updateLabel();
  });
  toggle.addEventListener('click', () => move(target));
  reduced.addEventListener('change', () => {
    cancel();
    draw(1);
    updateLabel();
  });

  if (!reduced.matches && 'IntersectionObserver' in window) {
    draw(0);
    updateLabel();
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= .45)) move(1);
    }, { threshold: .45 });
    observer.observe(stage);
  } else draw(1);
}
