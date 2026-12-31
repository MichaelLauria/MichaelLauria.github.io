// Jolt telemetry is sampled at 120 Hz. Markers follow the smoothed display pose.
window.matInspect=(container,frame,cam,clip,time,mode)=>{
 const track=window.matStudies?.[clip.slug]||window.matTelemetry?.[clip.baseline?'baseline':'jolt'];
 if(!track)return;
 const row=track.frames[Math.min(track.frames.length-1,Math.round(time*120))];
 let surface=container.querySelector('.mat-overlay');
 if(!surface){
   surface=document.createElement('canvas');surface.className='mat-overlay';
   surface.setAttribute('role','img');container.append(surface);
 }
 const w=container.clientWidth,h=container.clientHeight;
 if(!w||!h)return;
 if(surface.width!==2*w||surface.height!==2*h){surface.width=2*w;surface.height=2*h}
 const ctx=surface.getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
 const mint='#8bffdf',amber='#ffce7b',bg='#0a1728ed',gray='#b3c7d7';
 const project=v=>{const p=v.clone().project(cam);return [(1+p.x)*w/2,(1-p.y)*h/2]};
 const dot=(v,color,r=5)=>{
   const [x,y]=project(v);ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
   ctx.fillStyle=color;ctx.strokeStyle=bg;ctx.lineWidth=2;ctx.fill();ctx.stroke();
 };
 const chip=(text,color,x,y)=>{
   const len=ctx.measureText(text).width+16;
   ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,len,23,7);ctx.fill();
   ctx.fillStyle=color;ctx.fillText(text,x+8,y+15);return len;
 };
 ctx.font='600 '+(w<420?10:12)+'px system-ui';
 const a=frame.a;
 if(clip.overlay==='contacts'){
   const points={3:a.re.clone().lerp(a.rw,.5),4:a.rf,7:a.ra.clone().lerp(a.rt,.55),10:a.lf,13:a.la.clone().lerp(a.lt,.55)};
   const tags=track.contacts?track.contacts.map(([idx,other,start,end,label],i)=>
     [label,row[i],points[idx],[7,13].includes(idx)?'feet':'hands','on','off']):[
     ['Grip',row[2],a.rf,'hands','held','free'],
     ['Hook',row[0],a.la.clone().lerp(a.lt,.48),'feet','on','off'],
     ['Foot',row[1],a.rt,'post','on','off']
   ];
   const labels=tags.map(([name,on,,,yes,no])=>name+' '+(on?yes:no));
   surface.setAttribute('aria-label',labels.join(', '));
   let total=labels.reduce((s,t)=>s+ctx.measureText(t).width+16,8);
   if(total>w-5){ctx.font="600 10px system-ui";labels.forEach((t,i)=>labels[i]=t.replace(/ (on|off)$/,tags[i][1]?" ✓":" –"));total=labels.reduce((s,t)=>s+ctx.measureText(t).width+16,8)}
   let x=Math.max(2,(w-total)/2);
   tags.forEach(([name,on,p,view],i)=>{
     const col=on?mint:gray;
     x+=chip(labels[i],col,x,7)+4;
     if(!on)return;
     dot(p,col);const [u,v]=project(p);
     if(w>=390&&(mode==='full'||mode===view)){
       const dy=[-31,-37,10][i],dx=[-52,12,10][i];
       const tx=Math.min(w-ctx.measureText(name).width-20,Math.max(5,u+dx)),ty=Math.min(h-26,Math.max(35,v+dy));
       if(u<0||v<0||u>w||v>h)return;
       ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(tx+20,ty+10);ctx.stroke();chip(name,col,tx,ty);
     }
   });
 }else{
   const info=[];
   for(const actor of ['a','b'])for(const key of ['re','rk','le','lk']){
     const idx=info.length,angle=row[3+idx],limit=track.limits[idx%2],margin=Math.min(angle,limit-angle);
     const label=(actor==='a'?'You':'Partner')+' · '+(key[0]==='r'?'R ':'L ')+(key[1]==='e'?'elbow':'knee');
     const color=margin<-.25?'#ff9284':margin<5?amber:mint;
     info.push({label,angle,limit,margin,color,pos:frame[actor][key]});
   }
   info.sort((a,b)=>a.margin-b.margin);
   for(const j of info)dot(j.pos,j.color,4);
   const near=info[0];dot(near.pos,near.color,7);
   const title=near.label+'   '+near.angle.toFixed(1)+'° / '+near.limit.toFixed(1)+'°';
   chip(title,near.color,8,7);
   if(w>440)chip('Nearest limit',gray,w-114,7);
   surface.setAttribute('aria-label',info.map(j=>j.label+' '+j.angle+'° of '+j.limit+'°').join(', '));
 }
};
