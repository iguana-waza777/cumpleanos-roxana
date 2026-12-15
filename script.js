(() => {
  const traits = [
    {
      title: 'Inteligencia', label: 'INTELIGENCIA',
      quote: '«Una mente que no se conforma con cualquier respuesta».',
      description: 'No se trata únicamente de saber cosas, sino de tener criterio, cuestionar y saber defender una idea. Siempre has tenido esa capacidad de no conformarte fácilmente con cualquier argumento.',
      note: 'OBSERVACIÓN: PREGUNTAR TAMBIÉN ES PENSAR.', word: 'IDEA · CRITERIO · DUDA'
    },
    {
      title: 'Carácter', label: 'CARÁCTER',
      quote: '«La firmeza de quien sabe defender sus propias ideas».',
      description: 'Tienes una personalidad firme. Sabes lo que piensas, no siempre resulta sencillo hacerte cambiar de opinión y, precisamente por eso, conversar contigo puede ser bastante interesante.',
      note: 'OBSERVACIÓN: EL DEBATE PUEDE CONTINUAR.', word: 'POSTURA · CONVICCIÓN'
    },
    {
      title: 'Determinación', label: 'DETERMINACIÓN',
      quote: '«La constancia de quien se toma en serio sus objetivos».',
      description: 'Hay algo admirable en las personas que se toman en serio lo que hacen y persiguen sus objetivos con responsabilidad.',
      note: 'OBSERVACIÓN: EN CURSO, CON INTENCIÓN.', word: 'RUMBO · CONSTANCIA'
    },
    {
      title: 'Espontaneidad', label: 'ESPONTANEIDAD',
      quote: '«La capacidad de sorprender incluso cuando parece que ya nada puede sorprender».',
      description: 'Nunca ha sido fácil anticipar qué ocurrirá en una conversación contigo. A veces puedes sorprender con una ocurrencia, una respuesta o una reacción completamente inesperada.',
      note: 'OBSERVACIÓN: PRÓXIMO GIRO, IMPREVISIBLE.', word: 'GIRO INESPERADO'
    },
    {
      title: 'Esencia', label: 'ESENCIA',
      quote: '«Una manera particular de ser que no necesita parecerse a ninguna otra».',
      description: 'Entre debates, ocurrencias, pequeñas discusiones y momentos inesperados, tienes una forma muy particular de hacer que las interacciones no sean aburridas.',
      note: 'OBSERVACIÓN: UNA COMBINACIÓN PROPIA.', word: 'SIN REPETICIÓN'
    }
  ];

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = document.querySelector('.universe');
  const stage = document.querySelector('.orbit-stage');
  const nodes = [...document.querySelectorAll('.orbit-node')];
  const spokes = document.querySelector('.spoke-group');
  const svg = document.querySelector('.orbit-lines');
  const dots = document.querySelector('.trait-dots');
  const card = document.querySelector('.trait-card');
  const progressFill = document.querySelector('.trait-progress-line i');
  const progressText = document.querySelector('.trait-count');
  const musicButton = document.querySelector('.music-control');
  const music = document.querySelector('#soundtrack');
  const discover = document.querySelector('.discover');
  let selected = 0;
  let raf = 0;
  let visible = false;
  let lastFrame = 0;
  let orbitAngle = 0;
  let touchStartX = 0;
  let touchStartY = 0;

  const artWord = document.querySelector('.art-word');
  const title = document.querySelector('.trait-title');
  const quote = document.querySelector('.trait-quote');
  const description = document.querySelector('.trait-description');
  const note = document.querySelector('.trait-note');

  traits.forEach((trait, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Abrir ${trait.title}`);
    dot.addEventListener('click', () => showTrait(index));
    dots.append(dot);
  });

  function showTrait(index, direction = 1) {
    selected = (index + traits.length) % traits.length;
    const trait = traits[selected];
    card.classList.remove('is-leaving');
    card.className = `trait-card trait-${selected}`;
    card.style.animationName = direction < 0 ? 'card-enter-reverse' : 'card-enter';
    title.textContent = trait.title;
    quote.textContent = trait.quote;
    description.textContent = trait.description;
    note.textContent = trait.note;
    artWord.textContent = trait.word;
    document.querySelector('.art-index').textContent = `0${selected + 1} / 05`;
    document.querySelector('.piece-number').textContent = `0${selected + 1}`;
    progressText.textContent = `0${selected + 1} / 05`;
    progressFill.style.width = `${((selected + 1) / traits.length) * 100}%`;
    document.querySelectorAll('.trait-dots button').forEach((dot, i) => {
      if (i === selected) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    document.querySelector('.trait-prev').disabled = selected === 0;
    document.querySelector('.trait-next').innerHTML = selected === traits.length - 1
      ? '<span>IR A LA NOTA</span> →' : '<span>SIGUIENTE</span> →';
    nodes.forEach((node, i) => node.classList.toggle('is-selected', i === selected));
  }

  function openTraits(index) {
    showTrait(index);
    document.querySelector('#coleccion').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }
  nodes.forEach(node => node.addEventListener('click', () => openTraits(Number(node.dataset.trait))));
  document.querySelector('.trait-prev').addEventListener('click', () => showTrait(selected - 1, -1));
  document.querySelector('.trait-next').addEventListener('click', () => {
    if (selected === traits.length - 1) document.querySelector('#nota').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    else showTrait(selected + 1);
  });
  document.querySelector('.back-orbit').addEventListener('click', () => scene.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' }));

  card.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });
  card.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) showTrait(selected + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (!document.querySelector('#coleccion').matches(':hover') && document.activeElement.closest?.('.trait-scene') === null) return;
    if (event.key === 'ArrowRight') showTrait(selected + 1);
    if (event.key === 'ArrowLeft') showTrait(selected - 1, -1);
  });

  // Draw the five spokes and keep their endpoints paired to the slowly orbiting labels.
  const lines = traits.map(() => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    spokes.append(line);
    return line;
  });
  function placeOrbit() {
    const bounds = stage.getBoundingClientRect();
    const width = bounds.width;
    const height = bounds.height;
    const nodeWidth = nodes[0].getBoundingClientRect().width;
    const rx = Math.max(42, Math.min(width * .39, width / 2 - nodeWidth / 2 - 4));
    const ry = Math.max(48, Math.min(height * .34, height / 2 - 23));
    const cx = width / 2;
    const cy = height / 2;
    nodes.forEach((node, index) => {
      const angle = (-90 + index * 72 + orbitAngle) * Math.PI / 180;
      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle) * ry;
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      lines[index].setAttribute('x1', `${(cx / width) * 100}%`);
      lines[index].setAttribute('y1', `${(cy / height) * 100}%`);
      lines[index].setAttribute('x2', `${(x / width) * 100}%`);
      lines[index].setAttribute('y2', `${(y / height) * 100}%`);
    });
  }
  function stopOrbit() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function tick(time) {
    raf = 0;
    if (!visible || document.hidden || reduceMotion.matches) return;
    if (!lastFrame || time - lastFrame >= 48) {
      orbitAngle = (orbitAngle + .15) % 360;
      placeOrbit();
      lastFrame = time;
    }
    raf = requestAnimationFrame(tick);
  }
  function startOrbit() {
    placeOrbit();
    if (!reduceMotion.matches && !document.hidden && !raf) raf = requestAnimationFrame(tick);
  }
  const sceneObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    scene.classList.toggle('is-active', visible);
    if (visible) startOrbit(); else stopOrbit();
  }, { threshold: .25 });
  sceneObserver.observe(scene);
  new ResizeObserver(placeOrbit).observe(stage);
  document.addEventListener('visibilitychange', () => document.hidden ? stopOrbit() : visible && startOrbit());
  reduceMotion.addEventListener('change', () => reduceMotion.matches ? stopOrbit() : visible && startOrbit());
  window.addEventListener('resize', placeOrbit, { passive: true });
  showTrait(0);
  placeOrbit();

  // Try autoplay on entry; browser policy may defer audible playback until a gesture.
  const localTrack = 'musica/pista.mp3';
  music.src = localTrack;
  music.loop = true;
  let playPending = false;
  let userPausedMusic = false;
  function reflectMusicState(playing) {
    musicButton.setAttribute('aria-pressed', String(playing));
    musicButton.setAttribute('aria-label', playing ? 'Pausar música' : 'Activar música');
    musicButton.querySelector('.music-label').textContent = playing ? 'SONANDO' : 'MÚSICA';
    musicButton.querySelector('.music-icon').textContent = playing ? 'Ⅱ' : '♫';
    musicButton.classList.toggle('is-playing', playing);
    musicButton.classList.remove('is-blocked');
  }
  function startMusic() {
    if (!music.paused || playPending || userPausedMusic) return;
    playPending = true;
    Promise.resolve(music.play()).then(() => reflectMusicState(true)).catch(() => {
      musicButton.classList.add('is-blocked');
      musicButton.setAttribute('aria-label', 'Activar música');
      musicButton.querySelector('.music-label').textContent = 'TOCA PARA OÍR';
    }).finally(() => { playPending = false; });
  }
  startMusic();
  function startAfterGesture(event) {
    if (event.target.closest?.('.music-control')) return;
    startMusic();
    removeEventListener('pointerdown', startAfterGesture, true);
    removeEventListener('keydown', startAfterGesture, true);
  }
  addEventListener('pointerdown', startAfterGesture, true);
  addEventListener('keydown', startAfterGesture, true);
  musicButton.addEventListener('click', async () => {
    if (!music.paused) {
      userPausedMusic = true;
      music.pause();
      reflectMusicState(false);
    } else {
      userPausedMusic = false;
      startMusic();
    }
  });
  music.addEventListener('play', () => reflectMusicState(true));
  music.addEventListener('pause', () => reflectMusicState(false));
  music.addEventListener('ended', () => {
    music.currentTime = 0;
    startMusic();
  });
  music.addEventListener('error', () => {
    musicButton.setAttribute('aria-label', 'Pista local no disponible');
    musicButton.title = 'Añade una pista MP3 en musica/pista.mp3';
    musicButton.querySelector('.music-label').textContent = 'PISTA NO DISPONIBLE';
  });

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.querySelector('.progress-track span').style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    discover.classList.toggle('is-hidden', scrollY > innerHeight * .12);
  };
  addEventListener('scroll', updateScroll, { passive: true });
  addEventListener('resize', updateScroll, { passive: true });
  updateScroll();
})();
