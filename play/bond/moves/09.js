Kizuna.drawers["09"]=function jointCut(screen,mons,fx,hand){
 const canvas=document.createElement('canvas');canvas.width=780;canvas.height=1688;
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';screen.append(canvas);
 mons.forEach(el=>el.style.zIndex=501);
 const c=canvas.getContext('2d'),M=Math,P=M.PI,T=P*2,C=M.cos,S=M.sin,rnd=i=>((S(i*137.777+6.2)*41025.3)%1+1)%1;
 const cap=n=>M.max(0,M.min(1,n)),sm=(t,b,d)=>cap((t-b)/d)**2*(3-2*cap((t-b)/d)),pop=(t,b,d)=>1-(1-cap((t-b)/d))**3;
 const cold='#788EFF',hot='#FF8372',gold='#ffe490',W='#fffde4';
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
   g.addColorStop(0,i?'#210c29':'#0c1031');g.addColorStop(.36,i?'#63332c':'#2e3763');g.addColorStop(.74,i?'#9b4f45':'#49569b');g.addColorStop(1,i?'#330f25':'#06154e');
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
// 前代未聞。二度の予告と同じ拍に三度目だけ空が割れる。
const tear=q(1.16,.41), arrival=q(1.35,.74), shock=pop(t,2.17,.56),cy=298;
const bronze=(X,Y,r,turn,voice)=>at(X,Y,r,turn,()=>{
 const gild=c.createLinearGradient(-117,0,117,0);
 ['#431444','#9a402d','#fdbd51','#fff4b0','#bd622c','#551836','#fb972b'].forEach((k,i)=>gild.addColorStop(i/6,k));
 const arch='M-122 79 Q-84 53 -82 -25 C-77 -128 75 -128 82 -25 Q85 53 122 79 Q0 112 -122 79Z';
 E(0,-101,20,26,I,1,15);E(0,-101,20,26,G,1,9)
 path(arch,gild);path(arch,'#ffe391',2.1)
 path('M-82 -25Q0 -7 82 -25L95 38Q0 60 -95 38Z','#401534')
 for(let j=-4;j<5;j++){let X=j*18;poly(X,16-.002*X*X,j%2?4:8,4,j%2?G:W,P/2,0,.63)}
 for(let h of [-47,-38,44,55]){let w=h>0?95:78;path('M-'+w+' '+h+' Q0 '+(h+28)+' '+w+' '+h,h===55||h===-38?'#702447':'#fff6a0',4)}
 E(0,13,35,35,gild);E(0,13,27,27,'#52213e');poly(0,13,22,8,G,t*.68,0,.51);star(0,13,12,W)
 E(0,81,122,20,'#55112b');E(0,81,122,20,'#ffed8e',1,5)
 E(0,81,112,13,'#300e36');E(25*S(t*15),92,17,19,gild)
 F(0,13,68,68,G,voice*.86)
});
sky('#080627','#394086','#171140');hills(531,'#161440',156,.52)
for(let i=0;i<7;i++)E(36+136*i%430,394+19*i,102,12,'#c9c7fa',.19)
if(t<1.52){
 let phase=(t-.23)/.45,beat=phase<0?0:1-phase%1,z=1-beat;
 N([[x,0],[x,211]],G,5)
 bronze(x,cy,.88,.17*S(phase*T)*beat,beat)
 if(phase>=0&&phase<2)for(let j=0;j<3;j++){
  let w=cap(z-j*.082);E(x,376,19+317*w,5+123*w,j?H:W,1-w,4-j)
 }
}
let fracture=q(1.10,.23)
if(fracture){
 let corners=[];
 for(let i=0;i<16;i++){
  let a=T*i/16+rnd(i)*.26;
  let p=seq(10,j=>{let l=(j?j*51:0)*fracture,k=a+.32*(rnd(i*100+j)-.5);return [x+l*C(k),cy+l*S(k)]})
  corners.push(p);
  beam(p,H,fracture*(1-tear),1.3)
  let [X,Y]=p[2];N([[X,Y],[X+53*C(a+.65),Y+62*S(a+.65)]],W,1.3,1-tear)
 }
 if(tear){
  box(0,0,390,844,grad(0,690,['#200634','#691658','#e95626','#210527']),0,cap(tear*2))
  for(let i=0;i<16;i++){
   let a=(i+.5)*T/16;
   let ps=[...corners[i],...corners[(i+1)%16].slice(1).reverse()]
   c.save();c.translate(tear*518*C(a),tear*524*S(a));D(ps,i%2?'#263e86':'#422559',1-tear*.84);N(ps,H,2,1-tear);c.restore()
  }
  dots(145,G,51)
  for(let j=0;j<37;j++){let k=T*j/37+.08*t;N([[x,cy],[x+482*C(k),cy+538*S(k)]],G,j%3===0?4:1,arrival*.33)}
  F(x,cy,297,332,G,.57)
  for(let j=0;j<3;j++)E(x,cy,(121+j*23)*arrival,(121+j*23)*arrival,G,.79,j===1?4:1)
  bronze(x+4*knock*S(65*t),cy,tear*(.37+1.1*arrival+.13*knock),.13*S(10*t)*arrival,arrival)
  for(let i=0;i<59;i++){
   let k=i*2.4,w=106+rnd(i)*222+132*shock,l=w*tear,U=x+C(k)*l,V=cy+S(k)*l+66*(t-1.4);
   at(U,V,.31+rnd(-i),k+t*(1+i%5),()=>{D([[-3,-14],[12,6],[-9,19]],i%2?H:'#eba0ff',.73);D([[0,-6],[12,6],[-9,19]],W,.72)})
  }
 }
}
if(shock>0)for(let i=0;i<4;i++){
 let z=cap(shock-.067*i);E(x,422,30+357*z,12+303*z,i%2?W:G,.97,7-i)
}
F(x,417,406,96,G,knock);burst(x,417,q(2.16,.62),W,56,343)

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
