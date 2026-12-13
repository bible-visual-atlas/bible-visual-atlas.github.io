'use strict';
// This file runs in the reading page. It never receives API credentials.
const AtlasText = (() => {
  const editions={
    NIV:{short:'NIV',name:'New International Version',publisher:'Biblica',url:'https://www.biblica.com/',external:'111',suffix:'NIV'},
    NASB2020:{short:'NASB 2020',name:'New American Standard Bible 2020',publisher:'The Lockman Foundation',url:'https://www.lockman.org/',external:'2692',suffix:'NASB2020'}
  };
  const valid=k=>Object.hasOwn(editions,k);
  let selected=new URLSearchParams(location.search).get('edition');
  try{
    if(!valid(selected))selected=sessionStorage.getItem('atlas-edition');
    if(valid(selected))sessionStorage.setItem('atlas-edition',selected);
  }catch{}
  if(!valid(selected))selected='NIV';
  function choose(k){
    if(!valid(k))return;
    selected=k;
    try{sessionStorage.setItem('atlas-edition',k);}catch{}
    const url=new URL(location.href);
    url.searchParams.set('edition',k);
    history.replaceState(history.state,'',url);
  }
  function bar(){
    return '<div role="group" aria-label="English translation">'+Object.entries(editions).map(([k,ed])=>
      '<button type="button" data-edition="'+k+'" aria-pressed="'+(k===selected)+'">'+ed.short+'</button>').join('')+
      '</div><span>'+editions[selected].name+' · '+attribution(selected)+'</span>';
  }
  const endpoint = 'https://script.google.com/macros/s/AKfycbyctIU0ukB83zQ8u1pgM0IyX7OKyuI5_PL3FWbtpYAve3YwNsN8qzqvxU1LGUZX1fVJ/exec';
  const esc = text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const entries = new Map();
  function parse(data) {
    const tpl=document.createElement('template');
    tpl.innerHTML=data.content;
    const blocks=[],numbers=[],titles=new Map();
    let current=0, waiting=[];
    const attach=n=>{
      if(!waiting.length)return;
      for(const b of waiting){
        b.n=n;
        if(b.title && !titles.has(n))titles.set(n,b.text);
        blocks.push(b);
      }
      waiting=[];
    };
    // Rebuild only text and typographic elements. No source attributes, links or executable HTML.
    function inline(node){
      if(node.nodeType===3)return esc(node.nodeValue);
      if(node.nodeType!==1||!['SPAN','A','I','EM','SUP','B','STRONG','BR','SMALL'].includes(node.tagName))return '';
      const cls=node.classList;
      if(cls.contains('v'))return '';
      if(node.tagName==='BR')return '<br>';
      const body=[...node.childNodes].map(inline).join('');
      if(cls.contains('f')||cls.contains('x')||cls.contains('fe'))return '<small class="ed-note" role="note">'+body+'</small>';
      if(cls.contains('nd')||cls.contains('sc'))return '<span class="niv-caps">'+body+'</span>';
      if(cls.contains('wj'))return '<span class="ed-wj">'+body+'</span>';
      if(['it','tl','fq','fqa','qt','bk','qs','em','add'].some(c=>cls.contains(c))||/^(I|EM)$/.test(node.tagName))return '<em>'+body+'</em>';
      if(cls.contains('bd')||/^(B|STRONG)$/.test(node.tagName))return '<strong>'+body+'</strong>';
      return body;
    }
    for(const p of tpl.content.querySelectorAll('p')){
      const kind=p.classList[0]||'p';
      const title=/^(?:s|ms|mt|is|imt)\d*$/.test(kind);
      if(!p.querySelector('.v')&&(title||/^(?:r|cl|d|sp|mr|sr|qa|b|ip|iot|io\d*)$/.test(kind))){
        const html=[...p.childNodes].map(inline).join('');
        if(html.trim()||kind==='b')waiting.push({title,text:p.textContent.trim(),html,kind});
        continue;
      }
      const runs=[];
      let label='',html='';
      const flush=()=>{
        if(label||html.trim()){
          // A heading can split a verse, e.g. 1 Samuel 7:2. Anchor it before
          // the continuation, even when the next numbered verse shares its paragraph.
          attach(current||1);
          runs.push({n:current||1,label,html});
        }
        label='';html='';
      };
      for(const part of p.childNodes){
        const m=part.nodeType===1&&(part.matches('.v')?part:part.querySelector('.v'));
        if(m){
          flush();
          label=(m.getAttribute('data-number')||m.textContent).trim();
          if(!/^\d{1,3}[a-z]?(?:[-–]\d{1,3}[a-z]?)?$/.test(label))throw Error('number');
          current=parseInt(label,10);
          if(current<(numbers.at(-1)||0))throw Error('sequence');
          if(numbers.at(-1)===current)label='';else numbers.push(current);
          attach(current);
        }
        html+=inline(part);
      }
      flush();
      if(runs.length){
        attach(runs[0].n);
        blocks.push({kind,runs});
      }
    }
    attach(current);
    if(!numbers.length)throw Error('missing');
    const copyright=document.createElement('template');
    copyright.innerHTML=data.copyright;
    return {edition:data.edition,blocks,numbers,titles,copyright:copyright.content.textContent.trim(),token:data.token};
  }
  async function load(ref,edition=selected){
    if(!valid(edition))throw Error('edition');
    const key=edition+':'+ref;
    const existing=entries.get(key);
    if(existing&&existing.expires>Date.now())return existing.work;
    if(entries.size>=4)entries.delete(entries.keys().next().value);
    const work=(async()=>{
      const res=await fetch(endpoint+'?'+new URLSearchParams({ref,edition}),{cache:'no-store',credentials:'omit',
        headers:{Accept:'application/json'},signal:AbortSignal.timeout(18000)});
      if(!res.ok)throw Error(String(res.status));
      const data=await res.json();
      if(data.status)throw Error(String(data.status));
      if(data.edition!==edition||data.ref!==ref||!data.token||!data.copyright)throw Error('metadata');
      return parse(data);
    })();
    entries.set(key,{work,expires:Date.now()+1800000});
    try{return await work;}catch(e){entries.delete(key);throw e;}
  }
  function loadReporting(retry=true){
    const script=document.createElement('script');
    script.async=true;script.src='https://pkg.api.bible/fumsV3.min.js';script.referrerPolicy='no-referrer';
    // A transient connection failure should not discard queued views.
    if(retry)script.onerror=()=>setTimeout(()=>loadReporting(false),1800);
    document.head.append(script);
  }
  function view(doc){
    if(!window.fums){
      window.fumsData=window.fumsData||[];
      window.fums=function(){window.fumsData.push(arguments);};
      loadReporting();
    }
    window.fums('trackView',doc.token);
  }
  function render(doc,lo=1,hi=Infinity,mode='study'){
    let out='';
    for(const b of doc.blocks){
      if(!b.runs){
        if(b.n<lo||b.n>hi||mode==='excerpt')continue;
        if(b.title)out+='<h3 class="comparison-heading">'+b.html+'</h3>';
        else out+='<div class="ed-block ed-block-'+(/^(?:b|d|r|sp)$/.test(b.kind)?b.kind:'d')+'">'+b.html+'</div>';
        continue;
      }
      let html='';
      for(const r of b.runs){
        if(r.n<lo||r.n>hi)continue;
        const txt='<span class="verse-text">'+r.html+'</span>';
        if(!r.label){html+=txt;continue;}
        const marker=mode==='excerpt'?esc(r.label):'<button type="button" '+(mode==='study'?'data-quiet-verse':'data-niv-verse')+'="'+r.n+'" aria-label="'+(mode==='study'?'Quiet Time · Verse ':'Focus on verse ')+r.n+'">'+esc(r.label)+'</button>';
        html+='<span class="verse" data-v="'+r.n+'"'+(mode==='excerpt'?'':' id="v'+r.n+'" tabindex="-1"')+'><sup>'+marker+'</sup>'+txt+'</span>';
      }
      if(!html)continue;
      const kind=/^q[1-4]?$/.test(b.kind)?(b.kind==='q1'?'q':b.kind):/^li\d?$/.test(b.kind)?'li':'p';
      out+='<div class="ed-block ed-block-'+kind+'">'+html+'</div>';
    }
    return '<div class="niv-text" lang="en" translate="no">'+out+'</div>';
  }
  function attribution(k){
    const ed=editions[k];
    return '<a href="'+ed.url+'" rel="noopener noreferrer" target="_blank">'+ed.publisher+'</a> · <a href="https://api.bible/" rel="noopener noreferrer" target="_blank">API.Bible</a>';
  }
  const credit=doc=>'<p class="niv-credit">'+esc(doc.copyright)+' '+attribution(doc.edition)+'</p>';
  function error(e,ref){
    const reason=e.message==='429'?'The reading limit has been reached. Please try again later.':
      e.message==='incomplete'?'This chapter could not be verified in full.':editions[selected].short+' is temporarily unavailable.';
    const ed=editions[selected];
    const fallback='<a href="https://www.bible.com/bible/'+ed.external+'/'+encodeURIComponent(ref)+'.'+ed.suffix+'" target="_blank" rel="noopener noreferrer">Read this chapter on Bible.com ↗</a>';
    return '<div role="status" class="niv-state">'+reason+' <button type="button" data-niv-retry>Try again</button> '+fallback+'</div>';
  }
  for(const type of ['copy','cut','dragstart'])document.addEventListener(type,e=>{
    if(e.target.closest?.('.niv-text') || document.getSelection()?.anchorNode?.parentElement?.closest('.niv-text'))e.preventDefault();
  });
  return {load,view,render,credit,error,bar,choose,get selected(){return selected;},get current(){return editions[selected];},
    forget:ref=>entries.delete(selected+':'+ref)};
})();
