// Combat owns the turn and the victory. This module offers an optional question on that turn.
if(window.KizunaArt)window.Kizuna=(()=>{
'use strict';
const {TeamSkill,Bond,Tablets,fourData,art,drawers,mount,stageActors,Fusion,duoSpell}=KizunaArt;
const el=id=>document.getElementById(id),battle=()=>el('screen-battle');
const special={'電光':['#ffb400','#ffe127'],'石火':['#91a4c3','#ff392f'],'花鳥':['#ff5c94','#1cd6c5'],'風月':['#43bcf4','#ffcf62']};
const fourById=Object.fromEntries(Object.values(fourData).map(a=>[a.id,a.w]));
const scripts=new Map();
let seq=-1,foes=new Map(),mode='',actor,stage,old,bonus,queued=false,speaker,film,screenReady=false;
const blocked=()=>difficulty==='writing'||isTamashii||!!amamiEpisodeOneBattle||!!iceDungeonBattle||!!window.AmamiLate?.battle||!!window.KanjimonStoryBattle?.session;
// Stone inscriptions grant moves, never discoveries, material levels or lab recipes.
const inscriptions=[[8,'花火'],[8,'火山'],[8,'大雨'],[11,'火花'],[13,'石火'],[17,'電光'],[20,'親友']];
const hasTablet=()=>(Q.scope()&&Q.has(8))||bondTablet||(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))||newGamePlus.cycle>0;
function stoneWords(){
 if(!hasTablet())return [];
 return inscriptions.filter(([z])=>z===8||(Q.scope()&&Q.has(z))||(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))||newGamePlus.cycle>0||cleared.has(z)||unlocked>z).map(([,w])=>w)
}
function showNewWord(zone){
 const guide=el('freeTamaGuide');if(!guide)return;
 el('kbNewWord')?.remove();
 const row=inscriptions.find(([z])=>z===zone);
 if(!row||zone===8||!bondTablet||(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))||newGamePlus.cycle>0)return;
 const note=document.createElement('div');note.id='kbNewWord';
 note.textContent='✦ 石板に「'+row[1]+'」が ふえた！';
 guide.parentNode.querySelector("h2").after(note)
}
const active=()=>hasTablet()&&battleMode==='party'&&!blocked()&&!isIntruder&&!isReviewIntruder&&(isTwinBoss||enemyMaxHp>1);
function rewards(){
 const flags=new Set(Array.isArray(village?.badges)?village.badges:[]);
 const n=new Set([...(typeof village?.joined==='string'?village.joined:'')].filter(c=>Object.hasOwn(IDX,c))).size;
 return {flags,n,rows:Tablets.rewards(flags,n)};
}
function known(){
 const words=stoneWords();
 return new Set((jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))?[...words,...jukugo,...yoji,...rewards().rows.map(r=>fourById[r.id])]:words)
}
function word(w){
 const j=w.length===2?JUKUGO[JUKUGO_BY_KEY[w]]:YOJIJUKUGO[YOJIJUKUGO_BY_KEY[w]];
 if(!j)return null;
 return {...j,keys:!j.parts?[]:j.parts.every(k=>Object.hasOwn(JUKUGO_BY_KEY,k))?j.parts:[w]};
}
function group(w){
 const needs=Q.needForms(w,true);
 const team=TeamSkill.inspect(w,party.filter(i=>Q.owned(i)&&!needs.includes(K[i].c)).map(i=>K[i].c),c=>levelOf(IDX[c]));
 return {...team,needs}
}
const enemy=()=>isTwinBoss?twinBossWordOf(twinTurn):isJukugoBoss?jukugoBossWordObj:K[enemyIdx];
function foe(){
 const key=isTwinBoss?twinTurn:'one';
 if(seq!==spawnSeq){seq=spawnSeq;foes.clear();bonus=null}
 const j=enemy();
 if(!foes.has(key)){
  const kind=quickMatch()&&enemyIsBoss?'normal':isTwinBoss?'twin':isJukugoBoss?'compound':enemyIsBoss?'single':'normal';
  const e=Bond.enemy(j.w||j.c,isTwinBoss?10:enemyMaxHp,0,kind,j.y,caught.has(enemyIdx)||bodies.has(enemyIdx));
  if(quickMatch()&&(enemyIsBoss||enemyShiny))e.seen=false;
  e.blockReads=new Set(j.y.split('／').map(kata2hira));
  if(isTwinBoss){
   const y=twinBossBattleDefOf(twinBossZoneCur);
   e.excluded=[y.first,y.second,y.first+y.second];
   for(const k of ['isshin','doutai'])e.blockReads.add(twinBossWordOf(k).y);
   e.blockReads.add(y.y)
  }
  foes.set(key,e)
 }
 const e=foes.get(key);e.left=isTwinBoss?twinHp[key]:enemyHp;
 return e;
}
function quickFour(){
 return !window.KanjimonGameI18n?.active&&battleSource==='quick'&&active();
}
function fourReady(){
 if(!quickFour())return [];
 return [...known()].filter(w=>w?.length===4&&word(w)&&!group(w).missing.length);
}
function reserveFour(){
 return fourReady().some(w=>[...w].some(c=>genkiOf(IDX[c])>GENKI_TIRED));
}
function inspect(w,all,a=selectedAttacker){
 const e=foe();
 if(!w||e.blockReads.has(kata2hira(w.y))||curCorrectSet?.has(w.y)||!party.includes(a)||!all.has(w.w)||!w.w.includes(K[a].c)||e.blockReads.has(w.y)||e.excluded?.includes(w.w)||e.name===w.w||(!isTwinBoss&&!isJukugoBoss&&bossQ?.w===w.w))return null;
 const base=calcDamage(a,enemyType,0);e.d=base.dmg;
 const lv=isJukugoBoss||isTwinBoss?capOfZone(curStage):enemyLevelFor(enemyIdx,enemyIsBoss);
 const p={hero:K[a].c,known:all,yoji:all,learned:bondLearned,energy:genkiOf(a),open:true,gauge:bondGauge,
  formation:o=>group(o.w),basePower:g=>quickMatch()?0:damageForMatch(g.level,lv,base.aff)};
 // A four-character move can open a quick battle. Keep the real hit counter for other moves.
 const opening=quickFour()&&w.w.length===4;
 const v=Bond.view(p,opening?{...e,kind:'normal',seen:true}:e,w,JUKUGO_REVERSE_PAIR);
 if(quickMatch()&&!v.team.missing.length){
  v.dmg=quickSkill(v.team.level,v.rank,e.max);
  v.hit=Math.min(e.left,v.dmg);
 }
 return v
}
function quickLead(usable,preferred){
 if(!active()||bondGauge<2||!usable.includes(preferred))return preferred;
 if(bondGauge>=3&&quickFour()){
  const words=fourReady();
  for(const i of [preferred,...usable.filter(k=>k!==preferred)]){
   if(words.some(w=>w.includes(K[i].c)))return i;
  }
 }
 if(!quickMatch()||enemyHp===enemyMaxHp)return preferred;
 const all=known();
 let lead=preferred,best=Math.min(enemyHp,calcDamage(preferred,enemyType,0).dmg);
 for(const i of [preferred,...usable.filter(k=>k!==preferred)]){
  const power=calcDamage(i,enemyType,0).dmg;
  if(Math.ceil(enemyHp/power)>Math.ceil(enemyHp/calcDamage(preferred,enemyType,0).dmg))continue;
  for(const w of all){
   if(!w.includes(K[i].c))continue;
   const v=inspect(word(w),all,i);
   if(v?.available&&v.hit>best){lead=i;best=v.hit}
  }
 }
 return lead
}
function options(){
 const all=known(),list=[];
 for(const w of all)if(w.includes(K[selectedAttacker].c)){
  const a=word(w),v=inspect(a,all);if(v?.available)list.push({a,v})
 }
 return list.sort((a,b)=>b.v.rank-a.v.rank||b.v.hit-a.v.hit)
}
function miss(){
 if(blocked()||isJukugoBoss||isTwinBoss||!K[enemyIdx])return;
 const c=K[enemyIdx].c;if(!bondReview.has(c)){bondReview.add(c);save()}
}
function correct(){
 if(blocked())return;
 const reviewed=!isJukugoBoss&&!isTwinBoss&&K[enemyIdx]&&bondReview.delete(K[enemyIdx].c);
 const normal=active();
 if(normal)foe().hits++;
 if(normal||reviewed){
  const before=bondGauge;bondGauge=Math.min(3,bondGauge+1);
  if(bondGauge!==before||reviewed)save();
  if(normal&&before<3){
   const piece=el('bondMeter')?.children[before];
   if(piece&&!matchMedia('(prefers-reduced-motion: reduce)').matches)piece.animate([{transform:'scale(1.08,1.4)',filter:'brightness(1.6)'},{transform:'none'}],{duration:440})
  }
  if(reviewed)notice('ふくしゅう成功！'+(before<3?'　きずな＋１':''));
  refreshSoon()
 }
}
function notice(text){
 el('kbNotice')?.remove();
 const t=document.createElement('div');t.id='kbNotice';t.textContent=text;battle().append(t);
 setTimeout(()=>t.remove(),2300)
}
function award(n){
 if(!bonus||bonus.seq!==n||n!==spawnSeq||bonus.paid)return;
 bonus.paid=true;
 const i=IDX[bonus.low];if(!party.includes(i)||!caught.has(i))return;
 const lv=levelOf(i);
 planLevelUp(i,{deferEvolution:true});
 if(levelOf(i)>lv)notice('きずなボーナス　'+bonus.low+' Lv'+levelOf(i)+'！')
}
function cheer(){
 if(!bonus||bonus.seq!==spawnSeq||!soundOn)return false;
 speak(heroChar==='girl'?'girl':'boy');return true
}
// VOICEVOX:満別花丸 / VOICEVOX:白上虎太郎 / VOICEVOX:猫使アル / VOICEVOX:青山龍星 / VOICEVOX:春歌ナナ
// Fixed word order in the recordings is independent of the game's dictionary order.
const calls=new Map('花火火花火山水玉白玉目玉玉子先生学生学校見学学力文字王子女王男子女子男女大人子犬手足足音早口人口出口入口青空大空空気天気人気気力水力火力夕日正月一年休日土日大雨小雨森林竹林草花花見月見大木水田水車川上川下年上年下上下左右大小十円百円千円兄弟姉妹親友母子父子友人内外教室算数国語理科数字字数図工校長通学科学毛糸岩石大地地下地図毛虫里山山里岩山高校高原丸太毛玉牛肉鳥肉白米新米茶色麦茶羽毛馬車竹馬木馬小鳥白鳥野鳥公園花園今日今年今月明日新年新聞校門正門古本中古社会会社当日本当時間半分午前午後毎週毎日毎年毎月前後前半後半週間半年何時何分曜日先週来週今週毎回正午白黒黒目白目黄色黄金図形人形点数点線直線太字細字絵画絵本原色顔色海外海水金魚人魚川魚汽車汽船帰国外国外野外出近道遠足回数回答電池外食電気電車電話工作工場大工人工計算計画時計天才作文作家生活東西南北方角道場歩道通話通知交通来年来月北国家来方言大雪雪山雪国晴天星空火星水星金星星形夜空夜中昼間昼食今夜春雨小雪歌声校歌歌手音楽大声音声会話読書音読日記中心強弱強力弱火強火引力切手大切親切小刀木刀弓矢弓道直角正直中止弱虫売店出店市場会場広場多数少数小数万国番組一番交番少年少女年少合図場合元気元日長女長男長話朝日朝食早朝毎朝今朝風車風船台風強風何人何日何本何回何色何年自分手首足首体力人体大体立体気体先頭食後食前夕食用紙手紙白紙名字名人人名大名本名本気見本台本和式対決湖岸世界落葉作業商品王者登場表面着荷実写研究旅路急行味見医院宿場乗船一部始終一体全体一方通行一本調子山川草木四角四面自身四方八方春夏秋冬二度手間年中行事言葉三日天下一発全国幸福祭日全力全部反対決心転校港町中央予感感想緑色太陽石橋落下美人陽気銀色手帳文章道具名曲全員学級家族主人代表体重集合苦手消火運動中身相談予想全身勝負方向農家大豆出発植物道路平等感動自動安心鉄道学習童話委員野球洋服部分平和病気台所終点駅前一心同体名産積雪民宿景色街道折紙化石隊列果実連山初雪結実城主建物香水加工夕飯労働天守改札完全無欠電光石火不老不死有名無実博学多才古今花鳥風月種類産地栄養満点希望自然冷静面積目標投票命令季節食器楽器木材材料位置老人子孫連続国民市民風景陸地分類書類関係北極南極観察案内以上以下機械国旗感覚発芽試合児童残念失敗失礼未来無理無事記念選挙挙手配達生徒徒歩健康努力伝説単語欠席欠点結果勝敗天候気候四季加熱熱心成功成長完成交差好物愛犬競走共通協力花束約束包帯最初順番祝日昨日参加散歩合唱最高最低給食信号自信重要必要大臣兵隊作戦戦国戦争漁業漁船清流選手目的電灯灯台天井井戸勇気勇者工芸反省出席説明小説仲間日付血管海底辞典追加害虫公害観光観客参観会議印刷焼肉苦労入浴利用便利勝利料理無料記録予約節約実験特急特別道徳区別変化変身大変方法不安不満不便衣服衣類英語縄文卒業辞書東京茨城栃木群馬埼玉千葉三重滋賀京都大阪兵庫奈良徳島香川愛媛高知新潟富山石川福井山梨長野岐阜静岡愛知文武両道独立独歩因果応報授業教師意志正義修学清潔枝豆接続原因述語知識能力才能再会再生逆転永久非常経営財産消費損得利益往復航海絶対大仏食堂日常個人快晴酸素水素内容感謝農耕肥料貯金増加増減豊富成績仮名火災防災夫妻現在防犯習慣破損特技平均主張確率順序態度気圧手術美術芸術職人職業検査正確性格質問観測救助救急指導準備回復復習衛星報告燃料復興応答反応混雑複雑招待永遠寄付通過境界限界事故感情友情判断油断横断輸入輸出金額建築停電容易製造想像銅像賞状迷子基準条件政治税金定規法則許可禁止弁当飼育炭酸校舎責任証明基本可能移動運河花粉夢中夫婦事件調査消毒女性男性賛成指示山脈資料解決正解理解液体血液現象気象印象伝統暴風留学任務武士医師営業絶景満開豊作仮面演技金属予報大勢国境貿易雪像規則牛舎製粉保護流氷精神統一青森岩手宮城秋田山形福島大器晩成難題単純明快創意工夫質疑砂場砂糖階段値段手段延長発展観覧否定宗教聖火善悪誤解保存故郷子供強敵討論誕生相棒鉄棒興奮大将将来引退観衆劇場演劇冷蔵絹糸養蚕革命改革服装変装切株縮小短縮縦横針金秒針方針潮風上映収納演奏合奏巻物姿勢貴重貴族至急冬至朗読明朗憲法法律規律人権権利宣伝加盟同盟確認秘密垂直地層寸法呼吸吸収困難難問価値盛大並木収入勤労賃金運賃旅券結論著者優勝優先女優俳優雑誌歌詞疑問立派遺産地域穀物土俵縮尺時刻班長推理興亡胃腸頭脳心臓筋肉骨折腹痛空腹満腹頭痛郵便銭湯片道簡単経済専門専用拡大拡張故障障子内閣金閣銀閣対策役割割合忠告幕府開幕字幕負担担当候補臨時水源電源資源感激警察警報牛乳乳歯登頂頂上熟語視力無視幼虫幼児食欲蒸気蒸発看板看護産卵洗面訪問俳句預金皇居天皇皇后尊敬尊重樹木若者若葉陛下国宝宝物宝石裁判危険危機除雪梅干自宅帰宅住宅県庁混乱翌日宇宙注射反射発揮指揮磁石模型模様操作体操操縦星座座席窓口温暖暖流恩人恩師敬語敬老臨海磁力誤字孝行誠実紅白紅茶自己背中参拝退治染色満潮宣言探検大盛合格米俵内臓通訳策略山頂温泉神話灰色発射常夏大願成就鳥取島根岡山広島山口福岡佐賀長崎熊本大分宮崎沖縄豊年問答無用自由自在実行人命意気投合一路平安文明開化品行方正一望千里家内安全大敵一品共存共栄基地古代無病息災一国広大天地創造一件落着意識実績慣例重複責務逆風簡潔暴力'.match(/../gu).map((word,i)=>[word,i]));
let bank,cry;
function loadCall(w){
 const i=calls.get(w);
 if(!soundOn||document.hidden||i===undefined||((jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))&&special[w]))return null;
 const id=Math.floor(i/16);
 if(bank?.id===id)return bank.ready;
 try{
  ensureAudio();if(!audioCtx)return null;
  const ready=fetch('bond/sound/j'+String(id).padStart(2,'0')+'.mp3')
   .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
   .then(b=>audioCtx.decodeAudioData(b)).catch(()=>{if(bank?.ready===ready)bank=null;return null});
  bank={id,ready};return ready
 }catch{return null}
}
function callName(w){
 const ready=loadCall(w);if(!ready)return;
 const key=cry={},at=performance.now()+795;
 ready.then(buffer=>{
  if(!buffer||cry!==key||!soundOn||document.hidden||performance.now()>at+600)return;
  const src=audioCtx.createBufferSource();
  key.src=src;src.buffer=buffer;src.connect(audioCtx.destination);
  src.onended=()=>{src.disconnect();if(cry===key)cry=null};
  src.start(audioCtx.currentTime+Math.max(0,(at-performance.now())/1000),(calls.get(w)%16)*1.28,1.28)
 }).catch(()=>{if(cry===key)cry=null})
}
function stopCall(){
 const src=cry?.src;cry=null;
 if(src){try{src.stop()}catch{}src.disconnect()}
}

function hush(){stopCall();if(speaker){speaker.pause();speaker=null}}
function speak(key){
 hush();if(!soundOn||document.hidden)return;
 try{speaker=new Audio('bond/sound/'+key+'.mp3'+(key[0]==='f'&&KizunaArt.chorus.has(key.slice(1))?'?v=20261222-notes':''));speaker.volume=/^(m[0-9]+|phoenix)$/.test(key)?.61:.87;speaker.play().catch(()=>{})}catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
function ensure(){
 if(screenReady)return;
 battle().insertAdjacentHTML('beforeend','<div id="bond" hidden><div id="bondMeter">きずな<i></i><i></i><i></i></div><button id="bondKey" hidden>合体わざ</button></div>');
 el('bondKey').onclick=()=>{if(mode==='menu'||mode==='quiz')cancel();else if(!mode&&!answering&&phase==='quiz')menu()};
 const align=()=>{
  const screen=battle(),r=screen.getBoundingClientRect();if(!r.height)return;
  const base=Math.ceil((r.bottom-el('bMsg').getBoundingClientRect().top)*screen.offsetHeight/r.height+8);
  screen.style.setProperty('--bondBase',base+'px')
 };
 for(const node of [battle(),el('bMsg')])new ResizeObserver(align).observe(node);
 screenReady=true;align()
}
function refreshSoon(){
 if(queued)return;
 queued=true;queueMicrotask(()=>{queued=false;refresh()})
}
function refresh(){
 if(!battle().classList.contains('active')||!active()){clear();return}
 ensure();
 battle().classList.add('kb-ready');el('bond').hidden=false;
 const key=el('bondKey');
 el('bondMeter').setAttribute('aria-label','きずな '+bondGauge+' / 3');
 el('bondMeter').querySelectorAll('i').forEach((n,i)=>n.classList.toggle('lit',i<bondGauge));
 if(mode&&seq!==spawnSeq)standDown();
 if(mode)return;
 key.hidden=true;
 if(phase!=='quiz'||answering||evoLock||itemUseMode||gdGuide||bondGauge<2||!party.includes(selectedAttacker)){standDown();return}
 const list=options();
 if(!list.length){standDown();return}
 key.hidden=false;key.textContent=(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))?'合体わざ':'ふたりわざ';
 if(actor?.hero===K[selectedAttacker].c&&actor.seq===spawnSeq)return;
 removeActor();stage=makeStage(battle());
 const hero=K[selectedAttacker].c;
 actor={hero,seq:spawnSeq,lead:stageActors(stage.root,stage.ctx,hero)};paintReadings();
}
function paintReadings(word){
 if(!stage||window.KanjimonGameI18n?.active)return;
 const used=new Map();
 for(const node of stage.root.querySelectorAll('.bondMon.actor')){
   const c=node.dataset.char,i=IDX[c],n=word?word.indexOf(c,used.get(c)||0):-1;
   used.set(c,n+1);
   const alt=word?n>=0&&Q.altPart(word,n):Q.usingAlt(i);
   const ink=node.querySelector('.fc');
   if(ink)ink.style.color=monsterColor(i,alt);
   node.classList.toggle('shiny',alt)
 }
}
function makeStage(parent){
 const root=document.createElement('div');root.className='kb-stage active';
 const surface=document.createElement('canvas');surface.width=780;surface.height=1688;
 root.append(surface);parent.append(root);
 const fit=()=>{
  const s=Math.min(parent.clientWidth/390,parent.clientHeight/844);
  if(parent===battle()){
   const room=parent.clientHeight/s;
   const h=parent.getBoundingClientRect(),lift=(el('partyRow').getBoundingClientRect().top-h.top)*room/h.height;
   root.kbY=Math.min(320,Math.max(230,lift-(room-844)/2-102));
   root.style.setProperty('--kb-midy',root.kbY+'px')
  }
  root.style.transform='translate(-50%,-50%) scale('+s+')'
 };
 const ro=new ResizeObserver(fit);ro.observe(parent);fit();
 return {root,ctx:surface.getContext('2d'),remove(){ro.disconnect();root.remove()}}
}
function removeActor(){actor?.lead.stop();actor=null;stage?.remove();stage=null}
function standDown(){
 removeActor();mode='';old=null;
 if(screenReady)el('bondKey').hidden=true;
 el('bOptions')?.classList.remove('kb-list')
}
function clear(){
 if(!screenReady)return;
 if(film?.battle)film.abort();
 hush();standDown();el('bond').hidden=true;battle().classList.remove('kb-ready');bonus=null
}
function cancel(){
 if(!old)return;
 const snap=old;standDown();answering=false;
 if(snap.seq!==spawnSeq)return;
 el('bOptions').replaceChildren(...snap.buttons);el('bMsg').innerHTML=snap.msg;
 refresh()
}
function choices(title,rows){
 setMsg(title);
 const box=el('bOptions');box.replaceChildren();box.classList.add('kb-list');
 for(const [name,click] of rows){
  const b=document.createElement('button');b.className='opt';b.innerHTML=name;b.onclick=()=>{if(b.isConnected)click(b)};box.append(b)
 }
 box.scrollTop=0
}
function menu(){
 if(!actor||!active())return;
 const list=options();if(!list.length)return;
 old={seq:spawnSeq,buttons:[...el('bOptions').childNodes],msg:el('bMsg').innerHTML};
 mode='menu';answering=true;el('bondKey').textContent='もどる';
 choices((jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))?'どの 合体わざを つかう？':'どの ふたりわざに する？',list.map(({a,v})=>[a.w+'<span class="fee">'+v.label+'　絆'+v.fee+(quickFour()&&a.w.length===4?'　いちげき':quickMatch()?'　攻撃 '+v.dmg:'')+'</span>',()=>ask(a)]))
}
function prepare(w){
 if(w.length===2)return loadCall(w)||Promise.resolve();
 const id=fourData[w]?.id;
 if(!id||drawers[id])return Promise.resolve();
 if(!scripts.has(id)){
  const request=new Promise(done=>{
   const tag=document.createElement('script');tag.src='bond/moves/'+id+'.js?v='+(KizunaArt.chorus.has(id)?'20261224-lift':'20261221');
   tag.onload=()=>{if(!drawers[id])scripts.delete(id);done()};tag.onerror=()=>{scripts.delete(id);done()};document.head.append(tag)
  });
  scripts.set(id,request)
 }
 return scripts.get(id)
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function readings(a){
 const pool=a.parts?YOJIJUKUGO:JUKUGO;
 const exclude=foe().blockReads;
 const y=[a.y];
 for(const v of shuffle(pool.filter(j=>Math.abs(j.y.length-a.y.length)<=2))){
  if(!y.includes(v.y)&&!exclude.has(v.y))y.push(v.y);
  if(y.length===3)break
 }
 return shuffle(y)
}
function ask(a){
 if(mode!=='menu'||!active())return;
 const v=inspect(a,known());if(!v?.available)return cancel();
 mode='quiz';actor.lead.set(a.w);paintReadings(a.w);prepare(a.w);
 const info=document.createElement('span');info.className='kb-power';
 info.textContent=v.team.n+'体の平均 Lv'+v.team.level;stage.root.append(info);
 choices('『<span class="yomi">'+a.w+'</span>』は なんて よむ？',readings(a).map(y=>[y,b=>resolve(a,y,b)]))
}
function resolve(a,y,b){
 if(mode!=='quiz'||!old||old.seq!==spawnSeq)return;
 const v=inspect(a,known());if(!active()||!v?.available)return cancel();
 const n=spawnSeq,att=selectedAttacker,key=twinTurn,e=foe();
 e.tried=true;mode='fx';el('bondKey').hidden=true;disableOptions();
 if(y!==a.y){
  removeActor();b.classList.add('wrong');sfxWrong();
  setMsg(a.w+'（'+a.y+'）<br>'+a.mean);
  setTimeout(()=>{if(spawnSeq===n&&old&&mode==='fx')cancel()},2300);return
 }
 const previous=genkiOf(att),learned=bondLearned.has(a.w);
 bondGauge-=v.fee;genkiSpendAttack(att);bondLearned.add(a.w);
 if(!save()){
  bondGauge+=v.fee;genki[att]=previous;if(!learned)bondLearned.delete(a.w);e.tried=false;cancel();return
 }
 b.classList.add('correct');hideBattleHakase();combo=0;
 actor.lead.freeze();stage.root.querySelector('.kb-power')?.remove();
 setMsg('<span class="good">'+a.w+(quickFour()&&a.w.length===4?'　一撃必殺！':'！')+'</span><br><span class="meaning">'+a.mean+'</span>');
 refresh();
 const target=el(isTwinBoss&&key==='doutai'?'enemyChar2':'enemyChar');
 const box=target.getBoundingClientRect(),r=stage.root.getBoundingClientRect();
 const point=[(box.left+box.width/2-r.left)*390/r.width,(box.top+box.height/2-r.top)*844/r.height];
 play(stage,a,v.rank,point,actor.lead,()=>{
  if(n!==spawnSeq||!battle().classList.contains('active'))return;
  standDown();mode='impact';
  const twin=isTwinBoss;
  if(twin){twinHp[key]=Math.max(0,twinHp[key]-v.hit);renderTwinHp()}
  else{enemyHp=Math.max(0,enemyHp-v.hit);renderEnemyHp()}
  const won=twin?!twinHp.isshin&&!twinHp.doutai:!enemyHp;
  if(won)bonus={seq:n,low:v.team.low};
  target.classList.add('attacked');sfxCorrect();
  const pop=el(twin&&key==='doutai'?'dmgPop2':'dmgPop');pop.textContent=(quickMatch()?'−':'⭐−')+v.hit+'！';pop.className='dmg-pop show crit';
  renderParty();updateBattleHud();
  setTimeout(()=>{
   if(n!==spawnSeq)return;
   target.classList.remove('attacked');mode='';
   if(twin){
    if(won)return twinBossDefeatedBoth(att);
    twinTurn=key==='isshin'?'doutai':'isshin';answering=false;twinBossNextTurn(n);return
   }
   if(won){
    if(isJukugoBoss)return jukugoBossDefeated(att);
    setEnemyFace('happy');onEnemyDefeated(att);return
   }
   if(!isJukugoBoss)setEnemyFace(restExprHit());
   if(handleTiredAfterRound(n))return;
   answering=false;phase='select';setMsg('つづけて こうげき！<br>かんじもんを えらぼう');
   el('bOptions').replaceChildren();renderParty()
  },620)
 })
}
// A single cancellable presentation. Only its owner can settle the turn.
// Draw just before the hands, so their outline remains visible at contact.
function rays(c,u,x,y,tones,kind){
 const hands=kind==='hands',pair=kind==='pair';
 if(u<-.12||u>.7||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const {sin,cos,PI,exp}=Math,clip=n=>Math.min(1,Math.max(0,n)),ease=n=>clip(n)**2*(3-2*clip(n));
 const pick=i=>{const n=sin(i*1324.31+123.42)*47633;return n-Math.floor(n)};
 c.save();c.translate(x,y);
 const scale=pair?.26:hands?.76:.79;c.scale(scale,scale);
 c.globalCompositeOperation='lighter';c.lineCap='round';
 function segment(ax,ay,bx,by,col,width,a){
  c.globalAlpha=clip(a);c.strokeStyle=col;c.lineWidth=width;
  c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()
 }
 if(u<0){
  const k=ease(1+u/.12);
  for(let i=0;i<18;i++){
   const a=2*PI*pick(i),r=15+(1-k)*(110+124*pick(i+301));
   segment(r*cos(a),r*sin(a),(r+16)*cos(a),(r+16)*sin(a),tones[2],1.7,k)
  }
  c.restore();return
 }
 const t=u*(hands?1.09:1),fade=1-ease((t-.08)/.48);
 const drift=ease((t-.026)/.16),inner=drift*(hands?154:104);
 function ray(a,r,R,w,color,alpha,peak=.73){
  if(alpha<=0||R<=r+1)return;
  const d=r+(R-r)*peak;
  c.save();c.rotate(a);c.globalAlpha=clip(alpha);
  const g=c.createLinearGradient(r,0,R,0);
  g.addColorStop(0,color+'00');g.addColorStop(.14,color+'ee');
  g.addColorStop(.63,color+'b8');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.beginPath();c.moveTo(r,0);c.lineTo(d,-w);c.lineTo(R,0);c.lineTo(d,w);c.closePath();c.fill();
  c.restore()
 }
 const count=hands?46:pair?20:36,stretch=1-(1-clip((t+.019)/.196))**3;
 const side=hands||kind==='lead';
 for(let i=0;i<count&&fade>0;i++){
  const a=2*PI*(i+.35*pick(31+i))/count-.24+.021*sin(i*17)*drift;
  const color=side?(cos(a)<0?tones[0]:tones[1]):tones[i%4];
  const r=inner*(.88+.68*pick(i+81))+Math.max(0,t-.16)**2*1820;
  const reach=stretch*(365+410*pick(i+43))*(i%3===0?1.11:.86);
  const width=(i%4===0?56:19)*(pick(i+13)+.45)*(1-.48*drift);
  const intensity=(.77+.23*sin(i*3+23*t))*fade;
  ray(a,r*.85,reach,width,color,.51*intensity);
  ray(a,r,reach*.96,width*.3,color,.82*intensity);
  ray(a,r*.89,reach*.92,1.2+width*.063,'#fffdeb',intensity,.47);
  ray(a+.022,r*1.16,reach*.92,1.4,tones[2],.84*intensity,.33)
 }
 const wall=32+535*(1-exp(-4.7*t));
 for(let j=0;j<2&&t<.39;j++){
  c.globalAlpha=(1-ease((t-.045)/.34))*(j?.62:.9);
  c.beginPath();c.arc(0,0,wall*(j?.9:1),0,2*PI);
  c.lineWidth=j?1:2.5+4*exp(-20*t);c.strokeStyle=j?tones[1]:'#fff5ce';c.stroke()
 }
 for(let i=0;i<(pair?28:82);i++){
  const a=pick(i+1001)*2*PI,dt=t-pick(i+53)*.094;if(dt<0)continue;
  const life=clip(dt/(.36+.36*pick(i+48))),r=(270+pick(520+i)*440)*(1-exp(-3.7*dt));
  const px=cos(a)*r,py=sin(a)*r+48*dt*dt,len=(14+pick(i)*53)*(1-life);
  segment(px,py,px-len*cos(a),py-len*sin(a),tones[i%4],1.1+pick(i+8)*2,1-ease(life))
 }
 const g=c.createRadialGradient(0,0,0,0,0,201);
 g.addColorStop(0,'#fff');g.addColorStop(.23,'#fffee7');g.addColorStop(.48,tones[0]+'90');g.addColorStop(1,tones[0]+'00');
 c.fillStyle=g;c.globalAlpha=exp(-14*t);c.fillRect(-201,-201,402,402);
 c.restore()
}
function palette(w,fx,four,dual){
 if(w==='花火')return ['#ff5cad','#ff996a','#ffe9a1','#fa89fa'];
 if(w==='火花')return ['#ff4820','#ffad16','#fff068','#ff6b17'];
 if(w==='電光石火')return ['#ffd01f','#ff5915','#fff4ae','#ff9c21'];
 const [left,right]=four?.colors||dual||[fx.col,fx.accent];
 return [left,right,'#fff6c9',left]
}

function play(s,a,rank,point,lead,done){
 const four=fourData[a.w],dual=special[a.w],fx=Fusion.resolve(art,a.w);
 const tones=palette(a.w,fx,four,dual);
 const isBattle=!!lead,root=s.root,c=s.ctx;
 const early=!(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()));
 // The practice board uses illuminated letters. No unowned character joins the battle.
 if(early){
  root.classList.add('kb-duet');
  if(!lead)for(const ch of a.w){
   const tile=document.createElement('span');tile.className='kb-rune';tile.textContent=ch;root.append(tile)
  }
 }
 root.classList.add('kb-playing');
 if(four)root.classList.add('kb-pair');
 const skip=document.createElement('button');skip.className='kb-skip';skip.textContent=isBattle?'スキップ ›':'とじる ×';root.parentNode.append(skip);
 let running=true,frame,cut,joined,start,ready=false,actorGone=false;
 const finish=commit=>{
  if(!running)return;running=false;cancelAnimationFrame(frame);
  skip.remove();hush();cut?.stop();film=null;
  if(commit)done()
 };
 film={battle:isBattle,abort:()=>finish(false),end:()=>finish(true)};
 skip.onclick=()=>finish(true);
 if(fx){fx.partner=true;fx.rare=rank===1&&a.w==='花火'}
 const musical=four&&KizunaArt.chorus.has(four.id);
 let syncUntil=0;
 const end=musical?KizunaArt.chorus.end:four?7.68:dual?4.82:fx.rare?5.42:4.22;
 const begin=()=>{
  if(!running||ready)return;ready=true;
  if(four&&drawers[four.id])cut=mount(root,four,musical?null:(ctx,t)=>rays(ctx,t-3.245,195,406,tones,'hands'));
  else if(four){
   const note=document.createElement('span');note.className='kb-caption';note.textContent='通信できないため 短い演出で あそぶよ';root.append(note)
  }
  if(dual)fx.dual=dual;
  if(!four&&!early){
   joined=document.createElement('span');joined.className='bondMon final face-host';
   joined.style.cssText='font-size:86px;--shine:'+fx.col;
   const face=el('enemyFace').cloneNode(true);face.removeAttribute('id');face.className='face face-jukugo';
   joined.innerHTML='<span class="fc">'+[...a.w].map((ch,i)=>'<span style="color:'+(dual?.[i]||fx.col)+'">'+ch+'</span>').join('')+'</span>';
   joined.append(face);root.append(joined)
  }
  if(early){hush();snd('affinity')}else speak(four?'f'+four.id:fx.rare?'phoenix':dual?'d'+(Object.keys(special).indexOf(a.w)+1):'m'+fx.sfx);
  // The four special pairs already say their own names in the fused soundtracks.
  if(!four&&(early||!dual))callName(a.w);
  start=performance.now();
  if(musical&&speaker&&Number.isFinite(speaker.currentTime))syncUntil=start+850;
  frame=requestAnimationFrame(draw)
 };
 const halo=(x,y,r,col,alpha)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffefa');g.addColorStop(.36,col);g.addColorStop(1,col+'00');
  c.globalAlpha=Math.max(0,Math.min(1,alpha));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 };
 const ramp=q=>Math.max(0,Math.min(1,q));
 const beats=a.w==='花火'&&!fx.rare?[1.62,2.05,2.43,2.96]:[1.29,2.22,end-1.01];
 let beat=0;
 function duet(t){
  lead?.duet(t,end);
  // Let the two letters cast light independently. The flower sheds petals.
  c.save();c.globalCompositeOperation='lighter';
  const y=(lead?(root.kbY||320)+59:400),up=ramp(t/.76);
  for(let i=0;i<2;i++){
   const x=i?300:90,col=dual?.[i]||monsterColor(IDX[a.w[i]],!window.KanjimonGameI18n?.active&&Q.altPart(a.w,i));
   halo(x,y,75,col,.42+.19*Math.sin(t*6+i));
   for(let j=0;j<21;j++){
    const p=(t*.83+j/21)%1,angle=7*j+3*p;
    const px=x+(195-x)*p+Math.sin(angle)*32,py=y-155*p+12*Math.cos(j*3);
    c.save();c.translate(px,py);c.rotate(angle+t*2);c.fillStyle=a.w[i]==='花'?'#ff81b1':col;
    c.globalAlpha=Math.sin(p*Math.PI)*up*(1-ramp((t-1.14)/.8));
    c.beginPath();c.ellipse(0,0,a.w[i]==='花'?4:2,6,0,0,Math.PI*2);c.fill();c.restore()
   }
  }
  c.restore();
  if(beat<beats.length&&t>=beats[beat]){
   const last=++beat===beats.length;
   if(soundOn&&!document.hidden){
    _noise(0,last ? .52 : .26,.18,a.w==='大雨'?2900:950);
    _tone(last?92:146,0,.34,'triangle',.17);
    _tone(659+beat*110,.04,.24,'sine',.10)
   }
  }
 }
 function draw(now){
  if(!running)return;
  // Align the first beat on a cold audio load. Never block a muted or stalled battle.
  if(syncUntil){
   if(!speaker||speaker.paused||speaker.error)syncUntil=0;
   else{
    const played=speaker.currentTime*1000;
    start=Math.max(start,Math.min(syncUntil,now-played));
    if(played>=75||now>=syncUntil)syncUntil=0
   }
  }
  const t=(now-start)/1000;
  if(t>=(four&&!cut?2.7:end)){finish(true);return}
  if(!soundOn)hush();
  try{
   c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);c.save();
   if(!early&&lead&&t<1.12){c.save();lead.collapse(t,195,315,halo);c.restore()}
   if(!early&&lead&&t>=1.12&&!actorGone){actorGone=true;lead.stop()}
   if(!early&&t<1.5){c.save();halo(195,315,172,'#ffc048',Math.exp(-(((t-.87)*6)**2)));c.restore()}
   if(four){
    if(t>1.02&&cut)cut.draw(musical?t:Math.min(7.15,Math.max(1.45,t+.075)));
    if((!cut&&t>1.02)||(!lead&&t<=1.02)){
     c.fillStyle='#ffef9d';c.font='bold 50px sans-serif';c.textAlign='center';c.fillText(four.pair.join(' ＋ '),195,325);
     c.fillStyle='white';c.font='bold 24px sans-serif';c.fillText(a.y,195,377);
     if(t>1.02)halo(195,438,135,'#ff9d11',.5+.5*Math.sin(8*t))
    }
   }else{
    if(dual)duoSpell(c,fx,t,...point);
    else{
     c.save();c.translate(0,55);
     Fusion.play(c,fx,t,point[0],point[1]-55,[[105,374],[285,374]],null);c.restore()
    }
    if(early)duet(t);
    else{
     const r=ramp((t-.77)/.26),u=ramp((t-1.55)/.62),fade=ramp((t-(dual?4.17:2.1))/.49);
     joined.style.left=(195-109*u)+'px';joined.style.top=(319+84*u+4*Math.sin(t*7))+'px';
     joined.style.opacity=r*(1-fade);joined.style.transform='translate(-50%,-50%) rotate('+(-u*.13)+'rad) scale('+((.25+r*.75+.22*Math.sin(r*Math.PI))*(1-u*.39))+')'
    }
   }
   if(early){
    const cy=lead?(root.kbY||320)+59:400;
    rays(c,t-.8,90,cy,tones,'pair');
    rays(c,t-.8,300,cy,tones,'pair')
   }else if(musical){
    if(t<1.04)KizunaArt.chorus.spray(c,four.id,195,315,t-.695,3,52,193,.72,1.1)
   }else if(!four||t<1.03)rays(c,t-.8,195,315,tones,four?'lead':'fusion');
   if(rank%2&&t>1){
    c.save();c.strokeStyle='#ffe377';c.lineWidth=3;c.shadowColor='#ffb300';c.shadowBlur=10;
    c.strokeRect(5,6,380,831);
    for(let i=0;i<18;i++){
     const x=i%2?373:17,y=840-(t*175+i*89)%840,k=3+Math.sin(6*t+i)*2;
     c.fillStyle='#fff3a1';c.beginPath();c.moveTo(x-k,y);c.lineTo(x,y-k*2);c.lineTo(x+k,y);c.lineTo(x,y+k*2);c.fill()
    }
    c.fillStyle='#ffe8a1';c.font='900 20px sans-serif';c.textAlign='center';
    c.fillText(rank===3?'✦ 伝 説 ✦':'✦ レ ア ✦',195,59);c.restore()
   }
   c.restore();frame=requestAnimationFrame(draw)
  }catch(err){console.error(err);finish(true)}
 }
 const safeStart=()=>{try{begin()}catch(err){console.error(err);finish(true)}};
 if(four&&!drawers[four.id]){prepare(a.w).then(safeStart);setTimeout(safeStart,1800)}
 else safeStart()
}
function replay(a,rank,closed,trial=false){
 if(film||!a||(!trial&&!known().has(a.w)))return;
 const d=document.createElement('dialog');d.className='kb-replay';document.body.append(d);
 d.oncancel=e=>{e.preventDefault();film?.end()};
 d.showModal();const s=makeStage(d);
 s.root.insertAdjacentHTML('beforeend','<div class="kb-caption">'+a.w+'　'+a.y+'</div>');
 play(s,a,rank,[288,211],null,()=>{s.remove();d.close();d.remove();closed?.()})
}
return {reserveFour,quickLead,word,group,known,stoneWords,showNewWord,drawers,prepare,replay,shuffle,rewards,fourById,miss,correct,standDown,clear,refreshSoon,award,cheer,
 busy:()=>mode==='fx'||mode==='impact',
 libraryLabel(){
  const b=el('kbLibrary');if(!b)return;
  const title=!(jukugoFuseUnlocked||(Q.scope()&&Q.labReady()))&&hasTablet()?'石板のわざ '+stoneWords().length:'合体わざ図鑑';
  b.textContent='✦ '+title+' / ふくしゅう '+bondReview.size+'字'
 }
};
})();
