const featuredScenes = ['ex-ark', 'ex-lamp', 'rev-throne', 'rev-creatures'];

function featuredSlide(id, index) {
  const scene = SCENES.find(item => item.id === id);
  return `<a class="study-slide" href="#scene/${id}" ${index ? 'inert' : ''}>
    <span class="study-image">${painting(scene)}</span>
    <span class="study-description">
      <span class="study-reference">${p(BOOKS[scene.book].title)} ${scene.range}</span>
      <span class="study-name">${p(scene.title)}</span>
      <span class="study-summary">${p(scene.desc)}</span>
      <span class="study-open">${t('Explore scene', '查看场景')} →</span>
    </span>
  </a>`;
}

function featuredSection() {
  return `<section id="featured" aria-labelledby="featured-title">
    <div class="section-head"><div><div class="eyebrow">FEATURED STUDIES</div>
      <h2 id="featured-title">${t('Selected visual scenes', '精选视觉场景')}</h2></div>
      <a class="btn" href="#explore/all">${t('All scenes', '全部场景')}</a></div>
    <atlas-carousel role="group" aria-labelledby="featured-title" aria-roledescription="${t('carousel', '轮播')}">
      <div class="study-track" id="featured-slides">${featuredScenes.map(featuredSlide).join('')}</div>
      <div class="study-controls">
        <button type="button" data-play aria-controls="featured-slides"></button>
        <div class="study-paging">
          <button type="button" data-step="-1" aria-controls="featured-slides" aria-label="${t('Previous scene', '上一幅')}">‹</button>
          <span class="study-position" aria-live="off">1 / ${featuredScenes.length}</span>
          <button type="button" data-step="1" aria-controls="featured-slides" aria-label="${t('Next scene', '下一幅')}">›</button>
        </div>
      </div>
    </atlas-carousel></section>`;
}

customElements.define('atlas-carousel', class extends HTMLElement {
  connectedCallback() {
    // Rendering the homepage supplies the children before the carousel is initialized.
    queueMicrotask(() => { if (this.isConnected) this.start(); });
  }

  start() {
    const track = this.querySelector('.study-track');
    const slides = [...track.children];
    const play = this.querySelector('[data-play]');
    const count = this.querySelector('.study-position');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !motion.matches, visible = false, hovering = false;
    let index = 0, timer, settle;
    const listeners = new AbortController();
    const options = {signal: listeners.signal};

    function select(i) {
      index = i;
      slides.forEach((slide, j) => { slide.inert = i !== j; });
      count.textContent = (i + 1) + ' / ' + slides.length;
    }
    function move(step) {
      const next = (index + step + slides.length) % slides.length;
      select(next);
      track.scrollTo({left: next * track.clientWidth, behavior: motion.matches ? 'instant' : 'smooth'});
    }
    function schedule() {
      clearInterval(timer);
      if (playing && visible && !hovering && !document.hidden) timer = setInterval(() => move(1), 6000);
      play.textContent = playing ? t('Pause', '暂停轮播') : t('Play', '播放轮播');
      count.setAttribute('aria-live', playing ? 'off' : 'polite');
    }
    function pause() { playing = false; schedule(); }
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }, {threshold: 0.2});
    observer.observe(track);
    play.addEventListener('click', () => { playing = !playing; schedule(); }, options);
    this.querySelectorAll('[data-step]').forEach(btn => {
      btn.addEventListener('click', () => { pause(); move(Number(btn.dataset.step)); }, options);
    });
    track.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') {hovering = true; schedule();} }, options);
    track.addEventListener('pointerleave', () => { hovering = false; schedule(); }, options);
    track.addEventListener('pointerdown', pause, options);
    track.addEventListener('focusin', pause, options);
    this.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault(); pause(); move(event.key === 'ArrowLeft' ? -1 : 1);
      if (track.contains(event.target)) slides[index].focus({preventScroll:true});
    }, options);
    track.addEventListener('scroll', () => {
      clearTimeout(settle);
      settle = setTimeout(() => select(Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)))), 120);
    }, {...options, passive:true});
    document.addEventListener('visibilitychange', schedule, options);
    motion.addEventListener('change', () => { if (motion.matches) pause(); }, options);
    this.cleanup = () => { clearInterval(timer); clearTimeout(settle); observer.disconnect(); listeners.abort(); };
    schedule();
  }

  disconnectedCallback() { this.cleanup?.(); }
});

function editorialMethod() {
  const explanations = {
    A: t('Read the passage in context. For a narrative, an instruction or a vision, record the actions, numbers and positions the text gives, together with their verses.',
      '先读完整段落，辨明叙事、指示或异象。把经文明说的动作、数量和位置逐一标上节号，作为校图的起点。'),
    B: t('Check maps and historical sources when drawing a setting or an object. Record the source and mark any disputed location.',
      '描绘地貌、建筑和器物时，查考地图与历史资料，记下出处。地点若有多种说法，就在图注中标明。'),
    C: t('Use surrounding verses to infer how figures or objects relate. Record the verses behind each inference and check that the arrangement holds across scenes.',
      '从前后经节推敲人物、器物的相对位置。记下推断所据的经节，再用相邻场景复核空间关系。'),
    D: t('Identify the tradition and source behind a symbolic reading. Invite a second reader to review the interpretation and record points of disagreement.',
      '说明象征意象采用哪一种解读，并列出相应传统与出处。请另一位读者复核，把不同意见记入审阅记录。'),
    E: t('Choose colour, light and framing where the text leaves room. Keep versioned references for recurring figures and objects, then compare each finished painting with the passage and record corrections.',
      '经文留白处的色彩、光线和取景由画者决定。给反复出现的人物、器物留存造型、比例与版本；完成画作后对照经文审图，记下修订。')
  };
  return `<section id="method" aria-labelledby="method-title"><div class="eyebrow">EDITORIAL METHOD</div>
    <h2 id="method-title">${t('Editorial method', '创作方法')}</h2>
    <p class="method-intro">${t('What comes from the passage, and what does the artist bring to it? We use five labels when making and reviewing a painting.', '画里的细节从哪里来？我们用以下五类标记记录创作依据，也用它们逐项审图。')}</p>
    <dl class="method-list">${Object.entries(EVIDENCE).map(([id, label]) =>
      `<div class="evidence"><dt><span class="ev ${id}">${id}</span> ${p(label)}</dt><dd>${explanations[id]}</dd></div>`
    ).join('')}</dl></section>`;
}
