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
const hasTablet=()=>bondTablet||jukugoFuseUnlocked||newGamePlus.cycle>0;
function stoneWords(){
 if(!hasTablet())return [];
 return inscriptions.filter(([z])=>z===8||jukugoFuseUnlocked||newGamePlus.cycle>0||cleared.has(z)||unlocked>z).map(([,w])=>w)
}
function showNewWord(zone){
 const guide=el('freeTamaGuide');if(!guide)return;
 el('kbNewWord')?.remove();
 const row=inscriptions.find(([z])=>z===zone);
 if(!row||zone===8||!bondTablet||jukugoFuseUnlocked||newGamePlus.cycle>0)return;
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
 return new Set(jukugoFuseUnlocked?[...words,...jukugo,...yoji,...rewards().rows.map(r=>fourById[r.id])]:words)
}
function word(w){
 const j=w.length===2?JUKUGO[JUKUGO_BY_KEY[w]]:YOJIJUKUGO[YOJIJUKUGO_BY_KEY[w]];
 if(!j)return null;
 return {...j,keys:!j.parts?[]:j.parts.every(k=>Object.hasOwn(JUKUGO_BY_KEY,k))?j.parts:[w]};
}
function group(w){return TeamSkill.inspect(w,party.filter(i=>caught.has(i)).map(i=>K[i].c),c=>levelOf(IDX[c]))}
const enemy=()=>isTwinBoss?twinBossWordOf(twinTurn):isJukugoBoss?jukugoBossWordObj:K[enemyIdx];
function foe(){
 const key=isTwinBoss?twinTurn:'one';
 if(seq!==spawnSeq){seq=spawnSeq;foes.clear();bonus=null}
 const j=enemy();
 if(!foes.has(key)){
  const kind=isTwinBoss?'twin':isJukugoBoss?'compound':enemyIsBoss?'single':'normal';
  const e=Bond.enemy(j.w||j.c,isTwinBoss?10:enemyMaxHp,0,kind,j.y,caught.has(enemyIdx)||bodies.has(enemyIdx));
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
function inspect(w,all){
 const a=selectedAttacker,e=foe();
 if(!w||e.blockReads.has(kata2hira(w.y))||curCorrectSet?.has(w.y)||!party.includes(a)||!all.has(w.w)||!w.w.includes(K[a].c)||e.blockReads.has(w.y)||e.excluded?.includes(w.w)||e.name===w.w||(!isTwinBoss&&!isJukugoBoss&&bossQ?.w===w.w))return null;
 const base=calcDamage(a,enemyType,0);e.d=base.dmg;
 const lv=isJukugoBoss||isTwinBoss?capOfZone(curStage):enemyLevelFor(enemyIdx,enemyIsBoss);
 const p={hero:K[a].c,known:all,yoji:all,learned:bondLearned,energy:genkiOf(a),open:true,gauge:bondGauge,
  formation:o=>group(o.w),basePower:g=>damageForMatch(g.level,lv,base.aff)};
 return Bond.view(p,e,w,JUKUGO_REVERSE_PAIR)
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
function hush(){if(speaker){speaker.pause();speaker=null}}
function speak(key){
 hush();if(!soundOn||document.hidden)return;
 try{speaker=new Audio('bond/sound/'+key+'.mp3');speaker.volume=.87;speaker.play().catch(()=>{})}catch{}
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
 key.hidden=false;key.textContent=jukugoFuseUnlocked?'合体わざ':'ふたりわざ';
 if(actor?.hero===K[selectedAttacker].c&&actor.seq===spawnSeq)return;
 removeActor();stage=makeStage(battle());
 const hero=K[selectedAttacker].c;
 actor={hero,seq:spawnSeq,lead:stageActors(stage.root,stage.ctx,hero)};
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
 choices(jukugoFuseUnlocked?'どの 合体わざを つかう？':'どの ふたりわざに する？',list.map(({a,v})=>[a.w+'<span class="fee">'+v.label+'　絆'+v.fee+'</span>',()=>ask(a)]))
}
function prepare(w){
 const id=fourData[w]?.id;
 if(!id||drawers[id])return Promise.resolve();
 if(!scripts.has(id)){
  const request=new Promise(done=>{
   const tag=document.createElement('script');tag.src='bond/moves/'+id+'.js?v=20261221';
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
 mode='quiz';actor.lead.set(a.w);prepare(a.w);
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
 setMsg('<span class="good">'+a.w+'！</span><br><span class="meaning">'+a.mean+'</span>');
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
  const pop=el(twin&&key==='doutai'?'dmgPop2':'dmgPop');pop.textContent='⭐−'+v.hit+'！';pop.className='dmg-pop show crit';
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
function play(s,a,rank,point,lead,done){
 const four=fourData[a.w],dual=special[a.w],fx=Fusion.resolve(art,a.w);
 const isBattle=!!lead,root=s.root,c=s.ctx;
 const early=!jukugoFuseUnlocked;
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
 const end=four?7.68:dual?4.82:fx.rare?5.42:4.22;
 const begin=()=>{
  if(!running||ready)return;ready=true;
  if(four&&drawers[four.id])cut=mount(root,four);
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
  if(early)snd('affinity');else speak(four?'f'+four.id:fx.rare?'phoenix':dual?'d'+(Object.keys(special).indexOf(a.w)+1):'m'+fx.sfx);
  start=performance.now();frame=requestAnimationFrame(draw)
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
   const x=i?300:90,col=dual?.[i]||K[IDX[a.w[i]]].cl;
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
  const t=(now-start)/1000;
  if(t>=(four&&!cut?2.7:end)){finish(true);return}
  if(!soundOn)hush();
  try{
   c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);c.save();
   if(!early&&lead&&t<1.12){c.save();lead.collapse(t,195,315,halo);c.restore()}
   if(!early&&lead&&t>=1.12&&!actorGone){actorGone=true;lead.stop()}
   if(!early&&t<1.5){c.save();halo(195,315,172,'#ffc048',Math.exp(-(((t-.87)*6)**2)));c.restore()}
   if(four){
    if(t>1.02&&cut)cut.draw(Math.min(7.15,Math.max(1.45,t+.075)));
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
function replay(a,rank,closed){
 if(film||!a||!known().has(a.w))return;
 const d=document.createElement('dialog');d.className='kb-replay';document.body.append(d);
 d.oncancel=e=>{e.preventDefault();film?.end()};
 d.showModal();const s=makeStage(d);
 s.root.insertAdjacentHTML('beforeend','<div class="kb-caption">'+a.w+'　'+a.y+'</div>');
 play(s,a,rank,[288,211],null,()=>{s.remove();d.close();d.remove();closed?.()})
}
return {word,group,known,stoneWords,showNewWord,drawers,prepare,replay,shuffle,rewards,fourById,miss,correct,standDown,clear,refreshSoon,award,cheer,
 busy:()=>mode==='fx'||mode==='impact',
 libraryLabel(){const b=el('kbLibrary');if(b)b.textContent=(!jukugoFuseUnlocked&&hasTablet()?'✦ 石板のわざ '+stoneWords().length:'✦ 合体わざ '+bondLearned.size)+'　／　ふくしゅう '+bondReview.size+'字'}
};
})();
