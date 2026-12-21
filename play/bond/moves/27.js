Kizuna.drawers["27"]=function jointCut(screen,mons,fx,hand){
 const canvas=document.createElement('canvas');canvas.width=780;canvas.height=1688;
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';screen.append(canvas);
 mons.forEach(el=>el.style.zIndex=501);
 const c=canvas.getContext('2d'),M=Math,P=M.PI,T=P*2,C=M.cos,S=M.sin,rnd=i=>((S(i*137.777+6.2)*41025.3)%1+1)%1;
 const cap=n=>M.max(0,M.min(1,n)),sm=(t,b,d)=>cap((t-b)/d)**2*(3-2*cap((t-b)/d)),pop=(t,b,d)=>1-(1-cap((t-b)/d))**3;
 const cold='#95EA58',hot='#C0CEDD',gold='#ffe490',W='#fffde4';
 function line(ps,col,w,a=1){
  if(a<=0)return;c.globalAlpha=cap(a);c.lineWidth=w;c.strokeStyle=col;c.beginPath();
  for(const [x,y] of ps)c.lineTo(x,y);c.stroke();c.globalAlpha=1
 }
 function flare(x,y,w,h,k,a=1){
  if(a<=0||w<=0||h<=0)return;
  c.save();c.translate(x,y);c.scale(w,h);c.globalCompositeOperation='lighter';
  let g=c.createRadialGradient(0,0,0,0,0,1);
  for(let [s,t] of [[0,'ff'],[.17,'ba'],[.5,'42'],[1,'00']])g.addColorStop(s,k+t);
  c.globalAlpha=cap(a);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function beam(ps,k,a,w=1){line(ps,k,13*w,a*.15);line(ps,k,5*w,a*.45);line(ps,W,w*1.65,a)}
 function bolt(x,y,x1,y1,k,a,seed,width=1){
  const pts=[];for(let i=0;i<20;i++){let q=i/19,b=S(q*P)*42;pts.push([x+(x1-x)*q+(rnd(seed+i)-.5)*b,y+(y1-y)*q+(rnd(seed+60+i)-.5)*b])}
  beam(pts,k,a,width)
 }
 function ring(x,y,r,k,t,a){
  if(a<=0)return;c.save();c.translate(x,y);c.rotate(t*1.3);
  for(let j=0;j<3;j++){
   c.strokeStyle=j===2?W:k;c.lineWidth=[1,5,1.3][j];c.globalAlpha=a*[.7,.66,.9][j];c.beginPath();
   c.setLineDash(j===0?[]:j===1?[r*.61, r*.172]:[1.1,r*.066]);c.arc(0,0,r*(1+.07*j),0,T);c.stroke()
  }
  c.setLineDash([]);c.fillStyle=W;
  for(let j=0;j<4;j++){
   c.rotate(P/2);c.beginPath();c.moveTo(0,-r+6);c.lineTo(-5,-r-7);c.lineTo(5,-r-7);c.closePath();c.fill()
  }
  c.restore()
 }
 function blast(x,y,u,k,scale=1){
  if(u<0||u>1.06)return;
  const a=1-sm(u,.05,.95),v=pop(u,0,.68);
  c.save();c.translate(x,y);c.scale(scale,scale);c.globalCompositeOperation='lighter';
  for(let j=0;j<84;j++){
   const theta=j*2.3999,d=v*(52+190*rnd(j)),l=d*(.38+.53*rnd(j*4+6)+.22*v);
   line([[C(theta)*l,S(theta)*l+76*u*u],[C(theta)*d,S(theta)*d+76*u*u]],j%4===0?W:k,1+rnd(j+6)*2,a*(.3+.7*rnd(j*2+5)));
  }
  for(let j=0;j<2;j++){
   c.beginPath();c.strokeStyle=j?k:W;c.lineWidth=1+6*(1-v);c.globalAlpha=a;c.arc(0,0,(j?110:170)*v,0,T);c.stroke()
  }
  c.restore();flare(x,y,145*scale,143*scale,k,1-sm(u,0,.33));flare(x,y,320*scale,9,k,1-sm(u,.1,.37))
 }
 function backdrop(t,grip){
  for(let i=0;i<2;i++){
   c.save();const s=i?-1:1,k=i?hot:cold;
   c.beginPath();c.moveTo(0,i?845:-1);c.lineTo(391,i?845:-1);c.lineTo(391,355);c.lineTo(0,489);c.closePath();c.clip();
   const g=c.createLinearGradient(0,i?844:0,0,430);
   g.addColorStop(0,i?'#210c29':'#0c1031');g.addColorStop(.36,i?'#4a5056':'#3a5b22');g.addColorStop(.74,i?'#757d86':'#5a8e35');g.addColorStop(1,i?'#330f25':'#06154e');
   c.fillStyle=g;c.fillRect(0,0,390,844);
   const y=i?604:241;
   flare(195,y,282,238,k,.69);
   c.globalCompositeOperation='lighter';
   for(let j=0;j<102;j++){
    const b=rnd(j+84*i),d=((b+t*(.27+rnd(j+2)*.65))%1)*760-190;
    const yy=rnd(j+42)*1050-80;
    line([[d-48,yy-(d-48)*.34],[d+180*b,yy-(d+180*b)*.34]],j%5?k:W,.3+5*b**5,.07+.42*rnd(j+13)**3)
   }
   for(let j=0;j<4;j++){
    const xx=87+j*91+25*S(t*3+j);
    if(i)flare(xx,620+114*S(t*4+j*8),45,124,hot,.5);
    else bolt(xx-140,0,xx+68,412,cold,.48,j*23+Math.floor(t*10),.72)
   }
   c.restore()
  }
  line([[0,489],[390,355]],'#080f28',17);beam([[0,489],[390,355]],gold,1,2.55);
  const xx=-70+540*cap((t-1.56)/.67);flare(xx,489-.344*xx,92,18,W,1);
  for(let j=0;j<2;j++){
   c.save();if(j){c.translate(390,844);c.rotate(P)}
   c.fillStyle='#070e22';c.beginPath();c.moveTo(0,0);c.lineTo(390,0);c.lineTo(390,23);c.lineTo(104,46);c.lineTo(80,67);c.lineTo(0,74);c.closePath();c.fill();
   line([[0,74],[80,67],[104,46],[390,23]],j?hot:cold,2.5);
   for(let n=0;n<9;n++)line([[106+n*11,40-n*.89],[115+n*11,30-n*.89]],gold,4,.89);
   c.restore()
  }
 }
 function zoom(el,x,y,k,r,a){
  el.style.left=x+'px';el.style.top=y+'px';el.style.opacity=cap(a);
  el.style.transform='translate(-50%,-50%) rotate('+r+'rad) scale('+k+')'
 }
 function title(t,a){
  c.save();c.translate(195,566);c.rotate(-.104);let z=1+.38*(1-pop(t,4.20,.27));c.scale(z,z);
  let grad=c.createLinearGradient(0,-41,0,43);
  ['#ffef80','#fffce9','#ffb116','#ffea50','#ff7612'].forEach((k,i)=>grad.addColorStop(i/4,k));
  c.globalAlpha=a;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.fillStyle='#080c22e0';c.fillRect(-260,-73,520,129);
  // 斜めの光帯に技の読みと名前を一度だけ出す
  for(let y of [-73,56]){c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(-231,y,462,.6)}
  c.font='900 19px "Hiragino Kaku Gothic ProN", sans-serif';c.fillStyle=W;c.fillText(fx.read.split('').join(' '),0,-53);
  c.font='1000 77px "Hiragino Kaku Gothic ProN",sans-serif';c.transform(1,0,-.18,1,0,0);
  for(const [col,w,dy] of [['#060a20',13,5],['#fff5bd',9,2],['#802514',6,0]]){c.strokeStyle=col;c.lineWidth=w;c.strokeText(fx.word,0,9+dy,342)}
  c.fillStyle=grad;c.fillText(fx.word,0,9,342);
  c.restore()
 }
 // t=0 is 4.78 s into the cut-in. At 2.29 s, the existing damage event fires.
 function world(t){
  const u=t-2.29,e=sm(t,0,.47),out=sm(t,2.38,.53);
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);canvas.style.opacity=1-out;
  const x=195,light=gold;
  const grad=(z,v,cs)=>{let g=c.createLinearGradient(0,z,0,v);cs.forEach((k,j)=>g.addColorStop(j/(cs.length-1),k));return g};
  function ellipse(x,y,r,q,k,a=1,w=0,angle=0){
   if(r<=0||q<=0||a<=0)return;c.beginPath();c.ellipse(x,y,r,q,angle,0,T);c.globalAlpha=cap(a);
   if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}else{c.fillStyle=k;c.fill()}c.globalAlpha=1
  }
  function face(ps,k,a=1){
   c.globalAlpha=cap(a);c.fillStyle=k;c.beginPath();ps.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();c.globalAlpha=1
  }
  function star(X,Y,r,k){
   face([[X-r,Y],[X-r*.16,Y-r*.16],[X,Y-r*1.45],[X+r*.16,Y-r*.16],[X+r,Y],[X+r*.16,Y+r*.16],[X,Y+r*1.45],[X-r*.16,Y+r*.16]],k)
  }
  c.save();c.lineCap="round";c.lineJoin="round";
  // Coordinates in the original 390×844 cut-in. Keep the lower 230 px for the two casters.
const A=cold,B=hot,G='#ffcf56',I='#100d30',R='#ff3934',L='#90fbab',H='#68eeff',
 E=ellipse,F=flare,N=line,D=face,MID=332,abs=M.abs,
 q=(a,d=.42)=>sm(t,a,d), knock=M.exp(-abs(u)*9),lerp=(a,b,z)=>a+(b-a)*z,
 seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),both=f=>[-1,1].forEach(f);
function box(X,Y,w,h,k,r=0,a=1){if(a<=0)return;c.beginPath();c.roundRect(X,Y,w,h,r);c.fillStyle=k;c.globalAlpha=cap(a);c.fill();c.globalAlpha=1}
function at(X,Y,r,angle,f,sy=r){if(!r||!sy)return;c.save();c.translate(X,Y);c.rotate(angle);c.scale(r,sy);f();c.restore()}
function path(str,k,w=0){const p=new Path2D(str);if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(p)}else{c.fillStyle=k;c.fill(p)}}
function label(X,Y,str,size,k=W){c.font='900 '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.fillText(str,X,Y)}
function field(...ks){box(-4,-4,400,860,grad(0,758,ks))}
function veil(){box(0,535,390,310,grad(535,805,['#060a2100','#070721c9','#070720']))}
function dots(n=120,k=W,spd=19){
 for(let i=1;i<=n;i++){let X=rnd(i)*400,Y=(720+rnd(-i)*720-(.35+rnd(i+4))*t*spd)%720,r=rnd(19+i);
 if(i%14)E(X,Y,.3+r,.3+r,k,.68);else star(X,Y,(3+2*r)*(1+.37*C(i+t*5)),k)}
}
function sky(top='#080d30',middle='#243e79',bot='#16142c'){field(top,middle,bot,I);F(x,295,330,399,A,.16);dots()}
function burst(X,Y,z,k,n=36,r=218,shape=0){
 if(z<=0||z>=1)return;
 let m=1-(1-z)**2;
 for(let i=0;i<n;i++){let a=i*T/n,l=r*m*(.6+.4*rnd(i))*(1+shape*C(a*5)),U=X+C(a)*l,V=Y+S(a)*l+z*z*47;
 N([[U,V],[U-C(a)*30*(1-z),V-S(a)*30*(1-z)]],k,1+2*(1-z),1-z*z);if(i%4===1)star(U,V,6*(1-z),W)}
 F(X,Y,r*.75,r*.62,k,.82*(1-z))
}
function hills(y,k,amp=89,slide=0){
 let pts=seq(81,i=>[i*5-5,y-(.42+.18*S(i*.36+slide)+.19*S(i*.16-slide)+.17*rnd(i)+abs(i-40)*.006)*amp]);
 D([...pts,[399,844],[-9,844]],k);N(pts,W,1,.42)
}
function sun(X,Y,r,k=G){F(X,Y,r*2.6,r*2.6,k,.9);E(X,Y,r,r,grad(Y-r,Y+r,[W,k]));E(X,Y,r*1.14,r*1.14,k,.85,1.1)}
function poly(X,Y,r,n,k,angle=0,w=0,inner=1){
 let ps=seq(n*2,j=>{let a=angle+j*P/n,d=r*(j%2?inner:1);return [X+C(a)*d,Y+S(a)*d]});
 if(w)N([...ps,ps[0]],k,w);else D(ps,k)
}
function sprig(X,Y,r,angle,k){at(X,Y,r,angle,()=>{path('M0 0 Q-45 -41 0 -92 Q42 -48 0 0',k);path('M0 0Q-6 -36 0 -74',W,2.3)})}
function bloom(X,Y,r,k,n=5,turn=0){
 if(r<=0)return;
 F(X,Y,r*1.46,r*1.46,k,.67);
 for(let i=0;i<n;i++){
 let a=i*T/n+turn;E(X+.55*r*C(a),Y+.55*r*S(a),.54*r,.81*r/n*2,k,.94,0,a);
 E(X+.34*r*C(a),Y+.34*r*S(a),.33*r,.34*r/n*2,W,.65,0,a)}
 E(X,Y,r*.19,r*.19,G);star(X,Y,r*.13,W)
}
function bird(X,Y,r,k,flap,dir=1){
 at(X,Y,dir*r,0,()=>{
  D([[-23,-1],[-65,-15],[-43,1],[-63,19]],k);
  for(let s of [-1,1])at(0,0,.88,0,()=>{
    path('M19 0 Q-14 -67 -75 -63 L-49 -51 L-70 -50 L-41 -36 L-57 -37 Q-16 1 0 7',k);
    path('M9 0 Q-19 -39 -63 -56',W,2.5)
  },s*(.35+.67*flap));
  E(0,0,32,14,k);E(24,-10,15,14,k);E(29,-13,3.6,3.6,I);
  D([[36,-14],[51,-8],[36,-4]],G);N([[-20,8],[0,12],[15,10]],W,3)
 },r)
}
function cog(X,Y,r,k,turn,n=12){
 at(X,Y,r/60,turn,()=>{for(let i=0;i<n;i++){c.rotate(T/n);box(-7,-59,14,21,k,2)}
 E(0,0,42,42,k,1,16);E(0,0,46,46,W,.77,2);E(0,0,15,15,k,1,9);
 for(let i=0;i<6;i++){c.rotate(T/6);N([[0,14],[0,40]],k,9)}E(0,0,8,8,W)})
}
function roll(w,h=224,y=323){
 box(x-w,y-h/2,2*w,h,grad(y-h/2,y+h/2,['#aa663a','#ffe29a','#fff4d4','#edc278','#ba703a']),4);
 both(s=>{let X=x+s*w;box(X-12,y-h*.6,24,h*1.2,'#60304a',5);box(X-9,y-h*.56,18,h*1.12,G,3);N([[X-4,y-h*.52],[X-4,y+h*.52]],W,3)})
}
function foot(X,Y,r,k,turn=0){
 at(X,Y,r,turn,()=>{E(0,-4,7,11,k);E(-1,10,6,4,k);for(let j=-2;j<=2;j++)E(j*3.4,-16+j*j*.75,1.6,2.7,k)})
}
function rain(n,k,spd=450){for(let i=0;i<n;i++){let U=rnd(i)*440-8,V=((rnd(i+76)*700+t*(spd+100*rnd(1-i)))%700);N([[U,V],[U-7,V+21]],k,1.2,.54)}}
function lantern(X,Y,r,k=R){
 at(X,Y,r,0,()=>{F(0,0,61,80,k,.74);box(-12,-29,24,62,I,4);E(0,0,20,26,k);E(0,0,17,24,G,.52);for(let j=-2;j<3;j++)N([[-16,j*8],[16,j*8]],I,1.3,.45);F(0,0,15,31,G,.64);N([[0,31],[0,42]],G,3)})
}

{
// 品行方正。落とした星を拾って返すと、二人の上に守りの盾が開く。
field('#101438','#37497b','#8be2ce','#315e80')
dots(89,W);hills(427,'#446583',99);hills(477,'#24566b',104,2)
box(-3,451,400,200,grad(451,618,['#68aa87','#133e55']))
const run=q(.08,.48),pick=q(.65,.31),pass=q(1.01,.42),kind=q(1.39,.21),dome=q(1.41,.46),hit=2.08;
for(let i=0;i<8;i++){let X=i*63-run*137;foot(X,456+11*S(i*3),.96,'#c5f6b4',P/2)}
for(let j=0;j<30;j++){let X=(j*61+560-run*85)%408,Y=489+rnd(j)*84;N([[X-6,Y-9],[X,Y],[X+6,Y-14]],L,2,.36)}
const x1=55+47*run,x2=191+101*run,head=373;
function pal(X,side){
 const green=side>0,clr=green?'#64eab5':'#b4c2ff',edge=green?'#0a5f6e':'#532c91',
 bend=green?S(P*cap((t-.51)/.56)):0,stride=S(t*22)*(1-run),bounce=11*abs(stride),fac=green?1:1-2*q(.6,.17);
 E(X,451,55,8,I,.38)
 at(X,head-bounce,1,0,()=>{
  both(s=>{let V=15*stride*s;E(s*19+V,68-V*.42,18,11,I);E(s*19+V,66-V*.42,15,9,edge)})
  D([[-31,4],[-66*fac,23],[-49*fac,33],[-70*fac,60],[0,55],[29,17]],edge)
  E(0,30,38,34,I);E(0,30,35,31,clr);E(2,36,24,23,W)
  at(13*bend,-8+28*bend,1,.43*bend,()=>{
   both(s=>{
    let k=green?'M16 -40 Q14 -80 47 -96 Q66 -54 39 -29Z':'M12 -38 L44 -79 L53 -16Z';
    at(0,0,s,0,()=>{path(k,I,6);path(k,clr);path('M22 -43 L41 -66 L39 -35Z',edge)},1)
   })
   E(0,-13,54,47,I);E(0,-13,51,44,grad(-58,31,[W,clr,edge]))
   E(5*fac,-6,43,32,'#fff8e5')
   both(s=>{
    let U=6*fac+19*s;
    if(kind>.18)N([[U-7,-9],[U,-15],[U+7,-9]],I,4)
    else{E(U,-12,6.5,10,I);E(U+1,-16,2.6,3,W)}
    E(U+s*9,2,8,4,'#ff938c')
   })
   if(!green&&run>.86&&!kind)E(6*fac,6,5,6,I);
   else path('M-7 4 Q0 16 8 4',I,3)
   poly(0,-47,8,green?4:5,edge,-1.57,0,.64)
  })
  const arm=green?1:-1,tx=arm*(green?45+22*pick:44+19*q(.84,.46)),ty=green?27+34*bend-34*pick:25-32*q(.83,.43);
  N([[arm*27,29],[tx,ty]],I,20);N([[arm*27,29],[tx,ty]],clr,15)
  E(tx,ty,15,15,I);E(tx,ty,12,12,W)
 })
}
pal(x2,-1);pal(x1,1)
let fall=q(.23,.42),sx=lerp(x2-41,171,fall)+55*pass-31*dome,sy=391+58*fall-27*S(fall*P)-108*pick-27*S(pass*P)
let starY=sy-99*dome;
F(sx,starY,72,74,G,.82);poly(sx,starY,31,5,'#97511b',-P/2,0,.56);poly(sx,starY,27,5,G,-P/2,0,.55);star(sx,starY,13,W)
if(t>.5&&t<1.29)label(x2,247,'！',59,G)
if(kind)at(293,250-9*kind,.48*kind,0,()=>{path('M0 37 C-93 -23 -23 -76 0 -34 C23 -76 93 -23 0 37','#ff405c');star(-21,-17,7,W)})
if(dome>0){
 let k=dome;
 at(x,339,k,0,()=>{
  const sh='M0 -204 Q72 -151 172 -151 L172 -23 Q172 124 0 202 Q-172 124 -172 -23 L-172 -151 Q-72 -151 0 -204Z'
  path(sh,'#ffcf4725');path(sh,'#885018',19);path(sh,G,13);path(sh,W,4)
  c.save();c.scale(.91,.91);path(sh,G,3);c.restore()
  for(let i=-2;i<=2;i++)poly(i*61,-151+16*abs(i),11,4,G,P/2,0,.59)
 })
 F(x,140,170,103,G,.61*k)
}
if(t>1.82){
 let down=q(1.82,.26),back=q(hit,.28),X=26+169*down+207*back,Y=-46+185*down-233*back
 let tail=seq(20,j=>[26+(X-26)*j/19-17*S(j*P/19),-46+(Y+46)*j/19+13*S(j*P/19)])
 if(t<hit)beam(tail,'#ae65fe',down,3)
 else{beam([[x,139],[X,Y]],G,1,6);burst(x,139,q(hit,.6),G,62,244)}
 F(X,Y,73,78,back?G:'#ab34ff',.91);star(X,Y,20,W)
 E(x,143,288*back,92*back,G,.84,4)
}

}
veil();
  c.restore();
  const yy=329+e*329-36*sm(t,2,.31),sz=1-.11*e;
  for(let i=0;i<2;i++){
   let s=i?1:-1,X=x+96*s,Y=yy+34+3*S(t*5+i);
   for(let [col,w] of [['#fffbea',17],['#241733',13],[i?hot:cold,8],[W,3]])line([[X,Y],[x+s*32,yy+18],[x+s*9,yy+1]],col,w,1);
   zoom(mons[i],X,Y,sz,.045*s,1-out);
  }
  for(let i=0;i<2;i++){let s=i?1:-1;hand(i,x+s*9,yy+s*2,.08*s,1,1,c)}
  flare(x,yy-7,33,34,light,.84);
  if(t<.27)title(4.76+t,1-sm(t,0,.27))
  if(t>.48){let z=sm(t,.48,.28);c.save();c.globalAlpha=z;c.textAlign='center';c.shadowBlur=12;c.shadowColor='#08081b';c.fillStyle=W;
    c.font='900 14px sans-serif';c.fillText(fx.read.split('').join(' '),195,750,300);
    c.font='900 32px sans-serif';c.fillText(fx.word,195,787);c.restore()}
 }

 function draw(t){
  if(t>=4.78){if(t>=7.70){canvas.style.display='none';return}world(t-4.78);return}
  if(t>=5.32){canvas.style.display='none';return}
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);c.lineJoin='round';c.lineCap='round';
  if(t<1.48){
   for(let j=0;j<2;j++){
    const k=j?hot:cold,x=92+206*j;
    let a=sm(t,.06,.4)*(1-sm(t,1.06,.34));
    ring(x,307,79+70*(1-sm(t,.03,.77)),k,t*(j?-3:3),a);
    if(t<.83)for(let i=0;i<24;i++){
     let r=50+((rnd(i)+1-t*1.4)%1+1)%1*146,w=i*2.4;
     line([[x+r*C(w),307+r*S(w)],[x+(r+15)*C(w),307+(r+15)*S(w)]],k,1.6,a)
    }
    blast(x,307,t-.865,k,.79);
   }
   if(t<1.26)return
  }
  const enter=sm(t,1.26,.19),leave=sm(t,4.88,.40),join=3.28;
  canvas.style.opacity=enter*(1-leave);
  c.save();const f=t-join,shake=f>=0?M.exp(-f*6)*7:0;
  c.translate(shake*S(87*f),shake*S(130*f));
  const z=sm(t,2.33,.28);
  if(z<1){
    backdrop(t,0);
    for(let i=0;i<2;i++){
     const sign=i?1:-1,d=pop(t,1.27+.09*i,.36),x=195+sign*(300*(1-d)+9-16*(t-1.4)),y=420+sign*(179+M.sin(t*6)*5);
     const k=i?hot:cold;
     ring(x,y,146,k,t*(i?-1:1),.92);ring(x,y,175,k,t*(i?1:-1),.54);
     zoom(mons[i],x,y,2.20+.24*d+.13*(t-1.68),-.115,1-z);
     flare(x,y+96,180,4,k,.8);
     blast(x,y,t-1.55-.13*i,k,1.48)
    }
  }
  if(z>0){
   const pull=sm(t,3.69,.54),wide=1-pull;
   const g=c.createRadialGradient(195,400,0,195,400,459);
   g.addColorStop(0,f>=0?'#792c35':'#273665');g.addColorStop(.51,'#20154b');g.addColorStop(1,'#070d21');
   c.globalAlpha=z;c.fillStyle=g;c.fillRect(-20,-20,430,884);c.globalAlpha=1;
   for(let j=0;j<151;j++){
     const q=j*2.39996,d=(rnd(j)+t*(.41+.28*rnd(78+j)))%1,rad=67+466*d,l=rad*(.43+.50*rnd(j+74));
     line([[195+C(q)*l,396+S(q)*l],[195+C(q)*rad,396+S(q)*rad]],C(q)>0?hot:cold,.6+4*rnd(j+3)**5,z*d*(.15+.54*rnd(j)))
   }
   const reach=sm(t,2.54,.41)*.63+.37*sm(t,3.09,.19);
   const y=406-75*pull-35*sm(t,4.84,.40),size=3.63-2.66*pull,dx=(1-reach)*178+size*8.9;
   const r=sm(t,3.7,.49);
   ring(195,y,142+55*C(3*t),f<0?cold:gold,t*1.72,z*.78);
   ring(195,y,192+68*S(t),gold,-t*.83,z*.56);
   for(let i=0;i<2;i++){
    const sign=i?1:-1,k=i?hot:cold,xx=195+sign*dx,yy=y+sign*(size*1.7+(1-reach)*58);
    const ax=195+sign*(97+wide*246),ay=y+31+S(5*t+i)*3;
    c.save();c.globalAlpha=z;
    for(let [col,w] of [['#fffce0',17],['#311841',14],[k,9],['#fffeeb',3]]){
     c.strokeStyle=col;c.lineWidth=w*size;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+xx)/2,yy+wide*24+24,xx,yy);c.stroke()
    }
    c.restore();flare(xx,yy,size*31,size*32,k,z*.64);
    if(z>=1)zoom(mons[i],ax,ay+sign*2,(1.0+.62*wide)*(1+.05*S(t*9)),.047*sign,1);
    if(f>0&&f<1.54)bolt(xx,y,xx+sign*182,yy+223*C(t*8+i),k,.83,i+M.floor(t*14),1.3);
   }
   if(f>0){blast(195,y,f,gold,2.52);blast(195,y,f-.16,W,1.24)}
   c.save();c.globalAlpha=z;
   for(let i=0;i<2;i++){let sign=i?1:-1;hand(i,195+sign*dx,y+sign*(size*1.7+(1-reach)*58),sign*(.13+.4*(1-reach)),reach,size,c)}
   c.restore();
   if(f>=0){
    flare(195,y,274,13,gold,1-sm(f,.05,.22));
    flare(195,y,106,100,W,.87*(1-sm(f,.01,.15)));
    const lift=sm(f,.12,.50),oy=y-lift*(99-45*pull);
    flare(195,oy,97,91,gold,lift*.9);flare(195,oy,154,5,W,lift);
    if(t>4.2){title(t,sm(t,4.2,.085));blast(195,560,t-4.21,gold,1.63)}
   }
   if(t>4.88){
    for(let i=0;i<2;i++){
     const el=mons[i],a=sm(t,4.88,.4),sign=i?1:-1;
     zoom(el,195+sign*(97+6*a),y+31-a*27,1-.073*a,sign*.047*(1-a),1)
    }
   }
  }
  c.restore()
 }
 return {draw,stop:()=>canvas.remove()}
};
