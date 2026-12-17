// The public study contains the guide and the art. Licensed text is a separate edition input.
function referenceBlock(book,chapter,first,last,primary){
  const v=first+(last===first?'':'-'+last);
  const href=ao.compare(book,chapter,ao.choice,v);
  return '<p class="edition-reference">'+externalLink(href,ao.pubNames[ao.choice])+'</p>';
}
function updatePublisherStudy(){
  const readNav=document.querySelector('#nav [data-section="read"]');
  if(readNav)readNav.href=AtlasNav.readerHref(lang);
  const controls=el('localText');
  if(!controls)return;
  controls.hidden=lang!=='zh';
}

function bookHref(ch,v=1){
  return 'ruth'+ch+'.html#RUT/'+ch+'/'+v+'/'+lang;
}
function drawBookNavigation(){
  const chapters=el('bookChapters');
  chapters.setAttribute('aria-label',t('选择章节','Choose a chapter'));
  chapters.innerHTML=[1,2,3,4].map(ch=>'<a href="'+bookHref(ch)+'" '+(ch===meta.chapter?'aria-current="page"':'')+'>'+t('第 '+ch+' 章','Ch. '+ch)+'</a>').join('');
  el('contentsTitle').textContent=t('本章目录','Chapter contents');
  for(const [i,link] of [...el('parts').querySelectorAll('a')].entries()){
    const part=passages[i];
    link.textContent=ref(part.start,part.end);
    const label=(lang==='zh'?headings:Array.from(chapterDoc?.titles||[])).find(([v])=>v===part.start);
    if(label){
      const heading=document.createElement('h3');
      heading.textContent=label[1];
      link.before(heading);
    }
  }
  if(lang==='zh'){
    const from=passage().start;
    const section=headings.filter(([v])=>v<=from).at(-1);
    if(section&&section[0]!==from){
      const note=document.createElement('p');
      note.className='section-continuation';note.style.cssText='font:500 1.05rem/1.6 var(--serif);margin:.75rem 0;color:#735222';
      note.textContent=section[1]+(ao.choice?'（續）':'（续）');
      el('verses').prepend(note);
    }
  }
  const turns=el('turns');
  if(!partIndex&&meta.chapter>1)turns.insertAdjacentHTML('afterbegin','<a class="previous" href="'+bookHref(meta.chapter-1,meta.chapter===2?19:meta.chapter===3?17:14)+'">'+t('← 上一章末段','← Previous chapter')+'</a>');
  if(partIndex===passages.length-1){
    const next=turns.querySelector('.forward');
    next.removeAttribute('data-part');
    const ch=meta.chapter===4?1:meta.chapter+1;
    next.href=bookHref(ch);
    next.textContent=ch===1?t('读完全卷 · 回到第 1 章','End of Ruth · Return to chapter 1'):t('继续读第 '+ch+' 章 →','Continue to chapter '+ch+' →');
  }
}
function bookFigure(figure){
  if(figure.kind==='family'){
    const names=t(['法勒斯','希斯仑','兰','亚米拿达','拿顺','撒门','波阿斯','俄备得','耶西','大卫'],['Perez','Hezron','Ram','Amminadab','Nahshon','Salmon','Boaz','Obed','Jesse','David']);
    return '<figure id="family" data-anchor class="atlas-inset"><figcaption><small class="overline">4:18–22</small><h3>'+t('法勒斯的后代','The descendants of Perez')+'</h3></figcaption><ol class="lineage">'+names.map(n=>'<li>'+n+'</li>').join('')+'</ol><p>'+t('按经文顺序，每个名字接着上一位所生的儿子。第17节先点出其中最后三代。','Each name follows the father named immediately before it. Verse 17 has already introduced the last three generations.')+'</p><a href="'+bookHref(1,19)+'">'+t('回读 1:19–22 · 拿俄米抵达伯利恒','Revisit 1:19–22 · Naomi arrives in Bethlehem')+'</a></figure>';
  }
  const labels=t(['犹大','伯利恒','死海','摩押','位置示意图。摩押是死海以东的地区；经文没有指明一家人住在哪座城，也没有交代归途。'],['Judah','Bethlehem','Dead Sea','Moab','Schematic map. Moab lies east of the Dead Sea. The book gives neither the family’s town in Moab nor their route.']);
  const v=figure.afterVerse;
  const title=v===2?t('从伯利恒到摩押','From Bethlehem to Moab'):t('从摩押回伯利恒','From Moab to Bethlehem');
  return '<figure id="moab-map" data-anchor class="atlas-inset"><figcaption><small class="overline">1:'+v+'</small><h3>'+title+'</h3></figcaption><svg role="img" aria-label="'+title+'" viewBox="0 0 540 210"><rect width="540" height="210" rx="5" fill="#eae1c9"/><path d="M287 0 Q296 13 287 29 T289 54" stroke="#9cbfc1" fill="none" stroke-width="3"/><path d="M283 48 Q298 42 306 55 Q309 70 301 96 L291 123 Q280 148 275 177 Q270 193 263 189 Q260 181 263 160 L269 134 Q264 119 271 104 Q278 81 279 60Z" fill="#88acb3"/><g text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#66583d"><text x="141" y="127">'+labels[0]+'</text><text x="405" y="134">'+labels[3]+'</text></g><circle cx="165" cy="58" r="5" fill="#765024"/><text x="153" y="54" text-anchor="end" font-size="18" fill="#293c3d">'+labels[1]+'</text><text x="315" y="92" font-size="14" fill="#395f68">'+labels[2]+'</text><path d="M493 48 V24 M488 31 L493 23 L498 31" fill="none" stroke="#675e49"/><text x="493" y="17" text-anchor="middle" font-size="12">N</text></svg><p>'+labels[4]+'</p><div class="anchor-links">'+verseButton(v,t('回读 1:','Reread 1:')+v)+'</div></figure>';
}



// Render each edition's own print blocks, keeping every note in its source text run.
function publisherPassage(blocks, from, to, headings=[], primary=false) {
  const pending = new Map(headings.filter(([v]) => v >= from && v <= to));
  const headingFor = v => {
    if (!pending.has(v)) return '';
    const title = pending.get(v);
    pending.delete(v);
    const h = document.createElement('h3');
    h.className = 'comparison-heading';
    h.textContent = title;
    return h.outerHTML;
  };
  let result = '';
  for (const [kind, runs] of blocks) {
    const inRange = runs.filter(([v]) => v >= from && v <= to);
    if (!inRange.length) continue;
    let content = '';
    const block = () => {
      if (content || kind === 'b') result += '<div class="ed-block ed-block-'+kind+'">'+content+'</div>';
      content = '';
    };
    for (const [v, html, label] of inRange) {
      // Book titles precede the first section heading.
      if (!['mt','mt2','mt3','ms'].includes(kind) && pending.has(v)) {
        if (content) block();
        result += headingFor(v);
      }
      if (!label) {
        content += html;
        continue;
      }
      content += '<span class="verse" data-v="'+v+'"'+(primary?' id="v'+v+'" tabindex="-1"':'')+'><sup>'+label+'</sup><span class="verse-text">'+html+'</span></span>';
    }
    block();
  }
  return result;
}
function comparisonURL(book, chapter) {
  return ao.compare(book,chapter);
}

'use strict';
const {meta, passages:defaultPassages, englishPassages, editionInfo, scripture, paintings, coast, lines, layout, headings} = JSON.parse(document.getElementById('chapter-data').textContent);
let passages=defaultPassages;
const el = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let verse = 1, lang = 'zh', partIndex = 0, route = meta.initialStop, returnPoint = null;
let saveFrame = 0, pinnedVerse = null, quietVerse = null;
const pick = pair => pair[lang === 'zh' ? 0 : 1];
const t = (zh,en) => pick([zh,en]);
const passage = () => passages[partIndex];
const hashFor = (v,l=lang) => '#'+meta.book+'/'+meta.chapter+'/'+v+'/'+l;
const ref = (a,b=a) => meta.chapter+':'+a+(b===a?'':'–'+b);
const range = r => ref(...r);
const verseLabel = v => t('第 '+ao.range(volumeId,v)+' 节','Verse '+v);
const topEdge = () => el('atlas-header').getBoundingClientRect().height+16;
function parseHash(){
  const [book,ch,v,l] = location.hash.slice(1).split('/');
  if(book!==meta.book || Number(ch)!==meta.chapter || !/^\d+$/.test(v||'') || !['zh','en'].includes(l))return [1,meta.defaultLanguage||'zh'];
  return [Math.max(1,Math.min(meta.length,Number(v))),l];
}
function setPassage(v,l){
  passages=l==='en'&&englishPassages?englishPassages:defaultPassages;
  verse=v;lang=l;partIndex=passages.findIndex(p=>v>=p.start && v<=p.end);
}
function addReadingNotes(container){
  for(const note of meta.readingNotes||[]){
    if(lang!==note.lang)continue;
    const words=container.querySelectorAll('[data-v="'+note.verse+'"] .ed-pn');
    const word=[...words].find(n=>n.textContent.trim()===note.word);
    if(!word || word.nextElementSibling?.hasAttribute('data-editorial-note'))continue;
    const aside=document.createElement('small');
    aside.className='ed-note';aside.dataset.editorialNote='';aside.setAttribute('role','note');aside.textContent=note.text;
    word.after(aside);
  }
}
function externalLink(url,label,style=''){
  return '<a class="'+style+'" href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(label)+' <span aria-hidden="true">↗</span></a>';
}
function headingFor(part){
  if(useEnglish())return chapterDoc?.titles.get(part.start)||'';
  if(part.editionHeading)return pick(part.editionHeading);
  if(!headings.length && part.title)return pick(part.title);
  return lang==='zh'?headings.find(([v])=>v===part.start)?.[1]||'':'';
}
function artType(a){
  if(a.kind==='historical-reproduction' && a.medium==='monotype')return t('馆藏彩色版画 · 数字复制','Museum colour print · Digital reproduction');
  if(a.kind==='historical-reproduction' && a.medium==='etching')return t('馆藏蚀刻版画 · 高清复制','Museum etching · Digital reproduction');
  if(a.kind==='historical-reproduction' && a.medium==='engraving')return t('馆藏版画 · 高清复制','Museum engraving · Digital reproduction');
  if(a.kind==='historical-reproduction')return t('馆藏名画 · 高清复制','Historical painting · Digital reproduction');
  if(a.kind==='ai-original')return t('图谱原创 · AI 辅助绘画','Atlas original · AI-assisted illustration');
  return t('原创画作','Original painting');
}
function artNotes(a){
  const credit=a.byline?'<p class="art-credit">'+escapeHTML(pick(a.byline))+'</p>':'';
  const links=a.links?'<div class="art-sources">'+a.links.map(([url,zh,en])=>externalLink(url,t(zh,en))).join('')+'</div>':'';
  return credit+'<p>'+escapeHTML(pick(a.caption))+'</p>'+links;
}
function verseButton(v,label){
  return '<button type="button" class="jump" data-jump="'+v+'">'+escapeHTML(label||verseLabel(v))+' ↗</button>';
}
function jumpList(refs){return '<div class="anchor-links">'+refs.map(v=>verseButton(v)).join('')+'</div>';}
function personButton(person){
  return '<button type="button" class="jump" id="person" data-open="person">'+t('人物对读 · ','Read about ')+escapeHTML(pick(person.name))+'</button>';
}
function imageBlock(group,index){
  const a=group.plates[0], id='painting-'+index;
  const label=group.label?pick(group.label):t('放大画作','Enlarge painting');
  const open='type="button" data-open="art" data-group="'+index+'"';
  if(group.compact){
    return '<div id="'+id+'" data-anchor class="plate-invitation"><button '+open+'>'+escapeHTML(label)+' <span aria-hidden="true">↗</span></button></div>';
  }
  const person=passage().person;
  const personLink=person && person.verse===group.afterVerse ? personButton(person) : '';
  return '<figure class="art" id="'+id+'" data-anchor><button '+open+' class="art-image" aria-label="'+escapeHTML(label)+'"><img width="'+a.size[0]+'" height="'+a.size[1]+'" alt="'+escapeHTML(pick(a.alt))+'" src="'+paintings[a.id]+'"><span>'+escapeHTML(label)+' ⤢</span></button><figcaption><div class="overline">'+artType(a)+' · '+range(a.ref)+'</div><h3>'+escapeHTML(pick(a.title))+'</h3>'+artNotes(a)+'<div class="anchor-links">'+verseButton(a.ref[0],t('回读','Reread')+' '+range(a.ref))+personLink+'</div></figcaption></figure>';
}
function chapterText(from,to,primary=false){
  if(useEnglish())return englishChapter(from,to,primary);
  if(lang==='zh')from=ao.anchor(volumeId,from);
  if(lang==='en')return '<p role="alert">The reader could not load. Please reload the page.</p>';
  if(meta.publisherStudy && !layout[lang]?.length){
    return referenceBlock(meta.book,meta.chapter,from,to,primary);
  }
  const titles=lang==='zh' || meta.publisherStudy ? (meta.publisherStudy?passages.map(p=>[p.start,headingFor(p)]).filter(([,title])=>title):headings) : [];
  return publisherPassage(layout[lang],from,to,titles,primary);
}
function verseTarget(v){
  if(lang==='zh')v=ao.anchor(volumeId,v);
  return el('v'+v)||[...el('verses').querySelectorAll('[data-range-start]')].find(node=>
    Number(node.dataset.rangeStart)<=v && v<=Number(node.dataset.rangeEnd))||el('reading');
}
function illustratedPassage(p){
  const plates=p.illustrations||[];
  let from=p.start,html='';
  const placements=[];
  plates.forEach((group,index)=>{
    if(group.afterVerse!=null)placements.push([group.afterVerse,imageBlock(group,index)]);
  });
  if(p.person && !plates.some(group=>!group.compact && group.afterVerse===p.person.verse)){
    placements.push([p.person.verse,'<div class="anchor-links">'+personButton(p.person)+'</div>']);
  }
  if(p.studyFigure)placements.push([p.studyFigure.afterVerse,bookFigure(p.studyFigure)]);
  for(const stop of p.mapStops||[]){
    placements.push([stop.verse,routeBlock(stop)]);
  }
  for(const [at,insert] of placements.sort((a,b)=>a[0]-b[0])){
    if(from<=at)html+=chapterText(from,at,true);
    html+=insert;
    from=at+1;
  }
  if(from<=p.end)html+=chapterText(from,p.end,true);
  return html;
}
function studies(){
  const p=passage(), q=p.question;
  const observations=p.observations?'<section id="observations" data-anchor class="observations'+(p.parallelReadings?' parallel-readings':'')+'"><h3>'+pick(p.observationsTitle)+'</h3>'+p.observations.map(o=>'<div class="observation"><h4>'+escapeHTML(pick(o.title))+'</h4><p>'+escapeHTML(pick(o.body))+'</p>'+(o.verses?jumpList(o.verses):verseButton(o.ref[0],t('回读','Reread')+' '+range(o.ref)))+'</div>').join('')+'</section>':'';
  const question=q?'<details id="question" class="study" data-anchor><summary><small>'+t('想一想','Reflect')+'</small>'+escapeHTML(pick(q.title))+'</summary><p>'+escapeHTML(pick(q.body))+'</p>'+jumpList(q.refs)+'</details>':'';
  const content=(p.route&&!p.mapStops?.length?routeBlock():'')+(p.illustrations||[]).map((group,i)=>group.afterVerse==null?imageBlock(group,i):'').join('')+observations+question+(p.quiet?'<button class="quiet" type="button" id="quiet" data-anchor data-open="quiet"><small>Quiet Time</small><strong>'+escapeHTML(pick(p.quiet.title))+'</strong><b aria-hidden="true">→</b></button>':'');
  el('after').hidden=!content;
  el('after').innerHTML=content?'<h2 class="after-head">'+t('读过这段经文之后',lines?'After the psalm':'After the passage')+'</h2>'+content:'';
  if(p.route)drawRoute();
}
function draw(){
  const revision=++requestRevision;
  const p=passage(), chapter=pick(meta.title);
  document.title=chapter+' · Bible Visual Atlas';document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  AtlasNav.update('read',lang,switchLanguage,hashFor(verse));
  el('bookContext').textContent=pick(meta.context);
  el('chapterTitle').textContent=chapter;
  el('chapterLead').textContent=t('图谱导读 · ','Atlas reading guide · ')+pick(meta.lead);
  const compare=el('editionCompare');if(compare){compare.hidden=lang!=='zh';compare.href=comparisonURL(meta.book,meta.chapter);}
  el('edition').innerHTML='<span>'+escapeHTML(pick(editionInfo.editions))+'</span><span>'+t((lines?'全篇 ':'全章 ')+meta.length+' 节',meta.length+' verses')+'</span>';
  el('skip').textContent=t('跳到本段经文','Skip to the passage');el('contentsTitle').textContent=t('本章段落','Passages');
  const single=passages.length===1;
  document.body.classList.toggle('continuous',single);
  document.querySelector('.contents').hidden=single;
  el('turns').hidden=single;
  document.querySelector('.pass-head').hidden=single;
  el('wholePoem').hidden=!lines||single;
  if(lines)el('wholePoem').textContent=t('连读全诗','Read the whole psalm');
  document.body.classList.toggle('poetry',!!lines);
  el('parts').innerHTML=passages.map((part,i)=>'<li><a href="'+hashFor(part.start)+'" data-part="'+i+'" '+(i===partIndex?'aria-current="location"':'')+'><small>'+ref(part.start,part.end)+'</small><strong>'+escapeHTML(headingFor(part))+'</strong></a></li>').join('');
  el('ref').textContent=ref(p.start,p.end);
  el('count').textContent=t('第 '+(partIndex+1)+' 段，共 '+passages.length+' 段','Passage '+(partIndex+1)+' of '+passages.length);
  el('verses').innerHTML=useEnglish()&&!chapterDoc?englishPending(p):illustratedPassage(p);
  addReadingNotes(el('verses'));
  if(p.quiet?.chosenPrompt&&!useEnglish()){
    for(const mark of el('verses').querySelectorAll('.verse > sup')){
      const v=mark.parentElement.dataset.v;
      const button=document.createElement('button');
      button.type='button';button.dataset.quietVerse=v;button.textContent=mark.textContent;
      button.setAttribute('aria-label',t('默想第 '+v+' 节','Meditate on verse '+v));
      mark.replaceChildren(button);
    }
    const hint=document.createElement('span');
    hint.textContent=t('轻点节号可进入默想','Select a verse number for Quiet Time');
    el('edition').append(hint);
  }

  if(meta.publisherStudy)updatePublisherStudy();
  if(useEnglish()&&!chapterDoc){el('after').hidden=true;el('after').replaceChildren();}
  else studies();
  el('turns').setAttribute('aria-label',t('段落翻页','Passage navigation'));
  const turn=(i,label,cls)=>'<a class="'+cls+'" data-part="'+i+'" href="'+hashFor(passages[i].start)+'">'+label+'</a>';
  el('turns').innerHTML=(partIndex?turn(partIndex-1,t('← 上一段','← Previous passage'),'previous'):'')+(partIndex<passages.length-1?turn(partIndex+1,t('下一段 →','Next passage →'),'forward'):turn(0,t(lines?'回到本篇开头 ↑':'回到本章开头 ↑','Return to the beginning ↑'),'forward'));
  if(meta.bookLength)drawBookNavigation();
  const [heading,refTitle]=ao.labels(lang);
  const isTrad=lang==='zh'&&ao.choice===1;
  const sources=meta.sources.map(([url,zh,en])=>externalLink(url,t(zh,en))).join('');
  const wrap=el('sources');
  const wasExpanded=wrap.querySelector('.edition-more')?.open;
  wrap.lang=lang==='zh'?ao.locale(ao.choice):'en';
  el('sourcesTitle').textContent=heading;
  const chineseLinks=ao.refs(meta.book,meta.chapter,lang);
  const editions=lang==='zh'?ao.description():
    'English text and notes are provided by API.Bible. The Atlas pairs each passage with illustrations and reflections.';
  const artLine=isTrad?(editionInfo.artCreditTrad||ao.creation()):pick(editionInfo.artCredit);
  el('sourcesContent').innerHTML='<p class="edition-line">'+escapeHTML(editions)+'</p><p>'+escapeHTML(artLine)+'</p>'+
    '<details class="edition-more"'+(wasExpanded?' open':'')+'><summary>'+refTitle+'</summary><div>'+chineseLinks+sources+'</div></details>'+
    (lang==='en'&&editionInfo.copyright?'<small class="edition-copyright" lang="en">'+escapeHTML(editionInfo.copyright)+'</small>':'');
  editionBar();chineseView();
  if(useEnglish()&&!chapterDoc&&!chapterError)requestText(revision);
  updateReturn();
}
function personPanel(person){
  el('panelType').textContent=t('人物对读','Character study')+' · '+(useEnglish()?AtlasText.current.short:pick(editionInfo.editions));
  el('panelTitle').textContent=pick(person.name);
  el('panelContent').innerHTML=person.readings.map((r,i)=>
    '<section class="related-reading"><h3>'+escapeHTML(pick(r.label))+'</h3>'+
    (useEnglish()?'<div data-related="'+i+'">Opening passage…</div>':r.layout?publisherPassage(r.layout[lang],r.from,r.to):referenceBlock(r.book,r.chapter,r.from,r.to,false))+'<p class="reading-guide">'+escapeHTML(pick(r.guide))+'</p></section>'
  ).join('')+'<button type="button" class="panel-action" data-person-return="'+person.verse+'">'+
    t('回到正文','Resume reading')+' · '+ref(person.verse)+'</button>';
  if(useEnglish())relatedEnglish(person);
}
function quietPanel(p,whole){
  const q=p.quiet;
  const englishStudy=useEnglish();
  const canChoose=englishStudy||q.chosenPrompt;
  const selected=!whole && canChoose && Number.isInteger(quietVerse)&&quietVerse>=p.start&&quietVerse<=p.end;
  const [from,to]=whole?[1,meta.length]:selected?[quietVerse,quietVerse]:q.ref;
  el('panelTitle').textContent=whole?pick(meta.title):pick(q.title);
  el('panelType').textContent=whole?t('连读全诗','Read the whole psalm'):'Quiet Time · '+ref(from,to);
  let picker='';
  if(!whole && canChoose){
    const options=englishStudy?Array.from({length:p.end-p.start+1},(_,i)=>[p.start+i]):scripture[lang];
    const choices=options.filter(([v])=>+v>=p.start&&+v<=p.end)
      .map(([v])=>'<option value="'+v+'"'+(+v===quietVerse?' selected':'')+'>'+verseLabel(v)+'</option>').join('');
    picker='<label class="verse-choice">'+t('默想经节','Verse for Quiet Time')+
      '<select id="quietChoice"><option value="">'+t('建议 · ','Suggested · ')+range(q.ref)+'</option>'+choices+'</select></label>';
  }
  el('panelContent').innerHTML=picker+chapterText(from,to)+(whole?'':'<p class="quiet-invitation">'+
    escapeHTML(pick(selected?(q.chosenPrompt||['','Reread this verse slowly. What word or action would you like to carry into prayer?']):q.body))+'</p><button class="panel-action" type="button" data-quiet-jump="'+from+'">'+t('回到正文','Return to the text')+' · '+verseLabel(from)+'</button>');
  if(useEnglish()&&chapterDoc){el('panelContent').insertAdjacentHTML('beforeend',AtlasText.credit(chapterDoc));AtlasText.view(chapterDoc);}
}
function openPanel(kind,groupIndex=0,plateId){
  const p=passage(), dialog=el('panel'), isArt=kind==='art', whole=kind==='poem';
  dialog.classList.toggle('art-panel',isArt);
  el('closePanel').textContent=t('关闭','Close');
  if(isArt){
    const group=p.illustrations[groupIndex];
    const a=group.plates.find(item=>item.id===plateId)||group.plates[0];
    el('panelTitle').textContent=pick(a.title);
    el('panelType').textContent=artType(a)+' · '+range(a.ref);
    const switcher=group.plates.length>1?'<div class="compare" role="group" aria-label="'+t('选择画作','Select painting')+'">'+group.plates.map(plate=>
      '<button type="button" data-plate="'+plate.id+'" data-group="'+groupIndex+'" aria-pressed="'+(plate.id===a.id)+'">'+escapeHTML(pick(plate.title))+'</button>'
    ).join('')+'</div>':'';
    const reread='<button class="panel-action" type="button" data-art-jump="'+a.ref[0]+'" data-group="'+groupIndex+'" data-current-plate="'+a.id+'">'+t('回读经文','Reread the passage')+' · '+range(a.ref)+'</button>';
    const zoom=a.kind==='historical-reproduction'?'<button type="button" class="panel-action" data-zoom aria-pressed="false">'+t('查看原尺寸细节','View full-resolution detail')+'</button>':'';
    const compare=a.lookAgain?'<section class="related-reading art-reading"><h3>'+t('画与经文','Painting and passage')+' · '+range(a.ref)+'</h3>'+chapterText(...a.ref)+'<p class="reading-guide">'+escapeHTML(pick(a.lookAgain))+'</p></section>':'';
    const resume=group.afterVerse!=null&&group.afterVerse!==a.ref[0]?'<button type="button" class="panel-action" data-art-resume="'+group.afterVerse+'" data-group="'+groupIndex+'" data-current-plate="'+a.id+'">'+t('回到画前的第 '+group.afterVerse+' 节','Resume at verse '+group.afterVerse)+'</button>':'';
    el('panelContent').innerHTML=switcher+'<div class="painting-viewport"><img src="'+paintings[a.id]+'" alt="'+escapeHTML(pick(a.alt))+'"></div>'+artNotes(a)+zoom+compare+reread+resume;
  } else if(kind==='person'){
    personPanel(p.person);
  } else {
    quietPanel(p,whole);
  }
  addReadingNotes(el('panelContent'));
  if(!dialog.open){dialog.showModal();dialog.scrollTop=0;el('closePanel').focus({preventScroll:true});}
  else if(plateId)dialog.querySelector('[data-plate="'+plateId+'"]')?.focus({preventScroll:true});
}
function updateReturn(){
  el('returnToStudy').hidden=!returnPoint;
  el('returnToStudy').textContent=t('↩ 返回','↩ Back to ')+({person:t('人物对读','the character study'),route:t('路线图','the route'),moab:t('地图','the map'),painting:t('画作','the painting'),question:t('读后问题','the question'),quiet:t('默想','Quiet Time'),observations:t('读后观察','the observations')}[returnPoint?.id?.split('-')[0]]||'');
}
function locationSnapshot(){
  const top=topEdge();
  const above=node=>node.getClientRects().length>0&&node.getBoundingClientRect().top<=top+1;
  const anchor=[...document.querySelectorAll('#verses [data-anchor],#after [data-anchor],#sources,#turns,#after')].filter(node=>above(node)&&(!el('verses').contains(node)||node.getBoundingClientRect().bottom>top)).sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0];
  const first=el('verses').firstElementChild;
  let pos,offset=0,v=verse;
  if(anchor){pos=anchor.id;offset=top-anchor.getBoundingClientRect().top;if(anchor.dataset.mapVerse)v=Number(anchor.dataset.mapVerse);}
  else if(first && first.getBoundingClientRect().top<=top){
    const visible=(pinnedVerse && el('v'+pinnedVerse))||[...document.querySelectorAll('#verses .verse')].find(node=>node.getBoundingClientRect().bottom>top);
    if(visible){v=Number(visible.dataset.v);pos=visible.id;offset=Math.max(0,top-visible.getBoundingClientRect().top);}
  }else if(window.scrollY===0){pos='top';v=passage().start;}
  else{pos='reading';offset=top-el('reading').getBoundingClientRect().top;}
  return {layoutVersion:3,pos,offset,v:pinnedVerse||v,route,quietVerse,returnPoint,openQuestion:!!el('question')?.open,openSources:el('sources').open};
}
function saveHere(){
  const s=locationSnapshot();
  history.replaceState(s,'',hashFor(s.v));return s;
}
function restore(s){
  if(!s)return;
  if(el('question'))el('question').open=!!s.openQuestion;
  el('sources').open=!!s.openSources;
  if(s.pos==='top'){window.scrollTo(0,0);return;}
  const node=el(s.pos)||el('reading');
  const offset=Math.min(s.offset||0,Math.max(0,node.getBoundingClientRect().height-10));
  window.scrollBy(0,node.getBoundingClientRect().top-topEdge()+offset);
}
function go(v, mode, origin, plateId){
  const old=saveHere();
  const previousPart=partIndex;
  const returnForVerse=origin?{id:origin,plateId,pos:{
    ...old,fromVerse:Number(el(origin).dataset.mapVerse)||(v>=passage().start&&v<=passage().end?v:passage().start),pos:origin,offset:topEdge()-el(origin).getBoundingClientRect().top,returnPoint:null
  }}:null;
  pinnedVerse=v;
  setPassage(v,lang);
  returnPoint=returnForVerse;
  if(mode==='part'||partIndex!==previousPart){route=meta.initialStop;draw();}
  else updateReturn();
  const node=mode==='part'?el('reading'):verseTarget(v);
  el('verses').querySelector('.marked')?.classList.remove('marked');
  if(mode!=='part')node.classList.add('marked');
  node.focus({preventScroll:true});node.scrollIntoView({block:'start'});
  const s=locationSnapshot();s.v=v;
  history.pushState(s,'',hashFor(v));updateMainLink(v);
}
function updateMainLink(v){
  const a=document.querySelector('#nav [data-section="read"]');
  if(meta.publisherStudy)return;
  if(a){const url=new URL(a.href);url.hash=hashFor(v);a.href=url.href;}
}
function switchLanguage(){
  if(lang==='en'&&!aoDoc){fetchChinese(ao.choice,switchLanguage);return}
  ++aoTicket;
  const old=saveHere();
  const v=old.v;
  const previousStart=passage().start;
  const marked=el('verses').querySelector('.verse.marked')?.dataset.v;
  pinnedVerse=v;
  setPassage(v,lang==='zh'?'en':'zh');
  if(location.protocol!=='file:'){try{localStorage.setItem('bva-language',lang);}catch{}}
  draw();
  if(previousStart!==passage().start && (old.pos==='reading'||old.pos==='top'||!el(old.pos))){
    old.pos='v'+v;old.offset=0;
  }
  restore(old);
  if(Number(marked)===v)el('v'+v)?.classList.add('marked');
  history.replaceState({...old,v},'',hashFor(v));
}
function fromHistory(){
  if(parseHash()[1]==='zh'&&!aoDoc){fetchChinese(ao.choice,fromHistory);return}
  ++aoTicket;
  cancelAnimationFrame(saveFrame);
  const [v,l]=parseHash();
  const saved=history.state?.layoutVersion===3?history.state:null;
  pinnedVerse=v;
  setPassage(v,l);route=saved?.route||meta.initialStop;quietVerse=saved?.quietVerse??null;returnPoint=saved?.returnPoint||null;
  if(el('panel').open)el('panel').close();
  draw();
  if(saved?.pos){restore(saved);return;}
  if(v===1){window.scrollTo(0,0);return;}
  const node=v===passage().start?el('reading'):verseTarget(v);
  node.scrollIntoView({block:'start'});if(node.dataset.v)node.classList.add('marked');
}
el('skip').onclick=event=>{event.preventDefault();el('reading').focus();el('reading').scrollIntoView();};
document.addEventListener('click',event=>{
  const b=event.target.closest('button,a');if(!b)return;
  if(b.dataset.part!==undefined&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();go(passages[Number(b.dataset.part)].start,'part');}
  else if(b.dataset.mapTarget){
    const origin=b.closest('[data-map-verse]'), map=el('route-'+b.dataset.mapTarget);
    const from=Number(origin.dataset.mapVerse);
    history.replaceState({...locationSnapshot(),pos:origin.id,offset:0,v:from},'',hashFor(from));
    pinnedVerse=verse=Number(map.dataset.mapVerse);returnPoint=null;updateReturn();
    map.focus({preventScroll:true});map.scrollIntoView({block:'start'});
    history.pushState({...locationSnapshot(),pos:map.id,offset:0,v:verse},'',hashFor(verse));
    updateMainLink(verse);
  }
  else if(b.dataset.route){route=b.dataset.route;drawRoute();saveHere();}
  else if(b.dataset.jump){go(Number(b.dataset.jump),'verse',b.closest('[data-anchor]').id);}
  else if(b.dataset.open){openPanel(b.dataset.open,Number(b.dataset.group||0));}
  else if(b.hasAttribute('data-zoom')){
    const zoomed=b.getAttribute('aria-pressed')!=='true';
    b.setAttribute('aria-pressed',String(zoomed));
    b.textContent=zoomed?t('查看全画','Fit painting'):t('查看原尺寸细节','View full-resolution detail');
    el('panelContent').querySelector('.painting-viewport').classList.toggle('actual-size',zoomed);
  }
  else if(b.dataset.plate){openPanel('art',Number(b.dataset.group),b.dataset.plate);}
  else if(b.dataset.artJump||b.dataset.artResume){
    el('panel').close();
    go(Number(b.dataset.artJump||b.dataset.artResume),'verse','painting-'+b.dataset.group,b.dataset.currentPlate);
  }
  else if(b.dataset.quietVerse){quietVerse=Number(b.dataset.quietVerse);openPanel('quiet');}
  else if(b.dataset.personReturn){el('panel').close();go(Number(b.dataset.personReturn),'verse','person');}
  else if(b.dataset.quietJump){el('panel').close();go(Number(b.dataset.quietJump),'verse','quiet');}
});
el('returnToStudy').onclick=()=>{
  if(!returnPoint)return;
  const {id,pos,plateId}=returnPoint;
  const previousPart=partIndex;
  setPassage(pos.fromVerse||pos.v,lang);
  returnPoint=null;pinnedVerse=null;route=pos.route;quietVerse=pos.quietVerse??null;
  if(previousPart!==partIndex)draw();
  else{if(passage().route)drawRoute();updateReturn();}
  const target=el(id);
  if(target.dataset.mapVerse)pinnedVerse=verse=Number(target.dataset.mapVerse);
  restore(target.dataset.mapVerse?{...pos,offset:0}:pos);
  const focus=target.querySelector('[data-route][aria-pressed="true"]')||(target.matches('button,[data-map-verse]')?target:target.querySelector('summary,button'));
  focus?.focus({preventScroll:true});
  if(id==='quiet'||id==='person')openPanel(id);
  if(plateId)openPanel('art',Number(id.slice('painting-'.length)),plateId);
  saveHere();
};
el('panelContent').addEventListener('change',event=>{
  if(event.target.id!=='quietChoice')return;
  quietVerse=event.target.value?Number(event.target.value):null;
  quietPanel(passage(),false);el('quietChoice').focus({preventScroll:true});
});
el('closePanel').onclick=()=>el('panel').close();
document.addEventListener('keydown',event=>{
  if(el('panel').open||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest('button,a,summary,input,select,textarea'))return;
  const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
  if(step&&passages[partIndex+step]){event.preventDefault();go(passages[partIndex+step].start,'part');}
});
// Several short verses can share one line. Keep an explicit verse selection until the reader scrolls.
for(const event of ['wheel','touchmove'])window.addEventListener(event,()=>{pinnedVerse=null;},{passive:true});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))pinnedVerse=null;});
window.addEventListener('pointerdown',e=>{if(e.clientX>=document.documentElement.clientWidth)pinnedVerse=null;});
history.scrollRestoration='manual';
window.addEventListener('popstate',fromHistory);
window.addEventListener('scroll',()=>{
  cancelAnimationFrame(saveFrame);
  saveFrame=requestAnimationFrame(()=>{if(!el('panel').open){const s=saveHere();updateMainLink(s.v);}});
},{passive:true});
// Chapter data, maps and art are the same as in the bilingual Atlas.
let chapterDoc=null, chapterError=null, requestRevision=0;
function useEnglish(){return lang==='en' && typeof AtlasText!=='undefined';}
function englishChapter(from,to,primary){
  return chapterDoc?AtlasText.render(chapterDoc,from,to,primary?'study':'excerpt'):'';
}
function englishPending(p){
  return '<div class="niv-state" role="status" tabindex="-1" data-range-start="'+p.start+'" data-range-end="'+p.end+'">'+
    (chapterError?AtlasText.error(chapterError,meta.book+'.'+meta.chapter):'Opening '+escapeHTML(meta.title[1])+' · '+AtlasText.current.short+'…')+'</div>';
}
function editionBar(){
  const bar=el('niv-edition');
  bar.hidden=lang!=='en'||typeof AtlasText==='undefined';
  if(bar.hidden)return;
  bar.innerHTML=AtlasText.bar();
  el('edition').innerHTML='<span>'+AtlasText.current.name+'</span><span>Select a verse number for Quiet Time</span>';
  if(chapterDoc){
    el('verses').insertAdjacentHTML('beforeend',AtlasText.credit(chapterDoc));
    AtlasText.view(chapterDoc);
  }
}
async function requestText(revision){
  const current=meta.book+'.'+meta.chapter;
  try{
    const doc=await AtlasText.load(current);
    if(revision!==requestRevision||!useEnglish())return;
    // A study links to precise verse numbers. Never map an incomplete response by array position.
    if(doc.numbers.length!==meta.length||doc.numbers.some((n,i)=>n!==i+1))throw Error('incomplete');
    chapterDoc=doc;
  }catch(e){
    if(revision!==requestRevision||!useEnglish())return;
    chapterError=e;
  }
  const target=verse;
  const old=history.state;
  const keep=window.scrollY===0&&target===1;
  draw();
  if(chapterError)return;
  if(old?.pos && old.v===target && (old.pos.startsWith('v') || old.pos.startsWith('painting-') || old.pos.startsWith('route-'))&&el(old.pos))restore(old);
  else if(!keep && target!==passage().start)verseTarget(target).scrollIntoView({block:'start'});
  if(target!==passage().start)el('v'+target)?.classList.add('marked');
}
function relatedEnglish(person){
  for(const [i,r] of person.readings.entries()){
    const node=el('panelContent').querySelector('[data-related="'+i+'"]');
    if(!node)continue;
    AtlasText.load(r.book+'.'+r.chapter).then(doc=>{
      if(!node.isConnected||!el('panel').open)return;
      node.innerHTML=AtlasText.render(doc,r.from,r.to,'excerpt')+AtlasText.credit(doc);AtlasText.view(doc);
    }).catch(()=>{if(node.isConnected)node.textContent='Related reading unavailable.';});
  }
}
document.addEventListener('click',e=>{
  const option=e.target.closest('[data-edition]');
  if(option && option.dataset.edition!==AtlasText.selected){
    const state=saveHere();
    const v=pinnedVerse||state.v||verse;
    AtlasText.choose(option.dataset.edition);
    chapterDoc=null;chapterError=null;
    setPassage(v,lang);pinnedVerse=v;returnPoint=null;
    history.replaceState({...state,v},'',hashFor(v));
    draw();
    el('niv-edition').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }
  if(e.target.closest('[data-niv-retry]')){AtlasText.forget(meta.book+'.'+meta.chapter);chapterError=null;draw();}
});

const ao=AtlasChinese, volumeId=meta.book+'.'+meta.chapter;
let aoDoc=null,aoTicket=0;
const choiceEl=document.getElementById('ao-select');
const startEnglish=()=>{aoTicket++;location.hash=hashFor(parseHash()[0],'en');fromHistory()};
function applyChinese(doc){
  aoDoc=doc;ao.select(doc.i);
  layout.zh=[];
  for(const [kind,run] of doc.layout){
    let row=null;
    for(const token of run){
      if(!row || meta.readBreaks.includes(token[0])){
        row=[];layout.zh.push([kind,row]);
      }
      row.push(token);
    }
  }
  scripture.zh=doc.numbers.map(n=>[n]);
  headings.splice(0,headings.length,...doc.headings);
  if(meta.verseTail)meta.verseTail=doc.tails[1];
  if(meta.split)meta.split=doc.tails;
  editionInfo.editions[0]=ao.editions[doc.i];
  for(const section of defaultPassages)if(section.editionHeading&&doc.titles[section.start])section.editionHeading[0]=doc.titles[section.start];
}
function chineseView(){
  choiceEl.hidden=lang!=='zh';
  const box=el('verses');
  if(choiceEl.hidden||!aoDoc){box.removeAttribute('lang');return}
  const {i}=aoDoc;
  choiceEl.innerHTML=ao.bar(i);
  const locale=i?'zh-Hant':'zh-Hans';
  box.setAttribute('lang',locale);
  el('chapterTitle').textContent=AtlasIndex.books[meta.book][i]+' '+meta.chapter;
  document.title=el('chapterTitle').textContent+' · Bible Visual Atlas';
  for(const [num] of Object.entries(AtlasIndex.links[volumeId]||{})){
    const node=box.querySelector('[data-v="'+num+'"]');
    if(!node)continue;
    const block=node.closest('.ed-block')||node;
    block.insertAdjacentHTML('beforebegin',ao.parallel(volumeId,Number(num),i));
  }
  box.insertAdjacentHTML('beforeend',ao.credit(aoDoc));
}
async function fetchChinese(i,done){
 const ticket=++aoTicket,initial=!aoDoc&&parseHash()[1]==='zh',box=el('verses');
 choiceEl.hidden=false;choiceEl.innerHTML=ao.bar(i)+ao.status(meta.book,meta.chapter,i);
 if(initial){
  el('chapterTitle').textContent=AtlasIndex.books[meta.book][i]+' '+meta.chapter;
  AtlasNav.update('read','zh',startEnglish,hashFor(parseHash()[0],'zh'));
  el('turns').hidden=true;
 }
 let doc;
 try{doc=await ao.load(meta.book,meta.chapter,i)}catch{
  if(ticket!==aoTicket)return;
  choiceEl.innerHTML=ao.bar(aoDoc?.i??i)+ao.status(meta.book,meta.chapter,i,true);
  choiceEl.querySelector('[data-ao-retry]').onclick=()=>fetchChinese(i,done);
  return
 }
 if(ticket!==aoTicket)return;
 applyChinese(doc);done();
}
choiceEl.addEventListener('click',event=>{
 const b=event.target.closest('[data-ao]');if(!b)return;
 const i=Number(b.dataset.ao);
 const redraw=()=>{
   if(lang==='en')return switchLanguage();
   const q=el('question')?.open,d=el('sources').open;
   draw();if(q&&el('question'))el('question').open=true;el('sources').open=d;
   choiceEl.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
 fetchChinese(i,!aoDoc&&parseHash()[1]==='zh'?fromHistory:redraw)
});

fromHistory();
