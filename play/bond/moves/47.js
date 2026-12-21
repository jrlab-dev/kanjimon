Kizuna.drawers["47"]=function jointCut(screen,mons,fx,hand){
 const canvas=document.createElement('canvas');canvas.width=780;canvas.height=1688;
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';screen.append(canvas);
 mons.forEach(el=>el.style.zIndex=501);
 const c=canvas.getContext('2d'),M=Math,P=M.PI,T=P*2,C=M.cos,S=M.sin,rnd=i=>((S(i*137.777+6.2)*41025.3)%1+1)%1;
 const cap=n=>M.max(0,M.min(1,n)),sm=(t,b,d)=>cap((t-b)/d)**2*(3-2*cap((t-b)/d)),pop=(t,b,d)=>1-(1-cap((t-b)/d))**3;
 const cold='#45e8ff',hot='#ffe75f',gold='#ffe79f',W='#fffde4';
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
   g.addColorStop(0,i?'#392114':'#071a50');g.addColorStop(.36,i?'#924015':'#12566b');g.addColorStop(.74,i?'#ffae1e':'#00877d');g.addColorStop(1,i?'#330f25':'#06154e');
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
  const dusk=fx.word==='広大無辺',u=t-2.29,e=sm(t,0,.47),out=sm(t,2.38,.53),turn=sm(t,.4,1.87);
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);canvas.style.opacity=1-out;
  const x=195,h=363, color=dusk?'#916eff':'#4bffcc', light=dusk?'#5edbff':'#ffd252';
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
  const shake=6*M.exp(-M.abs(u)*8);
  c.save();c.translate(shake*S(75*t),shake*C(83*t));
  c.fillStyle=grad(0,844,dusk?['#0a031e','#24124e','#080725','#070317']:['#060a36','#124564','#312867','#080b23']);c.fillRect(-15,-15,430,880);
  flare(x,300,270,450,color,.33);
  for(let j=0;j<330;j++){
    let b=2.4*j+.1*t,rad=(rnd(j)*610+610-35*t-182*turn)%610,l=.6+rnd(j-30)**6*3.5;
    let X=x+C(b)*rad,Y=312+S(b)*rad;
    if(l>3)star(X,Y,l*(.8+.4*C(4*t+j)),j%2?W:color);
    else ellipse(X,Y,l*.6,l*.6,j%2?W:light,.65)
  }
  if(dusk){
   const y=320,collapse=sm(t,1.8,.38),rush=pop(t,2.19,.48),k=1-.95*collapse;
   for(let j=0;j<17;j++){
    let q=(j/17+.18*t+.18*turn)%1,r=16+755*q**2.8;
    let ps=Array.from({length:7},(_,i)=>{let p=T*i/6+q*1.16-t*.4;return [x+C(p)*r,y+S(p)*r*1.12]});
    line(ps,j%3?'#ad71ff':'#51daff',.5+1.4*q,.6*e*(1-rush));
    if(j%3===0)line(ps.slice(2,4),W,2.5*q,.87*e*(1-rush))
   }
   for(let j=0;j<136;j++){
    let b=2.4*j+.26*t,rad=((rnd(j)*1.33+3-t*.45-turn*.47)%1)*495+64;
    let l=rad*(.09+.5*rnd(j-2)**5)*(.2+turn);
    line([[x+C(b)*rad,y+S(b)*rad],[x+C(b+.028)*(rad+l),y+S(b+.028)*(rad+l)]],j%2?'#bc83ff':'#94cfff',.3+1.2*rnd(j),.71*e)
   }
   // Four faces of a hollow, rotating square tunnel. The far end opens out beyond the screen.
   const size=(.29+.71*pop(t,0,1))*(1+.1*turn)*k+10*rush;
   const proj=(i,j)=>{
    let a=i*T/4+t*.85+j*.073+.53+turn*1.37,z=1+j*.166;
    const X=C(a)*154,Y=S(a)*172;
    let w=size/(z+.18*C(a+t*2)+.11*S(a-t));
    return [x+w*X,y+w*Y]
   };
   flare(x,y,285*k,248*k,'#903cff',.9);
   for(let i=0;i<4;i++)for(let j=16;j>=0;j--){
    let A=proj(i,j),B=proj(i+1,j),D=proj(i,j+1),E=proj(i+1,j+1);
    let col=i%2?'#7b20e4':'#163bc9',lit=.55+.42*C(t*5+j*.33+i*2);
    face([A,B,E,D],'#080522',.97);
    face([A,B,D],col,.63*lit);
    face([D,B,E],i%2?'#ad77ff':'#47c6ff',.38*lit);
    line([A,B,D],i%2?'#eb9aff':'#96ffff',j===0?1.85:.6,(.94-j*.042)*(.5+.5*lit));
    if(j===0)beam([A,B],i%2?'#b04bff':'#24a9ff',.91,1.13)
   }
   face([0,1,2,3].map(i=>proj(i,17)),'#02020c');
   for(let i=0;i<4;i++){
     const pts=[proj(i,0),proj(i+1,0),proj(i+1,1),proj(i,1)];
     line(pts,i%2?'#ff8fe4':'#69dfff',3,.86);
     let [X,Y]=proj(i,0);flare(X,Y,43,43,i%2?'#ff54df':'#509cff',.78);star(X,Y,7,W)
   }
   for(let j=0;j<33;j++){
     let a=(t*1.5+rnd(j))%1,b=1.74*j+t*.87;
     let r=(61+206*(1-a))*size;
     line([[x+C(b)*r,y+S(b)*r],[x+C(b+.02)*r*.9,y+S(b+.02)*r*.9]],j%3?light:W,.94,.59*S(a*P))
   }
   if(t<2.33)for(let j=0;j<3;j++){
    let a=.16*S(t*3+j)+j*.84,r=178-24*j;
    ellipse(x,y,r*size,r*size*.19,j%2?light:'#eda1ff',.65,.94,a)
   }
   if(t>1.9){flare(x,y,290,9,'#de91ff',sm(t,1.9,.22)*(1-rush));flare(x,y,5,410,'#a362ff',collapse*(1-rush))}
   if(t>2.16)for(let i=0;i<42;i++){
    let b=i*2.4+.25,q=rnd(i)*.8+1,r=450*rush*q;
    line([[x+C(b)*r,y+S(b)*r],[x+C(b)*r*.39,y+S(b)*r*.39]],i%2?color:W,1.5,1-out)
   }
   flare(x,y,380,610,'#aa57ff',.63*M.exp(-M.abs(u)*6))
  }else{
   const grow=sm(t,.12,2.17),day=sm(t,.43,1.58),r=11+139*grow+312*pop(t,2.1,.52),y=408-104*day;
   const sky=grad(0,433,['#02244c','#076c84','#37baa6','#ffde82','#ff7924']);
   c.globalAlpha=day*.7;c.fillStyle=sky;c.fillRect(-10,-10,420,450);c.globalAlpha=1;
   for(let j=0;j<65;j++){
    let b=T*(j/65+t*.024),k=.001+.033*rnd(j),r0=580*rnd(j+5)+100;
    face([[x,y],[x+r0*C(b),y+r0*S(b)],[x+r0*C(b+k),y+r0*S(b+k)]],j%2?'#ffe47e':'#bafff5',(.07+.25*rnd(j-9))*day)
   }
   flare(x,y,r*2.52,r*2.52,'#28ffc9',.88);
   let g=c.createRadialGradient(x,y,0,x,y,r);
   for(let [p,k] of [[0,'#fffeef'],[.09,'#fff7a9'],[.26,'#ffe475'],[.46,'#94ffbf'],[.68,'#34fadc'],[.9,'#0dd7c4'],[.985,'#c5ffe1'],[1,'#fffcea']])g.addColorStop(p,k);
   ellipse(x,y,r,r,g,.92);ellipse(x,y,r+3,r+3,W,.8,1.8);
   for(let j=0;j<10;j++){
    let a=j*T/10+t*.19;
    ellipse(x,y,r*(1+.09*S(t*3+j)),r*(.42+.33*S(j+t*3)),'#fffbd2',.45,1,a)
   }
   for(let j=0;j<96;j++){
    let a=T*j/96+t*(.28+j%2*.4),R=r*(1.2+.2*S(a*4+t)+.15*rnd(j));
    let X=x+R*C(a),Y=y+R*S(a);
    star(X,Y,1+5*rnd(j),W);if(j%6===0)flare(X,Y,12,11,'#99ffbe',.8)
   }
   flare(x,y,322,5,'#fff970',.8);flare(x,y,8,226,'#fff9bc',.64);star(x,y,15+25*grow,W)
   for(let j=0;j<4;j++){
    const ps=Array.from({length:81},(_,i)=>{let v=i*5-5;return[v,439-(26+86*M.abs(v-195)/195+11*S(i*.58+j)+8*rnd(i+j*235))*(1-j*.205)*sm(t,j*.12,.79)]});
    face([...ps,[400,449],[-10,449]],['#499ca3','#207693','#124164','#0b2145'][j]);line(ps,'#ffeaa2',1.1,.76)
   }
   c.fillStyle=grad(433,799,['#338c9a','#103758','#090f2b','#090b22']);c.fillRect(-10,433,430,435)
   for(let i=0;i<110;i++){
    let X=x+S(42*i+2*t)*rnd(i)*86,Y=434+200*rnd(i+45)**2;
    line([[X-20+10*C(i+t),Y],[X+20-9*C(i+t),Y]],i%2?'#fff7bc':'#80ffe0',1.5,.75*day*(1-(Y-433)/213))
   }
   for(let j=0;j<7;j++){let q=(t*.9+j/7)%1;ellipse(x,436+q*164,26+360*q,7+q*41,'#8cfde4',.7*(1-q),1.4)}
   flare(x,433,290,12,'#fff793',.88);
   flare(x,y,570,685,'#fff8c4',.97*M.exp(-M.abs(u)*3.8))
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
