// Village controls adapted from えいごモン / naha/island-play.js. Save ownership stays with MuraTown.
window.kanjiWalk=function(root,opts){
 const T=window.THREE, api=opts.api;
 root.innerHTML='<canvas aria-label="村の ちず。なぞって うごかす"></canvas><div class="kmBar"><button id="kmBack">もどる</button><span class="kmCount"></span><button id="kmLook">みわたす</button></div><div class="kmNote" role="status"></div><button id="kmBeacon">ここへ！</button><div class="kmLens"><button aria-label="拡大">＋</button><button aria-label="縮小">−</button></div><div class="kmDock"></div>';
 const el=s=>root.querySelector(s),canvas=el('canvas'),dock=el('.kmDock'),note=el('.kmNote'),beacon=el('#kmBeacon');
 el('#kmBack').onclick=opts.back;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.08,150);
 scene.background=new T.Color(0x8fdaff);scene.fog=new T.FogExp2(0xc5e9f5,.021);
 const sun=new T.DirectionalLight(0xfff1d5,2.46);sun.position.set(-13,22,8);
 const sky=new T.HemisphereLight(0xfffaff,0xffd6b3,1.55);scene.add(sky,sun);
 const actors=window.kanjiActors(T);

 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 sun.castShadow=true;
 sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:65});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00027;sun.shadow.normalBias=.021;
 sun.position.set(-11,17,-5);
 const fill=new T.DirectionalLight(0xffe5c9,.68);scene.add(fill);

 const ring=new T.Mesh(new T.RingGeometry(.52,.68,48),new T.MeshBasicMaterial({color:0xffeb43,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI/2;scene.add(ring);
 const points={一:[0,-1.4],木:[-5,1.3],林:[-6,-1.4],森:[-9,-3],田:[-6,7.9],花:[4,1.6],水:[6.3,2.6],車:[6,-.45],力:[5.8,.8],山:[5.8,-6],駅:[-3.9,-9],電:[1,-10],橋:[6.3,4],火:[1.7,2.2],音:[-1.8,1.9],店:[-11.7,2.6],買:[-11,2.6],売:[-12.4,2.6],金:[-10,2.4]};
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 let world,land,cast=[],chars,task,phase,frame,disposed=false,time=0,last=performance.now(),start=0,spot=[0,0];
 const events=new AbortController(),listen=(k,f)=>window.addEventListener(k,f,{signal:events.signal});
 function free(obj){
   obj.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of [].concat(o.material)){m.map?.dispose();m.uniforms?.atlas?.value?.dispose();m.dispose()}});
   obj.removeFromParent()
 }
 function valid(x,z){return Math.abs(x)<16.9&&Math.abs(z)<16.9&&!world.blocked(x,z)}
 function ground(x,z){
   for(let r=0;r<9;r+=.5)for(let a=0;a<6.25;a+=.52){
     const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;if(valid(u,v))return [u,v]
   }
   return [0,1]
 }
 function rebuild(fresh){
   renderer.shadowMap.needsUpdate=true;
   if(land)free(land);
   chars=api.chars();land=new T.Group();scene.add(land);world=window.kanjiLand(T,land,chars,api.garden(),api.album());
   const board=document.createElement('canvas');board.width=256;board.height=96;
   const ctx=board.getContext('2d');ctx.fillStyle=chars.includes('一')?'#ffedb3':'#d7d0bf';ctx.fillRect(0,0,256,96);
   ctx.fillStyle='#4b301b';ctx.font='900 82px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(chars.includes('一')?'一年':'□年',128,52);
   const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
   const plate=new T.Mesh(new T.PlaneGeometry(1.14,.46),new T.MeshBasicMaterial({map:tex}));
   plate.position.set(0,2.19,-1.93);land.add(plate);land.userData.sign=plate;
   el('.kmCount').textContent='村人 '+chars.length+'人　力 '+opts.power();
   cast=[];
   const homes=api.homes();
   const shown=[...new Set([fresh,...Object.keys(homes).reverse(),'一','木','花','水',...[...chars].reverse()])].filter(c=>c&&chars.includes(c)).slice(0,12);
   shown.forEach((c,i)=>{
     const m=actors.mon(c),home=homes[c];
     const [x,z]=ground(...(Array.isArray(home)&&home.length===2&&home.every(Number.isFinite)?home:points[c]||[Math.sin(i*4)*5,2+Math.cos(i*4)*4]));
     m.userData.festive=api.album().some(w=>w.includes(c));land.add(m);cast.push({m,x,z,c});m.position.set(x,0,z)
   })
 }
 function but(text,fn,cls=''){
   const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;dock.append(b);return b
 }
 function hint(a,b=''){note.textContent=a;if(b){const sub=document.createElement('small');sub.textContent=b;note.append(sub)}}
 const center=new T.Vector3(), clamp=T.MathUtils.clamp;
 let scale=1,heading=0,selected='',page=0,seed='木',tween,drag,pair;
 const contacts=new Map();
 const ghost=document.createElement('div');ghost.className='kmGhost';ghost.hidden=true;root.append(ghost);
 const mission=()=>phase==='invite'||phase==='choose'||phase==='word';
 const mark=()=>new T.Vector3(spot[0],.12,spot[1]);
 function project(point){
   const p=point.clone().project(cam);
   return {x:(1+p.x)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2,depth:p.z}
 }
 function floor(p){
   ray.setFromCamera({x:p.x*2/canvas.clientWidth-1,y:1-p.y*2/canvas.clientHeight},cam);
   return ray.ray.intersectPlane(plane,new T.Vector3())
 }
 function camera(){
   const w=canvas.clientWidth,h=canvas.clientHeight,pr=renderer.getPixelRatio();
   if(w&&h&&(Math.floor(w*pr)!==canvas.width||Math.floor(h*pr)!==canvas.height)){
     renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
   }
   const dist=Math.max(8,7.85/cam.aspect)/scale;
   const pitch=clamp(.59+(.98-scale)*.47,.52,1.04);
   const r=dist*Math.cos(pitch);
   cam.position.set(center.x+r*Math.sin(heading),dist*Math.sin(pitch),center.z+r*Math.cos(heading));
   cam.lookAt(center);cam.updateMatrixWorld();

 }
 function focus(x,z,yaw=0,zoom=1,animate=true){
   if(!animate){center.set(x,0,z);heading=yaw;scale=zoom;camera();return}
   tween={from:center.clone(),to:new T.Vector3(x,0,z),angle:heading,turn:Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading)),old:scale,zoom,at:performance.now()}
 }
 function target(animate=true){
   const [x,z]=spot;if(phase==='word')return focus(x,z+.95,0,1,animate);const code=task.snack?'':task.char;
   if(code&&'駅電'.includes(code))focus(x-1,z-.4,1.02,1,animate);
   else if(code==='山')focus(9,-7,-.65,.8,animate);
   else if(code==='力')focus(3,-9,.62,.8,animate);
   else focus(x,z+.85,0,1,animate)
 }
 function overview(){focus(0,0,0,.46)}
 el('#kmLook').onclick=()=>{if(show){const [x,z]=venues[show]||[0,3.1];focus(x,z,showAngle())}else if(mission())target();else if(scale>.62)overview();else focus(0,1)};
 const lens=el('.kmLens').children;
 lens[0].onclick=()=>focus(center.x,center.z,heading,Math.min(1.85,scale*1.35));
 lens[1].onclick=()=>focus(center.x,center.z,heading,Math.max(.4,scale/1.35));
 function abandon(){
   drag=null;pair=null;ghost.hidden=true;ring.material.color.set(0xffeb43);if(!mission())ring.visible=false;beacon.classList.remove('hit');contacts.clear()
 }
 function reset(mode){
   endShow();abandon();phase=mode;selected='';dock.replaceChildren();beacon.hidden=true;ring.visible=false;
   el('#kmLook').textContent=mission()?'おねがいへ':'みわたす'
 }
 function cards(letters,pages=false){
   const tray=document.createElement('div');tray.className='kmTray';dock.append(tray);
   const arrow=(text,step)=>{const b=but(text,()=>{page+=step;roster()});tray.append(b)};
   if(pages)arrow('‹',-1);
   for(const c of letters){
     const b=but('',()=>{});b.dataset.c=c;b.setAttribute('aria-label',c);
     b.append(actors.portrait(c));tray.append(b);
     b.onclick=e=>{if(e.detail===0)select(c)}
   }
   if(pages)arrow('›',1);
   const br=document.createElement('div');br.className='kmBreak';dock.append(br)
 }
 function select(c){
   selected=c;
   for(const b of dock.querySelectorAll('[data-c]'))b.setAttribute('aria-pressed',String(b.dataset.c===c));
   if(phase==='word')return hint(word.y+' の □ は なに？','えらんだ「'+c+'」を わっかへ！');
   hint('「'+c+'」を どこに おく？',phase==='choose'?'ひかる わっかを タップ！':'あいた じめんを タップ！')
 }
 // Keep placed villagers where the player left them. Word play only borrows their portraits.
 let word,answerChar,deck=[],cursor=0;
 function available(c,v){
   return valid(v.x,v.z)&&!cast.some(m=>m.c!==c&&Math.hypot(m.x-v.x,m.z-v.z)<.85)
 }
 function nearby(c,v){
   const seen=new Set(api.album()),words=api.puzzles().filter(r=>r.w.includes(c)&&!seen.has(r.w));
   const neighbors=cast.filter(m=>m.c!==c).sort((a,b)=>Math.hypot(a.x-v.x,a.z-v.z)-Math.hypot(b.x-v.x,b.z-v.z));
   for(const m of neighbors){
     if(Math.hypot(m.x-v.x,m.z-v.z)>2.6)break;
     const match=words.find(r=>r.w.includes(m.c));if(match)return match
   }
 }
 function burst(p){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   for(let i=0;i<22;i++){
     const a=i*2.4,d=54+16*(i%6),x=Math.cos(a)*d,y=Math.sin(a)*d;
     const star=document.createElement('i');
     star.style.cssText='position:absolute;pointer-events:none;font:900 22px system-ui;text-shadow:0 1px 2px #6336;left:'+p.x+'px;top:'+p.y+'px;color:'+['#ffca20','#fff','#ff6381','#5affde'][i%4];
     star.textContent=i%3?'✦':'★';root.append(star);
     star.animate([{transform:'scale(.1)'},{transform:'translate('+x+'px,'+(y-52)+'px) rotate(95deg)',opacity:1,offset:.52},{transform:'translate('+x*1.2+'px,'+(y+14)+'px) rotate(180deg)',opacity:0}],{duration:950+i%4*90,easing:'ease-out',fill:'forwards'}).onfinish=()=>star.remove()
   }
 }
 const venues={
   一本:[-3.35,3.65,'さくらの 下で おはなみ'],一年:[0,1.6,'学校で おいわい'],森林:[-8.35,-1.55,'森で かくれんぼ'],
   花火:[0,3.5,'夜の 花火大会！'],火花:[3,4.55,'たき火を かこんで おどろう'],
   水田:[-6,7.32,'いねと ホタル！'],火山:[10.18,-5.58,'山が ふんかしたよ！'],
   水車:[6.8,-.48,'水しぶきを あびよう'],水力:[6.8,-.48,'しぶきが きらきら！'],電車:[0,-10.66,'電車に あわせて かけっこ']
 };
 let show='',duo=[],showTime=0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function endShow(){
   for(const m of duo)free(m);
   duo=[];show='';fill.intensity=.68;sky.color.set(0xfffaff);sun.intensity=2.46;sky.intensity=1.55;scene.fog.color.set(0xc5e9f5);scene.background.set(0x8fdaff)
 }
 function showAngle(){return show==='火山'?-1.06:show==='森林'?.48:0}
 function perform(r,fresh=false){
   reset('found');el('#kmLook').textContent='ふたりへ';show=r.w;showTime=time;
   const [x,z,label]=venues[show]||[0,3.1,'学校の はなだんに 花が さいたよ'];
   const night=['花火','火花','水田'].includes(show);
   if(night){fill.intensity=.08;sky.color.set(0x8597ff);sun.intensity=show==='水田'?.86:.18;sky.intensity=.64;scene.background.set(0x202250);scene.fog.color.set(0x42407a)}
   focus(x,z-(show==='水田'?1:0),showAngle(),show==='花火'?.91:1.13,!reduce);
   duo=[...show].map(c=>{const m=actors.mon(c);scene.add(m);return m});
   hint((fresh?'★ ':'')+show+'（'+r.y+'）　'+label,r.mean);
   if(fresh)burst({x:canvas.clientWidth/2,y:canvas.clientHeight*.55});
   if(opts.next)but(opts.next,opts.advance,'kmGo');
   if(deck.length>1)but('つぎの ことば',()=>{cursor=(cursor+1)%deck.length;puzzle()},'kmTeal');
   else if(api.album().length>1)but('ほかの けしき',memories,'kmTeal');
   but('村を みる',explore)
 }
 function memories(){
   const known=new Set(api.album()),list=api.puzzles().filter(r=>known.has(r.w)).reverse();
   const sorted=new Map(list.map(r=>[r.w,r]));
   const pages=api.album().slice().reverse().map(w=>sorted.get(w)).filter(Boolean);
   deck=[];
   function page(i){
     reset('album');hint('みつけた けしき　★'+pages.length,'みたい ことばを タップ');
     for(const r of pages.slice(i,i+4))but(r.w,()=>perform(r),'kmTeal');
     if(pages.length>4)but('つぎ',()=>page(i+4<pages.length?i+4:0));
     but('村を みる',explore)
   }
   page(0)
 }
 function dance(){
   const [x,z]=venues[show]||[0,3.1],t=reduce?.3:time-showTime;
   duo.forEach((m,i)=>{
     const s=i?1:-1,a=t*3+i*Math.PI;
     let dx=s*.82,dz=show==='火山'?.44:1.17,jump=0,lean=.17*Math.sin(a);
     if(show==='花火'||show==='火山')jump=1.42*Math.pow(Math.max(0,Math.sin(a)),2);
     else if(show==='火花'||show==='森林'){dx=s*(1.13+.18*Math.sin(a));dz=.1+.65*Math.cos(a);jump=.23*Math.abs(Math.sin(2*a))}
     else if(show==='水田'){dx+=.55*Math.sin(t*2);dz+=.32*Math.cos(a);jump=.88*(1+Math.cos(a))*.5}
     else if(show==='水車'||show==='水力'){dx=1.01*Math.cos(a);jump=1+Math.sin(a)}
     else if(show==='電車'){dx+=.94*Math.sin(t*2);lean=-.31*Math.cos(t*2);jump=.34*Math.abs(Math.sin(a*2))}
     else{dx+=.38*Math.sin(a);jump=.55*Math.abs(Math.sin(a))}
     const yaw=showAngle(),cs=Math.cos(yaw),sn=Math.sin(yaw);
     m.position.set(x+dx*cs+dz*sn,0,z+dz*cs-dx*sn);m.userData.tick(t,true);
     const face=m.children[0];face.position.y+=jump;face.material.rotation=lean;face.scale.setScalar(1.45)
   })
 }
 function puzzleButton(){
   if(!chars)return;
   const seen=new Set(api.album()),list=api.puzzles();
   if(!list.length)return;
   but('ことばさがし ★'+seen.size,()=>{
     const rank=r=>4*Number(seen.has(r.w))+2*Number(r.w===task?.word)+Number(![...r.w].every(c=>chars.includes(c)));
     deck=list.sort((a,b)=>rank(a)-rank(b));cursor=0;puzzle()
   },'kmTeal')
 }
 function puzzle(){
   word=deck[cursor];reset('word');
   const anchor=[...word.w].reverse().find(c=>chars.includes(c));
   answerChar=word.w.replace(anchor,'');
   const actor=cast.find(m=>m.c===anchor);
   spot=actor?[actor.x,actor.z]:ground(0,2);
   target();ring.position.copy(mark());ring.visible=true;beacon.hidden=false;
   beacon.textContent=word.w.replace(answerChar,'□').split('').join(' ');
   hint('「'+word.y+'」を つくろう','□に はいる 子を はこんでね');
   const choices=[answerChar,...api.helpers(answerChar).filter(c=>c!==answerChar&&c!==anchor),...chars];
   cards([...new Set(choices)].filter(c=>c!==anchor).slice(0,3).sort(()=>Math.random()-.5));
   but('ヒント',()=>hint(word.y,word.mean));but('やめる',explore);
   if(opts.next)but(opts.next,opts.advance,'kmGo')
 }
 function answer(c,p){
   if(!near(p)){target();return hint(word.y,'わっかへ はこんでね')}
   if(c!==answerChar){
     selected='';
     for(const b of dock.querySelectorAll('[data-c]')){
       b.setAttribute('aria-pressed','false');if(b.dataset.c===c)b.style.opacity='.42'
     }
     return hint('「'+word.y+'」を つくろう',word.mean)
   }
   const fresh=!api.album().includes(word.w);
   if(!api.discover(word.w))return hint('きろく できなかったよ');
   if(fresh)rebuild();
   perform(word,fresh)
 }
 function begin(first=false){
   task=api.next();if(!task)return explore();
   reset('invite');spot=ground(...(task.snack?[0,1]:points[task.char]||[0,0]));
   target(!first);
   ring.position.copy(mark());ring.visible=true;beacon.hidden=false;
   beacon.textContent=task.snack?'りんご':'おてつだい';
   hint(task.request,'ひかる ばしょを タップ！');
   but('村を みる',explore);but('おてつだい',choose,'kmTeal')
 }
 function choose(){
   reset('choose');target();const t=task;
   if(t.snack){
     hint(t.word+'　なんて よむ？','りんごで 村の力を もどそう');
     for(const word of t.choices){
       const b=but(word,()=>{if(word===t.reading)finish();else{hint('もういちど！','さいしょは「'+t.reading[0]+'」だよ');b.disabled=true;b.style.opacity=.5}},'kmTeal')
     }
   }else{
     ring.visible=true;beacon.hidden=false;beacon.textContent='ここに おこう';
     hint(t.char==='一'?'「□年」の かんばんを なおそう':t.request.replace(/^「.」で /,''),'なかまを わっかまで はこぼう！');
     cards(api.helpers(t.char))
   }
   but('あとで',explore)
 }
 function finish(){
   if(!opts.join(task))return hint('きろく できなかったよ','もういちど ためしてね');
   reset('done');rebuild(task.char);start=time;target();
   burst(project(mark()));
   hint(task.result,task.word+'（'+task.reading+'）');
   if(opts.next)but(opts.next,opts.advance,'kmGo').id='kmNext';
   but('村を みる',explore,'kmTeal');
   puzzleButton();
   if(!opts.next&&api.next())but('つぎの おてつだい',()=>begin(),'kmGo')
 }
 function explore(){
   reset('free');
   hint('かんじの村','１本で うごかす ・ ２本で ひろげる、まわす');
   if(api.album().length)but('けしき',memories);
   puzzleButton();
   if(chars)but('なかまを おく',()=>{page=0;roster()},'kmTeal');
   if(chars.includes('木'))but('にわづくり',garden);
   if(api.next())but('おてつだい',()=>begin());
   if(opts.next)but(opts.next,opts.advance,'kmGo')
 }
 function roster(){
   reset('place');hint('すきな ばしょへ はこぼう',api.puzzles().some(r=>[...r.w].every(c=>chars.includes(c)))?'ふたりを ちかづけると ことばに なるかも！':'村の なかまを ゆびで うごかせるよ');
   const count=Math.ceil(chars.length/3);page=(page+count)%count;
   cards(chars.slice(page*3,page*3+3),count>1);but('できた',explore,'kmTeal')
 }
 function garden(){
   reset('plant');hint('「'+seed+'」を どこに うえる？','じめんを タップ　'+api.garden().length+' / 40');
   if(chars.includes('花'))but(seed==='木'?'花に かえる':'木に かえる',()=>{seed=seed==='木'?'花':'木';garden()});
   if(api.garden().length)but('１つ もどす',()=>{if(api.plant(null)){rebuild();garden()}});
   but('できた',explore,'kmTeal')
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function near(p){
   const aim=project(mark());
   if(distance(p,aim)<Math.max(42,canvas.clientHeight*.074)||distance(p,{x:aim.x,y:aim.y-35})<45)return true;
   if(phase==='word')return distance(p,{x:aim.x,y:aim.y-95})<58;
   if(task.char==='一'&&!task.snack){
     const q=project(new T.Vector3(0,2.1,-2));
     const e=project(new T.Vector3(3,2.1,-2));
     return Math.abs(q.x-p.x)<distance(q,e)&&Math.abs(q.y-p.y)<distance(q,e)*.7
   }
   return false
 }
 function deliver(c,p){
   if(phase==='word')return answer(c,p);
   if(phase==='choose'){
     if(!near(p)){target();return hint('わっかまで はこんでね','なかまを えらんで わっかを タップでも OK！')}
     if(c!==task.char){select('');return hint('もういちど！',task.char==='一'?'よこに １ぽんの 字だよ':task.request)}
     finish();return
   }
   const v=floor(p);
   if(!v||!available(c,v)){
     hint('あいた じめんに おこう','たてものや ほかの 子から はなしてね');return
   }
   if(!api.move(c,v.x,v.z))return hint('きろく できなかったよ');
   select('');
   const match=nearby(c,v);
   if(match&&api.discover(match.w)){
     deck=[];rebuild(c);perform(match,true);return
   }
   rebuild(c);hint('「'+c+'」を おいたよ！','なかまは ここで くらすよ')
 }
 beacon.onclick=()=>{if(phase==='invite')choose();else if(selected)deliver(selected,project(mark()));else hint('下の なかまを えらぼう')};
 const pos=e=>({x:e.clientX,y:e.clientY});
 function resident(p){
   if(!['free','place','done'].includes(phase))return '';
   let best=0,found='';
   for(const {m,c} of cast){
     const q=project(m.children[0].getWorldPosition(new T.Vector3()));
     const diff=distance(q,p);
     if(q.depth<1&&diff<clamp(32*scale,21,48)&&(!found||diff<best)){found=c;best=diff}
   }
   return found
 }
 function pinch(){
   const [a,b]=contacts.values(),mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
   return {mid,length:Math.max(12,distance(a,b)),angle:Math.atan2(a.y-b.y,a.x-b.x)}
 }
 function shift(anchor,p){
   const v=floor(p);if(!v||!anchor)return;
   center.x=clamp(center.x+anchor.x-v.x,-16,16);center.z=clamp(center.z+anchor.z-v.z,-16,16);
   camera()
 }
 root.onpointerdown=e=>{
   const card=e.target.closest('[data-c]');
   if((!card&&e.target!==canvas)||e.button!==0||contacts.size>=2)return;
   if(!card)tween=null;
   const p=pos(e);contacts.set(e.pointerId,p);if(e.isTrusted)root.setPointerCapture(e.pointerId);
   if(contacts.size===2){
     const g=pinch();pair={...g,scale,heading,anchor:floor(g.mid)};drag=null;ghost.hidden=true;if(!mission())ring.visible=false;beacon.classList.remove('hit');return
   }
   const c=card?.dataset.c||resident(p);
   drag={p,c,card,anchor:floor(p),moved:false};
   if(c){ghost.replaceChildren(actors.portrait(c));ghost.style.left=p.x+'px';ghost.style.top=p.y+'px'}
 };
 root.onpointermove=e=>{
   if(!contacts.has(e.pointerId))return;
   const p=pos(e);contacts.set(e.pointerId,p);
   if(pair){
     const g=pinch();heading=pair.heading+g.angle-pair.angle;scale=clamp(pair.scale*g.length/pair.length,.4,1.85);
     camera();shift(pair.anchor,g.mid);return
   }
   if(!drag||!drag.moved&&distance(p,drag.p)<6)return;
   drag.moved=true;
   if(!drag.c)return shift(drag.anchor,p);
   ghost.hidden=false;ghost.style.left=p.x+'px';ghost.style.top=p.y+'px';
   const v=floor(p),hit=mission()?near(p):v&&available(drag.c,v);
   ghost.classList.toggle('hit',!!hit);beacon.classList.toggle('hit',!!hit);
   if(phase!=='choose'&&v){ring.position.set(v.x,.12,v.z);ring.visible=true;ring.material.color.set(hit?0xffe649:0xff462d)}
 };
 root.onpointerup=e=>{
   if(!contacts.has(e.pointerId))return;
   const p=pos(e);contacts.delete(e.pointerId);
   if(pair){
     pair=null;drag=null;
     if(contacts.size){const q=contacts.values().next().value;drag={p:q,anchor:floor(q),moved:true}}
     return
   }
   const d=drag;drag=null;ghost.hidden=true;beacon.classList.remove('hit');
   if(!mission()){ring.visible=false;ring.material.color.set(0xffeb43)}
   if(!d)return;
   if(d.c){if(d.moved)deliver(d.c,p);else select(d.c);return}
   if(d.moved)return;
   if(phase==='invite'&&near(p))choose();
   else if(selected)deliver(selected,p);
   else if(phase==='plant'){
     const v=floor(p);
     if(!v||!valid(v.x,v.z))return hint('あいた じめんを えらぼう');
     if(api.garden().length>=40)return hint('にわは いっぱい！');
     if(!api.plant([seed,v.x,v.z]))return hint('もうすこし はなしてね');
     rebuild();garden()
   }
 };
 root.onlostpointercapture=root.onpointercancel=e=>{if(contacts.has(e.pointerId)){abandon();if(!mission())ring.visible=false}};
 listen('blur',abandon);
 canvas.onwheel=e=>{e.preventDefault();tween=null;const p=pos(e),anchor=floor(p);scale=clamp(scale*Math.exp(-e.deltaY*.001),.4,1.85);camera();shift(anchor,p)};
 function render(now){
   if(disposed)return;
   const dt=Math.min(.08,(now-last)/1000);last=now;time+=dt;
   if(tween){
     const f=clamp((now-tween.at)/560,0,1),u=f*f*(3-2*f);
     center.lerpVectors(tween.from,tween.to,u);scale=tween.old+(tween.zoom-tween.old)*u;heading=tween.angle+tween.turn*u;
     if(f===1)tween=null
   }
   camera();world.tick(time,show==='電車'?time-showTime:null,show);land.userData.sign.visible=show!=='電車';

   if(show)dance();
   cast.forEach(({m,c},i)=>{
     m.visible=(!show||!show.includes(c))&&(ghost.hidden||drag?.c!==c);m.userData.tick(time,false);
     if(!reduce&&m.userData.festive){
       const a=time*3+i*2;
       m.children[0].position.y+=.34*Math.max(0,Math.sin(a));
       m.children[0].material.rotation+=.15*Math.cos(a)
     }
     m.scale.setScalar(phase==='done'&&i===0&&time-start<1?1+.42*Math.sin((time-start)*Math.PI):1)
   });
   ring.scale.setScalar(1+.15*Math.sin(time*5));
   if(mission()&&(phase==='word'||!task.snack||phase==='invite')){
     const q=project(mark());beacon.hidden=q.x<36||q.x>canvas.clientWidth-36||q.y<(phase==='word'?Math.min(88,canvas.clientHeight*.13)+120:138)||q.y>canvas.clientHeight-65||q.depth>1;
     beacon.style.left=q.x+'px';beacon.style.top=q.y-(phase==='word'?Math.min(88,canvas.clientHeight*.13):10)+'px'
   }
   renderer.render(scene,cam);frame=requestAnimationFrame(render)
 }
 function stop(){
   disposed=true;events.abort();cancelAnimationFrame(frame);canvas.onwebglcontextlost=null;free(scene);sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 canvas.onwebglcontextlost=e=>{e.preventDefault();opts.flat()};
 try{rebuild();begin(true);render(performance.now())}catch(e){stop();throw e}
 return stop
};
