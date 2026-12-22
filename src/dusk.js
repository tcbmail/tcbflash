// The photograph recedes into the illustrated sign at the same position.
// All the text and both pictures are available before the controls are attached.
export function initDusk() {
  const chapter = document.querySelector('#seventeen-years-later');
  if (!chapter || !('IntersectionObserver' in window)) return;
  const film = chapter.querySelector('[data-courtyard]');
  const choices = film.querySelector('.dusk-choices');
  const buttons = [...choices.querySelectorAll('[data-year]')];
  const painting = film.querySelector('.dusk-paint img');
  const archive = film.querySelector('.dusk-archive');
  const rooms = chapter.querySelector('[data-nights]');
  const replay = rooms.querySelector('[data-relight]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cue, end, lightCue, selected = false;
  const labels = {
    2009: 'Ben’s photograph · Bay St. Louis, 2009',
    2026: 'Architectural illustration · 2026',
  };

  function scene(year) {
    film.dataset.scene = year;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.year === year));
    film.querySelector('.dusk-attribution').textContent = labels[year];
  }
  function lights() {
    clearTimeout(lightCue);
    clearTimeout(end);
    rooms.dataset.state = 'waiting';
    if (reduced.matches) {
      rooms.dataset.state = 'lit';
      return;
    }
    // Restart even on a second click before the last light has come on.
    void rooms.offsetWidth;
    rooms.dataset.state = 'lighting';
    end = setTimeout(() => { rooms.dataset.state = 'lit'; }, 7100);
  }

  scene('2009');
  choices.hidden = false;
  const camera = new IntersectionObserver(async ([entry]) => {
    clearTimeout(cue);
    if (!entry.isIntersecting || entry.intersectionRatio < .48 || selected || reduced.matches) return;
    try {
      await Promise.all([archive.decode(), painting.decode(), film.querySelector('.dusk-monument img').decode()]);
    } catch { return; }
    if (selected || reduced.matches) return;
    cue = setTimeout(() => {
      const rect = film.getBoundingClientRect();
      if (selected || reduced.matches || rect.bottom < rect.height * .4 || rect.top > innerHeight * .6) return;
      scene('2026');
      camera.disconnect();
    }, 3000);
  }, {threshold: [.48]});
  camera.observe(film);
  for (const button of buttons) {
    button.addEventListener('click', () => {
      selected = true;
      clearTimeout(cue);
      camera.disconnect();
      scene(button.dataset.year);
    });
  }

  const evening = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < .32) return;
    evening.disconnect();
    // On a tall phone both scenes can enter the frame together. Give the
    // photograph its own beat. Readers who scroll straight down needn't wait.
    const frame = film.getBoundingClientRect();
    if (!selected && film.dataset.scene === '2009' && frame.bottom > frame.height * .5) {
      lightCue = setTimeout(lights, 4800);
    } else lights();
  }, {threshold: .32});
  function motion() {
    clearTimeout(cue);
    clearTimeout(end);
    clearTimeout(lightCue);
    evening.disconnect();
    replay.hidden = reduced.matches;
    if (reduced.matches) rooms.dataset.state = 'lit';
    else {
      rooms.dataset.state = 'waiting';
      evening.observe(rooms.querySelector('.window-field'));
    }
  }
  replay.addEventListener('click', () => { evening.disconnect(); lights(); });
  reduced.addEventListener('change', motion);
  motion();
}
