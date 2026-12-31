// Extra drive offsets for threading a limb around the partner.
// Only the target is shifted. All collisions are still resolved by Jolt.
float guide[8];
V steer(int i,float t){
 auto pulse=[&](float a,float b,float c,float d){return ramp(t,a,b)*(1-ramp(t,c,d));};
 auto val=[&](int j){return guide[j]*.01f;};
 if(holds[0].i==3 && holds[0].j==25){
   // Create room for the low knee and guide the partner's shin around it.
   float lift=pulse(1.6,3.65,5.3,6.8);
   if(i==26||i==27||i==25)return V(val(0),val(1),val(2))*lift*(i==25?.45f:1.f)+V(val(3),val(4),val(5))*pulse(4.4,6.1,7.3,9.4);
   if(i==5||i==6||i==7)return V(val(6),val(7),-.13f)*pulse(2.2,3.9,5.4,6.6);
 }else if(holds[0].i==7){
   // Pull the ankle back toward the hips before inserting each instep.
   if(i==7||i==6)return V(val(0),val(1),val(2))*pulse(0,.95,1.35,2.4);
   if(i==25||i==26||i==27)return V(val(3),val(4),val(5))*pulse(0,.82,1.53,2.8);
   if(i==13||i==12)return V(val(6),val(7),-.06f)*pulse(2.15,3.23,3.75,4.8);
 }else{
   // Swim the arm around the side of the trunk and draw the bottom leg out.
   if(i==3||i==4)return V(val(0),val(1),val(2))*pulse(0,.85,1.4,2.39);
   if(i==22||i==23||i==24)return V(val(3),val(4),val(5))*pulse(0,.7,1.7,2.8);
   if(i==12||i==13)return V(val(6),val(7),-.035f)*pulse(4,5.25,6.3,7.15);
 }
 return V::sZero();
}
