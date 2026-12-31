// Guided sweep targets in SI units. Requires the local Three.js viewer only.
const fs=require('node:fs'),p=require('path');
const base=p.resolve(process.argv[2]||'assets')+'/';
global.window=global;const T=global.THREE=require(base+'build/three.min.js');
require(base+'scene.js');require(base+'moves.js');
const V=(...v)=>new T.Vector3(...v), rot=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).normalize();
const unit=v=>v.normalize(),minus=(a,b)=>a.clone().sub(b),plus=(a,b,n)=>a.clone().addScaledVector(b,n),cross=(a,b)=>a.clone().cross(b);
const mix=(a,b,t)=>a.clone().lerp(b,t),ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
function path(t,keys){
 let n=keys.findIndex(k=>k[0]>=t);if(n<1)return V(...keys[n===0?0:keys.length-1].slice(1));
 let [ta,...a]=keys[n-1],[tb,...b]=keys[n];
 return mix(V(...a),V(...b),ramp(t,ta,tb));
}
const frames=[];
for(let i=0;i<=12*120;i++){
 const t=i/120, f=readMatPose(MAT_CLIPS.butterfly,t),row=[];
 for(let q of [f.a,f.b]){
  function put(pos,quat){row.push(...pos.multiplyScalar(.01).toArray(),...quat.toArray())}
  put(mix(q.p,q.s,.5),rot(q.r,q.front,q.up));
  put(q.h.clone(),new T.Quaternion().setFromUnitVectors(V(0,1,0),unit(minus(q.h,q.s))));
  for(let c of ['r','l'])for(let leg of [false,true]){
   let [root,joint,end]=Array.from(leg?'pka':'sew',s=>q[c+s]);
   let d=q[c+(leg?'foot':'hand')],dir=d.dir.clone(),normal=(leg?d.sole:d.palm).clone();
   // Withdraw around the inside edge of the thigh before bringing the knee down.
   if(leg && c==='r' && q===f.a){
    const drive=ramp(t,2.48,3.61)*(1-ramp(t,7.59,9.03));
    const anchor=V(-8.5,-4,16.9);
    end=mix(end,anchor,drive);
    const shin=unit(minus(end,joint));
    dir=unit(dir.lerp(V(-.10,.19,-.98),drive));
    normal=unit(normal.lerp(shin,drive));
   }
   if(leg && c==='l' && q===f.a){
    const a=ramp(t,5.25,7.22)*(1-ramp(t,7.68,9.75));
    end=plus(end,V(3,1,5),a);
    end=plus(end,V(-3.4,1.3,2.4),1-ramp(t,1.4,2.65));
    dir=unit(dir.lerp(V(-.21,.94,.19),a*.95));
    normal=unit(normal.lerp(V(-.96,-.1,-.15),a*.90));
    const swing=ramp(t,7.21,8.28)*(1-ramp(t,10.9,12));
    const knee=path(t,[[7.21,31,9,91],[8.17,36,-6,104],[8.97,91,-6,78],[9.73,103,-5,53],[10.9,115,-1,32]]);
    const ankle=path(t,[[7.21,61,10,66],[7.91,36,21,73],[8.24,17,28,82],[8.97,71,29,82],[9.73,107,35,62],[10.9,119,39,31]]);
    joint=mix(joint,knee,swing);end=mix(end,ankle,swing);
    joint=plus(root,unit(minus(joint,root)),43);end=plus(joint,unit(minus(end,joint)),41);
    const point=path(t,[[7.1,-.18,.96,.15],[7.9,.08,.97,-.08],[8.65,.19,.87,-.45],[9.7,.11,.8,-.58],[11,.01,.97,-.23],[12,-.1,1,.01]]);
    const sole=path(t,[[7.1,-1,0,-.2],[8,-1,0,-.02],[8.73,-.91,.25,.37],[9.52,-.43,.42,.81],[11,.08,.31,.92],[12,.04,0,1]]);
    const orient=ramp(t,6.85,7.52);
    dir=unit(dir.lerp(point,orient));normal=unit(normal.lerp(sole,orient));
   }
   if(!leg&&q===f.b&&c==='l'){
    const bend=ramp(t,2,3.7)*(1-ramp(t,7.7,8.66));
    end=mix(end,path(t,[[3,37,-18,9],[5.6,36,-14,7],[6.95,43,-12,17],[7.7,55,-21,20],[8.66,68,-41,16]]),bend);
   }
   if(!leg&&q===f.b&&c==='r'){
    const turn=ramp(t,7.96,8.86)*(1-ramp(t,11.24,12));
    joint=mix(joint,path(t,[[8.2,62,-40,66],[8.86,106,-50,63],[9.88,139,-50,44],[10.65,142,-39,26],[11.2,137,-24,16]]),turn);
    end=mix(end,path(t,[[8.2,45,-23,57],[8.86,87,-44,80],[9.45,123,-49,81],[10.15,147,-49,59],[10.85,150,-36,41],[11.2,139,-23,39]]),turn);
   }
   const u=unit(minus(joint,root)),v=unit(minus(end,joint)),axis=unit(cross(u,v));
   put(mix(root,joint,.5),rot(axis,u,cross(axis,u)));
   put(mix(joint,end,.5),rot(axis,v,cross(axis,v)));
   const x=unit(cross(normal,dir)),z=unit(cross(x,dir));
   put(plus(plus(end,dir,leg?6.4:7.0),z,leg?-2.15:-.95),rot(x,dir,z));
  }
 }
 if(row.length!==196||row.some(v=>!Number.isFinite(v))) throw Error('Invalid input '+t);
 frames.push(row.join(' '));
}
fs.writeFileSync('targets.txt',frames.join('\n')+'\n');

