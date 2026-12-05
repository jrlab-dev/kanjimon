/* 書き取り戦闘の判定候補。端末内・DOM非依存。実筆跡検品前の試作。
 * 画を連結しない。全画を一対一対応させ、別字候補と競合したら保留する。
 * このファイルを置いただけでは通常版ゲームに接続されない。 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.KanjimonWritingRecognizer=api;
})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const POLICY=Object.freeze({version:3,samples:24,maxStrokes:40,maxPoints:4000,
    minExtent:12,minLength:12,maxScore:.14,maxStrokeScore:.24,minMargin:.012});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function length(points){let n=0;for(let i=1;i<points.length;i++)n+=dist(points[i-1],points[i]);return n;}
  function sample(points,n=POLICY.samples){
    const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]));
    const total=lengths.at(-1);if(!total)return Array.from({length:n},()=>({...points[0]}));
    const out=[];let j=1;
    for(let i=0;i<n;i++){
      const t=total*i/(n-1);while(j<lengths.length-1&&lengths[j]<t)j++;
      const span=lengths[j]-lengths[j-1],f=span?(t-lengths[j-1])/span:0;
      out.push({x:points[j-1].x+(points[j].x-points[j-1].x)*f,y:points[j-1].y+(points[j].y-points[j-1].y)*f});
    }return out;
  }
  function normalize(input){
    if(!Array.isArray(input)||!input.length||input.length>POLICY.maxStrokes)return null;
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,total=0;
    const strokes=[];
    for(const raw of input){
      if(!Array.isArray(raw)||raw.length<2||raw.length>POLICY.maxPoints)return null;
      const pts=[];
      for(const p of raw){
        if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||Math.abs(p.x)>500||Math.abs(p.y)>500)return null;
        if(!pts.length||dist(pts.at(-1),p)>.00001)pts.push({x:p.x,y:p.y});
      }
      if(pts.length<2||length(pts)<.8)return null;
      for(const p of pts){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
      total+=length(pts);strokes.push(sample(pts));
    }
    const size=Math.max(maxX-minX,maxY-minY);
    if(size<POLICY.minExtent||total<POLICY.minLength)return null;
    const cx=(maxX+minX)/2,cy=(maxY+minY)/2;
    return strokes.map(s=>s.map(p=>({x:(p.x-cx)/size,y:(p.y-cy)/size})));
  }
  // 第5弾 P5：たて横の比をそろえた形（縦と横を べつべつに 1 にのばす）。
  // 子どもは『口』を正方形に書くことが多いが、お手本（KanjiVG）の『口』は横長なので、比を保ったままの比べ方では形が合わず「よみとれない」になっていた。
  // 細長すぎる字（一・｜など、短い方が長い方の1/4未満）は のばすと形が崩れるので使わない（null）。
  function normalizeAspect(input){
    const base=normalize(input);if(!base)return null;
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const s of base)for(const p of s){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
    const w=maxX-minX,h=maxY-minY;if(Math.min(w,h)<.25*Math.max(w,h))return null;
    const cx=(maxX+minX)/2,cy=(maxY+minY)/2;
    return {aspect:w/h,strokes:base.map(s=>s.map(p=>({x:(p.x-cx)/w,y:(p.y-cy)/h})))};
  }
  function strokeCost(a,b){
    let f=0,r=0;
    for(let i=0;i<a.length;i++){f+=dist(a[i],b[i])**2;r+=dist(a[i],b[b.length-1-i])**2;}
    return Math.sqrt(Math.min(f,r)/a.length);
  }
  // 最小費用の一対一対応。筆順違いを許し、同じ一本を複数の画の代用にしない。
  function assignment(cost){
    const n=cost.length,u=Array(n+1).fill(0),v=Array(n+1).fill(0),p=Array(n+1).fill(0),way=Array(n+1).fill(0);
    for(let i=1;i<=n;i++){
      p[0]=i;let j0=0;const min=Array(n+1).fill(Infinity),used=Array(n+1).fill(false);
      do{
        used[j0]=true;const i0=p[j0];let delta=Infinity,j1=0;
        for(let j=1;j<=n;j++)if(!used[j]){
          const cur=cost[i0-1][j-1]-u[i0]-v[j];if(cur<min[j]){min[j]=cur;way[j]=j0;}
          if(min[j]<delta){delta=min[j];j1=j;}
        }
        for(let j=0;j<=n;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta;}else min[j]-=delta;}
        j0=j1;
      }while(p[j0]!==0);
      do{const j1=way[j0];p[j0]=p[j1];j0=j1;}while(j0);
    }
    const picked=[];for(let j=1;j<=n;j++)picked.push(cost[p[j]-1][j-1]);
    return {score:picked.reduce((a,b)=>a+b,0)/n,worst:Math.max(...picked)};
  }
  function compare(a,b){
    if(a.length!==b.length)return {score:Infinity,worst:Infinity};
    return assignment(a.map(s=>b.map(t=>strokeCost(s,t))));
  }
  // 離れた左右の払いを、まっすぐ書く字形にも対応する。接する人・交差する入と区別する。
  function detachedEight(input){
    if(input.length!==2)return false;
    const sides=input.map(s=>s[0].y<s.at(-1).y?s:[...s].reverse()).sort((a,b)=>a[0].x-b[0].x);
    const [a,b]=sides,at=a[0],ab=a.at(-1),bt=b[0],bb=b.at(-1);
    if(bt.x-at.x<=.06||ab.y-at.y<=.35||bb.y-bt.y<=.35||at.x-ab.x<=.1||bb.x-bt.x<=.1)return false;
    const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
    const pointSegment=(p,q,r)=>{const dx=r.x-q.x,dy=r.y-q.y,den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,((p.x-q.x)*dx+(p.y-q.y)*dy)/den)):0;return Math.hypot(p.x-q.x-t*dx,p.y-q.y-t*dy);};
    for(let i=1;i<a.length;i++)for(let j=1;j<b.length;j++){
      const p=a[i-1],q=a[i],r=b[j-1],s=b[j];
      const overlap=Math.max(Math.min(p.x,q.x),Math.min(r.x,s.x))<=Math.min(Math.max(p.x,q.x),Math.max(r.x,s.x))&&Math.max(Math.min(p.y,q.y),Math.min(r.y,s.y))<=Math.min(Math.max(p.y,q.y),Math.max(r.y,s.y));
      if(overlap&&cross(p,q,r)*cross(p,q,s)<=0&&cross(r,s,p)*cross(r,s,q)<=0)return false;
      if(Math.min(pointSegment(p,r,s),pointSegment(q,r,s),pointSegment(r,p,q),pointSegment(s,p,q))<=.035)return false;
    }
    return true;
  }
  const eightVariants=[
    [[[40,22],[24,86]],[[68,22],[88,86]]],
    [[[42,34],[15,84]],[[66,34],[94,84]]]
  ].map(v=>normalize(v.map(s=>s.map(([x,y])=>({x,y})))));
  function createEngine(rawTemplates){
    const templates=new Map(),groups=new Map(),aspectGroups=new Map();
    for(const [char,raw] of Object.entries(rawTemplates)){
      const normalized=normalize(raw);if(!normalized)throw new Error('invalid template: '+char);
      templates.set(char,normalized);const list=groups.get(normalized.length)||[];list.push([char,normalized]);groups.set(normalized.length,list);
      const a=normalizeAspect(raw);if(a){const al=aspectGroups.get(normalized.length)||[];al.push([char,a]);aspectGroups.set(normalized.length,al);}
    }
    // 第5弾 P5：ふつうの比べ方で どの字とも合わなかった（shape-uncertain）ときだけ、たて横の比をそろえて もう一度 比べる。
    // ・正解にするのは「ねらいの字」が いちばん近く、ふつうと同じ合格ライン（maxScore・maxStrokeScore・minMargin）を満たすときだけ。別の字だと言い直すことはしない。
    // ・のばす量は2倍まで（書いた字と お手本の たて横の比の ちがいが 2倍以内）。それ以上の ゆがみは今までどおり よみとれない。
    function aspectRescue(strokes,target){
      const input=normalizeAspect(strokes);if(!input)return null;
      const scored=(aspectGroups.get(input.strokes.length)||[]).filter(([,t])=>{const r=input.aspect/t.aspect;return r<=2&&r>=.5;})
        .map(([char,t])=>({char,...compare(input.strokes,t.strokes)})).sort((a,b)=>a.score-b.score);
      const best=scored[0],next=scored[1];
      if(!best||best.char!==target||best.score>POLICY.maxScore||best.worst>POLICY.maxStrokeScore)return null;
      if(next&&next.score-best.score<POLICY.minMargin)return null;
      return {status:'correct',char:target,score:best.score,margin:next?next.score-best.score:1,aspectRescued:true};
    }
    function judge(strokes,target){
      if(!templates.has(target))return {status:'unjudgeable',reason:'missing-data'};
      const input=normalize(strokes);
      if(!input)return {status:'retry',reason:'insufficient-ink'};
      const useEight=detachedEight(input);
      const scored=(groups.get(input.length)||[]).map(([char,t])=>{
        let match=compare(input,t);
        if(char==='八'&&useEight)for(const variant of eightVariants){const alt=compare(input,variant);if(alt.score<match.score)match=alt;}
        return {char,...match};
      }).sort((a,b)=>a.score-b.score);
      const best=scored[0],next=scored[1];
      if(!best||best.score>POLICY.maxScore||best.worst>POLICY.maxStrokeScore)return aspectRescue(strokes,target)||{status:'unjudgeable',reason:'shape-uncertain'};
      if(next&&next.score-best.score<POLICY.minMargin)return {status:'unjudgeable',reason:'ambiguous',candidates:scored.slice(0,2).map(x=>x.char)};
      return {status:best.char===target?'correct':'otherKanji',char:best.char,score:best.score,margin:next?next.score-best.score:1};
    }
    return Object.freeze({judge,count:templates.size,policy:POLICY});
  }
  return Object.freeze({createEngine,normalize,compare,sample,POLICY});
});
