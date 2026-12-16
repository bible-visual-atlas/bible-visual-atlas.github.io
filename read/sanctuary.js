// Editorial notes, distinct from the four scripture texts. The same data feeds the book and the companion.
window.KingsHouse=(()=>{
const contents=[
 [0,'6:1–4, 37–38','ashlar','殿体与殿廊','House and porch','主体长60、宽20、高30肘。廊横跨20肘，向前伸10肘，另计。第四年二月开工，第十一年八月完工，经文记为七年。','The house measures 60 × 20 × 30 cubits. The porch spans 20 and projects another 10. Work began in month two of year four and ended in month eight of year eleven. The account calls it seven years.'],
 [0,'6:5–10, 36','ashlar','旁屋与内院','Side rooms and inner court','三层旁屋每层高5肘，由下而上宽5、6、7肘。梁搁在墙坎，楼梯连通各层。内院用三层凿石、一层香柏木。','Three storeys, each 5 cubits high, widen from 5 to 6 to 7 cubits. Beams rest on ledges, with stairs between levels. The inner court uses three courses of cut stone and one of cedar.'],
 [0,'6:14–22, 30','lamps','从石墙到金面','From stone to gold','外殿长40肘，内殿长宽高各20肘。香柏木遮住石墙，中文记松木铺地，内外殿地板又贴金。内殿前有包金的香柏木坛和金链。','The main hall is 40 cubits long. The inner room is a 20-cubit cube. Cedar conceals the stonework. Both wooden floors are overlaid with gold. Note the gold-covered cedar altar and the chains before the inner room.'],
 [0,'6:23–28','wings','两个基路伯','Two cherubim','橄榄木包金，两像同形同大，各高10肘。每像双翼各长5肘，翼展10肘。外侧触墙，内侧相接。约柜到8章6–7节才安放在翼下。','Two matching figures of gilded olivewood, each 10 cubits tall. Each has two 5-cubit wings. Outer tips touch the walls, inner tips meet. In 8:6–7 the ark is placed beneath them.'],
 [0,'6:18, 29–35','leaf','木雕、门扇与地板','Carvings, doors and floor','野瓜、初开的花见于木壁，内外殿墙及门上另有基路伯、棕树与花。内殿用橄榄木双门，外殿用橄榄木框，两扇松木门各能折成两扇。金贴着浮雕起伏。','Gourds and opening flowers appear on cedar. Walls and doors also bear cherubim, palms and flowers. Olivewood doors lead inward. The outer doorway has an olivewood frame and two folding leaves, each in two parts. Gold follows the relief.'],
 [1,'7:13–17, 21–22','portico','雅斤与波阿斯','Jakin and Boaz','铜匠户兰铸两柱，右雅斤、左波阿斯。柱身各高18肘、围12肘，另有高5肘的柱顶各一。按经文的左右读，不能把画面朝向直接套进去。','The bronze worker casts two shafts, each 18 cubits high and 12 around. Each has a 5-cubit capital. The text names Jakin (Jachin) on the right and Boaz on the left. The viewer’s orientation may be reversed.'],
 [1,'7:17–20, 41–42','capital','网饰与四百石榴','Networks and 400 pomegranates','两个网子罩住鼓起的柱顶，配链索、百合花饰。每网两行，共200个石榴，两网合计400个。7:19 的四肘，中文记为径，NIV 记为高。图中不据此限定花形。','Two lattices cover the rounded capitals, with chains and lily work. Each network has two rows of pomegranates, 200 per capital, 400 in all. In 7:19 the Chinese text gives four cubits across, the NIV four high. The exact profile is left open.'],
 [1,'7:23–26, 44','bronzesea','一座铜海与十二只牛','One Sea and twelve oxen','圆器直径10肘，高5肘，围30肘，厚一掌，容2,000罢特。口沿如杯边和百合花。下面两行野瓜，每肘十瓜。牛头朝外，东南西北各3只。','Diameter 10 cubits, height 5, circumference 30, thickness one handbreadth. It holds 2,000 baths. The cup-like rim flares like a lily, with two rows of gourds below, ten per cubit. Three oxen face out in each direction.'],
 [1,'7:27–37, 43','wheels','十个带轮铜座','Ten wheeled stands','每座长宽各4肘、高3肘。四轮各高1½肘，配轴与四角盆架。圆架高半肘。方形心子和撑子上有狮子、牛、基路伯、棕树和璎珞等纹饰。','Each stand is 4 cubits square and 3 high. Four wheels, each 1½ cubits across, have axles. Note the corner supports and a half-cubit circular band. Panels and supports bear lions, oxen, cherubim, palms and garlands.'],
 [1,'7:38–39, 43','wheels','十个盆，一座一盆','Ten basins, one per stand','每盆直径4肘、容40罢特。殿门两侧各放5套，铜海另放在右旁南边。盆的直径与方座的边长相同，别把圆口和盆口混为一处。','Each basin measures 4 cubits across and holds 40 baths. Five sets stand on either side. The Sea stands separately to the south. The basin diameter equals the side of the stand, distinct from the opening in its support.'],
 [1,'7:40–47','','铜制用具与铸造','Other implements and casting','清单另列盆、铲子、盘子，没有逐一给数目。铜器在约旦平原疏割与撒拉但之间用胶泥铸造。器物甚多，未称总重。','The list also names pots or bowls, shovels and sprinkling bowls without individual counts. The bronzework was cast in clay in the Jordan plain between Sukkoth and Zarethan. No total weight was taken.'],
 [2,'7:48','vessels','金坛与陈设饼的金桌','Altar and table','把金坛与6章20–22节的坛对读。金桌用来陈设饼。本处没有给出桌子的长宽，也没有给出饼的数目。','Read the altar alongside 6:20–22. The gold table holds the bread of the Presence. This verse gives neither the dimensions of the table nor the number of loaves.'],
 [2,'7:49','lamps','十座精金灯台','Ten gold lampstands','内殿前右五座、左五座。另有金花、灯盏和蜡剪。这里可数的是灯台，不能据此推断每座分几枝。','Five stands on the right and five on the left before the inner sanctuary, with flowers, lamps and tongs. The number of stands does not establish the number of branches.'],
 [2,'7:50','vessels','小器物与门枢','Utensils and hinges','杯、盘、镊子、调羹、火鼎，以及至圣所和外殿的门枢都列入清单。具体数目未载。','The list includes bowls, dishes, implements, firepans and the fittings for the doors of the inner room and main hall. Individual quantities are not supplied.'],
 [2,'7:51','','另存府库的奉献','Gifts kept in the treasuries','大卫分别为圣的金、银和器皿收入府库。它们另有来历，不重复计算在户兰的铜器清单中。','The silver, gold and objects dedicated by David are deposited in the treasuries. These gifts have a distinct origin and are counted separately from the bronze work.']
];
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function drawing(id,t){
 const label=(x,y,s,sz=19,c='#213b48')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'">'+s+'</text>';
 const path=(d,c='#94703a',width=1.5)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="none"/>';
 const box=(x,y,w,h,color='#ecdbb7')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" stroke="#967242" stroke-width="1.3"/>';
 const dims=(a,b,y,s)=>path('M'+a+' '+(y+6)+'v-12m0 6H'+b+'m0 -6v12')+label((a+b)/2,y-9,s,18);
 const drawings={
  house:()=>[234,dims(26,458,42,t('主体 60 肘','House · 60 cubits'))+[[26,144,20],[170,288,40],[458,72,10]].map(([x,w,n],i)=>box(x,58,w,144,['#21404d','#ebd5a9','#f6ecda'][i])+label(x+w/2,137,n,26,i?'#183541':'#ffebbe')+label(x+w/2,226,[t('内殿','Inner'),t('外殿','Hall'),t('廊','Porch')][i])).join('')+path('M170 113V147 M458 113V147 M530 113V147','#fffefa',6)+path('M14 58V202M9 58H19M9 202H19')+label(558,137,20,19)],
  ledges:()=>[327,box(388,18,22,287,'#b99865')+path('M80 16H234V110H252V200H270V290H80Z','#21404d',3)+
  [[234,20,7],[252,110,6],[270,200,5]].map(([x,y,n])=>box(x,y,388-x,90,'#fffbef')+box(x-16,y+84,404-x,7,'#99612d')+label((388+x)/2,y+49,n,24)).join('')+
  label(158,144,t('殿墙','Wall'),22)+label(158,173,t('墙坎','Ledges'))+path('M197 165L237 196H251')+
  label(476,69,t('上层','Upper'))+label(476,159,t('中层','Middle'))+label(476,249,t('下层','Lower'))+
  label(284,319,t('宽度以肘计 · 每层高 5 肘','Widths in cubits · Each level 5 high'),19)],
  span:()=>[395,dims(30,550,33,t('内殿宽 20 肘','Room width · 20 cubits'))+path('M30 43V343H550V43','#264755',5)+times(4,i=>label(95+i*130,72,5,21)+path('M'+(30+i*130)+' 80v13h130V80'))+
  [160,420].map(x=>'<g transform="translate('+x+' 109)"><path d="M-130 0H130Q115 29 14 29L23 233H-23L-14 29Q-115 29-130 0" fill="#b18a49" stroke="#805f2c" stroke-width="1.5"/><circle r="13" cy="-13" fill="#b18a49"/>'+times(5,i=>path('M-'+(26+i*17)+' 1l-11 '+(26-i*2)+'M'+(26+i*17)+' 1l11 '+(26-i*2),'#eddaae'))+'</g>').join('')+
  '<circle cx="290" cy="109" r="5" fill="#a84128"/>'+path('M290 117V179','#a84128')+label(290,205,t('相接','Touch'),18,'#954026')+dims(30,290,382,t('翼展 10','Span 10'))+dims(290,550,382,t('翼展 10','Span 10'))],
  oxen:()=>[325,'<circle cx="290" cy="163" r="108" stroke="#955626" stroke-width="8" fill="#d5e3e1"/><circle cx="290" cy="163" r="93" stroke="#769791" fill="none"/>'+
  times(4,d=>'<g transform="translate(290 163) rotate('+d*90+')">'+times(3,j=>'<g data-ox transform="translate('+((j-1)*39)+' -108)"><path d="M-9 36L-11 6L-15 0L-8 -4L-5 -16H5L8 -4L15 0L11 6L9 36Z" fill="#975229"/><path d="M-14 -11Q0 5 14 -11M0 36V50" stroke="#56361f" fill="none" stroke-width="3"/></g>')+'</g>')+label(290,23,t('北','N'),21)+label(290,318,t('南','S'),21)+label(122,170,t('西','W'),21)+label(458,170,t('东','E'),21)+label(290,159,t('铜海','Sea'),24)+label(290,185,'4 × 3',18)],
  stands:()=>[260,box(32,52,232,154,'#203d49')+box(264,52,40,154,'#ebd6af')+label(148,119,t('殿门两侧','Beside the house'),20,'#ffe9bd')+label(148,152,t('各五套','Five per side'),19,'#fff')+
  [25,233].map(y=>times(5,i=>'<g data-basin>'+box(36+i*47,y-16,32,32,'#a56337')+'<circle cx="'+(52+i*47)+'" cy="'+y+'" r="13" fill="#d4e4df" stroke="#603411" stroke-width="2"/></g>')+label(347,y+6,y<100?t('北','North'):t('南','South'),18)).join('')+path('M304 110V149','#fcf9ef',6)+'<circle cx="456" cy="203" r="40" fill="#c8dbd6" stroke="#96552d" stroke-width="5"/>'+label(456,210,t('海','Sea'))+label(456,121,t('右旁 · 南边','To the south'),18)+path('M456 132v22')]
 };
 const [height,image]=drawings[id]();
 return '<svg class="house-svg" viewBox="0 0 580 '+height+'" aria-hidden="true">'+image+'</svg>';
}
const groupNames=t=>[t('殿体与木作','Structure'),t('铜器','Bronze'),t('金器与府库','Gold and gifts')];
function inventory(t,href){
 const names=groupNames(t);
 return '<div class="house-inventory"><div class="house-tabs">'+names.map((s,i)=>'<button type="button" data-house-group="'+i+'" aria-pressed="'+(i===1)+'">'+s+'</button>').join('')+'</div>'+names.map((_,g)=>'<div class="house-list" data-house-list="'+g+'" '+(g===1?'':'hidden')+'>'+contents.filter(obj=>obj[0]===g).map(([,r,id,z,e,zh,en])=>{
  const [n,v]=r.match(/\d+/g);
  return '<section class="house-row"><div><strong>'+t(z,e)+'</strong><a href="'+href(n,v)+'">'+r+' ↗</a></div><p>'+t(zh,en)+'</p></section>';
 }).join('')+'</div>').join('')+'</div>';
}
document.addEventListener('click',event=>{
 const choice=event.target.closest('button[data-house-group]');
 if(!choice)return;
 const panel=choice.closest('.house-inventory'),id=choice.dataset.houseGroup;
 panel.querySelectorAll('[data-house-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.houseGroup===id)));
 panel.querySelectorAll('[data-house-list]').forEach(s=>s.hidden=s.dataset.houseList!==id);
});
return {drawing,inventory};
})();
