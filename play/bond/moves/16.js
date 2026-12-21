// 二人の紋章。敵のHP・絆・進行は本編で管理する。
Kizuna.drawers["16"]=function jointCut(root,mons,fx,hand){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.width=780;canvas.height=1688;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';root.append(canvas);
 const [A,B,ink,sky,edge,voiceL,voiceR]=["#ff8ec2", "#bfacff", "#140e38", "#621d66", "#832b83", "#d63882", "#8155be"],W='#fffdfa',G='#ffda79',X=195;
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
  let e=ease(u);fade((1-u)**1.3,()=>{
   for(let n=0;n<52;n++){let b=n*2.4,h=e*R*(.46+.72*rnd(n)),l=h*(.61+.28*rnd(-n));
    ray(x+C(b)*l,y+S(b)*l,x+C(b)*h,y+S(b)*h,n%3?k:W,.7+2*rnd(n+8));if(n%3===0)glint(x+C(b)*h,y+S(b)*h,3+7*rnd(n),W,b)}
   oval(x,y,e*R*.62,e*R*.62,null,W,1+4*(1-e))
  });glow(x,y,246,14,k,light*(1-sm(u,.1,.36)));glow(x,y,99,99,W,light*(1-sm(u,0,.39)))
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
 function wings(x,y,z,t){
  each((sg,k)=>at(x,y,sg*.07*S(t*6),sg*z,()=>{
   for(let n=0;n<4;n++)at(0,0,n*.305-.29,1-.116*n,()=>{
    shape('M6 3 C36 -61 93 -8 157 -62 Q142 6 45 8 Q23 17 6 3',grad(-46,12,W,k,W),G,2.1);
    shape('M20 2 Q63 -18 126 -33 Q100 -4 20 2',W+'cf')
   })
  },z))
 }
 function gem(x,y,r,t){
  at(x,y,0,r/45,()=>{
   for(let j=0;j<2;j++)at(0,0,0,1.24-j*.12,()=>heart(0,0,45,j?W:G));
   heart(0,0,45,grad(-36,41,W,A,edge,B));glint(2,0,17+3*C(8*t),W);glint(34,-32,10,G,.1)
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
 function joined(t,y,sz,d,a){
  each((sg,k,i)=>{
   let xx=X+sg*d,yy=y+30+S(5*t+i)*3;
   for(let [col,w] of [[ink,18],[G,14],[k,10],[W,4]]){
    c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(X+sg*43,y+48,X+sg*8,y);c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   actor(i,xx,yy,sz,.04*sg,a)
  });
  each((sg,k,i)=>hand(i,X+sg*9,y+sg*1.6,.08*sg,1,1,c));
  glow(X,y,42,33,G,.78)
 }
  function petal(x,y,s,a,k){
  at(x,y,a,s,()=>{
   shape('M0 0 Q-17 -15 -6 -25 L0 -21 6 -25 Q16 -12 0 0',k,W,.95);
   ray(0,-2,1,-14,'#ffa5c9',1.2)
  })
 }
 function flower(x,y,r,t){
  for(let j=0;j<5;j++)petal(x,y,r/26,t+j*T/5,A);
  oval(x,y,r*.23,r*.23,G,W,1.5)
 }
 function swallow(x,y,s,a,t){
  at(x,y,a,s,()=>{
   const flap=.34+.66*C(15*t);
   shape('M-11 3 Q-35 7 -65 -6 Q-42 10 -64 30 L-8 10Z','#7057e1',W,2);
   at(-2,3,-.32,1,()=>shape('M-4 0 Q-5 -51 -72 -65 Q-57 -58 -56 -40 L-46 -38 Q-54 -32 -28 -16 L-24 -4Z',grad(-63,0,W,B,'#6755c5'),W,1.9),flap);
   shape('M-44 7 Q-23 -7 5 -6 Q18 -28 32 -10 L42 -6 32 -4 Q9 23 -23 12 Z',grad(-17,16,W,'#fffaf3','#ffadc3'),'#502158',2.1);
   shape('M32 -10 L46 -6 32 -4Z',G);
   oval(23,-9,3.3,3.3,ink);oval(24,-10,1.1,1.1,W);
   at(6,4,.12,1,()=>shape('M0 0 Q-21 -54 -76 -56 Q-54 -42 -46 -22 L-37 -23 -35 -16 Q-27 2 0 0',grad(-58,0,W,A,'#e64f96'),W,1.8),flap)
  })
 }
 function scene(u,t){
  const v=sm(u,.16,1.93),b=sm(u,1.69,.49),x=-65+323*v,y=457-224*v-91*S(v*P);
  box(grad(0,690,'#0f0b3d','#432277','#c45a9a','#190e36','#100d28'));
  for(let i=0;i<72;i++)glint(rnd(i)*390,24+354*rnd(i+28),.4+3*rnd(i-43)*(.6+.4*C(t*4+i)),W);
  const r=91+16*b;
  glow(X,229,227,238,'#ffb7de',.49);seal(X,229,r+19,u,G);
  oval(X,229,r,r,grad(123,337,W,'#ffefa9','#ffc0b1'),W,2);
  for(let j=0;j<6;j++)oval(157+32*C(j*4),218+40*S(j*4),8+j*3,7+j*2,'#dca1a326')
  for(let j=0;j<3;j++){
   const m=(t*24+160*j)%560-95;
   for(let z=0;z<3;z++)oval(m+22*z,280+33*j+4*z,50+11*z,4,W+'51')
  }
  for(let j=0;j<54;j++){
   const h=j/54;
   if(h>v)continue;
   let q=2.4*j+t,d=b*(90+143*rnd(j)),px=-65+323*h+(v-h)*93*S(q)+d*C(q),py=457-224*h-91*S(h*P)+(v-h)*107+d*S(q);
   petal(px,py,.22+.45*rnd(j+31),q+t,j%3?A:W)
  }
  // Blossom branches frame the moon, beyond the flight path.
  each((sg,k,i)=>at(195+sg*204,474-36*i,.17*sg,-sg,()=>{
   shape('M-8 20 Q41 -58 60 -133 Q59 -102 57 -88 Q88 -117 121 -117 Q72 -101 47 -60 Q32 -16 -8 33Z','#301030');
   for(let j=0;j<12;j++)flower(36+7*j+8*C(j*3),-50-64*S(.17*j)+14*S(j*9),6+10*rnd(j+12*i),j)
  },1));
  if(b<1)swallow(x,y,1.1*(1-b),-.57+.66*v,u);
  burst(x,y,(u-1.71)/.76,A,213,.62);
  for(let j=0;j<30;j++){
   let h=(u*1.1+j*.61)%1,px=18+rnd(j+9)*360;
   fade(b*S(h*P),()=>{ray(px,266+274*h,px+8,215+274*h,'#fff7c387',1.6);glint(px,266+274*h,3+6*rnd(j),G)})
  }
  fade(b,()=>{glow(X,230,84,86,W,.6);flower(X,229,47*b,t*.47);burst(X,229,(u-2.27)/.8,G,305,.51)})
 }

 function draw(raw){
  const t=raw-.075,f=t-3.19;
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);c.lineCap='round';c.lineJoin='round';
  skyfield(t);
  if(t<2.65){
   const away=sm(t,2.38,.27);
   fade(1-away,()=>{
    each((sg,k,i)=>{
     const v=sm(t,1.74,.32),y=409+sg*174,x=X+sg*(12+S(t*4)*9),b=i?v:1-v;
     glow(x,y,222,215,k,.46+.26*b);seal(x,y,131+26*b,t*-sg,k);
     actor(i,x,y,1.44+.48*b,sg*.069,1-away);burst(x,y,(t-1.19-.77*i)/.75,k,212,.5)
    });
    at(195,410,-.18,1,()=>{ray(-240,0,240,0,W,4);ray(-240,0,240,0,G,1.5);gem(0,0,19,t)})
   })
  }
  if(t>=2.65&&t<=3.61)mons.forEach(m=>m.style.opacity=0);
  const pull=sm(t,3.61,.48),rise=sm(t,4.58,.62),y=406-79*pull+264*rise;
  if(t>2.38&&t<4.95){
   const near=sm(t,2.4,.48)*.59+.41*sm(t,2.98,.21),a=sm(t,2.38,.21),size=3.58;
   fade(a*(1-sm(t,4.54,.41)),()=>{
    each((sg,k)=>ribbon(t,sg,k,1,850,-10,15,1.34));
    seal(X,405,144+54*sm(f,0,.59),t,A);
    if(f>0){let lift=sm(f,.03,.48),gy=406-165*lift;
     glow(X,gy,221,191,G,.56);wings(X,gy,lift,t);gem(X,gy,49*lift,t);
     if(lift>0)flower(X,gy,24*lift,.38*t);
     for(let i=0;i<21;i++){
      const v=cap(f*.9-rnd(i)*.56),b=2.4*i+.68*v,d=74+v*183;
      if(v>0)glint(X+C(b)*d,gy+S(b)*d,(6+4*rnd(i))*S(P*v),i%2?G:W,t+i)
     }
     burst(X,406,f/.89,G,356)
    }
   });
   if(pull<1)fade(a*(1-sm(pull,.4,.6)),()=>{
    each((sg,k,i)=>{
     const x=X+sg*(size*9+171*(1-near)),yy=406+sg*(5+91*(1-near));
     for(let [col,w]of [[ink,64],[G,55],[k,47],[W,16]])ray(X+sg*295,508,x,yy,col,w);
     glow(x,yy,122,108,k,.5);hand(i,x,yy,sg*(.09+.47*(1-near)),near,size,c);
    })
   });
  }
  if(t>=4.58){
   const u=t-4.58;
   fade(sm(u,0,.33),()=>scene(u,t))
  }
  if(pull>0)fade(sm(pull,0,.52),()=>joined(t,y,1.04-.11*rise,99+144*(1-pull),sm(pull,0,.62)));
  if(t>=4.03&&t<5.11)title(565,sm(t,4.03,.14)*(1-sm(t,4.57,.39)));
  if(t>=5.05)fade(sm(t,5.05,.21),()=>{
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=W;
   c.font='800 16px "Hiragino Sans",sans-serif';c.fillText([...fx.read].join(' '),X,737,310);
   c.font='900 38px "Hiragino Sans",sans-serif';c.fillStyle=G;c.fillText(fx.word,X,780)
  })
 }
 return {draw,stop(){canvas.remove()}}
};
