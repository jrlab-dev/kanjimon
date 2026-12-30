// えいごモン naha/island-world.js のバッチ描画器を共用。住民の字から村の景色を再現する。
window.kanjiLand = function(THREE, scene, chars='',plantings=[],words=[],area=0,festival=0,district=null) {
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
  // Seasonal scenery uses the same vertex batches as the village.
  const candy=[0xff566d,0xffb430,0xffed74,0x42dcbd,0x6ca4ff,0xb488f5];
  const moving=[];
  function twinkle(name){
    const m=batch(name,false);m.material.dispose();
    m.material=new W.MeshBasicMaterial({vertexColors:true,side:W.DoubleSide});return m
  }
  function flags(a,b,z,h){
    let prev=[a,h,z];
    for(let i=1;i<=14;i++){
      const x=a+(b-a)*i/14,y=h-.62*sin(pi*i/14),p=[x,y,z];
      rod(prev,p,.02,0x94502f);
      tri(prev,p,[(prev[0]+x)*.5,y-.38,z],candy[i%6]);prev=p
    }
  }
  function parade(t,show){
    moving.forEach((m,i)=>{
      m.visible=!show;m.position.x=4.2*sin(t*.44+1.7*i);
      m.position.y=.33*sin(t*1.9+i);m.rotation.z=.07*sin(t+i)
    })
  }
  // Village jobs share the town camera. Geometry is batched per moving object.
  if(district?.area){
    const farm=district.area===1,port=district.area===2,winter=district.season==='冬';
    const grass=winter?0xe3f9ff:district.season==='秋'?0xe4bc5a:0x96d866;
    const cream=0xfff0c4,wood=0x8e492a,red=0xe34a3c,blue=0x236093;
    const animals=[],boats=[],baskets=[],sprouts=[];
    let windmill,action='',epoch=-10;
    const any=s=>[...s].some(has);
    box(0,-.27,0,68,.52,68,port?0x29bddc:farm?grass:0xf5c784);
    for(let i=0;i<20;i++){
      const x=(i%2?1:-1)*(i%5*4+2),z=-13-rand()*6;
      blob(x,-.43,z,10,6+rand()*5,10,i%2?0x4caa80:0x91cf70);
      if(!port)tree((i-10)*1.42,-8.5-rand()*2,1+rand(),district.season==='春'||i%6===3)
    }
    if(district.flags?.includes(district.area)){
      cyl(4.2,1.9,-1.6,.1,3.8,.1,wood);
      tri([4.2,3.85,-1.6],[4.2,3,-1.6],[5.5,3.6,-1.6],0xff474b);
      shape(ball,4.2,3.89,-1.6,.22,.22,.22,0xffd646)
    }
    if(farm){
      for(let i=-10;i<=10;i++){
        box(i,.61,-2,.15,1.23,.16,cream);
        for(const y of [.48,.92])box(i,y,-2,1.02,.15,.12,cream);
        for(let j=0;j<2;j++)blossoms(i+.4*j,-1.6+rand()*.33,.59)
      }
      const x=-2.53;
      cyl(x,1.82,-4.6,2.62,3.64,2.62,cream);
      for(const h of [.4,2.36,3.58])cyl(x,h,-4.6,2.86,.21,2.86,red);
      cone(x,4.41,-4.6,3.62,1.8,3.62,red);
      box(x,.9,-3.32,.96,1.7,.22,wood);
      box(2.52,1.11,-5,4.41,2.22,3,red);
      for(const side of [-1,1]){
        box(2.52,2.83,-5+side*.93,5,.2,2.55,blue,.63*side);
        box(2.52+side*.69,1,-3.42,1.25,2,.12,wood);
        box(2.52,1,-3.28,.16,3.13,.14,cream,0,0,.97*side);
        box(2.52+side*1.47,1.02,-3.35,.2,2.04,.22,cream)
      }
      tri([.31,2.22,-3.48],[4.74,2.22,-3.48],[2.52,3.49,-3.48],0xc83e36);
      box(2.52,2.1,-3.32,3.1,.18,.16,cream);
      for(const side of [-1,1])for(let j=0;j<7;j++){
        box(side*4.8,.035,j*.66+.52,2.13,.08,.47,0xa9673b);
        for(let k=-1;k<=1;k++)blob(side*4.8+.58*k,.18,j*.66+.52,.57,.43,.56,k?0x45a43e:0x85cd31)
      }
      batch('風車と牧場');
      for(let j=0;j<4;j++){
        const a=j*pi/2;
        box(1.08*sin(a),1.08*cos(a),0,.18,2.35,.17,wood,0,0,-a);
        box(1.58*sin(a),1.58*cos(a),.08,.54,1.46,.11,0xfff0be,0,0,-a)
      }
      shape(ball,0,0,.14,.56,.56,.56,0xffae28);windmill=batch('風車の羽',false);windmill.position.set(x,3,-2.85);
      for(const [j,c] of [...'牛馬羊犬'].entries()){
        if(!has(c))continue;
        const fur=[0xfffaf3,0xb46732,0xfff1cb,0xe19b53][j],dark=0x402932;
        for(const k of [-1,1])for(const l of [-1,1])cyl(k*.29,.33,l*.4,.18,.63,.18,dark);
        shape(ball,0,.79,0,1.06,.94,1.63,fur);
        shape(ball,0,1.07,.67,1.04,1.03,.97,fur);
        shape(ball,0,.93,1.1,.81,.47,.39,j===0?0xffaa98:cream);
        for(const k of [-1,1]){
          shape(ball,k*.22,1.24,1.1,.132,.17,.12,dark);
          shape(ball,k*.15,.94,1.3,.08,.091,.08,dark);
          shape(pebble,k*.48,1.36,.62,.53,.31,.33,dark,0,0,k*.43);
          if(!j)cone(k*.34,1.66,.63,.26,.5,.27,0xffce5b)
        }
        if(!j)for(let k=0;k<3;k++)blob(.41*cos(k*pi),.95,-.45+k*.31,.37,.59,.4,dark);
        if(j===2)for(let k=0;k<12;k++)blob(.46*sin(k),1.06,.55*cos(k),.51,.51,.51,0xfff9ec);
        const m=batch(c);m.position.set(-2.4+1.64*animals.length,0,-.5);animals.push(m)
      }
      if(any('種芽花実'))for(const sign of [-1,1]){
        for(let k=0;k<6;k++){
          const u=k*.21;
          rod([u,0,0],[u,.74,0],.036,0x388847);
          shape(ball,u,.76,0,.32,.4,.32,k%2?0xff5262:0xffdc38)
        }
        const m=batch('芽');m.position.set(sign*4.1-.53,0,1.23);sprouts.push(m)
      }
    }else if(port){
      for(let i=0;i<140;i++)box(rand()*30-15,.025,rand()*26-18,.28+rand(),.025,.05,0xb5fffd);
      for(let i=0;i<22;i++)box(0,.04,i*.46+.27,12,.13,.44,i%2?0xc17c41:0xe79c56);
      for(let i=-3;i<=3;i++){
        cyl(i*1.88,.42,.25,.28,.84,.28,wood);cyl(i*1.88,.85,.25,.3,.18,.3,cream)
      }
      cyl(4.2,0,-6,4.2,.7,4.2,0xc3b188);
      for(let k=0;k<6;k++)cyl(4.2,.58+.56*k,-6,1.7-k*.11,.58,1.7-k*.11,k%2?red:cream);
      cyl(4.2,3.66,-6,1.77,.24,1.77,blue);cyl(4.2,4.07,-6,.93,.76,.93,0xffe465);
      cone(4.2,4.79,-6,1.82,.87,1.82,red);
      batch('みなと');
      for(const j of [-1,1]){
        const large=j===1&&(has('船')||has('川')&&has('木'));
        blob(0,.19,0,4.72,1.19,1.72,large?red:wood);
        box(0,.55,0,3.72,.21,1.42,cream);
        cyl(0,1.93,0,.098,3.06,.096,wood);
        tri([.08,3.48,0],[.08,.82,0],[1.67,.82,0],0xfffff1);
        tri([-.08,3.03,0],[-.08,.82,0],[-1.32,.82,0],j===1?0xff634c:0xffd83e);
        tri([0,3.5,0],[0,3.05,0],[-.72,3.31,0],blue);
        if(large&&has('船'))box(.66,.92,.21,1.47,.64,.68,blue);
        const m=batch('帆船',false);m.scale.setScalar(large?1.06:j===1?.74:.58);boats.push(m)
      }
      if(any('魚泳海'))for(let j=0;j<6;j++){
        blob(0,0,0,.64,.35,.25,candy[j]);tri([-.26,0,0],[-.48,.22,0],[-.48,-.22,0],0xffba28);
        baskets.push(batch('魚',false))
      }
    }else{
      for(let j=-5;j<=5;j++)for(let k=-4;k<8;k++)box(j*1.23,.007,k*.88,1.2,.036,.86,(j+k)%2?0xffdb99:0xffe6b9);
      for(let j=-2;j<=2;j++){
        const u=j*3.68;
        shop(u,-4.17,3.44,[0xf2a660,0x7cd9c0,0xffdf79,0xffa9a5,0x97cfff][j+2],[0x179986,0xe54543,0x237fb7,0x159a73,0xff6044][j+2]);
        if(!j&&has('本'))for(let k=-4;k<5;k++)box(u+k*.24,1.07,-1.89,.19,.61+rand()*.22,.35,candy[(k+4)%6]);
        if(has('店')||j)for(let k=0;k<6;k++)shape(ball,u+.25*k-.8,1.04,-1.99,.33,.32,.31,candy[k])
      }
      flags(-6,0,-1.32,3.6);flags(0,6,-1.32,3.6);batch('いちば');
      for(let i=0;i<3;i++){
        box(0,.49,0,1.27,.72,.84,wood);
        for(const y of [.27,.74])box(0,y,0,1.34,.14,.88,0xd7883b);
        for(let j=-2;j<=2;j++)shape(ball,.204*j,.97,0,.38,.4,.41,candy[i]);
        baskets.push(batch('お店のかご'))
      }
    }
    for(const geo of [boxShape,cylinder,pebble,ball,cap])geo.dispose();
    return {blocked:()=>false,play(k,t){action=k;epoch=t},tick(t){
      const age=t-epoch,active=age>=0&&age<3.2,beat=active?sin(pi*age/3.2):0;
      if(windmill)windmill.rotation.z=t*.65;
      animals.forEach((m,j)=>{
        m.position.set((j-(animals.length-1)/2)*(2.05-.72*beat),.08*abs(sin(t*2+j))+beat*.35*abs(sin(t*7+j)),-.67+beat*1.48+.21*cos(t+j));m.rotation.y=.39*sin(.86*t+j)
      });
      sprouts.forEach(m=>m.scale.y=(district.garden?1.26:.42)+beat*.9);
      boats.forEach((m,j)=>{m.position.set((j?-.6:-3.6)+1.23*sin(.47*t+j)+beat*2.72,.18+.12*sin(2*t+j),j?-2.59:-6);m.rotation.z=.067*sin(t*1.63+j)});
      baskets.forEach((m,j)=>port?m.position.set(4*sin(t*.56+j*1.6),.13+.53*Math.pow(abs(sin(t*2+j)),5),-1.3-j*.55):m.position.set((j-1)*3.5,.04+beat*abs(sin(t*4+j)), -1.1+beat*.64))
    }}
  }
  if(!area&&district?.shown?.includes('lamps')){
    for(const side of [-1,1])for(const z of [.2,3.16]){
      const x=side*2.18;cyl(x,1.1,z,.11,2.2,.11,0x385362);
      cyl(x,.17,z,.37,.34,.37,0x23435d);shape(ball,x,2.24,z,.5,.68,.5,0xffff88);
      cone(x,2.64,z,.7,.36,.7,0x263354)
    }
    batch('街灯')
  }
  if(!area&&district?.flags?.includes(0)){
    cyl(-2.63,1.86,-.69,.11,3.72,.11,0x986232);tri([-2.63,3.75,-.69],[-2.63,3,-.69],[-1.57,3.37,-.69],0xff3642);
    batch('まちなかの旗')
  }

  if(!area&&festival){
    for(const x of [-3,3]){
      cyl(x,1.66,3,.13,3.3,.13,0xd26333);
      shape(ball,x,3.4,3,.46,.46,.46,0xffce43);
      for(let i=0;i<3;i++){
        const u=x+(i-1)*.48,y=3.9+.49*(i%2);
        rod([x,2.8,3],[u,y,3],.018,0xfdf6d9);
        shape(ball,u,y,3,.66,.82,.66,candy[(i+(x<0?0:3))%6])
      }
    }
    flags(-3,3,3,3.27);batch('こうえんびらき',false);
    if(festival>=2)for(let j=0;j<3;j++){
      const z=4.4+.4*j;
      cyl(0,2,z,.54,.42,.54,0xe58039);
      for(let i=-1;i<=1;i++){
        rod([0,2,z],[i*.49,3.16,z],.019,0xffedda);
        shape(ball,i*.49,3.4+.53*(i===0),z,.85,1.08,.86,candy[(i+2*j+1)%6])
      }
      moving.push(batch('ふうせんパレード',false))
    }
  }
  if(area){
    const beach=area===1,palace=area===3,market=beach&&festival>=5,night=market||area===2&&festival>=7;
    const gold=0xffb72c,white=0xfff1c9,blue=0x3654bc;
    const floaters=[],bursts=[];
    if(beach){
      box(0,-1.06,0,160,.45,160,night?0x3769b4:festival===4?0xff986a:0x26badd);
      cyl(0,-.8,0,36,.12,36,night?0x3587ba:0x43dee0);
      cyl(0,-.76,0,29,.16,29,night?0x72c3da:0xb8ffff);
      for(let i=0;i<200;i++){
        const a=i*2.4,r=13+rand()*22;
        box(sin(a)*r,-.655,cos(a)*r,rand()*1.7+.4,.036,.08,0xfffce2)
      }
      batch('さんごの海',false);
      for(let j=0;j<5;j++){
        const x=(j%2?1:-1)*(7+j*2),z=-12+j*4;
        blob(x,-.6,z,3.2,.7,1.44,0xa74534);cyl(x,.7,z,.084,3,.084,0x864738);
        tri([x,.04,z],[x,2.18,z],[x+1.1,.04,z],white);
        tri([x-.09,.1,z],[x-.09,1.6,z],[x-1.15,.1,z],candy[j]);
        floaters.push(batch('ヨット',false))
      }
    }else{
      shape(cap,0,-3.4,0,23,6.3,23,0x966294,pi);
      for(let j=0;j<46;j++){
        const a=j*2.4,r=13+rand()*15,x=r*sin(a),z=r*cos(a),y=-2-rand()*6;
        for(let i=-1;i<=1;i++)shape(ball,x+i*1.85,y,z,4.8,2.4+(i===0?1.8:0),4.3,night?0x9a8ce5:0xfff7fa)
      }
      batch('雲の海',false)
    }
    for(const [r,y,h,col] of [[25,-.54,.54,beach?0xffd082:0xffc668],[23.6,-.29,.23,beach?0xffebac:0xfff4cf],[21.8,-.105,.21,palace?0xffe3cf:night?0x7898c9:beach?0x92da69:0x90dfac]])cyl(0,y,0,r,h,r,col);
    for(let i=0;i<64;i++){
      const a=i*pi/32,x=9.6*sin(a),z=9.6*cos(a);
      box(x,.03,z,.84,.07,1.18,i%2?0xffe0bd:0xffedce,0,a);
      if(i%3===0)continue;
      const u=sin(a)*10.7,v=cos(a)*10.7;
      blob(u,.13,v,1.38,.89,1.38,i%2?0x299f7a:0x68ca66);
      for(let k=-1;k<=1;k++)blob(u+k*.28,.53-.12*abs(k),v,.42,.43,.43,candy[(i+6+k)%6])
    }
    // Delineate the twelve lots with flower-shaped paving.
    for(const x of [-6,-2,2,6])for(const z of [-4,0,4]){
      cyl(x,.009,z,3.56,.022,3.56,palace?0xfff2d2:night?0x9fc1e1:beach?0xb7ea81:0xc9f3be);
      for(let j=0;j<5;j++)cyl(x+.21*sin(j*1.257),.025,z+.21*cos(j*1.257),.28,.025,.28,0xfffadc);
      cyl(x,.04,z,.25,.04,.25,gold)
    }
    batch('花の小径',false);
    function tower(x,z,h,r,col){
      cyl(x,h/2,z,r,h,r,white);
      for(const y of [.25,h-.38,h])cyl(x,y,z,r*1.15,.19,r*1.15,gold);
      for(let j=0;j<8;j++){
        const a=j*pi/4;box(x+.48*r*sin(a),h-1.14,z+.48*r*cos(a),.21,.68,.1,blue,0,a)
      }
      cone(x,h+.72*r,z,r*1.42,1.45*r,r*1.42,col);
      cyl(x,h+1.51*r,z,.055,1.2,.055,gold);
      tri([x,h+1.51*r+.6,z],[x,h+1.51*r+.12,z],[x+.89,h+1.51*r+.48,z],0xe52d53);
      shape(ball,x,h+1.51*r+.62,z,.22,.22,.22,gold)
    }
    if(beach){
      for(let j=0;j<7;j++)cyl(0,.42+j*.65,-8.5,2.28-.12*j,.68,2.28-.12*j,j%2?0xfa5349:white);
      cyl(0,4.66,-8.5,2.25,.28,2.25,0x17448a);
      for(let i=0;i<8;i++)cyl(.74*sin(i*pi/4),5.34,-8.5+.74*cos(i*pi/4),.1,1.24,.1,0x29436b);
      cone(0,6.25,-8.5,2.46,.96,2.46,0xff503c);
      shape(ball,0,6.8,-8.5,.31,.31,.31,gold);
      for(const side of [-1,1]){
        for(const [r,z] of [[6.6,-7.4],[9,-3.2],[9,.9],[8,5.4],[5,8.35]]){
          const x=side*r,u=x+side*.84;
          rod([x,0,z],[u,3.4,z],.2,0xad602b);
          for(let j=0;j<7;j++){
            const a=2*pi*j/7;
            shape(pebble,u+cos(a)*.84,3.28,z+sin(a)*.84,2.48,.43,.89,j%2?0x70cd37:0x239e60,0,-a,-.29)
          }
          for(let k=-1;k<=1;k++)shape(ball,u+k*.29,3,z+.24,.41,.45,.41,0xbc6620)
        }
        if(market)for(let j=0;j<2;j++){
          const x=side*(2.36+2.46*j),z=-7.46+.11*j;
          box(x,.53,z,2.26,1.06,1.6,0xd35332);
          for(let k=-1;k<=1;k+=2)box(x+k,1.53,z,.13,1.5,.13,0x844327);
          for(let k=-3;k<=3;k++){
            box(x+k*.34,2.16,z,.35,.18,2.4,k%2?white:side<0?0xf5484d:0x1ca085,.16);
            blob(x+k*.3,1.17,z+.52,.33,.49,.37,candy[(k+3)%6])
          }
        }
      }
    }else if(palace){
      for(let j=0;j<5;j++)box(0,.11+j*.19,-6-j*.33,4.6-j*.3,.23,.56,white);
      box(0,1.94,-8.52,9.6,3.88,2,0xffddb3);
      for(let j=-8;j<=8;j++)box(j*.56,4,-8.52,.34,.48,2,white);
      for(let j=-2;j<=2;j++)tower(j*2.56,-9.15+.57*abs(j),7.3-1.73*abs(j),j?1.65:2.32,j%2?0x8854d8:blue);
      box(0,1.71,-7.41,1.85,2.01,.3,0x993865);
      shape(ball,0,2.73,-7.41,1.86,1.86,.31,0x993865);
      box(0,2.14,-7.24,.091,2.91,.1,gold);
      for(const k of [-1,1])for(const z of [-3,3])tower(9*k,z,2.6,1.31,blue)
    }else{
      for(let i=-3;i<=3;i++){
        const x=i*2.48,z=-9+.56*abs(i),h=4.4-.69*abs(i);
        cyl(x,h/2,z,.42,h,.42,white);cyl(x,.28,z,.81,.54,.81,gold);
        for(let k=-2;k<=2;k++){
          blob(x+.56*k,h-.1*k*k,z,1.95,1.5,2.15,i%2?0xff90c4:0xbc87ff);
          for(let j=0;j<4-abs(k);j++)blob(x+.51*k,h-.44*j,z+.77,.56,.64,.55,j%2?0xffaff2:0xffdbfb)
        }
      }
      for(const side of [-1,1])for(let j=0;j<5;j++){
        const x=side*(8.8+.59*sin(j)),z=-4+2*j;
        cyl(x,.97,z,.31,2,.31,white);
        for(let k=0;k<3;k++)blob(x,1.57+k*.6,z,1.75-.38*k,1.22,1.74-.38*k,k%2?0x36b293:0x5ed593)
      }
    }
    batch('島のシンボル');
    if(beach)shape(ball,0,5.35,-8.5,1.42,1.17,1.42,0xffff97);
    if(beach&&festival>=4){
      for(const z of [-6.5])for(let i=-8;i<=8;i++){
        const y=3.16+.019*i*i;
        if(i!==8)rod([i,y,z],[i+1,3.16+.019*(i+1)**2,z],.024,0x834729);
        shape(ball,i,y-.32,z,.54,.68,.54,i%2?0xff6846:0xffe58f)
      }
    }
    if(market)for(const sign of [-1,1])for(let i=0;i<2;i++){
      const x=sign*(2.36+2.46*i);
      for(let k=-2;k<=2;k++)shape(ball,x+k*.42,1.81,-6.43,.18,.18,.18,k%2?0xff9e5d:0xffec94)
    }
    if(night||palace)for(let i=0;i<144;i++){
      const a=i*2.4,r=10+rand()*6,x=r*sin(a),z=r*cos(a),y=rand()*8;
      if(z>0&&abs(x)<8)continue;
      const size=.05+.28*rand();
      box(x,y,z,size,.05,.05,0xffe3a1);box(x,y,z,.05,size*1.31,.05,0xffffdf)
    }
    if(beach||night||palace)twinkle('星あかり');
    if(!beach&&festival>=7){
      for(let i=0;i<10;i++){
        const a=i*pi/5,b=a+pi/10;
        tri([0,5.76,-8],[sin(a)*1.8,5.76+cos(a)*1.8,-8],[sin(b)*.9,5.76+cos(b)*.9,-8],gold);
        tri([0,5.76,-8],[sin(a+pi/5)*1.8,5.76+cos(a+pi/5)*1.8,-8],[sin(b)*.9,5.76+cos(b)*.9,-8],0xfff272)
      }
      if(!palace)floaters.push(twinkle('一番星'));
      if(!palace&&festival>=8){
        for(let k=0;k<4;k++)for(let j=-32;j<32;j++){
          const pt=(a,u)=>[a*.44,6.9+sin(a*.16)*1.25+k*.62+u,-12+cos(a*.2)*1.5];
          quad(pt(j,0),pt(j+1,0),pt(j+1,.68),pt(j,.68),[0x60ffc9,0x3fdfff,0x8790ff,0xfc86ff][k])
        }
        const ribbon=twinkle('オーロラ');Object.assign(ribbon.material,{transparent:true,opacity:.79,depthWrite:false});floaters.push(ribbon)
      }
      if(palace){
        twinkle('王家の星').position.set(0,0,1.18);
        for(let j=0;j<4;j++){
          for(let k=0;k<22;k++){
            const a=k*2.4;
            rod([sin(a)*1.5,cos(a)*1.5,0],[sin(a)*2.36,cos(a)*2.36,0],.049,candy[(k+j)%6])
          }
          bursts.push(twinkle('花火'))
        }
      }
    }
    for(const geo of [boxShape,cylinder,pebble,ball,cap])geo.dispose();
    return {blocked:(x,z)=>abs(x)>6.65||abs(z)>5,cutaway(){},tick(t){
      floaters.forEach((m,i)=>{m.position.y=.23*sin(t*1.86+i);m.position.x=(beach?1.39:i?2:.23)*sin(t*.65+i)});
      bursts.forEach((m,i)=>{
        const p=(t*.52+i*.31)%1;m.position.set((i%2?1:-1)*(3+i*.62),8+(i%3)-p*p,-10);
        m.scale.setScalar(Math.sqrt(p));m.visible=p<.75
      })
    }}
  }

  box(0,-.18,0,85,.36,85,({冬:0xc5e8ee,秋:0xd5b454,春:0xafe783,夏:0x63c765})[district?.season]||0x90c867);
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
    if(district?.shown?.includes('flowers'))for(let j=0;j<7;j++)blossoms(side*(1.57+rand()*.4),.14+j*.43,.58+rand()*.38);
    if(!has('花')||district?.shown?.includes('flowers'))for(let j=0;j<6;j++)blossoms(side*(2.38+rand()*.63),.26+j*.46,.76);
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
  if(water||known('水車')||known('水力')||district?.shown?.includes('wheel')){
    box(8,.008,0,2,.018,40,0x47cde7);
    for(const x of [6.96,9.04])box(x,.045,0,.12,.094,40,0xc4ad77);
  }
  if(water||known('水車')||known('水力')||district?.shown?.includes('wheel')){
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
  if(water||known('水車')||known('水力')||district?.shown?.includes('wheel')){
    for(let i=0;i<60;i++)box(7.15+rand()*1.7,.025,rand()*40-22,.054,.01,.18+rand()*.43,0xabf9ff);
    flow=batch('川の流れ',false);
    if(district?.shown?.includes('wheel')||known('水車')&&!(water&&has('車'))){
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
    parade(t,show);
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
