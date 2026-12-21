Kizuna.drawers["10"]=function jointCut(screen,mons,fx,hand){
 const canvas=document.createElement('canvas');canvas.width=780;canvas.height=1688;
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';screen.append(canvas);
 mons.forEach(el=>el.style.zIndex=501);
 const c=canvas.getContext('2d'),M=Math,P=M.PI,T=P*2,C=M.cos,S=M.sin,rnd=i=>((S(i*137.777+6.2)*41025.3)%1+1)%1;
 const cap=n=>M.max(0,M.min(1,n)),sm=(t,b,d)=>cap((t-b)/d)**2*(3-2*cap((t-b)/d)),pop=(t,b,d)=>1-(1-cap((t-b)/d))**3;
 const cold='#ffdf25',hot='#ff442b',gold='#ffdf52',W='#fffde4';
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
   g.addColorStop(0,i?'#290719':'#160e2b');g.addColorStop(.36,i?'#a42115':'#795706');g.addColorStop(.74,i?'#ec3010':'#ad5c00');g.addColorStop(1,i?'#330f25':'#06154e');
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
  // 石に雷が落ち、散った火花が止まる。赤い火が先行し、通った道を黄の雷がたどる。
const y=343,hit=sm(t,.61,.09),run=sm(t,1.35,.66),strike=sm(t,2.06,.16),seed=M.floor(t*13)*101;
const goldArc='#ffda08',red='#ff250d';
c.fillStyle=grad(0,840,['#080521','#310f2e','#701836','#140827','#090621']);c.fillRect(0,0,390,844);
flare(x,320,340,448,'#fd3510',.2+run*.22);
for(let j=0;j<5;j++){
 let ps=Array.from({length:53},(_,i)=>[i*8-10,455+j*43-76*rnd(j*3+i*.01|0)-45*S(i*.28+j*2)-32*rnd(i+j*27)]);
 face([...ps,[420,900],[-10,900]],['#511330','#320f2c','#220f26','#1a0c2a','#100720'][j]);line(ps,'#ff7133',1,.46)
}
for(let i=0;i<112;i++){
 let X=rnd(i)*450-40,Y=(rnd(i+40)*740+900-t*(35+rnd(29+i)*80))%740;
 line([[X,Y],[X-3,Y+6*rnd(600+i)]],i%3?'#ff6a24':W,1+rnd(i),.78)
}
function forks(a,b,v,z,Q){
 let px=a,py=b;
 for(let j=1;j<=6;j++){
  let k=j/6,X=a+(v-a)*k+S(P*k)*(rnd(seed+j)-.5)*108,Y=b+(z-b)*k;
  if(j<6){let d=(j%2?1:-1)*(40+99*rnd(seed+42+j));bolt(X,Y,X+d,Y+63,goldArc,Q*.88,seed-j,.8);bolt(X+d*.6,Y+38,X+d*.9,Y+98,goldArc,Q*.57,seed+20+j,.54)}
  bolt(px,py,X,Y,goldArc,Q,seed+j*30,1.7);px=X;py=Y;
 }
}
if(t<1.07)forks(110,-18,x,(-10+353*sm(t,.22,.44)),1-sm(t,.68,.39));
let burst=hit*(1-sm(t,.72,.32));
flare(x,y,450,520,goldArc,burst*.91);
const crumble=pop(t,.68,.39)+sm(t,1.25,.47)*1.9;
for(let i=0;i<9;i++){
 let k=i*T/9+.1,dx=C(k),dy=S(k),r=56+11*rnd(i),X=x+dx*crumble*81,Y=y+dy*crumble*65+crumble**2*36;
 c.save();c.translate(X,Y);c.rotate(k+.55*crumble*dx);
 face([[0,0],[r,-21],[r+13,8],[r-5,24]],['#342c42','#675870','#86768d'][i%3]);
 face([[2,0],[r,-21],[r-17,6]],'#cbc2c4',.75);line([[r,-21],[0,0],[r-6,24]],hit?'#ffbe32':'#fffade',1.3);
 c.restore()
}
let fuel=sm(t,.68,.24),progress=cap((t-1.32)/.65);
for(let i=0;i<102;i++){
 let k=i*2.4,r=(30+155*rnd(i))*fuel+420*progress**2,X=x+C(k)*r,Y=y+S(k)*r;
 line([[X,Y],[X-C(k)*r*.13,Y-S(k)*r*.13]],i%2?'#ff992a':W,1.6,hit);
 if(i%6===0)flare(X,Y,11,12,'#ff6a0b',hit*.91)
}
function track(q){return q<.46?[x-146*S(q/.46*P*.5),y+128*(q/.46)**2]:[49+(q-.46)*766,471-(q-.46)*736]}
const [X,Y]=track(progress);
if(t>.62){
 for(let j=22;j>=0;j--){
  let a=j/22,[X0,Y0]=track(M.max(0,progress-a*.48)),w=(1-a)*37+4;
  flare(X0,Y0,2*w,2*w,red,.24*(1-sm(t,1.97,.19)));
  ellipse(X0,Y0,w,w*.92,'#ff2811',.91*(1-sm(t,1.94,.25)))
 }
 for(let j=0;j<28;j++){
  let ps=[];
  for(let i=0;i<=28;i++){let q=i/28, [A,B]=track(M.max(0,progress-q*(.23+.31*rnd(j))));
   let z=(j-14)*(1.2+1.8*S(q*P))+9*S(j+t*17-q*13);
   ps.push([A+z,B+z+q*19*S(j+q*6+t*12)])}
  line(ps,M.abs(j-14)<3?'#fffabe':M.abs(j-14)<7?'#ff8617':red,9-5*rnd(j),1-sm(t,1.98,.21))
 }
 for(let j=17;j>=0;j--){
  let a=j/17,[A,B]=track(M.max(0,progress-a*.34)),w=(1-a)*23+3;
  flare(A,B,1.95*w,1.95*w,'#ff950b',.43*(1-sm(t,1.97,.19)))
 }
 flare(X,Y,121,121,red,1);flare(X,Y,57,57,'#ffac12',1);star(X,Y,26,W)
}
for(let j=0;j<83;j++){
 let A=(830+rnd(j)*600-run*800)%610-110,B=rnd(j+100)*750;
 line([[A,B],[A-146,B+140]],j%3?'#ff5b20':'#ffdb92',.54+rnd(j),run*(1-sm(t,2.02,.32))*.71)
}
if(t>2.02){
 let path=[[0,540],[102,413],[89,462],[204,315],[157,407],[317,229],[271,315],[415,82]],q=sm(t,2.02,.17)*(1-sm(t,2.34,.39));
 for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[v,z]=path[i];bolt(a,b,v,z,goldArc,q,seed+i*173,2.6);bolt(a,b,a+135*S(51*i),b+119*C(i),goldArc,q*.85,seed+i,.9)}
 beam(path,goldArc,q,2.5);flare(x,y,208,250,goldArc,q*.85)
}
const sh=M.exp(-M.abs(u)*12);
flare(x,y,570,735,'#ffab29',sh);flare(x,y,461,11,W,sh)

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
