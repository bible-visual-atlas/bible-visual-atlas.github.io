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
    A: t('Stated directly by the passage.', '经文直接说明。'),
    B: t('Supported by external historical or geographic evidence.', '外部历史或地理证据支持。'),
    C: t('Reasonable inference from textual context.', '经文上下文合理推断。'),
    D: t('Interpretation, with tradition and sources to be documented.', '解释，需注明传统与出处。'),
    E: t('Visual decisions not prescribed by the text.', '经文未规定的艺术决定。')
  };
  return `<section id="method" aria-labelledby="method-title"><div class="eyebrow">EDITORIAL METHOD</div>
    <h2 id="method-title">${t('Editorial method', '创作方法')}</h2>
    <p class="method-intro">${t('Make Scripture visible, without losing its meaning.','让圣经变得可见，而不失去其原有内涵。')}</p>
    <p class="muted">${t('A repeatable Scripture-to-visual workflow, with explicit provenance and editorial review.','可复用的经文到视觉创作流程，明确来源与审核。')}</p>
    <h3 class="method-categories">${t('Evidence is not a ranking of belief','依据分类，不是信仰等级')}</h3>
    <dl class="method-list">${Object.entries(EVIDENCE).map(([id, label]) =>
      `<div class="evidence"><dt><span class="ev ${id}">${id}</span> ${p(label)}</dt><dd>${explanations[id]}</dd></div>`
    ).join('')}</dl></section>`;
}
