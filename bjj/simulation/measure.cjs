const fs=require('node:fs'),path=require('node:path');
global.window=global;
const base=path.resolve(process.argv[2]||'assets')+'/';
const T=global.THREE=require(base+'build/three.min.js');
for(let file of ['scene','moves'])require(base+file+'.js');
require(path.resolve(process.argv[4]||base+'butterfly-jolt.js'));
const clip=MAT_CLIPS.butterfly;
const plus=(a,b,s)=>a.clone().addScaledVector(b,s);
const V=(...a)=>new T.Vector3(...a);
const range=(arr)=>[Math.min(...arr),Math.max(...arr)].map(v=>+v.toFixed(2));
const result=fs.readFileSync(process.argv[3],'utf8').trim().split('\n').map(s=>s.split(' ').map(Number));
const active=result.map((row,i)=>row[196]?i:-1).filter(i=>i>=0);
console.log('Hook contact (s, first/last, samples)',active[0]/120,active.at(-1)/120,active.length);
console.log('Base contact % 4.8–7.2s',result.slice(576,865).reduce((s,l)=>s+l[197],0)*100/289);
for(const original of [false]){
 clip.original=original;
 const toe=[],gap=[],arm=[],pitch=[],knee=[],hand=[],palm=[],base=[];
 for(let i=0;i<=1440;i++){
  const t=i/120,{a,b}=readMatPose(clip,t);
  for(let q of [a,b])for(let k in q)if(q[k]?.isVector3&&!Number.isFinite(q[k].length()))throw Error(k);
  const f=plus(a.la,a.lfoot.dir,7.2),P=plus(plus(a.ra,a.rfoot.dir,16.7),a.rfoot.sole,2.35);
  let thigh=new T.Line3(b.rp,b.rk);
  if(i<=864)gap.push(f.distanceTo(thigh.closestPointToPoint(f,true,V())));
  if(i>=576&&i<=864){toe.push(V(P.x,P.y,0));base.push(a.ra);pitch.push(P.z)}
  if(i<=780){
    const h=plus(plus(a.rw,a.rhand.dir,8.6),a.rhand.palm,4.15);
    const u=new T.Line3(b.ls,b.le);
    arm.push(h.distanceTo(u.closestPointToPoint(h,true,V())));
    hand.push(a.rf.distanceTo(b.le))
  }
  if(i==1440)knee.push(a.lk.x-b.rk.x,b.lk.x-a.rk.x,a.lk.z,a.rk.z);
 }
 let drift=arr=>Math.max(...arr.map(p=>p.distanceTo(arr[0]))).toFixed(2);
 console.log(original?'Original':'Jolt', 'instep sample vs thigh axis @7.2',gap[864].toFixed(2),'range',range(gap),'post horizontal',drift(toe),'ankle',drift(base),'post height',range(pitch),'arm grip axis',range(arm),'hand to elbow',range(hand),'finish lateral clearances & knee heights',range(knee),knee.map(x=>x.toFixed(1)));
}
