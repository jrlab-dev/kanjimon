// おじいさんの依頼で再建する村。ゲームの仲間とことばを参照し、冒険の進行には触れない。
(() => {
  'use strict';
  const places = {
    rail:['鉄道','駅','station','電車駅橋客速'],
    park:['公園','公園','さくら','木林森花夜雨雪晴'],
    school:['学校','学校','school','一学校本'],
    home:['おうち','家','house1','家友優助'],
    farm:['農場','農場','house3','田米牛麦'],
    market:['お店','お店','mall','店買売金'],
    lab:['研究所','研究所','lab','工機新科'],
    hall:['広場','お祭り広場','gamecenter','楽祭音歌']
  };
  const keys=Object.keys(places), movable=keys.slice(1);
  const sites=[[15,31],[41,31],[67,31],[15,57],[41,57],[67,57],[66,76]];
  const byChar=new Map(), pool=[], zones=new Map();
  let dlg, map, panel, total, group, mode, grade, people, plots, dark, weather, moving, spot, active;
  const has=c=>people.has(c);
  const owned=c=>caught.has(IDX[c]);
  const residents=g=>[...people].filter(c=>byChar.get(c).g===g);
  const cart=()=>has('車')&&has('力')&&!train();
  let tab='',returnList=null,missed=[],lastSnack='';
  const train=()=>[...'駅電車'].every(has);
  const btn=(action,label,style='',attrs='')=>`<button type="button" data-do="${action}" class="${style}" ${attrs}>${label}</button>`;
  function initialize(){
    const {jobs,target,items}=window.MuraWords;
    const letters=target.join('');
    const examples=new Map(letters.split('').map((c,i)=>{
      const x=items[i];
      const w=Array.isArray(x)?{w:x[0],y:x[1],mean:x[2]}:JUKUGO[JUKUGO_BY_KEY[x]];
      if(!w?.w.includes(c)||!K[IDX[c]])throw Error('村のことば '+c);
      if(!pool.includes(w.y))pool.push(w.y);
      return [c,w];
    }));
    for(const [g,job,chars] of jobs)for(const c of chars){
      byChar.set(c,{g,job,team:chars,grade:target.findIndex(s=>s.includes(c))+1,...examples.get(c)});
    }
    STAGE_DEFS.forEach((s,z)=>s.indices.forEach(i=>zones.set(K[i].c,z+1)));
    dlg=document.createElement('dialog');
    dlg.id='muraTown';
    dlg.setAttribute('aria-label','かんじの村');
    dlg.innerHTML=`<header><strong>かんじの村</strong><span></span>${btn('close','もどる')}</header>
      <div class="mv-map"></div><div class="mv-controls"></div><section class="mv-panel" tabindex="-1"></section>`;
    document.body.append(dlg);
    total=dlg.querySelector('header span');
    map=dlg.querySelector('.mv-map');
    panel=dlg.querySelector('.mv-panel');
    dlg.addEventListener('click',e=>{
      const button=e.target.closest('button[data-do]');
      if(button&&!button.disabled&&dlg.contains(button))act(...button.dataset.do.split(':'));
    });
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    dlg.addEventListener('cancel',e=>{e.preventDefault();close();});
  }
  function open(view){
    if(fieldZone!==MURA_ZONE||!muraUnlocked())return;
    if(!dlg)initialize();
    if(dlg.open)return;
    people=new Set([...(typeof village.joined==='string'?village.joined:'')].filter(c=>byChar.has(c)));
    const used=new Set();
    plots=sites.map((_,i)=>{
      const g=village.plots?.[i];
      if(!movable.includes(g)||used.has(g)||!residents(g).length)return null;
      used.add(g);return g;
    });
    for(const g of movable)if(residents(g).length&&!used.has(g))plots[plots.indexOf(null)]=g;
    group='';mode='ready';grade=0;active=moving='';spot=-1;dark=false;weather='';
    pending=snack=order=tab=lastSnack='';returnList=null;missed=[];
    closeInteriorCard();
    dlg.showModal();
    if(!muraAccepted){request();return;}
    if(view==='shop'){shop();return;}
    overview();draw();
  }
  function close(){
    dlg.close();
    dlg.querySelector('.mv-map').replaceChildren();
  }
  function store(next,layout,energy=power(),visible=shown()){
    const prev=village;
    for(const id of Object.keys(gifts)){
      if(!unlockedGift(id,people)&&unlockedGift(id,next))visible.add(id);
    }
    village={...prev,joined:[...next].join(''),plots:layout,power:energy,shown:[...visible]};
    if(save()){people=next;plots=layout;return true;}
    village=prev;
    moving='';spot=-1;draw();
    page('<p role="alert">きろくが できなかったよ。むらは もとどおりだよ。</p>'+btn('home','むらに もどる'));
    return false;
  }
  const face=c=>`<span class="face-host mv-face">${fuji52FieldFaceHtml(K[IDX[c]])}</span>`;
  const picture=g=>`<img alt="" draggable="false" src="images/${g==='park'?'parts/さくら':'buildings/town-'+places[g][2]}.webp">`;
  // 村で分け合う力。バトルのげんきや道具は使わない。
  const capacity=10,appleGain=5;
  const power=()=>people.size&&Number.isInteger(village.power)?Math.max(0,Math.min(capacity,village.power)):capacity;
  const foods={
    dango:{name:'🍡 おだんご',price:60,add:6},
    juice:{name:'🧃 げんきドリンク',price:100,add:capacity}
  };
  const gifts={
    flowers:{name:'花だん',letters:'花',msg:'「花」が 小道に 花を さかせたよ！'},
    lamps:{name:'街灯（がいとう）',letters:'光',msg:'「光」が 夜道を てらしてくれるよ！'},
    wheel:{name:'水車（すいしゃ）',letters:'水車',msg:'「水」と「車」の 力で 水車が 回りだしたよ！'}
  };
  // 以前のお店で入手したかざりと、しまっている状態もそのまま使える。
  const earned=(id,set)=>[...gifts[id].letters].every(c=>set.has(c));
  const legacy=id=>Array.isArray(village.bought)&&village.bought.includes(id);
  const unlockedGift=(id,set)=>legacy(id)||earned(id,set);
  const shown=()=>new Set(Object.keys(gifts).filter(id=>unlockedGift(id,people)&&
    (Array.isArray(village.shown)&&village.shown.includes(id)||!legacy(id)&&!Number.isInteger(village.power))));
  let pending='',snack='',order='';
  function request(step=0){
    const messages=[
      'むかしは この村の 学校から、子どもたちが 本を よむ こえが きこえたんじゃ。',
      'ところが、だれも 漢字を よまなく なった。かんじモンは 自分の よみかたを わすれて、あばれだしたんじゃ。',
      'みんな 村を はなれて、今は 風の 音だけじゃ。もう一度、あの こえが ききたいのう。',
      'きみの なかまなら、よみかたを おぼえている。いっしょに この村を もとに もどしてくれんか？'
    ];
    const last=step===messages.length-1;
    total.textContent='おじいさんの おねがい';
    map.className='mv-map mv-silent';
    map.innerHTML=scene()+ruins(true)+'<div class="mv-caption">しずまりかえった 村</div>';
    dlg.querySelector('.mv-controls').innerHTML='';
    page(`<div class="mv-story">
      <img src="images/bust/mob_ojii_b_komatta.webp" alt="村のおじいさん">
      <p aria-live="polite">${messages[step]}</p></div>
      ${last?'<p>お金は いらないよ（'+yenHtml(0)+'）。</p>':''}
      <div class="mv-row">${btn('close',last?'また あとで':'あとで きく')}
      ${last?btn('accept','村を たすける','on'):btn('story:'+(step+1),'つづきを きく ›','on')}</div>`);
  }
  function accept(){
    if(muraAccepted)return;
    muraAccepted=true;
    if(!save()){
      muraAccepted=false;
      page('<p role="alert">きろくが できなかったよ。</p>'+btn('accept','もう一度 ためす'));
      return;
    }
    updateTownFieldInfo();
    draw();
    map.classList.add('mv-story-map');
    const first=suggest();
    page(`<div class="mv-story"><img src="images/bust/mob_ojii_b_ureshii.webp" alt="村のおじいさん">
      <p>ありがとう！ ${owned('一')?'学校の かんばんに のこった「一」を、なかまと よんでみてくれんか？':'まずは きみの なかまに、できることを たのんでみよう。'}</p></div>
      <p>🍙 みんなに おにぎりじゃ。村の 力が まんたんに なったぞ！</p>
      <div class="mv-row">${btn('home','村を 見る')}${first?btn('pick:'+first.c,first.label,'on'):''}</div>`);
  }
  function ruins(all){
    const remains=['school','park','market','farm','home','lab','hall'];
    const ruins=sites.map(([x,y],i)=>{
      if(!all&&(plots[i]||plots.includes(remains[i])))return '';
      return `<span class="mv-ruin mv-old-${remains[i]}" style="left:${x}%;top:${y}%">${picture(remains[i])}<i></i></span>`;
    }).join('');
    return ruins+(all||!has('駅')?`<span class="mv-ruin" style="left:32%;top:78%">${picture('rail')}<i></i></span>`:'');
  }
  function ornaments(){
    const visible=shown(),on=id=>visible.has(id);
    let html='';
    if(on('flowers'))html+='<div class="mv-flowers">'+['#ed475b','#fff6cc','#ffb021','#e94575','#ffef99','#f989be'].map(color=>'<i style="--petal:'+color+'"></i>').join('')+'</div>';
    if(on('lamps'))html+='<i class="mv-lamp l1"></i><i class="mv-lamp l2"></i><i class="mv-lamp l3"></i>';
    if(on('wheel'))html+='<div class="mv-wheel"><i></i></div>';
    return html;
  }
  function decorate(){
    tab='decorate';
    spot=-1; moving=group=active='';
    draw();
    map.classList.add('mv-story-map');
    const visible=shown();
    const rows=Object.entries(gifts).map(([id,g])=>{
      const missing=[...g.letters].filter(c=>!has(c));
      const next=missing.find(owned)||missing[0];
      const ready=unlockedGift(id,people);
      return `<div class="mv-item"><span>${g.name}<small>${ready?(legacy(id)&&!earned(id,people)?'もっている':'「'+[...g.letters].join('」「')+'」の 力'):'あと「'+missing.join('」「')+'」'}</small></span>
        ${ready?btn('toggle:'+id,visible.has(id)?'しまう':'かざる'):btn('pick:'+next,'「'+next+'」'+(owned(next)?'を よぶ':'は どこ？'),'on')}</div>`;
    }).join('');
    page('<b>かんじの 力で かざろう！</b><p>なかまが そろうと 村に あらわれるよ。</p>'+rows+btn('home','村に もどる'));
  }
  function toggle(id){
    if(!Object.hasOwn(gifts,id)||!unlockedGift(id,people))return;
    const visible=shown();
    if(visible.has(id))visible.delete(id);else visible.add(id);
    if(store(people,plots,power(),visible))decorate();
  }
  const restoredBy=food=>Math.min(capacity,power()+food.add);
  function meter(){
    return `<div class="mv-power">村の 力 <span aria-hidden="true">${'<i></i>'.repeat(power())}${'<i class="empty"></i>'.repeat(capacity-power())}</span> ${power()} / ${capacity}</div>`;
  }
  function shop(message=''){
    tab='shop';order=snack=moving=active='';
    draw();
    map.classList.add('mv-story-map');
    const rows=Object.entries(foods).map(([id,f])=>{
      const left=coins-f.price;
      if(id==='juice'&&restoredBy(foods.dango)===capacity)return '';
      return `<div class="mv-item"><span>${f.name}<small>${yenHtml(f.price)} ・ 力 ${power()} → ${restoredBy(f)}</small></span>
        ${left<0?'<small>あと '+yenHtml(-left)+'</small>':btn('try:'+id,'えらぶ')}</div>`;
    }).join('');
    const prompt=pending?'「'+pending+'」を よぶ 前に ごはんに しよう！':power()?'ひとり よぶと、力を １つ つかうよ。':'みんな おなかが すいたよ。ごはんに しよう！';
    page(`<div class="mv-row mv-menu"><b>村の 食堂（しょくどう）</b><span>おこづかい　${yenHtml(coins)}</span></div>
      ${meter()}<p role="status">${message||prompt}</p>
      ${power()===capacity?'<p>おなか いっぱい！</p>':
      '<div class="mv-item"><span>🍎 りんご<small>ふくしゅう・無料 ＋'+Math.min(appleGain,capacity-power())+'</small></span>'+btn('snack','１問 よむ','on')+'</div>'+rows}
      ${btn('home','村に もどる')}`);
  }
  function tryItem(id){
    if(!Object.hasOwn(foods,id)||power()===capacity)return;
    const f=foods[id],left=coins-f.price;
    if(left<0)return shop();
    order=id;
    page(`<div class="mv-note"><img src="images/mura-npc-fudousanya.webp" alt="食堂の人"><div><b>${f.name}　${yenHtml(f.price)}</b><br>みんなに あげる？</div></div>
      <p>村の 力　${power()} → ${restoredBy(f)} / ${capacity}</p>
      <p>おこづかい　${yenHtml(coins)} → ${yenHtml(left)}</p>
      <div class="mv-row">${btn('shop','やめる')}${btn('buy:'+id,yenText(f.price)+'で かう','on')}</div>`);
  }
  function feed(id){
    const free=id==='apple';
    if(power()===capacity||!(free?snack&&snack===active&&has(snack):order===id&&Object.hasOwn(foods,id)))return;
    const food=free?{name:'🍎 りんご',price:0,add:appleGain}:foods[id];
    if(coins<food.price)return shop();
    order=snack='';
    const before=power(),after=restoredBy(food);
    coins-=food.price;
    if(!store(people,plots,after)){
      coins+=food.price;
      shop('きろくが できなかったよ。お金も 力も もとどおりだよ。');
      return;
    }
    if(free){
      lastSnack=active;
      if(!panel.querySelector('button:disabled'))missed=missed.filter(c=>c!==active);
    }
    updateTownFieldInfo();
    draw();sfxCorrect();
    const next=pending||suggest()?.c;
    page(`<p class="mv-word">${free?'せいかい！':'いただきます！'}</p>
      ${free?'<p>'+byChar.get(active).w+'（'+byChar.get(active).y+'）</p>':''}
      <div class="mv-meal">${[...people].slice(-3).map(face).join('')}</div>
      <p role="status">みんなで ${food.name}！ 力が ${after-before} もどったよ。</p>${meter()}
      <div class="mv-row">${btn('home','村へ')}${next?btn('pick:'+next,'「'+next+'」を よぶ','on'):btn('browse','字を さがす','on')}</div>`);
  }
  function reviewSnack(){
    if(!people.size||power()===capacity)return;
    const letters=[...people].filter(c=>c!==lastSnack||people.size===1);
    active=snack=missed.find(c=>has(c)&&c!==lastSnack)||letters[Math.floor(Math.random()*letters.length)];
    ask('<div class="mv-note">'+face(active)+'<div>もう一度 よめたら、<br>みんなに りんごを あげるよ！</div></div>',btn('shop','食堂へ'));
  }
  function scene(){
    const reach=has('橋')?480:373;
    const road='M-5 126 Q180 132 326 125 Q370 126 360 187 Q352 226 267 221 L-5 221 M134 56 V220 Q134 259 189 271 L235 282 M261 45 L261 220';
    const river='M461 41 Q375 88 413 153 Q443 187 412 239 T405 380';
    const trees=(n,x,y,s)=>Array.from({length:n},(_,i)=>`<use href="#mv-tree" x="${x+i*s}" y="${y+4*Math.sin(i*3.6)}"/>`).join('');
    return `<svg aria-hidden="true" viewBox="0 0 480 360" class="mv-land">
    <defs>
      <linearGradient id="mv-sky" x2="0" y2="1"><stop stop-color="#60cafa"/><stop offset="1" stop-color="#fff6c5"/></linearGradient>
      <linearGradient id="mv-grass" x2=".2" y2="1"><stop stop-color="#a7cf65"/><stop offset=".54" stop-color="#d4e987"/><stop offset="1" stop-color="#8ec953"/></linearGradient>
      <pattern id="mv-blades" width="65" height="49" patternUnits="userSpaceOnUse"><path d="M5 25l4 5 3-7m30-11 4 3 1-5" fill="none" stroke="#6bab45" stroke-width="2.4"/><circle cx="42" cy="32" r="2" fill="#fffbce"/><circle cx="47" cy="36" r="2" fill="#ffe76f"/></pattern>
      <g id="mv-tree"><ellipse rx="12" ry="4" fill="#487e4150"/><path d="M0 0v-17" stroke="#80522c" stroke-width="5"/><circle cy="-20" r="14" fill="#32815c"/><circle cy="-24" r="12" fill="#66ad44"/><circle cx="-3" cy="-29" r="7" fill="#94cc50"/></g>
    </defs>
    <rect width="480" height="85" fill="url(#mv-sky)"/>
    <circle cx="370" cy="30" r="19" fill="#ffed9a"/>
    <path fill="#fffdf2" d="M11 28q0-12 22-10 16-29 37 0 25-2 28 10zM225 21q0-8 18-9 14-22 31 1 18 0 19 8z"/>
    <path fill="#76bbab" d="M0 53Q66 10 120 56Q191 -21 273 60Q336 9 392 62Q460 8 480 24V90H0Z"/>
    <path fill="url(#mv-grass)" d="M0 58Q100 39 230 59T480 50V360H0Z"/>
    <rect y="60" width="480" height="300" fill="url(#mv-blades)" opacity=".52"/>
    ${trees(16,3,72,25)}${trees(4,430,68,21)}
    <g fill="none" stroke-linecap="round"><path d="${road}" stroke="#d4ad63" stroke-width="20"/><path d="${road}" stroke="#ffe5a3" stroke-width="16"/>
    <path d="${river}" stroke="#759f42" stroke-width="62"/><path d="${river}" stroke="#e4c277" stroke-width="56"/><path d="${river}" stroke="#a5f5fc" stroke-width="46"/><path d="${river}" stroke="#4cbee4" stroke-width="40"/><path d="${river}" stroke="#aff7ff" stroke-width="3" stroke-dasharray="8 28 14 19"/>
    </g>${trees(2,455,166,22)}${trees(3,434,284,20)}${trees(4,5,351,28)}${trees(3,290,358,26)}
    ${has('橋')?'<path d="M359 311H456" stroke="#79503a" stroke-width="34"/><path d="M358 299l17-19 16 19 16-19 16 19 16-19 16 19" fill="none" stroke="#cb5b3c" stroke-width="5"/>':''}
    <path d="M0 311H${reach}" stroke="#968672" stroke-width="23"/><path d="M0 311H${reach}" stroke="#71513e" stroke-width="19" stroke-dasharray="6 6"/>
    <path d="M0 306H${reach}M0 316H${reach}" stroke="#394752" stroke-width="4"/><path d="M0 305H${reach}M0 315H${reach}" stroke="#ede7cf" stroke-width="1.5"/>
    ${has('橋')?'':'<path d="M367 298v24" stroke="#bd4133" stroke-width="7"/>'}
    </svg>`;
  }
  function draw(){
    total.textContent='村人 '+people.size.toLocaleString('ja-JP')+' / 1,026';
    const restored=plots.filter(Boolean).length+Number(has('駅'));
    const layout=plots.map((g,i)=>{
      const [x,y]=sites[i], all=g?residents(g):[], select=!!moving;
      if(!g&&!select&&active)return '';
      const style=`style="left:${x}%;top:${y}%" aria-label="${g?places[g][1]:'あき地 '+(i+1)}"`;
      const tree=g==='park'?('木林森'.split('').filter(has).length):0;
      const extra=tree?'<span class="mv-trees">'+picture(g).repeat(tree)+'</span>'+(has('森')?'<svg class="mv-birds" viewBox="0 0 64 24" aria-hidden="true"><path d="M1 9q10 0 14 9Q17 8 29 5M33 5q9 0 13 8Q48 5 60 3" stroke="#244c45" fill="none" stroke-width="4" stroke-linecap="round"/></svg>':''):'';
      return btn(select?'move:'+i:g?'group:'+g:'empty:'+i,
        g?extra+picture(g)+`<small>${places[g][1]} ${all.length}</small>`:'＋',
        'mv-site '+(i===6&&g?'mv-riverside ':'')+(g?'':'mv-empty ')+(select?'mv-pick ':'')+(g&&g===group?'mv-current':''),style);
    }).join('');
    const rail=residents('rail');
    const last=active&&has(active)?active:[...people].at(-1);
    const out=last&&byChar.get(last).g, pos=out==='rail'?[41,80]:sites[plots.indexOf(out)];
    const effect=last&&pos&&!(cart()&&last==='力')?`<span class="mv-worker" style="left:${pos[0]+10}%;top:${pos[1]-8}%">${face(last)}</span>`:'';
    const station=btn(moving?'cancel':'group:rail', (has('駅')?picture('rail'):'')+`<small>${has('駅')?'駅':'駅のあと'} ${rail.length}</small>`,'mv-site mv-station'+(cart()?' mv-cart-stop':''));
    const trolley=cart()?`<div class="mv-cart" aria-label="トロッコ" style="--end:${has('橋')?655:476}%;--duration:${has('速')?3.5:6}s">${face('力')}<i></i></div>`:'';
    const hall=plots.indexOf('hall');
    const notes=has('音')&&hall>=0?`<span aria-hidden="true" class="mv-notes" style="left:${sites[hall][0]-9}%;top:${sites[hall][1]-20}%">♪ ♫</span>`:'';
    const cars=train()?`<div class="mv-train" style="--end:${has('橋')?390:277}%;--duration:${has('速')?3.5:7}s">${'<i></i>'.repeat(2)}</div>`:'';
    const crowd=has('客')?'<div class="mv-guests">'+face('客')+face('人')+'</div>':'';
    const crops=plots.includes('farm')?plots.indexOf('farm'):-1;
    const field=crops<0?'':'<div class="mv-crops" style="left:'+(sites[crops][0]-11)+'%;top:'+(sites[crops][1]-3)+'%"></div>';
    const fest=has('楽')||has('祭')?'<div class="mv-festival">'+('<i></i>'.repeat(10))+'</div>':'';
    const sky=weather?`<div class="mv-sky ${weather==='雨'?'rain':'snow'}">${Array.from({length:26},(_,i)=>`<i style="left:${(i*27)%100}%;animation-delay:-${i*.23}s"></i>`).join('')}</div>`:'';
    map.className='mv-map'+(dark?' night':!people.size?' mv-silent':restored<3?' mv-waking':'');
    map.innerHTML=scene()+ruins(false)+field+layout+station+crowd+cars+trolley+notes+fest+ornaments()+effect+sky+(has('優')?'<span class="mv-heart">♥</span>':'');
    const controls=dlg.querySelector('.mv-controls');
    controls.innerHTML=moving?'うつす 場所を おしてね '+btn('cancel','やめる'):
      btn('home','村の地図')+btn('browse','字をさがす')+btn('decorate','かざり')+btn('shop','ごはん '+power()+'/'+capacity,power()?'mv-food':'mv-hungry')+
      (has('夜')?btn('night',dark?'昼に':'夜に'):'')+(['雨','雪'].some(has)?btn('sky',weather?'天気 '+weather:'天気 晴'):'');
    for(const b of controls.querySelectorAll('button')){
      b.classList.toggle('on',b.dataset.do===tab);
      if(b.dataset.do===tab)b.setAttribute('aria-current','page');
    }
  }
  function page(html){
    panel.innerHTML=html;panel.scrollTop=0;panel.focus({preventScroll:true});
  }
  // 次に変化が起きる字を優先。そろっていない条件を達成したように案内しない。
  function suggest(){
    const ready=c=>owned(c)&&!has(c);
    const offer=(c,text)=>({c,label:'「'+c+'」で '+text});
    const proposals=[
      ['一','学校を なおそう'],['木','公園を なおそう'],['田','畑を たがやそう'],
      ['花','花だんを つくろう'],['水',has('車')?'水車を 回そう':'水車の じゅんびを しよう'],
      ['車',has('水')?'水車を 回そう':has('力')?'トロッコを 走らせよう':'車を つくろう'],
      ['力',has('車')&&!train()?'トロッコを 走らせよう':'みんなを 手つだおう'],
      ['林','公園に 林を つくろう'],['森','公園に 森を つくろう'],['音','音楽会を ひらこう'],
      ['駅','駅を なおそう'],['電','電気を とどけよう'],['橋','川に 橋を かけよう'],
      ['速','スピードを 上げよう'],['客','お客さんを よぼう'],['夜','夜の村を 見よう'],
      ['楽','お祭りを ひらこう'],['光','道を てらそう'],['優','みんなを 助けよう']
    ];
    const finish=[...'駅電車'].find(c=>ready(c)&&[...'駅電車'].every(k=>k===c||has(k)));
    if(finish)return offer(finish,'電車を 走らせよう');
    for(const [c,text] of proposals){
      if(!ready(c))continue;
      if(c==='水'&&!has('車')&&!owned('車'))continue;
      if(c==='速'&&!train()&&!cart())continue;
      if(c==='力'&&!has('車')&&plots.includes('home'))continue;
      if(c==='一'&&plots.includes('school'))continue;
      return offer(c,text);
    }
    const all=[...byChar].filter(([c])=>ready(c));
    const choice=all.find(([,r])=>r.g!=='rail'&&!plots.includes(r.g))||
      all.find(([,r])=>[...r.team].some(has))||all[0];
    if(!choice)return null;
    const [c,r]=choice;
    return offer(c,r.job);
  }
  function goal(){
    const next=suggest();
    if(next)return btn('pick:'+next.c,next.label+' ›','mv-link');
    return people.size===1026?'みんなの こえが もどったよ！':'ぼうけんで なかまを ふやそう！';
  }
  function overview(){
    tab='home';returnList=null;
    group=active=moving=''; grade=0;mode='ready';spot=-1;
    page(`<div class="mv-note"><img src="images/mura-npc-daiku.webp" alt=""><div>${people.size?'ことばを よんで なかまを よぼう！':'かんばんの 字を よんでみよう！'}<br>${goal()}</div></div>
      <div class="mv-list">${keys.map(g=>{
        const n=residents(g).length, ready=[...byChar].filter(([c,r])=>r.g===g&&owned(c)&&!has(c)).length;
        return btn('group:'+g,picture(g)+'<span>'+places[g][0]+'<small>'+(ready?ready+'字 よべる':n+'人')+'</small></span>','mv-place');
      }).join('')}</div>`);
  }
  function list(){
    tab='browse';
    active='';moving='';
    const options=[['ready','よべる'],['done','村にいる'],['all','ぜんぶ']];
    const rows=[...byChar].filter(([c,r])=>(!group||r.g===group)&&(!grade||r.grade===grade)&&
      (mode==='all'||(mode==='ready'?owned(c)&&!has(c):has(c))));
    const priority=group?places[group][3]:'駅電車橋客速夜楽優';
    const order=c=>priority.includes(c)?priority.indexOf(c)-100:byChar.get(c).grade;
    rows.sort(([a],[b])=>order(a)-order(b));
    const shift=plots.includes(group)?btn('relocate','場所をかえる'):'';
    const tabs=options.map(([k,n])=>btn('mode:'+k,n,k===mode?'on':'')).join('');
    const grades=[0,1,2,3,4,5,6].map(g=>`<option value="${g}" ${g===grade?'selected':''}>${g?g+'年生':'全学年'}</option>`).join('');
    const heading=group?places[group][0]:'村のしごと';
    const local=[...byChar].filter(([c,r])=>(!group||r.g===group)&&(!grade||r.grade===grade)&&(has(c)||owned(c)));
    const full=local.filter(([c])=>has(c)).length;
    let hints='';
    if(group==='rail'){
      const missing=[...'駅電車'].filter(c=>!has(c));
      const railway=train()?(has('橋')?'川を わたって 運転中！':'「橋」で 川を わたれるよ！'):
        (cart()?'トロッコが 運転中！':'「車」＋「力」で トロッコ！')+'<br>電車まで あと '+missing.map(c=>'「'+c+'」'+(owned(c)?'':'('+byChar.get(c).grade+'年)')).join(' ');
      hints='<div class="mv-rail">'+[...(train()?'駅電車橋速客':'車力電駅橋速')].map(c=>btn('pick:'+c,c,has(c)?'on':'')).join('')+'</div><p>'+railway+'</p>';
    }
    page(`<div class="mv-row"><b>${heading}　${rows.length}字</b>${shift}<select aria-label="学年">${grades}</select></div>
      ${hints}<div class="mv-tally">ぼうけんの なかま　${local.length}人中 ${full}人が 村にいるよ</div><div class="mv-tabs">${tabs}</div>
      <div class="mv-letters">${rows.map(([c,r])=>btn('pick:'+c,`<strong>${c}</strong><span>${has(c)?'村人':owned(c)?r.grade+'年':'まだ'}</span>`,has(c)?'done':owned(c)?'':'locked')).join('')}</div>
      ${rows.length?'':'<p>この中に いないよ。「ぜんぶ」で さがしてみよう。</p>'}`);
    panel.querySelector('select').onchange=e=>{grade=Number(e.target.value);list();};
  }
  function pick(c){
    if(panel.querySelector('.mv-letters'))returnList={group,mode,grade,top:panel.scrollTop};
    else if(!pending)returnList=null;
    tab='browse';
    const r=byChar.get(c);
    if(!has(c)&&owned(c)&&!power()){pending=c;shop();return;}
    active=c;
    const where=places[r.g][0], joined=has(c);
    const explain=joined?'村で かつやく中':!owned(c)?r.grade+'年生の ぼうけんで なかまに しよう！':'よめたら 村へ！　村の 力 −1';
    const label=joined?'もう一度 よむ':'';
    const head=`<div class="mv-note">${face(c)}<div><b>${where} ・ ${r.job}</b><br>${explain}</div></div>`;
    const back=btn('back',returnList?'一覧へ':'地図へ');
    if(!owned(c)||joined){
      page(head+(joined?`<p class="mv-word">${r.w}（${r.y}）</p><p>${r.mean}</p>`:
        `<p>${zones.has(c)?'地域 '+zones.get(c)+'　'+STAGE_DEFS[zones.get(c)-1].name:''}</p>`)+
        '<div class="mv-row">'+back+(joined?btn('review',label,'on'):'')+'</div>');
    }else ask(head,back);
    draw();
  }
  function ask(head,back){
    const r=byChar.get(active);
    const options=[r.y];
    const candidates=r.grade===1?[...byChar.values()].filter(w=>w.grade===1).map(w=>w.y):pool;
    const choices=candidates.filter(s=>s.length<=6&&s[0]!==r.y[0]&&Math.abs(s.length-r.y.length)<=2);
    while(options.length<3&&choices.length){
      const [y]=choices.splice(Math.floor(Math.random()*choices.length),1);
      if(!options.some(x=>x[0]===y[0]))options.push(y);
    }
    const n=Math.floor(Math.random()*options.length);
    options[0]=options[n]; options[n]=r.y;
    page(head+`<p class="mv-word">${r.w} <small>なんて よむ？</small></p>
      <div class="mv-answers">${options.map(y=>btn('answer:'+y,y)).join('')}</div>
      <p role="status"></p><div class="mv-row">${back}${has('優')?btn('help','「優」に きく','on'):''}</div>`);
  }
  function answer(y){
    const c=active, r=byChar.get(c);
    if(y!==r.y){
      const wrong=panel.querySelector('[data-do="answer:'+y+'"]');
      wrong.disabled=true;
      if(!missed.includes(c))missed.push(c);
      panel.querySelector('[role=status]').textContent=panel.querySelectorAll('button:disabled').length===1?
        r.mean+'。さいしょは「'+r.y[0]+'」だよ！':'「'+r.w+'」は「'+r.y+'」だよ。えらんでみよう！';
      const hint=panel.querySelector('[role=status]');
      if(hint.getBoundingClientRect().bottom>panel.getBoundingClientRect().bottom)hint.scrollIntoView({block:'nearest'});
      sfxWrong();return;
    }
    if(snack){feed('apple');return;}
    const repeat=has(c), layout=plots.slice(), first=!residents(r.g).length;
    const ran=train(),rolling=cart();
    const gift=Object.values(gifts).find(g=>!repeat&&g.letters.includes(c)&&[...g.letters].every(x=>x===c||has(x)));
    if(!repeat){
      if(!owned(c)||!muraAccepted)return;
      if(first&&r.g!=='rail')layout[spot>=0&&!layout[spot]?spot:layout.indexOf(null)]=r.g;
      if(!power()){pending=c;shop();return;}
      if(!store(new Set([...people,c]),layout,power()-1))return;
    }
    spot=-1;
    if(c==='夜')dark=true;
    if('雪雨晴'.includes(c))weather=c==='晴'?'':c;
    group=r.g;
    draw();sfxCorrect();
    if(r.g==='school'&&!repeat){
      const [x,h]=sites[plots.indexOf('school')];
      const voice=document.createElement('span');
      voice.className='mv-voice';
      voice.style.left=x+'%'; voice.style.top=(h-20)+'%';
      voice.textContent=r.y+'！';
      map.append(voice);
    }
    const change={木:'公園に 木が そだったよ！',林:'木が ふえて 林に なったよ！',森:'森に 小鳥が あそびに きたよ！',音:'広場で 音楽会が はじまったよ！',駅:'駅が できたよ！',橋:'鉄橋が かかったよ！',客:'お客さんが やってきたよ！',速:train()?'電車が はやくなったよ！':'電車が 走るときは スピードアップ！',
      優:'クイズで「優」に ヒントを きけるよ！',楽:'お祭りの あかりが ついたよ！',夜:'夜の村に あかりが ついたよ！',雨:'雨が ふってきたよ！',雪:'雪が ふってきたよ！',晴:'空が 晴れたよ！'};
    const team=[...r.team].filter(x=>byChar.get(x).grade===r.grade);
    const count=team.filter(has).length;
    const progress=team.length===count?'この しごとの '+r.grade+'年生が そろったよ！':('この しごと　'+r.grade+'年生 '+count+' / '+team.length+'人');
    const voices={school:'学校から 本を よむ こえが きこえる！',park:'公園に 子どもたちの わらいごえが もどったよ！',farm:'畑から「とれたよ！」と 元気な こえ！',home:'家の 中から「おかえり！」って きこえたよ。',market:'お店の 人の「いらっしゃい！」が きこえるよ！',lab:'研究所の きかいが 動きだしたよ！',hall:'広場に みんなが あつまってきたよ！'};
    const msg=people.size===1026&&!repeat?'おめでとう！ 1,026字 みんなの村が 完成！':repeat?'もう一度 よめたね！':train()&&!ran?'駅・電・車が そろった！ 出発しんこう！':
      cart()&&!rolling?'「車」と「力」で トロッコが 走りだしたよ！':gift?.msg||change[c]||(first&&r.g!=='rail'?voices[r.g]:places[r.g][0]+'の なかまが ふえたよ！');
    const next=suggest();
    const milestone=!repeat&&people.size===10?'もう 10人じゃ！ 村が にぎやかに なってきたのう。':
      !repeat&&first&&r.g==='school'?'ああ、この こえじゃ！<br>また きけた。ありがとう。':'';
    const forward=next?btn('pick:'+next.c,next.label+' ›','on'):btn('home','村を 見る','on');
    page(`<div role="status" class="mv-result"><p class="mv-word">せいかい！</p><b>${r.w}（${r.y}）</b><p>${r.mean}</p>
      <div class="mv-note">${face(c)}<div>${r.job}<br>${msg}</div></div></div>
      ${milestone?'<div class="mv-thanks"><img src="images/bust/mob_ojii_b_ureshii.webp" alt="おじいさん">'+milestone+'</div>':''}
      ${gift&&msg!==gift.msg?'<p>'+gift.msg+'</p>':''}
      <div class="mv-row mv-next">${returnList?btn('back','一覧へ'):btn('home','地図へ')}${forward}</div>
      ${!power()&&next?btn('shop','おなかが すいたよ。食堂へ ›','mv-link'):''}
      <p class="mv-progress">${progress}</p>`);
  }
  function act(action,value){
    if(!muraAccepted){
      if(action==='story')request(Number(value));
      if(action==='accept')accept();
      if(action==='close')close();
      return;
    }
    if(!['night','sky','help','answer','shop','snack','try','buy'].includes(action))pending='';
    if(!['night','sky','help','answer'].includes(action))snack='';
    if(!['night','sky','buy'].includes(action))order='';
    switch(action){
      case 'shop':shop();break;
      case 'try':tryItem(value);break;
      case 'buy':feed(value);break;
      case 'snack':reviewSnack();break;
      case 'decorate':decorate();break;
      case 'toggle':toggle(value);break;
      case 'close':close();break;
      case 'home':overview();draw();break;
      case 'empty':
        spot=+value;active=group='';draw();
        page('<p>ここに 何を つくる？</p><div class="mv-list">'+movable.filter(g=>!plots.includes(g)).map(g=>
          btn('group:'+g,picture(g)+places[g][1],'mv-place')).join('')+'</div>');break;
      case 'browse':spot=-1;value=''; // 全施設を学年別に見る
      case 'group':
        group=value;grade=0;
        if(plots.includes(group)||group==='rail')spot=-1;
        mode=[...byChar].some(([c,r])=>(!group||r.g===group)&&owned(c)&&!has(c))?'ready':(group?residents(group).length:people.size)?'done':'all';
        list();draw();break;
      case 'mode':mode=value;list();break;
      case 'back':
        if(returnList){
          const prev=returnList;returnList=null;
          ({group,mode,grade}=prev);list();draw();panel.scrollTop=prev.top;
        }else{overview();draw();}
        break;
      case 'pick':pick(value);break;
      case 'review':ask('<p>もう一度 よんでみよう！</p>',btn('back',returnList?'一覧へ':'地図へ'));break;
      case 'help':{
        const r=byChar.get(active);
        panel.querySelector('[role=status]').textContent='優「'+r.mean+'。さいしょは『'+r.y[0]+'』だよ」';
        break;
      }
      case 'answer':answer(value);break;
      case 'night':dark=!dark;draw();break;
      case 'sky':{
        const choices=['',...[...'雨雪'].filter(has)];
        weather=choices[(choices.indexOf(weather)+1)%choices.length];draw();break;
      }
      case 'relocate':
        moving=group;draw();
        page('<p>'+places[group][1]+'を どこに うつす？</p><p>ほかの たてものを おすと 場所を こうたいするよ。</p>'+btn('cancel','やめる'));break;
      case 'move':{
        const layout=plots.slice(),index=layout.indexOf(moving);
        if(index<0)return;
        layout[index]=layout[+value];layout[+value]=moving;
        if(!store(people,layout))return;
        list();draw();break;
      }
      case 'cancel':list();draw();break;
    }
  }
  window.MuraTown={open};
})();
