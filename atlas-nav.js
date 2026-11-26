/* Shared navigation for the public gallery and the Scripture reader. */
const AtlasNav = (() => {
  const root = new URL('./', document.currentScript.src);
  const sections = [
    ['home', '首页', 'Home'],
    ['read', '整本经文', 'Bible reader'],
    ['explore', '场景导览', 'Scene studies'],
    ['map', '地理图谱', 'Atlas'],
    ['assets', '视觉资产', 'Assets'],
    ['resources', '影视与资料', 'Films & sources']
  ];
  const nav = document.getElementById('nav');
  nav.innerHTML = `<a class="atlas-brand" href="${new URL('#home', root)}">
    <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="#c3a46b"/><path d="M8 13Q15 10 20 15Q25 10 32 13V28Q25 25 20 30Q15 25 8 28Z M20 15V30" fill="none" stroke="#ddc28e" stroke-width="1.5"/><path d="M20 5V9M20 32V35" stroke="#c3a46b"/></svg>
    <span><b>BIBLE VISUAL ATLAS</b><small></small></span></a>
    <div class="atlas-links"></div><button type="button" class="atlas-lang"></button>`;
  const brand = nav.querySelector('.atlas-brand');
  const languageButton = nav.querySelector('.atlas-lang');
  const links = sections.map(([key]) => {
    const link = document.createElement('a');
    link.dataset.section = key;
    nav.querySelector('.atlas-links').append(link);
    return link;
  });
  const header = document.getElementById('atlas-header');
  function measure() {
    document.documentElement.style.setProperty('--atlas-nav-height', header.offsetHeight + 'px');
  }
  new ResizeObserver(measure).observe(header);

  function readerHref(language) {
    const url = new URL('read/', root);
    url.searchParams.set('lang', language);
    return url.href;
  }
  function update(current, language, toggle, passage = '') {
    const zh = language === 'zh';
    nav.setAttribute('aria-label', zh ? '主导航' : 'Main navigation');
    brand.setAttribute('aria-label', zh ? '圣经视觉图谱首页' : 'Bible Visual Atlas home');
    brand.querySelector('small').textContent = zh ? '圣经视觉图谱' : 'FROM SCRIPTURE TO VISION';
    sections.forEach(([key, chinese, english], index) => {
      const link = links[index];
      if (current === key) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      link.textContent = zh ? chinese : english;
      link.href = key !== 'read' ? new URL('#' + key, root).href :
        passage ? new URL('read/' + passage, root).href : readerHref(language);
    });
    languageButton.textContent = zh ? 'EN / 中' : '中 / EN';
    languageButton.setAttribute('aria-label', zh ? '切换到英文 / Switch to English' : 'Switch to Chinese / 切换到中文');
    languageButton.onclick = toggle;
    measure();
  }
  return {readerHref, update};
})();
