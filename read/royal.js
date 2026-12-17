// 1 Kings 6:2,36,38 and 7:1–12. Common scale only, no proposed site plan.
const RoyalHouse=(()=>{
 function compare(t,href,album=false){
  const units=t('肘','cubits')
  const names=[t('黎巴嫩林宫','Forest Hall'),t('圣殿主体','Temple'),t('柱廊','Pillared hall')]
  const colors=['#854628','#1d4857','#866627']
  const caption=[t('长与宽','Footprint'),t('高度','Height'),t('院墙','Courts')]
  const labels=[t('各建筑按相同比例并排比较，图上的位置没有方位含义。','Shapes share one scale. Their placement does not suggest a site plan.'),
    t('两座建筑同高。第 7 章没有给出柱廊的高度。','Both buildings have the same height. No height is given for the pillared hall.'),
    t('同样的层数和用料。每层厚度及接合方式为示意。','The same materials and number of courses. Thicknesses and joints are illustrative.')]
  function drawing(mode){
   const height=mode===1,wall=mode===2
   let body=''
   if(wall){
    for(const [j,name] of [t('圣殿内院','Temple court'),t('王宫大院','Great court')].entries()){
      const x=14+j*202
      body+='<g transform="translate('+x+' 0)"><text x="87" y="29">'+name+'</text><rect x="0" y="48" width="174" height="24" fill="#884922"/><path d="M3 55Q40 62 93 56T172 57M5 66Q87 60 171 66" stroke="#bb7945" fill="none"/>'
      for(let j=0;j<3;j++)body+='<rect x="0" width="174" y="'+(74+j*26)+'" height="25" fill="#d3c2a2"/><path d="M'+(j%2?60:89)+' '+(74+j*26)+'v25" stroke="#fbf9f1" stroke-width="2"/>'
      body+='<text x="87" y="176">'+(j?'7:12':'6:36')+'</text></g>'
    }
   }else{
    const data=height?[[100,30],[60,30]]:[[100,50],[60,20],[50,30]]
    const scale=2.22
    let y=9
    data.forEach(([w,h],i)=>{
      const mid=y+scale*h/2
      body+='<text x="143" text-anchor="end" y="'+(mid+6)+'">'+names[i]+'</text><rect fill="'+colors[i]+'" x="156" y="'+y+'" width="'+(w*scale)+'" height="'+(h*scale)+'"/><text class="rd-number" x="'+(156+w*scale/2)+'" y="'+(mid+6)+'">'+w+' × '+h+'</text>'
      y+=h*scale+14
    })
   }
   return '<svg viewBox="0 0 404 '+(wall?196:height?166:266)+'" role="img" aria-label="'+caption[mode]+' · '+(wall?t('三层凿石，一层香柏木','Three courses of stone and one of cedar'):dataLabel(mode))+'">'+body+'</svg>'
  }
  function dataLabel(m){return names[0]+' 100 × '+(m?30:50)+', '+names[1]+' 60 × '+(m?30:20)+(m?'':', '+names[2]+' 50 × 30')+' '+units}
  const info=[
   [t('林宫比圣殿大多少？','How do their sizes compare?'),t('黎巴嫩林宫长一百肘、宽五十肘。圣殿主体长六十肘、宽二十肘。按长宽计算，林宫占地约为圣殿主体的 4.2 倍。王宫另有柱廊、审判厅和居所。','The forest hall measures 100 by 50 cubits and the temple proper 60 by 20. Its footprint is about 4.2 times that of the temple proper. The palace also includes a pillared hall, a hall of judgment and residences.'),[[6,2],[7,2],[7,6]]],
   [t('同高三十肘','Thirty cubits high'),t('这里比较长和高。圣殿用了七年建成，所罗门的宫室共用了十三年。经文没有单列林宫的工期。','Read length by height here. The temple took seven years and the whole royal residence thirteen. No separate duration is given for the forest hall.'),[[6,2],[6,38],[7,1],[7,2]]],
   [t('三层凿石，一层香柏木','Three courses of stone, one of cedar'),t('大院的做法呼应圣殿内院。读 7:12 时，留意经文还提到殿的哪一处。','The great court echoes the construction of the temple’s inner court. What other part of the temple does 7:12 mention?'),[[6,36],[7,12]]]
  ]
  return '<section class="royal-compare" tabindex="-1" data-anchor data-map-verse="12" id="'+(album?'palace':'route-palace')+'"><div class="rd-label">1 KINGS　6–7　 /　'+t('建筑对读','ARCHITECTURE')+'</div><h2>'+t('圣殿与王宫','Temple and palace')+'</h2><div class="rd-select" role="group" aria-label="'+t('比较项目','Compare')+'">'+caption.map((x,j)=>'<button type="button" data-royal="'+j+'" aria-pressed="'+(j===0)+'">'+x+'</button>').join('')+'</div><div aria-live="polite">'+info.map(([name,desc,refs],j)=>'<div class="rd-pane" data-compare="'+j+'" '+(j?'hidden':'')+'><div class="rd-graphic">'+drawing(j)+'<small>'+(j===2?'':(t('单位为肘。','Unit · cubits. ')))+labels[j]+'</small></div><div><h3>'+name+'</h3><p>'+desc+'</p><div class="rd-links">'+refs.map(([n,v])=>'<a href="'+href(n,v)+'">'+n+':'+v+' ↗</a>').join('')+'</div></div></div>').join('')+'</div><p class="rd-end">'+(album?t('下方四幅图依照经文次序，分别表现林宫、柱廊、审判厅和院落。','Four studies below follow the order of the account.'):'<a href="'+href(7,1).split('#')[0].replace('1kings7.html','temple.html')+'#palace">'+t('打开王宫图册','Open the palace gallery')+' ↗</a>')+'</p></section>'
 }
 document.addEventListener('click',event=>{
   const b=event.target.closest('[data-royal]');if(!b)return
   const parent=b.closest('.royal-compare')
   for(const btn of parent.querySelectorAll('[data-royal]'))btn.setAttribute('aria-pressed',String(b===btn))
   for(const el of parent.querySelectorAll('[data-compare]'))el.hidden=el.dataset.compare!==b.dataset.royal
 })
 return {compare}
})()
