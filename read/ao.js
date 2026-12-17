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
 // HelloAO can omit section labels. Keep live headings, verse runs and notes intact.
 // Keys below zero mark a paragraph break within a verse in Samuel.
 const reviewedSections={"RUT.1":{"1":["以利米勒全家迁往摩押","以利米勒全家遷往摩押"],"6":["拿俄米和路得回伯利恒","拿俄米和路得回伯利恆"]},"RUT.2":{"1":["路得在波阿斯田里捡麦穗","路得在波阿斯田裏撿麥穗"]},"RUT.3":{"1":["拿俄米替路得找归宿","拿俄米替路得找歸宿"]},"RUT.4":{"1":["波阿斯娶路得","波阿斯娶路得"],"13":["波阿斯和他的后代","波阿斯和他的後代"]},"1SA.1":{"1":["以利加拿和他的家眷在示罗","以利加拿和他的家眷在示羅"],"9":["哈拿和以利","哈拿和以利"],"19":["撒母耳出生和奉献","撒母耳出生和奉獻"]},"1SA.2":{"1":["哈拿的祷告","哈拿的禱告"],"12":["以利的两个儿子","以利的兩個兒子"],"18":["撒母耳在示罗","撒母耳在示羅"],"22":["以利和他的儿子","以利和他的兒子"],"27":["预言以利家遭祸","預言以利家遭禍"]},"1SA.3":{"1":["耶和华向撒母耳显现","耶和華向撒母耳顯現"]},"1SA.4":{"1":["约柜被掳","約櫃被擄"],"12":["以利的死","以利的死"],"19":["非尼哈遗孀的死","非尼哈遺孀的死"]},"1SA.5":{"1":["约柜在非利士人当中","約櫃在非利士人當中"]},"1SA.6":{"1":["送回约柜","送回約櫃"],"19":["约柜在基列·耶琳","約櫃在基列‧耶琳"]},"1SA.7":{"3":["撒母耳统治以色列","撒母耳統治以色列"]},"1SA.8":{"1":["以色列人要求立王","以色列人要求立王"]},"1SA.9":{"1":["扫罗见撒母耳","掃羅見撒母耳"],"25":["撒母耳膏扫罗作王","撒母耳膏掃羅作王"]},"1SA.10":{"17":["抽签得扫罗为王","抽籤得掃羅為王"]},"1SA.11":{"1":["扫罗击败亚扪人","掃羅擊敗亞捫人"]},"1SA.12":{"1":["撒母耳临别赠言","撒母耳臨別贈言"]},"1SA.13":{"1":["与非利士人争战","與非利士人爭戰"]},"1SA.14":{"1":["约拿单的勇敢战绩","約拿單的勇敢戰績"],"16":["非利士人败退","非利士人敗退"],"24":["战后发生的事件","戰後發生的事件"],"47":["扫罗的王权和家眷","掃羅的王權和家眷"]},"1SA.15":{"1":["与亚玛力人争战","與亞瑪力人爭戰"],"10":["扫罗被废","掃羅被廢"],"24":["扫罗认罪","掃羅認罪"]},"1SA.16":{"1":["大卫被膏立为王","大衛被膏立為王"],"14":["大卫在扫罗的宫里","大衛在掃羅的宮裏"]},"1SA.17":{"1":["歌利亚向以色列军挑战","歌利亞向以色列軍挑戰"],"12":["大卫在扫罗的营中","大衛在掃羅的營中"],"41":["大卫击杀歌利亚","大衛擊殺歌利亞"],"55":["大卫觐见扫罗","大衛覲見掃羅"]},"1SA.18":{"6":["扫罗妒忌大卫","掃羅妒忌大衛"],"17":["大卫娶扫罗的女儿","大衛娶掃羅的女兒"]},"1SA.19":{"1":["扫罗逼迫大卫","掃羅逼迫大衛"]},"1SA.20":{"1":["约拿单帮助大卫","約拿單幫助大衛"]},"1SA.21":{"1":["大卫逃离扫罗","大衛逃離掃羅"]},"1SA.22":{"1":["残杀祭司","殘殺祭司"]},"1SA.23":{"1":["大卫救基伊拉的居民","大衛救基伊拉的居民"],"14":["大卫在山地","大衛在山地"]},"1SA.24":{"1":["大卫饶扫罗的命","大衛饒掃羅的命"]},"1SA.25":{"1":["撒母耳去世","撒母耳去世"],"-1":["大卫和亚比该","大衛和亞比該"]},"1SA.26":{"1":["大卫又饶扫罗的命","大衛又饒掃羅的命"]},"1SA.27":{"1":["大卫在非利士人中间","大衛在非利士人中間"]},"1SA.28":{"3":["扫罗求问女巫","掃羅求問女巫"]},"1SA.29":{"1":["非利士人不要大卫","非利士人不要大衛"]},"1SA.30":{"1":["与亚玛力人争战","與亞瑪力人爭戰"]},"1SA.31":{"1":["扫罗和他儿子的死","掃羅和他兒子的死"]},"2SA.1":{"1":["大卫听到扫罗的死讯","大衛聽到掃羅的死訊"],"17":["大卫为扫罗和约拿单作哀歌","大衛為掃羅和約拿單作哀歌"]},"2SA.2":{"1":["大卫受膏作犹大王","大衛受膏作猶大王"],"8":["伊施波设作以色列王","伊施波設作以色列王"],"12":["扫罗家和大卫家争战","掃羅家和大衛家爭戰"]},"2SA.3":{"2":["大卫的儿子们","大衛的兒子們"],"6":["押尼珥投效大卫","押尼珥投效大衛"],"22":["押尼珥被杀","押尼珥被殺"],"31":["安葬押尼珥","安葬押尼珥"]},"2SA.4":{"1":["伊施波设被杀","伊施波設被殺"]},"2SA.5":{"1":["大卫作犹大和以色列王","大衛作猶大和以色列王"],"17":["战胜非利士人","戰勝非利士人"]},"2SA.6":{"1":["运约柜到耶路撒冷","運約櫃到耶路撒冷"]},"2SA.7":{"1":["拿单传信息给大卫","拿單傳信息給大衛"],"18":["大卫的祈祷和感恩","大衛的祈禱和感恩"]},"2SA.8":{"1":["耶和华使大卫得胜","耶和華使大衛得勝"]},"2SA.9":{"1":["大卫和米非波设","大衛和米非波設"]},"2SA.10":{"1":["击败亚扪人和亚兰人","擊敗亞捫人和亞蘭人"]},"2SA.11":{"1":["大卫和拔示巴","大衛和拔示巴"]},"2SA.12":{"1":["拿单的信息和大卫的悔改","拿單的信息和大衛的悔改"],"-15":["大卫的儿子夭折","大衛的兒子夭折"],"24":["所罗门出生","所羅門出生"],"26":["大卫攻取拉巴","大衛攻取拉巴"]},"2SA.13":{"1":["暗嫩和她玛","暗嫩和她瑪"],"23":["押沙龙为妹报仇","押沙龍為妹報仇"]},"2SA.14":{"1":["约押设法让押沙龙回来","約押設法讓押沙龍回來"],"25":["大卫饶恕押沙龙","大衛饒恕押沙龍"]},"2SA.15":{"1":["押沙龙阴谋造反","押沙龍陰謀造反"],"13":["大卫逃离耶路撒冷","大衛逃離耶路撒冷"]},"2SA.16":{"1":["大卫和洗巴","大衛和洗巴"],"5":["大卫和示每","大衛和示每"],"15":["押沙龙在耶路撒冷","押沙龍在耶路撒冷"]},"2SA.17":{"1":["户筛破坏亚希多弗的计谋","戶篩破壞亞希多弗的計謀"],"15":["大卫因接获警告而逃脱","大衛因接獲警告而逃脫"]},"2SA.18":{"1":["押沙龙败亡","押沙龍敗亡"],"19":["大卫听闻押沙龙死讯","大衛聽聞押沙龍死訊"]},"2SA.19":{"1":["约押劝谏王","約押勸諫王"],"-8":["大卫回耶路撒冷","大衛回耶路撒冷"],"-18":["大卫宽恕示每","大衛寬恕示每"],"24":["大卫善待米非波设","大衛善待米非波設"],"31":["大卫善待巴西莱","大衛善待巴西萊"],"40":["以色列人和犹大人为王起争论","以色列人和猶大人為王起爭論"]},"2SA.20":{"1":["示巴反叛","示巴反叛"]},"2SA.21":{"1":["扫罗的后代被处死","掃羅的後代被處死"],"15":["攻打非利士巨人","攻打非利士巨人"]},"2SA.22":{"1":["大卫的凯歌","大衛的凱歌"]},"2SA.23":{"1":["大卫的遗言","大衛的遺言"],"8":["大卫的勇士","大衛的勇士"]},"2SA.24":{"1":["大卫调查人口","大衛調查人口"]},"1KI.1":{"1":["大卫王的晚年","大衛王的晚年"],"5":["亚多尼雅谋篡王位","亞多尼雅謀篡王位"],"11":["所罗门被立为王","所羅門被立為王"]},"1KI.2":{"1":["大卫给所罗门的遗训","大衛給所羅門的遺訓"],"10":["大卫寿终","大衛壽終"],"13":["亚多尼雅的死","亞多尼雅的死"],"26":["亚比亚他被废和约押的死","亞比亞他被廢和約押的死"],"36":["示每的死","示每的死"]},"1KI.3":{"1":["所罗门祈祷求智慧","所羅門祈禱求智慧"],"16":["所罗门审断一件疑难的案件","所羅門審斷一件疑難的案件"]},"1KI.4":{"1":["所罗门的臣仆","所羅門的臣僕"],"20":["所罗门的富强","所羅門的富強"],"29":["所罗门的智慧","所羅門的智慧"]},"1KI.5":{"1":["所罗门准备建殿","所羅門準備建殿"]},"1KI.6":{"1":["所罗门建造圣殿","所羅門建造聖殿"],"11":["耶和华的约","耶和華的約"],"14":["殿内的设备","殿內的設備"],"23":["造二基路伯","造二基路伯"],"29":["殿的装饰","殿的裝飾"]},"1KI.7":{"1":["所罗门的王宫","所羅門的王宮"],"13":["户兰的工作","戶蘭的工作"],"15":["两支铜柱","兩支銅柱"],"23":["铜海","銅海"],"27":["铜座","銅座"],"40":["圣殿设备清单","聖殿設備清單"],"51":["殿工告竣","殿工告竣"]},"1KI.8":{"1":["运约柜入殿","運約櫃入殿"],"14":["所罗门向百姓讲话","所羅門向百姓講話"],"22":["所罗门的祷告","所羅門的禱告"],"54":["为民祝福","為民祝福"],"62":["奉献圣殿","奉獻聖殿"]},"1KI.9":{"1":["耶和华再向所罗门显现","耶和華再向所羅門顯現"],"10":["所罗门跟希兰订约","所羅門跟希蘭訂約"],"15":["所罗门其他政绩","所羅門其他政績"]},"1KI.10":{"1":["示巴女王拜访所罗门","示巴女王拜訪所羅門"],"14":["所罗门的财富","所羅門的財富"],"26":["所罗门的车骑","所羅門的車騎"]},"1KI.11":{"1":["所罗门离弃 神","所羅門離棄上帝"],"14":["所罗门的敌人","所羅門的敵人"],"26":["神给耶罗波安的应许","上帝給耶羅波安的應許"],"41":["所罗门去世","所羅門去世"]},"1KI.12":{"1":["北方的支派反叛","北方的支派反叛"],"21":["示玛雅的预言","示瑪雅的預言"],"25":["耶罗波安离弃 神","耶羅波安離棄上帝"],"32":["在伯特利拜牛犊被定罪","在伯特利拜牛犢被定罪"]},"1KI.13":{"11":["伯特利的老先知","伯特利的老先知"],"33":["耶罗波安的严重罪行","耶羅波安的嚴重罪行"]},"1KI.14":{"1":["耶罗波安的儿子去世","耶羅波安的兒子去世"],"19":["耶罗波安去世","耶羅波安去世"],"21":["犹大王罗波安","猶大王羅波安"]},"1KI.15":{"1":["犹大王亚比央","猶大王亞比央"],"9":["犹大王亚撒","猶大王亞撒"],"25":["以色列王拿答","以色列王拿答"],"33":["以色列王巴沙","以色列王巴沙"]},"1KI.16":{"8":["以色列王以拉","以色列王以拉"],"15":["以色列王心利","以色列王心利"],"21":["以色列王暗利","以色列王暗利"],"29":["以色列王亚哈","以色列王亞哈"]},"1KI.17":{"1":["以利亚和旱灾","以利亞和旱災"],"8":["以利亚和撒勒法的寡妇","以利亞和撒勒法的寡婦"]},"1KI.18":{"1":["以利亚和巴力的先知们","以利亞和巴力的先知們"],"41":["旱灾停止","旱災停止"]},"1KI.19":{"1":["以利亚在何烈山上","以利亞在何烈山上"],"19":["以利沙蒙选召","以利沙蒙選召"]},"1KI.20":{"1":["与亚兰人争战","與亞蘭人爭戰"],"23":["亚兰人第二次来犯","亞蘭人第二次來犯"],"35":["先知责亚哈纵敌","先知責亞哈縱敵"]},"1KI.21":{"1":["拿伯的葡萄园","拿伯的葡萄園"]},"1KI.22":{"1":["先知米该雅警告亚哈","先知米該雅警告亞哈"],"29":["亚哈阵亡","亞哈陣亡"],"41":["犹大王约沙法","猶大王約沙法"],"51":["以色列王亚哈谢","以色列王亞哈謝"]},"JHN.20":{"1":["耶稣复活","耶穌復活"],"11":["向抹大拉的马利亚显现","向抹大拉的馬利亞顯現"],"19":["向门徒显现","向門徒顯現"],"24":["耶稣和多马","耶穌和多馬"],"30":["本书的目的","本書的目的"]}};
 function withTitles(content,id,edition){
   const labels=reviewedSections[id];
   if(!labels)return content;
   const restored=[];
   let pending=false;
   for(let item of content){
     if(item.type==='heading')pending=true;
     if(item.type==='verse'){
       const n=item.number;
       const start=labels[n]?.[edition];
       if(start&&!pending)restored.push({type:'heading',content:[start]});
       pending=false;
       const within=labels[-n]?.[edition];
       if(within&&!item.content.some(x=>x.heading!=null)){
         const j=item.content.findIndex(x=>x.lineBreak&&x.paragraph);
         if(j>0&&j<item.content.length-1){
           const parts=item.content.slice();
           parts.splice(j,0,{heading:within});
           item={...item,content:parts};
         }
       }
     }
     restored.push(item);
   }
   return restored;
 }
 function parse(data,b,n,i){
   const ch=data.chapter, id=b+'.'+n, total=db.books[b][2][n-1];
   if(data.translation?.id!==codes[i]||data.book?.id!==b||ch?.number!==n||!Array.isArray(ch.content))throw Error('chapter');
   const notes=new Map(ch.footnotes.map(x=>[x.noteId,x])),used=new Set();
   const numbers=[],layout=[],headings=[],titles={},tails={},fixes=[],active=[];
   let hn=0,block=null,waiting=[],prev=0;
   const push=(type,contents)=>{block=[type,contents];layout.push(block)};
   for(const item of withTitles(ch.content,id,i)){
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
