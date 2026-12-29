// Village collection. Each piece uses one vertex-colour mesh per moving part.
window.kanjiPark=function(T){
 const names=['ブランコ','ふんすい','トランポリン','かんらん車','ベンチ','花ぐるま','ティーカップ','メリーゴーランド','すべり台','ききゅう','風車','おしろ'];
 const acts=['ゆらゆら','水あそび','大ジャンプ','空の さんぽ','おひるね','お花み','くるくる','木馬に のる','すべる','ふわふわ','おいかけっこ','おうさま'];
 const series=['にじいろ','夕やけ','星ぞら'];
 const rank=[1,2,2,4,1,2,3,4,2,3,3,5];
 function piece(id){
   const k=id%12,group=new T.Group(),pi=Math.PI,{sin,cos}=Math;
   const [a,b,c,d]=[[0xe64043,0x099caa,0xffbb12,0x5173cc],[0xec5383,0x9044ad,0xff9726,0xff6752],[0x3e52b6,0x23abb5,0xffdb45,0x774ab9]][Math.max(0,Math.floor(id/12))];
   const milk=0xfff4d4,brass=0xffbf28,dark=0x633831,ink=0x283850,wood=0xa05c30;
   const colors=[a,c,b,d],u=new T.Object3D(),v=new T.Vector3(),rgb=new T.Color(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
   let xyz=[],cols=[],motion=()=>{},seat=()=>[0,1,.5,0];
   const geometries=new Map();
   function part(type,x,y,z,w,h,l,col,rx=0,ry=0,rz=0){
     if(!geometries.has(type)){
       let g=type===0?new T.BoxGeometry():type===1?new T.CylinderGeometry(.5,.5,1,16):type===2?new T.SphereGeometry(.5,12,8):type===3?new T.ConeGeometry(.5,1,14):new T.TorusGeometry(.5,.024,6,40);
       const plain=g.toNonIndexed();g.dispose();geometries.set(type,plain)
     }
     const p=geometries.get(type).attributes.position;
     u.position.set(x,y,z);u.scale.set(w,h,l);u.rotation.set(rx,ry,rz);u.updateMatrix();rgb.set(col);
     for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(u.matrix);xyz.push(v.x,v.y,v.z);cols.push(rgb.r,rgb.g,rgb.b)}
   }
   const box=(...p)=>part(0,...p),cyl=(...p)=>part(1,...p),ball=(...p)=>part(2,...p),cone=(...p)=>part(3,...p);
   function bar(x,y,z,X,Y,Z,r,col){
     v.set(X-x,Y-y,Z-z);const len=v.length();q.setFromUnitVectors(axis,v.normalize());
     const e=new T.Euler().setFromQuaternion(q);
     cyl((x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,col,e.x,e.y,e.z)
   }
   function mesh(parent=group,x=0,y=0,z=0){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();
     const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}));
     xyz=[];cols=[];parent.add(m);m.position.set(x,y,z);return m
   }
   function flag(x,y,z){cyl(x,y,z,.045,.65,.045,dark);ball(x,y+.34,z,.11,.11,.11,c);box(x+.21,y+.17,z,.41,.23,.04,a,0,0,-.12)}
   function flower(x,y,z,col){
     for(let j=0;j<6;j++)ball(x+.103*cos(j*pi/3),y+.103*sin(j*pi/3),z,.15,.15,.1,col);
     ball(x,y,z+.065,.16,.16,.08,c)
   }
   if(id<0){
     box(0,.49,0,2.25,.95,1.46,0x803214);
     for(let i=0;i<3;i++)box(0,.24+i*.27,0,2.28,.235,1.49,0xc35b21);
     for(const x of [-.95,.95])box(x,.53,0,.23,1.04,1.54,brass);
     for(const y of [.12,.96])box(0,y,0,2.36,.15,1.58,brass);
     box(0,.89,.82,.55,.56,.13,brass);ball(0,.93,.9,.19,.19,.05,ink);box(0,.82,.9,.085,.18,.05,ink);
     for(const x of [-.95,.95])for(const y of [.34,.72])ball(x,y,.785,.1,.1,.07,milk);
     box(0,1.04,0,1.84,.055,1.25,0xffe99a);mesh();
     cyl(0,0,.76,1.45,2.24,1.46,a,0,0,pi/2);
     for(const x of [-.97,0,.97])cyl(x,0,.76,1.53,x===0?.11:.24,1.53,brass,0,0,pi/2);
     box(0,0,.76,2.36,.15,1.58,brass);
     const lid=mesh(group,0,1.11,-.76);motion=(t,lift)=>{lid.rotation.x=-1.84*lift;group.rotation.y=.3*sin(t*1.5)};
   }else{
     const radius=k===3||k===7||k===11?1.68:1.34;
     cyl(0,.05,0,radius*2,.13,radius*2,b);cyl(0,.132,0,radius*1.93,.065,radius*1.93,milk);
     for(let j=0;j<16;j++){const r=radius*.89,t=pi*j/8;box(r*sin(t),.17,r*cos(t),.24,.03,.09,colors[j%4],0,t)}
     if(k===0){
       for(const side of [-1,1]){
         for(const z of [-.67,.67]){
           bar(side,.15,z,side,2.57,0,.15,b);cyl(side,.29,z,.23,.33,.23,a)
         }
         ball(side,2.57,0,.39,.39,.39,c)
       }
       box(0,2.57,0,2.52,.16,.19,a);flower(0,2.59,.12,milk);mesh();
       for(const x of [-.64,.64])cyl(x,-.87,0,.052,1.74,.052,wood);
       box(0,-1.73,0,1.48,.17,.6,a);box(0,-1.67,0,1.46,.07,.58,c);
       const swing=mesh(group,0,2.54,0);
       motion=t=>swing.rotation.x=-.66*sin(t*2.5);
       seat=t=>{const r=.66*sin(t*2.5);return [0,2.54-1.72*cos(r)+.5,1.72*sin(r),-.23*sin(t*2.5)]}
     }else if(k===1){
       cyl(0,.32,0,2.26,.32,2.26,b);cyl(0,.49,0,2.03,.05,2.03,0x69dcfe);cyl(0,.91,0,.34,.94,.34,milk);cyl(0,1.36,0,1.17,.15,1.17,c);
       for(let j=0;j<8;j++){
         const t=j*pi/4;
         for(let n=0;n<8;n++){const r=.52+n*.065;ball(r*sin(t),1.48-n*n*.019,r*cos(t),.093,.21,.093,0x62c9ff)}
       }
       mesh();for(let j=0;j<8;j++)ball(.22*sin(j),.28*sin(j*4),.22*cos(j),.14,.21,.14,0x42cafe);
       const jets=mesh();motion=t=>{jets.position.y=1.88+.19*sin(t*4);jets.rotation.y=t};seat=t=>[.72*sin(t*2),.86+.22*Math.abs(sin(t*3)),.84,.14*sin(t*2)]
     }else if(k===2){
       for(let j=0;j<8;j++)cyl(.91*sin(j*pi/4),.35,.91*cos(j*pi/4),.12,.42,.12,ink);
       cyl(0,.58,0,2.31,.25,2.31,a);cyl(0,.72,0,1.99,.05,1.99,ink);part(4,0,.75,0,2.1,2.1,2.1,c,pi/2);
       seat=t=>[0,1.18+1.64*(1-(t*1.25%2-1)**2),0,.3*sin(t*4)]
     }else if(k===3){
       for(const x of [-1,1])for(const z of [-.38,.38])bar(x,.17,z,0,2.04,z,.14,d);
       mesh();const rot=new T.Group();rot.position.y=2.04;group.add(rot);
       for(const z of [-.2,.2])part(4,0,0,z,2.82,2.82,2.82,a);
       for(let j=0;j<8;j++)bar(0,0,0,1.41*cos(j*pi/4),1.41*sin(j*pi/4),0,.065,c);
       cyl(0,0,.25,.53,.53,.53,b,pi/2);flower(0,0,.55,milk);mesh(rot);
       const cars=[];
       for(let j=0;j<8;j++){
         const t=j*pi/4;box(0,-.18,0,.63,.31,.53,colors[j%4]);box(0,.28,0,.69,.1,.6,colors[j%4]);
         for(const x of [-.26,.26])box(x,.11,0,.057,.38,.08,milk);
         cars.push(mesh(rot,1.41*cos(t),1.41*sin(t),0))
       }
       motion=t=>{rot.rotation.z=t*.61;cars.forEach(m=>m.rotation.z=-t*.61)};
       seat=t=>[1.41*cos(t*.61),2.2+1.41*sin(t*.61),.4,0,.76]
     }else if(k===4){
       for(const x of [-.88,.88]){box(x,.45,0,.14,.58,.58,b);box(x,1,-.31,.12,.84,.12,b)}
       for(let j=0;j<3;j++)box(0,.75,.28-j*.28,2.28,.11,.25,wood);
       for(const y of [1.04,1.32])box(0,y,-.34,2.28,.21,.1,c);
       for(const x of [-.89,.89])flower(x,1.35,-.21,a);
       seat=t=>[.07,1.27+.047*sin(t*2),.16,1.28+.065*cos(t*2)]
     }else if(k===5){
       box(0,.78,0,2.05,.48,.98,b);
       for(const x of [-.72,.72])for(const z of [-.51,.51]){cyl(x,.5,z,.71,.14,.71,wood,pi/2);cyl(x,.5,z,.24,.17,.24,c,pi/2)}
       for(let j=0;j<8;j++)flower(j*.25-.87,1.07+.12*sin(j),.28,colors[j%4]);
       seat=t=>[.8*sin(t),1.66+.22*cos(t*2),0,.3*sin(t)]
     }else if(k===6||k===7){
       const n=k===6?3:5,r=k===6?.79:1.13;
       cyl(0,.25,0,2*r+.85,.2,2*r+.85,b);mesh();
       if(k===7){cyl(0,1.5,0,.24,2.5,.24,c);cone(0,2.66,0,3.37,.95,3.37,a);flag(0,3.4,0);
         for(let j=0;j<16;j++)ball(1.52*sin(j*pi/8),2.23,1.52*cos(j*pi/8),.61,.31,.61,j%2?milk:c)}
       for(let j=0;j<n;j++){
         const t=j*2*pi/n,x=r*sin(t),z=r*cos(t);
         if(k===6){cyl(x,.62,z,.87,.51,.87,colors[j]);cyl(x,.89,z,.94,.075,.94,milk);part(4,x+.47,.65,z,.36,.36,.36,c)}
         else{cyl(x,1.27,z,.059,1.94,.059,c);ball(x,.85,z,.74,.4,.37,milk);ball(x+.3,1.11,z,.32,.48,.35,colors[j%4]);box(x,.89,z,.36,.21,.43,colors[j%4])}
       }
       const turn=mesh();motion=t=>turn.rotation.y=t*1.27;seat=t=>[r*sin(t*1.27),k===6?1.17:1.47+.09*cos(t*5),r*cos(t*1.27),.12*sin(t*3)]
     }else if(k===8){
       for(const z of [-.43,.43]){cyl(-.83,1,z,.15,1.7,.15,d);bar(-.91,2,z,1.05,.33,z,.13,c)}
       box(.06,1.1,0,2.56,.15,.86,a,0,0,-.708);
       seat=t=>{const f=Math.min(1,(t*.61%1)**2*2.1);return [-.91+1.98*f,2.44-1.64*f,0,-.26*f]}
     }else if(k===9){
       mesh();ball(0,2.16,0,1.76,2,1.76,a);
       for(let i=0;i<6;i++)ball(.37*sin(i*pi/3),2.16,.37*cos(i*pi/3),1.15,1.98,1.15,i%2?c:b);
       box(0,.3,0,.96,.48,.7,wood);for(const x of [-.43,.43])cyl(x,.98,0,.045,1.06,.045,dark);
       const bal=mesh();motion=t=>bal.position.y=.47+.31*sin(t*2);seat=t=>[0,1.35+.31*sin(t*2),.29,.12*cos(t*2)]
     }else if(k===10){
       cyl(0,1.12,0,1.34,1.98,1.34,milk);cone(0,2.45,0,1.94,1,1.94,a);mesh();
       for(let j=0;j<4;j++)box(.64*sin(j*pi/2),.64*cos(j*pi/2),0,.26,1.23,.11,j%2?b:c,0,0,-j*pi/2);
       ball(0,0,.09,.36,.36,.28,wood);const mill=mesh(group,0,1.84,.84);motion=t=>mill.rotation.z=t*1.74;seat=t=>[1.14*sin(t*2),.7+.21*Math.abs(cos(5*t)),.93*cos(t*2),.24*cos(t*2)]
     }else{
       box(0,1,0,2.53,1.55,1.28,milk);box(0,.75,.66,.75,1.13,.12,wood);
       for(const x of [-1,0,1]){
         const h=x?2.03:2.9,z=x ? .32 : -.21;
         cyl(x,h/2,z,.81,h,.81,milk);cyl(x,h,z,.99,.27,.99,c);cone(x,h+.62,z,1.12,1.19,1.12,x?d:a);
         box(x,h-.39,z+.4,.2,.42,.06,ink)
       }
       flag(0,4.34,0);seat=t=>[0,2.35+.13*sin(t*3),.79,.15*sin(t*2)]
     }
     if(xyz.length)mesh();
     const platform=new T.Group();platform.position.y=.28;
     for(const child of [...group.children])platform.add(child);
     group.add(platform);cyl(0,.155,0,radius*1.96,.31,radius*1.96,b);
     cyl(0,.19,0,radius*1.98,.07,radius*1.98,c);mesh();
   }
   for(const g of geometries.values())g.dispose();
   group.userData={motion,seat,height:id<0?1.86:.28+[2.8,2.35,1,3.9,1.65,1.6,1.06,3.74,2.12,4,3.05,4.66][k]};
   return group
 }
 return {piece,names,acts,series,rank}
};
