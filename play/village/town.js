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
  // 7区画の添字は旧記録と共通。まわりの土地には3区画ずつ。
  const districts=['まちなか','ぼくじょう','みなと','いちば'];
  for(let i=1;i<districts.length;i++)sites.push([16,35],[50,35],[84,35]);
  const region=i=>i<7?0:1+Math.floor((i-7)/3);
  let area=0,season='',garden=0;
  const seasons='春夏秋冬';
  // 順不同。ここで選んだ字でも、通常の「字をさがす」と同じ読みクイズを通る。
  const discoveries=[
    [['春夏秋冬','きせつを かえる'],['人友家','村を おさんぽ'],['星月空','夜空を かざる']],
    [['牛馬羊','どうぶつを よぼう'],['種芽花実','たねから 実まで'],['田畑麦米豆菜','畑を そだてよう'],['犬虫鳥','草原の なかま']],
    [['魚泳海','魚の むれ'],['船港旅','船の たび'],['木川','木の ふね'],['島波貝岩','海べの けしき'],['汽風雲','空と けむり']],
    [['店買売','おかいもの'],['人友家子','いちばの お客さん'],['本服食宝','お店の しなもの'],['赤青白','屋根を そめる'],['旗金灯','お店の かざり']]
  ];
  const any=s=>[...s].some(has);
  const all=s=>[...s].every(has);
  const route=c=>discoveries.findIndex(sets=>sets.some(([s])=>s.includes(c)));
  const seasonName={春:'はる',夏:'なつ',秋:'あき',冬:'ふゆ'};
  function climate(){
    if(!any(seasons))return '';
    const option=s=>btn('season:'+s,s?seasonName[s]:'もと',s===season?'on':'','aria-pressed="'+(s===season)+'"');
    return '<div class="mv-climate">きせつ '+option('')+[...seasons].filter(has).map(option).join('')+'</div>';
  }
  // 村にいる字だけで何度でも遊べる。途中経過は保存せず、3問のお礼だけを残す。
  let errand=null;
  const signed=i=>Array.isArray(village.badges)&&village.badges.includes(i);
  const flags=()=>new Set(districts.map((_,i)=>i).filter(signed));
  function tabletLink(){
    if(!window.Kizuna?.stones)return "";const n=KizunaArt.Tablets.rewards(flags(),people.size).length;
    return btn('plates','<span>◆　伝説の石板</span><span>'+n+' / 13　›</span>','stoneLink')
  }
  function rewardNow(before){
   if(!window.Kizuna?.stones)return;const won=KizunaArt.Tablets.diff(before.flags,before.n,flags(),people.size);
   if(won.length) Kizuna.stones(area,won.map(r=>r.id))
  }
  function tabletProgress(){return {flags:flags(),n:people.size}}

  function delivery(){
    if(people.size<3)return;
    const participants=[...people];
    const groups=[['school','home','lab'],['farm','park'],['rail'],['market','hall']][area];
    const shuffle=xs=>{
      for(let i=xs.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [xs[i],xs[j]]=[xs[j],xs[i]];
      }
      return xs;
    };
    const values=shuffle(participants);
    const local=c=>groups.includes(byChar.get(c).g);
    const letters=[...values.filter(local),...values.filter(c=>!local(c))].slice(0,3);
    errand={letters,round:0,options:shuffle(letters.slice())};
    nextParcel();
  }
  function nextParcel(){
    const {letters,round}=errand;
    const c=letters[round],r=byChar.get(c);
    // 読みの同じ別のことばがあるときも、空欄以外の字と意味で分かるようにする。
    const missing=r.w.replace(c,'□');
    const choices=errand.options.map(ch=>btn('deliver:'+ch,face(ch),'mv-choice','aria-label="「'+ch+'」を とどける"')).join('');
    page('<div class="mv-quest"><div class="mv-row"><b>'+districts[area]+'の おてつだい</b><b>'+'★'.repeat(round)+'☆'.repeat(3-round)+'</b></div>'+
      '<p>□ に 入る なかまは だれ？</p><strong>'+missing+'</strong><b>（'+r.y+'）</b><p>'+r.mean+'</p>'+
      '<div class="mv-games">'+choices+'</div><p role="status"></p>'+btn('area:'+area,'もどる')+'</div>');
  }
  function deliver(value){
    if(!errand||!panel.querySelector('.mv-choice'))return;
    const c=errand.letters[errand.round],r=byChar.get(c);
    if(value!==c){
      panel.querySelector('[role=status]').textContent='おしい！「'+r.w+'」を よく 見てね。';
      sfxWrong();return;
    }
    const beforeFlag=tabletProgress(),done=errand.round===2;
    const finding=wordAward(r.w);
    const badge=done&&!signed(area)?{badges:districts.map((_,i)=>i).filter(i=>signed(i)||i===area)}:{};
    if((finding.walkWords||badge.badges)&&!store(people,plots,power(),shown(),{...finding,...badge})){errand=null;return}
    errand.round++;
    draw();sfxCorrect();
    map.insertAdjacentHTML('beforeend','<div class="mv-courier">'+face(c)+'</div>');
    const closing=done?'<p>'+districts[area]+'の はたを たてたよ！</p>':'';
    page('<div class="mv-quest"><div class="mv-stars">'+'★'.repeat(errand.round)+'☆'.repeat(3-errand.round)+'</div><strong>'+r.w+'</strong>（'+r.y+'）'+
      '<div class="mv-note">'+face(c)+'<b>'+r.job+' おしごとだよ！</b></div>'+closing+awardText(finding)+
      '<div class="mv-games">'+btn('area:'+area,'もどる')+(done?btn('delivery','また あそぶ','on'):btn('nextParcel','つぎへ','on'))+'</div></div>');
    if(done){errand=null;rewardNow(beforeFlag)}
  }
  function challenge(){
    if(people.size<3)return '<p class="mv-invite">村に ３人 よぶと「おてつだい」で あそべるよ。</p>';
    return btn('delivery',signed(area)?'★ おてつだい ３もん　›':'おてつだい ３もんで 石板を もらう ›','mv-deliver');
  }
  function showArea(i,feedback=''){
    area=i;errand=null;tab='';active=group=snack=pending='';spot=-1;returnList=null;
    draw();
    if(moving)return;
    const sections=discoveries[i].map(([letters,name])=>{
      const tiles=[...letters].map(c=>{
        const here=has(c),ready=owned(c),sub=here?'村にいる':ready?'よべる':byChar.get(c).grade+'年';
        return btn('pick:'+c,'<b>'+c+'</b><small>'+sub+'</small>',here?'here':ready?'on':'locked');
      }).join('');
      return '<section><div><b>'+name+'</b><small>'+[...letters].filter(has).length+' / '+letters.length+'</small></div><div class="mv-keys">'+tiles+'</div></section>';
    }).join('');
    const toys=['',any('牛馬羊犬')?btn('play:herd','みんな おいで！','on'):'',has('船')||all('木川')?btn('play:sail',has('船')?'船を 出す':'木のふねを 出す','on'):'',any('店本')?btn('play:trade',has('店')?'お店を ひらく':'本やを ひらく','on'):''];
    const sprout=i===1&&any('種芽花実')?btn('play:grow',garden?'もう一度 そだてる':'水を やる','on'):'';
    const hints=['なかまの 力で きせつを かえよう。','「犬」や「牛」を よんでみよう！','「木」と「川」で 木のふねが できるよ！','「本」で 本やを ひらこう！'];
    page('<div class="mv-explore"><div class="mv-games">'+toys[i]+sprout+'</div><p role="status">'+(feedback||(toys[i]||sprout?'上の ボタンで あそんでね。':hints[i]))+'</p>'+challenge()+tabletLink()+climate()+sections+'<p>字を おして よんでみよう！</p>'+btn('home','たてもの 一覧')+'</div>');
  }
  function playToy(kind){
    if(moving)return;
    let msg='';
    if(area===1&&kind==='herd'&&any('牛馬羊犬'))msg='みんな あつまった！ すきな子を おしてみよう。';
    if(area===1&&kind==='grow'&&any('種芽花実')){
      garden++;
      msg=all('種芽花実')?'たねから 実が なったよ！':'「種」「芽」「花」「実」を そろえてみよう！';
    }
    if(area===2&&kind==='sail'&&(all('木川')||has('船')))msg=!has('船')?'木のふねが すすむよ！「船」で 大きな 船に！':has('旅')?'お客さんと 出発！':'出発！「旅」で お客さんが のるよ。';
    if(area===3&&kind==='trade'&&any('店本'))msg=!has('店')?'本やの はじまり！「店」で お店が ふえるよ！':all('売買')?'おかいあげ！ ありがとう！':has('買')?'お客さんだ！「売」で 品物を わたそう！':'いらっしゃい！「買」で お客さんが くるよ。';
    if(!msg)return;
    showArea(area,msg);
    map.classList.add('mv-'+kind);desk?.play(kind);
    sfxCorrect();
  }
  // 小さな村の絵。図形を使い回し、動きはCSSのtransformで行う。
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const svg=(body,cls='mv-art',box='0 0 480 360')=>'<svg aria-hidden="true" viewBox="'+box+'" class="'+cls+'">'+body+'</svg>';
  const at=(x,y,s,content)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+content+'</g>';
  const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
  const skyColors={春:['#ffd9e4','#ffc1d1','#e98da9'],夏:['#69dffe','#42b97a','#137d5d'],秋:['#ffca81','#ffa43b','#cc5938'],冬:['#98d8f7','#fff','#96c7da']};
  function landscape(){
    const [sky,leaf,shade]=skyColors[season]||['#75d5fa','#95cd4c','#399458'];
    const sea=area===2;
    const tree='<path d="M0 0v-24" stroke="#986235" stroke-width="6"/>'+dot(0,-24,17,shade)+dot(-3,-29,14,leaf)+dot(3,-34,5,'#fff6bf88');
    const land=season==='冬'?'#e6fbff':season==='秋'?'#f7ce6d':'#b5db67';
    const clouds='<path d="M0 0a15 15 0 0 1 20-12 21 21 0 0 1 39 2Q73-14 80 0" fill="#fffef7"/>';
    const distant='<path d="M0 87Q50 22 128 62Q190 0 277 72Q380 18 480 62V115H0" fill="#62b4a9"/><path d="M0 91Q94 33 210 93Q331 4 480 84V150H0" fill="#89c488"/>';
    return svg('<defs><linearGradient id="mv-haze" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="#fff3c4"/></linearGradient></defs>'+
      '<rect width="480" height="126" fill="url(#mv-haze)"/>'+dot(388,35,22,'#fff3a9')+at(5,43,.9,clouds)+at(216,30,.73,clouds)+(has('雲')?at(120,36,1,clouds):'')+distant+
      '<path d="M0 97Q136 73 245 96Q358 81 480 93V360H0" fill="'+land+'"/>'+
      many(16,i=>at(i*32-1,99+Math.sin(i*4)*8,.7+(i%3)*.16,tree))+
      '<path d="M-8 137H488M78 113V148M240 113V148M401 113V148" fill="none" stroke="#d8a35c" stroke-width="23"/><path d="M-8 137H488M78 113V148M240 113V148M401 113V148" fill="none" stroke="#ffe8a6" stroke-width="18"/>'+
      (sea?coast():area===1?meadow():bazaar()),'mv-land mv-district');
  }
  function meadow(){
    const crop=(x,y,c)=>at(x,y,1,'<path d="M0 1v-17M0-4l-9-8M0-7l10-9" fill="none" stroke="#3b8542" stroke-width="4"/>'+dot(1,-17,6,c));
    const rows=[...'田畑麦米豆菜'].filter(has);
    const colors=['#9fe061','#7bad38','#ffc03c','#fff49a','#50c25d','#ff903e'];
    return '<path d="M0 164Q220 145 480 170V360H0" fill="#98cb60"/>'+
      many(70,i=>at(i*83%480,167+i*47%185,1,'<path d="M0 0l4 5 3-7" stroke="#559952" stroke-width="2" fill="none"/>'+((i%4)?'':dot(10,3,3,'#ffec90'))))+
      '<path d="M0 170H480M0 181H480" stroke="#975931" stroke-width="8"/><path d="M0 168H480M0 179H480" stroke="#ffe2a3" stroke-width="5"/>'+
      many(13,i=>at(6+i*39,156,1,'<path d="M-5 32V2L0-2L5 2V32Z" fill="#fff2cc" stroke="#a5693a" stroke-width="2"/>'))+
      many(rows.length,i=>at(15+i*42,300,1,'<rect width="38" height="53" rx="8" fill="#a96a3e" stroke="#e5ac5c" stroke-width="4"/>'+many(2,j=>crop(19,18+j*26,colors['田畑麦米豆菜'.indexOf(rows[i])]))))+
      (has('虫')?many(3,i=>at(132+i*85,196+i%2*66,1,'<g class="mv-flit">'+dot(-5,0,6,'#ffa738')+dot(5,0,6,'#ff7262')+dot(0,1,3,'#513136')+'</g>')):'');
  }
  function coast(){
    const waves='<path d="M0 0q8 7 16 0t16 0" fill="none" stroke="#c9ffff" stroke-width="3" stroke-linecap="round"/>';
    return '<path fill="#ffdd8e" d="M0 147Q200 182 480 147V360H0"/><path fill="'+(has('海')?'#178fd6':'#39baca')+'" stroke="#e2ffff" stroke-width="6" d="M-10 186Q86 150 186 194T490 171V370H-10Z"/>'+
      many(has('波')?24:10,i=>at((i*73)%465,213+i*19%144,.65+i%2*.35,waves))+
      (has('貝')?many(5,i=>at(245+25*i,174+i%2*9,1,'<path d="M0 0q-15-12-3-12Q10-17 10-6L6 0Z" fill="#fff4cd" stroke="#e5967b" stroke-width="2"/>')):'')+
      (has('岩')?'<path d="M0 350l9-35 23-7 18 42" fill="#827e83" stroke="#484961" stroke-width="3"/>':'')+
      (has('島')?'<ellipse cx="426" cy="224" rx="54" ry="12" fill="#ffe09c"/><path d="M426 222q2-23 18-38" stroke="#925435" stroke-width="8"/><path d="M444 184q-25-22-41 0h32q-25 3-25 25l34-21q12 5 20 18l-8-21 22 8q-8-23-34-9" fill="#278958"/>':'')+
      (has('港')?'<g stroke="#744331" stroke-width="3"><rect x="0" y="192" width="130" height="26" rx="4" fill="#e49850"/><path d="M17 189v43m92-43v43" stroke-width="10"/><path d="M15 189l5-53h24l6 53Z" fill="#fff9e8"/><path d="M19 151h26l1 16H17Z" fill="#ef533b"/><path d="M14 137v-16l18-14 17 14v16Z" fill="#ffeb83"/></g>':'');
  }
  function fish(i){
    const col=['#ff7141','#f8bf36','#65e1ca','#ee6094','#86beff'][i%5];
    return svg('<g stroke="#195872" stroke-width="2.5" fill="'+col+'"><path d="M16 14L2 5v19Z"/><ellipse cx="32" cy="15" rx="19" ry="12"/><path d="M29 6q-6 10 0 18" fill="none" stroke="#fff8dc" stroke-width="5"/></g>'+dot(41,12,3,'#143456'),'mv-fish','0 0 54 30');
  }
  function port(){
    const body='<g stroke="#253957" stroke-width="3" stroke-linejoin="round"><path d="M40 44V14h20v30" fill="#f65239"/><path d="M35 18V9h30v9Z" fill="#343953"/><path d="M20 64V37h77v28" fill="#fffae5"/><path d="M14 38h89" stroke-width="6"/>'+
      many(4,i=>dot(33+i*17,51,5,'#6dcbe2'))+'<path d="M4 63h132l-19 26H19Z" fill="#eb4936"/><path d="M13 72h115" stroke="#fff4d8" stroke-width="5"/><path d="M103 33V3l22 8-22 9" fill="#ffcc32"/></g>';
    const raft=all('木川')?'<div class="mv-boat"><div>'+svg('<path d="M7 65H131L109 86H33Z" fill="#c3763b" stroke="#673e29" stroke-width="6"/><path d="M65 62V4" stroke="#673e29" stroke-width="6"/><path d="M70 7L124 54H70Z" fill="#ffed9d" stroke="#d49239" stroke-width="3"/>','mv-hull','0 0 140 94')+face('木')+'</div></div>':'';
    const boat=has('船')?'<div class="mv-boat"><div>'+svg(body,'mv-hull','0 0 140 94')+(has('旅')?face('旅'):'')+(has('汽')?'<i></i>':'')+'</div></div>':raft;
    return boat+many([...'魚泳海'].filter(has).length*(has('泳')?2:1),i=>'<div class="mv-shoal" style="--n:'+i+';bottom:'+(2+i%3*4.5)+'%;animation-delay:-'+(i*3.47+1)+'s">'+fish(i)+'</div>');
  }
  function bazaar(){
    const awning=has('店'),colors=[has('赤')?'#ff5640':'#ee9953',has('青')?'#4686ee':'#46be94',has('白')?'#fff8cd':'#9671c3'];
    return '<path d="M0 154H480V360H0Z" fill="#f5ca8c"/>'+many(8,i=>'<path d="M0 '+(181+26*i)+'h480" stroke="#f1ab72" stroke-width="2" stroke-dasharray="58 6"/>')+
      (has('旗')?many(10,i=>at(i*49,150,1,'<path d="M0 0h44L22 21Z" fill="'+['#fd715b','#2ab59a','#ffdf4d'][i%3]+'"/>')):'')+
      many(3,i=>at(20+154*i,178,1,'<ellipse cx="66" cy="105" rx="70" ry="9" fill="#b076493d"/><g stroke="#96522b" stroke-width="3"><path d="M12 105V18h106v87" fill="'+(awning?'#fff9d9':'#e5ac6f')+'"/><rect x="6" y="71" width="118" height="34" rx="4" fill="'+(awning?['#da583a','#268876','#4b79b1'][i]:'#b47848')+'"/><path d="M5 33L16 5h97l12 28Z" fill="#bb7246"/></g>'+
        ((awning||i===0&&has('本'))?many(7,j=>'<path d="M'+(j*18)+' 32l'+(8-j*2)+'-27h16l'+(j*2-6)+' 27v4a9 9 0 0 1-18 0Z" fill="'+(j%2?'#fff9dc':colors[i])+'"/>'):'')+
        (has('灯')?dot(8,53,10,'#ff4e34')+dot(8,52,5,'#ffde75'):'')+
        (has('金')?many(3,j=>dot(91,97-j*5,5,'#ffd732')):'')+
        (has('売')?'<path d="M25 89h36" stroke="#fff2c3" stroke-width="8" stroke-linecap="round"/>':'')));
  }
  function animal(c){
    const wool=c==='羊',cow=c==='牛',horse=c==='馬',dog=c==='犬';
    const color=cow||wool?'#fffef1':horse?'#c47942':'#ffc552',dark='#553a32';
    const legs=[29,58].map(x=>'<path d="M'+x+' 52v15" stroke-width="9" stroke="'+dark+'"/>').join('');
    const head=wool?'#805540':color;
    const result='<ellipse cx="45" cy="70" rx="35" ry="5" fill="#3b6c4055"/><g stroke-linecap="round" stroke-linejoin="round" stroke="'+dark+'" stroke-width="3">'+legs+
      '<path d="M17 38q-16 2-9 '+(dog?'-14':'18')+'" fill="none" stroke-width="6"/><rect x="14" y="27" width="58" height="34" rx="17" fill="'+color+'"/>'+
      (wool?'<path d="M20 55Q3 52 15 39Q7 26 25 25Q30 11 42 22Q57 9 60 25Q81 23 70 43L60 56Q56 69 41 58Q28 71 20 55Z" fill="#fff9e8"/>':'')+
      (cow?'<path d="M25 30q11 16 19 0q1 23-18 14Z" fill="#494046"/>'+dot(46,53,6,dark):'')+
      (horse?'<path d="M50 38L61 9l14 5-7 33" fill="#ae6236" stroke-width="8"/>':'')+
      (cow?'<path d="M57 22q-10 0-12-14l17 7m14 4L90 8q0 13-11 17" fill="#ffe187"/>':'')+
      '<path d="'+(dog||horse?'M53 21V4l13 11M75 14L85 4v18':'M59 23q-16-11-18-1t14 10M79 21q14-8 16 0t-14 9')+'" fill="'+color+'"/>'+
      '<rect x="51" y="13" width="36" height="37" rx="15" fill="'+head+'"/>'+
      (wool?'<path d="M53 21Q46 4 61 9Q71-2 78 9Q90 7 85 21Z" fill="white"/>':'')+
      (cow?'<ellipse cx="70" cy="43" rx="16" ry="9" fill="#ffb3ab"/>'+dot(64,43,1,dark)+dot(76,43,1,dark):'<path d="M67 38q3 4 6 0" fill="none" stroke="'+(wool?'white':dark)+'"/>')+
      dot(61,29,2,wool?'white':dark)+dot(79,29,2,wool?'white':dark)+'</g>';
    return svg(result,'mv-critter','0 0 100 78');
  }
  function ranch(){
    const herd=[...'牛馬羊犬'].filter(has);
    const field=herd.map((c,i)=>btn('pet:'+c,animal(c),'mv-pet','aria-label="「'+c+'」を なでる" style="left:'+(2+i*24)+'%;--lag:-'+(i*.57)+'s;--gather:'+(40-i*24+(i-(herd.length-1)/2)*19)+'cqw"')).join('');
    const sprouts=[...'種芽花実'].map((c,i)=>{
      if(!has(c))return '';
      const green='<path d="M25 54V29Q10 37 5 17Q24 15 25 29Q35 8 46 17Q44 34 25 30" fill="#45aa5a" stroke="#16684c" stroke-width="3"/>';
      const p=dot(25,52,9,'#9e623e')+(i?green:'')+
        (i===2?many(5,j=>dot(25+11*Math.sin(j*1.257),19+11*Math.cos(j*1.257),8,'#ff6a79'))+dot(25,19,7,'#ffe570'):'')+
        (i===3?dot(25,19,14,'#ed3b34')+dot(20,14,3,'#fff')+'<path d="M25 8Q25-4 39 3Z" fill="#19693f"/>':'');
      return '<span class="mv-grow-step" style="--delay:'+i*.45+'s">'+svg(p,'mv-seed','0 0 50 62')+'</span>';
    }).join('');
    return field+'<div class="mv-garden">'+sprouts+'</div>';
  }
  function walkers(chars,cls){
    return [...chars].filter(has).map((c,i)=>'<span class="'+cls+'" style="--n:'+i+'">'+face(c)+'</span>').join('');
  }
  function marketScene(){
    const parcel=all('店買売')?'<span class="mv-parcel"></span>':'';
    return parcel+walkers('人友家子買','mv-shopper')+walkers('本服食宝','mv-good')+
      (has('店')?'<span class="mv-seller">'+face(has('売')?'売':'店')+'</span>':'')+
      (all('店買売')?'<span class="mv-sale">まいどあり！</span>':'');
  }
  function accents(){
    const confetti={春:'#ffa6ca',秋:'#d86125',冬:'#fff'}[season];
    const wind=has('風')?' mv-wind':'';
    const shower=confetti?'<span class="mv-petals'+wind+'">'+many(14,i=>'<i style="left:'+i*7+'%;background:'+confetti+';animation-delay:-'+i*.69+'s"></i>')+'</span>':'';
    const nightSky=dark||has('月')||has('星');
    const skyArt=(has('空')?'<span class="mv-kite"></span>':'')+(nightSky?many(has('星')?13:0,i=>'<b style="left:'+i*8+'%;top:'+i%3*3+'%">✦</b>'):'')+
      (has('月')?'<i class="mv-moon"></i>':'')+(has('鳥')?'<span class="mv-bird">'+svg('<path d="M1 5q12-3 19 10Q28 2 39 4" stroke="#1b5761" stroke-width="4" fill="none"/>','mv-wing','0 0 40 18')+'</span>':'');
    return '<div class="mv-heavens">'+(signed(area)?'<div class="mv-banner">★</div>':'')+skyArt+'</div>'+shower;
  }
  function centralLife(){
    const swimmers=many([...'魚海泳'].filter(has).length,i=>'<div class="mv-riverfish" style="animation-delay:-'+(i*2.1+.8)+'s">'+fish(i)+'</div>');
    return swimmers+walkers('人友家','mv-stroll');
  }
  function reveal(c){
    if(!c)return;
    const index=plots.indexOf(byChar.get(c).g);
    // 最初の案内と鉄道はまちなか。それ以外は字に結び付いた場所で結果を見せる。
    const special=route(c);
    area=spot>=0?region(spot):'一木田花水車力林森音駅橋速電客光'.includes(c)?0:special>=0?special:region(index);
    if(index>=0&&byChar.get(c).g==='school'&&special<0)area=region(index);
  }
  function areaMessage(c){
    const specific={
      牛:'牛が 草を たべに きたよ！',馬:'馬が 牧場に きたよ！',羊:'もこもこの 羊が きたよ！',犬:'犬が どうぶつを みまもるよ！',
      川:has('木')?'みなとに 木のふねが できたよ！':'「木」で 小さな ふねを つくろう！',本:'いちばに 本やが できたよ！',船:'船が できたよ！ 出発しよう！',港:'船の つく みなとが できたよ！',旅:has('船')?'旅の お客さんが のったよ！':'「船」を よぶと 旅に 出るよ！',
      店:'お店を ひらいてみよう！',買:'いちばに お客さんが きたよ！',売:'いちばで 品物を 売ろう！'
    };
    if(specific[c])return specific[c];
    if('魚泳海'.includes(c))return '川と みなとに 魚が ふえたよ！';
    if('種芽花実'.includes(c))return 'ぼくじょうの 畑を 見てみよう！';
    if(seasons.includes(c))return seasonName[c]+'の 村に なったよ！';
    if('人友家'.includes(c))return '村の 道を おさんぽ するよ！';
    return '';
  }
  function initWords(){
    if(byChar.size)return;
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
  }
  function initialize(){
    initWords();
    dlg=document.createElement('dialog');
    dlg.id='muraTown';
    dlg.setAttribute('aria-label','かんじの村');
    dlg.innerHTML=`<header><strong>かんじの村</strong><span></span>${btn('close','もどる')}</header>
      <nav class="mv-areas" aria-label="村の 場所"></nav><div class="mv-map"></div><div class="mv-controls"></div><section class="mv-panel" tabindex="-1"></section>`;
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
  function readVillage(){
    people=new Set([...(typeof village.joined==='string'?village.joined:'')].filter(c=>byChar.has(c)));
    const used=new Set();
    plots=sites.map((_,i)=>{
      const g=village.plots?.[i];
      if(!movable.includes(g)||used.has(g)||!residents(g).length)return null;
      used.add(g);return g;
    });
    for(const g of movable)if(residents(g).length&&!used.has(g))plots[plots.indexOf(null)]=g;
    season=seasons.includes(village.season)&&has(village.season)?village.season:'';
  }
  // Keep a single renderer alive while reading, shopping and running errands.
  let desk=null;
  function open(view,bridge=null){
    if(!bridge&&(fieldZone!==MURA_ZONE||!muraUnlocked()))return;
    if(!dlg)initialize();
    if(dlg.open)return;
    desk=bridge;dlg.classList.toggle('mvDesk',!!desk);
    dlg.querySelector('header button').textContent=desk?'村を みる':'もどる';
    readVillage();
    area=0;garden=0;
    dlg.querySelector('.mv-areas').replaceChildren();
    group='';mode='ready';grade=0;active=moving='';spot=-1;dark=false;weather='';
    pending=snack=order=tab=lastSnack='';returnList=null;missed=[];
    closeInteriorCard();
    dlg.showModal();
    if(!muraAccepted){map.removeAttribute('data-area');map.removeAttribute('data-season');request();return;}
    if(view==='shop'){shop();return;}
    if(typeof view==='number'&&districts[view]){showArea(view);return}
    overview();draw();
  }
  function close(to='free'){
    const bridge=desk;desk=null;
    dlg.close();
    bridge?.resume(to);
    dlg.querySelector('.mv-map').replaceChildren();
  }
  function store(next,layout,energy=power(),visible=shown(),award={}){
    const prev=village;
    for(const id of Object.keys(gifts)){
      if(!unlockedGift(id,people)&&unlockedGift(id,next))visible.add(id);
    }
    village={...prev,...award,joined:[...next].join(''),plots:layout,season,power:energy,shown:[...visible]};
    if(next.has(village.pendingFriend))delete village.pendingFriend;
    if(save()){people=next;plots=layout;return true;}
    village=prev;
    if(!dlg?.open)return false;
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
    if(desk){desk.draw(map,{area:0});dlg.querySelector('header button').textContent='あとで'}
    else map.innerHTML=scene()+ruins(true)+'<div class="mv-caption">しずまりかえった 村</div>';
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
    const prev=village;
    village={...prev,welcome3D:true};
    muraAccepted=true;
    if(!save()){
      village=prev;
      muraAccepted=false;
      page('<p role="alert">きろくが できなかったよ。</p>'+btn('accept','もう一度 ためす'));
      return;
    }
    updateTownFieldInfo();
    if(desk){close('start');return}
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
    const ruins=sites.slice(0,7).map(([x,y],i)=>{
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
    tab='decorate';area=0;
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
    page('<b>かんじの 力で かざろう！</b><p>なかまが そろうと 村に あらわれるよ。</p>'+climate()+rows+btn('home','村に もどる'));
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
    tab='shop';area=0;order=snack=moving=active='';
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
    if(desk){
      dlg.querySelector('.mv-areas').innerHTML=districts.map((name,i)=>btn('area:'+i,(signed(i)?'⚑ ':'')+name,i===area?'on':'','aria-pressed="'+(i===area)+'"')).join('');
      map.className='mv-map';
      desk.draw(map,{area,season,weather,dark,garden,active,flags:[...flags()],shown:[...shown()],plots:plots.slice()});
      if(moving){
        const strip=document.createElement('div');strip.className='mvLots';
        strip.innerHTML=plots.map((g,i)=>region(i)===area?btn('move:'+i,g?places[g][1]:'あき地 '+(i+1)):'').join('');
        map.append(strip)
      }
      const tools=dlg.querySelector('.mv-controls');
      tools.innerHTML=moving?btn('cancel','やめる'):btn('home','しごと')+btn('browse','字をさがす')+btn('decorate','かざり')+btn('shop','ごはん '+power()+'/10')+
        (has('夜')?btn('night',dark?'昼に':'夜に'):'')+(any('雨雪')?btn('sky',weather||'晴'):'');
      return
    }
    const restored=plots.filter(Boolean).length+Number(has('駅'));
    const layout=plots.map((g,i)=>{
      if(region(i)!==area)return '';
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
    const effect=last&&pos&&region(plots.indexOf(out))===area&&!(cart()&&last==='力')?`<span class="mv-worker" style="left:${pos[0]+10}%;top:${pos[1]-8}%">${face(last)}</span>`:'';
    const station=btn(moving?'cancel':'group:rail', (has('駅')?picture('rail'):'')+`<small>${has('駅')?'駅':'駅のあと'} ${rail.length}</small>`,'mv-site mv-station'+(cart()?' mv-cart-stop':''));
    const trolley=cart()?`<div class="mv-cart" aria-label="トロッコ" style="--end:${has('橋')?655:476}%;--duration:${has('速')?3.5:6}s">${face('力')}<i></i></div>`:'';
    const hall=plots.indexOf('hall');
    const notes=has('音')&&hall>=0&&region(hall)===area?`<span aria-hidden="true" class="mv-notes" style="left:${sites[hall][0]-9}%;top:${sites[hall][1]-20}%">♪ ♫</span>`:'';
    const cars=train()?`<div class="mv-train" style="--end:${has('橋')?390:277}%;--duration:${has('速')?3.5:7}s">${'<i></i>'.repeat(2)}</div>`:'';
    const crowd=has('客')?'<div class="mv-guests">'+face('客')+face('人')+'</div>':'';
    const crops=plots.includes('farm')?plots.indexOf('farm'):-1;
    const field=crops<0||region(crops)!==area?'':'<div class="mv-crops" style="left:'+(sites[crops][0]-11)+'%;top:'+(sites[crops][1]-3)+'%"></div>';
    const fest=has('楽')||has('祭')?'<div class="mv-festival">'+('<i></i>'.repeat(10))+'</div>':'';
    const sky=weather?`<div class="mv-sky ${weather==='雨'?'rain':'snow'}">${Array.from({length:26},(_,i)=>`<i style="left:${(i*27)%100}%;animation-delay:-${i*.23}s"></i>`).join('')}</div>`:'';
    map.className='mv-map'+(dark?' night':!people.size?' mv-silent':restored<3?' mv-waking':'');
    const nav=dlg.querySelector('.mv-areas');
    nav.innerHTML=districts.map((name,i)=>btn('area:'+i,name,i===area?'on':'','aria-pressed="'+(i===area)+'"')).join('');
    map.dataset.area=area;map.dataset.season=season;
    let scenery;
    if(area){
      scenery=landscape()+field+layout+notes+effect+(area===1?ranch():area===2?port():marketScene());
    }else{
      const colors=skyColors[season];
      let town=scene();
      if(colors)town=town.replace('#60cafa',colors[0]).replace('#66ad44',colors[1]).replace('#32815c',colors[2]).replace('#94cc50',colors[1]);
      if(season==='冬')town=town.replace('#a7cf65','#addaf1').replace('#d4e987','#e8faff').replace('#8ec953','#cbebf5');
      if(season==='秋')town=town.replace('#d4e987','#f6da83').replace('#8ec953','#ebb765');
      scenery=town+ruins(false)+field+layout+station+crowd+cars+trolley+notes+fest+centralLife()+ornaments()+effect;
    }
    map.innerHTML=scenery+accents()+sky+(has('優')?'<span class="mv-heart">♥</span>':'');
    if(moving)map.classList.add('mv-moving');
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
      ['山','山を つくろう'],['駅','駅を なおそう'],['電','電気を とどけよう'],['橋','川に 橋を かけよう'],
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
    for(const sets of discoveries)for(const [chars,name] of sets){
      const c=[...chars].find(ready);
      if(c)return offer(c,name);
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
    area=0;tab='home';returnList=null;
    group=active=moving=''; grade=0;mode='ready';spot=-1;
    page(`<div class="mv-note"><img src="images/mura-npc-daiku.webp" alt=""><div>${people.size?'ことばを よんで なかまを よぼう！':'かんばんの 字を よんでみよう！'}<br>${goal()}</div></div>
      ${people.size>=3?challenge():''}${tabletLink()}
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
  function readingOptions(r){
    const options=[r.y];
    const candidates=r.grade===1?[...byChar.values()].filter(w=>w.grade===1).map(w=>w.y):pool;
    const choices=candidates.filter(s=>s.length<=6&&s[0]!==r.y[0]&&Math.abs(s.length-r.y.length)<=2);
    while(options.length<3&&choices.length){
      const [y]=choices.splice(Math.floor(Math.random()*choices.length),1);
      if(!options.some(x=>x[0]===y[0]))options.push(y);
    }
    const n=Math.floor(Math.random()*options.length);
    options[0]=options[n]; options[n]=r.y;
    return options;
  }
  function ask(head,back){
    const r=byChar.get(active),options=readingOptions(r);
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
    const beforeJoin=tabletProgress();const repeat=has(c), layout=plots.slice(), first=!residents(r.g).length;
    const ran=train(),rolling=cart();
    const gift=Object.values(gifts).find(g=>!repeat&&g.letters.includes(c)&&[...g.letters].every(x=>x===c||has(x)));
    const finding=wordAward(r.w);
    if(repeat&&finding.walkWords&&!store(people,plots,power(),shown(),finding))return;
    if(!repeat){
      if(!owned(c)||!muraAccepted)return;
      if(first&&r.g!=='rail')layout[spot>=0&&!layout[spot]?spot:layout.indexOf(null)]=r.g;
      if(!power()){pending=c;shop();return;}
      const oldSeason=season;
      if(seasons.includes(c))season=c;
      if(!store(new Set([...people,c]),layout,power()-1,shown(),finding)){season=oldSeason;draw();return;}
    }
    reveal(c);spot=-1;
    if(c==='夜')dark=true;
    if('雪雨晴'.includes(c))weather=c==='晴'?'':c;
    group=r.g;
    draw();sfxCorrect();
    if(r.g==='school'&&!repeat&&region(plots.indexOf('school'))===area){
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
      cart()&&!rolling?'「車」と「力」で トロッコが 走りだしたよ！':gift?.msg||areaMessage(c)||change[c]||(first&&r.g!=='rail'?voices[r.g]:places[r.g][0]+'の なかまが ふえたよ！');
    const destination=area||Math.max(0,route(c));
    const next=suggest();
    const milestone=!repeat&&people.size===10?'もう 10人じゃ！ 村が にぎやかに なってきたのう。':
      !repeat&&first&&r.g==='school'?'ああ、この こえじゃ！<br>また きけた。ありがとう。':'';
    const forward=next?btn('pick:'+next.c,next.label+' ›','on'):btn('home','村を 見る','on');
    page(`<div role="status" class="mv-result"><p class="mv-word">せいかい！</p><b>${r.w}（${r.y}）</b><p>${r.mean}</p>
      <div class="mv-note">${face(c)}<div>${r.job}<br>${msg}</div></div></div>
      ${awardText(finding)}
      ${milestone?'<div class="mv-thanks"><img src="images/bust/mob_ojii_b_ureshii.webp" alt="おじいさん">'+milestone+'</div>':''}
      ${gift&&msg!==gift.msg?'<p>'+gift.msg+'</p>':''}
      <div class="mv-row mv-next">${returnList?btn('back','一覧へ'):btn('home','地図へ')}${forward}</div>
      ${!power()&&next?btn('shop','おなかが すいたよ。食堂へ ›','mv-link'):''}
      ${(destination||seasons.includes(c))?btn('area:'+destination,districts[destination]+'で あそぶ ›','mv-trip'):''}
      <p class="mv-progress">${progress}</p>`);
    if(!repeat)rewardNow(beforeJoin);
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
      case 'chest':if(desk)close('chest');break;
      case 'plates':Kizuna.stones(area);break;
      case 'delivery':delivery();break;
      case 'nextParcel':if(errand)nextParcel();break;
      case 'deliver':deliver(value);break;
      case 'area':if(districts[+value])showArea(+value);break;
      case 'play':playToy(value);break;
      case 'pet':{
        const pet=map.querySelector('[data-do="pet:'+value+'"]');
        if(!pet||moving)break;
        pet.classList.remove('petted');void pet.offsetWidth;pet.classList.add('petted');
        const status=panel.querySelector('.mv-explore [role=status]');
        if(status)status.textContent=value+'「'+({牛:'も〜',馬:'ヒヒーン',羊:'メェ〜',犬:'ワンワン'})[value]+'！」';
        break;
      }
      case 'season':{
        if(value&&(!seasons.includes(value)||!has(value)))break;
        const old=season;season=value;
        if(!store(people,plots)){season=old;draw();break;}
        if(tab==='decorate')decorate();else showArea(area);
        break;
      }
      case 'shop':shop();break;
      case 'try':tryItem(value);break;
      case 'buy':feed(value);break;
      case 'snack':reviewSnack();break;
      case 'decorate':decorate();break;
      case 'toggle':toggle(value);break;
      case 'close':close();break;
      case 'home':overview();draw();break;
      case 'empty':{
        spot=+value;active=group='';
        const existing=movable.filter(g=>plots.includes(g)),free=movable.filter(g=>!plots.includes(g));
        const building=(items,op)=>'<div class="mv-list">'+items.map(g=>btn(op+':'+g,picture(g)+places[g][1],'mv-place')).join('')+'</div>';
        draw();
        page((existing.length?'<p>ここに うつす たてものは？</p>'+building(existing,'bring'):'')+
          (free.length?'<p>ここに あたらしく つくるなら？</p>'+building(free,'group'):'')+btn('area:'+area,'やめる'));
        break;
      }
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
        moving=group;area=region(plots.indexOf(group));draw();
        page('<p>'+places[group][1]+'を どこに うつす？</p><p>上の 場所を えらんで、空き地か たてものを おそう。たてもの どうしは こうたいだよ。</p>'+btn('cancel','やめる'));break;
      case 'bring':moving=group=value;value=String(spot);spot=-1;
      // 選んだ空き地へ移す。下の入れ替え処理を共用。
      case 'move':{
        const layout=plots.slice(),index=layout.indexOf(moving);
        if(index<0||!sites[+value])return;
        layout[index]=layout[+value];layout[+value]=moving;
        if(!store(people,layout))return;
        moving='';list();draw();break;
      }
      case 'cancel':list();draw();break;
    }
  }
  // 戦闘後の一問。村の配置・かざり・力・例語は通常の村と共有する。
  function quickReady(){
    if(dlg?.open||!window.MuraWords||!(muraUnlocked()||(typeof Q!=='undefined'&&Q.limit()>8)))return false;
    initWords();
    readVillage();
    return true;
  }
  function quickRequest({c,label}){
    if(c==='一')return '「□年」を いちねん に しよう';
    const asks={
      木:'こうえんに 木を うえよう',田:'田んぼを つくろう',
      花:'はなだんを つくろう',水:has('車')?'川の わを まわそう':'水を ひこう',
      車:has('水')?'川の わを まわそう':has('力')?'トロッコを はしらせよう':'車を つくろう',
      力:has('車')&&!train()?'トロッコを はしらせよう':'みんなを てつだおう',
      林:'木を ふやそう',森:'ことりを よぼう',音:'おんがくかいを ひらこう',
      山:'山を つくろう',駅:'えきを なおそう',電:'でんきを とどけよう',橋:'はしを かけよう'
    };
    if('駅電車'.includes(c)&&[...'駅電車'].every(x=>x===c||has(x)))return '「'+c+'」で せんろを つなごう';
    return asks[c]?'「'+c+'」で '+asks[c]:label;
  }
  function quickResult(c){
    const completes=s=>s.includes(c)&&[...s].every(x=>x===c||has(x));
    if(completes('花火'))return 'おまつりの はなびが あがったよ！';
    if(completes('駅電車'))return 'でんしゃが はしりだしたよ！';
    if(completes('水車'))return 'すいしゃが まわりだしたよ！';
    if(completes('車力')&&!train())return 'トロッコが うごいたよ！';
    const changes={
      一:'がっこうに こえが もどったよ！',木:'こうえんに 木が そだったよ！',田:'田んぼが できたよ！',
      花:'はなだんに 花が さいたよ！',水:'水が ながれはじめたよ！',車:'車が できたよ！',
      林:'木が ふえて 林に なったよ！',森:'森に ことりが きたよ！',音:'おんがくかいが はじまったよ！',
      山:'山が そびえたよ！',駅:'えきが できたよ！',電:'でんきが とどいたよ！',橋:'はしが かかったよ！'
    };
    return changes[c]||'「'+c+'」が むらの なかまに なったよ！';
  }
  // Each four-piece set opens at a point on either journey. Earlier finds stay banked.
  const gates=[9,17,25,35,45,65,75,84,96];
  function wordAward(w){
    if(!w||w.length!==2||w[0]===w[1]||!JUKUGO[JUKUGO_BY_KEY[w]]||quick.album().includes(w))return {};
    return {walkWords:[...quick.album(),w]}
  }
  function awardText(finding){
    if(!finding.walkWords)return '';
    const a=quick.collection();
    return desk&&a.boxes?btn('chest','★ '+finding.walkWords.slice(-1)[0]+' はっけん！　たからばこを あける','mv-deliver'):
      '<p class="mv-progress">★ ことばを 記録したよ！ '+(a.saved?'つぎの 箱に とっておくよ':'')+'</p>'
  }
  // One catalogue for the 3D scene and the lightweight battle menu.
  const photoRules=(()=>{
 const book=[
   ['ひなたぼっこ',1,[],'ぽかぽかの おひるね'],
   ['おいかけっこ',2,[],'まて まて！'],
   ['くるりん ダンス',3,[],'３人で ポーズ！'],
   ['空で タッチ',2,[0,2],'とんだり ゆれたり'],
   ['光の ふんすい',2,[1,3],'水と 大きな わっか'],
   ['花の ふとん',2,[4,5],'花に つつまれて ひとやすみ'],
   ['くるくる 行進',2,[6,7],'まわるもの どうし'],
   ['空まで ジャンプ',2,[2,9],'ジャンプで 空の のりものへ'],
   ['風の パレード',2,[10,11],'風に なびく はた'],
   ['夕やけ ブランコ',2,[0,12],'２色で いっしょに ゆらゆら'],
   ['星の 大回転',2,[3,27],'にじと 星を むすぶ わっか'],
   ['ふたごの 王国',3,[23,35],'夕やけと 星ぞらの 王さま'],
   ['夕やけ サーカス',2,[14,19],'木馬へ ひとっとび'],
   ['風と ききゅう',2,[21,22],'風に のって 西の 空へ'],
   ['星の お茶会',2,[30,31],'星ぞらの まわる ふたり'],
   ['流れ星の おしろ',3,[25,35],'おしろに 星の あめ']
 ].map(([title,n,pair,clue],id)=>({id,title,n,pair,clue}));
 const fits=(r,k,id)=>r.id>=9?id===r.pair[k]:id%12===r.pair[k];
 function pairAt(r,plots,area,ride){
   if(!r.pair.length)return [];
   for(const a of plots)if((area==null||a[3]===area)&&fits(r,0,a[0]))
     for(const b of plots)if(a[3]===b[3]&&fits(r,1,b[0])&&(ride==null||a[0]===ride||b[0]===ride)&&Math.hypot(a[1]-b[1],a[2]-b[2])<=6.25)return [a[0],b[0]];
   return null
 }

    return {book,fits,pairAt};
  })();
  const quick={
    photoRules,
    pending(){
      const c=village.pendingFriend;
      return typeof c==='string'&&c.length===1&&owned(c)&&!separated.has(IDX[c])&&!bodies.has(IDX[c])&&this.role(c)?c:''
    },
    photoPin(){
      const id=village.photoGoal;
      return Number.isInteger(id)&&photoRules.book[id]&&!(Array.isArray(village.parkPhotos)&&village.parkPhotos.some(p=>p?.id===id))?id:null
    },
    pinPhoto(id){
      if(!Number.isInteger(id)||!photoRules.book[id]||!quickReady())return false;
      const prev=village;
      village={...prev,photoGoal:this.photoPin()===id?null:id};
      if(save())return true;
      village=prev;return false
    },
    photoHint(){
      const r=photoRules.book[this.photoPin()];if(!r)return null;
      const a=this.collection(),need=r.n-this.chars().length;
      let line;
      if(need>0)line='村人 あと'+need+'人';
      else if(photoRules.pairAt(r,a.plots,null))line='いま とれるよ！';
      else{
        const missing=r.pair.filter((_,k)=>!a.ids.some(id=>photoRules.fits(r,k,id)));
        if(!missing.length)line='となりに おこう';
        else{
          const first=Math.min(...missing),gate=gates[Math.floor(first/4)];
          line=gate>a.stage?gate+'面からの 箱':a.boxes?'箱を あけよう':'ことばを さがそう'
        }
      }
      return {title:r.clue,line}
    },
    desk:open,accepted:()=>muraAccepted,
    // 新しく依頼を受けたときと初参加のときは更新の案内を省く。両入口で一つの記録。
    welcomeDue:()=>!village.welcome3D&&!!(muraAccepted||village.joined),
    rememberWelcome(){
      const prev=village;
      village={...prev,welcome3D:true};
      if(!save())village=prev;
    },
    // Read from the same 1,026 jobs as the village. Do not shuffle tasks or clues in battle.
    role(c){
      if(!window.MuraWords)return null;
      initWords();
      const r=byChar.get(c),joined=this.chars();
      if(!r||joined.includes(c))return null;
      const special=[['駅電車','電車を 走らせる'],['花火','花火を あげる'],['水車','水車を 回す'],['車力','トロッコを 動かす']]
        .find(([letters])=>letters.includes(c)&&[...letters].every(k=>k===c||joined.includes(k)));
      const unfilled=![...r.team].some(k=>k!==c&&(owned(k)||joined.includes(k)));
      return {job:special?.[1]||r.job,priority:special?2:unfilled?1:0}
    },
    stoneGoal(){
      const t=window.KizunaArt?.Tablets;
      if(!t||!window.MuraWords)return null;
      initWords();
      const f=flags(),n=new Set([...this.chars()].filter(c=>byChar.has(c))).size;
      const won=t.rewards(f,n),count=won.length,total=t.plan.length;
      if(count===total)return {count,total,done:true};
      // The all-district stone is earned automatically with the fourth flag.
      const targets=t.plan.filter(r=>r.area<districts.length&&!won.includes(r));
      targets.sort((a,b)=>Math.max(0,a.min-n)-Math.max(0,b.min-n)||Number(f.has(b.area))-Number(f.has(a.area))||a.min-b.min);
      const r=targets[0];if(!r)return null;
      return {count,total,left:Math.max(0,r.min-n),flag:f.has(r.area)?'':t.labels[r.area],area:r.area}
    },
    arrival(zone){
      const a=this.collection();
      if(!gates.includes(zone+1)||zone<9||a.stage!==zone+1||a.ids.length>=a.cap)return '';
      return a.boxes?'たからばこ ×'+a.boxes+' を あけよう！':'あたらしい '+Math.min(4,a.cap-a.ids.length)+'しゅるいを あつめよう！'
    },
    scenery(){return {season,shown:[...shown()],flags:[...flags()],plots:plots.slice()}},

    chars(){
      return typeof village.joined==='string'?village.joined:'';
    },
    next(preferred=this.pending()){
      if(!quickReady())return null;
      const chosen=preferred&&byChar.has(preferred)&&owned(preferred)&&!has(preferred)&&people.size>0;
      const task=chosen?{c:preferred,label:'「'+preferred+'」で '+this.role(preferred).job}:has('花')&&owned('火')&&!has('火')&&people.size>=10?{c:'火',label:'「火」で よぞらを かざろう'}:suggest();
      if(!task)return null;
      const snack=!power();
      const char=snack?[...people][Math.floor(Math.random()*people.size)]:task.c;
      const r={...byChar.get(char)};
      // 完成するものの名前を読む。戦闘用の技や読みの解放条件は変更しない。
      const pair=!snack&&['電車','水車','花火'].find(w=>w.includes(char)&&[...w].every(x=>x===char||has(x)));
      if(pair)Object.assign(r,JUKUGO[JUKUGO_BY_KEY[pair]]);
      return {char,word:r.w,reading:r.y,choices:readingOptions(r),snack,
        request:snack?'りんごで むらを げんきにしよう！':quickRequest(task),
        result:snack?'りんごで むらの ちから ＋'+appleGain+'！':quickResult(char)};
    },
    helpers(c){
      return [c,...[...byChar.keys()].filter(x=>x!==c&&owned(x)).sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5);
    },
    garden(){
      return Array.isArray(village.garden3D)?village.garden3D.filter(a=>Array.isArray(a)&&['木','花'].includes(a[0])&&a.length===3&&a.slice(1).every(n=>Number.isFinite(n)&&Math.abs(n)<17)).slice(0,40):[]
    },
    plant(a){
      if(!quickReady())return false;
      const garden3D=this.garden();
      if(!a)garden3D.pop();
      else{
        const [c,x,z]=a;
        if(!has(c)||!['木','花'].includes(c)||garden3D.length>=40||![x,z].every(n=>Number.isFinite(n)&&Math.abs(n)<17)||garden3D.some(([,u,v])=>Math.hypot(x-u,z-v)<.75))return false;
        garden3D.push(a);
      }
      return store(people,plots,power(),shown(),{garden3D})
    },
    // The village album is independent of combat skills and their readings.
    album(){return Array.isArray(village.walkWords)?village.walkWords:[]},
    puzzles(){
      const seen=new Set(),list=[];
      for(const r of JUKUGO){
        const {w,y}=r;
        if(w.length!==2||w[0]===w[1]||seen.has(w)||!y)continue;
        if(![...w].some(has)||![...w].every(c=>has(c)||owned(c)))continue;
        seen.add(w);list.push(r)
      }
      return list
    },
    discover(w){
      if(!quickReady()||!this.puzzles().some(r=>r.w===w))return false;
      return this.album().includes(w)||store(people,plots,power(),shown(),{walkWords:[...this.album(),w]})
    },
    photos(){return village.parkPhotos},
    savePhotos(list){
      if(!quickReady()||!Array.isArray(list)||list.length>photoRules.book.length)return false;
      const prev=village;
      village={...prev,parkPhotos:list};
      if(list.some(p=>p.id===prev.photoGoal))delete village.photoGoal;
      if(save())return true;
      village=prev;
      return false
    },
    collection(){
      const list=Array.isArray(village.parkItems)?village.parkItems:[];
      const ids=[...new Set(list.filter(i=>Number.isInteger(i)&&i>=0&&i<36))];
      const plots=[];
      for(const p of Array.isArray(village.parkPlots)?village.parkPlots:[]){
        if(Array.isArray(p)&&[3,4].includes(p.length)&&ids.includes(p[0])&&p.slice(1,3).every(n=>Number.isFinite(n)&&Math.abs(n)<=15.3)&&!plots.some(q=>q[0]===p[0])){
          // Old saves contain triples. Area zero is the original village.
          const zone=p.length===3?0:p[3];
          if(Number.isInteger(zone)&&zone>=0&&zone<=Math.floor(ids.length/12)&&plots.filter(q=>q[3]===zone).length<12)
            plots.push([p[0],p[1],p[2],zone])
        }
      }
      const actions=[...new Set((Array.isArray(village.parkActions)?village.parkActions:[]).filter(k=>ids.some(i=>i%12===k)))];
      const stage=Math.max(unlocked,typeof Q!=='undefined'?Q.limit():0);
      const cap=Math.max(ids.length,4*gates.filter(n=>stage>=n).length);
      const found=Math.min(36,new Set(this.album()).size);
      const boxes=Math.max(0,Math.min(cap,found)-ids.length);
      return {ids,plots,actions,boxes,cap,stage,found,saved:Math.max(0,found-cap),
        gates:gates.slice(),nextGate:gates[Math.floor(ids.length/4)]||0,residents:byChar.size}
    },
    openGift(){
      if(!quickReady())return null;
      const {ids,boxes}=this.collection();if(!boxes)return null;
      // Four distinct prizes per set, with a guaranteed landmark at the end.
      const n=ids.length,base=n-n%4;
      const pool=[base,base+1,base+2].filter(i=>!ids.includes(i));
      const id=n===0?0:n%4===3?base+3:pool[Math.floor(Math.random()*pool.length)];
      if(!Number.isInteger(id)||ids.includes(id))return null;
      return store(people,plots,power(),shown(),{parkItems:[...ids,id]})?id:null
    },
    placeGift(id,x,z,zone=0,swap=null){
      if(!quickReady())return false;
      const state=this.collection(),next=state.plots.filter(p=>p[0]!==id);
      if(!state.ids.includes(id))return false;
      if(x!==null){
        if(!Number.isInteger(zone)||zone<0||zone>Math.floor(state.ids.length/12))return false;
        if(swap!==null){
          const at=next.findIndex(p=>p[0]===swap&&p[3]===zone&&p[1]===x&&p[2]===z);
          if(at<0)return false;
          next.splice(at,1)
        }
        const local=next.filter(p=>p[3]===zone);
        if(local.length>=12||![x,z].every(n=>Number.isFinite(n)&&Math.abs(n)<=15.3)||local.some(p=>Math.hypot(x-p[1],z-p[2])<3.55))return false;
        next.push([id,x,z,zone]);
        if(!state.actions.includes(id%12))state.actions.push(id%12)
      }
      return store(people,plots,power(),shown(),{parkPlots:next,parkActions:state.actions})
    },
    homes(){return village.walkHomes||{}},
    move(c,x,z){
      if(!quickReady()||!has(c)||![x,z].every(v=>Number.isFinite(v)&&Math.abs(v)<=17))return false;
      return store(people,plots,power(),shown(),{walkHomes:{...this.homes(),[c]:[x,z]}});
    },
    join(c,snack=false,solved=''){
      if(!quickReady()||!byChar.has(c))return false;
      if(snack)return has(c)&&!power()&&store(people,plots,appleGain);
      if(!owned(c)||has(c)||!power())return false;
      const {g}=byChar.get(c), layout=plots.slice();
      if(g!=='rail'&&!layout.includes(g))layout[layout.indexOf(null)]=g;
      const accepted=muraAccepted,oldSeason=season;
      muraAccepted=true;
      if(seasons.includes(c))season=c;
      const award=solved===byChar.get(c).w?wordAward(solved):{};
      if(!accepted)award.welcome3D=true;
      if(store(new Set([...people,c]),layout,power()-1,shown(),award))return true;
      muraAccepted=accepted;
      season=oldSeason;
      return false;
    }
  };
  window.MuraTown={open,quick,progress:tabletProgress,owned,visit(i){if(i>=0&&i<4)showArea(i)}};
})();
