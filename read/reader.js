'use strict';
const get = id => document.getElementById(id);
const books = catalog.books;
let stored = 'zh';
try { stored = localStorage.getItem('bva-language') || 'zh'; } catch {}
const initialLanguage = new URLSearchParams(location.search).get('lang') || stored;
const option = (value, label) => new Option(label, value);
const fragment = (book, chapter, verse, lang) => '#' + [book, chapter, verse, lang].join('/');
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function render() {
  const [id, number, v, language] = location.hash.slice(1).split('/');
  const book = books.find(b => b.id === id) || books[0];
  const chapter = Math.min(book.chapters, Math.max(1, parseInt(number, 10) || 1));
  const verse = Math.max(1, parseInt(v, 10) || 1);
  const lang = (language || initialLanguage) === 'en' ? 'en' : 'zh';
  const zh = lang === 'zh';
  const text = (chinese, english) => zh ? chinese : english;
  const next = (id, ch, verse, lang) => { location.hash = fragment(id, ch, verse, lang); };
  const toggle = () => {
    const other = zh ? 'en' : 'zh';
    try { localStorage.setItem('bva-language', other); } catch {}
    next(book.id, chapter, verse, other);
  };
  AtlasNav.update('read', lang, toggle, fragment(book.id, chapter, verse, lang));
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  const ref = book[lang] + ' ' + chapter;
  document.title = ref + ' · Bible Visual Atlas';
  get('reference').textContent = ref;
  get('title').textContent = text('整本经文','Bible reader');
  get('intro').textContent = text('简体神版在 YouVersion 阅读，英文 ESV 2025 可在本页阅读。','Read the ESV 2025 here. The Simplified Chinese Shen edition opens on YouVersion.');
  get('bookLabel').textContent = text('书卷','Book');
  get('chapterLabel').textContent = text(book.id === 'PSA' ? '篇' : '章','Chapter');
  const groups = [books.slice(0,39),books.slice(39)].map((part,i) => {
    const group = document.createElement('optgroup');
    group.label = i ? text('新约','New Testament') : text('旧约','Old Testament');
    group.append(...part.map(b => option(b.id,b[lang])));
    return group;
  });
  get('book').replaceChildren(...groups);
  get('book').value = book.id;
  get('book').onchange = e => next(e.target.value,1,1,lang);
  get('chapter').replaceChildren(...Array.from({length:book.chapters},(_,i)=>option(i+1,i+1)));
  get('chapter').value = chapter;
  get('chapter').onchange = e => next(book.id,e.target.value,1,lang);
  const passage = book.id+'.'+chapter;
  const esvBook = book.id === 'PSA' ? 'Psalm' : book.en;
  const esvPath = esvBook.replaceAll(' ','+')+'+'+chapter;
  const chineseChapter = 'https://www.bible.com/zh-CN/bible/48/'+passage+'.CUNPSS-%E7%A5%9E';
  function link(label, url) {
    const a = element('a',label+' ↗'); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; return a;
  }
  const chinese = link(text('阅读简体神版','Read in Chinese · Simplified Shen'), chineseChapter);
  const versions = get('versions');
  const embedded = get('embedded');
  embedded.replaceChildren();
  if (zh) {
    const english = element('a','在本页读英文 ESV 2025');
    english.href = fragment(book.id, chapter, verse, 'en');
    versions.replaceChildren(chinese, english);
  } else {
    versions.replaceChildren(link('Read on ESV.org', 'https://www.esv.org/'+esvPath+'/'), chinese);
    const frame = document.createElement('iframe');
    const url = new URL('https://www.stepbible.org/');
    url.searchParams.set('q', 'version=ESV|reference='+book.osis+'.'+chapter);
    frame.src = url.href;
    frame.title = ref+' · English Standard Version 2025 · STEP Bible';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    embedded.append(element('p', 'English Standard Version · 2025 · STEP Bible'), frame);
  }
  if(verse>1){
    const specific = zh ? 'https://www.bible.com/zh-CN/bible/48/'+passage+'.'+verse+'.CUNPSS-%E7%A5%9E' : 'https://www.esv.org/'+esvPath+':'+verse+'/';
    get('versions').append(link(text('转到第 '+verse+' 节','Open verse '+verse), specific));
  }
  const guide = catalog.guides[passage] || [];
  get('guides').hidden = guide.length === 0;
  get('guideTitle').textContent = text('读过这章之后','After reading');
  get('studies').replaceChildren(...guide.filter(g=>g.art || g.question || g.quiet).map(g=>{
    const row = document.createElement('article');
    row.append(element('h3',g.title[lang]+' · '+chapter+':'+g.start));
    if(g.art) {
      const art=catalog.art[g.art],figure=document.createElement('figure'),image=document.createElement('img');
      image.src=art.src; image.alt=art.title[lang]; image.loading='lazy';
      const caption=document.createElement('figcaption');
      caption.append(element('strong',art.title[lang]),element('p',art.caption[lang]));
      figure.append(image,caption); row.append(figure);
    }
    if(g.question)row.append(element('strong',text('想一想','Reflect')),element('p',g.question[lang]));
    if(g.quiet)row.append(element('strong','Quiet Time'),element('p',g.quiet[lang]));
    return row;
  }));
}
window.addEventListener('hashchange', render);
render();
