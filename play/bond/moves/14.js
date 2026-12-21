Kizuna.drawers["14"]=function jointCut(screen,mons,fx,hand){
 const canvas=document.createElement('canvas');canvas.width=780;canvas.height=1688;
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';screen.append(canvas);
 mons.forEach(el=>el.style.zIndex=501);
 const c=canvas.getContext('2d'),M=Math,P=M.PI,T=P*2,C=M.cos,S=M.sin,rnd=i=>((S(i*137.777+6.2)*41025.3)%1+1)%1;
 const cap=n=>M.max(0,M.min(1,n)),sm=(t,b,d)=>cap((t-b)/d)**2*(3-2*cap((t-b)/d)),pop=(t,b,d)=>1-(1-cap((t-b)/d))**3;
 const cold='#ffac3e',hot='#ff4021',gold='#ffe058',W='#fffde4';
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
   g.addColorStop(0,i?'#30041a':'#400b24');g.addColorStop(.36,i?'#c42114':'#98370c');g.addColorStop(.74,i?'#ed3016':'#f48f0d');g.addColorStop(1,i?'#330f25':'#06154e');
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
  // 七つの影から力を集め、八拍目にばねを解放。落下・着地の判定は元の一回だけ。
const dt=.185,first=.265,kick=first+7*dt,beat=(t-first)/dt,load=sm(t,.1,1.44),flight=cap((t-kick)/(2.29-kick)),rise=4*flight*(1-flight);
const Y=458,cream='#ffedb1',ink='#351331',go=pop(t,kick,.26),punch=M.exp(-M.abs(u)*12);
c.fillStyle=grad(0,844,['#350c46','#c82c31','#ffad26','#75192b','#180b32']);c.fillRect(0,0,390,844);
for(let j=0;j<35;j++){
 let k=j*T/35+t*.12;
 face([[x,388],[x+C(k)*600,388+S(k)*600],[x+C(k+.076)*600,388+S(k+.076)*600]],'#ffdc68',.16+go*.29)
}
flare(x,360,300,423,'#ffb024',.64);
for(let side of [-1,1])for(let i=0;i<3;i++){
 let X=x+side*(182-36*i),H=150+6*S(t*4+i)+side*45+i*19;
 ellipse(X,H,67-i*11,7,cream,.73);ellipse(X,H-8,36-i*8,11,cream,.75)
}
for(let j=0;j<3;j++){
 let y=Y+85+36*j;
 face([[-10,y],[400,y],[400,850],[-10,850]],['#ac2434','#6b1232','#250c2b'][j]);
 for(let i=-1;i<=8;i++)for(let z=0;z<4;z++)ellipse(54*i+(j%2)*27,y+24,27-z*6,27-z*6,cream,.34,1.6)
}
function doll(X,H,r,tilt,squish,hero){
 c.save();c.translate(X,H);c.rotate(tilt);c.scale(r/100/squish,r/100*squish);
 const shape=new Path2D('M-79 77 C-123 37 -94 -109 0 -109 C94 -109 123 37 79 77 Q61 100 0 100 Q-59 100 -79 77Z');
 c.fillStyle=grad(-111,100,['#ff9960','#ff3518','#ee0c1b','#920728']);c.fill(shape);
 c.strokeStyle=cream;c.lineWidth=7;c.stroke(shape);c.strokeStyle=ink;c.lineWidth=3;c.stroke(shape);
 ellipse(0,-26,82,58,'#710921');ellipse(0,-27,79,54,'#ffedc3');ellipse(0,-35,72,43,'#fff9e2');
 for(let s of [-1,1]){
  c.save();c.scale(s,1);
  ellipse(58,-7,12,6,'#ff7767');
  ellipse(34,-25,13,16,ink);ellipse(30,-30,5,5,W);
  line([[12,-39],[49,-58],[64,-59]],ink,9);line([[16,-40],[49,-64]],ink,4);
  line([[5,7],[19,1],[35,8],[54,2]],ink,6);
  for(let z=0;z<3;z++)line([[49+z*12,33-z*6],[34+z*14,70-z*6]],'#ffcf51',6);
  c.restore()
 }
 if(hero){
  c.textAlign='center';c.textBaseline='middle';c.font='1000 61px sans-serif';c.lineWidth=4;c.strokeStyle='#96092a';c.strokeText('八',0,61);
  c.fillStyle='#ffea69';c.fillText('八',0,61);star(68,-62,13,W)
 }else line([[-21,66],[0,40],[21,66]],cream,8);
 c.restore()
}
// Wind the spring a little tighter with each landing.
const length=104-load*73+go*102-101*sm(t,1.96,.33)+13*S(33*u)*punch;
ellipse(x,536,100+61*punch,16+8*punch,ink,.42);
for(let i=0;i<6;i++){
 let y=532-length*(i+1)/6;
 ellipse(x,y,46,9,ink,1,8,-.11);ellipse(x,y,46,9,'#ffa61b',1,5,-.11);ellipse(x,y,46,9,'#fff6a7',.96,1.8,-.11)
}
let H=530-length;
for(let [w,col] of [[20,ink],[14,'#f7920a'],[6,cream]])line([[x-64,H],[x+64,H]],col,w);
for(let i=0;i<7;i++){
 let q=beat-i,side=i%2===0?-1:1,X=33+54*i,B=217-64*S(i*P/6);
 if(q>=0&&q<7.7){
  let power=1-sm(beat,6.75,.48),z=sm(beat,6.62,.57);
  if(power>0){
   let X0=X+(x-X)*z,B0=B+(431-B)*z;
   flare(X0,B0,53,62,'#ffe23b',power*.82);doll(X0,B0,21*power,(i-3)*.47,.97,false)
  }
 }
 if(q>=-1&&q<.55){
  let p=cap(q+1),X0=x+side*229*(1-p),B=H-38-172*S(p*P)-100*(1-p);
  if(q<0)doll(X0,B,38,side*p*T,.97,false);
  else{flare(x,H-31,139,85,'#ffef82',1-q/.55);star(x,H-23,31*(1-q/.55),W)}
 }
}
let grow=sm(t,kick-.11,.29),height=42+69*grow;
let squeeze=1-.23*sm(t,1.34,.18)+.23*go+.075*S(P*flight*2)-.28*punch+.09*S(30*u)*punch;
let bottom=H-7-111*rise;
if(t>1.29){
 let r=height*sm(t,1.29,.21),y=bottom-r*squeeze;
 if(t>kick){
  for(let i=0;i<53;i++){
   let A=rnd(i)*402,B=(rnd(i*2)*700+890*(t-kick))%700;
   line([[A,B],[A,B-14-78*rnd(i+17)]],cream,.7+rnd(i)*2,.7)
  }
  flare(x,y,204,208,'#ff9e23',.91)
 }
 doll(x,y,r,.12*S(flight*T),squeeze,true)
}
if(t>kick)for(let j=0;j<82;j++){
 let age=t-kick,X=rnd(j)*390+29*C(j+t*6),B=495-(432+1092*rnd(120+j))*age+873*age*age;
 c.save();c.translate(X,B);c.rotate(t*7+j);c.fillStyle=[cream,'#fee34c','#f42525','#ffffff'][j%4];c.fillRect(-3,-5,6,11*S(t*6+j));c.restore()
}
if(u>=0){
 ellipse(x,537,96+460*pop(u,0,.48),21+83*pop(u,0,.48),cream,1-sm(u,.08,.36),7);
 flare(x,524,340,113,'#ffdb35',punch);
 for(let i=0;i<22;i++){let k=-P*rnd(i),r=109+230*pop(u,0,.43);star(x+r*C(k),537+r*S(k),13*rnd(i),W)}
}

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
