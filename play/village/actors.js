window.kanjiActors=function(T){
  function shadow(p,r){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
    const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#392315a8');g.addColorStop(.47,'#422f215c');g.addColorStop(1,'#422f2100');
    c.fillStyle=g;c.fillRect(0,0,64,64);
    const mesh=new T.Mesh(new T.PlaneGeometry(r*2,r*1.35),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;mesh.position.y=.045;p.add(mesh);
    return mesh
  }
  // Match the battle face-host. The face stays upright on the glyph even on the overview map.
  function mon(char){
    const root=new T.Group(),phase=char.codePointAt(0)%21;
    const color=K[IDX[char]]?.cl||'#2973c4';
    const c=document.createElement('canvas');c.width=c.height=384;
    const ctx=c.getContext('2d');ctx.scale(1.5,1.5);
    ctx.textAlign='center';ctx.lineJoin='round';ctx.font='900 210px "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';
    const m=ctx.measureText(char),base=128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    ctx.strokeStyle='#fffef5';ctx.lineWidth=17;ctx.strokeText(char,128,base);
    ctx.lineWidth=6;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.strokeText(char,128,base);ctx.fillText(char,128,base);
    const dot=(x,y,a,b,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()};
    const y=char==='一'?106:114;
    for(const x of [98,158]){
      dot(x,y,20,23,'white');dot(x,y,14,17,'#1a1a1a');dot(x+5,y-6,5,5,'white')
    }
    ctx.beginPath();ctx.moveTo(109,141);ctx.lineTo(147,141);ctx.bezierCurveTo(147,171,109,171,109,141);ctx.closePath();
    ctx.lineWidth=13;ctx.strokeStyle='white';ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#1a1a1a';ctx.stroke();
    ctx.fillStyle='#f06d7d';ctx.fill();
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const face=new T.Sprite(new T.SpriteMaterial({map:tex,alphaTest:.16,transparent:true}));
    face.scale.setScalar(1.19);root.add(face);
    const pad=shadow(root,.56);
    root.userData.tick=(t,moving)=>{
      const bob=Math.sin(t*(moving?4:2.7)+phase);
      face.position.y=.84+.089*bob;
      face.material.rotation=.045*Math.sin(2.3*t+phase);
      pad.scale.setScalar(1-.09*bob)
    };
    root.userData.tick(0,false);return root
  }
  function portrait(char){
    const obj=mon(char),face=obj.children[0],canvas=face.material.map.image;
    obj.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
    return canvas;
  }
  return {mon,portrait}
};
