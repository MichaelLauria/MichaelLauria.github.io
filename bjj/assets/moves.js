/* The steps share exact first and final positions where paths connect. */
(()=>{
const add=window.addMatClip;
const A={p:[0,0,12],s:[0,-49,12],r:[1,0,0],h:[0,-68,16],re:[20,-19,11],rw:[8,0,32],le:[-20,-20,12],lw:[0,-10,36],rk:[14,33,39],ra:[15,55,5],rt:[18,71,3],lk:[-15,33,39],la:[-16,55,5],lt:[-19,71,3]};
const B={p:[0,-3,37],s:[0,-33,76],r:[-1,0,0],h:[0,-51,86],re:[-35,-44,52],rw:[-21,-49,27],le:[35,-44,52],lw:[21,-49,27],rk:[-32,-14,7],ra:[-26,27,6],rt:[-15,39,4],lk:[32,-14,7],la:[26,27,6],lt:[15,39,4]};
const lift={...A,p:[-4,-3,29],s:[4,-48,18],h:[6,-69,14],r:[.65,0,-.76],re:[21,-16,8],rw:[16,0,30],le:[-17,-30,36],lw:[1,-7,44],rk:[25,16,7],ra:[16,55,6],lk:[-17,36,37],la:[-19,56,6]};
const post={...B,p:[2,-7,44],s:[1,-53,60],h:[0,-72,64],re:[-30,-62,33],rw:[-33,-69,7],le:[31,-60,33],lw:[34,-70,7],rk:[-29,-15,11],lk:[29,-10,12],la:[30,30,8]};
const wedge={...lift,p:[-16,-8,20],s:[3,-52,20],h:[3,-72,17],r:[.67,0,-.74],re:[19,-19,8],rw:[12,-3,29],le:[-19,-32,36],lw:[-1,-12,37],rk:[30,-9,7],ra:[13,29,10],rt:[17,45,5],lk:[-17,25,33],la:[-17,54,5]};
const hover={...post,p:[2,1,41],s:[-3,-41,65],h:[-4,-59,72],re:[-34,-54,40],rw:[-43,-68,19],le:[29,-58,42],lw:[39,-72,20],lk:[33,-14,17],la:[30,27,17],lt:[21,40,10],rk:[-27,-17,7]};
const catchA={...wedge,p:[1,-12,19],s:[2,-60,16],r:[.93,0,-.38],re:[25,-13,9],rw:[15,-5,30],rk:[43,13,8],ra:[28,51,6],rt:[24,66,4],lk:[-4,16,49],la:[34,29,16],lt:[43,38,7]};
const catchB={...hover,p:[1,-1,40],lk:[33,-4,9],la:[23,35,15],lt:[16,48,8]};
const clearA={...A,p:[21,-12,23],s:[15,-58,17],h:[12,-78,16],r:[.97,0,.25],re:[39,-27,19],rw:[17,-20,36],le:[-7,-35,15],lw:[-3,-34,41],rk:[52,11,41],ra:[30,41,19],rt:[22,56,14],lk:[-1,20,26],la:[24,46,7],lt:[37,56,4]};
const clearB={...B,p:[-1,3,45],s:[-6,-34,76],h:[-3,-53,81],rk:[-30,-7,7],ra:[-32,33,6],lk:[26,1,20],la:[25,40,10],lt:[23,55,4],re:[-28,-48,50],rw:[-26,-61,28],le:[29,-43,56],lw:[31,-68,39]};
const halfA={p:[37,-10,18],s:[36,-58,25],h:[30,-76,28],r:[.41,0,.91],re:[38,-27,44],rw:[17,-40,55],le:[19,-35,7],lw:[-1,-28,25],rk:[23,13,54],ra:[43,36,27],rt:[38,47,16],lk:[0,9,7],la:[28,38,7],lt:[41,46,5]};
const halfB={p:[-3,9,43],s:[2,-29,72],r:[-1,-.13,0],h:[7,-48,78],re:[-28,-40,48],rw:[-21,-52,24],le:[41,-29,48],lw:[52,-51,31],rk:[-34,-1,7],ra:[-32,39,6],rt:[-24,52,4],lk:[24,6,7],la:[20,46,9],lt:[13,59,4]};
add('mount','Mount → Half guard','escapes/mount',79,31,[
 ['Frame the hips','Keep both elbows close. Set your right elbow inside their left knee and brace your forearm across their hips.',A,B,'a.re'],
 ['Bridge to your right','Drive from your left foot and roll onto your right shoulder. Keep your weight off your neck.',lift,post,'a.rs'],
 ['Connect elbow and knee','Move your hips back. Let your right knee skim the mat under their near shin while your elbow keeps the space open.',wedge,hover,'a.rk'],
 ['Catch the ankle','Reach over with your left heel and scoop their left ankle between your legs. Their knee is still beside your hip.',catchA,catchB,'a.la'],
 ['Bring the knee through','Keep the ankle caught. Lift your hips a little and turn back toward the ceiling so your right thigh can come around their knee.',clearA,clearB,'b.lk'],
 ['Settle in half guard','Their left knee is between your thighs. Face them on your side and frame against their shoulder to keep your head free.',halfA,halfB,'b.lk']
]);
const sideA={...A,re:[17,-25,22],rw:[42,-17,31],le:[-22,-38,38],lw:[0,-50,49],rk:[24,30,37],ra:[16,59,6]};
const swapLR=q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k.length===2?(k[0]==='r'?'l':'r')+k[1]:k,k==='r'?v.map(i=>-i):v]));
const sideB={p:[53,-28,31],s:[5,-33,38],r:[0,-1,0],h:[-13,-36,43],re:[-8,-76,25],rw:[-19,-60,8],le:[-19,-11,24],lw:[-33,-27,8],lk:[38,3,8],la:[76,19,6],lt:[91,22,3],rk:[33,-65,7],ra:[73,-70,7],rt:[88,-67,4]};
const sideLift={...sideA,p:[-7,0,28],r:[.8,0,-.6],s:[2,-46,19],h:[0,-64,17],re:[20,-17,15],rw:[40,-15,34],le:[-18,-39,48],lw:[6,-48,55],rk:[24,25,12],ra:[14,63,9],lk:[-21,38,39]};
const sideBase={...sideB,p:[58,-20,38],s:[12,-31,53],h:[-6,-38,58],re:[0,-71,35],rw:[-6,-78,10],le:[-6,-1,31],lw:[-21,-12,11],lk:[40,14,7]};
const sideKnee={...wedge,p:[-22,-6,21],s:[-8,-52,20],h:[-6,-71,20],re:[19,-18,11],rw:[39,-20,29],le:[-17,-32,47],lw:[9,-38,52],rk:[16,6,9],ra:[12,45,9],lk:[-33,30,42],la:[-30,54,8],lt:[-25,70,4]};
const sideFollow={...sideBase,p:[48,-2,38],s:[7,-28,53],h:[-9,-40,59],r:[.49,-.87,0],rk:[37,-39,7],ra:[77,-28,6],rt:[92,-24,4],lk:[24,16,8],la:[56,42,7],lt:[71,50,4],re:[9,-64,31],rw:[-1,-77,10],le:[-5,-10,24],lw:[-22,-30,13]};
const sideTurn={...A,p:[-17,-10,17],s:[-15,-59,18],r:[.72,0,-.69],h:[-12,-79,21],re:[5,-28,11],rw:[22,-12,24],le:[-24,-38,44],lw:[-1,-41,54],rk:[12,13,8],ra:[19,51,8],rt:[29,64,6],lk:[-2,12,55],la:[35,29,34],lt:[40,39,23]};
const sideSquare={...halfB,p:[32,11,46],s:[15,-30,64],r:[-.91,.4,0],h:[11,-47,72],re:[-16,-45,41],rw:[-22,-56,16],le:[45,-40,43],lw:[44,-56,19],rk:[9,7,8],ra:[31,42,6],rt:[43,53,4],lk:[64,-1,7],la:[74,39,6],lt:[77,54,4]};
const flip=q=>Object.fromEntries(Object.entries(q).map(([k,v])=>{const key=k.length===2?(k[0]==='r'?'l':'r')+k[1]:k;return [key,k==='r'?[v[0],-v[1],-v[2]]:[-v[0],v[1],v[2]]]}));
add('side','Side control → Half guard','escapes/side-control',-153,46,[
 ['Build two frames','Put your right forearm at the near hip. Use your left forearm at the shoulder to keep space by your face.',sideA,swapLR(sideB),'a.re'],
 ['Lift their weight','Bridge toward your partner onto your right shoulder. Keep both elbows in front of your ribs.',sideLift,swapLR(sideBase),'a.p'],
 ['Bring your knee in','Shift your hips left as you come down. Slide your right knee up to your right elbow at their hip.',sideKnee,swapLR(sideFollow),'a.rk'],
 ['Catch the near leg','As they turn to face you, wrap your legs around the near thigh. Bring your top shin across the front of their body.',sideTurn,sideSquare,'b.rk'],
 ['Keep the space','Keep their right knee between your thighs and stay on your side. This is the mirror of the mount escape finish.',flip(halfA),flip(halfB),'b.rk']
]);

const swimA={...halfA,p:[39,-7,18],s:[32,-53,31],h:[21,-69,35],r:[.15,.27,.95],re:[13,-20,46],rw:[-4,2,54],le:[27,-24,7],lw:[4,-14,15],rk:[29,29,38],ra:[14,60,16],rt:[4,65,6]};
const swimB={...halfB,p:[-3,9,43],s:[3,-32,68],h:[1,-51,71],le:[45,-24,54],lw:[46,-44,35],re:[-35,-39,44],rw:[-39,-51,20]};
const propA={...swimA,p:[46,1,20],s:[28,-39,45],r:[.01,.5,.87],h:[19,-54,53],le:[44,-44,6],lw:[20,-57,5],re:[13,-1,60],rw:[-9,10,51],lk:[6,4,7],la:[28,38,7],rk:[23,38,25],ra:[6,60,6],rt:[-9,58,4]};
const propB={...swimB,p:[-6,11,44],s:[-6,-32,64],h:[-7,-50,71],le:[42,-21,54],lw:[40,-8,31],re:[-39,-43,40],rw:[-42,-46,14]};
const baseA={...propA,p:[43,5,33],s:[24,-25,65],r:[.04,.70,.72],h:[14,-39,75],le:[40,-47,33],lw:[47,-53,6],re:[6,14,66],rw:[-16,14,51],lk:[23,-30,8],la:[60,-11,7],lt:[74,-5,4],rk:[22,36,25],ra:[-7,58,8],rt:[-22,57,5]};
const baseB={...propB,p:[-9,10,41],s:[-12,-33,63],h:[-20,-51,70],le:[36,-30,61],lw:[44,-20,37],re:[-36,-45,34],rw:[-45,-55,10],lk:[17,5,7],la:[12,46,7],lt:[2,59,4]};
const dogA={p:[33,5,43],s:[14,-22,79],r:[.45,.86,.41],h:[-1,-35,84],re:[8,17,69],rw:[-17,17,55],le:[16,-50,45],lw:[19,-58,19],rk:[18,27,8],ra:[-6,60,6],rt:[-18,70,4],lk:[24,-32,8],la:[62,-16,7],lt:[77,-15,4]};
const dogB={...baseB,p:[-13,6,44],s:[-19,-33,72],h:[-28,-50,78],r:[-.98,.1,-.1],le:[27,-18,70],lw:[41,0,55],re:[-55,-45,48],rw:[-59,-59,25],rk:[-37,-15,7],ra:[-41,27,6],rt:[-39,42,4],lk:[10,1,7],la:[8,42,8],lt:[3,57,4]};
add('half','Half guard → Dogfight','sweeps/half-guard',56,35,[
 ['Start on your side','Keep their left knee between your legs. Your right shin and forearms hold space in front of you.',halfA,halfB,'a.rk'],
 ['Win the underhook','As you lower the shield, swim your right arm under their left armpit. Reach around their waist and bring your head close.',swimA,swimB,'a.rw'],
 ['Post your elbow','Draw your left elbow under your shoulder. Bring your chest up and stay connected to their side.',propA,propB,'a.le'],
 ['Free the lower leg','Shift control of their lower leg to your right leg. Post your left hand so you can slide your left knee under your hips.',baseA,baseB,'a.lk'],
 ['Come to your knees','Rise alongside them. Keep your right arm around the waist and your head close. You are in the dogfight.',dogA,dogB,'a.rw']
]);
const stepA={...dogA,p:[27,0,44],s:[5,-28,77],h:[-8,-42,81],re:[2,11,65],rw:[-22,13,53],le:[-7,-51,43],lw:[-10,-46,18],lk:[12,-43,41],la:[28,-51,6],lt:[16,-61,4]};
const driveA={...stepA,p:[17,-5,45],s:[-17,-27,61],r:[.31,.93,.23],h:[-31,-43,65],re:[-9,11,54],rw:[-36,10,46],le:[-39,-39,39],lw:[-47,-19,18],rk:[9,19,8],ra:[-5,58,6],lk:[7,-44,39],la:[27,-54,6]};
const driveB={...dogB,p:[-21,8,42],s:[-31,-29,72],h:[-44,-41,77],rk:[-45,-12,7],ra:[-48,29,6],le:[12,-16,67],lw:[27,1,54],re:[-63,-33,46],rw:[-67,-52,29]};
const fallA={...driveA,p:[-3,-11,42],s:[-45,-24,61],r:[-.12,.95,.29],h:[-62,-34,67],re:[-41,17,46],rw:[-62,14,31],le:[-65,-38,36],lw:[-56,-21,16],rk:[0,13,9],ra:[-12,52,7],lk:[-7,-52,28],la:[28,-53,6],lt:[39,-60,4]};
const fallB={...dogB,p:[-45,7,26],s:[-67,-28,44],r:[-.48,-.1,-.86],h:[-81,-40,53],re:[-97,-40,10],rw:[-78,-56,9],le:[-31,-10,65],lw:[-22,-34,61],rk:[-45,-12,9],ra:[-50,29,8],rt:[-45,43,6],lk:[-7,13,24],la:[-8,53,13],lt:[-3,67,5]};
const topA={p:[-19,-12,35],s:[-65,-19,44],r:[-.15,.99,.04],h:[-83,-25,49],re:[-72,18,31],rw:[-85,20,9],le:[-64,-58,24],lw:[-86,-55,9],rk:[-21,28,7],ra:[18,40,7],rt:[33,41,4],lk:[-29,-54,7],la:[11,-63,6],lt:[25,-66,4]};
const bottomB={p:[-55,10,13],s:[-87,-27,13],r:[.76,-.65,0],h:[-98,-44,14],re:[-52,-46,11],rw:[-47,-30,30],le:[-88,16,12],lw:[-73,7,34],rk:[-14,15,9],ra:[-5,55,7],rt:[2,68,4],lk:[-51,53,28],la:[-22,75,6],lt:[-8,83,4]};
add('dog','Dogfight → Knee tap → Top','sweeps/dogfight',-25,29,[
 ['Stay tight','Keep the right underhook and hold their waist. Work from your knees with your head tight to their side.',dogA,dogB,'a.rw'],
 ['Widen your base','Step your left foot out for balance. Only reach when you can take your left hand off the mat without falling forward.',stepA,dogB,'a.la'],
 ['Cup the far knee','Wrap your left hand around the outside of their right knee. Draw that knee in so they cannot widen their base.',driveA,driveB,'a.lw'],
 ['Drive diagonally','Use your legs to move your shoulder across their body toward the blocked knee. Follow them as they sit to the mat.',fallA,fallB,'b.rk'],
 ['Settle on top','Spread your knees for balance. Keep your chest connected and check for any trapped leg before advancing.',topA,bottomB,'a.p']
]);

const hookA={p:[28,-21,17],s:[29,-69,27],h:[23,-86,34],r:[.70,.15,.70],re:[29,-38,42],rw:[9,-26,54],le:[9,-44,12],lw:[-5,-36,32],rk:[31,7,54],ra:[9,16,21],rt:[17,25,12],lk:[-6,6,8],la:[27,31,8],lt:[40,40,5]};
const hookB={...halfB,p:[-2,12,43],s:[0,-30,67],h:[-4,-50,71],lk:[29,4,9],la:[27,44,8],lt:[19,56,4],le:[39,-30,45],lw:[46,-52,24]};
const squareA={p:[5,-31,14],s:[4,-76,33],h:[3,-91,47],r:[1,0,0],re:[32,-51,37],rw:[18,-31,53],le:[-23,-54,36],lw:[-17,-32,48],rk:[35,-13,39],ra:[10,13,19],rt:[19,24,13],lk:[-40,-9,12],la:[-1,6,9],lt:[-12,18,7]};
const squareB={...halfB,p:[0,18,46],s:[-1,-26,65],h:[0,-46,70],r:[-1,0,0],lk:[31,8,8],la:[30,48,6],lt:[27,63,4],rk:[-33,9,9],ra:[-27,50,6],rt:[-21,64,5],le:[41,-28,45],lw:[48,-46,23],re:[-39,-30,44],rw:[-42,-48,22]};
const sitA={p:[0,-41,13],s:[0,-57,59],h:[0,-52,78],r:[1,0,0],re:[41,-43,43],rw:[29,-20,50],le:[-34,-42,39],lw:[-21,-20,49],rk:[39,-12,28],ra:[10,16,16],rt:[20,26,9],lk:[-39,-12,28],la:[-10,16,16],lt:[-20,26,9]};
const sitB={...squareB,p:[0,24,44],s:[0,-11,79],h:[0,-27,89],re:[-37,-18,55],rw:[-22,-41,48],le:[37,-18,55],lw:[22,-41,48]};
const flyA={...sitA,p:[0,-35,13],s:[3,-20,60],h:[14,-10,76],re:[43,-11,39],rw:[26,5,53],le:[-35,1,49],lw:[-21,24,47],rk:[43,-12,12],ra:[9,8,6],rt:[4,22,4],lk:[-40,-7,28],la:[-13,17,16],lt:[-22,26,9]};
const flyB={...sitB,p:[0,31,46],s:[-2,-5,79],h:[-11,-22,84],le:[32,-10,52],lw:[19,-31,37],re:[-41,-19,61],rw:[-25,-33,46],lk:[34,10,8],la:[38,51,6],lt:[37,66,4],rk:[-33,12,8],ra:[-29,53,6],rt:[-22,66,4]};
add('hooks','Half guard → Butterfly','sweeps/half-guard',79,36,[
 ['Find inside space','From your left side, keep your shoulder frame. Look for room between their knees as their hips start to back away.',halfA,halfB,'a.rk'],
 ['Insert the first hook','Slide your right instep inside their left thigh. Keep the other leg engaged while you make space.',hookA,hookB,'a.ra'],
 ['Square your hips','Use the frames to move your hips back. Face them and bring your left foot inside when their weight lifts.',squareA,squareB,'a.la'],
 ['Sit up with two hooks','Keep the knees between you. Come up with them as they sit back, with one instep inside each thigh.',sitA,sitB,'a.s'],
 ['Connect upper bodies','Swim your left arm under their right arm. Wrap their left upper arm with your right arm to take away the post.',flyA,flyB,'a.re']
]);
const tiltA={...flyA,p:[-2,-31,17],s:[32,-25,49],r:[.72,.13,-.69],h:[49,-20,61],re:[56,-10,23],rw:[35,2,33],le:[-7,0,62],lw:[-11,23,46],rk:[44,-17,8],ra:[12,7,7],rt:[16,21,4],lk:[-34,-2,34],la:[-5,25,25],lt:[-17,33,18]};
const tiltB={...flyB,p:[7,28,49],s:[16,-15,68],h:[9,-32,74],r:[-.9,-.15,.42],re:[-24,-32,64],rw:[-17,-42,41],le:[42,-11,34],lw:[47,-37,22],rk:[-28,9,19],ra:[-19,47,8],rt:[-14,62,4],lk:[35,12,8]};
const liftA={p:[0,-27,25],s:[48,-25,24],r:[0,0,-1],h:[66,-24,25],re:[59,-1,9],rw:[47,4,33],le:[24,-2,54],lw:[14,24,49],rk:[27,4,8],ra:[-11,-8,11],rt:[-2,5,4],lk:[-10,1,67],la:[11,34,51],lt:[20,34,41]};
const liftB={p:[27,22,56],s:[39,-20,54],r:[-.61,-.09,.79],h:[37,-39,56],re:[5,-39,62],rw:[2,-33,37],le:[52,-7,12],lw:[72,-25,13],rk:[-14,4,47],ra:[-16,40,29],rt:[-12,53,22],lk:[50,18,12],la:[57,58,8],lt:[60,73,4]};
const tipA={p:[18,-7,42],s:[59,-28,26],r:[-.17,.46,-.86],h:[74,-39,26],re:[68,-10,8],rw:[89,-24,16],le:[53,3,62],lw:[56,24,48],rk:[25,18,7],ra:[-8,-3,10],rt:[-14,10,4],lk:[28,12,88],la:[54,39,70],lt:[64,44,59]};
const tipB={p:[61,15,42],s:[73,-30,40],r:[-.1,-.04,1],h:[71,-49,41],re:[44,-43,65],rw:[26,-24,56],le:[89,-7,8],lw:[104,-29,16],rk:[20,3,60],ra:[15,39,43],rt:[11,53,38],lk:[61,47,11],la:[97,64,8],lt:[109,71,4]};
const followA={p:[50,2,48],s:[83,-34,39],r:[-.53,-.36,-.65],h:[96,-49,40],re:[92,-47,7],rw:[118,-39,7],le:[91,4,54],lw:[107,14,35],rk:[28,-10,8],ra:[3,22,7],rt:[-8,32,5],lk:[76,41,56],la:[71,75,31],lt:[64,88,26]};
const followB={p:[85,6,20],s:[99,-41,18],r:[.79,.26,.55],h:[104,-59,21],re:[104,-31,56],rw:[81,-21,62],le:[65,-16,9],lw:[48,-36,12],rk:[69,31,49],ra:[41,58,35],rt:[30,69,29],lk:[40,19,11],la:[14,48,7],lt:[6,61,4]};
const mountA={p:[86,-5,37],s:[91,-45,65],r:[-1,-.1,0],h:[93,-63,71],re:[53,-50,44],rw:[47,-58,18],le:[127,-43,43],lw:[130,-53,18],rk:[53,-10,7],ra:[53,31,6],rt:[60,44,4],lk:[119,-5,7],la:[115,36,6],lt:[108,49,4]};
const mountB={p:[86,0,12],s:[91,-49,13],r:[1,.1,0],h:[93,-68,15],re:[108,-17,12],rw:[98,-8,35],le:[66,-20,10],lw:[75,-12,36],rk:[103,31,40],ra:[107,55,6],rt:[108,71,4],lk:[68,29,40],la:[65,57,6],lt:[62,73,4]};
add('butterfly','Butterfly sweep → Mount','sweeps/butterfly',-33,37,[
 ['Take away the post','Keep the left underhook. Wrap their left upper arm with your right arm so they cannot put a hand out on your right.',flyA,flyB,'a.re'],
 ['Create the angle','Draw their weight forward and to your right. Keep the left instep under their right thigh.',tiltA,tiltB,'a.la'],
 ['Land on your shoulder','Go to your right shoulder, keeping their arm contained. Set the ball of your right foot against the mat.',liftA,liftB,'a.rs'],
 ['Drive and steer','Push through the right foot. Use the left hook to steer their thigh up as their weight tips beyond the blocked post.',tipA,tipB,'a.la'],
 ['Follow the turn','Stay connected as they land on their side. Bring your lower knee under you and let the hook come free.',followA,followB,'a.rk'],
 ['Stabilize mount','If both legs clear, spread your knees and settle your weight. If one stays caught, stabilize top half guard instead.',mountA,mountB,'a.p']
]);

const bindA={...A,re:[31,-22,17],rw:[27,-44,33],le:[-20,-27,25],lw:[7,-44,29],rk:[29,19,45],ra:[41,33,7],rt:[44,49,4],lk:[-17,23,47],la:[-15,40,6],lt:[-20,55,4]};
const bindB={...B,p:[0,-6,37],s:[0,-45,65],h:[-6,-63,69],le:[27,-35,38],lw:[8,-51,27],re:[-37,-50,42],rw:[-43,-64,20],la:[28,27,7],lt:[25,42,4]};
const bridgeA={...bindA,p:[6,-9,43],s:[4,-50,17],h:[2,-70,13],r:[.95,.05,-.3],re:[36,-32,15],rw:[29,-48,35],le:[-14,-32,34],lw:[10,-48,31],rk:[34,28,45],ra:[41,35,6],lk:[-19,28,44],la:[-18,38,6]};
const bridgeB={...bindB,p:[15,-19,67],s:[16,-67,59],h:[14,-86,53],r:[-.95,0,.3],le:[35,-46,30],lw:[13,-52,28],re:[-17,-68,46],rw:[-37,-82,32],rk:[-19,-13,36],ra:[-21,19,11],lk:[39,-11,31],la:[30,23,9]};
const rollA={...bridgeA,p:[18,-13,39],s:[21,-60,28],h:[21,-77,27],r:[.15,0,-1],re:[44,-41,7],rw:[47,-59,24],le:[37,-36,46],lw:[46,-57,31],rk:[50,15,22],ra:[48,50,5],rt:[50,63,4],lk:[6,23,51],la:[-18,40,22],lt:[-24,51,12]};
const rollB={...bridgeB,p:[47,-16,42],s:[51,-64,37],h:[54,-81,30],r:[-.14,0,.99],le:[54,-38,10],lw:[39,-56,22],re:[30,-72,72],rw:[8,-76,56],lk:[27,-8,8],la:[37,31,10],lt:[28,44,9],rk:[12,-20,67],ra:[16,20,71],rt:[12,33,65]};
const arriveA={p:[51,-14,40],s:[48,-61,52],r:[-.82,0,-.56],h:[45,-80,55],re:[26,-46,19],rw:[50,-51,24],le:[71,-31,57],lw:[80,-54,43],rk:[17,1,8],ra:[11,41,7],rt:[17,55,4],lk:[71,19,28],la:[65,57,11],lt:[68,72,6]};
const arriveB={p:[70,-18,20],s:[71,-66,19],r:[.8,0,.59],h:[73,-85,17],re:[83,-38,31],rw:[70,-37,51],le:[37,-47,8],lw:[47,-53,30],rk:[43,-21,55],ra:[15,6,46],rt:[8,21,47],lk:[25,-10,14],la:[28,32,16],lt:[34,46,16]};
const insideA={p:[64,-6,38],s:[64,-28,82],r:[-1,0,0],h:[64,-41,98],re:[33,-37,55],rw:[43,-47,32],le:[95,-37,55],lw:[85,-47,32],rk:[39,8,7],ra:[33,48,6],rt:[37,63,4],lk:[89,8,7],la:[95,48,6],lt:[91,63,4]};
const closedB={p:[64,-26,14],s:[64,-75,13],r:[1,0,0],h:[64,-94,16],re:[88,-50,22],rw:[87,-54,47],le:[40,-50,22],lw:[41,-54,47],rk:[94,-16,49],ra:[60,10,53],rt:[45,13,50],lk:[34,-16,49],la:[68,11,44],lt:[83,14,41]};
add('roll','Mount → Bridge and roll','escapes/mount',119,29,[
 ['Remove their post','If their left arm comes close, secure the wrist and fold their elbow in. Use your right foot to block their left foot.',bindA,bindB,'b.lw'],
 ['Lift first','Keep the arm and foot trapped on your right. Drive through both feet to lift your hips, with weight on your shoulders.',bridgeA,bridgeB,'a.p'],
 ['Turn over the shoulder','Turn toward the trapped arm. Look over your right shoulder and let your hips follow. Stop if the arm slips free.',rollA,rollB,'a.rs'],
 ['Follow to your knees','Keep turning with them. Bring your knees to the mat and keep your elbows close to your ribs.',arriveA,arriveB,'a.rk'],
 ['Recover posture','You are on top inside their closed guard. Balance on your knees and bring your head back over your hips.',insideA,closedB,'a.s']
]);
})();
