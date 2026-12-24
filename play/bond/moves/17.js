// 二人の紋章。敵のHP・絆・進行は本編で管理する。
Kizuna.drawers["17"]=function jointCut(root,mons,fx,hand){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.width=780;canvas.height=1688;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';root.append(canvas);
 const [A,B,ink,sky,edge,voiceL,voiceR]=["#ff77ac", "#83edff", "#160c34", "#672775", "#932360", "#e24382", "#1a9dbe"],W='#fffdfa',G='#ffda79',X=195;
 const M=Math,S=M.sin,C=M.cos,P=M.PI,T=P*2,cap=v=>M.min(1,M.max(0,v)),rnd=i=>((S(147.21*i+.1)*23057)%1+1)%1;
 const sm=(v,s,d)=>{let a=cap((v-s)/d);return a*a*(3-2*a)},ease=u=>1-(1-cap(u))**3;
 const each=f=>{f(-1,A,0);f(1,B,1)};
 function at(x,y,r,s,f,h=s){if(!s||!h)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,h);f();c.restore()}
 function fade(a,f){if(a<=0)return;c.save();c.globalAlpha*=cap(a);f();c.restore()}
 function grad(y,z,...ks){let g=c.createLinearGradient(0,y,0,z);ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k));return g}
 function box(k,x=0,y=0,w=390,h=844){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function fill(p,k,e,w=1){if(k){c.fillStyle=k;c.fill(p)}if(e){c.strokeStyle=e;c.lineWidth=w;c.stroke(p)}}
 const cache=new Map();
 function shape(s,k,e,w){if(!cache.has(s))cache.set(s,new Path2D(s));fill(cache.get(s),k,e,w)}
 function oval(x,y,w,h,k,e,b=1,r=0){if(w<=0||h<=0)return;let p=new Path2D();p.ellipse(x,y,w,h,r,0,T);fill(p,k,e,b)}
 function ray(x,y,u,v,k,w){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function glow(x,y,w,h,k,a=.7){if(a<=0||w<=0||h<=0)return;
  at(x,y,0,w,()=>{let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,k);g.addColorStop(.24,k+'92');g.addColorStop(1,k+'00');
   c.globalCompositeOperation='lighter';c.globalAlpha*=cap(a);box(g,-1,-1,2,2)},h)}
 function glint(x,y,r,k=W,a=0){if(r<=0)return;at(x,y,a,r,()=>shape('M0 -1.5 Q.06 -.11 1 0 Q.09 .09 0 1.5 Q-.09 .09 -1 0 Q-.06 -.11 0 -1.5',k))}
 function star(x,y,r,k,rot=0){at(x,y,rot,r,()=>shape('M0 -1 L.31 -.36 .98 -.31 .48 .18 .62 .87 0 .54 -.62 .87 -.48 .18 -.98 -.31 -.31 -.36Z',k,W,.052))}
 function heart(x,y,r,k,rot=0){at(x,y,rot,r,()=>{
  shape('M0 .91 C-.14 .71 -1 .26 -.98 -.36 C-.95 -.97 -.27 -1 0 -.56 C.27 -1 .95 -.97 .98 -.36 C1 .26 .14 .71 0 .91Z',k,W,.052);
  oval(-.52,-.49,.19,.082,W,null,1,-.55)})}
 function burst(x,y,u,k,R=280,light=1){
  if(u<=0||u>=1)return;
  glow(x,y,Math.min(R,145),74,k,light*(1-u)*.64);
  shower(x,y,u*.72,21,R>180?36:12,R*.91,.81,R>180?1:.62)
 }
 function skyfield(t){
  box(grad(0,844,ink,sky,ink));glow(40,238,310,420,A,.32);glow(355,528,310,430,B,.32);
  for(let i=1;i<117;i++){
   let x=rnd(i)*390,y=(rnd(i+71)*840+900-t*(8+28*rnd(5*i)))%850,r=.65+1.15*rnd(i*4),k=i%2?W:G;
   if(i%6===0)glint(x,y,3.8+2.9*S(6*t+i),k,i*.01);else oval(x,y,r,r,k+'88')
  }
 }
 // Each silk strand has an opaque satin core, a gilded rim and a travelling white highlight.
 function ribbon(t,sg,k,v,y0,y1,w,turn){
  let p=new Path2D(),b=new Path2D();if(v<=0)return;
  for(let n=0;n<=56;n++){
   let a=n/56*v,ang=a*T*turn+t*2.5;
   let x=X+sg*(184*C(ang)+12*S(3*ang))*(.42+.58*S(a*P)),y=y0+(y1-y0)*a;
   let h=w*(.18+.82*M.abs(C(ang-.8)))*S(a*P);
   p.lineTo(x+h,y);b.lineTo(x-h*.42,y)
  }
  for(let n=56;n>=0;n--){let a=n/56*v,ang=a*T*turn+t*2.5;
   p.lineTo(X+sg*(184*C(ang)+12*S(3*ang))*(.42+.58*S(a*P))-w*(.18+.82*M.abs(C(ang-.8)))*S(a*P),y0+(y1-y0)*a)}
  fill(p,grad(y0,y1,k+'44',k+'d4',W,k+'af',k+'33'),W+'a9',1.3);fill(b,null,G,1.2)
 }
 function seal(x,y,r,t,k){
  if(r<=0)return;
  at(x,y,t*.24,r/100,()=>{
   oval(0,0,101,101,null,W+'a0',.85);oval(0,0,94,94,null,G,1.6);
   for(let i=0;i<12;i++)at(0,0,i*T/12,1,()=>{
    shape('M-24 -91 Q0 -121 24 -91 Q0 -83 -24 -91',k+'38',W+'ad',.95);
    glint(0,-97,i%3?3:6,W);oval(0,-86,1.7,1.7,G)
   })
  })
 }
 function title(y,a){
  fade(a,()=>at(X,y,-.052,1,()=>{
   box(grad(-68,65,ink+'00',ink+'f9',ink+'fc',ink+'f9',ink+'00'),-230,-83,460,166);
   for(let s of [-1,1]){
    ray(-180,63*s,180,63*s,G,1.35);glint(-178,s*63,6);glint(178,s*63,6)
   }
   c.textAlign='center';c.textBaseline='middle';c.font='900 19px "Hiragino Sans",sans-serif';
   c.fillStyle=W;c.fillText([...fx.read].join(' '),0,-39,330);
   c.font='900 73px "Hiragino Sans",sans-serif';
   for(const [k,w,d]of [[ink,12,4],[G,7,1],[edge,4,0]]){c.lineWidth=w;c.strokeStyle=k;c.strokeText(fx.word,0,17+d,326)}
   c.fillStyle=grad(-16,52,W,'#fffbcf',G,'#fff7ed');c.fillText(fx.word,0,17,326)
  }))
 }
 mons.forEach((m,i)=>{m.style.zIndex=501;m.style.color=i?voiceR:voiceL;m.style.setProperty('--shine',i?B:A)});
 function actor(i,x,y,s,r,a=1){let m=mons[i].style;m.left=x+'px';m.top=y+'px';m.opacity=cap(a);m.transform='translate(-50%,-50%) rotate('+r+'rad) scale('+s+')'}
 // 4.04秒で低く握り、二人で一度沈み込んでから、読み声に合わせて掲げる。
 function duet(t){
  const f=t-4.04,enter=sm(t,3.23,.32),reach=sm(t,3.43,.61);
  const dip=sm(f,.02,.21),lift=sm(f,.23,.80),settle=sm(f,1.03,.24),end=sm(t,5.79,.67);
  const d=125-39*lift+13*end,body=371+18*dip-50*lift+8*settle+274*end;
  const h=481+35*reach+14*dip-310*lift+13*settle+358*end;
  const size=1.68+.23*dip-.42*lift-.49*end;
  const gap=76*(1-reach),spread=9*size+gap;
  const theta=.44*(1-lift)-.48*lift+.56*end;
  const pulse=quiet?0:sm(f,0,.09)*(1-sm(f,.09,.16));
  if(t<6.20)fade(enter*(1-sm(t,5.74,.45)),()=>{
   seal(X,403-85*lift,147+49*lift,t,B);
   each((sg,k,i)=>{
    ribbon(t,sg,k,1,850,-10,13,1.21);
    phrase(406+sg*(140+32*C(t*4)),t,sg,k,.71,sg*127);
    if(f<0)chorus.aura(c,id,X+sg*spread,h,50,t,i,.85)
   });
   wave(X,516,f,G,194);
   shower(X,516,f,16,52,233,1.22,1.07,1);
   if(!quiet&&lift>0&&settle<1){
    for(let i=1;i<=10;i++){
     const v=sm(f-i*.027,.23,.80);
     if(v<=0)continue;
     const y=530-310*v;
     each((sg,k)=>glow(X+sg*(14+11*S(9*v)),y,32,39,k,.26*(1-i/11)*(1-settle)))
    }
   }
   wave(X,220,f-1.03,G,283);
   shower(X,220,f-1.03,17,96,301,1.45,1.28,.93)
  });
  fade(enter,()=>{
   each((sg,k,i)=>{
    const x=X+sg*d,y=body+3*S(5*t+i);
    for(const [beat,n,r] of [[5.07,29,179],[6.72+.44*i,18,128],[8.14,33,196]]){
     wave(x,y,t-beat,k,r*.76);
     shower(x,y,t-beat,i+Math.round(beat*10),n,r,1.05,.96)
    }
    const wrist=X+sg*(spread+13*size*C(theta)),wy=h-13*size*S(theta);
    const elbow=X+sg*(d*.54+gap*.46+13*(1-lift));
    for(const [col,w]of [[ink,19],[G,15],[k,11],[W,4]]){
     c.beginPath();c.moveTo(x,y+10);c.quadraticCurveTo(elbow,(y+wy)/2+34-12*end,wrist,wy);
     c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    actor(i,x,y,.89+.13*lift-.09*end,-sg*(.105*(1-lift)-.04*lift),enter)
   });
   glow(X,h,74+46*pulse,60+28*pulse,G,.55+.33*pulse);
   each((sg,k,i)=>hand(i,X+sg*spread,h+sg*1.6*size,-sg*theta,reach,size,c));
   // 左の親指が相手の手に重なり、反対の指が下から回り込む。
   const lock=sm(f,-.055,.135);
   fade(lock,()=>at(X,h,-.13+.17*lift,size,()=>{
    const glove=grad(-12,9,W,'#fff7de','#e2c5d7'),outline='#392043';
    at(-9,-4,-.52*(1-lock),1,()=>{
     shape('M-3 -1 Q1 -9 8 -8 L14 -6 Q19 -3 15 0 Q13 2 8 0 L5 2',glove,outline,1.8)
    });
    shape('M-9 9 Q-11 4 -7 4 Q-6 2 -3 4 L1 8 Q3 11 0 12 Q-1 14 -5 12 Z',glove,outline,1.55);
    ray(-6,5,-3,8,'#b18489',1)
   }))
  })
 }
  function season(j,x,y,r,turn=0){
  const k=['#ff709f','#ffda49','#fc6c2a','#97edff'][j];
  at(x,y,turn,r/50,()=>{
   if(j===0){
    for(let n=0;n<5;n++)at(0,0,n*T/5,1,()=>{
     shape('M0 0 Q-34 -24 -12 -48 L0 -40 12 -48 Q34 -24 0 0',grad(-48,0,'#fff7f9',k,'#df2276'),W,1.6);
     ray(0,-3,-4,-24,G,1.5);oval(-4,-24,2.1,2.1,G)
    });
    oval(0,0,9,9,G,W,2)
   }else if(j===1){
    for(let n=0;n<12;n++)at(0,0,n*T/12,1,()=>shape('M0 -51 L7 -30 L-7 -30Z',k,W,1.1));
    oval(0,0,27,27,grad(-25,27,W,k,'#ff8133'),W,2.8)
   }else if(j===2){
    shape('M0 36 L-41 26 -29 18 -51 -8 -23 -5 -28 -37 -9 -23 0 -52 10 -23 29 -38 24 -4 51 -8 29 18 42 26 0 36',grad(-48,32,G,k,'#c31b45'),W,1.5);
    for(let n=-2;n<=2;n++)ray(0,33,17*n,-34+17*M.abs(n),G,1.7);
    ray(0,24,0,54,W,3)
   }else{
    for(let n=0;n<6;n++)at(0,0,n*T/6,1,()=>{
     for(let s of [-1,1]){ray(0,-25,s*12,-37,k,4);ray(0,-13,s*10,-21,W,2)}
     ray(0,0,0,-46,W,4);glint(0,-45,5,k)
    })
   }
  })
 }
 function scene(u,t){
  const y=305,p=sm(u,0,.42),phase=[.35,.75,1.16,1.56],finish=sm(u,1.94,.44);
  let ang=-P/2;
  for(let i=1;i<=4;i++)ang-=P*.5*sm(u,phase[i-1]+.08,.34);
  box(grad(0,732,'#201040','#521958','#1a2d68','#110b30'));
  glow(X,y,306,358,A,.44);seal(X,y,163*p,t*1.63,B);
  for(let i=0;i<26;i++){
   let j=i%4,a=phase[j],v=(u-a)*.89+rnd(i)*.68;
   if(v<=0||v>=1.44)continue;
   const b=i*2.4+.95*v,d=115+133*v;
   fade(sm(v,0,.16)*(1-sm(v,.85,.55)),()=>season(j,X+C(b)*d,y+S(b)*d+42*v,5+9*rnd(32+i),v*4))
  }
  for(let i=0;i<4;i++){
   const b=ang+i*P/2,l=117+5*finish,h=phase[i],a=sm(u,h-.12,.21),xx=X+C(b)*l,yy=y+S(b)*l;
   glow(xx,yy,92,90,[A,G,'#ff6e39',B][i],.48);oval(xx,yy,41,41,ink+'bb',G,2.1);
   fade(.35+.65*a,()=>season(i,xx,yy,(32+15*a+9*S(P*sm(u,h,.32)))*p,.16*S(2*t)));
   burst(xx,yy,(u-h)/.53,W,80,.23)
  }
  let r=sm(u,1.68,.67);
  glow(X,y,120+70*r,120+70*r,G,.64);
  glint(X,y,32*(1-r),W,t);season(0,X,y,r*62,t*.21);
  burst(X,y,(u-2.12)/.86,'#fff1bb',370,.58);
  for(let i=0;i<12;i++)glint(X+C(i*2.4+t)*166,y+S(i*2.4+t)*166,4+3*S(i+5*t),W,t)
 }

 const chorus=KizunaArt.chorus,id="17",quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function shower(x,y,u,n,count,reach,duration,r=1,wide=1){
  chorus.spray(c,id,x,y,u,n,count,reach,duration,r,wide)
 }
 // The five staff lines curve from one singer to the other. Notes ride the lines.
 function phrase(y,t,sg,k,amount,bend){
  if(quiet||amount<=0)return;
  const point=(v,j)=>[X+sg*(v-.5)*485,y+40*S(v*T+t*2.4)+bend*(v-.5)+j*6];
  fade(amount,()=>{
   for(let j=-2;j<=2;j++){
    const p=new Path2D();
    for(let n=0;n<=40;n++)p.lineTo(...point(n/40,j));
    fill(p,null,j===0?W+'aa':k+'94',j===0?1.6:1)
   }
   for(let j=0;j<10;j++){
    const u=(j*.1+t*.34)%1,[px,py]=point(u,((j*3)%5)-2);
    chorus.draw(c,id,sg>0?j+12:j+45,px,py,9+5*rnd(j),.23*S(8*u+t),.94)
   }
  })
 }
 function wave(x,y,t,k,r){
  if(t<=0||t>=.66)return;
  const v=ease(t/.66);
  glow(x,y,145,106,k,.83*(1-v));
  fade(.68*(1-v),()=>{oval(x,y,18+v*r,18+v*r,null,W,1+5*(1-v));oval(x,y,18+v*r*.83,18+v*r*.83,null,k,2)})
 }
 function draw(t){
  const world=t-5.84;
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);c.lineCap='round';c.lineJoin='round';
  skyfield(t);
  if(t<3.23){
   const away=sm(t,3.04,.19);
   fade(1-away,()=>{
    each((sg,k,i)=>{
     const v=sm(t,2.14,.29),b=i?v:1-v,u=t-1.27-1.06*i;
     const y=410+sg*178+S(t*5+i)*6,x=X+sg*(5+S(t*3)*9);
     const bounce=quiet?0:.26*sm(u,-.045,.12)*(1-sm(u,.08,.25));
     glow(x,y,212,204,k,.45+.24*b);
     seal(x,y,113+23*b,t*-sg,k);
     phrase(y+sg*105,t+i,sg,k,.68,sg*83);
     wave(x,y,u,k,180);
     shower(x,y,u,7+i,48,199,1.25,1.06,1.06);
     shower(x,y,u-.36,11+i,23,173,.93,1.04);
     if(u<0)chorus.aura(c,id,x,y,86,t,i,.86);
     actor(i,x,y,1.35+.43*b+bounce,.057*sg+.028*S(7*t+i),1-away)
    });
    at(195,410,-.16,1,()=>{ray(-240,0,240,0,W,3);ray(-240,0,240,0,G,1.5)})
   })
  }
  if(world>=0){
   // Ease into the closing tableau while the last notes are still in flight.
   let u=world<2.35?world:2.35+.265*(1-M.exp(-(world-2.35)/.265));
   fade(sm(u,0,.33),()=>scene(u,t))
  }
  if(t>=3.23)duet(t);
  if(t>=5.09&&t<6.22)title(551,sm(t,5.09,.13)*(1-sm(t,5.75,.42)));
  if(t>=6.22)fade(sm(t,6.22,.24),()=>{
   box(grad(668,755,ink+'00',ink+'c9',ink),0,668,390,176);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=W;
   c.font='800 16px "Hiragino Sans",sans-serif';c.fillText([...fx.read].join(' '),X,737,310);
   c.font='900 38px "Hiragino Sans",sans-serif';c.fillStyle=G;c.fillText(fx.word,X,780)
  })
 }
 return {draw,stop(){canvas.remove()}}
};
