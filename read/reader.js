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
  ++aoRev; ++readingRevision;
  if(['1SA','2SA','1KI','2KI'].includes(book.id)){
    const study=new URL(({'1SA':'1samuel','2SA':'2samuel','1KI':'1kings','2KI':'2kings'}[book.id])+chapter+'.html',location.href);
    if(lang==='zh' && new URLSearchParams(location.search).has('zh'))study.searchParams.set('zh',AtlasChinese.choice?'cmn_cuv':'cmn_cu1');
    study.hash=fragment(book.id,chapter,verse,lang);
    if(lang==='en' && typeof AtlasText!=='undefined')study.searchParams.set('edition',AtlasText.selected);
    location.replace(study.href);
    return;
  }
  if(book.id==='RUT'){
    const study=new URL('ruth'+chapter+'.html',location.href);
    if(lang==='zh' && new URLSearchParams(location.search).has('zh'))study.searchParams.set('zh',AtlasChinese.choice?'cmn_cuv':'cmn_cu1');
    study.hash=fragment('RUT',chapter,Math.min(verse,[22,23,18,22][chapter-1]),lang);
    if(lang==='en' && typeof AtlasText!=='undefined')study.searchParams.set('edition',AtlasText.selected);
    location.replace(study.href);
    return;
  }
  if(book.id==='JHN' && chapter===20){
    const study=new URL('john20.html',location.href);
    if(lang==='zh' && new URLSearchParams(location.search).has('zh'))study.searchParams.set('zh',AtlasChinese.choice?'cmn_cuv':'cmn_cu1');
    study.hash=fragment('JHN',20,Math.min(verse,31),lang);
    if(lang==='en' && typeof AtlasText!=='undefined')study.searchParams.set('edition',AtlasText.selected);
    location.replace(study.href);
    return;
  }
  const next = (id, ch, verse, lang) => { location.hash = fragment(id, ch, verse, lang); };
  const toggle = () => {
    const other = zh ? 'en' : 'zh';
    try { localStorage.setItem('bva-language', other); } catch {}
    next(book.id, chapter, Number(location.hash.split('/')[2])||verse, other);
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
  const second=get('samuel2');
  if(second){
    second.href=fragment('2SA',1,1,lang);
    second.textContent=text('撒母耳记下 · 全卷24章','2 Samuel · All 24 chapters');
  }
  const kings=get('kings');
  if(kings){
    kings.href=fragment('1KI',1,1,lang);
    kings.textContent=text('列王纪上 · 全卷22章','1 Kings · All 22 chapters');
  }
  const lower=get('lower');
  if(lower){
    lower.href=fragment('2KI',1,1,lang);
    lower.textContent=text('列王纪下 · 全卷25章','2 Kings · All 25 chapters');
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
  function link(label, url) {
    const a=element('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
  }
  function renderNotes(i){
    const panel=get('versions'), A=AtlasChinese;
    const expanded=panel.querySelector('details')?.open, refsOpen=panel.querySelector('.edition-more')?.open;
    const [title,label]=A.labels(lang,i);
    const notes=element('details','');notes.className='reader-sources';notes.lang=zh?A.locale(i):'en';
    const refs=element('details','');refs.className='edition-more';
    refs.append(element('summary',label));
    const links=element('div','');
    links.innerHTML=A.refs(book.id,chapter,lang,i);
    links.append(link('ESV 2025','https://www.esv.org/'+esvPath+'/'));
    refs.append(links);
    if(zh){
      notes.append(element('summary',title),element('p',A.description(i)),element('p',i?A.creation():'导读、思考题与 Quiet Time 由《圣经视觉图谱》编写。地图帮助辨认经文中的地点，配图旁注明创作方式或作品来源。'),refs);
      notes.open=!!expanded;refs.open=!!refsOpen;
      panel.replaceChildren(notes);
    }else panel.replaceChildren(refs);
  }
  renderNotes(AtlasChinese.choice);
  ordinary(book,chapter,verse,zh,renderNotes);
  if(typeof AtlasText!=='undefined')openEnglishChapter(book,chapter,verse,zh);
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
async function openEnglishChapter(book,chapter,verse,zh){
  const box=get('niv-chapter');
  const rev=++readingRevision;
  box.hidden=zh;
  box.replaceChildren();
  if(zh)return;
  const ref=book.id+'.'+chapter;
  const header='<div class="niv-bar">'+AtlasText.bar()+'</div>';
  box.innerHTML=header+'<p class="niv-state" role="status">Opening '+AtlasText.current.short+'…</p>';
  box.onclick=e=>{
    const option=e.target.closest('[data-edition]');
    if(option && option.dataset.edition!==AtlasText.selected){
      AtlasText.choose(option.dataset.edition);
      openEnglishChapter(book,chapter,Number(location.hash.split('/')[2])||verse,false);
      box.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    }
    const b=e.target.closest('[data-niv-verse]');
    if(b){
      const n=Number(b.dataset.nivVerse);
      box.querySelector('.marked')?.classList.remove('marked');
      get('v'+n)?.classList.add('marked');
      history.replaceState(null,'',fragment(book.id,chapter,n,'en'));
    }
    if(e.target.closest('.niv-next a'))get('reference').scrollIntoView({block:'start'});
  };
  try{
    const doc=await AtlasText.load(ref);
    if(rev!==readingRevision)return;
    const at=books.indexOf(book);
    const neighbor=step=>{
      const c=chapter+step;
      const target=c<1||c>book.chapters?books[at+step]:book;
      if(!target)return '';
      const n=target===book?c:step<0?target.chapters:1;
      return '<a href="'+fragment(target.id,n,1,'en')+'">'+(step<0?'← ':'')+target.en+' '+n+(step>0?' →':'')+'</a>';
    };
    box.innerHTML=header+
      AtlasText.render(doc,1,Infinity,'chapter')+AtlasText.credit(doc)+'<nav class="niv-next" aria-label="Chapter navigation">'+neighbor(-1)+neighbor(1)+'</nav>';
    AtlasText.view(doc);
    if(verse>1&&get('v'+verse)){get('v'+verse).classList.add('marked');get('v'+verse).scrollIntoView({block:'start'});}
  }catch(e){
    if(rev!==readingRevision)return;
    box.innerHTML=header+AtlasText.error(e,ref);
    box.querySelector('[data-niv-retry]').onclick=()=>openEnglishChapter(book,chapter,verse,zh);
  }
}

let aoRev=0;
async function ordinary(book,n,v,zh,renderNotes){
  const rev=++aoRev,box=get('ao-box'),A=AtlasChinese,id=book.id+'.'+n,idx=AtlasIndex;
  box.hidden=!zh;box.replaceChildren();
  if(!zh)return;
  const slot=books.indexOf(book);
  async function show(i){
    const serial=++request;
    const prev=box.querySelector('.ao-body')?.getBoundingClientRect().top;
    const want=Math.min(idx.books[book.id][2][n-1],Number(location.hash.split('/')[2])||v);
    renderNotes(i);
    box.innerHTML=A.bar(i)+A.status(book.id,n,i);
    let doc;
    try{doc=await A.load(book.id,n,i)}catch{
      if(rev===aoRev&&serial===request)box.innerHTML=A.bar(i)+A.status(book.id,n,i,true);
      return;
    }
    if(rev!==aoRev||serial!==request)return;
    A.select(i);
    const neighbors=[-1,1].map(step=>{
      const j=n+step,t=(j<1||j>book.chapters)?books[slot+step]:book;
      if(!t)return '';
      const ch=t===book?j:step<0?t.chapters:1;
      const name=idx.books[t.id][i]+' '+ch;
      return '<a href="'+fragment(t.id,ch,1,'zh')+'">'+(step<0?'← '+name:name+' →')+'</a>';
    }).join('');
    get('reference').textContent=idx.books[book.id][i]+' '+n;
    for(const opt of get('book').options)if(idx.books[opt.value])opt.textContent=idx.books[opt.value][i];
    document.title=get('reference').textContent+' · Bible Visual Atlas';
    box.innerHTML=A.bar(i)+'<div class="ao-body" lang="'+(i?'zh-Hant':'zh-Hans')+'">'+A.chapter(doc)+'</div>'+A.credit(doc)+'<nav class="ao-nav" aria-label="切换章节">'+neighbors+'</nav>';
    if(want>1){
      const mark=get('v'+A.anchor(id,want));
      const node=idx.notesOnly[id]?.[want]?mark.querySelector('.ao-note')||mark:mark;
      node?.classList.add('marked');node?.scrollIntoView({block:'center'});
    }else if(prev!==undefined)box.querySelector('.ao-toggle [aria-pressed=true]')?.focus({preventScroll:true});
  }
  let request=0;
  box.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.ao!==undefined){show(Number(b.dataset.ao));return}
    if(b.hasAttribute('data-ao-retry')){show(Number(box.querySelector('[aria-pressed=true]').dataset.ao));return}
    if(b.dataset.aoVerse){
      box.querySelector('.marked')?.classList.remove('marked');
      get('v'+b.dataset.aoVerse).classList.add('marked');
      history.replaceState(null,'',fragment(book.id,n,b.dataset.aoVerse,'zh'));
    }
  };
  await show(A.choice);
}

window.addEventListener('hashchange', render);
render();
