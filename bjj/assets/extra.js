/* Secondary transitions. World units are centimetres. Each limb has a target
   and a bend cue. Solve the two rigid segments before timeline interpolation. */
(() => {
  const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]),
    mul=(a,k)=>a.map(x=>x*k), mag=a=>Math.hypot(...a), norm=a=>mul(a,1/(mag(a)||1)),
    dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  function limb(origin,goal,guide,a,b,floor){
    const u=norm(sub(goal,origin)), d=Math.min(a+b-.04,Math.max(Math.abs(a-b)+.5,mag(sub(goal,origin))));
    const run=(a*a+d*d-b*b)/(2*d), bend=Math.sqrt(Math.max(0,a*a-run*run));
    const mid=add(origin,mul(u,run)), pole=sub(guide,mid);
    const perp=norm(sub(pole,mul(u,dot(u,pole))));
    const joint=add(mid,mul(perp,bend)), end=add(origin,mul(u,d));
    // When the geometric solution falls through the mat, use the valid point
    // on the same bend circle at floor height, closest to the bend guide.
    if(joint[2]<floor && bend>.01){
      const flat=Math.hypot(u[0],u[1]);
      if(flat>1e-4){
        const v=[-u[0]*u[2]/flat,-u[1]*u[2]/flat,flat], w=[u[1]/flat,-u[0]/flat,0];
        const lift=Math.min(1,Math.max(-1,(floor-mid[2])/(bend*flat)));
        const swing=(dot(perp,w)<0?-1:1)*Math.sqrt(1-lift*lift);
        for(let i=0;i<3;i++)joint[i]=mid[i]+bend*(lift*v[i]+swing*w[i]);
      }
      joint[2]=Math.max(floor,joint[2]);
    }
    return [joint,end];
  }
  function pose(p,s,r,h,ar,al,br,bl){
    const up=norm(sub(s,p));
    r=norm(sub(r,mul(up,dot(r,up))));
    const o={p,s,r,h:add(s,mul(norm(sub(h,s)),19))};
    for(const [name,sign,arm,leg] of [['r',1,ar,br],['l',-1,al,bl]]){
      const shoulder=add(s,mul(r,18.5*sign)), hip=add(p,mul(r,10*sign));
      [o[name+'e'],o[name+'w']]=limb(shoulder,arm[0],arm[1],30,26,5.3);
      [o[name+'k'],o[name+'a']]=limb(hip,leg[0],leg[1],43,41,7);
      const ankle=o[name+'a'], dir=norm(leg[2]);
      o[name+'t']=add(ankle,mul(dir,16));
      o[name+'t'][2]=Math.max(3.7,o[name+'t'][2]);
    }
    return o;
  }
  // The passer circles around the defender's head. The hips travel in an arc
  // while the shoulder line stays near the defender's upper chest.
  function northA(i){
    const x=[0,0,-2,-6,-10][i], z=[0,.03,.12,.24,.36][i];
    return pose([x,31,12],[-1,-19,13+z*15],[1,0,-z],[-1,-38,15+z*19],
      [[ [16,-22,30],[20,-22,31],[38,-23,26],[40,-14,20],[38,0,22] ][i],[19,8,6]],
      [[ [-20,-18,33],[-18,-17,31],[-20,-17,30],[-20,-18,28],[-20,-17,28] ][i],[-29,10,10]],
      [[24,81,5],[44,60,48],[.12,1,-.2]], [[-25,80,5],[-34,60,51],[-.12,1,-.2]]);
  }
  function northB(i){
    const a=[0,22,48,72,90][i]*Math.PI/180, c=Math.cos(a),s=Math.sin(a);
    const loc=(x,y,z)=>[x*c-y*s-1,y*c+x*s-17,z];
    const rightHand=[[48,6,6],[48,6,6],[12,28,30],[-9,22,30],[-21,19,28]][i];
    const leftHand=[[-48,6,6],[-48,6,6],[-44,-22,6],[-33,-42,6],[-33,-42,6]][i];
    const stride=[0,5,-4,5,0][i];
    return pose(loc(0,-49,34),loc(0,0,42),[c,s,0],loc(-7,19,45),
      [rightHand,i<2?loc(49,8,36):i===2?[34,16,33]:i===3?[14,33,38]:[3,35,34]],[leftHand,loc(-53,9,24)],
      [loc(29,-109+stride,5),loc(39,-63,6),[s,-c,-.2]],
      [loc(-29,-109-stride,5),loc(-39,-63,6),[s,-c,-.2]]);
  }
  window.addMatClip('north','North–south to side control','escapes/north-south',145,48,[
    ['Protect your neck','Keep your elbows near your ribs. Get your forearms inside before they pin an arm.','a.le'],
    ['Track the turn','As they circle to your right, follow their hip with your right forearm.','a.rw'],
    ['Keep your elbows in','Let your forearm turn with their hip. Keep the opposite arm between their shoulder and your face.','a.lw'],
    ['Move your hips','Use your planted feet to shift your hips left as their knees come around.','a.p'],
    ['Face the partner','Turn slightly toward them. Keep the hip and shoulder frames for the side-control escape.','a.re']
  ].map(([l,c,k],i)=>[l,c,northA(i),northB(i),k]));

  // Underhook-side example. The partner follows the hip escape to mount.
  const ba=[
    pose([1,0,30],[1,-49,33],[0,-.06,-1],[4,-68,31],
      [[27,-48,34],[29,-28,10]],[[20,-56,51],[23,-31,54]],
      [[31,62,5],[37,21,7],[1,.25,-.1]],[[24,59,41],[43,17,44],[.9,.2,-.4]]),
    pose([10,4,28],[4,-45,29],[.18,-.09,-1],[7,-64,31],
      [[29,-44,33],[31,-26,11]],[[21,-52,50],[24,-27,52]],
      [[35,81,5],[34,41,6],[1,.35,-.1]],[[22,57,43],[48,14,37],[.9,.2,-.4]]),
    pose([20,8,16],[14,-41,22],[.62,-.16,-.77],[16,-60,24],
      [[30,-44,32],[38,-26,14]],[[25,-46,51],[21,-21,50]],
      [[38,85,5],[47,43,8],[.8,.4,-.2]],[[19,68,23],[42,33,40],[.3,1,-.45]]),
    pose([23,9,12],[20,-40,14],[.99,-.02,-.12],[20,-59,13],
      [[31,-23,35],[43,-13,7]],[[13,-23,34],[0,-10,10]],
      [[38,85,5],[43,45,33],[.5,1,-.1]], [[8,70,5],[14,40,41],[-.1,1,-.1]]),
    pose([23,9,12],[21,-40,13],[1,0,0],[21,-59,13],
      [[33,-12,30],[41,-11,10]],[[11,-12,30],[1,-11,9]],
      [[38,85,5],[40,45,32],[.5,1,-.1]], [[8,70,5],[13,40,41],[-.1,1,-.1]]),
    pose([23,9,12],[22,-40,12],[1,0,0],[22,-59,13],
      [[32,-11,30],[41,-11,9]],[[14,-12,29],[3,-11,9]],
      [[36,72,5],[40,42,42],[.18,1,-.1]],[[8,70,5],[10,40,41],[-.1,1,-.1]])
  ];
  const bb=[
    pose([-24,-6,19],[-23,-54,28],[0,-.16,-1],[-21,-73,32],
      [[10,-29,9],[-4,-34,5]],[[16,-54,39],[1,-68,56]],
      [[17,57,27],[2,24,7],[1,.1,.25]], [[26,34,53],[4,4,61],[.8,.12,-.15]]),
    pose([-24,-6,22],[-22,-54,32],[0,-.18,-1],[-20,-73,35],
      [[1,-28,6],[-11,-25,5]],[[18,-50,38],[2,-65,55]],
      [[0,61,5],[-1,27,7],[.75,.8,-.1]], [[29,34,52],[8,1,60],[.8,.12,-.2]]),
    pose([-16,-3,25],[-16,-51,36],[-.25,-.18,-.96],[-16,-70,41],
      [[-25,-49,6],[-38,-22,7]],[[24,-47,40],[7,-60,55]],
      [[-14,77,5],[-14,36,7],[0,1,-.1]], [[29,32,54],[20,2,54],[1,.15,-.12]]),
    pose([-3,0,34],[-5,-47,49],[-.66,-.2,-.75],[-6,-66,52],
      [[-16,-43,6],[-38,-34,21]],[[24,-32,43],[23,-50,61]],
      [[-22,74,5],[-22,34,7],[0,1,-.1]], [[37,32,51],[40,3,53],[.8,1,-.3]]),
    pose([12,6,43],[11,-41,57],[-.93,-.08,-.36],[13,-59,60],
      [[-16,-43,6],[-32,-40,28]],[[54,-45,14],[54,-40,38]],
      [[-13,65,5],[-16,25,7],[0,1,-.1]], [[58,44,22],[59,6,28],[.25,1,-.6]]),
    pose([23,7,43],[23,-40,56],[-1,0,0],[23,-59,59],
      [[-4,-49,6],[-21,-39,29]],[[52,-48,6],[61,-37,32]],
      [[-7,46,5],[-8,4,7],[0,1,-.1]], [[55,46,5],[55,4,7],[0,1,-.1]])
  ];
  window.addMatClip('back','Back control to mount defense','escapes/back-control',105,37,[
    ['Control the arm','Here the right side is down and their right arm is under your armpit. Use both hands on the arm over your shoulder.','b.lw'],
    ['Clear the lower hook','Keep the arm away from your neck. Lengthen your lower leg as their bottom hook slips free.','b.ra'],
    ['Slide your hips out','Move your hips beyond the cleared hook. Keep both hands on the threatening arm while it can reach your neck.','a.p'],
    ['Back to the mat','Get your shoulder blades down and turn to face them as the upper-body grip opens.','a.s'],
    ['They follow to mount','As they swing a knee across, bring your elbows inside. Only move your hands to their hips once your neck is clear.','b.lk'],
    ['Frame at the hips','Their knees have landed on either side. Keep your elbows in and start the mount escape.','a.re']
  ].map(([l,c,k],i)=>[l,c,ba[i],bb[i],k]));

  // Seated guard, right arm on the lead leg. The far foot steps close enough
  // to block the knee. Keep all heights low for the cooperative finish.
  const wa=[
    pose([5,-47,13],[1,-28,58],[1,0,.1],[-1,-17,75],
      [[32,1,48],[47,-16,36]],[[-33,-39,7],[-41,-45,32]],
      [[11,-27,5],[49,-16,13],[1,-.3,-.1]],[[-43,-6,5],[-11,-5,13],[-.2,1,-.2]]),
    pose([6,-37,14],[2,-12,55],[1,.04,.2],[-3,-2,72],
      [[22,28,41],[42,8,38]],[[-33,-39,7],[-43,-35,32]],
      [[41,-13,5],[44,-24,33],[.2,1,-.2]],[[-47,-9,5],[-11,3,7],[-.2,1,-.2]]),
    pose([4,-34,30],[2,4,58],[1,.2,.53],[-5,13,75],
      [[20,30,42],[44,8,46]],[[-35,-22,7],[-38,-7,30]],
      [[41,-13,5],[44,0,48],[0,1,-.2]],[[-51,-12,5],[-11,-2,8],[-.9,-.2,-.2]]),
    pose([7,-29,44],[3,6,79],[1,0,.09],[-6,12,96],
      [[20,24,49],[43,13,60]],[[8,26,53],[-27,15,55]],
      [[41,-13,5],[42,10,43],[0,1,-.2]],[[-18,-49,5],[-15,-8,6],[0,-1,-.2]]),
    pose([5,-22,44],[-4,12,78],[1,.15,.12],[-12,17,95],
      [[23,24,55],[40,12,63]],[[-41,25,56],[-60,25,61]],
      [[41,-13,5],[42,16,40],[0,1,-.2]],[[-18,-49,5],[-18,-6,6],[0,-1,-.2]]),
    pose([-1,-11,46],[-10,28,69],[1,.2,.13],[-20,37,84],
      [[22,31,49],[36,19,59]],[[-49,36,43],[-57,20,51]],
      [[41,-13,5],[36,23,38],[0,1,-.2]],[[-22,-41,5],[-26,1,6],[0,-1,-.2]]),
    pose([1,-2,41],[-18,42,52],[1,.39,.06],[-28,57,60],
      [[29,45,28],[32,24,51]],[[-51,59,15],[-49,57,33]],
      [[20,-29,5],[27,13,8],[0,-1,-.2]],[[-29,-34,5],[-33,9,7],[0,-1,-.2]]),
    pose([-2,3,39],[-19,49,46],[1,.36,.04],[-26,66,50],
      [[29,47,29],[31,31,50]],[[-48,65,8],[-51,56,31]],
      [[24,-29,5],[28,13,8],[0,-1,-.2]],[[-36,-30,5],[-38,12,7],[0,-1,-.2]])
  ];
  const wb=[
    pose([0,39,80],[-1,8,118],[-1,0,0],[-1,-5,131],
      [[-28,-6,80],[-40,11,97]],[[28,-5,79],[40,10,97]],
      [[-24,62,5],[-28,18,44],[0,-1,-.2]], [[21,7,5],[21,1,47],[0,-1,-.2]]),
    pose([0,39,80],[-3,3,113],[-1,0,0],[-5,-10,126],
      [[-19,-9,67],[-44,9,89]],[[27,-7,69],[37,12,90]],
      [[-24,62,5],[-28,18,44],[0,-1,-.2]], [[21,7,5],[21,1,47],[0,-1,-.2]]),
    pose([0,39,80],[-8,4,114],[-1,0,-.04],[-11,-9,128],
      [[-19,-2,68],[-45,7,90]],[[26,0,79],[37,13,97]],
      [[-24,62,5],[-28,18,44],[0,-1,-.2]], [[21,7,5],[21,1,47],[0,-1,-.2]]),
    pose([-7,42,81],[-16,19,124],[-1,0,-.04],[-20,7,139],
      [[-22,0,91],[-47,6,100]],[[26,2,92],[34,12,107]],
      [[-29,50,5],[-29,25,44],[0,-1,-.2]], [[16,7,14],[17,8,54],[0,-1,-.3]]),
    pose([-11,46,82],[-19,29,127],[-1,0,-.05],[-21,19,143],
      [[-30,3,90],[-51,7,111]],[[20,9,91],[35,20,105]],
      [[-31,46,5],[-32,30,45],[0,-1,-.2]], [[16,1,22],[15,12,54],[0,-1,-.3]]),
    pose([-17,60,65],[-28,58,113],[-1,0,-.17],[-34,48,130],
      [[-54,67,68],[-71,49,85]],[[12,27,83],[20,49,101]],
      [[-31,46,5],[-44,20,43],[0,-1,-.2]], [[15,-3,20],[14,22,50],[0,-1,-.2]]),
    pose([-22,63,14],[-33,92,52],[-1,0,-.13],[-37,98,70],
      [[-66,95,6],[-70,85,30]],[[11,56,58],[17,81,58]],
      [[-62,11,5],[-57,32,35],[-.3,-1,-.1]],[[9,10,5],[20,31,31],[.2,-1,-.1]]),
    pose([-22,63,12],[-31,111,13],[-1,-.18,-.02],[-34,130,14],
      [[-51,67,37],[-61,84,10]],[[8,67,34],[14,90,16]],
      [[-62,11,5],[-55,36,24],[-.3,-1,-.2]],[[9,10,5],[20,34,29],[.2,-1,-.3]])
  ];
  window.addMatClip('wrestle','Seated guard to a single leg and top','sweeps/wrestle-up',68,20,[
    ['Find the lead leg','Stay seated and balanced. Wait for a step close enough to reach without diving forward.','b.la'],
    ['Wrap the near knee','Hug behind their lead knee with your right arm. Keep your head inside, close to their hip.','a.rw'],
    ['Build a base','Post your left hand and plant your right foot. Lift your hips just enough to bring your left knee underneath.','a.lw'],
    ['Come up to one knee','Keep your chest close. Join your hands around their leg as your base takes your weight.','a.lk'],
    ['They step closer','If the far leg comes within reach, keep the near leg and use your left hand to block their far knee.','b.rk'],
    ['Turn the corner','Use your legs to angle across their base. Keep your head up and guide them to a seated landing.','a.s'],
    ['Follow their hips','Stay connected as they sit. Bring both knees down with a wide base.','b.p'],
    ['Settle on top','Keep your weight balanced and control the legs. You still need to clear their guard to pass.','a.p']
  ].map(([l,c,k],i)=>[l,c,wa[i],wb[i],k]));
})();
