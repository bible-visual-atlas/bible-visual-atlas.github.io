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



function samuelHref(number,v=1){
  const edition=useEnglish()?'?edition='+encodeURIComponent(AtlasText.selected):'?zh='+(ao.choice?'cmn_cuv':'cmn_cu1');
  return '1kings'+number+'.html'+edition+'#1KI/'+number+'/'+v+'/'+lang;
}
function sectionRange(part){
  if(lang==='zh' && meta.split){
    const a=meta.split[part.start-1]?(part.start-1)+'下':part.start;
    const b=meta.split[part.end]?part.end+'上':part.end;
    if(a!==part.start||b!==part.end)return meta.chapter+':'+a+'–'+b;
  }
  return ref(part.start,part.end);
}
function drawBookNavigation(){
  document.body.classList.remove('continuous');
  document.querySelector('.contents').hidden=false;
  document.querySelector('.pass-head').hidden=false;
  el('turns').hidden=false;
  el('contentsTitle').textContent=t('章节目录','Chapter contents');
  const chapterPicker=el('bookChapters');
  const select=document.createElement('select');
  select.id='samuelChapter';
  const label=document.createElement('label');
  label.htmlFor=select.id;
  label.textContent=t(ao.choice?'列王紀上':'列王纪上','1 Kings');
  for(let n=1;n<=meta.bookLength;n++)select.add(new Option(t('第 '+n+' 章','Chapter '+n),n,false,n===meta.chapter));
  select.onchange=()=>location.assign(samuelHref(Number(select.value)));
  chapterPicker.replaceChildren(label,select);
  if(meta.chapter===6||meta.chapter===7){
    const guide=document.createElement('a');guide.href=housePath(meta.chapter===6?'intro':'inventory');
    guide.textContent=t('圣殿图册与清单 ↗','Temple guide and inventory ↗');guide.className='house-visit';chapterPicker.append(guide);
    const palace=document.createElement('a');palace.href=housePath('palace');
    palace.className='house-visit';palace.textContent=t('王宫与圣殿对读 ↗','Compare with the palace ↗');chapterPicker.append(palace);
  }
  drawVisualIndex();
  el('ref').textContent=sectionRange(passage());
  for(const [i,link] of [...el('parts').querySelectorAll('a')].entries())link.querySelector('small').textContent=sectionRange(passages[i]);
  if(lang==='zh'&&[13,16].includes(meta.chapter)){
    const first=el('parts').querySelector('strong');
    if(first&&!first.textContent){first.className='ki-carry';first.textContent=(ao.choice?'承接上章 ':'承接上章 ')+(meta.chapter===13?'12:32–33':'15:33–34')}
  }
  const turns=el('turns');
  if(partIndex===0 && meta.chapter>1){
    const previous=document.createElement('a');previous.className='previous';
    previous.href=samuelHref(meta.chapter-1,meta.previousStart);
    previous.textContent=t('← 上一章末段','← Previous chapter');turns.prepend(previous);
  }
  if(partIndex===passages.length-1){
    const next=turns.querySelector('.forward');
    next.removeAttribute('data-part');
    const done=meta.chapter===meta.bookLength;
    next.href=samuelHref(done?1:meta.chapter+1);
    next.textContent=done?t('读完全卷 · 回到第 1 章','End of 1 Kings · Return to chapter 1'):t('继续读第 '+(meta.chapter+1)+' 章 →','Continue to chapter '+(meta.chapter+1)+' →');
  }
  if(lang!=='zh')return;
  const {start,end}=passage();
  const title=el('verses').querySelector('.comparison-heading');
  const split=meta.split||{};
  if(split[end]){
    const label=el('v'+end).querySelector('sup button');
    if(label)label.textContent=end+'上';
  }
  if(split[start-1]){
    const row=document.createElement('div');
    row.className='ed-block ed-block-p';
    row.innerHTML='<span class="continued-verse"><sup><button type="button" data-continuation="'+(start-1)+'" aria-label="回读第 '+(start-1)+' 节全文">'+(start-1)+'下</button></sup><span class="verse-text">'+escapeHTML(split[start-1])+'</span></span>';
    title.after(row);
  }
  const cross=meta.parallels[start];
  if(cross&&title){
    const a=document.createElement('a');a.className='parallel-reference';
    a.textContent=cross[0];a.href='./#'+cross[1]+'/zh';title.after(a);
  }
}
function bookFigure(figure){
  if(figure.kind==='related'){
    const [ch,v]=figure.to;
    return '<p class="related-passage"><a href="'+samuelHref(ch,v)+'">'+escapeHTML(pick(figure.label))+' · '+ch+':'+v+' ↗</a></p>';
  }
  return mapFigure(figure);
}
const mapSelection=new Map();
const detailSelection=new Map();
function drawVisualIndex(){
  const index=el('visualIndex');
  index.querySelector('summary').textContent=t('本卷画作、地图与图解','Art, maps and plans');
  index.querySelector('ul').innerHTML=meta.visualIndex.map(item=>{
    const kind=item.kind==='diagram'?t('图解','Diagram'):item.kind!=='art'?t('地图','Map'):item.original?t('图谱原创 · AI','Atlas original · AI'):t('历史画作','Historical art');
    const url=samuelHref(item.ch,item.v)+'/'+item.id;
    return '<li><a href="'+url+'" data-visual="'+item.id+'"><small>'+kind+' · '+(item.ref?artRef({chapter:item.ch,ref:item.ref}):item.ch+':'+item.v)+'</small>'+escapeHTML(pick(item.title))+'</a></li>';
  }).join('');
}
function mapFigure(map){return AtlasGeo.figure(map,lang,mapSelection.get(map.id)??0);}
function mountArtDetails(a,group){
  const viewport=el('panelContent').querySelector('.painting-viewport');
  const tools=document.createElement('section');
  tools.className='detail-tools';
  const title=document.createElement('h3');
  title.textContent=t('看画细节','Explore the details');
  const choices=document.createElement('div');
  choices.className='detail-choices';
  const note=document.createElement('div');
  note.className='detail-note';
  note.setAttribute('aria-live','polite');
  const crop=document.createElement('div');crop.className='detail-crop';
  const photo=document.createElement('img');
  photo.src=paintings[a.id];crop.append(photo);
  const zoom=el('panelContent').querySelector('[data-zoom]');
  function choose(i){
    detailSelection.set(a.id,i);
    const detail=a.details[i];
    for(const [n,button] of Array.from(choices.children).entries())button.setAttribute('aria-pressed',String(n===i+1));
    viewport.hidden=Boolean(detail);crop.hidden=!detail;note.hidden=!detail;
    if(zoom)zoom.hidden=Boolean(detail);
    if(!detail)return;
    const [x,y]=detail.at;
    photo.style.objectPosition=x+'% '+y+'%';photo.style.left=(-1.4*x)+'%';photo.style.top=(-1.4*y)+'%';
    photo.alt=pick(a.alt)+' · '+pick(detail.label);
    note.innerHTML='<p>'+escapeHTML(pick(detail.text))+'</p><button type="button" class="panel-action" data-art-jump="'+detail.verse+'" data-group="'+group+'" data-current-plate="'+a.id+'">'+t('回读 ','Reread ')+ref(detail.verse)+'</button>';
  }
  [t('全图','Whole work'),...a.details.map(d=>pick(d.label))].forEach((label,n)=>{
    const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>choose(n-1);choices.append(button);
  });
  tools.append(title,choices);viewport.before(tools);viewport.after(crop,note);
  choose(detailSelection.get(a.id)??-1);
}
function focusBookVisual(id){
  if(useEnglish()&&!chapterDoc)return;
  const item=meta.visualIndex.find(x=>x.id===id&&x.ch===meta.chapter);
  if(!item)return;
  if(item.v<passage().start||item.v>passage().end)go(item.v,'part');
  if(item.kind!=='art'){
    const figure=el('route-'+item.id);if(!figure)return;
    figure.focus({preventScroll:true});figure.scrollIntoView({block:'start'});
  }else{
    const index=passage().illustrations.findIndex(g=>g.plates.some(a=>a.id===item.id));
    el('painting-'+index).scrollIntoView({block:'start'});openPanel('art',index,item.id);
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-map-point]');
  if(button){
    const figure=button.closest('.samuel-map');
    const map=passage().studyFigures.find(m=>'route-'+m.id===figure.id),n=Number(button.dataset.mapPoint);
    mapSelection.set(map.id,n);
    AtlasGeo.select(figure,map,Number(lang==='en'),n);
  }
  const link=event.target.closest('[data-visual]');
  if(link&&link.pathname===location.pathname&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
    event.preventDefault();
    const item=meta.visualIndex.find(x=>x.id===link.dataset.visual&&x.ch===meta.chapter);
    if(!item)return;
    if(useEnglish()&&!chapterDoc){location.href=link.href;return;}
    if(item.v>=passage().start&&item.v<=passage().end){
      saveHere();pinnedVerse=verse=item.v;returnPoint=null;updateReturn();
      const pos=item.kind!=='art'?'route-'+item.id:'painting-'+passage().illustrations.findIndex(g=>g.plates.some(a=>a.id===item.id));
      history.pushState({...locationSnapshot(),pos,offset:0,v:item.v},'',link.hash);
      updateMainLink(item.v);
    }
    focusBookVisual(item.id);
  }
});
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
  if(a.medium==='drawing')return t('馆藏素描 · 高清复制','Museum drawing · Digital reproduction');
  if(a.medium==='silver-relief')return t('馆藏银器 · 高清复制','Museum silverwork · Digital reproduction');
  if(a.medium==='painted-shield')return t('馆藏彩绘盾牌 · 高清复制','Painted shield · Digital reproduction');
  if(a.kind==='historical-reproduction' && a.medium==='monotype')return t('馆藏彩色版画 · 数字复制','Museum colour print · Digital reproduction');
  if(a.kind==='historical-reproduction' && a.medium==='etching')return t('馆藏蚀刻版画 · 高清复制','Museum etching · Digital reproduction');
  if(a.kind==='historical-reproduction' && a.medium==='engraving')return t('历史版画 · 数字复制','Historical engraving · Digital reproduction');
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
function artRef(work){
  const [first,last]=work.ref;
  const upper=false;
  return work.chapter+':'+first+(upper?'上':last===first?'':'–'+last);
}
function pairedAction(a,style='jump'){
  if(!a.pair)return '';
  const [first,second]=a.pair.works.map(w=>w.chapter);
  const label=t('两幅对读 · 第'+first+'、'+second+'章','Compare paintings · '+first+' & '+second);
  return '<button type="button" aria-haspopup="dialog" class="'+style+'" data-art-pair="'+a.id+'">'+escapeHTML(label)+'</button>';
}
function showPair(a,group){
  const dialog=el('panel');
  dialog.classList.add('art-panel');
  el('closePanel').textContent=t('关闭','Close');
  el('panelType').textContent=artType(a)+'　/　'+t('两幅对读','Compare paintings');
  el('panelTitle').textContent=pick(a.pair.title);
  const works=a.pair.works.map(work=>{
    const verse=work.ref[0];
    const label=t('回读 ','Read ')+artRef(work)+' ↗';
    const link=work.id===a.id
      ? '<button class="pair-link" type="button" data-art-jump="'+verse+'" data-group="'+group+'" data-current-plate="'+a.id+'">'+label+'</button>'
      : '<a class="pair-link" href="'+escapeHTML(samuelHref(work.chapter,verse))+'">'+label+'</a>';
    return '<figure><img width="1536" height="1024" alt="'+escapeHTML(pick(work.alt))+'" src="k-'+work.id+'.jpg">'+
      '<figcaption><h3>'+escapeHTML(pick(work.title))+'</h3>'+link+'</figcaption></figure>';
  }).join('');
  el('panelContent').innerHTML='<p class="pair-question">'+escapeHTML(pick(a.pair.question))+'</p><div class="pair-grid">'+works+'</div>';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  el('closePanel').focus({preventScroll:true});
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-art-pair]');
  if(!button)return;
  for(const [group,entry] of (passage().illustrations||[]).entries()){
    const a=entry.plates.find(p=>p.id===button.dataset.artPair);
    if(a?.pair){showPair(a,group);return;}
  }
});

function imageBlock(group,index){
  const a=group.plates[0], id='painting-'+index;
  const label=group.label?pick(group.label):t('放大画作','Enlarge painting');
  const open='type="button" data-open="art" data-group="'+index+'"';
  if(group.compact){
    return '<div id="'+id+'" data-anchor class="plate-invitation"><button '+open+'>'+escapeHTML(label)+' <span aria-hidden="true">↗</span></button></div>';
  }
  const person=passage().person;
  const personLink=person && person.verse===group.afterVerse ? personButton(person) : '';
  const companion=group.plates.length>1&&a.details?'<div class="companion-art">'+group.plates.slice(1).map(plate=>'<button '+open+' data-art-plate="'+plate.id+'"><img alt="" width="52" height="58" src="'+paintings[plate.id]+'"><span>'+t('同段作品','Companion work')+'<strong>'+escapeHTML(pick(plate.title))+'</strong></span></button>').join('')+'</div>':'';
  return '<figure class="art" id="'+id+'" data-anchor><button '+open+' class="art-image" aria-label="'+escapeHTML(label)+'"><img width="'+a.size[0]+'" height="'+a.size[1]+'" alt="'+escapeHTML(pick(a.alt))+'" src="'+paintings[a.id]+'"><span>'+escapeHTML(label)+' ⤢</span></button><figcaption><div class="overline">'+artType(a)+' · '+artRef(a)+'</div><h3>'+escapeHTML(pick(a.title))+'</h3>'+artNotes(a)+companion+'<div class="anchor-links">'+verseButton(a.ref[0],t('回读','Reread')+' '+artRef(a))+personLink+pairedAction(a)+'</div>'+AtlasGeo.connections(a.id,Number(lang==='en'))+'</figcaption></figure>';
}
function chapterText(from,to,primary=false){
  if(useEnglish())return englishChapter(from,to,primary);
  if(lang==='zh')from=ao.anchor(volumeId,from);
  if(lang==='en')return '<p role="alert">The reader could not load. Please reload the page.</p>';
  if(meta.publisherStudy && !layout[lang]?.length){
    return referenceBlock(meta.book,meta.chapter,from,to,primary);
  }
  const titles=lang==='zh' || meta.publisherStudy ? (meta.publisherStudy?passages.map(p=>[p.start,headingFor(p)]).filter(([,title])=>title):headings) : [];

  let content=publisherPassage(layout[lang],from,to,titles,primary);
  if(primary && meta.split?.[to]){
    const tail=escapeHTML(meta.split[to]);
    if(!content.includes(tail))throw Error('Verse boundary');
    content=content.replace(tail,'');
  }
  return content;
}
function verseTarget(v){
  if(lang==='zh')v=ao.anchor(volumeId,v);

  return el('v'+v)||[...el('verses').querySelectorAll('[data-range-start]')].find(node=>
    Number(node.dataset.rangeStart)<=v && v<=Number(node.dataset.rangeEnd))||el('reading');
}
// Marginal material is deliberately separate from the publisher's verse markup.
function templePlan(){
 const labels=[t('内殿','Inner room'),t('外殿','Main hall'),t('殿廊','Porch')];
 const units=t('肘','cubits');
 const parts=[[34,160,19,t('内殿长、宽、高各二十肘，预备用来安放约柜。','The inner room is a cube, twenty cubits on each side, prepared for the ark.')],
 [194,320,17,t('外殿在内殿之前，长四十肘。沿图上的长边看，它是内殿长度的两倍。','The hall in front of the inner room is forty cubits long, twice the length of the inner room.')],
 [514,80,3,t('廊顺着殿的宽度有二十肘，向前伸出十肘。六十肘的主体另计。','The porch spans the twenty-cubit width and projects ten cubits beyond the sixty-cubit house.')]];
 return '<figure id="route-temple" data-map-verse="20" data-anchor tabindex="-1" class="king-plan"><figcaption><small class="overline">'+t('图谱 · 比例示意　6:2–3, 16–20','ATLAS · PLAN　6:2–3, 16–20')+'</small><h3>'+t('从殿廊到内殿','From the porch to the inner room')+'</h3></figcaption>'+
 '<svg viewBox="0 0 632 280" aria-hidden="true"><defs><pattern id="grid5" width="40" height="40" x="34" y="62" patternUnits="userSpaceOnUse"><path d="M0 40V0H40" stroke="#a78346" fill="none" opacity=".4"/></pattern></defs>'+
 '<path d="M34 44V30H514V44M23 62H14V222H23" fill="none" stroke="currentColor" stroke-width="2"/><text x="274" y="23">60 '+units+'</text>'+
 parts.map(([x,w],j)=>'<g data-plan-shape="'+j+'" class="'+(j===0?'is-current':'')+'"><rect x="'+x+'" y="62" width="'+w+'" height="160"/><rect x="'+x+'" y="62" width="'+w+'" height="160" style="fill:url(#grid5)"/><text x="'+(x+w/2)+'" y="150">'+[20,40,10][j]+'</text></g>').join('')+
 '<path d="M194 125V159 M514 125V159 M594 125V159" stroke="#fbf8ef" stroke-width="7"/><text x="114" y="253">'+labels[0]+'</text><text x="354" y="253">'+labels[1]+'</text><text x="554" y="253">'+labels[2]+'</text></svg>'+
 '<div class="plan-buttons">'+labels.map((s,j)=>'<button type="button" data-plan="'+j+'" aria-pressed="'+(j===0)+'">'+s+'</button>').join('')+'</div>'+
 '<div aria-live="polite">'+parts.map((p,j)=>'<section data-plan-text="'+j+'" '+(j?'hidden':'')+'><p>'+p[3]+'</p>'+verseButton(p[2],t('回读 ','Reread ')+ref(p[2]))+'</section>').join('')+'</div><p class="plan-caption">'+t('每格五肘。主体宽二十肘，高三十肘。此图只比较平面尺寸，未画墙厚和旁屋，开口只示意相通。','Each square represents five cubits. The house is twenty cubits across and thirty high. The plan omits wall thickness and side rooms. Openings indicate connections only.')+'</p></figure>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-plan],[data-plan-shape]');if(!b)return;
 const key=b.dataset.plan??b.dataset.planShape;
 const pane=b.closest('.king-plan');
 for(const node of pane.querySelectorAll('[data-plan]'))node.setAttribute('aria-pressed',String(node.dataset.plan===key));
 for(const node of pane.querySelectorAll('[data-plan-shape]'))node.classList.toggle('is-current',node.dataset.planShape===key);
 for(const node of pane.querySelectorAll('[data-plan-text]'))node.hidden=node.dataset.planText!==key;
});
function kingsNote(x){
 if(x==='years')return asaTable();
 if(x==='temple')return templePlan();
 if(typeof x==='string')return houseFigure(x);
 const [title,items]=x;
 const links=items.map(([n,v,name,desc])=>'<a href="'+escapeHTML(samuelHref(n,v))+'"><strong>'+escapeHTML(pick(name))+' · '+n+':'+v+' ↗</strong><span>'+escapeHTML(pick(desc))+'</span></a>').join('');
 return '<aside class="king-note"><small class="overline">'+t('图谱 · 对读','ATLAS · READ TOGETHER')+'</small><h3>'+escapeHTML(pick(title))+'</h3><div>'+links+'</div></aside>';
}
function asaTable(){
 const rows=[[2,'拿答','Nadab',15,25],[3,'巴沙','Baasha',15,33],[26,'以拉','Elah',16,8],[27,'心利','Zimri',16,15],[31,'暗利','Omri',16,23],[38,'亚哈','Ahab',16,29]];
 return '<figure class="king-plan king-years" id="route-years" tabindex="-1" data-anchor data-map-verse="29"><figcaption><small class="overline">'+t('图谱 · 两国纪年　15–16 章','ATLAS · TWO KINGDOMS　15–16')+'</small><h3>'+t('用亚撒的在位年数读北国','Six kings during the reign of Asa')+'</h3></figcaption>'+
 '<table><thead><tr><th>'+t('犹大 · 亚撒','Judah · Asa')+'</th><th>'+t('以色列王','Israel')+'</th><th>'+t('回读','Read')+'</th></tr></thead><tbody>'+
 rows.map(([year,z,e,n,v])=>'<tr><td>'+t('第 '+year+' 年','Year '+year)+'</td><th scope="row">'+t(z,e)+'</th><td><a href="'+escapeHTML(samuelHref(n,v))+'">'+n+':'+v+' ↗</a></td></tr>').join('')+
 '</tbody></table><p class="plan-caption">'+t('左列沿用经文纪年。27年到31年之间，留意百姓拥立暗利与提比尼争立的经过。这里列的是经文标记的年份，不推算公元前年代。','The left column follows the years cited in the text. Between years 27 and 31, notice Omri’s acclamation and the rivalry with Tibni. No absolute dates are inferred.')+'</p></figure>';
}

function housePath(anchor){
 return 'temple.html'+(useEnglish()?'?edition='+encodeURIComponent(AtlasText.selected):'?zh='+(ao.choice?'cmn_cuv':'cmn_cu1'))+'#'+anchor;
}
function houseFigure(id){
 const info={
  span:[28,27,'wings',t('两对翅膀怎样跨过内殿？','How far do four wings reach?'),t('每翅五肘。一座像高十肘，翼展也恰好十肘。两座并排，从墙到墙正好二十肘。图只取内殿的下部，面貌未作复原。','Each wing measures five cubits. A figure is ten tall and spans ten. Together they reach twenty. Only the lower part of the room is shown. The shapes are schematic.')],
  oxen:[26,25,'bronzesea',t('绕着铜海走一周','Around the Sea'),t('从上面看，牛头朝外，牛尾向内。图中透过器身看支座，蓝色只标示铜海的范围。','Look down through the vessel to see the supports. Heads face out, tails in. The blue marks the footprint of the Sea.')],
  stands:[39,39,'wheels',t('十个盆和一座海','Ten basins and one Sea'),t('一方一圆代表一套盆座，两侧各五套。另有一座海在南边。方位和数量据7:38–39，图中器物间距为示意。','Each square and circle marks one set. Five sets stand on each side and the Sea stands separately to the south. Spacing is illustrative.')],
  inventory:[51,48,'inventory',t('圣殿与器物清单','Temple inventory'),t('按材料查找，再点经节回读。7:1–12讲的是王宫建筑，黎巴嫩林宫的柱子另计。','Choose a group, then follow a verse reference. The palace buildings in 7:1–12, including the House of the Forest of Lebanon, are kept separate.')]
 }[id];
 const [v,jump,key,title,caption]=info;
 const content=()=>id==='inventory'?KingsHouse.inventory(t,samuelHref):KingsHouse.drawing(id,t);
 return '<section class="house-sheet" tabindex="-1" data-anchor id="route-'+id+'" data-map-verse="'+v+'"><small class="overline">'+t('圣殿图解','TEMPLE STUDY')+'　/　'+meta.chapter+':'+v+'</small><h3>'+title+'</h3>'+(id==='inventory'?'<p class="house-foot">'+caption+'</p>'+content():content()+'<p class="house-foot">'+caption+'</p>')+
 '<div class="house-links">'+verseButton(jump,t('回读 ','Reread ')+ref(jump))+'<a class="house-visit" href="'+housePath(key)+'">'+t('查看圣殿图册','Explore the temple')+' ↗</a></div></section>';
}

function illustratedPassage(p){
  const plates=p.illustrations||[];
  let from=p.start,html='';
  const placements=[];

  plates.forEach((group,index)=>{
    if(group.afterVerse!=null)placements.push([group.afterVerse,imageBlock(group,index)]);
  });
  if(meta.chapter===7&&p.start===1&&typeof RoyalHouse!=='undefined'){
    placements.push([12,RoyalHouse.compare(t,samuelHref)]);
  }
  for(const [at,entry] of p.notes||[])placements.push([at,kingsNote(entry)]);
  if(p.person && !plates.some(group=>!group.compact && group.afterVerse===p.person.verse)){
    placements.push([p.person.verse,'<div class="anchor-links">'+personButton(p.person)+'</div>']);
  }
  for(const figure of p.studyFigures||[])placements.push([figure.afterVerse,bookFigure(figure)]);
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
  const question=q?'<details id="question" class="study" data-anchor><summary><small>'+t('想一想','Reflect')+'</small>'+escapeHTML(pick(q.title))+'</summary>'+jumpList(q.refs)+'</details>':'';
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
    'English text and notes are provided by API.Bible. The Atlas provides reflection prompts and selected illustrations.';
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
  el('panelTitle').textContent=whole?pick(meta.title):selected?t('重读 ','Reread ')+ref(from,lang==='zh'?(AtlasIndex.merge[volumeId]?.[from]||to):to):pick(q.title);
  el('panelType').textContent=whole?t('连读全诗','Read the whole psalm'):'Quiet Time · '+ref(from,lang==='zh'?(AtlasIndex.merge[volumeId]?.[from]||to):to);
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
    el('panelType').textContent=artType(a)+' · '+artRef(a);
    const switcher=group.plates.length>1?'<div class="compare" role="group" aria-label="'+t('选择画作','Select painting')+'">'+group.plates.map(plate=>
      '<button type="button" data-plate="'+plate.id+'" data-group="'+groupIndex+'" aria-pressed="'+(plate.id===a.id)+'">'+escapeHTML(pick(plate.title))+'</button>'
    ).join('')+'</div>':'';
    const reread='<button class="panel-action" type="button" data-art-jump="'+a.ref[0]+'" data-group="'+groupIndex+'" data-current-plate="'+a.id+'">'+t('回读经文','Reread the passage')+' · '+artRef(a)+'</button>';
    const zoom=(a.kind==='historical-reproduction'||a.details?.length)?'<button type="button" class="panel-action" data-zoom aria-pressed="false">'+t('查看原尺寸细节','View full-resolution detail')+'</button>':'';
    const compare=a.lookAgain?'<section class="related-reading art-reading"><h3>'+t('画与经文','Painting and passage')+' · '+artRef(a)+'</h3>'+chapterText(...a.ref)+'<p class="reading-guide">'+escapeHTML(pick(a.lookAgain))+'</p></section>':'';
    const resume=group.afterVerse!=null&&group.afterVerse!==a.ref[0]?'<button type="button" class="panel-action" data-art-resume="'+group.afterVerse+'" data-group="'+groupIndex+'" data-current-plate="'+a.id+'">'+t('回到画前的第 '+group.afterVerse+' 节','Resume at verse '+group.afterVerse)+'</button>':'';
    el('panelContent').innerHTML=switcher+'<div class="painting-viewport"><img src="'+paintings[a.id]+'" alt="'+escapeHTML(pick(a.alt))+'"></div>'+artNotes(a)+zoom+compare+reread+resume+pairedAction(a,'panel-action');
    if(a.details?.length)mountArtDetails(a,groupIndex);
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
  if(location.hash.split('/')[4] && !saved?.pos){
    if(!useEnglish()||chapterDoc)focusBookVisual(location.hash.split('/')[4]);
    return;
  }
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
  else if(b.dataset.continuation){go(Number(b.dataset.continuation),'verse');quietVerse=Number(b.dataset.continuation);openPanel('quiet');}
  else if(b.dataset.jump){go(Number(b.dataset.jump),'verse',b.closest('[data-anchor]').id);}
  else if(b.dataset.open){openPanel(b.dataset.open,Number(b.dataset.group||0),b.dataset.artPlate);}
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
  const requested=location.hash.split('/')[4],requestedVerse=verse;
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

  if(requested&&target===requestedVerse&&meta.visualIndex.some(x=>x.id===requested&&x.ch===meta.chapter&&(x.v===target||(x.id==="cloak"&&target===31)||(x.id==="cities"&&target===17)))){focusBookVisual(requested);return;}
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
const palaceEntries=[{"id":"forest","ch":7,"v":5,"title":["黎巴嫩林宫的光影","Light in the House of the Forest of Lebanon"],"ref":[2,5],"kind":"art","original":true},{"id":"porch","ch":7,"v":6,"title":["有柱子的廊子","The Hall of Pillars"],"ref":[6,6],"kind":"art","original":true},{"id":"judgment","ch":7,"v":7,"title":["审判的座位","The seat of judgment"],"ref":[7,7],"kind":"art","original":true},{"id":"court","ch":7,"v":12,"title":["宫室与大院的墙","Dwellings and the great court wall"],"ref":[8,12],"kind":"art","original":true},{"id":"palace","ch":7,"v":12,"title":["圣殿与王宫","Temple and palace"],"ref":null,"kind":"diagram","original":false}];
// The passage a picture illustrates can end before the reading pause.
for(const item of meta.visualIndex){
  if(item.id==='cities'){item.v=19;item.ref=[15,17]}
  if(item.id==='cloak')item.v=32;
}
if(!meta.visualIndex.some(x=>x.id==='shechem-egypt'))meta.visualIndex.push({"id":"shechem-egypt","ch":12,"title":["示剑的集会与埃及的消息","An assembly at Shechem, news in Egypt"],"v":2,"ref":[1,2],"kind":"map","original":false});
meta.visualIndex.push(...palaceEntries);
meta.visualIndex.sort((a,b)=>a.ch-b.ch||a.v-b.v);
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
