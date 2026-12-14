/* The browser fetches one specific HelloAO chapter, never a whole Bible. */
window.AtlasChinese=(()=>{
 'use strict';
 const db=window.AtlasIndex, codes=['cmn_cu1','cmn_cuv'], editions=['新标点和合本 · 简体（神版）','新標點和合本 · 繁體（上帝版）'];
 const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const cache=new Map(), key='bva-chinese-edition';
 let selected=0;
 try { selected=Number(localStorage.getItem(key)===codes[1]); }catch{}
 const prefer=new URLSearchParams(location.search).get('zh');
 if(codes.includes(prefer))selected=codes.indexOf(prefer);
 function select(i){
   selected=i===1?1:0;
   try{localStorage.setItem(key,codes[selected])}catch{}
   if(location.search.includes('zh=')){
     const u=new URL(location.href);u.searchParams.set('zh',codes[selected]);history.replaceState(history.state,'',u);
   }
 }
 function bar(i=selected){
   const group='<div class="ao-toggle" role="group" aria-label="中文经文版本">'+['简体','繁體'].map((t,k)=>'<button type="button" data-ao="'+k+'" lang="'+(k?'zh-Hant':'zh-Hans')+'" aria-pressed="'+(k===i)+'">'+t+'</button>').join('')+'</div>';
   return '<div class="ao-menu">'+group+'<span lang="'+(i?'zh-Hant':'zh-Hans')+'">'+editions[i]+'</span></div>';
 }
 const pubNames=['简体神版','繁體上帝版'];
 const locale=i=>i?'zh-Hant':'zh-Hans';
 function src(i){return 'https://www.bible.com/'+(i?'zh-TW/versions/414':'zh-CN/versions/48')}
 function compare(b,n,i=selected,verse=''){
   const chapter=b+'.'+n+(verse?'.'+verse:'');
   return 'https://www.bible.com/'+(i?'zh-TW/bible/414/'+chapter+'.CUNP-%E4%B8%8A%E5%B8%9D':'zh-CN/bible/48/'+chapter+'.CUNPSS-%E7%A5%9E');
 }
 function extern(url,label){return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>'}
 function refs(b,n,lang='zh',i=selected){
   if(lang==='en')return extern(compare(b,n,0),'CUNPSS-神')+extern(compare(b,n,1),'CUNP-上帝');
   return extern(compare(b,n,i),pubNames[i]);
 }
 function description(i=selected){
   return i?'繁體經文由 HelloAO 提供，對照香港聖經公會《新標點和合本》繁體上帝版（CUNP-上帝）。譯註隨原句顯示。':
   '简体经文由 HelloAO 提供，对照香港圣经公会《新标点和合本》简体神版（CUNPSS-神）。译注随原句显示。';
 }
 function labels(lang='zh',i=selected){
   if(lang==='en')return ['Editions and editorial notes','Edition references'];
   return i?['版本與創作說明','版本參考']:['版本与创作说明','版本参考'];
 }
 function creation(){
   return '導讀、思考題與 Quiet Time 由《聖經視覺圖譜》編寫。地圖幫助辨認經文中的地點，配圖旁註明創作方式或作品來源。';
 }
 function address(b,n,i){return 'https://bible.helloao.org/api/'+codes[i]+'/'+b+'/'+n+'.json'}
 function status(b,n,i,err=false){
   return '<p class="ao-msg" role="'+(err?'alert':'status')+'">'+(err?'本章暂时无法完整载入。 <button data-ao-retry type="button">重试</button> '+extern(compare(b,n,i),i?'查閱公會對照版':'查阅公会对照版'):'正在读取'+esc(db.books[b][i])+' '+n+'…')+'</p>';
 }
 function range(id,v){const end=db.merge[id]?.[v];return end?v+'–'+end:String(v)}
 function anchor(id,v){
   if(db.notesOnly[id]?.[v])return db.notesOnly[id][v];
   for(const [start,end] of Object.entries(db.merge[id]||{}))if(v>=Number(start)&&v<=end)return Number(start);
   return v
 }
 function parallel(id,v,i){
   const links=db.links[id]?.[v];if(!links)return '';
   const [[,target,ch,verse]]=links;
   if(links.length===1&&target+'.'+ch===id&&verse===Number(v)){
     return '<div class="ao-links">'+(i?'段落範圍':'段落范围')+' '+esc(links[0][0])+'</div>';
   }
   return '<nav class="ao-links" aria-label="'+(i?'平行經文':'平行经文')+'">'+links.map(([text,b,c,v])=>{
    const title=i?text.replace(/[约诗创书弥赛]/g,x=>({'约':'約','诗':'詩','创':'創','书':'書','弥':'彌','赛':'賽'})[x]):text;
    const anchor=(label,chapter,num)=>'<a href="./?zh='+codes[i]+'#'+b+'/'+chapter+'/'+num+'/zh" aria-label="'+esc(db.books[b][i])+' '+chapter+':'+num+'">'+esc(label)+'</a>';
    const [first,rest]=title.split('，');
    if(!rest)return anchor(first,c,v);
    const next=Number(first.match(/–(\d+):/)?.[1]||c);
    return '<span>'+anchor(first,c,v)+'，'+anchor(rest,next,parseInt(rest,10))+'</span>';
   }).join('<span aria-hidden="true"> · </span>')+'</nav>'
 }
 function parse(data,b,n,i){
   const ch=data.chapter, id=b+'.'+n, total=db.books[b][2][n-1];
   if(data.translation?.id!==codes[i]||data.book?.id!==b||ch?.number!==n||!Array.isArray(ch.content))throw Error('chapter');
   const notes=new Map(ch.footnotes.map(x=>[x.noteId,x])),used=new Set();
   const numbers=[],layout=[],headings=[],titles={},tails={},fixes=[],active=[];
   let hn=0,block=null,waiting=[],prev=0;
   const push=(type,contents)=>{block=[type,contents];layout.push(block)};
   for(const item of ch.content){
    const h=item.type==='heading'||item.type==='hebrew_subtitle';
    if(item.type==='line_break'){block=null;continue}
    if(!h&&item.type!=='verse')throw Error('format');
    const parts=item.content.slice(),v=h?hn++:item.number;
    if(!i){
      const patches=(db.fixes[id]||[]).filter(row=>row[0]===(h?'h':'v')&&row[1]===v).sort((a,b)=>b[3]-a[3]);
      for(const [_,num,j,pos,before,after] of patches){
       const str=typeof parts[j]==='string'?parts[j]:parts[j]?.text;
       if(!str||str.slice(pos,pos+before.length)!==before)continue;
       const t=str.slice(0,pos)+after+str.slice(pos+before.length);
       parts[j]=typeof parts[j]==='string'?t:{...parts[j],text:t};
       fixes.push((h?'小标题':'第 '+num+' 节')+'「'+before.trim()+'」改为「'+after.trim()+'」');
      }
    }
    // Only update a verified excerpt within its source edition and verse.
    if(!h){
     for(const [num,old,value] of (db.pairs[i].fixes[id]||[])){
       if(num!==v)continue;
       for(let j=0;j<parts.length;j++){
         const piece=parts[j],s=typeof piece==='string'?piece:piece?.text;
         if(!s?.includes(old))continue;
         const t=s.split(old).join(value);
         parts[j]=typeof piece==='string'?t:{...piece,text:t};
         fixes.push('第 '+v+(i?' 節':' 节')+'　「'+old.trim()+'」'+(i?'據':'据')+pubNames[i]+(i?'校為':'校为')+'「'+value+'」。');
       }
     }
    }
    if(h){
     const title=parts.map(x=>typeof x==='string'?x:x.text||'').join('');
     waiting.push([item.type,title]);block=null;continue
    }
    if(!Number.isInteger(v)||v<=prev||v>total)throw Error('verse');
    prev=v;numbers.push(v);
    let inner='',kind='p',line=false,tail=false;
    const labels=waiting;waiting=[];
    for(const [type,text] of labels)if(type==='heading'){headings.push([v,text]);titles[v]=text}
    for(const piece of parts){
     if(typeof piece==='string'){inner+=esc(piece);if(tail)tails[v]=(tails[v]||'')+piece;line=false}
     else if(piece.noteId!=null){
      const obj=notes.get(piece.noteId);if(!obj)throw Error('note');
      used.add(piece.noteId);let text=obj.text;
      if(id==='2SA.3'&&v===3&&/在[历歷]代上三章/.test(text)){
        text=text.replace('代上','代志上');fixes.push(i?'第 3 節譯註書名補「志」':'第 3 节译注书名补「志」');
      }
      if(!i&&id==='ISA.11'&&v===1&&text==='原文是ⶍ'){
        text='原文是𣎴';fixes.push('第 1 节译注「ⶍ」据简体神版校为「𣎴」。');
      }
      inner+='<small class="ao-note" role="note">（'+esc(text)+'）</small>';
     }else if(piece.heading!=null){
       tail=true;titles[v+1]=piece.heading;headings.push([v+1,piece.heading]);
       inner+='<span class="ao-inline">'+esc(piece.heading)+'</span>';
     }else if(piece.lineBreak){
       if(!tail)inner+='<br>';line=true;
     }else if(typeof piece.text==='string'){
       if(piece.poem){if(!inner)kind='q1';else if(!line)inner+='<br>'}
       inner+=esc(piece.text);if(tail)tails[v]=(tails[v]||'')+piece.text;line=false;
     }else throw Error('unknown piece');
    }
    if(!inner)throw Error('empty');
    active.push({v,inner,labels,kind,first:!block||block[0]!==kind});
    if(!block||block[0]!==kind)push(kind,[]);
    block[1].push([v,inner.replace(/<span class="ao-inline">[^<]*<\/span>/g,''),range(id,v)]);
   }
   const wanted=Array.from({length:total},(_,v)=>v+1).filter(v=>anchor(id,v)===v);
   if(numbers.join()!==wanted.join()||used.size!==notes.size||waiting.length)throw Error('incomplete');
   return {b,n,id,i,total,numbers,layout,headings,titles,tails,fixes,active}
 }
 function load(b,n,i=selected){
   const url=address(b,n,i);
   if(cache.has(url))return cache.get(url);
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),18500);
   const task=fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal})
    .then(r=>{if(!r.ok)throw Error('network');return r.json()}).then(data=>parse(data,b,n,i))
    .catch(err=>{cache.delete(url);throw err}).finally(()=>clearTimeout(timer));
   if(cache.size>=6)cache.delete(cache.keys().next().value);
   cache.set(url,task);return task
 }
 function credit(doc){
   const {id,i,fixes}=doc;
   const variants=(db.pairs[i].variants[id]||[]).map(([v,old,value,kind])=>{
     const label=(kind==='note'?(i?'譯註':'译注'):'');
     return '第 '+v+' '+(i?'節':'节')+label+'　'+'本版作'+'「'+old+'」，'+pubNames[i]+'作「'+value+'」。';
   });
   const text=Array.from(new Set(fixes.concat(variants,db.pairs[i].info[id]||[])));
   const details=text.length?'<details class="ao-check"><summary>'+(i?'本章校對記錄':'本章校对记录')+'</summary><ul>'+text.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></details>':'';
   return '<div lang="'+locale(i)+'" class="ao-credit"'+(text.length?'':' hidden')+'>'+details+'</div>';
 }
 function chapter(doc){
   const {active,id,i}=doc;let s='',p=false;
   const end=()=>{if(p)s+='</p>';p=false};
   for(const {v,inner,labels,kind,first} of active){
     const links=parallel(id,v,i);
     if(first||labels.length||links||kind==='q1')end();
     for(const [k,x] of labels)s+=k==='heading'?'<h3>'+esc(x)+'</h3>':'<div class="ao-psalm">'+esc(x)+'</div>';
     s+=links;
     if(!p){s+='<p class="ao-'+kind+'">';p=true}
     s+='<span class="ao-verse" id="v'+v+'"><sup><button type="button" data-ao-verse="'+v+'" aria-label="第 '+range(id,v)+' 节">'+range(id,v)+'</button></sup>'+inner+'</span>';
   }
   end();return s
 }
 return {select,bar,refs,description,status,load,parse,chapter,credit,anchor,range,editions,parallel,esc,src,compare,locale,labels,creation,pubNames,get choice(){return selected}}
})();
