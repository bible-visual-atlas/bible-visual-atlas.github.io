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
  if(book.id==='1SA'){
    const study=new URL('1samuel'+chapter+'.html',location.href);
    study.hash=fragment(book.id,chapter,verse,lang);
    location.replace(study.href);
    return;
  }
  if(book.id==='RUT'){
    const study=new URL('ruth'+chapter+'.html',location.href);
    study.hash=fragment('RUT',chapter,Math.min(verse,[22,23,18,22][chapter-1]),lang);
    location.replace(study.href);
    return;
  }
  if(book.id==='JHN' && chapter===20){
    const study=new URL('john20.html',location.href);
    study.hash=fragment('JHN',20,Math.min(verse,31),lang);
    location.replace(study.href);
    return;
  }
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
  get('intro').textContent = text('选择书卷与章节，或直接进入下方的图谱导读。','Choose a book and chapter or open an illustrated study below.');
  const ruth=get('ruth');
  ruth.href=fragment('RUT',1,1,lang);
  ruth.textContent=text('路得记 · 全卷四章','Ruth · All four chapters');
  const samuel=get('samuel');
  if(samuel){
    samuel.href=fragment('1SA',1,1,lang);
    samuel.textContent=text('撒母耳记上 · 全卷31章','1 Samuel · All 31 chapters');
  }
  const sample=get('sample');
  sample.href=fragment('JHN',20,1,lang);
  sample.textContent=text('约翰福音 20 · 视觉图谱样章','John 20 · Illustrated chapter study');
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
  const gateway=(edition,verseNumber)=>'https://www.biblegateway.com/passage/?'+new URLSearchParams({search:esvBook+' '+chapter+(verseNumber?':'+verseNumber:''),version:edition});
  const shen=(verseNumber)=>'https://www.bible.com/zh-CN/bible/48/'+passage+(verseNumber?'.'+verseNumber:'')+'.CUNPSS-%E7%A5%9E';
  const translations = [
    [text('简体和合本 · CUVS','Chinese Union Version · CUVS'), gateway('CUVS')],
    [text('新标点和合本 · 简体神版','Chinese Union Version with New Punctuation · Simplified Shen'), shen()],
    ['English Standard Version · 2025', 'https://www.esv.org/'+esvPath+'/']
  ];
  function link(label, url) {
    const a = element('a',label+' ↗'); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; return a;
  }
  get('versions').replaceChildren(...translations.map(([label,url])=>link(label,url)));
  if(verse>1){
    const specific = zh ? gateway('CUVS',verse) : 'https://www.esv.org/'+esvPath+':'+verse+'/';
    get('versions').append(link(text('转到第 '+verse+' 节','ESV · Verse '+verse), specific));
    if(zh)get('versions').append(link('简体神版对照 · 第 '+verse+' 节', shen(verse)));
  }
  if(typeof NIV!=='undefined')openNivChapter(book,chapter,verse,zh);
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
let readingRevision=0;
async function openNivChapter(book,chapter,verse,zh){
  const box=get('niv-chapter');
  const rev=++readingRevision;
  box.hidden=zh;
  box.replaceChildren();
  if(zh)return;
  const ref=book.id+'.'+chapter;
  box.innerHTML='<p class="niv-state" role="status">Opening NIV…</p>';
  try{
    const doc=await NIV.load(ref);
    if(rev!==readingRevision)return;
    const at=books.indexOf(book);
    const neighbor=step=>{
      const c=chapter+step;
      const target=c<1||c>book.chapters?books[at+step]:book;
      if(!target)return '';
      const n=target===book?c:step<0?target.chapters:1;
      return '<a href="'+fragment(target.id,n,1,'en')+'">'+(step<0?'← ':'')+target.en+' '+n+(step>0?' →':'')+'</a>';
    };
    box.innerHTML='<div class="niv-bar"><strong>NIV</strong><span>New International Version · '+NIV.attribution+'</span></div>'+
      NIV.render(doc,1,Infinity,'chapter')+NIV.credit(doc)+'<nav class="niv-next" aria-label="Chapter navigation">'+neighbor(-1)+neighbor(1)+'</nav>';
    NIV.view(doc);
    const select=n=>{
      box.querySelector('.marked')?.classList.remove('marked');
      const v=get('v'+n);if(!v)return;
      v.classList.add('marked');
      history.replaceState(null,'',fragment(book.id,chapter,n,'en'));
    };
    box.onclick=e=>{
      const b=e.target.closest('[data-niv-verse]');
      if(b)select(+b.dataset.nivVerse);
      if(e.target.closest('.niv-next a'))get('reference').scrollIntoView({block:'start'});
    };
    if(verse>1&&get('v'+verse)){select(verse);get('v'+verse).scrollIntoView({block:'start'});}
  }catch(e){
    if(rev!==readingRevision)return;
    box.innerHTML=NIV.error(e,ref);
    box.querySelector('[data-niv-retry]').onclick=()=>openNivChapter(book,chapter,verse,zh);
  }
}

window.addEventListener('hashchange', render);
render();
