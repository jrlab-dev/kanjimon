// えいごモン naha/island-world.js のバッチ描画器を共用。住民の字から村の景色を再現する。
window.kanjiLand = function(THREE, scene, chars='',plantings=[],words=[]) {
  const album=new Set(words),known=w=>album.has(w);
  const W = THREE;
  const positions = [], colors = [], normals = [];
  const limits = [];
  const transform = new W.Object3D();
  const boxShape = new W.BoxGeometry(1,1,1).toNonIndexed();
  const cylinder = new W.CylinderGeometry(.5,.5,1,10,1).toNonIndexed();
  const pebble = new W.IcosahedronGeometry(.5,0);
  const ball = new W.SphereGeometry(.5,10,6).toNonIndexed();
  const color = new W.Color(), point = new W.Vector3(), normal = new W.Vector3(), normalMatrix = new W.Matrix3();
  let seed = 58224;
  function rand() { seed = (Math.imul(1664525,seed)+1013904223) >>> 0; return seed / 4294967296; }
  function vertex(x,y,z,nx,ny,nz) {
    positions.push(x,y,z); normals.push(nx,ny,nz); colors.push(color.r,color.g,color.b);
  }
  function shape(geo,x,y,z,sx,sy,sz,tint,rx=0,ry=0,rz=0) {
    transform.position.set(x,y,z); transform.scale.set(sx,sy,sz); transform.rotation.set(rx,ry,rz); transform.updateMatrix();
    color.set(tint);
    normalMatrix.getNormalMatrix(transform.matrix);
    const p=geo.attributes.position,n=geo.attributes.normal;
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(transform.matrix); normal.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize();
      vertex(point.x,point.y,point.z,normal.x,normal.y,normal.z);
    }
  }
  function box(...args){ shape(boxShape,...args); }
  function cyl(...args){ shape(cylinder,...args); }
  function tri(a,b,c,tint) {
    const ab=new W.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]), ac=new W.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
    const n=ab.cross(ac).normalize(); color.set(tint);
    for (const p of [a,b,c]) vertex(...p,n.x,n.y,n.z);
  }
  function quad(a,b,c,d,tint){ tri(a,b,c,tint);tri(a,c,d,tint); }
  function rod(a,b,r,tint) {
    const delta=new W.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const len=delta.length();
    const q=new W.Quaternion().setFromUnitVectors(new W.Vector3(0,1,0),delta.normalize());
    const e=new W.Euler().setFromQuaternion(q);
    cyl((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r*2,len,r*2,tint,e.x,e.y,e.z);
  }
  function batch(name,cast=true){
    const g=new W.BufferGeometry();
    for(const [k,v] of [['position',positions],['normal',normals],['color',colors]]) g.setAttribute(k,new W.Float32BufferAttribute(v,3));
    const mesh=new W.Mesh(g,new W.MeshLambertMaterial({vertexColors:true,side:W.DoubleSide}));
    mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);
    positions.length=0; normals.length=0; colors.length=0;return mesh;
  }
  const has=c=>chars.includes(c), school=has('一'), water=has('水'), bridge=has('橋');
  const train=known('電車')||has('駅')&&has('車')&&has('電'), cart=!train&&has('力')&&has('車');
  const pi=Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs;
  const cap=new W.ConeGeometry(.5,1,9).toNonIndexed();
  function blob(x,y,z,w,h,d,col){shape(pebble,x,y,z,w,h,d,col)}
  function cone(x,y,z,w,h,d,col){shape(cap,x,y,z,w,h,d,col)}
  function stop(x,z,w,d){limits.push([x,z,w/2+.2,d/2+.2]);}
  function blocked(x,z){
    return abs(x)>17||abs(z)>17||(water&&abs(x-8)<1.13&&(!bridge||abs(z-4)>.8))||
      limits.some(([cx,cz,dx,dz])=>abs(cx-x)<dx&&abs(cz-z)<dz);
  }
  const ground=()=>0;
  const tau=Math.PI*2,shadeSpots=[];
  function shadow(x,z,w,d,y=.036){shadeSpots.push([x,z,w,d,y]);}
  function softShadows(){
    const pixels=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
      pixels.set([255,255,255,Math.round(133*Math.max(0,1-d*d)**2)],i*4);
    }
    const tex=new W.DataTexture(pixels,64,64);tex.magFilter=W.LinearFilter;tex.needsUpdate=true;
    const mat=new W.MeshBasicMaterial({map:tex,color:0x35281e,transparent:true,depthWrite:false});
    const pads=new W.InstancedMesh(new W.PlaneGeometry(),mat,shadeSpots.length);
    pads.name='建物と草花の足元';
    shadeSpots.forEach(([x,z,w,d,y],i)=>{
      transform.position.set(x,y,z);transform.rotation.set(-Math.PI/2,0,0);transform.scale.set(w,d,1);
      transform.updateMatrix();pads.setMatrixAt(i,transform.matrix);
    });
    scene.add(pads);
  }
  function grain(mesh){
    const pixels=new Uint8Array(128*128*4);
    let s=8647;
    for(let i=0;i<128*128;i++){
      s=(Math.imul(s,1664525)+1013904223)>>>0;
      const v=255-(s>>>26);
      pixels.set([v,v,v,255],i*4);
    }
    const tex=new W.DataTexture(pixels,128,128);
    tex.wrapS=tex.wrapT=W.RepeatWrapping;tex.generateMipmaps=true;
    tex.magFilter=W.LinearFilter;tex.minFilter=W.LinearMipmapLinearFilter;tex.needsUpdate=true;
    const p=mesh.geometry.attributes.position,uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)*.43;uv[2*i+1]=(p.getZ(i)+p.getY(i))*.43;}
    mesh.geometry.setAttribute('uv',new W.BufferAttribute(uv,2));
    mesh.material.map=tex;mesh.material.color.setScalar(1.12);
  }
  // 琉球石灰岩の面取り。側面と、角の落ちた小口に別々の光を受ける。
  function paver(x,z,tint){
    const loop=(w,d,y,c)=>[[x-w+c,y,z+d],[x+w-c,y,z+d],[x+w,y,z+d-c],[x+w,y,z-d+c],
      [x+w-c,y,z-d],[x-w+c,y,z-d],[x-w,y,z-d+c],[x-w,y,z+d-c]];
    const a=loop(.391,.355,.02,.049),b=loop(.371,.335,.044,.047);
    for(let i=0;i<8;i++){
      let j=(i+1)%8;
      quad(a[i],a[j],b[j],b[i],tint);
      if(i>0&&i<7)tri(b[0],b[i],b[j],tint);
    }
  }
  // 小さなハイビスカスと、白い島の花。草丈を低くし、歩ける場所を保つ。
  function bloom(x,z,r,c,y=ground(x,z)){
    shadow(x,z,r*2.5,r*2.2,y+.022);
    for(let i=0;i<6;i++){
      const a=i*tau/6,dx=Math.cos(a),dz=Math.sin(a);
      shape(pebble,x+r*.49*dx,y+.19*r,z+r*.49*dz,1.21*r,.34*r,.56*r,
            [0x48995c,0x74b755,0x29775c][i%3],0,-a,.39);
    }
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      shape(pebble,x+.30*r*Math.cos(a),y+.5*r,z+.30*r*Math.sin(a),.79*r,.35*r,.53*r,c,0,-a,.4);
    }
    shape(pebble,x,y+.66*r,z,.41*r,.39*r,.4*r,0xffc338);
  }
  function blossoms(x,z,r){
    bloom(x,z,.35*r,0xff5343);bloom(x-.41*r,z+.08*r,.214*r,0xffefc3);
    bloom(x+.39*r,z-.05*r,.25*r,0xff9840);
  }
  function shop(x,z,w,paint,awning) {
    const h=2.3,d=3.0,y=ground(x,z),front=z+d/2;
    limits.push([x,z,w/2+.19,d/2+.22]);
    box(x,y+.17,z,w+.26,.34,d+.24,'#ae9677');
    box(x,y+h/2+.25,z,w,h,d,paint);
    for(const xx of [-1,1])box(x+xx*(w/2-.12),y+1.38,front+.02,.16,2.23,.14,'#744e39');
    box(x,y+h+.23,z,w+.55,.24,d+.48,'#804a36');
    const roof=y+h+.38, peak=roof+1.13, e=w/2+.39, f=d/2+.34, ridge=Math.max(.35,e-.97);
    const a=[x-e,roof,z+f], b=[x+e,roof,z+f], c=[x+e,roof,z-f],v=[x-e,roof,z-f],l=[x-ridge,peak,z],r=[x+ridge,peak,z];
    quad(a,b,r,l,'#cc6949');quad(v,l,r,c,'#ba5a41');tri(c,r,b,'#a94d36');tri(a,l,v,'#c06445');
    for(const sign of [-1,1]){
      for(let k=-Math.floor(e/.30);k<=Math.floor(e/.30);k++){
        const xx=k*.3,run=Math.min(1,(e-Math.abs(xx))/(e-ridge));
        rod([x+xx,roof+.018,z+sign*f],[x+xx,roof+.018+run*(peak-roof),z+sign*f*(1-run)],.042,k%2?'#de8055':'#ed9566');
      }
    }
    for(const p of [a,v])rod(p,l,.082,'#ec956d');
    for(const p of [b,c])rod(p,r,.082,'#e78d62');
    rod(l,r,.112,'#e29871');
    const door=x+w*.25,windowX=x-w*.20;
    box(door,y+.97,front+.04,.78,1.54,.1,'#533f38');
    for(let i=0;i<3;i++)box(door-.23+i*.23,y+1.05,front+.114,.054,1.35,.05,'#ad7853');
    box(windowX,y+1.27,front+.06,w*.36,.88,.12,'#395c5b');
    for(const i of [-1,0,1])box(windowX+i*w*.14,y+1.27,front+.14,.075,.9,.065,'#eed7ac');
    box(windowX,y+1.26,front+.15,w*.37,.07,.08,'#eed7ac');
    const n=11;
    for(let i=0;i<n;i++){
      const xx=x-w/2+(i+.5)*w/n,tint=i%2?'#fff0c8':awning;
      box(xx,y+1.99,front+.45,w/n,.11,.99,tint,.15,0,0);
      box(xx,y+1.83,front+.91,w/n,.24,.08,tint);
    }
    for(const xx of [x-w*.46,x+w*.46])box(xx,y+.91,front+.85,.08,1.84,.08,'#805738');
    box(windowX,y+.64,front+.42,w*.41,.58,.53,'#a56e47');
    // 波形の日よけと木箱の縁。売り場の奥行きが分かるよう、窓の下に板を重ねる。
    shadow(x,front-.04,w*1.55,3.37);
    shadow(windowX,front+.46,w*.77,1.57);
    for(let j=0;j<4;j++)box(windowX,y+.406+.141*j,front+.704,w*.415,.123,.058,
      [0xbb7741,0xcc8648,0xb8723d,0xd59455][j]);
    for(const side of [-1,1]){
      const u=windowX+side*w*.192;
      box(u,y+.64,front+.754,.117,.61,.052,0x8e502d);
      for(const h of [.443,.816])shape(pebble,u,y+h,front+.793,.047,.047,.024,0xffc378);
    }
    box(windowX,y+.948,front+.714,w*.44,.084,.145,0xf1ad62);
    for(let i=0;i<n;i++){
      const xx=x-w/2+(i+.5)*w/n;
      shape(ball,xx,y+1.724,front+.91,w/n,.191,.081,i%2?0xfff0c8:awning);
    }
    for(const side of [-1,1]){
      const u=x+side*w*.46;
      for(let j=0;j<5;j++){
        const h=1.58-j*.115;
        shape(pebble,u+side*Math.sin(j*2)*.073,h,front+.913,.237,.137,.138,
          j%2?0x8aca5a:0x2e975e,0,0,side*(j%2?.44:-.52));
      }
      for(let i=0;i<5;i++){
        const a=i*1.257;
        shape(pebble,u+.066*Math.cos(a),1.405+.066*Math.sin(a),front+.98,.137,.11,.079,
          x<0?0xffbd31:0xff5851);
      }
      shape(pebble,u,1.405,front+1.021,.109,.108,.078,0xffec91);
    }
    if(x<0) {
      for(let i=0;i<14;i++){
        const xx=windowX+(i%7-3)*.241,zz=front+.4+.192*Math.floor(i/7),h=y+1.052;
        shape(ball,xx,h,zz,.263,.259,.254,[0xff9123,0xffcb32,0x9bcb44,0xff7433][i%4]);
        shape(pebble,xx+.046,h+.132,zz,.15,.064,.073,0x4d962f,0,.12,.41);
        if(i<5)shape(ball,xx+.17,h+.182,zz+.108,.248,.255,.247,i%2?0xffae32:0xeb5641);
      }
    } else if(x<3) {
      box(windowX,y+.958,front+.42,w*.39,.06,.46,'#c6dfcf');
      for(let i=0;i<5;i++){
        const fx=windowX+(i-2)*.333,fz=front+.42,fy=y+1.08;
        shape(ball,fx,fy,fz,.46,.198,.211,i%2?0x38b0bb:0x4a93bf,0,-.9);
        shape(ball,fx,fy-.033,fz+.026,.421,.144,.206,0xbdedda,0,-.9);
        shape(pebble,fx-.158,fy,fz-.201,.159,.125,.219,0x2c8091,0,-.9);
        shape(ball,fx+.046,fy+.04,fz+.163,.052,.052,.043,0x21384b);
        shape(pebble,fx,fy+.087,fz,.119,.096,.057,0xffb65b,0,-.9);
      }
    } else for(let i=0;i<5;i++){
      const fx=windowX+(i-2)*.24;
      cyl(fx,y+1,front+.4,.19,.20,.19,'#9c6848');
      shape(pebble,fx,y+1.15,front+.4,.24,.23,.25,'#63935b');
      shape(ball,fx,y+1.26,front+.42,.13,.1,.13,i%2?'#e87b80':'#f8dd82');
    }
    for(const side of [-1,1]){
      box(x+side*(w/2+.03),y+1.36,z,.06,.87,1.09,'#4f6961');
      for(const iz of [-1,0,1])box(x+side*(w/2+.07),y+1.36,z+iz*.4,.07,.95,.07,'#eed8b0');
    }
  }

  function tree(x,z,s=1,pink=false){
    shadow(x,z,1.7*s,1.4*s);
    cyl(x,s*.65,z,s*.26,s*1.3,s*.26,0x926243);
    if(abs(x)<17&&abs(z)<17)for(let j=0;j<24;j++){
      const a=j*2.4,k=Math.sin(j*1.71),r=s*(.66+.15*k);
      blob(x+cos(a)*r,s*(1.84+k*.59),z+sin(a)*r,s*.82,s*.73,s*.82,pink?[0xffa7b2,0xffc6ca,0xf4879f][j%3]:[0x348953,0x6ab543,0x97d957][j%3]);
    }
    for(const [dx,y,dz,w,col] of [[-.43,1.46,-.18,1.5,0x3c995d],[.45,1.62,0,1.57,0x6dbc4c],[0,2,.12,1.8,0x88cd4d]]){
      blob(x+dx*s,s*y,z+dz*s,w*s,w*s,w*s,pink?(y===2?0xffbaca:0xfb8fab):col);
    }
  }
  box(0,-.18,0,85,.36,85,0x90c867);
  // Leave space behind the south playground for the camera when zooming in.
  for(let i=0;i<28;i++){
    const edge=8*Math.max(0,Math.min(1,sin(i*pi/14)*3));
    const a=i*2*pi/28,r=31+edge+rand()*6,h=6+rand()*10;
    blob(cos(a)*r,-.8,sin(a)*r,18,h*1.9,16,i%2?0x6db8a2:0x659faf);
    blob(cos(a)*(25+edge),-.4,sin(a)*(25+edge),12,5+rand()*5,10,0x7bbe6c);
    for(let j=0;j<2;j++){
      const t=a+j*.1;
      const radius=19+10*Math.max(0,Math.min(1,sin(t)*3));
      tree(cos(t)*radius,sin(t)*radius,1+rand()*.55);
    }
    if(i%4===0)for(let j=-1;j<=1;j++)blob(28*cos(a)+j*2,10+rand()*3,28*sin(a),7,3,5,0xfffdf0);
  }
  function path(x,z,w,d){
    const y=w>d ? .002 : 0;
    box(x,.003+y,z,w,.012,d,0xe6b969);box(x,.01+y,z,w-.18,.012,d-.18,0xefd199);
  }
  path(0,7.3,2.45,20);path(-4,4,22,1.92);path(12.8,4,7.6,1.92);
  path(-3.9,-1.8,1.5,13.4);path(-4.8,-8.35,3.3,1.3);
  for(let i=0;i<70;i++){
    const x=rand()*1.9-.95,z=rand()*14-1.5;
    cyl(x,.017,z,.07+rand()*.2,.009,.08, i%2?0xf2c981:0xffedb4);
  }
  for(let i=0;i<490;i++){
    const x=rand()*30-15,z=rand()*30-15;
    if(abs(x)<1.4||abs(z-4)<1.2||abs(x-8)<1.1||abs(x+4)<.82||abs(x)<3.2&&z<-2&&z>-6)continue;
    for(const j of [-1,0,1])tri([x+j*.07,0,z],[x+.07+j*.07,0,z],[x+j*.12,.12+rand()*.1,z-.07],j?0x80bc52:0x70ad44);
    if(i%7===0)blob(x,.14,z,.16,.14,.16,i%3?0xffffdb:0xffb443);
  }
  if(has('山')){
    cone(12,2,-9,9,6,9,0x509d90);cone(12,4.22,-9,2.48,1.62,2.48,0xfffbea);stop(12,-9,6,6);
  }
  // School promenade and local shops use えいごモン's island masonry and market parts.
  for(let i=0;i<24;i++)for(let j=-1;j<=1;j++)
    paver(j*.785,-1.01+i*.718,[0xfadcae,0xffe4bd,0xefcea4,0xffe4b6][Math.floor(rand()*4)]);
  for(let i=-18;i<=8;i++)if(Math.abs(i)>1)for(const z of [3.63,4.35])
    paver(i*.785,z,[0xecc699,0xf5d3a1,0xfbdba5][Math.floor(rand()*3)]);
  for(const side of [-1,1]){
    for(let j=0;j<7;j++)blossoms(side*(1.57+rand()*.4),.14+j*.43,.58+rand()*.38);
    for(let j=0;j<6;j++)blossoms(side*(2.38+rand()*.63),.26+j*.46,.76);
    for(let i=0;i<22;i++){
      const h=.22+.25*rand(),a=rand()*6.28,r=1.56+rand()*1.2;
      for(let k=0;k<4;k++)tri([side*r,0,5+i*.28],[side*r+.09,0,5+i*.28],[side*r+.2*cos(k+a),h,5+i*.28+.2*sin(k+a)],k%2?0x46a059:0x78b542)
    }
  }
  for(let i=0;i<30;i++){
    const x=-14+rand()*27,z=5+rand()*10,r=.6+rand()*.6;
    if(abs(x-8)>1.85&&abs(x)>1.9&&abs(x+6)>2.5)blossoms(x,z,r);
  }
  grain(batch('野原と里山',false));
  const stores=[];
  for(const [x,z,w,paint,awning] of [[-11.7,-.5,4.2,'#f9dea1','#d44938'],[12.35,-2.15,4.2,'#ffecbe','#259890']]){
    shop(x,z,w,paint,awning);
    const stall=batch('村の商店');stores.push({stall,x,z,w});grain(stall)
  }
  const wall=school?0xffebc2:0xb4b5ac,roof=school?0xe74c34:0x777e87,beam=school?0xae572a:0x67655e;
  const trim=school?0xfffaf1:0xbfc2b6,glass=school?0x68cce7:0x667184;
  function gable(x,y,z,w,d,h,tint){
    const tilt=Math.atan2(h,d/2),len=Math.hypot(h,d/2);
    for(const side of [-1,1]){
      box(x,y+h/2,z+side*d/4,w,.14,len,tint,side*tilt);
      box(x,y-.07,z+side*d/2,w,.11,.08,beam);
      const sx=x+side*(w/2-.24);
      tri([sx,y,z-d/2],[sx,y+h,z],[sx,y,z+d/2],wall);
    }
    // Rounded terracotta tiles over the school eaves.
    for(let i=-Math.floor(w/.43);i<=Math.floor(w/.43);i++){
      const u=x+i*.21;
      for(const a of [-1,1])rod([u,y+.075,z+a*d/2],[u,y+h+.075,z],.039,tint===0x2f8290?0x428993:school?(i%2?0xef7745:0xff945c):0x939398)
    }
    cyl(x,y+h+.05,z,.18,w,.18,tint,0,0,pi/2);
  }
  stop(0,-4,6,3.25);
  box(0,1.48,-4,6,2.96,3,wall);gable(0,2.99,-4,6.6,3.56,.82,roof);
  for(const y of [.15,1.52,2.91])box(0,y,-4,6.08,.15,3.08,beam);
  for(const x of [-2.9,-1.75,-.7,.7,1.75,2.9])box(x,1.48,-2.46,.1,2.96,.11,beam);
  function win(x,y,z,ry=0){
    const frame=(dy,w,h,offset,col)=>box(x+sin(ry)*offset,y+dy,z+cos(ry)*offset,w,h,.055,col,0,ry);
    frame(0,.93,1,0,trim);frame(0,.78,.85,.036,glass);frame(0,.046,.86,.077,trim);
    frame(.16,.82,.055,.076,trim);frame(-.5,1,.085,.07,beam);
  }
  for(const side of [-1,1]){
    for(const y of [.88,2.22]){
      for(const x of [1.24,2.32])win(x*side,y,-2.49);
      for(const z of [-3.33,-4.65])win(3*side,y,z,side*pi/2);
    }
    if(!school)box(side*2.32,.87,-2.36,1.1,.16,.05,0x806e5f,0,0,.39*side);
    box(side*1.5,.25,-2.13,1.72,.34,.56,beam);
    for(let j=-3;j<=3;j++)blob(side*1.5+j*.23,.49,-2.14,.45,.49,.48,school?0x63ad38:0x928878);
    if(school)for(let j=-2;j<=2;j++)blob(side*1.5+j*.26,.7,-2.09,.2,.2,.2,j%2?0xff668a:0xffc921);
  }
  box(0,2,-2.52,1.42,4,.84,wall);
  box(0,.82,-2.04,1.08,1.6,.15,beam);
  for(const s of [-1,1]){
    box(s*.245,.95,-1.951,.38,.79,.04,glass);
    box(s*.05,.78,-1.91,.034,.22,.07,0xffce39);
    box(s*.66,2,-2,.1,4,.16,beam);
  }
  box(0,.08,-1.8,1.62,.16,.58,0xc6bfae);box(0,1.7,-1.99,1.76,.15,.85,roof,.13);
  box(0,2.19,-2.05,1.16,.51,.15,beam);box(0,2.19,-1.961,.86,.115,.04,trim);
  box(0,4,-2.54,1.84,.13,1.48,roof);
  for(const [z,w,c] of [[-2.03,1.13,beam],[-1.95,.94,trim]])cyl(0,3.24,z,w,.1,w,c,pi/2);
  for(let i=0;i<12;i++)box(.397*sin(i*pi/6),3.24+.397*cos(i*pi/6),-1.89,.04,.062,.04,0x423e43);
  rod([0,3.24,-1.85],[.25,3.47,-1.85],.035,0x37374c);rod([0,3.24,-1.85],[-.17,3.39,-1.85],.035,0x37374c);
  if(school){
    cyl(0,4.55,-2.48,.055,1,.055,0x805433);
    tri([0,5,-2.46],[0,4.52,-2.46],[.84,4.78,-2.46],0xf83438);
  }else{
    for(const s of [-1,1])box(0,.85,-1.83,1.29,.17,.07,0x8a705b,0,0,.56*s);
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)box((1.65+j*.64)*s,.37,-1.12,.12,.74,.13,0xfff1d8);
    for(const y of [.23,.52])box(2.6*s,y,-1.12,2,.1,.1,0xfff1d8);
    cyl(1.8*s,.87,.53,.09,1.74,.09,0x395f66);
    box(1.8*s,1.79,.53,.31,.47,.31,0xffdc67);cone(1.8*s,2.16,.53,.62,.32,.62,0x326172);
    shadow(1.8*s,.53,.53,.45);
  }
  shadow(0,-2.7,10,6);
  for(const sign of [-1,1])for(let i=0;i<4;i++)blossoms(sign*(1.15+.5*i),-.74,.72);
  const campus=batch('学校');grain(campus);
  for(let i=0;i<12;i++){
    const x=-13.6+(i%6)*.75,z=2.54+Math.floor(i/6)*.72;
    paver(x,z,i%2?0xf1d19c:0xffdfa3)
  }
  if(has('木'))tree(-5,0);
  if(has('林'))for(let i=0;i<3;i++)tree(-6+i*.8,-3-i*.8,.95);
  if(has('森'))for(let i=0;i<9;i++)tree(-9+i%3*1.5,-5-Math.floor(i/3)*1.5,1+rand()*.5);
  if(has('花')){
    tree(4,0,1.25,true);
    for(let j=0;j<42;j++){
      const a=j*2.4,r=.75+j*.025;
      blob(4+r*sin(a),.15,r*cos(a),.28,.35,.28,[0xff6e9d,0xffde3b,0xfff8fa][j%3]);
    }
  }
  if(has('田')){
    box(-6,.02,6.4,4,.035,2.6,0xbc884c);
    for(let i=0;i<4;i++){
      box(-6,.044,5.5+i*.6,3.8,.03,.44,0x75c6b2);
      for(let j=0;j<11;j++)cone(-7.72+j*.34,.2,5.5+i*.6,.26,.4,.25,0x91cd34);
    }
  }
  if(water||known('水車')||known('水力')){
    box(8,.008,0,2,.018,40,0x47cde7);
    for(const x of [6.96,9.04])box(x,.045,0,.12,.094,40,0xc4ad77);
  }
  if(water||known('水車')||known('水力')){
    for(let i=-58;i<59;i++){
      const z=i*.29;
      if(abs(z-4)<1.1||abs(z+2)<1.1)continue;
      for(const side of [-1,1]){
        const x=8+side*(.96+rand()*.15);
        blob(x,.056,z,.24+rand()*.27,.13+rand()*.21,.34+rand()*.24,[0x907765,0xa68e73,0xbba288,0xd7bf90][i*i%3]);
        if(i%6===0)bloom(x+side*.26,z,.19,0xffe586);
      }
    }
  }
  if(bridge){
    for(let j=-6;j<=6;j++)box(8+j*.23,.085,4,.21,.1,2.14,0xc6844d);
    for(const z of [3,5]){
      box(8,.64,z,3.18,.12,.13,0xb83628);
      for(let i=-2;i<=2;i++)box(8+i*.75,.39,z,.12,.72,.12,0xbd392a);
    }
  }
  for(const [c,x,z] of plantings){
    if(c==='木')tree(x,z,.78);
    if(c==='花')for(let i=0;i<8;i++)blob(x+.36*sin(i*2.4),.14,z+.36*cos(i*2.4),.28,.32,.28,[0xff992e,0xff5584,0xf7ffeb][i%3])
  }
  // Permanent decorations come from the saved vocabulary, never from battle unlocks.
  const palette=[0xff4052,0xffc632,0x2fc8bd,0xff7fa4,0x9574fa];
  if(known('一本'))tree(-3.35,2.15,1.32,true);
  if(known('森林'))for(let i=0;i<6;i++)tree(-12+i*1.16,-4-i%2,.9+i%3*.18,i===1);
  if(known('火山')){
    cone(11.5,1.4,-7,6,4.4,6,0x91585a);
    cyl(11.5,3.06,-7,1.6,.27,1.6,0xff4b1a)
  }
  if(known('一年')||known('花火')){
    const z=known('花火')?1.4:-.75;
    for(const x of [-3,3])cyl(x,1.68,z,.095,3.36,.095,0x924b2a);
    const top=x=>3+x*x*.04;
    for(let i=0;i<12;i++){
      const x=i*.5-3,y=top(x+.25);
      rod([x,top(x),z],[x+.5,top(x+.5),z],.018,0x693831);
      if(known('花火')){
        cyl(x+.25,y-.23,z,.32,.48,.32,0x733f31);
        shape(ball,x+.25,y-.23,z,.42,.46,.42,i%2?0xff4540:0xffda50);
        box(x+.25,y-.23,z+.2,.075,.22,.04,0xfff7b2)
      }else tri([x,y,z],[x+.47,y,z],[x+.24,y-.42,z],palette[i%5])
    }
  }
  if(known('火花')){
    cyl(3,.18,3.65,1.3,.36,1.3,0x575169);
    for(let i=0;i<9;i++){
      const a=i*2.4;
      rod([3+.47*sin(a),.31,3.65+.47*cos(a)],[3,.78,3.65],.085,0x9e552b);
      cone(3+.18*sin(a),.68,3.65+.18*cos(a),.44,1.1,.44,i%2?0xff5410:0xffbf12)
    }
  }
  if(known('水田')){
    for(let i=0;i<4;i++)for(let j=0;j<11;j++){
      const x=-7.72+j*.34,z=5.5+i*.6;
      rod([x,.21,z],[x+.09,.66,z],.027,0x749126);
      blob(x+.14,.69,z,.27,.21,.18,0xffbf18)
    }
  }
  // Each other discovery plants a flower in the beds beside the school path.
  for(let i=0;i<Math.min(96,words.length);i++){
    const w=words[i],x=(i%2?1:-1)*(1.22+Math.floor(i/2)%4*.35);
    bloom(x,1.22+Math.floor(i/8)*.31,.22,palette[(w.charCodeAt(0)+w.charCodeAt(1))%5],.22)
  }
  const garden=batch('庭');grain(garden);
  softShadows();
  if(has('駅')){
    box(-6,.88,-10,4,1.76,1.9,0xffdfa5);gable(-6,1.8,-10,4.7,2.5,.7,0x2f8290);
    for(const x of [-7.25,-4.75])win(x,.9,-9.02);
    box(-6,.69,-9,1.03,1.38,.13,0x885133);stop(-6,-10,4,2);
  }
  if(has('駅')||cart||train){
    for(let i=-17;i<=17;i++)box(i,.05,-12,.2,.08,1.5,0x8e684e);
    for(const z of [-12.42,-11.58])box(0,.1,z,36,.09,.1,0x4a525f);
  }
  const station=batch('駅');
  let flow,wheel,ride;
  if(water||known('水車')||known('水力')){
    for(let i=0;i<60;i++)box(7.15+rand()*1.7,.025,rand()*40-22,.054,.01,.18+rand()*.43,0xabf9ff);
    flow=batch('川の流れ',false);
    if(has('車')||known('水車')){
      for(let i=0;i<12;i++){
        const a=i*pi/6,x=sin(a),y=cos(a);
        box(x*.5,y*.5,0,.09,1,.15,0x8b471d,0,0,-a);
        box(x,y,0,.56,.14,.59,0xc8843c,0,0,-a);
      }
      cyl(0,0,0,.41,.73,.41,0xffc950,pi/2);
      wheel=batch('水車');wheel.position.set(7,.97,-2);
    }
  }
  if(train||cart){
    for(const x of train?[-1.62,1.62]:[0]){
      box(x,.73,0,3,.7,1.2,train?0xecebe0:0xc5804c);
      if(train){
        box(x,1.26,0,3,.56,1.2,0xfef4db);
        box(x,.89,0,3.01,.21,1.25,known('電車')?0xe5354b:0x0d9b99);
        box(x,1.58,0,3.04,.13,1.24,0x49637b);
        for(let i=-2;i<=2;i++)box(x+i*.57,1.25,0,.41,.39,1.22,0x304764);
      }
      for(const s of [-1,1])cyl(x+s,.34,0,.48,1.25,.48,0x3e3942,pi/2);
    }
    ride=batch(train?'電車':'トロッコ');ride.position.z=-12;
  }
  for(const geo of [boxShape,cylinder,pebble,ball,cap])geo.dispose();
  const sparks=[];
  if(!known('花火')&&has('花')&&has('火')){
    for(let i=0;i<3;i++){
      for(let k=0;k<22;k++){
        const a=k*pi/11;
        rod([.73*sin(a),.73*cos(a),0],[sin(a),cos(a),0],.043,[0xff3869,0xffc621,0x00e9ff][i]);
      }
      sparks.push(batch('花火',false));
    }
  }
  const birds=[];
  if(has('森'))for(let i=0;i<3;i++){
    rod([-.29,.12,0],[0,0,0],.03,0x273656);rod([.29,.12,0],[0,0,0],.03,0x273656);
    birds.push(batch('ことり',false))
  }
  const notes=[];
  if(has('音'))for(let i=0;i<3;i++){
    blob(0,0,0,.26,.19,.15,0xe93060);box(.105,.19,0,.04,.4,.06,0xe93060);
    box(.17,.35,0,.16,.065,.08,0xe93060);
    notes.push(batch('おんぷ',false))
  }
  for(const m of [flow,wheel,ride,...sparks,...birds,...notes])if(m)m.castShadow=false;
  const lights=[];
  if(known('花火')||known('火花')){
    if(known('花火'))for(let j=0;j<12;j++){
      const x=j*.5-2.75;
      shape(ball,x,2.77+x*x*.04,1.4,.43,.46,.43,j%2?0xff522f:0xffce42)
    }
    if(known('火花'))for(let j=0;j<6;j++)cone(3+.18*sin(j),.72,3.65+.18*cos(j),.45,1.2,.45,j%2?0xff6811:0xffda36);
    const lamps=batch('灯り',false);lamps.material.dispose();lamps.material=new W.MeshBasicMaterial({vertexColors:true})
  }
  function lightTexture(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
    const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(24,24,0,24,24,24);
    for(const [r,a] of [[0,1],[.18,1],[.34,.54],[.68,.16],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,48,48);return new W.CanvasTexture(canvas)
  }
  function display(name,count,x,y,z,colors,animate){
    const g=new W.BufferGeometry(),pos=new W.BufferAttribute(new Float32Array(count*3),3),rgb=[];
    for(let i=0;i<count;i++)rgb.push(...new W.Color(colors[i%colors.length]).toArray());
    g.setAttribute('position',pos);g.setAttribute('color',new W.Float32BufferAttribute(rgb,3));
    const mat=new W.PointsMaterial({map:lightTexture(),size:.39,vertexColors:true,transparent:true,depthWrite:false});
    const pts=new W.Points(g,mat);pts.name=name;pts.frustumCulled=false;pts.position.set(x,y,z);scene.add(pts);
    lights.push((t,show)=>{pts.visible=!show||name!=='夜空の大花火'||show==='花火';animate(t,pos,mat);pos.needsUpdate=true})
  }
  if(known('花火'))for(let j=0;j<3;j++){
    display('夜空の大花火',114,[-1.48,1.45,0][j],j===2?3.86:3.12,2.6,[0xfff6ae,[0xff5f99,0x46faff,0xffab34][j],0xffffff],(t,p,m)=>{
      const u=(t*.45+j/3)%1,r=(1-(1-u)**4)*1.47;
      for(let i=0;i<p.count;i++){
        const a=i*2.4,h=(i%19)/9-1,l=r*Math.sqrt(1-h*h);
        p.setXYZ(i,l*cos(a),r*h-.72*u*u,l*sin(a))
      }
      m.opacity=Math.min(1,(1-u)*2);m.size=.37-.16*u
    })
  }
  function drift(name,x,y,z,r,h,colors){
    display(name,38,x,y,z,colors,(t,p)=>{
      for(let i=0;i<p.count;i++){
        const u=(.34*t+i*.618)%1,a=i*2.57+t*(1+sin(i)*.37);
        p.setXYZ(i,r*sin(a)*(.25+.75*u),h*u,r*cos(a)*.57)
      }
    })
  }
  if(known('火花'))drift('火の粉',3,.7,3.65,.73,1.83,[0xff7b16,0xffed69]);
  if(known('火山'))drift('ふんか',11.5,3.2,-7,1,1.8,[0xff4b14,0xffda38]);
  if(known('水田'))drift('ほたる',-6,.69,6.4,2.35,1.03,[0xffff73,0xffefac]);
  if(known('水車')||known('水力'))drift('しぶき',7,.2,-1.6,.98,1.55,[0x8ffaff,0xffffff]);
  if(known('一本')||known('森林'))drift('花ふぶき',known('一本')?-3.35:-10,.31,known('一本')?2.15:-3,2.05,2.74,[0xffacc5,0xfff0f3]);
  function tick(t,express=null,show=""){
    campus.visible=express===null;
    for(const f of lights)f(t,show);
    sparks.forEach((m,i)=>{
      m.visible=!show;
      const u=(t*.53+i/3)%1;
      m.position.set(2+i*1.8,3.2+u*.5,-2);
      m.scale.setScalar((1-(1-u)**4)*1.22);
      m.material.transparent=true;m.material.opacity=Math.min(1,(1-u)*3);
    });
    birds.forEach((m,i)=>m.position.set(-8+2*sin(t+i),3.2+sin(t*3+i)*.31,-6+i*.66));
    notes.forEach((m,i)=>m.position.set(1+.55*i,1.8+sin(t*3+i)*.5,0));
    if(flow)flow.position.z=t*1.4%4;
    if(wheel)wheel.rotation.z=t*1.27;
    if(ride)ride.position.x=express!==null?4.5*sin(express*1.56-1.7):15*sin((t-(ride.userData.t??=t)-1.8)*(train ? .37 : .21));
  }
  function cutaway(p,eye){
    function cover(obj,x,z,w,d,h){
      let hidden=false;
      for(let j=0;j<=12;j++){
        const k=j/12*h/eye.y;
        if(Math.abs(p.x+(eye.x-p.x)*k-x)<w&&Math.abs(p.z+(eye.z-p.z)*k-z)<d){hidden=true;break}
      }
      if(obj.material.transparent!==hidden){
        obj.material.transparent=hidden;obj.material.opacity=hidden?.18:1;
        obj.material.depthWrite=!hidden;obj.material.needsUpdate=true;
      }
      return hidden;
    }
    for(const {stall,x,z,w} of stores)cover(stall,x,z,w*.55,2,4);
    cover(station,-6,-10,2.25,1.25,2.5);
    return cover(campus,0,-4,3.25,1.92,4.4)
  }
  return {blocked,tick,cutaway};
};
