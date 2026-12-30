// 小さな舞台でその時の仲間と遊具を再現する。端末のカメラ・画像保存は使わない。
window.kanjiMoments=function(T,actors,park){
 const pages=['なかまの 一日','あそびの 大はっけん','きらめく コレクション','よぞらの たび'];
 // id 0..8 は遊具の色を問わない。後半の組は指定色をそろえる。
 const {book,fits,pairAt}=window.MuraTown.quick.photoRules;
 function records(list,chars,ids){
   const result=new Map();
   if(Array.isArray(list))for(const item of list){
     const r=Number.isInteger(item?.id)&&book[item.id];
     if(!r||result.has(r.id)||typeof item.who!=='string'||[...item.who].length!==r.n||new Set(item.who).size!==r.n||![...item.who].every(c=>chars.includes(c)))continue;
     if(!Array.isArray(item.rides)||item.rides.length!==r.pair.length||!item.rides.every((id,k)=>ids.includes(id)&&fits(r,k,id)))continue;
     result.set(r.id,{id:r.id,who:item.who,rides:item.rides.slice(),at:Number.isFinite(item.at)?Math.max(0,Math.min(3600,item.at)):1})
   }
   return result
 }
 function diorama(entry){
   const {id,who,rides}=entry,scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,80);
   const night=[4,10,11,14,15].includes(id),dusk=[5,8,9,12,13].includes(id),life=id<3;
   const pi=Math.PI,{sin,cos}=Math;
   // A sky painted only once for this scene, behind the moving models.
   const sky=document.createElement('canvas');sky.width=512;sky.height=768;
   const ctx=sky.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,768);
   (night?['#15133f','#443598','#83458f']:dusk?['#714493','#ff9462','#ffe396']:['#279fe1','#8fe7ff','#fff5b6']).forEach((c,i)=>grad.addColorStop(i/2,c));
   ctx.fillStyle=grad;ctx.fillRect(0,0,512,768);
   for(let i=0;i<76;i++){
     const x=(i*269)%512,y=(i*137)%748,r=1+i%5;
     ctx.fillStyle=i%2?'#fff7bba8':'#ffffffad';
     ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.36,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.36,y);ctx.fill()
   }
   if(!night)for(const [x,y] of [[35,242],[464,174],[120,620],[470,573]]){
     ctx.fillStyle='#fffdf270';ctx.beginPath();
     for(let j=0;j<5;j++)ctx.ellipse(x+j*28-54,y-13*sin(j*.8),42,15+9*sin(j*.8),0,0,pi*2);
     ctx.fill()
   }
   scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;
   const sun=new T.DirectionalLight(0xffedd3,2.18);sun.position.set(-4,9,6);
   scene.add(sun,new T.HemisphereLight(0xfffffd,night?0xff9ae1:0xfedbb5,1.95));
   const rad=life?2.96:3.72;
   function tier(y,h,r,c){
     const mesh=new T.Mesh(new T.CylinderGeometry(r,r*.98,h,64),new T.MeshLambertMaterial({color:c}));
     mesh.position.y=y;mesh.scale.z=.76;scene.add(mesh)
   }
   tier(-.48,.54,rad*.96,night?0x54389b:0xb26739);tier(-.26,.16,rad,0xffcb47);tier(-.103,.21,rad,night?0x5474b3:0x90ce57);
   const bands=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(),66);
   const u=new T.Object3D(),rgb=new T.Color();
   function bead(mesh,i,x,y,z,s,col){
     u.position.set(x,y,z);u.scale.setScalar(s);u.updateMatrix();mesh.setMatrixAt(i,u.matrix);
     if(col!=null)mesh.setColorAt(i,rgb.setHex(col))
   }
   for(let i=0;i<66;i++){
     const a=i*2.4,r=i<22?rad-.2:rad-.28-(i%7)*.057;
     bead(bands,i,r*sin(a),.065,.76*r*cos(a),i<22?.13:.077,[0xffd835,0xff887a,0xffffee,0x419971][i%4])
   }
   scene.add(bands);
   if(life){
     // A shaded picnic nook, built with one instanced mesh.
     const shrubs=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial(),52);
     let index=0;
     function bush(x,y,z,sx,sy,sz,c){
       u.position.set(x,y,z);u.scale.set(sx,sy,sz);u.updateMatrix();
       shrubs.setMatrixAt(index,u.matrix);shrubs.setColorAt(index++,rgb.setHex(c))
     }
     for(const [x,z,k] of [[-1.64,-.88,1],[1.81,-.87,.69]]){
       bush(x,.86*k,z,.21*k,1.23*k,.22*k,0x854629);
       for(let j=0;j<7;j++)bush(x+.56*k*sin(j*2.4),k*(1.69+.15*j),z+.38*k*cos(j*2.4),k*.7,k*.64,k*.71,[0x3a9855,0x58b74f,0x85ce46,0xadd74b][j%4]);
       for(let j=0;j<5;j++)bush(x+.63*k*sin(j*2.4),k*(1.67+.18*j),z+k*.81,.114,.13,.114,0xff513b)
     }
     for(let j=0;j<6;j++){
       const x=(j-2.5)*.56;
       bush(x,.28,-1.42,.47,.35,.49,0x459a49);
       for(let i=0;i<3;i++)bush(x+.16*sin(i*2.6),.52+.1*sin(i),-1.25+.12*cos(i),.137,.137,.12,[0xff7583,0xffcc28,0xfff5ea][(j+i)%3])
     }
     if(id===0){
       bush(0,.15,.34,1.68,.17,1.15,0xe34547);
       bush(0,.24,.34,1.54,.15,1.05,0xffcc52)
     }
     shrubs.count=index;scene.add(shrubs);scene.userData.bushes=shrubs
   }
   const parts=rides.map((key,i)=>{
     const p=park.piece(key);p.position.set(i?1.73:-1.73,0,0);scene.add(p);return p
   });
   const friends=[...who].map(c=>{const p=actors.mon(c);scene.add(p);return p});
   const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),56);
   sparks.frustumCulled=false;scene.add(sparks);
   const palette=night?[0xffea68,0xff79c4,0x82fcff,0xffffff]:[0xffe744,0xff5176,0xfffdf0,0x55efe1];
   function place(i,x,y,z,tilt=0,size=1){
     const p=friends[i],f=p.children[0];
     p.position.set(x,0,z);f.position.y=y;f.scale.setScalar(size*1.23);f.material.rotation=tilt;
     p.children[1].scale.setScalar(Math.max(.28,1-y*.18))
   }
   function tick(t,aspect){
     const w=Math.max(life?3.32:4.12,(life?3.1:4.12)*aspect);
     Object.assign(cam,{left:-w,right:w,top:w/aspect,bottom:-w/aspect});cam.updateProjectionMatrix();
     const mid=life?1:1.8;
     cam.position.set(.87*sin(t*.65),mid+(life?8:5.75),16);cam.lookAt(0,mid,0);
     const pulse=t*2.6;
     for(let i=0;i<parts.length;i++){
       const p=parts[i],time=id===9&&i?t+pi/2.5:t;
       p.userData.motion(time);
       const [x,y,z,tilt,s=1]=p.userData.seat(time);
       place(i,p.position.x+x,y+.17,z,tilt,s);
       if(id===6)place(i,p.position.x+1.04*sin(t*1.27),i?1.38:1.48,1.13+.13*cos(t*1.27),.24*sin(t*3),.91)
     }
     if(id===0)place(0,0,1.26+.075*sin(pulse),.59,1.18+.16*cos(pulse),1.78);
     if(id===1)for(let j=0;j<2;j++){
       const a=t*1.65-j*1.6;place(j,1.84*sin(a),1+.32*Math.abs(sin(a*3)),1.02*cos(a)+.28,-.26*cos(a),1.18)
     }
     if(id===2)for(let j=0;j<3;j++)place(j,(j-1)*1.53,.89+.78*Math.max(0,sin(pulse*1.8-j*.8)),.5-.58*Math.abs(j-1),.4*sin(pulse+j),1.12);
     if(id===3||id===7){
       const f=.5-.5*cos(t*2.4),h=4*f*(1-f),from=id===7?-1.73:1.73,to=id===7?.69:.06;
       place(id===7?0:1,from+(to-from)*f,1.14+2.7*h+f*(id===7?1.05:1),.87,.38*sin(t*2.4));
       if(id===3)place(0,-1.73+.89*f,1.3+.79*f,.9,-.3*f)
     }
     if(id===12){
       place(1,1.73+.86*sin(t*1.2),1.26+.14*cos(t*3),1.32,.12*cos(t*2));
       const flight=(1-cos(2.35*t))*.5;
       place(0,-1.73+2.38*flight,1.1+2.6*4*flight*(1-flight)+flight,1.04,.47*sin(2.35*t))
     }
     if(id===13)place(1,1.72-1.7*(.5-.5*cos(t*1.8)),1.42+1.34*Math.abs(sin(.9*t)),1.2,.27*sin(t*2));
     if(id===14)for(let k=0;k<2;k++)place(k,parts[k].position.x+.83*sin(t*2+k*pi),1.34+.37*cos(t*2),1.04,.24*sin(3*t+k*pi),1.05);
     if(id===15){
       place(1,1.78+.58*cos(t*1.6),1.42+.29*sin(t*2.1),1.48,.17*sin(t*2));
       place(2,.36*sin(t*1.6),1.85+1.28*Math.abs(sin(t*2)),1.25,.29*cos(t*3));
     }
     if(id===11)place(2,0,.94+.58*Math.abs(sin(pulse)),1.24,.2*cos(pulse));
     for(let i=0;i<56;i++){
       const f=(i/56+t*.42)%1,a=i*2.4;let x,y,z,s=.078;
       if(id===0){x=.72+f+sin(a)*.13;y=1.2+f*1.7;z=-.2;s=i%5?0:.09*(1-f)}
       else if(id===15){x=4.6-f*6+(i%7)*.22;y=5.7-f*4.7+(i%5)*.15;z=1.2*sin(a);s=.09*(1-f)}
       else if(id===14){x=3.33*cos(a+t);y=2.6+1.4*sin(a*2+t);z=.4*sin(a+t);s=.052+.05*Math.abs(sin(a+2*t))}
       else if(id===12||id===13){x=3.6-7.2*f;y=2+sin(a)*1.38+.62*cos(t*2+f*5);z=sin(a);s=.083*sin(f*pi)}
       else if(id===4||id===10||id===11){
         const j=i%2,g=(t*.62+j*.5)%1;
         x=(j?1.61:-1.61)+1.55*cos(a)*g;y=3.58+1.66*sin(a)*g-.85*g*g;z=-.4+.48*cos(i);s=.135*(1-g*g)
       }else if(id===5||id===8){x=3.2-6.4*f;y=.18+(1-f)*(3+sin(a));z=1.66*cos(a+f)}
       else{x=rad*.8*cos(a+t);y=.14+f*(life?2.35:3.48);z=rad*.54*sin(a+t);s=.09*sin(pi*f)}
       bead(sparks,i,x,y,z,s,palette[i%4])
     }
     sparks.instanceMatrix.needsUpdate=true
   }
   return {scene,cam,tick,dispose(){scene.background.dispose();scene.userData.bushes?.dispose();sparks.dispose();bands.dispose()}}
 }
 return {book,pages,records,pairAt,fits,diorama}
};
