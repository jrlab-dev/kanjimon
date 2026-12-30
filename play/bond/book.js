if(window.Kizuna)(()=>{
'use strict';
const B=Kizuna,{Tablets:T,Bond}=KizunaArt;
let dialog,tab,query,page,queue,area,focus,place,letters,answer,scroll=0;
const btn=(id,text,css='')=>'<button type="button" class="'+css+'" data-k="'+id+'">'+text+'</button>';
const rowOf=w=>T.plan.find(r=>B.fourById[r.id]===w);
const eligible=c=>caught.has(IDX[c])&&!bodies.has(IDX[c]);
const unlock='けんきゅうじょの けんきゅうが すすむと つかえるよ。';
let gift=false;
const early=()=>!(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))&&B.stoneWords().length>0;
const available=w=>B.known().has(w);
function preferred(words){
 const ready=w=>!B.group(w).missing.length;
 return words.find(ready)||words.find(w=>[...w].every(eligible))||words[0]
}
const starter='花火山';
const trioOwned=()=>early()&&[...starter].every(eligible);
const trioReady=()=>trioOwned()&&[...starter].every(c=>party.includes(IDX[c]));
function trioControl(){
 if(!trioOwned())return '';
 if(trioReady())return '<div class="kb-ready-three">✓ ３体が 手もちに いるよ！</div>';
 return btn('trio','花・火・山を 手もちに 入れる','go')
}
function stoneTile(w,preferredWord){
 const missing=[...w].filter(c=>!eligible(c)).length;
 const name=missing?'あと '+missing+'体':Q.needForms(w,true).length?'✨'+Q.needForms(w,true).join('・'):B.group(w).missing.length?'なかま ✓':'手もち ✓';
 return btn('see:'+w,w+'<small>'+name+'</small>',missing?'waiting':preferredWord===w?'bright':'found')
}
function tablet(){
 const list=B.stoneWords(),w=preferred(list);
 const hint=Q.needForms('火山',true).length?'✨は べつの よみ。わざを おして みつけよう！':trioReady()?'「火」を えらぶと、花火も 火山も！':trioOwned()?'３体で ２つの わざが つかえるよ！':'わざを おすと、なかまの ばしょが わかるよ。';
 let html='<div class="kb-slate"><div class="kb-gold">✦　１ねんせいの ごほうび　✦</div>'+
    '<h2>ふたりわざの 石板</h2><div class="kb-pairs">'+list.slice(0,3).map(v=>stoneTile(v,w)).join('')+'</div>'+
    '<p>'+hint+'</p>'+meter()+'</div>';
 html+=trioControl()+btn('try:'+w,'「'+w+'」を ためしてみる　›',trioOwned()&&!trioReady()?'wide':'go')+
    '<p class="kb-free-try">れんしゅうでは きずなは へらないよ。</p>';
 show('石板を 手に入れた！',html)
}
B.presentTablet=next=>{
 if(bondTablet||(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))||newGamePlus.cycle>0){next?.();return}
 bondTablet=true;bondGauge=Math.max(2,bondGauge);
 const saved=save();
 gift=true;place=false;queue=[];query='';page=tab=scroll=0;
 tablet();
 if(!saved)dialog.querySelector('section').insertAdjacentHTML('afterbegin','<p>保存できなかったよ。とじるときに もういちど 保存するね。</p>');
 dialog.addEventListener('close',()=>{
  gift=false;if(!saved)save();next?.()
 },{once:true});
 snd('get')
};
function stoneLibrary(){
 const list=B.stoneWords(),w=preferred(list);
 let html='<nav>'+btn('tab:0','石板のわざ','on')+btn('tab:3','ふくしゅう')+'</nav>'+
  '<div class="kb-hint">'+meter()+'<p>なかまを ふたり 手もちに 入れよう。きずな２つで ふたりわざ！</p></div>';
 if(!trioReady())html+=trioControl();
 for(const v of [w,...list.filter(k=>k!==w)]){
  const missing=[...v].filter(c=>!eligible(c));
  const note=missing.length?'あと '+missing.length+'体':Q.needForms(v,true).length?'✨'+Q.needForms(v,true).join('・'):B.group(v).missing.length?'手もちに 入れる':'手もちに いるよ';
  html+=line(v,v,note,missing.length===0)
 }
 html+='<p>ぼうけんを すすめると、わざが ふえるよ。</p>';
 show('石板のわざ　'+list.length+' / 7',html)
}
function labHint(w){
 const parts=w==='電光石火'?['電光','石火']:[w];
 const missing=parts.filter(k=>!jukugo.has(k));
 const needed=[...new Set(missing.flatMap(k=>Q.needForms(k)))];
 return 'けんきゅうじょで「'+(missing.length?missing:parts).join('」「')+'」を あわせよう。'+
    (needed.length?'<br>たりない いろちがい<br>'+needed.map(c=>'「'+c+'」'+(CHAR_STAGE[c]+1)+'番　'+sumikaOf(IDX[c])).join('<br>'):'')
}
B.labGuide=()=>{
 let hint=document.getElementById('kbLabGuide');
 if(!B.stoneWords().length||yoji.has('電光石火')||((jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))&&jukugo.has('電光')&&jukugo.has('石火'))){hint?.remove();return}
 if(!hint){
  hint=document.createElement('button');hint.type='button';hint.id='kbLabGuide';
  document.getElementById('yojiCard').before(hint);
  hint.onclick=()=>{
   if(!(jukugoFuseUnlocked||(Q.scope()&&Q.labReady())))return B.book();
   place=false;queue=[];query='';tab=1;page=scroll=0;detail('電光石火')
  }
 }
 hint.textContent=(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))?'✦ 電光と 石火を あわせよう　›':'✦ がったいは 研究中。石板のわざへ　›'
};
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function show(title,body){
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='kbBook';dialog.setAttribute('aria-label','合体わざと ふくしゅう');
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('click',e=>{
   const node=e.target.closest('[data-k]');if(node?.isConnected)act(...node.dataset.k.split(':'))
  });
  dialog.addEventListener('close',()=>B.libraryLabel());
  document.body.append(dialog)
 }
 dialog.innerHTML='<header><strong>'+title+'</strong>'+btn('close',gift?(title==='石板を 手に入れた！'?'あとで':'つぎへ ›'):place?'村へ ×':'とじる ×')+'</header><section>'+body+'</section>';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;dialog.querySelector('button').focus({preventScroll:true})
}
function clue(w){
 if(!(jukugoFuseUnlocked||(Q.scope()&&Q.labReady())))return unlock;
 if(w==='電光石火')return labHint(w);
 const r=rowOf(w);
 if(r){
  const {flags,n}=B.rewards();
  if(r.area===4)return '４地区の はた　'+flags.size+' / 4';
  return T.labels[r.area]+'の はた'+(flags.has(r.area)?' ✓':'')+(r.min>3?' ＋ 村人 '+Math.min(n,r.min)+' / '+r.min+'人':'')
 }
 if(w.length===2)return labHint(w);
 if(yojiFuseDefOf(w)?.fuse)return '「'+w.slice(0,2)+'」と「'+w.slice(2)+'」を 見つけて、けんきゅうじょで あわせよう。';
 const zone=ZONE_FOR_YOJI[w];
 return zone?zone+'番　'+STAGE_DEFS[zone-1].name+'の ふたごに いどもう。':'ふたごの もんばんを さがそう。'
}
const meter=()=>'<span class="kb-dots">きずな　'+'◆'.repeat(bondGauge)+'◇'.repeat(3-bondGauge)+'</span>';
const mask=w=>[...w].map((c,i)=>i%2?'？':c).join('');
function library(){
 if(early()&&tab!==3)return stoneLibrary();
 const open=B.known();
 const header=early()?btn('tab:0','石板のわざ')+btn('tab:3','ふくしゅう','on'):['二字','四字','つかえる','ふくしゅう'].map((s,i)=>btn('tab:'+i,s,tab===i?'on':'')).join('');
 let s='<nav>'+header+'</nav>';
 if(tab===3){
  s+='<div class="kb-hint">'+meter()+'<p>まちがえた字を よんでみよう。できたら きずな＋１。３つまで たまるよ。</p></div>';
  if(!bondReview.size)s+='<h3>いまは ぜんぶ できたよ！</h3>';
  else s+='<div class="kb-chars">'+[...bondReview].map(c=>btn('retry:'+c,c)).join('')+'</div>';
  show('ふくしゅう　'+bondReview.size+'字',s);return
 }
 let list=(tab===0?JUKUGO:tab===1?YOJIJUKUGO:[...open].map(B.word).filter(j=>!B.group(j.w).missing.length));
 const total=list.length,found=list.filter(a=>open.has(a.w)).length;
 s+='<div class="kb-hint">'+meter()+'<p>'+(!(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))?unlock:tab===2?'手もちが そろった わざ。二字は 絆２、四字は 絆３。':'バトルで よめた わざは、ここで もう一度 見られるよ。')+'</p></div>';
 s+='<input type="search" aria-label="字や よみで さがす" maxlength="18" placeholder="字や よみで さがす" value="'+safe(query)+'"><div id="kbRows"></div>';
 show('合体わざ　'+found+' / '+total,s);
 const search=dialog.querySelector('input');
 function rows(){
  const q=query.trim().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  const filtered=list.filter(a=>a.w.includes(q)||a.y.includes(q)).sort((a,b)=>Number(open.has(b.w))-Number(open.has(a.w))||Number(bondLearned.has(b.w))-Number(bondLearned.has(a.w)));
  const pages=Math.max(1,Math.ceil(filtered.length/12));page=Math.min(page,pages-1);
  let out='<div class="kb-pages">'+(page?btn('prev','‹ 前へ'):'<span></span>')+'<b>'+(page+1)+' / '+pages+'</b>'+(page+1<pages?btn('next','次へ ›'):'<span></span>')+'</div>';
  if(!filtered.length)out+='<h3>'+(tab===2?'「二字」「四字」で なかまを そろえよう。':'ほかの 字で さがそう。')+'</h3>';
  for(const {w} of filtered.slice(page*12,page*12+12)){
   const ok=open.has(w),v=B.group(w);
   const note=ok?(bondLearned.has(w)?'▶ もう一度':v.needs.length?'✨'+v.needs.join('・'):v.missing.length?'あと '+v.missing.length+'体':'平均 Lv'+v.level):rowOf(w)?'村の石板':'ヒント';
   out+=line(w,ok?w:mask(w),note,ok)
  }
  dialog.querySelector('#kbRows').innerHTML=out
 }
 search.oninput=()=>{query=search.value;page=0;rows()};rows()
}
function line(w,text,note,lit){
 return btn('see:'+w,'<b>'+text+'</b><small>'+note+' ›</small>','kb-row'+(lit?' lit':''))
}
function stoneList(){
 const {flags,rows}=B.rewards();queue=[];
 let s='<div class="kb-hint">おてつだい３問で はたを立てよう！<br>村人が10人・30人になると、はたのある 場所に 石板が ふえるよ。</div>';
 for(const i of [area,...[0,1,2,3,4].filter(x=>x!==area)]){
  s+='<h3>'+T.labels[i]+(flags.has(i)?'　⚑':'')+'</h3>';
  for(const r of T.plan.filter(x=>x.area===i)){
   const w=B.fourById[r.id],got=rows.includes(r);
   s+=line(w,got?w:mask(w),got?'石板を見る':clue(w),got)
  }
 }
 show('伝説の石板　'+rows.length+' / 13',s)
}
function tiles(w,review=false){
 return '<div class="kb-tiles">'+[...w].map(c=>'<b class="'+(eligible(c)?'yes':'no')+'">'+c+'<small>'+(review?'':!eligible(c)?'？':Q.needForms(w,true).includes(c)?'✨':'✓')+'</small></b>').join('')+'</div>'
}
function back(){return btn('back',place?'石板の 一覧へ':'わざの 一覧へ','wide')}
function detail(w,win=false){
 focus=w;
 const a=B.word(w),r=rowOf(w),{rows,flags,n}=B.rewards(),open=place?rows.includes(r):B.known().has(w);
 if(!open){
  let go='';
  if(place){
   const i=r.area===4?[0,1,2,3].find(j=>!flags.has(j)):r.area;
   go=n<3||flags.has(i)?btn('invite','なかまを よぶ','go'):btn('visit:'+i,T.labels[i]+'へ 行く','go')
  }
  show('わざの ヒント','<div class="kb-prize"><strong>'+mask(w)+'</strong><p>'+clue(w)+'</p></div>'+go+back());return
 }
 const team=B.group(w),missing=team.chars.filter(c=>!eligible(c));
 const rank=Bond.tier(a,bondLearned,JUKUGO_REVERSE_PAIR);
 let s='<div class="kb-prize">✦　'+(win?'伝説の石板を 手に入れた！':Bond.tiers[rank]+'　きずな '+Bond.cost[rank])+'　✦'+tiles(w)+'<p>'+a.y+'</p>'+a.mean+'</div>';
 if(win)s+='<div class="kb-voice"><img src="images/bust/mob_ojii_b_ureshii.webp" alt="おじいさん">'+r.line+'</div>';
 if(queue.length>1)s+=btn('more','次の 石板へ　あと '+(queue.length-1)+'枚','go');
 if(!available(w)){
  show(win?'伝説の石板':'石板の れんしゅう',s+'<p>'+unlock+'</p>'+btn('practice','よみを れんしゅう ›','go')+back());return
 }
 const stone=B.stoneWords().includes(w);
 if(stone)s+=btn('practice','石板で ためす　›','go');
 if(missing.length){
  s+='<h3>あと '+missing.length+'字を なかまに しよう！</h3>';
  for(const c of missing)s+='<div class="kb-hint">「'+c+'」　'+(bodies.has(IDX[c])?(STAGE_DEFS[soulZone[IDX[c]]-1]?.name||sumikaOf(IDX[c]))+'で たましいを さがそう':(CHAR_STAGE[c]+1)+'番　'+sumikaOf(IDX[c]))+'</div>'
 }else if(team.needs.length){
  s+='<p>'+Q.needText(team.needs)+'</p>'+team.needs.map(c=>btn('form:'+c,'✨ '+c+'の べつの よみ','go')).join('');
 }else{
  const g=KizunaArt.TeamSkill.inspect(w,team.chars,c=>levelOf(IDX[c]));
  s+='<p>'+g.n+'体の平均 Lv'+g.level+'　'+(g.n<w.length?'同じ字は １体で いいよ。':'')+'</p>';
  if(team.missing.length)s+=trioOwned()&&(w==='花火'||w==='火山')?trioControl():btn('equip','この'+g.n+'体を 手もちに 入れる','go');
  else s+='<p>✓ 手もちが そろったよ！ きずなを '+Bond.cost[rank]+'つ ためて「'+w[0]+'」を えらぼう。</p>';
  if(autoPick&&stone)s+='<p>ＡＵＴＯだと 手もちが かわることが あるよ。</p>'+btn('manual','じぶんで えらぶ（ＡＵＴＯを切る）','wide');
  if(place)s+=btn('practice','よみを れんしゅう ›','go')
 }
 if(!team.needs.length&&stone&&(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))&&!jukugo.has(w))s+='<div class="kb-hint">石板の わざは つかえるよ！<br>ずかんに のせるには、'+labHint(w)+'</div>';
 if(!place&&early()&&!missing.length&&!team.needs.length)s+='<p>はじめての あいては まず１もん。ふたりの どちらかを えらんで「ふたりわざ」を おそう！</p>';
 if(!place&&!team.needs.length&&(jukugoFuseUnlocked||(Q.scope()&&Q.labReady())))s+=w.length===4&&!window.KanjimonGameI18n?.active?'<p>クイックバトルでは きずな３で さいしょから つかえるよ。よめたら ボスも 一撃必殺！</p>':'<p>正解で きずな＋１。はじめての相手には まず ふつうの こうげき。１体に わざは１回だよ。</p>';
 if(bondLearned.has(w))s+=btn('replay','▶　わざを もう一度 見る','go');
 if(rank===0&&JUKUGO_REVERSE_PAIR[w]&&(!early()||available(JUKUGO_REVERSE_PAIR[w])))s+='<p>「'+w+'」と「'+JUKUGO_REVERSE_PAIR[w]+'」を バトルで よむと レアに！</p>';
 if(!place&&r&&!rows.includes(r))s+='<p>村の石板　'+clue(w)+'</p>';
 show(win?'★ '+T.labels[r.area]+'からの おれい':early()?'ふたりわざ':'合体わざ',s+back())
}
function equip(trio=false){
 if(trio?!trioOwned():!available(focus))return;
 const chars=trio?starter:focus;
 const arr=[...new Set([...chars].map(c=>IDX[c]).concat(party))].slice(0,4);
 if(!arr.every(i=>eligible(K[i].c)))return;
 const old=party;party=arr;
 const undo=Q.equipReadings(trio?'花火':focus);
 if(!save()){undo();party=old;show('保存できませんでした',back());return}
 if(trio){snd('get');gift?tablet():stoneLibrary();return}
 detail(focus)
}
function quiz(c){
 const a=c?K[IDX[c]]:B.word(focus);
 const y=c?a.y.split('／')[0]:a.y;
 letters=c||'';answer=y;
 const pool=!c&&focus.length===2?JUKUGO:YOJIJUKUGO;
 const bad=c?pickWrongReadings(IDX[c],a.y.split('／'),CHAR_STAGE[c]+1,2):B.shuffle([...new Set(pool.filter(j=>Math.abs(j.y.length-y.length)<=1).map(j=>j.y))].filter(r=>r!==y)).slice(0,2);
 const opts=B.shuffle([y,...bad]);if(!c&&available(focus))B.prepare(focus);
 show(c?'ふくしゅう':'わざの れんしゅう','<div class="kb-prize">'+tiles(c||focus,!!c)+'なんて よむ？</div>'+opts.map(v=>btn('read:'+v,v,'wide')).join('')+btn(c?'back':'see:'+focus,'もどる','wide'))
}
function check(y){
 if(!answer)return;
 const correct=answer;answer=null;
 if(y!==correct){
  sfxWrong();show('もうひといき！','<div class="kb-prize">'+(letters||focus)+'　'+correct+'</div>'+btn(letters?'retry:'+letters:'practice','もう一度 よむ','go')+back());return
 }
 if(!letters){
  const a=B.word(focus);
  if(!available(focus)){sfxCorrect();show('よめたね！','<div class="kb-prize">'+focus+'　'+a.y+'<p>'+a.mean+'</p></div>'+btn('see:'+focus,'もどる','wide'));return}
  detail(focus);B.replay(a,Bond.tier(a,bondLearned,JUKUGO_REVERSE_PAIR));return
 }
 if(!bondReview.delete(letters))return library();
 const prev=bondGauge;bondGauge=Math.min(3,prev+1);
 if(!save()){bondGauge=prev;bondReview.add(letters);show('保存できませんでした',back());return}
 sfxCorrect();B.libraryLabel();
 show('よめたね！','<div class="kb-prize">'+tiles(letters,true)+correct+'<p>'+K[IDX[letters]].m+'</p>'+meter()+'</div><h3>'+(prev<3?'きずな ＋１！':'きずな まんたん！')+'</h3>'+btn('back','ふくしゅうへ','go'))
}
function act(name,arg){
 switch(name){
  case 'close':dialog.close();break;
  case 'back':gift?tablet():place?stoneList():library();dialog.scrollTop=scroll;break;
  case 'tab':tab=+arg;query='';page=scroll=0;library();break;
  case 'prev':case 'next':page+=name==='next'?1:-1;library();break;
  case 'see':scroll=dialog.scrollTop;detail(arg);break;
  case 'more':queue.shift();detail(B.fourById[queue[0]],true);break;
  case 'invite':dialog.close();document.querySelector('#muraTown [data-do="browse"]')?.click();break;
  case 'visit':dialog.close();MuraTown.visit(+arg);break;
  case 'try':if(available(arg)){focus=arg;quiz('')}break;
  case 'manual':
   if(autoPick){autoPick=false;if(!save())autoPick=true;else updateTitle()}
   detail(focus);break;
  case 'trio':equip(true);break;
  case 'form':
   if(Q.needForms(focus,true).includes(arg)&&Q.owned(IDX[arg]))Q.studyForm(IDX[arg],()=>detail(focus));
   break;
  case 'equip':equip();break;
  case 'retry':if(bondReview.has(arg))quiz(arg);break;
  case 'read':check(arg);break;
  case 'practice':quiz('');break;
  case 'replay':if(bondLearned.has(focus))B.replay(B.word(focus),Bond.tier(B.word(focus),bondLearned,JUKUGO_REVERSE_PAIR));break
 }
}
B.book=()=>{place=false;queue=[];page=scroll=0;query='';tab=!early()&&bondReview.size?3:0;library()};
B.followStone=w=>{const r=rowOf(w);if(!r||!B.rewards().rows.includes(r))return;place=true;area=r.area;queue=[];scroll=0;detail(w)};
B.stones=(i,won=[])=>{place=true;area=i;queue=won.slice();scroll=0;if(queue.length)detail(B.fourById[queue[0]],true);else stoneList()};
})();
