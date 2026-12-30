// Village controls adapted from えいごモン / naha/island-play.js. Save ownership stays with MuraTown.
window.kanjiWalk=function(root,opts){
 const T=window.THREE, api=opts.api;
 root.innerHTML='<canvas aria-label="村の ちず。なぞって うごかす"></canvas><div class="kmBar"><button id="kmBack">もどる</button><span class="kmCount"></span><button id="kmLook">みわたす</button></div><div class="kmNote" role="status"></div><button id="kmBeacon">ここへ！</button><div class="kmLens"><button aria-label="拡大">＋</button><button aria-label="縮小">−</button></div><div class="kmDock"></div>';
 const el=s=>root.querySelector(s),canvas=el('canvas'),dock=el('.kmDock'),note=el('.kmNote'),beacon=el('#kmBeacon');
 el('#kmBack').onclick=opts.back;el('#kmBack').textContent=opts.story?'ぼうけんへ':'村を 出る';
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
 const park=window.kanjiPark(T),state=()=>api.collection(),nameOf=id=>park.names[id%12];
 let installations=[],placing=null,preview=null,rideId=null,boxTime=0,pageNo=0,promo=null;
 // The field and the quick battle use the same renderer, inventory and missions.
 let district=null;
 function openDesk(view=''){
   reset('jobs');area=0;
   let fingerprint='',lastArea=-1;
   const bridge={
     draw(map,data){
       if(disposed)return;
       const key=JSON.stringify([data,api.chars(),api.album().length]);
       if(canvas.parentNode!==map)map.replaceChildren(canvas);
       else for(const c of [...map.children])if(c!==canvas)c.remove();
       if(fingerprint!==key){
         fingerprint=key;district=data;level=earned();
         endShow();rebuild(data.active);
         if(lastArea!==data.area||data.active){
           lastArea=data.area;
           const p=data.area?[0,data.area===3?-1.54:-2.24]:points[data.active]||[0,-.7];
           focus(p[0],p[1],0,data.area?(data.area===3?.61:.56):.66,false)
         }
       }
       if(data.weather)map.insertAdjacentHTML('beforeend','<div class="mv-sky '+(data.weather==='雨'?'rain':'snow')+'">'+Array.from({length:28},(_,i)=>'<i style="left:'+(i*27)%100+'%;animation-delay:-'+(i*.23)+'s"></i>').join('')+'</div>');
       canvas.onpointerdown=e=>{
         const p=e.clientX,y=e.clientY,from=heading;
         canvas.setPointerCapture(e.pointerId);
         canvas.onpointermove=ev=>{heading=from+(ev.clientX-p)*.008};
         canvas.onpointerup=ev=>{
           canvas.onpointermove=null;
           if(Math.hypot(ev.clientX-p,ev.clientY-y)<9)world.play?.('pet',time)
         }
       };
       canvas.onpointercancel=()=>canvas.onpointermove=null
     },
     play(kind){world.play?.(kind,time)},
     resume(to){
       canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null;
       root.prepend(canvas);district=null;
       if(disposed)return;
       if(!api.accepted()&&opts.story)return opts.back();
       reset('free');level=earned();rebuild();focus(0,1,0,.78,false);
       if(to==='start')begin(true);
       else if(to==='chest'&&state().boxes)openChest();
       else explore()
     }
   };
   api.desk(view,bridge)
 }

 const regions=['かんじの村','うみの島','空中ていえん','天空のしろ'];
 const eventsList=['','こうえんびらき','ふうせんパレード','うみの島','夕やけまつり','よるのいち','空中ていえん','星のひろば','オーロラ','天空のしろ'];
 const earned=()=>Math.floor(state().ids.length/4),unlocked=()=>Math.floor(earned()/3);
 let area=0,level=earned(),vacancy=null;
 function gateName(n){
   const grade=n<25?2:n<45?3:n<65?4:n<84?5:6;
   return grade+'年生・'+n+'面'
 }
 function progress(){
   const {ids,boxes,saved,nextGate,stage}=state(),n=ids.length;
   if(n===36)return '36しゅるい コンプリート！';
   const goal=eventsList[Math.floor(n/4)+1];
   if(nextGate>stage)return gateName(nextGate)+'で あと'+(4-n%4)+'こ'+(saved?'（★'+saved+' 保管中）':'');
   return goal+'まで あと '+(4-n%4)+'箱'+(boxes?'':' ・ ことばを さがそう')
 }
 function switchTo(zone,step=earned()){
   if(zone>unlocked()||step>earned())return;
   reset('free');
   if(area!==zone||level!==step){area=zone;level=step;rebuild()}
   focus(0,area?-2:1,0,area?.53:.77,false)
 }
 function lighting(){
   const dusk=area===1&&level===4,night=area===1&&level>=5||area===2&&level>=7;
   scene.background.set(night?0x242255:dusk?0xff997c:area===3?0xffcca5:0x81dfff);
   scene.fog.color.set(night?0x494289:dusk?0xffb187:area===3?0xffead8:0xbceafd);
   sky.color.set(night?0xa7b9ff:dusk?0xffaa85:0xfffaff);
   sun.intensity=night?.89:dusk?1.8:2.46;sky.intensity=night?1.43:1.55;fill.intensity=night?.46:.68
 }
 function atlas(id=null){
   reset('case');popup.hidden=false;popup.classList.add('kmAtlas');
   hint(id===null?'マップ　'+state().plots.length+'こ おいたよ':nameOf(id)+' を どこに おく？',progress());
   const all=state().plots;
   for(let i=0;i<4;i++){
     const go=document.createElement('button'),num=all.filter(p=>p[3]===i).length;
     go.className='kmLand';go.disabled=i>unlocked();
     go.textContent=regions[i];
     const badge=document.createElement('small');
     badge.textContent=go.disabled?(state().gates[i*3-1]>state().stage?gateName(state().gates[i*3-1])+'〜':i*12+'しゅるいで ひらく'):num+' / 12'+(i===area?'　いまここ':'');
     go.append(badge);popup.append(go);
     go.onclick=()=>{switchTo(i);if(id===null)explore();else positionGift(id)}
   }
   if(id===null){
     const title=document.createElement('div');title.className='kmHeading';title.textContent='おいわいを みる　'+earned()+' / 9';popup.append(title);
     const grid=document.createElement('div');grid.className='kmSteps';popup.append(grid);
     for(let i=1;i<=9;i++){
       const b=document.createElement('button');b.disabled=i>earned();b.textContent=eventsList[i];
       const small=document.createElement('small');small.textContent=(b.disabled&&state().stage<state().gates[i-1]?state().gates[i-1]+'面〜 ':b.disabled?'':'✓ ')+i*4+'こ';b.prepend(small);
       b.onclick=()=>celebrate(i);grid.append(b)
     }
   }
   but('マップを とじる',()=>id===null?explore():positionGift(id));but('ずかん',()=>catalog(id??undefined),'kmTeal')
 }
 function celebrate(step,id=null){
   switchTo(Math.floor(step/3),step);explore();
   focus(0,area?(area===3?-10:-8.65):1.8,0,area===3?.49:area?.51:.78,false);
   hint('★ '+step*4+'しゅるい　'+eventsList[step]+'！',step%3===0?'ここにも 12こ おけるよ！':progress());
   burst({x:canvas.clientWidth*.5,y:canvas.clientHeight*.44});
   if(id!==null)dock.prepend(but(nameOf(id)+'を おく',()=>positionGift(id),'kmGo'))
 }
 function exchange(id){
   reset('case');popup.hidden=false;popup.classList.add('kmSwap');
   hint(nameOf(id)+' と いれかえる？','えらんだ ものは ずかんに しまうよ');
   for(const {id:old,x,z} of installations){
     const b=document.createElement('button');b.className='kmTile';b.dataset.swap=old;
     b.append(portraitOf(old,true),nameOf(old));popup.append(b);
     b.onclick=()=>{
       const first=!state().actions.includes(id%12);
       if(!api.placeGift(id,x,z,area,old))return hint('きろく できなかったよ');
       rebuild();visitRide(id,first)
     }
   }
   if(!installations.length){popup.hidden=true;hint('あいた ばしょが ないよ','にわの 木を すこし へらしてね')}
   but('ずかん',()=>catalog(id));if(unlocked())but('ほかの マップ',()=>atlas(id),'kmTeal')
 }

 const popup=document.createElement('div');popup.className='kmCase';popup.hidden=true;root.append(popup);
 const thumbnails=new Map();
 // 思い出。道具・熟語とは別に、保存するのは出演者と撮影の瞬間だけ。
 const moments=window.kanjiMoments(T,actors,park);
 const snapshots=()=>moments.records(api.photos(),chars,state().ids);
 let film=null,albumPage=0,activityAt=0,targets=[],sparkPair=null;
 const cameraButton=document.createElement('button');
 cameraButton.className='kmCamera';cameraButton.hidden=true;root.append(cameraButton);
 const sparkle=document.createElement('span');sparkle.className='kmPair';sparkle.hidden=true;sparkle.textContent='✦  ✦';root.append(sparkle);
 function ready(r,ride=null){
   if(chars.length<r.n||ride!==null&&!r.pair.length)return null;
   return moments.pairAt(r,state().plots,area,ride)
 }
 function disposeFilm(){
   if(film){releaseSet(film);film=null}
   targets=[];cameraButton.onclick=null;
   cameraButton.hidden=sparkle.hidden=true;sparkPair=null;root.classList.remove('kmShooting')
 }
 function offerPhoto(ride=null){
   const taken=snapshots(),available=moments.book.filter(r=>!taken.has(r.id)&&ready(r,ride));
   const next=available.find(r=>r.id===api.photoPin?.())||available.find(r=>r.pair.length)||available[0];
   if(!next&&(ride!==null||phase==='done'))return;
   cameraButton.hidden=false;cameraButton.classList.toggle('lit',!!next);
   cameraButton.textContent=next?'とれるよ！':'おもいで';
   cameraButton.setAttribute('aria-label',next?'おもいでを とる':'おもいで ずかん');
   cameraButton.onclick=()=>next?shoot(next):photoBook();
   sparkPair=null;sparkle.hidden=true;
   if(next?.pair.length){
     const pair=ready(next,ride);
     sparkPair=installations.filter(o=>pair.includes(o.id))
   }
 }
 // A calm stroll, naps, and a little chase. Saved positions always stay put.
 function planStroll(){
   activityAt=time;
   const homes=api.homes();let runners=0;
   const free=cast.slice(0,Math.max(0,Math.min(area?4:12,cast.length-installations.length)));
   targets=free.map(({m,x,z,c},i)=>{
     // The central school path is for unassigned residents. A placed friend keeps its own spot.
     if(!area&&!homes[c]&&runners<3){
       const j=runners++;
       return {m,x:0,z:2.77,i,runner:j}
     }
     const r=.54+i%3*.11,angle=i*2.4;
     let dx=r*Math.cos(angle),dz=r*Math.sin(angle);
     if(!valid(x+dx,z+dz)||!valid(x-dx,z-dz)){dx=0;dz=0}
     return {m,x,z,dx,dz,i}
   })
 }
 function villageLife(){
   if(sparkPair?.length===2){
     const [a,b]=sparkPair,p=project(new T.Vector3((a.x+b.x)/2,2.8,(a.z+b.z)/2));
     sparkle.hidden=p.depth>1||p.x<32||p.x>canvas.clientWidth-32||p.y<143||p.y>canvas.clientHeight-100;
     sparkle.style.left=p.x+'px';sparkle.style.top=p.y+'px'
   }
   if(phase!=='free'||drag||!targets.length)return;
   const t=time-activityAt;
   for(const {m,x,z,dx,dz,i,runner} of targets){
     if(runner!==undefined){
       const face=m.children[0];
       const u=reduce?0:t%18,rest=Math.min(1,Math.max(0,Math.min(u-11,18-u)));
       const a=(reduce?0:Math.floor(t/18)*11+Math.min(11,u))*1.23+runner*2.094;
       const px=1.66*Math.sin(a+.4),pz=z+1.06*Math.cos(a+.4);
       if(valid(px,pz))m.position.set(px,0,pz);
       face.scale.setScalar(1.52);
       if(!reduce){
         face.position.y=.98+.38*Math.abs(Math.sin(t*4-runner))*(1-rest)-rest*.24;
         face.material.rotation=-.21*Math.cos(a)*(1-rest)+rest*1.24
       }
       continue
     }
     if(reduce)continue;
     const u=(t+i*3)%15,f=m.children[0];
     if(u<9){
       const a=Math.sin(u*Math.PI/9)*Math.sin(u*1.86);
       m.position.set(x+dx*a,0,z+dz*a);f.position.y+=.17*Math.abs(Math.sin(u*4.8));f.material.rotation+=.13*Math.sin(u*4.8)
     }else{
       m.position.set(x,0,z);
       const nap=Math.min(1,u-9,15-u);
       f.material.rotation=nap*1.23;f.position.y=.84-nap*(.23+.055*Math.cos(t*3))
     }
   }
 }
 function releaseSet(p){p.dispose();free(p.scene)}
 function framePhoto(entry){
   const p=moments.diorama(entry),img=document.createElement('canvas');
   const w=152,h=110,d=renderer.getPixelRatio();
   img.width=228;img.height=165;
   p.tick(entry.at,w/h);renderer.setViewport(0,0,w,h);renderer.render(p.scene,p.cam);
   const sw=Math.floor(w*d),sh=Math.floor(h*d);
   img.getContext('2d').drawImage(canvas,0,canvas.height-sh,sw,sh,0,0,img.width,img.height);
   renderer.setViewport(0,0,canvas.clientWidth,canvas.clientHeight);releaseSet(p);
   return img
 }
 function photoName(id,series=false){return (series?park.series[Math.floor(id/12)]+'の ':'')+nameOf(id)}
 function photoBook(page=albumPage){
   const taken=snapshots(),count=state().stage>=35||[...taken.keys()].some(id=>id>=12)?4:3;
   reset('case');albumPage=(page+count)%count;
   const special=albumPage===3,number=[...taken.keys()].filter(k=>(k>=12)===special).length;
   popup.classList.add('kmAlbum');popup.hidden=false;
   const label=special?'おまけの 写真　'+number+' / 4':'おもいで ずかん　'+number+' / 12';
   const won=special?number===4:number===12;
   hint(label,won?(special?'★ ４まい そろった！':'ぜんぶ そろった！　村の 写真家'):moments.pages[albumPage]+'　'+(albumPage+1)+' / '+count);
   for(const r of moments.book.slice(albumPage*4,albumPage*4+4)){
     const item=document.createElement('button'),entry=taken.get(r.id),ok=ready(r);
     item.className='kmPrint';item.dataset.moment=r.id;
     const label=document.createElement('span');label.textContent=entry?r.title:ok?'とれるよ！':'？？？';
     if(entry)item.append(framePhoto(entry));
     else{
       const clue=document.createElement('small');clue.textContent=chars.length<r.n?'村人 '+r.n+'人から':r.clue;
       item.classList.add(ok?'found':'secret');item.append(clue)
     }
     if(!entry&&api.photoPin?.()===r.id)label.textContent='★ '+(ok?'とれるよ！':'ねらい中');
     item.append(label);item.onclick=()=>entry||ok?shoot(r,entry):photoHint(r);
     popup.append(item)
   }
   but('‹',()=>photoBook(albumPage-1),'kmPage').ariaLabel='まえの おもいで';
   but('村を みる',explore,'kmTeal');but('›',()=>photoBook(albumPage+1),'kmPage').ariaLabel='つぎの おもいで';
   nextBattle()
 }
 function photoHint(r){
   const all=state();
   reset('case');popup.hidden=false;popup.classList.add('kmAlbum','kmClue');
   const heading=document.createElement('div');heading.className='kmHeading';
   const other=moments.pairAt(r,all.plots,null);
   if(chars.length<r.n){
     hint(r.clue,'村人が '+r.n+'人に なると とれるよ');
     heading.textContent='あと '+(r.n-chars.length)+'人！　村の おてつだいを しよう';popup.append(heading);
     if(api.next())but('おてつだい',()=>{if(area)switchTo(0);begin()},'kmTeal')
   }else if(other){
     const target=all.plots.find(p=>p[0]===other[0])[3];
     hint(r.clue,'ほかの マップで みつけたよ！');heading.textContent=regions[target];popup.append(heading);
     but('見に いく',()=>{switchTo(target);explore();shoot(r)},'kmGo')
   }else{
     hint(r.clue,'この ふたつを となりに おこう');
     for(let k=0;k<2;k++){
       const here=all.plots.find(p=>p[3]===area&&moments.fits(r,k,p[0]));
       const have=here?.[0]??all.ids.find(id=>moments.fits(r,k,id)),id=have??r.pair[k];
       const b=document.createElement('button');b.className='kmTile';b.append(portraitOf(id,have!==undefined),photoName(id,r.id>=9));
       const tag=document.createElement('small');tag.textContent=have===undefined?'ずかんへ':here?'いどう':'ここに おく';
       b.append(tag);b.onclick=()=>{if(have===undefined)return catalog(id);positionGift(id,r)};
       popup.append(b)
     }
   }
   but('おもいで',()=>photoBook());but('村を みる',explore);
   if(api.pinPhoto&&!snapshots().has(r.id)){
     const pinned=api.photoPin()===r.id;
     but(pinned?'★ めじるしを はずす':'☆ この１まいを ねらう',()=>{
       if(api.pinPhoto(r.id))photoHint(r);
       else hint('きろく できなかったよ','もういちど ためしてね')
     },pinned?'kmTeal':'kmGold')
   }
 }
 function pinnedPhoto(r){
   albumPage=Math.floor(r.id/4);
   if(snapshots().has(r.id))return photoBook();
   if(chars.length>=r.n){
     const pair=moments.pairAt(r,state().plots,null);
     if(pair?.length)switchTo(state().plots.find(p=>p[0]===pair[0])[3])
   }
   if(ready(r))shoot(r);
   else photoHint(r)
 }
 function shoot(r,entry=null){
   const pair=entry?.rides||ready(r,phase==='ride'?rideId:null);
   if(!pair)return photoBook();
   reset('photo');root.classList.add('kmShooting');albumPage=Math.floor(r.id/4);
   const data=entry||{id:r.id,rides:pair,who:cast.slice(0,r.n).map(c=>c.c).join(''),at:0};
   film=moments.diorama(data);film.start=time;film.at=entry?.at??1.15;
   const names=[...data.who].join('・');
   hint(r.title,entry?names+' の おもいで':names+' を とってみよう！');
   if(!entry){
     const shutter=but('パシャ！',()=>{
       if(!film||snapshots().has(r.id))return;
       data.at=film.now??film.at;
       const saved=[...snapshots().values(),data];
       if(!api.savePhotos(saved))return hint('きろく できなかったよ','もういちど パシャ！');
       shutter.remove();film.pause=data.at;
       const extra=r.id>=12,number=saved.filter(a=>(a.id>=12)===extra).length;
       const complete=saved.filter(a=>Math.floor(a.id/4)===albumPage).length===4;
       hint(!extra&&number===12?'★ ぜんぶ そろった！':complete?'★ このページが そろった！':'★ '+r.title+' を とったよ！',
         extra?'おまけの 写真　'+number+' / 4':'おもいで　'+number+' / 12');
       if(!reduce)burst({x:canvas.clientWidth/2,y:canvas.clientHeight*.46})
     },'kmGo kmShutter');
     shutter.dataset.shot=r.id
   }
   but('おもいで',()=>photoBook());but('村を みる',explore,'kmTeal');nextBattle()
 }
 function runFilm(){
   camera();
   film.now=film.pause??(film.at+(reduce?0:time-film.start));
   film.tick(film.now,canvas.clientWidth/canvas.clientHeight);renderer.render(film.scene,film.cam)
 }
 function neighborSpot(id,r){
   const k=moments.fits(r,0,id)?1:0;
   for(const a of installations)if(moments.fits(r,k,a.id)){
     for(const gap of [4.15,5.5])for(let i=0;i<16;i++){
       const x=a.x+gap*Math.cos(i*Math.PI/8),z=a.z+gap*Math.sin(i*Math.PI/8);
       if(canPlace(x,z))return {x,z}
     }
   }
 }

 function restorePark(){
   disposeFilm();
   popup.hidden=true;popup.className='kmCase';popup.replaceChildren();root.classList.remove('kmShowcase');
   if(preview){free(preview);preview=null}
   if(promo){promo.scene.background?.dispose();free(promo.scene);promo=null}
   for(const {m,x,z} of cast){m.position.set(x,0,z);m.children[0].scale.setScalar(1.19);m.children[1].visible=true}
   rideId=null;placing=null
 }
 function install(){
   installations=state().plots.filter(p=>p[3]===area).map(([id,x,z])=>{
     const obj=park.piece(id);obj.position.set(x,0,z);land.add(obj);return {id,x,z,obj}
   })
 }
 function playPark(){
   const playing=phase==='free'||phase==='ride';
   let i=0;
   for(let j=installations.length-1;j>=0;j--){
     const {id,x,z,obj}=installations[j];
     obj.visible=!show&&!mission()&&phase!=='done'&&id!==placing;
     if(!obj.visible)continue;
     const t=reduce ? .7 : time+j*.74;obj.userData.motion(t);
     if(!playing||i>=cast.length)continue;
     const {m}=cast[cast.length-1-i++],face=m.children[0];m.visible=true;
     const [dx,y,dz,tilt,s=1]=obj.userData.seat(t);
     m.position.set(x+dx,y-.84+.28,z+dz);m.children[1].visible=false;
     face.position.y=.84;face.scale.setScalar(1.18*s);face.material.rotation=tilt
   }
   if(preview){
     const point=floor({x:canvas.clientWidth*.5,y:canvas.clientHeight*.55});
     if(point){
       preview.position.set(point.x,0,point.z);preview.visible=canPlace(point.x,point.z);
       ring.visible=true;ring.position.set(point.x,.22,point.z);ring.material.color.set(preview.visible?0xffcd18:0xe43222);
       preview.userData.motion(reduce?0:time)
     }
   }
 }
 function canPlace(x,z){
   if(area)return valid(x,z)&&!installations.some(p=>p.id!==placing&&Math.hypot(x-p.x,z-p.z)<3.55);
   if(Math.abs(x)>15.3||Math.abs(z)>15.3||z< -9.8||Math.abs(x-8)<2.76)return false;
   if(Math.abs(x)<4.7&&z<5.65||Math.abs(x+6)<3.7&&Math.abs(z-6.4)<3.05)return false;
   if(Math.abs(x)>9&&z<4.65||Math.abs(x)<10&&z<1.65)return false;
   if(installations.some(p=>p.id!==placing&&Math.hypot(x-p.x,z-p.z)<3.55))return false;
   if(api.garden().some(([,u,v])=>Math.hypot(x-u,z-v)<2.28))return false;
   if(Object.values(api.homes()).some(p=>Array.isArray(p)&&Math.hypot(x-p[0],z-p[1])<2))return false;
   return valid(x,z)
 }
 function autoSpot(){
   if(vacancy&&vacancy.area===area&&canPlace(vacancy.x,vacancy.z))return vacancy;
   if(area){
     for(const z of [0,-4,4])for(const x of [2,-2,6,-6])if(canPlace(x,z))return {x,z};
     for(let z=-4.8;z<=5;z+=.4)for(let x=-6.6;x<=6.6;x+=.4)if(canPlace(x,z))return {x,z};
     return null
   }
   for(const z of [8,12,5,15.25])for(const x of [3.25,-.65,-4.55,-8.45,-12.35,11.25,15.1])if(canPlace(x,z))return {x,z};
   for(let z=15;z>1;z-=.65)for(let x=-15;x<15;x+=.65)if(canPlace(x,z))return {x,z};
   return null
 }
 function centerRide(x,z,id){
   const tall=[3,7,9,11].includes(id%12),short=canvas.clientHeight<655;
   const zoom=tall?(short ? .9 : 1.07):(short?1.18:1.41);
   focus(x,z-(tall?2.22:1.55),0,zoom,!reduce)
 }
 function positionGift(id,preferred=null){
   reset('build');placing=id;
   const saved=installations.find(p=>p.id===id),p=(preferred&&neighborSpot(id,preferred))||saved||autoSpot();
   if(!p||(!saved&&installations.length>=12)){
     return exchange(id)
   }
   preview=park.piece(id);scene.add(preview);
   focus(p.x,p.z,0,.86,false);
   // Anchor the model under the target, not under the bottom controls.
   shift(new T.Vector3(p.x,0,p.z),{x:canvas.clientWidth*.5,y:canvas.clientHeight*.55});
   hint(nameOf(id)+' を どこに おく？','うしろの 地図を うごかして ばしょを きめよう');
   but('やめる',()=>catalog(id));but('ここに おく',()=>{
     const pick=floor({x:canvas.clientWidth*.5,y:canvas.clientHeight*.55});
     if(!pick)return;
     const {x,z}=pick;
     if(!canPlace(x,z)){hint('あいた 草はらを さがそう','「おすすめ」で あき地へ いけるよ');return}
     const first=!state().actions.includes(id%12);
     if(!api.placeGift(id,x,z,area))return hint('きろく できなかったよ');
     rebuild();visitRide(id,first)
   },'kmGo');
   if(!saved&&installations.length)but('いれかえ',()=>exchange(id));
   if(unlocked())but('ほかの マップ',()=>atlas(id));
   but('おすすめ',()=>{const p=autoSpot();if(p){focus(p.x,p.z,0,.86,false);shift(new T.Vector3(p.x,0,p.z),{x:canvas.clientWidth*.5,y:canvas.clientHeight*.55})}})
 }
 function visitRide(id,first=false){
   reset('ride');rideId=id;el('#kmLook').textContent='あそびへ';
   const p=installations.find(u=>u.id===id);
   if(!p)return explore();
   installations.splice(installations.indexOf(p),1);installations.push(p);offerPhoto(id);
   centerRide(p.x,p.z,id);
   hint((first?'★ はっけん！ ':'')+park.acts[id%12],nameOf(id)+'　あそび '+state().actions.length+' / 12');
   if(first)burst({x:canvas.clientWidth/2,y:canvas.clientHeight*.47});
   but('ずかん',()=>catalog(id));but('村を みる',explore,'kmTeal');giftButton();nextBattle()
 }
 function nextBattle(){if(opts.next)but(opts.next,opts.advance,'kmGo')}
 function giftButton(){
   const {boxes,saved,nextGate,ids}=state();
   if(boxes)but('たからばこ ×'+boxes,openChest,'kmGold');
   else if(saved&&phase!=='case')but(nextGate+'面で '+Math.min(saved,4-ids.length%4)+'箱・くわしく',()=>atlas())
 }
 function stage(id){
   const s=new T.Scene(),model=park.piece(id),key=new T.DirectionalLight(0xfff2d9,2.35);
   key.position.set(3,6,5);s.add(new T.HemisphereLight(0xfffaff,0xffe0cd,2.05),key,model);
   const cam=new T.OrthographicCamera(-2,2,2,-2,.1,50);
   const mid=model.userData.height*.48;cam.position.set(0,mid+3.7,11);cam.lookAt(0,mid,0);
   return {scene:s,cam,model,id}
 }
 function portraitOf(id,have){
   const key=have?id:id+36;
   if(!thumbnails.has(key)){
     const p=stage(id),m=p.model;
     m.rotation.y=-.28;m.userData.motion(.2);
     const half=Math.max(1.86,m.userData.height*.58);
     Object.assign(p.cam,{left:-half,right:half,top:half,bottom:-half});p.cam.updateProjectionMatrix();
     if(!have)p.scene.overrideMaterial=new T.MeshBasicMaterial({color:0x536977});
     renderer.setClearColor(have?0xfff4d8:0xe3ebe2);renderer.setViewport(0,0,160,160);renderer.render(p.scene,p.cam);
     const icon=document.createElement('canvas');icon.width=icon.height=144;
     const w=Math.round(160*renderer.getPixelRatio());icon.getContext('2d').drawImage(canvas,0,canvas.height-w,w,w,0,0,144,144);
     renderer.setViewport(0,0,canvas.clientWidth,canvas.clientHeight);p.scene.overrideMaterial?.dispose();free(p.scene);thumbnails.set(key,icon)
   }
   const im=document.createElement('canvas');im.width=im.height=144;im.getContext('2d').drawImage(thumbnails.get(key),0,0);return im
 }
 function rewardStage(id){
   if(promo)free(promo.scene);
   promo=stage(id);
   const bg=document.createElement('canvas');bg.width=bg.height=512;
   const ctx=bg.getContext('2d'),grad=ctx.createRadialGradient(256,256,10,256,256,290);
   grad.addColorStop(0,'#ffffde');grad.addColorStop(.45,'#ffd269');grad.addColorStop(.8,'#ef7229');grad.addColorStop(1,'#a73827');
   ctx.fillStyle=grad;ctx.fillRect(0,0,512,512);ctx.fillStyle='#fff7b734';
   for(let i=0;i<24;i++){ctx.translate(256,256);ctx.rotate(Math.PI/12);ctx.translate(-256,-256);ctx.beginPath();ctx.moveTo(256,256);ctx.lineTo(228,-170);ctx.lineTo(283,-170);ctx.fill()}
   const map=new T.CanvasTexture(bg);map.colorSpace=T.SRGBColorSpace;promo.scene.background=map
 }
 // A visit from the chest card never spends a box before the player opens it.
 function chestLobby(){
   const {boxes,ids}=state();
   reset('sealed');root.classList.add('kmShowcase');rewardStage(-1);boxTime=time;
   hint('たからばこ ×'+boxes, 'あと '+(4-ids.length%4)+'こで '+eventsList[Math.floor(ids.length/4)+1]+'！');
   but('１つ あける！',openChest,'kmGold');
   const pending=api.pending();
   if(pending&&chars.length)but('「'+pending+'」の しごと',()=>begin(),'kmTeal');
   but('村を みる',explore);nextBattle()
 }
 // The large chest is also a touch target. Tapping the sky cannot spend it.
 canvas.addEventListener('click',event=>{
   if(phase!=='sealed'||!promo)return;
   const r=canvas.getBoundingClientRect();
   ray.setFromCamera({x:2*(event.clientX-r.left)/r.width-1,y:1-2*(event.clientY-r.top)/r.height},promo.cam);
   if(ray.intersectObject(promo.model,true).length)openChest()
 },{signal:events.signal});
 function openChest(){
   if(phase==='gift'&&promo?.id===-1)return;
   const id=api.openGift();if(id===null)return hint('たからばこを ひらけなかったよ');
   reset('gift');if(earned()!==level){level=earned();rebuild()}boxTime=time;root.classList.add('kmShowcase');
   hint('たからばこ','なにが でるかな？');rewardStage(-1);promo.prize=id
 }
 function renderPrize(){
   const t=phase==='sealed'?0:reduce?2:time-boxTime;
   if(t>=1.1&&promo.id===-1){
     const id=promo.prize;promo.scene.background.dispose();rewardStage(id);
     const {ids,boxes}=state(),count=ids.length;
     hint('★'.repeat(park.rank[id%12])+'　'+nameOf(id)+'！',(count===36?'ぜんぶ そろった！':count%4===0?'４つ そろった！':park.series[Math.floor(id/12)])+'　'+count+' / 36');
     burst({x:canvas.clientWidth*.5,y:canvas.clientHeight*.52});
     if(count%4===0)but(eventsList[count/4]+'へ',()=>celebrate(count/4,id),'kmGold');
     but('村に おく',()=>positionGift(id),'kmGo');but('ずかん',()=>catalog(id),'kmTeal');but('あとで',explore);
     if(boxes)giftButton();nextBattle()
   }
   const {model:m,cam:c,id}=promo,small=id===-1;
   const half=(small?1.86:Math.max(2.2,m.userData.height*.66))/Math.min(1,canvas.clientWidth/canvas.clientHeight*1.17);
   const w=half*canvas.clientWidth/canvas.clientHeight;
   Object.assign(c,{left:-w,right:w,top:half,bottom:-half});c.updateProjectionMatrix();
   m.userData.motion(reduce?0:phase==='sealed'?time-boxTime:t,Math.min(1,Math.max(0,(t-.47)*2.45)));
   if(!small){m.rotation.y=reduce?-.3:-.28+.38*Math.sin(t*1.52);m.scale.setScalar(reduce?1:Math.min(1,.24+(t-1.1)*3))}
   renderer.render(promo.scene,c)
 }

 function catalog(id){
   reset('case');
   const latest=state(),recent=latest.ids.slice(-1)[0];
   const waiting=latest.ids.slice().reverse().find(i=>!latest.plots.some(p=>p[0]===i));
   if(id===undefined)id=waiting??recent;
   if(Number.isInteger(id))pageNo=Math.floor(id/4);
   const {ids,plots,boxes,actions,residents}=state(),n=ids.length,base=pageNo*4;
   const from=latest.gates[pageNo];
   hint('村の ずかん　'+n+' / 36',from>latest.stage&&base>=n?gateName(from)+'で ひらくよ':progress());
   popup.hidden=false;
   const heading=document.createElement('div');heading.className='kmHeading';heading.textContent=(ids.filter(i=>i>=base&&i<base+4).length===4?'✓ ':'')+park.series[Math.floor(base/12)]+'　'+['こうえん','ひろば','ゆうえんち'][pageNo%3]+'　'+(pageNo+1)+' / 9';
   popup.append(heading);
   for(let i=base;i<base+4;i++){
     const have=ids.includes(i),placed=plots.find(p=>p[0]===i);
     const item=document.createElement('button');item.className='kmTile';item.disabled=!have;item.dataset.item=i;
     const title=document.createElement('span');title.textContent=have?nameOf(i):'？？？';
     const mark=document.createElement('small');mark.textContent=have?(placed?regions[placed[3]]:actions.includes(i%12)?park.acts[i%12]:'あそび ？'):from>latest.stage?from+'面から':'★'.repeat(park.rank[i%12]);
     item.append(portraitOf(i,have),title,mark);popup.append(item);
     if(i===recent||i===waiting){const tag=document.createElement('b');tag.textContent=i===recent?'さいしん':'まだ おいてない';item.append(tag)}
     item.onclick=()=>{if(!placed)return positionGift(i);switchTo(placed[3]);reset('detail');hint(nameOf(i),park.acts[i%12]);
       const p=plots.find(u=>u[0]===i);centerRide(p[1],p[2],i);
       but('あそぶ',()=>visitRide(i),'kmTeal');but('いどう',()=>positionGift(i));
       but('しまう',()=>{if(api.placeGift(i,null)){vacancy={area,x:p[1],z:p[2]};rebuild();catalog(i)}else hint('きろく できなかったよ')});
       but('ずかん',()=>catalog(i))
     }
   }
   const score=document.createElement('div');score.className='kmHeading';score.textContent='村人 '+chars.length+'/'+residents+'　あそび '+actions.length+'/12';popup.append(score);
   const turn=d=>{pageNo=(pageNo+d+9)%9;catalog(null)};
   but('‹',()=>turn(-1),'kmPage').ariaLabel='まえの ページ';but('村を みる',explore,'kmTeal');but('›',()=>turn(1),'kmPage').ariaLabel='つぎの ページ';
   if(recent!==undefined&&Math.floor(recent/4)!==pageNo)but('さいしん',()=>catalog(recent));
   but('おもいで',()=>photoBook(),'kmTeal');if(boxes)giftButton();nextBattle()
 }
 function rebuild(fresh){
   renderer.shadowMap.needsUpdate=true;
   if(land)free(land);
   chars=api.chars();land=new T.Group();scene.add(land);world=window.kanjiLand(T,land,chars,api.garden(),api.album(),area,level,district||api.scenery());
   const board=document.createElement('canvas');board.width=256;board.height=96;
   const ctx=board.getContext('2d');ctx.fillStyle=chars.includes('一')?'#ffedb3':'#d7d0bf';ctx.fillRect(0,0,256,96);
   ctx.fillStyle='#4b301b';ctx.font='900 82px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(chars.includes('一')?'一年':'□年',128,52);
   const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
   const plate=new T.Mesh(new T.PlaneGeometry(1.14,.46),new T.MeshBasicMaterial({map:tex}));
   plate.position.set(0,2.19,-1.93);land.add(plate);land.userData.sign=plate;
   el('.kmCount').textContent='村人 '+chars.length+'人　力 '+opts.power();
   if(district?.area)installations=[];else install();cast=[];
   const homes=api.homes();
   const shown=[...new Set([fresh,...Object.keys(homes).reverse(),'一','木','花','水',...[...chars].reverse()])].filter(c=>c&&chars.includes(c)).slice(0,12);
   shown.forEach((c,i)=>{
     const m=actors.mon(c),home=homes[c];
     const [x,z]=district?.area?[[0,1.21],[-2.86,1.22],[2.86,1.22],[0,2.6]][i%4]:area?[(i%2?1:-1)*(1.3+2.48*Math.floor(i%6/2)),-5.98+Math.floor(i/6)*12]:ground(...(Array.isArray(home)&&home.length===2&&home.every(Number.isFinite)?home:points[c]||[Math.sin(i*4)*5,2+Math.cos(i*4)*4]));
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
   if(!animate){tween=null;center.set(x,0,z);heading=yaw;scale=zoom;camera();return}
   tween={from:center.clone(),to:new T.Vector3(x,0,z),angle:heading,turn:Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading)),old:scale,zoom,at:performance.now()}
 }
 function target(animate=true){
   const [x,z]=spot;if(phase==='word')return focus(x,z+.95,0,1,animate);const code=task.snack?'':task.char;
   if(code&&'駅電'.includes(code))focus(x-1,z-.4,1.02,1,animate);
   else if(code==='山')focus(9,-7,-.65,.8,animate);
   else focus(x,z+.85,0,1,animate)
 }
 function overview(){focus(0,0,0,.46)}
 el('#kmLook').onclick=()=>{if(rideId!==null){const p=installations.find(u=>u.id===rideId);centerRide(p.x,p.z,p.id)}else if(show){const [x,z]=venues[show]||[0,3.1];focus(x,z,showAngle())}else if(mission())target();else if(scale>.62)overview();else focus(0,1)};
 const lens=el('.kmLens').children;
 lens[0].onclick=()=>focus(center.x,center.z,heading,Math.min(1.85,scale*1.35));
 lens[1].onclick=()=>focus(center.x,center.z,heading,Math.max(.4,scale/1.35));
 function abandon(){
   drag=null;pair=null;ghost.hidden=true;ring.material.color.set(0xffeb43);if(!mission())ring.visible=false;beacon.classList.remove('hit');contacts.clear()
 }
 function reset(mode){
   note.classList.remove('kmStones');tween=null;restorePark();endShow();abandon();phase=mode;selected='';dock.replaceChildren();beacon.hidden=true;ring.visible=false;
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
 // While a friend is walking the touch target follows the visible sprite.
 function distanceToFriend(o,v){
   const p=phase==='free'?o.m.position:o;
   return Math.hypot(p.x-v.x,p.z-v.z)
 }
 function available(c,v){
   return valid(v.x,v.z)&&!installations.some(o=>Math.hypot(o.x-v.x,o.z-v.z)<1.9)&&!cast.some(m=>m.c!==c&&distanceToFriend(m,v)<.85)
 }
 function nearby(c,v){
   const seen=new Set(api.album()),words=api.puzzles().filter(r=>r.w.includes(c)&&!seen.has(r.w));
   const neighbors=cast.filter(m=>m.c!==c).sort((a,b)=>distanceToFriend(a,v)-distanceToFriend(b,v));
   for(const m of neighbors){
     if(distanceToFriend(m,v)>2.6)break;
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
   const reward=state();
   hint((fresh?'★ ':'')+show+'（'+r.y+'）　'+label,r.mean+(fresh&&reward.saved&&api.album().length<=36?'　★ 次の箱に 保管！':''));
   if(fresh)burst({x:canvas.clientWidth/2,y:canvas.clientHeight*.55});
   giftButton();nextBattle();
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
   const goal=opts.intent==='stone'&&api.stoneGoal();
   hint(task.request,goal?.left&&!task.snack?'◆ 石板 '+goal.count+'/'+goal.total+'　あと '+goal.left+'人'+(goal.flag?' ＋ '+goal.flag+'の はた':''):'ひかる ばしょを タップ！');
   giftButton();but('村を みる',explore);but('おてつだい',choose,'kmTeal');
   if(chars)but('村の しごと',()=>openDesk())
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
 function seeStones(goal){
   // The book can send a player to another district. Keep the desk active for that link.
   if(!goal.done)openDesk(goal.area);
   window.Kizuna.stones(goal.area??0)
 }
 function celebrateStones(before,goal){
   const gain=goal.count-before.count;
   const title='石板 ＋'+gain+'　'+goal.count+'/'+goal.total;
   hint(title,goal.done?'★ ぜんぶ そろった！ ★':task.word+'（'+task.reading+'）');
   note.classList.add('kmStones');
   const band=document.createElement('div');band.setAttribute('aria-hidden','true');
   for(let i=0;i<goal.total;i++){
     const tile=document.createElement('i');
     if(i<goal.count)tile.className='lit';
     if(i>=before.count&&i<goal.count){
       tile.classList.add('fresh');tile.style.animationDelay=(i-before.count)*.11+'s'
     }
     band.append(tile)
   }
   note.append(band)
 }
 function finish(){
   const before=api.stoneGoal();
   if(!opts.join(task))return hint('きろく できなかったよ','もういちど ためしてね');
   reset('done');rebuild(task.char);start=time;target();offerPhoto();
   burst(project(mark()));
   const goal=api.stoneGoal(),won=goal&&before&&goal.count>before.count;
   const pending=api.pending?.(),retained=pending&&!chars.includes(pending);
   const flag=goal&&!goal.done&&!goal.left&&goal.flag;
   if(won)celebrateStones(before,goal);
   else hint(task.result,task.word+'（'+task.reading+'）'+(retained?'　つぎは「'+pending+'」！':state().boxes?'　★ たからばこ！':''));
   if(won&&window.Kizuna?.stones)but('◆ 石板を みる',()=>seeStones(goal),'kmTeal');
   else if(flag)but('⚑ '+flag+'の はたへ',()=>openDesk(goal.area),'kmTeal');
   else if(retained)but('「'+pending+'」の しごと',()=>begin(),'kmTeal');
   if(opts.next)but(opts.next,opts.advance,'kmGo').id='kmNext';
   else if(!retained&&api.next())but('つぎの おてつだい',()=>begin(),'kmGo');
   giftButton();but('村を みる',explore);
   if(!won&&!flag&&!retained){puzzleButton();but('村の しごと',()=>openDesk())}
 }
 function explore(){
   reset('free');
   hint(regions[area]+'　'+installations.length+' / 12',state().ids.length?progress():'１本で うごかす ・ ２本で ひろげる、まわす');
   planStroll();offerPhoto();
   giftButton();but('ずかん',()=>catalog());
   but('マップ',()=>atlas(),'kmTeal');
   if(area){but('村へ もどる',()=>{switchTo(0);explore()});nextBattle();return}
   but('村の しごと',()=>openDesk(),'kmTeal');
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
   rebuild(c);if(phase==='free'){planStroll();offerPhoto()}hint('「'+c+'」を おいたよ！','なかまは ここで くらすよ')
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
   const limit=area?9:16;center.x=clamp(center.x+anchor.x-v.x,-limit,limit);center.z=clamp(center.z+anchor.z-v.z,-limit,limit);
   camera()
 }
 root.onpointerdown=e=>{
   const card=e.target.closest('[data-c]');
   if((!card&&e.target!==canvas)||e.button!==0||contacts.size>=2)return;
   if(promo||phase==='case'||phase==='photo')return;
   if(!card)tween=null;
   const p=pos(e);contacts.set(e.pointerId,p);if(e.isTrusted)root.setPointerCapture(e.pointerId);
   if(contacts.size===2){
     const g=pinch();pair={...g,scale,heading,anchor:floor(g.mid)};drag=null;ghost.hidden=true;if(!mission())ring.visible=false;beacon.classList.remove('hit');return
   }
   const c=card?.dataset.c||(!area&&resident(p));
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
   if(d.c){
     if(!d.moved&&phase==='free'){
       const index=cast.slice().reverse().findIndex(o=>o.c===d.c);
       if(index>=0&&index<installations.length)return visitRide(installations[installations.length-1-index].id)
     }
     if(d.moved)deliver(d.c,p);else select(d.c);return
   }
   if(d.moved)return;
   if(phase==='free'&&!selected){
     const v=floor(p),ride=v&&installations.find(o=>Math.hypot(o.x-v.x,o.z-v.z)<1.8);
     if(ride)visitRide(ride.id)
   }else if(phase==='invite'&&near(p))choose();
   else if(selected)deliver(selected,p);
   else if(phase==='plant'){
     const v=floor(p);
     if(!v||!valid(v.x,v.z)||installations.some(o=>Math.hypot(o.x-v.x,o.z-v.z)<2.28))return hint('あいた じめんを えらぼう');
     if(api.garden().length>=40)return hint('にわは いっぱい！');
     if(!api.plant([seed,v.x,v.z]))return hint('もうすこし はなしてね');
     rebuild();garden()
   }
 };
 root.onlostpointercapture=root.onpointercancel=e=>{if(contacts.has(e.pointerId)){abandon();if(!mission())ring.visible=false}};
 listen('blur',abandon);
 canvas.onwheel=e=>{e.preventDefault();if(film)return;tween=null;const p=pos(e),anchor=floor(p);scale=clamp(scale*Math.exp(-e.deltaY*.001),.4,1.85);camera();shift(anchor,p)};
 // Keep the mission hint intact and let the very first touch operate the map.
 let welcomePending=api.welcomeDue?.();
 function welcome(){
   welcomePending=false;
   const card=document.createElement('div');
   card.className='kmNote kmWelcome';card.setAttribute('role','status');
   card.innerHTML='<b>村が 大きくなったよ！</b><small></small>';
   card.lastChild.textContent=chars?'おかえり！　村の なかま '+[...chars].length+'人が まってたよ':'おかえり！　ゆびで 村を みわたそう';
   note.before(card);
   const timer=setTimeout(hide,3400);
   function hide(){clearTimeout(timer);card.remove();root.removeEventListener('pointerdown',hide,true)}
   root.addEventListener('pointerdown',hide,{once:true,capture:true,signal:events.signal});
   events.signal.addEventListener('abort',hide,{once:true});
   api.rememberWelcome()
 }
 function render(now){
   if(disposed)return;
   const dt=Math.min(.08,(now-last)/1000);last=now;time+=dt;
   if(film){runFilm();frame=requestAnimationFrame(render);return}
   if(promo){camera();renderPrize();frame=requestAnimationFrame(render);return}
   if(tween){
     const f=clamp((now-tween.at)/560,0,1),u=f*f*(3-2*f);
     center.lerpVectors(tween.from,tween.to,u);scale=tween.old+(tween.zoom-tween.old)*u;heading=tween.angle+tween.turn*u;
     if(f===1)tween=null
   }
   camera();world.tick(time,show==='電車'?time-showTime:null,show);land.userData.sign.visible=!area&&!district?.area&&show!=='電車';

   if(show)dance();
   cast.forEach(({m,c},i)=>{
     m.visible=(!(area||district?.area)||i<(district?.area?3:4))&&(!show||!show.includes(c))&&(ghost.hidden||drag?.c!==c);m.userData.tick(time,false);
     if(!reduce&&m.userData.festive){
       const a=time*3+i*2;
       m.children[0].position.y+=.34*Math.max(0,Math.sin(a));
       m.children[0].material.rotation+=.15*Math.cos(a)
     }
     m.scale.setScalar(district?.area?1.54:phase==='done'&&i===0&&time-start<1?1+.42*Math.sin((time-start)*Math.PI):1)
   });
   playPark();villageLife();ring.scale.setScalar(preview?3.15:1+.15*Math.sin(time*5));
   if(mission()&&(phase==='word'||!task.snack||phase==='invite')){
     const q=project(mark());beacon.hidden=q.x<36||q.x>canvas.clientWidth-36||q.y<(phase==='word'?Math.min(88,canvas.clientHeight*.13)+120:138)||q.y>canvas.clientHeight-65||q.depth>1;
     beacon.style.left=q.x+'px';beacon.style.top=q.y-(phase==='word'?Math.min(88,canvas.clientHeight*.13):10)+'px'
   }
   if(area)lighting();
   if(district?.dark){sky.color.set(0xaaaaff);sun.intensity=.67;sky.intensity=1.25;scene.background.set(0x242453);scene.fog.color.set(0x495989)}
   renderer.render(scene,cam);
   if(welcomePending&&canvas.parentNode===root&&!document.hidden&&document.hasFocus()&&(phase==='free'||phase==='invite'))welcome();
   frame=requestAnimationFrame(render)
 }
 function stop(){
   restorePark();disposed=true;events.abort();cancelAnimationFrame(frame);canvas.onwebglcontextlost=null;free(scene);sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 canvas.onwebglcontextlost=e=>{e.preventDefault();opts.flat()};
 try{
   api.next();rebuild();
   const pin=opts.intent==='photo'&&moments.book.find(r=>r.id===api.photoPin?.());
   const stone=opts.intent==='stone'&&api.stoneGoal();
   if(pin)pinnedPhoto(pin);
   else if(opts.intent==='box'&&state().boxes)chestLobby();
   else if(stone?.done&&window.Kizuna?.stones){explore();seeStones(stone)}
   else if(stone?.flag&&!stone.left&&api.accepted())openDesk(stone.area);
   else if(stone?.left&&(!opts.story||api.accepted()))begin(true);
   else if(Number.isInteger(opts.view)||opts.story&&(opts.view==='shop'||!api.accepted()))openDesk(opts.view);
   else if(opts.story){explore();focus(0,1,0,.77,false)}
   else begin(true);
   render(performance.now())
 }catch(e){stop();throw e}
 return stop
};
