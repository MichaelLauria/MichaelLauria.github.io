/* A slow, cooperative outside-pass drill. Local +Y faces the passer, Z is up.
   Re-solve each limb at playback time so segment lengths survive the pivot. */
(() => {
  'use strict';
  window.addMatClip('retention','Outside pass → Square up','guard-retention',-36,52,[
    ['Block the reach','They circle to your right. Put your right palm inside their near arm.',null,null,'a.rf'],
    ['Keep the knee close','Guide your right knee with your left hand. Keep your elbows bent.',null,null,'a.rk'],
    ['Circle the far foot','Bring the left foot over your knee toward the framing hand. Leave your neck relaxed.',null,null,'a.la'],
    ['Turn to face them','Pivot on your upper back. Recover the right knee inside their arm.',null,null,'a.rk'],
    ['Reconnect','Face their hips. Return both feet inside and track their arms with your hands.',null,null,'a.lt']
  ]);
  if(!window.THREE) return;
  const clip=window.MAT_CLIPS.retention;
  const V=(...xyz)=>new THREE.Vector3(...xyz), Z=V(0,0,1), down=V(0,0,-1);
  const offset=(p,n,k)=>p.clone().addScaledVector(n,k);
  const normal=(v,n)=>offset(v,n,-v.dot(n)).normalize();
  const toward=(a,b)=>b.clone().sub(a).normalize();
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  function body(p,s,h,right){
    const up=toward(p,s),r=normal(right,up),front=up.clone().cross(r);
    const q={p,s,h,r,up,front};
    for(const c of ['l','r']){
      const sign=c==='r'?1:-1;
      q[c+'s']=offset(s,r,18.5*sign);
      q[c+'p']=offset(p,r,10*sign);
    }
    return q;
  }
  function bend(start,end,pole,a,b){
    const u=toward(start,end),d=Math.min(a+b-.2,Math.max(Math.abs(a-b)+.2,start.distanceTo(end)));
    const run=(a*a+d*d-b*b)/(2*d);
    const side=normal(pole.clone().sub(start),u);
    return [offset(offset(start,u,run),side,Math.sqrt(a*a-run*run)), offset(start,u,d)];
  }
  function arm(q,c,wrist,pole,dir,palm){
    [q[c+'e'],q[c+'w']]=bend(q[c+'s'],wrist,pole,30,26);
    dir.normalize();
    q[c+'hand']={dir,palm:normal(palm,dir),curl:.26,spread:.33};
    q[c+'f']=offset(q[c+'w'],dir,8.8);
  }
  function leg(q,c,ankle,pole,dir,sole){
    [q[c+'k'],q[c+'a']]=bend(q[c+'p'],ankle,pole,43,41);
    dir.normalize();
    q[c+'foot']={dir,sole:normal(sole,dir),flex:.09};
    q[c+'t']=offset(q[c+'a'],dir,16);
  }
  clip.sample=time=>{
    const pos=Math.max(0,Math.min(time/2.4,4)),i=Math.floor(pos),u=pos-i;
    const m=u*u*(3-2*u),t=i+m;
    const key=(...v)=>v[i]+((v[i+1]??v[i])-v[i])*m;
    const a0=key(44,40,26,6,0)*Math.PI/180,ac=Math.cos(a0),as=Math.sin(a0);
    const R=V(ac,as,0),F=V(-as,ac,0);
    const local=(x,y,z)=>V(ac*x-as*y,as*x+ac*y,z);
    const at=(...v)=>mix(V(...v[i]),V(...v[i+1]||v[i]),m);
    const b=body(V(0,105,70),V(0,65,96),V(0,48,105),V(-1,0,0));
    for(const c of ['l','r']){
      const k=c==='l'?1:-1;
      leg(b,c,V(k*48,106+k*6,7.2),V(k*54,64,43),V(k*.33,-1,0),down);
      arm(b,c,V(k*39,46,47),V(k*46,43,67),V(k*-.19,-.6,-.75),V(-k,0,0));
    }
    const a=body(local(0,47,key(13,13,16,15,13)),V(0,0,14),local(0,-20,13),R);
    leg(a,'r',at([-28,85,37],[-26,82,37],[-13,83,28],[7,87,26],[11,92,45]),
      local(26,-25,60),local(.2,-.39,1),F);
    leg(a,'l',at([-70,52,41],[-56,37,57],[17,29,66],[-6,64,55],[-9,89,43]),
      local(-29,8,60),V(key(-.25,-.25,.3,.12,.02),key(.12,.12,-.55,.10,.32),1),V(0,1,0));
    arm(a,'r',V(32,36,46),V(42,13,18),V(.08,.72,.7),V(1,0,0));
    const knee=offset(a.rk,F,-15);
    const release=key(0,0,0,.1,1);
    arm(a,'l',offset(mix(offset(knee,R,-4),V(-32,36,46),release),F,-24*Math.sin(release*Math.PI)),local(-31,3,12),
      mix(local(.67,1,.08),V(-.08,.72,.7),release),mix(local(-.25,1,0),V(-1,0,0),release));
    return {a,b,i,t,key:clip.steps[i].mark};
  };
  clip.focusPoint=({a},mode)=>mode==='hands'?a.rf:mix(a.la,a.lt,.44);
  clip.detailAngles=mode=>mode==='hands'?[14,20]:[-21,12];
})();
