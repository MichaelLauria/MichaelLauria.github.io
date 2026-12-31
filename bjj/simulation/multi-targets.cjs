// Guided sweep targets in SI units. Requires the local Three.js viewer only.
const fs=require('node:fs'),p=require('path');
const base=p.resolve(process.argv[2]||'assets')+'/';
global.window=global;const T=global.THREE=require(base+'build/three.min.js');
require(base+'scene.js');require(base+'moves.js');
const V=(...v)=>new T.Vector3(...v), rot=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).normalize();
const unit=v=>v.normalize(),minus=(a,b)=>a.clone().sub(b),plus=(a,b,n)=>a.clone().addScaledVector(b,n),cross=(a,b)=>a.clone().cross(b);
const mix=(a,b,t)=>a.clone().lerp(b,t),ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
require(base+'extra.js');
const list=[];
for(const clip of Object.values(MAT_CLIPS)){
 if(clip.slug==='butterfly')continue;
 list.push({slug:clip.slug,folder:clip.folder,title:clip.title,end:clip.duration-2});
 const frames=[];
for(let i=0;i<=Math.round((clip.duration-2)*120);i++){
 const t=i/120, f=readMatPose(clip,t),row=[];
 for(let q of [f.a,f.b]){
  function put(pos,quat){row.push(...pos.multiplyScalar(.01).toArray(),...quat.toArray())}
  put(mix(q.p,q.s,.5),rot(q.r,q.front,q.up));
  put(q.h.clone(),new T.Quaternion().setFromUnitVectors(V(0,1,0),unit(minus(q.h,q.s))));
  for(let c of ['r','l'])for(let leg of [false,true]){
   let [root,joint,end]=Array.from(leg?'pka':'sew',s=>q[c+s]);
   let d=q[c+(leg?'foot':'hand')],dir=d.dir.clone(),normal=(leg?d.sole:d.palm).clone();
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
fs.writeFileSync('multi/'+clip.slug+'.txt',frames.length+'\n'+frames.join('\n')+'\n');

}
fs.writeFileSync('multi/clips.json',JSON.stringify(list,null,1));
